import { strict as assert } from 'node:assert'
import test from 'node:test'
import { effectiveMediaStatus, MEDIA_ARCHIVE, mediaPublisher, validateMediaArchive } from '../../data/mediaArchive.ts'
import { getMissionEphemerisAtTime } from '../../data/trajectoryData.ts'
import { loadEphemerisFixture } from './ephemerisFixture.ts'

test('media archive has sufficient records and complete rights/source/event metadata', () => {
  assert.deepEqual(validateMediaArchive(), [])
  assert.ok(MEDIA_ARCHIVE.filter((item) => item.missionId === 'artemis-i').length >= 4)
  assert.ok(MEDIA_ARCHIVE.filter((item) => item.missionId === 'artemis-ii').length >= 4)
  assert.ok(MEDIA_ARCHIVE.every((item) => item.status === 'archive' && (item.eventIds.length > 0 || item.replayWindow) && item.mediaDate && item.credit && item.reuseStatus && item.captionStatus))
  assert.ok(MEDIA_ARCHIVE.filter((item) => mediaPublisher(item) === 'NASA').every((item) => item.reuseGuidanceUrl))
  const captioned = MEDIA_ARCHIVE.find((item) => item.id === 'a2-multimedia')
  assert.equal(captioned?.captionStatus, 'source-linked')
  assert.match(captioned?.transcriptUrl || '', /\.srt$/)
})

test('editorial validator flags duplicate, unapproved, and cross-mission media references', () => {
  const first = MEDIA_ARCHIVE[0]
  const invalid = [{ ...first }, { ...first, url: 'https://example.com/media', eventIds: ['a2-launch'] }]
  const issues = validateMediaArchive(invalid)
  assert.ok(issues.some((issue) => issue.includes('duplicate stable media ID')))
  assert.ok(issues.some((issue) => issue.includes('approved NASA host')))
  assert.ok(issues.some((issue) => issue.includes('cross-mission')))
  const captioned = MEDIA_ARCHIVE.find((item) => item.id === 'a2-multimedia')!
  const transcriptIssues = validateMediaArchive([{ ...captioned, transcriptUrl: 'https://example.com/captions.srt' }])
  assert.ok(transcriptIssues.some((issue) => issue.includes('transcript URL is outside the approved NASA SVS host')))
})

test('a live label expires without a recent time-bounded NASA confirmation', () => {
  const live = { ...MEDIA_ARCHIVE[0], status: 'live-confirmed' as const, liveConfirmedAt: '2026-09-27T10:00:00Z', liveUntil: '2026-09-27T10:30:00Z' }
  assert.equal(effectiveMediaStatus(live, Date.parse('2026-09-27T10:05:00Z')), 'live-confirmed')
  assert.equal(effectiveMediaStatus(live, Date.parse('2026-09-27T10:16:00Z')), 'unavailable')
  assert.equal(effectiveMediaStatus(live, Date.parse('2026-09-27T10:31:00Z')), 'ended')
})

test('Zimmerwald footage seeks the replay to its observed UTC window inside NASA OEM coverage', async () => {
  await loadEphemerisFixture()
  const clip = MEDIA_ARCHIVE.find((item) => item.id === 'a2-zimmerwald')
  assert.ok(clip)
  assert.equal(mediaPublisher(clip), 'AIUB')
  assert.equal(new URL(clip.url).hostname, 'www.aiub.unibe.ch')
  assert.deepEqual(clip.replayWindow, { start: '2026-04-03T01:46:00Z', end: '2026-04-03T03:03:00Z' })
  for (const epoch of [clip.replayWindow.start, clip.replayWindow.end]) {
    const state = getMissionEphemerisAtTime('artemis-ii', Date.parse(epoch))
    assert.ok(state?.distanceFromEarth, `NASA OEM covers ${epoch}`)
  }
  // AIUB reports Orion moving from about 35,000 to 53,000 km during the clip; the geocentric OEM agrees within an Earth radius.
  assert.ok(Math.abs(getMissionEphemerisAtTime('artemis-ii', Date.parse(clip.replayWindow.start))!.distanceFromEarth! - 35_000) < 6_400)
  assert.ok(Math.abs(getMissionEphemerisAtTime('artemis-ii', Date.parse(clip.replayWindow.end))!.distanceFromEarth! - 53_000) < 6_400)
})

test('editorial validator checks publishers, reuse guidance, and replay windows', () => {
  const clip = MEDIA_ARCHIVE.find((item) => item.id === 'a2-zimmerwald')!
  const nasa = MEDIA_ARCHIVE.find((item) => item.id === 'a2-launch')!
  const issuesFor = (entry: typeof clip) => validateMediaArchive([entry])
  assert.ok(issuesFor({ ...clip, url: 'https://www.nasa.gov/gallery/journey-to-the-moon/' }).some((issue) => issue.includes('approved AIUB host')))
  assert.ok(issuesFor({ ...clip, publisher: 'Example' }).some((issue) => issue.includes('unknown publisher')))
  assert.ok(issuesFor({ ...nasa, reuseGuidanceUrl: undefined }).some((issue) => issue.includes('NASA records need a reuse-guidance URL')))
  assert.ok(issuesFor({ ...clip, replayWindow: undefined }).some((issue) => issue.includes('event association or a replay window')))
  assert.ok(issuesFor({ ...clip, replayWindow: { start: '2026-04-03T03:03:00Z', end: '2026-04-03T01:46:00Z' } }).some((issue) => issue.includes('chronological UTC')))
  assert.ok(issuesFor({ ...clip, replayWindow: { start: '2026-04-03T01:46:00', end: '2026-04-03T03:03:00' } }).some((issue) => issue.includes('chronological UTC')))
  assert.ok(issuesFor({ ...clip, replayWindow: { start: '2026-03-31T01:46:00Z', end: '2026-03-31T03:03:00Z' } }).some((issue) => issue.includes('outside the artemis-ii flight')))
})

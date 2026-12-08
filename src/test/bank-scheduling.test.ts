import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/web/server';
import { expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { utcDay } from '../shared/rules';
import { ensureWeekSchedule, review, scheduledQuestion, submit } from '../server/core/community';
import { checkBank } from '../shared/bank';

const privateTest = createDevvitTest({ subredditName: 'pick_the_rare_dev' });
const otherTest = createDevvitTest({ subredditName: 'daily_games' });
const DAY = 86400000;
const monday = '2026-12-14';
const fixture = checkBank(JSON.parse(readFileSync('src/test/fixtures/bank.fixture.json', 'utf8'))).playable;
const playtest = checkBank(JSON.parse(readFileSync('content/playtest_questions.json', 'utf8'))).playable;
const production = [{
  id: 'production-test-1',
  question: 'Synthetic production preference fixture?',
  answers: ['Alpha', 'Beta', 'Gamma', 'Delta'],
  author: 'PRODUCTION TEST FIXTURE',
  tier: 1,
  approved: true,
}];
const dayAt = (offset: number) => new Date(utcDay(monday) + offset * DAY).toISOString().slice(0, 10);

privateTest('production bank questions are preferred over seed and playtest pools', async () => {
  await ensureWeekSchedule(redis, monday, { production, seeds: fixture, playtest });
  const scheduled = await scheduledQuestion(redis, monday);
  expect(scheduled && scheduled !== 'none' && scheduled.id).toBe('production-test-1');
  expect(scheduled && scheduled !== 'none' && scheduled.author).toBe('PRODUCTION TEST FIXTURE');
});

otherTest('production bank questions are available outside the private playtest subreddit', async () => {
  await ensureWeekSchedule(redis, monday, { production, seeds: [], playtest });
  const scheduled = await scheduledQuestion(redis, monday);
  expect(scheduled && scheduled !== 'none' && scheduled.id).toBe('production-test-1');
});

privateTest('scheduling uses a fixture seed when no community question exists and credits its author', async () => {
  await ensureWeekSchedule(redis, monday, { seeds: fixture, playtest: [] });
  const scheduled = await scheduledQuestion(redis, monday);
  expect(scheduled).not.toBe('none');
  expect(scheduled && scheduled !== 'none' && scheduled.id).toBe('fixture-t1-1');
  expect(scheduled && scheduled !== 'none' && scheduled.author).toBe('TEST FIXTURE');
});

privateTest('community content is preferred over seed and playtest pools', async () => {
  const question = 'Synthetic community preference fixture?';
  const submitted = await submit(redis, 't2_author', 'fixture', { question, answers: ['A', 'B', 'C', 'D'] });
  if (!('id' in submitted)) throw new Error('submission failed');
  await review(redis, submitted.id, 'approve', 1, 'mod');
  await ensureWeekSchedule(redis, monday, { seeds: fixture, playtest });
  const scheduled = await scheduledQuestion(redis, monday);
  expect(scheduled && scheduled !== 'none' && scheduled.question).toBe(question);
});

privateTest('fixture seeds are never reused across two weeks', async () => {
  await ensureWeekSchedule(redis, monday, { seeds: fixture, playtest: [] });
  await ensureWeekSchedule(redis, '2026-12-21', { seeds: fixture, playtest: [] });
  const first = await scheduledQuestion(redis, monday);
  const second = await scheduledQuestion(redis, '2026-12-21');
  expect(first && first !== 'none' && first.id).toBe('fixture-t1-1');
  expect(second && second !== 'none' && second.id).toBe('fixture-t1-2');
});

privateTest('the playtest pool fills an empty private day once', async () => {
  await ensureWeekSchedule(redis, monday, { seeds: [], playtest });
  const scheduled = await scheduledQuestion(redis, monday);
  expect(scheduled && scheduled !== 'none' && scheduled.id).toBe('playtest-001');
  expect(scheduled && scheduled !== 'none' && scheduled.author).toBe('AI-assisted playtest draft');
  await ensureWeekSchedule(redis, '2026-12-21', { seeds: [], playtest });
  const next = await scheduledQuestion(redis, '2026-12-21');
  expect(next && next !== 'none' && next.id).toBe('playtest-008');
});

otherTest('the playtest pool is unreachable outside the private subreddit', async () => {
  await ensureWeekSchedule(redis, monday, { seeds: [], playtest });
  expect(await scheduledQuestion(redis, monday)).toBe('none');
  expect(await scheduledQuestion(redis, dayAt(1))).toBe('none');
});

privateTest('the demo has unique questions through Dec 17 even if all original samples are reserved', async () => {
  const originalIds = new Set(Array.from({ length: 14 }, (_, i) => `playtest-${String(i + 1).padStart(3, '0')}`));
  for (const id of originalIds) await redis.set(`cc:v1:claimed:${id}`, 'earlier');

  await ensureWeekSchedule(redis, '2026-12-07');
  await ensureWeekSchedule(redis, '2026-12-14');

  const used = new Set<string>();
  for (let offset = -7; offset <= 3; offset++) {
    const question = await scheduledQuestion(redis, dayAt(offset));
    if (!question || question === 'none') throw new Error(`No question for ${dayAt(offset)}`);
    expect(question.author).toBe('AI-assisted playtest draft');
    expect(originalIds.has(question.id)).toBe(false);
    expect(used.has(question.id)).toBe(false);
    used.add(question.id);
  }
});

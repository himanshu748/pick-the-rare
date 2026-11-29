import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/web/server';
import { expect } from 'vitest';
import { cutoff, type Choice } from '../shared/rules';
import { ensureWeekSchedule, scheduledQuestion } from '../server/core/community';
import { project, weekLeague } from '../server/core/progress';
import { key, rounds, type Round } from '../server/core/round';

const test = createDevvitTest({ subredditName: 'pick_the_rare_dev' });

test('playtest round end to end', async () => {
  const monday = '2026-12-14';
  await ensureWeekSchedule(redis, monday, { seeds: [] });
  const question = await scheduledQuestion(redis, monday);
  if (!question || question === 'none') throw new Error('playtest question was not scheduled');
  expect(question.author).toBe('AI-assisted playtest draft');
  const round: Round = { day: monday, postId: 't3_playtest_e2e', question };
  await redis.set(key(monday, 'gate'), 'open');
  const open = rounds(redis, () => cutoff(monday) - 1000);
  const picks = [1, 0, 0, 2, 2, 2, 3, 3, 3, 3];
  for (let i = 0; i < 10; i++) {
    await open.lock(round, `t2_playtest_${i}`, { choice: picks[i] as Choice, prediction: i % 2 ? 0 : null });
  }
  const closed = rounds(redis, () => cutoff(monday));
  expect(await closed.finalize(monday)).toEqual([2, 1, 3, 4]);
  await project(redis, monday);
  const view = await closed.view(round, 't2_playtest_0');
  expect(view).toMatchObject({
    state: 'revealed', total: 10, counts: [2, 1, 3, 4],
    result: { eligible: true, points: 9000, winner: true },
  });
  expect(await redis.zScore(key(monday, 'leaderboard'), 't2_playtest_0')).toBe(9000);
  expect((await weekLeague(redis, monday))[0]).toMatchObject({ user: 't2_playtest_0', rank: 1, points: 9000 });
});

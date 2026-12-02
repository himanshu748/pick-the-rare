import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/web/server';
import { afterEach, expect, vi } from 'vitest';
import { key } from '../server/core/round';
import { api } from '../server/routes/api';

const test = createDevvitTest({ subredditName: 'pick_the_rare_dev' });
const otherCommunity = createDevvitTest({ subredditName: 'another_subreddit' });
const today = '2026-12-02';
const postId = 't3_today';
const question = { id: 'fixture', question: 'Fixture?', answers: ['A', 'B', 'C', 'D'], author: 'Test', tier: 3, approved: true };

afterEach(() => vi.useRealTimers());

async function destination() {
  return (await api.request('/today')).json();
}

async function seedToday() {
  await redis.set(key(today, 'round'), JSON.stringify({ day: today, postId, question }));
  await redis.set(key(today, 'gate'), 'open');
}

test('links to a bound, open current round, never an unbound, skipped, or yesterday round', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${today}T23:59:59Z`));
  expect(await destination()).toEqual({ postId: null });
  await seedToday();
  expect(await destination()).toEqual({ postId: null });
  await redis.set(`cc:v1:post:${postId}`, today);
  expect(await destination()).toEqual({ postId });
  await redis.set(key(today, 'gate'), 'void');
  expect(await destination()).toEqual({ postId: null });
  await redis.set(key(today, 'gate'), 'open');
  vi.setSystemTime(new Date('2026-12-03T00:00:00Z'));
  expect(await destination()).toEqual({ postId: null });
});

otherCommunity('does not return a destination from another subreddit', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${today}T12:00:00Z`));
  await seedToday();
  await redis.set(`cc:v1:post:${postId}`, today);
  expect(await destination()).toEqual({ postId: null });
});

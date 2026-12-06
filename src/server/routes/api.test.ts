import { expect, test, vi } from 'vitest';
import { api } from './api';

const effects = vi.hoisted(() => ({ comment: vi.fn(), set: vi.fn() }));

vi.mock('@devvit/web/server', () => ({
  context: { userId: 't2_fixture', postId: 't3_fixture' },
  reddit: { submitComment: effects.comment },
  redis: {
    get: async (key: string) => {
      const day = '2026-12-01';
      if (key === 'cc:v1:post:t3_fixture') return day;
      if (key.endsWith(':round')) return JSON.stringify({ day, postId: 't3_fixture' });
    },
    set: effects.set,
  },
}));
vi.mock('../core/round', async (importOriginal) => ({
  ...await importOriginal<typeof import('../core/round')>(),
  rounds: () => ({
    view: async () => ({ state: 'revealed', day: '2026-12-01', result: { eligible: true, points: 100 }, serverTime: 0 }),
  }),
}));
vi.mock('../core/settings', () => ({ appSettings: async () => ({ startDate: '2026-12-01', timezone: 'UTC' }) }));
vi.mock('../core/progress', () => ({
  loadProgress: async () => (await import('../../shared/streak')).freshProgress(),
  names: async () => ({}),
  percentile: async () => 0,
  ukey: () => 'fixture-user',
  weekLeague: async () => [],
  weekRank: async () => ({ rank: null, points: 0 }),
}));

test('retrying the result share returns copyable text without posting or writing an intent', async () => {
  const request = () => api.request('/share', { method: 'POST' });
  const first = await request();
  const retry = await request();
  expect(first.status).toBe(200);
  expect(retry.status).toBe(200);
  const copy = await first.json();
  expect(copy).toEqual({ posted: false, text: expect.stringContaining('Score: 1.00') });
  expect(await retry.json()).toEqual(copy);
  expect(effects.comment).not.toHaveBeenCalled();
  expect(effects.set).not.toHaveBeenCalled();
});

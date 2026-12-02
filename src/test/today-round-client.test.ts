// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import { TodayRound } from '../client/todayRound';

const devvit = vi.hoisted(() => ({
  context: { subredditName: 'pick_the_rare_dev', postId: 't3_old' },
  navigateTo: vi.fn(),
}));
vi.mock('@devvit/web/client', () => devvit);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  globalThis.document.body.replaceChildren();
});

test.each([true, false])('the result survives on older webviews (lookup succeeds: %s)', async succeeds => {
  vi.stubGlobal('AbortSignal', class {});
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', () => {
    if (!succeeds) throw new Error('Unavailable');
    return Promise.resolve(Response.json({ postId: 't3_today' }));
  });
  const node = globalThis.document.createElement('div');
  globalThis.document.body.append(node);
  const root = createRoot(node);
  try {
    await act(async () => root.render(createElement('section', null,
      createElement(TodayRound), createElement('h2', null, 'The crowd has spoken.'),
    )));
    expect(node.querySelector('h2')?.textContent).toBe('The crowd has spoken.');
    const button = node.querySelector('button');
    expect(button?.textContent).toBe(succeeds ? "Vote in today's round" : 'Browse daily rounds');
    button?.click();
    expect(devvit.navigateTo).toHaveBeenCalledWith(succeeds
      ? 'https://www.reddit.com/r/pick_the_rare_dev/comments/today/'
      : 'https://www.reddit.com/r/pick_the_rare_dev/new/');
  } finally {
    await act(async () => root.unmount());
  }
});

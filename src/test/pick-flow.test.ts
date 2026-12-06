// @vitest-environment jsdom
import { act } from 'react';
import type { Root } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import type { View } from '../shared/contracts';

const mounted = vi.hoisted(() => ({ root: undefined as Root | undefined }));
const devvit = vi.hoisted(() => ({
  context: { subredditName: 'pick_the_rare_other' },
  navigateTo: vi.fn(),
  showShareSheet: vi.fn(),
}));
vi.mock('@devvit/web/client', () => devvit);
vi.mock('react-dom/client', async importOriginal => {
  const client = await importOriginal<typeof import('react-dom/client')>();
  return { ...client, createRoot: (node: HTMLElement) => (mounted.root = client.createRoot(node)) };
});
vi.mock('../client/lib/track', () => ({ track: vi.fn() }));
vi.mock('../client/community', () => ({ default: () => null }));

test('the optional prediction appears after a local pick, without casting a vote', async () => {
  const now = Date.now();
  const view: View = {
    day: '2026-12-02', dayNumber: 1, question: 'Which would you choose?', answers: ['One', 'Two', 'Three', 'Four'],
    author: 'fixture', closesAt: now + 60_000, nextOpenAt: now + 60_000, serverTime: now,
    state: 'open', timezone: 'UTC', signedIn: true, receipt: null,
  };
  const fetch = vi.fn(() => Promise.resolve(Response.json(view)));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  globalThis.document.body.innerHTML = '<div id="root"></div>';
  try {
    await act(async () => { await import('../client/game'); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    const first = globalThis.document.querySelector<HTMLButtonElement>('.choices button');
    const lock = globalThis.document.querySelector<HTMLButtonElement>('button.primary');
    expect(first).not.toBeNull();
    expect(lock?.disabled).toBe(true);
    expect(globalThis.document.querySelector('fieldset')).toBeNull();
    await act(async () => first?.click());
    expect(globalThis.document.querySelector('fieldset legend')?.textContent).toBe('Optional: which will be most popular?');
    expect(lock?.disabled).toBe(false);
    expect(fetch.mock.calls).toEqual([['/api/init']]);
    const report = [...globalThis.document.querySelectorAll('button')].find(button => button.textContent === 'Report an issue');
    expect(report).toBeDefined();
    report?.click();
    expect(devvit.navigateTo).toHaveBeenCalledWith('https://www.reddit.com/message/compose/?to=r%2Fpick_the_rare_other');
  } finally {
    await act(async () => mounted.root?.unmount());
    globalThis.document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});

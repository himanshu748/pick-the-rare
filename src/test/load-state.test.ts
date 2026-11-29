import { expect, test } from 'vitest';
import { roundLoadState } from '../shared/loadState';

test('round load display shows exactly one state', () => {
  expect(roundLoadState(true, '', false)).toBe('loading');
  expect(roundLoadState(true, 'Could not load this round. Please retry.', false)).toBe('loading');
  expect(roundLoadState(true, '', true)).toBe('ready');
  expect(roundLoadState(false, 'Could not load this round. Please retry.', false)).toBe('failure');
  expect(roundLoadState(false, '', true)).toBe('ready');
  expect(roundLoadState(false, 'Could not load this round. Please retry.', true)).toBe('ready');
});

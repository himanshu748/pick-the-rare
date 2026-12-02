import { expect, test } from 'vitest';
import { isArchivedRound } from '../shared/splashRound';

test('a past round is archived starting at the next UTC midnight', () => {
  const cutoff = Date.parse('2026-12-01T00:00:00Z');
  expect(isArchivedRound('2026-11-30', cutoff - 1)).toBe(false);
  expect(isArchivedRound('2026-11-30', cutoff)).toBe(true);
  expect(isArchivedRound('2026-12-01', cutoff)).toBe(false);
  expect(isArchivedRound(undefined, cutoff)).toBe(false);
  expect(isArchivedRound('invalid', cutoff)).toBe(false);
});

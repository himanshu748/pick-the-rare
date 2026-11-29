import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { checkBank } from '../shared/bank';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as unknown;

test('checkBank accepts fixture records and reports every rejection reason', () => {
  const report = checkBank(read('src/test/fixtures/bank.fixture.json'));
  expect(report.playable).toHaveLength(14);
  expect(report.rejected).toHaveLength(8);
  expect(report.byTier).toEqual({ 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2 });
  const reasons = new Set(report.rejected.flatMap(row => row.reasons));
  for (const reason of ['not approved', 'placeholder text', 'duplicate id', 'duplicate question', 'wrong shape', 'tier out of range', 'answers not distinct', 'too long']) {
    expect(reasons).toContain(reason);
  }
  expect(report.playable.every(q => q.author === 'TEST FIXTURE' && q.question.startsWith('[TEST FIXTURE]'))).toBe(true);
});


test('checkBank handles malformed input without throwing', () => {
  const report = checkBank([null, 3, { id: 'broken' }]);
  expect(report.playable).toHaveLength(0);
  expect(report.rejected).toHaveLength(3);
  expect(report.rejected.every(row => row.reasons.includes('wrong shape'))).toBe(true);
});

test('checkBank rejects every production seed TODO today', () => {
  const report = checkBank(read('content/seed_questions.json'));
  expect(report.playable).toHaveLength(0);
  expect(report.rejected).toHaveLength(60);
  expect(report.rejected.every(row => row.reasons.includes('not approved'))).toBe(true);
});

test('bank:check exits 1 on the current seed file and 0 on the playtest file', () => {
  const seed = spawnSync('npm', ['run', 'bank:check', '--silent'], { encoding: 'utf8' });
  expect(seed.status).toBe(1);
  expect(seed.stdout).toContain('Playable: 0');
  expect(seed.stdout).toContain('Rejected: 60');
  const playtest = spawnSync('npm', ['run', 'bank:check', '--silent', '--', 'content/playtest_questions.json'], { encoding: 'utf8' });
  expect(playtest.status).toBe(0);
  expect(playtest.stdout).toContain('Playable: 14');
  expect(playtest.stdout).toContain('Rejected: 0');
  expect(playtest.stdout).toContain('tier 7: 2');
});

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SAMPLE_REVEAL_LABEL, sampleRarest, sampleReveal } from '../shared/sampleReveal';

const norm = (s: string) => s.normalize('NFKC').trim().toLowerCase();

test('sample reveal is labelled as an example', () => {
  expect(SAMPLE_REVEAL_LABEL).toBe('Example, not real votes');
  const component = readFileSync('src/client/sampleReveal.tsx', 'utf8');
  expect(component).toContain('SAMPLE_REVEAL_LABEL');
});

test('sample reveal has four answers, shares summing to 100 and one rarest', () => {
  expect(sampleReveal.answers).toHaveLength(4);
  expect(sampleReveal.shares).toHaveLength(4);
  expect(sampleReveal.shares.reduce((a, b) => a + b, 0)).toBe(100);
  expect(sampleRarest(sampleReveal.shares)).toEqual([3]);
});

test('sample question is not taken from either question bank', () => {
  for (const file of ['content/seed_questions.json', 'content/playtest_questions.json']) {
    const raw = JSON.parse(readFileSync(file, 'utf8')) as unknown;
    const rows = (Array.isArray(raw) ? raw : (raw as { records: { question: string }[] }).records) as { question: string }[];
    expect(rows.map(r => norm(r.question))).not.toContain(norm(sampleReveal.question));
  }
});

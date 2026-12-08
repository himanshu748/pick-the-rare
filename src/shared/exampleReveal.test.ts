import { describe, expect, it } from 'vitest';
import { EXAMPLE_REVEAL, exampleRevealResult } from './exampleReveal';

describe('example reveal', () => {
  it('is labelled as illustrative and carries no question text', () => {
    expect(EXAMPLE_REVEAL.label).toMatch(/^Example reveal/);
    expect(EXAMPLE_REVEAL.label).toMatch(/not real votes/);
    expect(Object.keys(EXAMPLE_REVEAL)).not.toContain('question');
  });

  it('is scored by the same rules as a real round', () => {
    expect(exampleRevealResult()).toEqual({ eligible: true, total: 20, base: 9000, bonus: 500, points: 9500, winner: true });
  });
});

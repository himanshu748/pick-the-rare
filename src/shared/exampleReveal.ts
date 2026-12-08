import { score, type Choice, type Counts } from './rules';

/**
 * A fixed, made-up reveal used only to show new players what the end card looks like
 * before today's real reveal. It has no question text, is never stored or sent, and is
 * always rendered under an "Example" label so it cannot be mistaken for live votes.
 */
export const EXAMPLE_REVEAL = {
  label: 'Example reveal · illustrative numbers, not real votes',
  answers: ['Answer A', 'Answer B', 'Answer C', 'Answer D'] as const,
  counts: [8, 6, 4, 2] as Counts,
  pick: 3 as Choice,
  prediction: 0 as Choice,
} as const;

export function exampleRevealResult() {
  const { counts, pick, prediction } = EXAMPLE_REVEAL;
  const result = score(counts, pick, prediction);
  if (!result.eligible) throw new Error('Example reveal must be scoreable');
  return result;
}

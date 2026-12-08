// Read-only illustration of what a finished round looks like. It is not a
// round, never reaches the server, and is not drawn from either question bank.
// Shares are made-up example values, shown only under SAMPLE_REVEAL_LABEL.
export const SAMPLE_REVEAL_LABEL = 'Example, not real votes';

export const sampleReveal = {
  question: 'Which button do you press first in a lift?',
  answers: ['Your floor', 'Door close', 'Door open', 'Alarm bell'],
  shares: [52, 31, 13, 4],
  yourPick: 3,
} as const;

export function sampleRarest(shares: readonly number[]): number[] {
  const min = Math.min(...shares);
  return shares.flatMap((s, i) => (s === min ? [i] : []));
}

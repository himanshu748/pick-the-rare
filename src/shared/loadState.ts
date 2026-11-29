export type RoundLoadState = 'loading' | 'failure' | 'ready';

export function roundLoadState(loading: boolean, error: string, hasContent: boolean): RoundLoadState {
  if (loading && !hasContent) return 'loading';
  if (error && !hasContent) return 'failure';
  return 'ready';
}

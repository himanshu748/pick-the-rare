import { cutoff } from './rules';

export function isArchivedRound(day: string | undefined, now: number): boolean {
  if (day === undefined) return false;
  try {
    return cutoff(day) <= now;
  } catch {
    return false;
  }
}

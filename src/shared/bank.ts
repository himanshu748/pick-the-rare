import { validQuestion, type Question } from './rules';

export type BankReport = {
  playable: Question[];
  rejected: { index: number; id: string | null; reasons: string[] }[];
  byTier: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, number>;
};

const keys = ['id', 'question', 'answers', 'author', 'tier', 'approved'];
const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase();
const hasBadText = (value: string) => /https?:/i.test(value) || [...value].some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);

function recordReasons(value: unknown): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['wrong shape'];
  const q = value as Record<string, unknown>;
  if (Object.keys(q).length !== keys.length || keys.some(k => !(k in q))) return ['wrong shape'];
  if (typeof q.id !== 'string' || typeof q.question !== 'string' || typeof q.author !== 'string' ||
    !Array.isArray(q.answers) || q.answers.some(a => typeof a !== 'string') ||
    typeof q.approved !== 'boolean' || typeof q.tier !== 'number') return ['wrong shape'];
  const reasons: string[] = [];
  if (q.approved !== true) reasons.push('not approved');
  if (/TODO/i.test(q.question) || (q.answers as string[]).some(a => /TODO/i.test(a)) || /TODO/i.test(q.author)) reasons.push('placeholder text');
  if (!Number.isInteger(q.tier) || q.tier < 1 || q.tier > 7) reasons.push('tier out of range');
  const answers = q.answers as string[];
  if (answers.length !== 4) reasons.push('wrong shape');
  else if (new Set(answers.map(normalize)).size !== 4) reasons.push('answers not distinct');
  if (q.question.length > 160 || answers.some(a => a.length > 48)) reasons.push('too long');
  if (!q.question.trim() || !q.author.trim() || answers.some(a => !a.trim())) reasons.push('wrong shape');
  if ([q.question, q.author, ...answers].some(hasBadText)) reasons.push('wrong shape');
  return [...new Set(reasons)];
}


function questionShape(value: unknown): value is Question {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const q = value as Record<string, unknown>;
  return Object.keys(q).length === keys.length && keys.every(k => k in q) &&
    typeof q.id === 'string' && typeof q.question === 'string' && typeof q.author === 'string' &&
    Array.isArray(q.answers) && q.answers.every(a => typeof a === 'string') &&
    typeof q.approved === 'boolean' && typeof q.tier === 'number';
}

export function checkBank(input: unknown): BankReport {
  const source = input && typeof input === 'object' && !Array.isArray(input) && Array.isArray((input as { records?: unknown }).records)
    ? (input as { records: unknown[] }).records
    : input;
  const rows = Array.isArray(source) ? source : [];
  const playable: Question[] = [];
  const rejected: BankReport['rejected'] = [];
  const byTier = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 } as BankReport['byTier'];
  const ids = new Set<string>();
  const questions = new Set<string>();
  rows.forEach((row, index) => {
    const shaped = row && typeof row === 'object' && !Array.isArray(row) ? row as Partial<Question> : null;
    const id = typeof shaped?.id === 'string' ? shaped.id : null;
    const reasons = recordReasons(row);
    if (id && ids.has(id)) reasons.push('duplicate id');
    if (id) ids.add(id);
    if (typeof shaped?.question === 'string') {
      const normalized = normalize(shaped.question);
      if (questions.has(normalized)) reasons.push('duplicate question');
      questions.add(normalized);
    }
    const candidate = row as Question;
    const valid = questionShape(row) && validQuestion(candidate);
    if (!valid && !reasons.length) reasons.push('wrong shape');
    if (valid && !reasons.length) {
      playable.push({ ...candidate, answers: [...candidate.answers] });
      byTier[candidate.tier as keyof BankReport['byTier']]++;
    } else {
      rejected.push({ index, id, reasons: [...new Set(reasons)] });
    }
  });
  if (!Array.isArray(source)) rejected.push({ index: -1, id: null, reasons: ['wrong shape'] });
  return { playable, rejected, byTier };
}

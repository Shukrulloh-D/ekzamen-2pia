import type { Question } from '@/entities/question';

/** Совпадает ли вопрос с поиском: точный номер («42») или слово в тексте. */
export function matchesQuery(question: Question, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (/^\d+$/.test(q)) return String(question.n) === q;
  const haystack =
    question.kind === 'test'
      ? [question.q, ...question.options, question.note ?? ''].join(' ')
      : [question.q, question.short ?? '', question.a ?? ''].join(' ');
  return haystack.toLowerCase().includes(q);
}

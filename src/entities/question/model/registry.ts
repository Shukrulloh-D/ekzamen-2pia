import type { ExamId } from '@/entities/exam';
import { cheats } from '../content/cheats';
import { databasesIntroQuestions } from '../content/databases';
import { databasesGuide } from '../content/databases-guide';
import { databasesTheoryQuestions } from '../content/databases-theory';
import { philosophyQuestions } from '../content/philosophy';
import { philosophyExplanations } from '../content/philosophy-explain';
import { programmingCppQuestions } from '../content/programming-cpp';
import { programmingExplanations } from '../content/programming-explain';
import { programmingGuide } from '../content/programming-guide';
import { programmingVbQuestions } from '../content/programming-vb';
import { themes } from '../content/themes';
import { webQuestions } from '../content/web';
import { webExplanations } from '../content/web-explain';
import type { CheatSection, Explanation, Question, TestQuestion, Theme, TradQuestion } from './types';

const asTest = (examId: ExamId, list: TestQuestion[], explanations: Record<number, Explanation> = {}): Question[] =>
  list.map((q) => ({
    ...q,
    kind: 'test',
    examId,
    explanation: q.n ? explanations[q.n] : undefined,
    theme: themes[examId]?.find((t) => t.numbers.includes(q.n ?? 0))?.id,
  }));
const asTrad = (examId: ExamId, list: TradQuestion[], explanations: Record<string, string> = {}): Question[] =>
  list.map((q) => ({ ...q, kind: 'trad', examId, simple: q.simple ?? explanations[q.id] }));

/** Банк вопросов по предметам. Новый предмет: файл в content/ + строка здесь. */
const BANK: Record<ExamId, Question[]> = {
  philosophy: asTest('philosophy', philosophyQuestions, philosophyExplanations),
  programming: asTrad('programming', [...programmingVbQuestions, ...programmingCppQuestions], programmingExplanations),
  web: asTest('web', webQuestions, webExplanations),
  databases: asTrad('databases', [...databasesIntroQuestions, ...databasesTheoryQuestions]),
};

/** Советы «как готовиться и сдавать» по предмету. */
const GUIDES: Partial<Record<ExamId, string>> = {
  programming: programmingGuide,
  databases: databasesGuide,
};

export function getQuestions(examId: ExamId): Question[] {
  return BANK[examId];
}

export function getGuide(examId: ExamId): string | undefined {
  return GUIDES[examId];
}

/** Темы предмета (пусто, если предмет не разбит на темы). */
export function getThemes(examId: ExamId): Theme[] {
  return themes[examId] ?? [];
}

export function getCheats(examId: ExamId): CheatSection[] {
  return cheats[examId] ?? [];
}

const norm = (text: string) => text.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9<>#./*]/g, '');
/** Вопросы с разной формулировкой, но об одном и том же: [номер, номер]. */
const SAME_BY_HAND: Partial<Record<ExamId, Array<[number, number]>>> = { philosophy: [[47, 237], [101, 109]] };

/** id вопроса → ключ группы одинаковых вопросов. */
const groupOf = new Map<string, string>();
const groups = new Map<string, string[]>();
for (const [examId, questions] of Object.entries(BANK) as Array<[ExamId, Question[]]>) {
  for (const q of questions) {
    if (q.kind !== 'test') continue;
    const pair = SAME_BY_HAND[examId]?.find((numbers) => numbers.includes(q.n ?? 0));
    const key = pair ? `${examId}:${pair[0]}` : [examId, norm(q.q), norm(q.code ?? ''), norm(q.options[q.answer])].join(':');
    groupOf.set(q.id, key);
    groups.set(key, [...(groups.get(key) ?? []), q.id]);
  }
}

/** Сам вопрос и его повторы: ответ на один засчитывается всем. */
export function sameQuestionIds(id: string): string[] {
  return groups.get(groupOf.get(id) ?? '') ?? [id];
}

/** Убирает повторы одного и того же вопроса, оставляя первый. */
export function withoutRepeats(questions: Question[]): Question[] {
  const seen = new Set<string>();
  return questions.filter((q) => {
    const key = groupOf.get(q.id) ?? q.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

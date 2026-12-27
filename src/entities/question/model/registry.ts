import type { ExamId } from '@/entities/exam';
import { cheats } from '../content/cheats';
import { databasesIntroQuestions } from '../content/databases';
import { databasesExplanations } from '../content/databases-explain';
import { databasesGuide } from '../content/databases-guide';
import { databasesTheoryQuestions } from '../content/databases-theory';
import { philosophyQuestions } from '../content/philosophy';
import { philosophyExplanations } from '../content/philosophy-explain';
import { programmingCppQuestions } from '../content/programming-cpp';
import { programmingExplanations } from '../content/programming-explain';
import { programmingGuide } from '../content/programming-guide';
import { programmingVbQuestions } from '../content/programming-vb';
import { webQuestions } from '../content/web';
import { webExplanations } from '../content/web-explain';
import type { CheatSection, Explanation, Question, TestQuestion, TradQuestion } from './types';

/** «Правильно: теоцентризм (вариант C).» Буква из списка вопросов, как в «Все ответы». */
const rightAnswer = (q: TestQuestion) => `Правильно: ${q.options[q.answer].trim()} (вариант ${'ABCDE'[q.answer]}).`;

const asTest = (examId: ExamId, list: TestQuestion[], explanations: Record<number, Explanation> = {}): Question[] =>
  list.map((q) => ({ ...q, explain: q.explain ?? rightAnswer(q), kind: 'test', examId, explanation: q.n ? explanations[q.n] : undefined }));
const asTrad = (examId: ExamId, list: TradQuestion[], explanations: Record<string, string> = {}): Question[] =>
  list.map((q) => ({ ...q, kind: 'trad', examId, simple: q.simple ?? explanations[q.id] }));

/** Банк вопросов по предметам. Новый предмет: файл в content/ + строка здесь. */
const BANK: Record<ExamId, Question[]> = {
  philosophy: asTest('philosophy', philosophyQuestions, philosophyExplanations),
  programming: asTrad('programming', [...programmingVbQuestions, ...programmingCppQuestions], programmingExplanations),
  web: asTest('web', webQuestions, webExplanations),
  databases: asTrad('databases', [...databasesIntroQuestions, ...databasesTheoryQuestions], databasesExplanations),
};

/** Советы «как готовиться и сдавать» по предмету. */
const GUIDES: Partial<Record<ExamId, string>> = {
  programming: programmingGuide,
  databases: databasesGuide,
};

export function getQuestions(examId: ExamId): Question[] {
  return BANK[examId];
}

export function getCheats(examId: ExamId): CheatSection[] {
  return cheats[examId] ?? [];
}

export function getGuide(examId: ExamId): string | undefined {
  return GUIDES[examId];
}

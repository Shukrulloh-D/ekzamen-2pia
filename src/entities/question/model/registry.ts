import type { ExamId } from '@/entities/exam';
import { databasesQuestions } from '../content/databases';
import { philosophyQuestions } from '../content/philosophy';
import { programmingCppQuestions } from '../content/programming-cpp';
import { programmingGuide } from '../content/programming-guide';
import { programmingVbQuestions } from '../content/programming-vb';
import { webQuestions } from '../content/web';
import type { Question, TestQuestion, TradQuestion } from './types';

const asTest = (examId: ExamId, list: TestQuestion[]): Question[] =>
  list.map((q) => ({ ...q, kind: 'test', examId }));
const asTrad = (examId: ExamId, list: TradQuestion[]): Question[] =>
  list.map((q) => ({ ...q, kind: 'trad', examId }));

/** Банк вопросов по предметам. Новый предмет: файл в content/ + строка здесь. */
const BANK: Record<ExamId, Question[]> = {
  philosophy: asTest('philosophy', philosophyQuestions),
  programming: asTrad('programming', [...programmingVbQuestions, ...programmingCppQuestions]),
  web: asTest('web', webQuestions),
  databases: asTrad('databases', databasesQuestions),
};

/** Советы «как готовиться и сдавать» по предмету. */
const GUIDES: Partial<Record<ExamId, string>> = {
  programming: programmingGuide,
};

export function getQuestions(examId: ExamId): Question[] {
  return BANK[examId];
}

export function getGuide(examId: ExamId): string | undefined {
  return GUIDES[examId];
}

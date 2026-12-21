import type { ExamId } from '@/entities/exam';
import { databasesQuestions } from '../content/databases';
import { philosophyQuestions } from '../content/philosophy';
import { philosophyExplanations } from '../content/philosophy-explain';
import { programmingCppQuestions } from '../content/programming-cpp';
import { programmingExplanations } from '../content/programming-explain';
import { programmingGuide } from '../content/programming-guide';
import { programmingVbQuestions } from '../content/programming-vb';
import { webQuestions } from '../content/web';
import type { Explanation, Question, TestQuestion, TradQuestion } from './types';

const asTest = (examId: ExamId, list: TestQuestion[], explanations: Record<number, Explanation> = {}): Question[] =>
  list.map((q) => ({ ...q, kind: 'test', examId, explanation: q.n ? explanations[q.n] : undefined }));
const asTrad = (examId: ExamId, list: TradQuestion[], explanations: Record<string, string> = {}): Question[] =>
  list.map((q) => ({ ...q, kind: 'trad', examId, simple: q.simple ?? explanations[q.id] }));

/** Банк вопросов по предметам. Новый предмет: файл в content/ + строка здесь. */
const BANK: Record<ExamId, Question[]> = {
  philosophy: asTest('philosophy', philosophyQuestions, philosophyExplanations),
  programming: asTrad('programming', [...programmingVbQuestions, ...programmingCppQuestions], programmingExplanations),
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

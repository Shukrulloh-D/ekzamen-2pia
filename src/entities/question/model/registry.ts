import type { ExamId } from '@/entities/exam';
import { databasesBasics } from '../content/basics-databases';
import { programmingBasics } from '../content/basics-programming';
import { webBasics } from '../content/basics-web';
import { cheats } from '../content/cheats';
import { databasesIntroQuestions } from '../content/databases';
import { databasesExplanations } from '../content/databases-explain';
import { databasesGuide } from '../content/databases-guide';
import { databasesPoints } from '../content/databases-points';
import { databasesQuiz } from '../content/databases-quiz';
import { databasesTheoryQuestions } from '../content/databases-theory';
import { philosophyQuestions } from '../content/philosophy';
import { philosophyExplanations } from '../content/philosophy-explain';
import { programmingCppQuestions } from '../content/programming-cpp';
import { programmingExplanations } from '../content/programming-explain';
import { programmingGuide } from '../content/programming-guide';
import { programmingPoints } from '../content/programming-points';
import { programmingQuiz } from '../content/programming-quiz';
import { programmingThemes } from '../content/programming-themes';
import { programmingVbQuestions } from '../content/programming-vb';
import { programmingZero } from '../content/programming-zero';
import { webQuestions } from '../content/web';
import { webExplanations } from '../content/web-explain';
import { partTitle } from '../lib/label';
import type { BasicsChapter, CheatSection, Explanation, Question, QuizTheme, TestItem, TestQuestion, TradQuestion } from './types';

/** «Правильно: теоцентризм (вариант C).» Буква из списка вопросов, как в «Все ответы». */
const rightAnswer = (q: TestQuestion) => `Правильно: ${q.options[q.answer].trim()} (вариант ${'ABCDE'[q.answer]}).`;

const asTest = (examId: ExamId, list: TestQuestion[], explanations: Record<number, Explanation> = {}): Question[] =>
  list.map((q) => ({ ...q, explain: q.explain ?? rightAnswer(q), kind: 'test', examId, explanation: q.n ? explanations[q.n] : undefined }));
interface TradExtras {
  simple?: Record<string, string>;
  zero?: Record<string, string>;
  points?: Record<string, string[]>;
}

const asTrad = (examId: ExamId, list: TradQuestion[], { simple = {}, zero = {}, points = {} }: TradExtras): Question[] =>
  list.map((q) => ({
    ...q,
    kind: 'trad',
    examId,
    simple: q.simple ?? simple[q.id],
    zero: q.zero ?? zero[q.id],
    points: q.points ?? points[q.id],
  }));

/** Банк вопросов по предметам. Новый предмет: файл в content/ + строка здесь. */
const BANK: Record<ExamId, Question[]> = {
  philosophy: asTest('philosophy', philosophyQuestions, philosophyExplanations),
  programming: asTrad('programming', [...programmingVbQuestions, ...programmingCppQuestions], {
    simple: programmingExplanations, zero: programmingZero, points: programmingPoints,
  }),
  web: asTest('web', webQuestions, webExplanations),
  databases: asTrad('databases', [...databasesIntroQuestions, ...databasesTheoryQuestions], {
    zero: databasesExplanations, points: databasesPoints,
  }),
};

/** Советы «как готовиться и сдавать» по предмету. */
const GUIDES: Partial<Record<ExamId, string>> = {
  programming: programmingGuide,
  databases: databasesGuide,
};

/** Мини-тесты по вопросам билетов. В getQuestions не входят, чтобы не раздувать счётчик и прогресс предмета. */
const asQuiz = (examId: ExamId, quiz: Record<string, TestQuestion[]>): Record<string, TestItem[]> =>
  Object.fromEntries(Object.entries(quiz).map(([id, list]) => [id, list.map((q): TestItem => ({ ...q, kind: 'test', examId }))]));

const QUIZZES: Partial<Record<ExamId, Record<string, TestItem[]>>> = {
  programming: asQuiz('programming', programmingQuiz),
  databases: asQuiz('databases', databasesQuiz),
};

const THEMES: Partial<Record<ExamId, QuizTheme[]>> = {
  programming: programmingThemes,
};

/** Мини-тест к одному вопросу билета (пусто, если его ещё нет). */
export function getQuiz(examId: ExamId, questionId: string): TestItem[] {
  return QUIZZES[examId]?.[questionId] ?? [];
}

/** Темы спидрана: свой порядок предмета или просто его разделы. Только вопросы, к которым есть мини-тест. */
export function getQuizThemes(examId: ExamId): QuizTheme[] {
  const themes = THEMES[examId] ?? themesFromParts(examId);
  return themes
    .map((theme) => ({ ...theme, ids: theme.ids.filter((id) => getQuiz(examId, id).length > 0) }))
    .filter((theme) => theme.ids.length > 0);
}

function themesFromParts(examId: ExamId): QuizTheme[] {
  const byPart = new Map<string, string[]>();
  for (const q of BANK[examId]) {
    if (q.kind !== 'trad') continue;
    const part = q.part ?? '';
    byPart.set(part, [...(byPart.get(part) ?? []), q.id]);
  }
  return [...byPart].map(([part, ids]) => ({ title: partTitle(part), ids }));
}

export function getQuestions(examId: ExamId): Question[] {
  return BANK[examId];
}

export function getCheats(examId: ExamId): CheatSection[] {
  return cheats[examId] ?? [];
}

/** Раздел «С нуля»: главы по порядку (пусто, если их ещё нет). */
const BASICS: Partial<Record<ExamId, BasicsChapter[]>> = {
  programming: programmingBasics,
  web: webBasics,
  databases: databasesBasics,
};

export function getBasics(examId: ExamId): BasicsChapter[] {
  return BASICS[examId] ?? [];
}

export function getGuide(examId: ExamId): string | undefined {
  return GUIDES[examId];
}

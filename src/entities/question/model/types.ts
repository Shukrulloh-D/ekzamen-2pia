import type { ExamId } from '@/entities/exam';

/** Тестовый вопрос: варианты ответа, answer — индекс правильного (с нуля). */
export interface TestQuestion {
  id: string;
  /** Номер вопроса в списке преподавателя. */
  n?: number;
  q: string;
  /** Кусок кода к вопросу (показывается отдельным блоком под вопросом). */
  code?: string;
  options: string[];
  answer: number;
  explain?: string;
  /** Пояснение к спорному ключу. */
  note?: string;
  /** Объяснение простыми словами и зацепка для памяти (подставляется из *-explain.ts). */
  explanation?: Explanation;
}

/** Объяснение вопроса «по-человечески». */
export interface Explanation {
  /** Суть простыми словами, 2–4 предложения. */
  simple: string;
  /** Короткая зацепка: что запомнить. */
  remember: string;
}

/** Вопрос традиционного экзамена (билет). Текст поддерживает **жирный** и переносы строк. */
export interface TradQuestion {
  id: string;
  n?: number;
  /** Раздел: «VB», «C++», «Задача». */
  part?: string;
  q: string;
  /** «Если по-простому»: суть на пальцах, чтобы понять (подставляется из *-explain.ts). */
  simple?: string;
  /** С чего начать ответ — 2–4 предложения. */
  short?: string;
  /** Основной ответ. */
  a?: string;
  code?: string;
  /** Ключ схемы из diagrams.ts. */
  img?: string;
  /** Возможные дополнительные вопросы: [вопрос, ответ]. */
  ask?: Array<[string, string]>;
}

export type Question =
  | (TestQuestion & { kind: 'test'; examId: ExamId })
  | (TradQuestion & { kind: 'trad'; examId: ExamId });

export type TestItem = Extract<Question, { kind: 'test' }>;
export type TradItem = Extract<Question, { kind: 'trad' }>;

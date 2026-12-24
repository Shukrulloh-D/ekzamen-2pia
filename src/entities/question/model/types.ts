import type { ExamId } from '@/entities/exam';

/** Тестовый вопрос: варианты ответа, answer — индекс правильного (с нуля). */
export interface TestQuestion {
  id: string;
  /** Номер вопроса в списке. */
  n?: number;
  q: string;
  /** Кусок кода к вопросу (показывается отдельным блоком под вопросом). */
  code?: string;
  options: string[];
  answer: number;
  /** Где в вопросе ловушка. */
  note?: string;
  /** id темы (подставляется из themes.ts). */
  theme?: string;
  /** Объяснение простыми словами и зацепка для памяти (подставляется из *-explain.ts). */
  explanation?: Explanation;
}

/** Тема тестового предмета. */
export interface Theme {
  id: string;
  title: string;
  /** Кого и что тут встретишь. */
  hint: string;
  /** Номера вопросов (n). */
  numbers: number[];
}

/** Раздел шпаргалки: пары «увидел — вспомни». */
export interface CheatSection {
  title: string;
  rows: Array<[string, string]>;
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
  /** Имя схемы из diagrams.ts. */
  img?: string;
  /** Возможные дополнительные вопросы: [вопрос, ответ]. */
  ask?: Array<[string, string]>;
}

export type Question =
  | (TestQuestion & { kind: 'test'; examId: ExamId })
  | (TradQuestion & { kind: 'trad'; examId: ExamId });

export type TestItem = Extract<Question, { kind: 'test' }>;
export type TradItem = Extract<Question, { kind: 'trad' }>;

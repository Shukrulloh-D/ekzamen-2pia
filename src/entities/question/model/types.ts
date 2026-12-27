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
  explain?: string;
  /** Где в вопросе ловушка. */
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

/** Раздел шпаргалки: пары «увидел в вопросе» и «ответ». */
export interface CheatSection {
  title: string;
  rows: Array<[cue: string, answer: string]>;
  /** Не дописывать годы жизни к именам (они уже есть или мешают). */
  plain?: boolean;
}

/** Глава раздела «С нуля». Текст как в билетах: **жирный**, списки, код между строками ~~~. */
export interface BasicsChapter {
  id: string;
  title: string;
  text: string;
  code?: string;
  /** Имя схемы из diagrams.ts. */
  img?: string;
  /** Одна-две строки, которые стоит запомнить. */
  remember?: string;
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
  /** «Понять с нуля»: объяснение от простого к сложному, скрыто под кнопкой. Код внутри: между строками ~~~. */
  zero?: string;
  /** Опорные пункты ответа (3–5): остаются на виду и служат подсказкой, когда рассказываешь сам. */
  points?: string[];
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

/** Тема спидрана: вопросы, которые проще учить вместе. */
export interface QuizTheme {
  title: string;
  ids: string[];
}

export type Question =
  | (TestQuestion & { kind: 'test'; examId: ExamId })
  | (TradQuestion & { kind: 'trad'; examId: ExamId });

export type TestItem = Extract<Question, { kind: 'test' }>;
export type TradItem = Extract<Question, { kind: 'trad' }>;

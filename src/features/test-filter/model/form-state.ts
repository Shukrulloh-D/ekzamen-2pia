import type { ExamId } from '@/entities/exam';
import type { CheckMode, QuestionPool, StudyConfig } from '@/features/study-queue';
import { readJson, writeJson } from '@/shared/lib';

const KEY = 'ekz2pia-test-form-v1';

/** Откуда брать вопросы: все подряд, сколько-то случайных или номера от и до. */
export type Scope = 'all' | 'random' | 'range';

/** Что выбрано на экране настройки. Номера храним строками, чтобы поле можно было спокойно стереть. */
export interface TestForm {
  scope: Scope;
  /** Сколько случайных вопросов. */
  count: number;
  from: string;
  to: string;
  /** Сколько взять из диапазона (0 — все). */
  rangeCount: number;
  pool: QuestionPool;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  check: CheckMode;
  minutes: number;
}

const defaults = (maxNumber: number): TestForm => ({
  scope: 'random',
  count: 20,
  from: '1',
  to: String(Math.min(50, maxNumber)),
  rangeCount: 0,
  pool: 'all',
  shuffleQuestions: true,
  shuffleOptions: true,
  check: 'learn',
  minutes: 0,
});

/** Настройки прошлого теста по этому предмету, чтобы не выставлять всё заново. */
export function loadForm(examId: ExamId, maxNumber: number): TestForm {
  return { ...defaults(maxNumber), ...readJson<Record<string, Partial<TestForm>>>(KEY, {})[examId] };
}

export function saveForm(examId: ExamId, form: TestForm) {
  writeJson(KEY, { ...readJson<Record<string, Partial<TestForm>>>(KEY, {}), [examId]: form });
}

/** Номера из полей «с» и «по»: пустое поле значит край списка, перепутанные местами меняем сами. */
export function rangeOf(form: TestForm, maxNumber: number): [from: number, to: number] {
  const clamp = (value: string, fallback: number) => Math.min(maxNumber, Math.max(1, Number.parseInt(value, 10) || fallback));
  const from = clamp(form.from, 1);
  const to = clamp(form.to, maxNumber);
  return from <= to ? [from, to] : [to, from];
}

export function toConfig(form: TestForm, maxNumber: number): StudyConfig {
  const [from, to] = form.scope === 'range' ? rangeOf(form, maxNumber) : [1, Number.MAX_SAFE_INTEGER];
  return {
    mode: 'custom',
    count: form.scope === 'random' ? form.count : form.scope === 'range' ? form.rangeCount : 0,
    from,
    to,
    pool: form.pool,
    order: form.shuffleQuestions ? 'random' : 'sequential',
    options: form.shuffleOptions ? 'random' : 'original',
    check: form.check,
    minutes: form.check === 'exam' ? form.minutes : 0,
  };
}

/** Готовые куски списка: по 50, 25 или 10 вопросов, чтобы их было не больше шести-семи. */
export function rangeBlocks(maxNumber: number): Array<[from: number, to: number]> {
  const step = maxNumber > 150 ? 50 : maxNumber > 60 ? 25 : 10;
  const blocks: Array<[number, number]> = [];
  for (let from = 1; from <= maxNumber; from += step) blocks.push([from, Math.min(from + step - 1, maxNumber)]);
  return blocks;
}

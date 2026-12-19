import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from '@/shared/lib';
import { recordAnswer } from './activity';
import type { Grade, ProgressRecord, ProgressState } from './types';

// Ключ совпадает со старой версией сайта, чтобы прогресс не потерялся.
const RECORDS_KEY = 'ekz2pia-progress-v1';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
/** Через сколько дней повторить вопрос в коробке 1..5 (под сжатые сроки сессии). */
const BOX_INTERVAL_DAYS = [0, 0, 1, 2, 4, 5];
/** С этой коробки вопрос считается выученным: нужно 3 успешных ответа с перерывами (или 2 «знаю хорошо»). */
export const LEARNED_BOX = 4;

let state: ProgressState = {
  records: readJson<Record<string, ProgressRecord>>(RECORDS_KEY, {}),
};
const listeners = new Set<() => void>();

function commit(next: ProgressState) {
  state = next;
  writeJson(RECORDS_KEY, state.records);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const emptyRecord = (): ProgressRecord => ({ box: 0, due: 0, seen: 0, wrong: 0, lastWrong: false });

/**
 * Записать ответ и запланировать повторение.
 * - «Не знал»: назад в первую коробку, вопрос вернётся в ближайшей тренировке.
 * - «Сложно»: коробка не растёт, повтор через 6 часов.
 * - «Почти знал» / верно в тесте: коробка +1 (повтор через 1, 2, 4, 5 дней).
 * - «Знаю хорошо»: коробка +2.
 * deadline — начало экзамена: повтор не планируется позже, чем за 12 часов до него.
 */
export function gradeQuestion(id: string, grade: Grade, deadline?: number) {
  const now = Date.now();
  const record = { ...(state.records[id] ?? emptyRecord()), last: now };
  record.seen += 1;

  let interval: number;
  if (grade === 'again') {
    record.box = 1;
    record.wrong += 1;
    record.lastWrong = true;
    interval = 0;
  } else if (grade === 'hard') {
    record.box = Math.max(1, record.box);
    record.lastWrong = true;
    interval = 6 * HOUR_MS;
  } else {
    record.box = Math.min(5, Math.max(1, record.box) + (grade === 'easy' ? 2 : 1));
    record.lastWrong = false;
    interval = BOX_INTERVAL_DAYS[record.box] * DAY_MS;
  }

  let due = now + interval;
  if (deadline !== undefined) {
    const latest = deadline - 12 * HOUR_MS;
    if (latest > now) due = Math.min(due, latest);
  }
  record.due = due;

  commit({ records: { ...state.records, [id]: record } });
  recordAnswer(grade === 'good' || grade === 'easy');
}

export function resetProgress(ids: string[]) {
  const records = { ...state.records };
  ids.forEach((id) => delete records[id]);
  commit({ records });
}

/** Заменить весь прогресс (импорт из файла). */
export function replaceProgress(records: Record<string, ProgressRecord>) {
  commit({ records });
}

export function getProgress(): ProgressState {
  return state;
}

/** Подписка компонента на прогресс: перерисуется после каждого ответа. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}

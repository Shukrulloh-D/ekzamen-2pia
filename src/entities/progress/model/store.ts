import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from '@/shared/lib';
import type { Grade, ProgressRecord, ProgressState } from './types';

// Ключи совпадают со старой версией сайта, чтобы прогресс не потерялся при переходе на React.
const RECORDS_KEY = 'ekz2pia-progress-v1';
const DAYS_KEY = 'ekz2pia-active-days-v1';

const DAY_MS = 86_400_000;
/** Через сколько дней повторить вопрос в коробке 1..5 (под сжатые сроки сессии). */
const BOX_INTERVAL_DAYS = [0, 0, 1, 2, 4, 7];
/** С этой коробки вопрос считается выученным. */
export const LEARNED_BOX = 4;

let state: ProgressState = {
  records: readJson<Record<string, ProgressRecord>>(RECORDS_KEY, {}),
  activeDays: readJson<string[]>(DAYS_KEY, []),
};
const listeners = new Set<() => void>();

function commit(next: ProgressState) {
  state = next;
  writeJson(RECORDS_KEY, state.records);
  writeJson(DAYS_KEY, state.activeDays);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const todayKey = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD в местном времени

export const emptyRecord = (): ProgressRecord => ({ box: 0, due: 0, seen: 0, wrong: 0, lastWrong: false });

/** Записать ответ: верно — коробка выше, частично — остаётся, неверно — назад в первую. */
export function gradeQuestion(id: string, grade: Grade) {
  const record = { ...(state.records[id] ?? emptyRecord()) };
  record.seen += 1;
  if (grade === 'good') {
    record.box = Math.min(5, Math.max(1, record.box) + 1);
    record.lastWrong = false;
  } else if (grade === 'partial') {
    record.box = Math.max(1, record.box);
    record.lastWrong = true;
  } else {
    record.box = 1;
    record.wrong += 1;
    record.lastWrong = true;
  }
  record.due = Date.now() + BOX_INTERVAL_DAYS[record.box] * DAY_MS;

  const today = todayKey();
  const activeDays = state.activeDays.includes(today) ? state.activeDays : [...state.activeDays, today].slice(-60);
  commit({ records: { ...state.records, [id]: record }, activeDays });
}

export function resetProgress(ids: string[]) {
  const records = { ...state.records };
  ids.forEach((id) => delete records[id]);
  commit({ ...state, records });
}

export function getProgress(): ProgressState {
  return state;
}

/** Подписка компонента на прогресс: перерисуется после каждого ответа. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}

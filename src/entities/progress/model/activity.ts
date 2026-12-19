import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from '@/shared/lib';

/** Сколько ответов дано за день и сколько из них верных. */
export interface DayActivity {
  answered: number;
  correct: number;
}

/** Итог одного теста. */
export interface TestRecord {
  at: number;
  examId: string;
  correct: number;
  total: number;
}

export interface ActivityState {
  /** Ключ — дата YYYY-MM-DD в местном времени. */
  days: Record<string, DayActivity>;
  tests: TestRecord[];
  /** Избранные вопросы (id). */
  favorites: string[];
}

const KEY = 'ekz2pia-activity-v1';
const MAX_TESTS = 200;

let state: ActivityState = { days: {}, tests: [], favorites: [], ...readJson<Partial<ActivityState>>(KEY, {}) };
const listeners = new Set<() => void>();

function commit(next: ActivityState) {
  state = next;
  writeJson(KEY, state);
  listeners.forEach((listener) => listener());
}

/** YYYY-MM-DD в местном времени. */
export const dayKey = (date = new Date()) => date.toLocaleDateString('sv-SE');

export function recordAnswer(correct: boolean) {
  const key = dayKey();
  const day = state.days[key] ?? { answered: 0, correct: 0 };
  commit({ ...state, days: { ...state.days, [key]: { answered: day.answered + 1, correct: day.correct + (correct ? 1 : 0) } } });
}

export function recordTest(test: Omit<TestRecord, 'at'>) {
  commit({ ...state, tests: [...state.tests, { ...test, at: Date.now() }].slice(-MAX_TESTS) });
}

export function toggleFavorite(id: string) {
  const favorites = state.favorites.includes(id) ? state.favorites.filter((f) => f !== id) : [...state.favorites, id];
  commit({ ...state, favorites });
}

export function getActivity(): ActivityState {
  return state;
}

export function replaceActivity(next: ActivityState) {
  commit(next);
}

export function useActivity(): ActivityState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getActivity,
    getActivity,
  );
}

import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from '@/shared/lib';
import { recordAnswer } from './activity';
import type { Grade, ProgressRecord, ProgressState } from './types';

// Ключ совпадает со старой версией сайта, чтобы прогресс не потерялся.
const RECORDS_KEY = 'ekz2pia-progress-v1';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
/** Через сколько часов повторить вопрос в коробке 0..5. */
const BOX_HOURS = [0, 0, 24, 48, 96, 120];
/** То же, когда до экзамена меньше 4 дней: иначе второй круг не успеть. */
const BOX_HOURS_SOON = [0, 0, 3, 12, 24, 24];
const SOON_MS = 4 * DAY_MS;
/** С этой коробки вопрос выучен: два верных ответа с перерывом (или одно «Знаю» на карточке). */
export const LEARNED_BOX = 3;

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
 * - «Сложно»: коробка не растёт, повтор через несколько часов.
 * - «Почти знал» / верно в тесте: коробка +1.
 * - «Знаю хорошо»: коробка +2.
 * ids — вопрос и его повторы в списке: ответ засчитывается всем сразу.
 * deadline — начало экзамена: чем он ближе, тем чаще повторы; позже чем за 12 часов до него повтор не ставится.
 */
export function gradeQuestion(ids: string[], grade: Grade, deadline?: number) {
  const now = Date.now();
  const records = { ...state.records };
  for (const id of ids) records[id] = nextRecord(records[id], grade, now, deadline);
  commit({ records });
  recordAnswer(grade === 'good' || grade === 'easy');
}

function nextRecord(previous: ProgressRecord | undefined, grade: Grade, now: number, deadline?: number): ProgressRecord {
  const record = { ...(previous ?? emptyRecord()), last: now };
  const soon = deadline !== undefined && deadline - now < SOON_MS;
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
    interval = (soon ? 3 : 6) * HOUR_MS;
  } else {
    record.box = Math.min(5, Math.max(1, record.box) + (grade === 'easy' ? 2 : 1));
    record.lastWrong = false;
    interval = (soon ? BOX_HOURS_SOON : BOX_HOURS)[record.box] * HOUR_MS;
  }

  let due = now + interval;
  if (deadline !== undefined) {
    const latest = deadline - 12 * HOUR_MS;
    if (latest > now) due = Math.min(due, latest);
  }
  record.due = due;
  return record;
}

export function resetProgress(ids: string[]) {
  const records = { ...state.records };
  ids.forEach((id) => delete records[id]);
  commit({ records });
}

export function getProgress(): ProgressState {
  return state;
}

/** Подписка компонента на прогресс: перерисуется после каждого ответа. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}

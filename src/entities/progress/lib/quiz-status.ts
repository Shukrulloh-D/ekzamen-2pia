import type { ProgressState } from '../model/types';

export type QuizStatus = 'new' | 'started' | 'passed';

/** Мини-тест сдан, когда на каждое задание в последний раз ответил верно. */
export function quizStatus(ids: string[], { records }: ProgressState): QuizStatus {
  const seen = ids.filter((id) => records[id]);
  if (ids.length === 0 || seen.length === 0) return 'new';
  return seen.length === ids.length && seen.every((id) => !records[id].lastWrong) ? 'passed' : 'started';
}

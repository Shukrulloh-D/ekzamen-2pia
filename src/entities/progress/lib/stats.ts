import { LEARNED_BOX } from '../model/store';
import type { ExamStats, ProgressState } from '../model/types';

export function computeStats(ids: string[], progress: ProgressState, now = Date.now()): ExamStats {
  let learned = 0, due = 0, fresh = 0, mistakes = 0, boxes = 0;
  for (const id of ids) {
    const record = progress.records[id];
    if (!record) {
      fresh++;
      continue;
    }
    boxes += Math.max(0, Math.min(record.box, LEARNED_BOX) - 1); // коробка 1 (после ошибки) — ещё 0%
    if (record.box >= LEARNED_BOX) learned++;
    if (record.due <= now) due++;
    if (record.lastWrong) mistakes++;
  }
  const total = ids.length;
  return {
    total, learned, due, fresh, mistakes,
    percent: total ? Math.round((learned / total) * 100) : 0,
    // Освоение учитывает и частично выученные вопросы: каждый верный шаг к «выучено» даёт долю.
    mastery: total ? Math.round((boxes / (total * (LEARNED_BOX - 1))) * 100) : 0,
  };
}

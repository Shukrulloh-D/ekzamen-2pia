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
    boxes += Math.min(record.box, LEARNED_BOX);
    if (record.box >= LEARNED_BOX) learned++;
    if (record.due <= now) due++;
    if (record.lastWrong) mistakes++;
  }
  const total = ids.length;
  return {
    total, learned, due, fresh, mistakes,
    percent: total ? Math.round((learned / total) * 100) : 0,
    // Освоение учитывает и частично выученные вопросы: каждая коробка до «выучено» даёт долю.
    mastery: total ? Math.round((boxes / (total * LEARNED_BOX)) * 100) : 0,
  };
}

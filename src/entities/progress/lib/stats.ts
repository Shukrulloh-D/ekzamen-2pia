import { LEARNED_BOX } from '../model/store';
import type { ExamStats, ProgressState } from '../model/types';

export function computeStats(ids: string[], progress: ProgressState, now = Date.now()): ExamStats {
  let learned = 0, due = 0, fresh = 0, mistakes = 0;
  for (const id of ids) {
    const record = progress.records[id];
    if (!record) {
      fresh++;
      continue;
    }
    if (record.box >= LEARNED_BOX) learned++;
    if (record.due <= now) due++;
    if (record.lastWrong) mistakes++;
  }
  const total = ids.length;
  return { total, learned, due, fresh, mistakes, percent: total ? Math.round((learned / total) * 100) : 0 };
}

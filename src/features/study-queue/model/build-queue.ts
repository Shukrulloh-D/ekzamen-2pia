import { LEARNED_BOX, type ProgressState } from '@/entities/progress';
import type { Question } from '@/entities/question';
import { shuffle } from '@/shared/lib';
import { CRAM_SESSION_SIZE, SMART_SESSION_SIZE, type StudyConfig } from './config';

const DAY_MS = 86_400_000;

/** Номер вопроса для диапазона «с … по …» (у задач без номера — после всех). */
const numberOf = (q: Question, index: number) => q.n ?? 10_000 + index;

/** Собирает очередь вопросов для сессии по настройкам. */
export function buildQueue(
  pool: Question[],
  config: StudyConfig,
  progress: ProgressState,
  favorites: readonly string[] = [],
  now = Date.now(),
): Question[] {
  const { records } = progress;

  switch (config.mode) {
    case 'mistakes':
      return shuffle(pool.filter((q) => records[q.id]?.lastWrong));
    case 'all':
      return shuffle(pool);
    case 'smart':
    case 'mixed': {
      // Сначала то, что пора повторить (самое слабое раньше), потом новое.
      const due = pool
        .filter((q) => records[q.id] && records[q.id].due <= now)
        .sort((a, b) => records[a.id].box - records[b.id].box);
      const fresh = shuffle(pool.filter((q) => !records[q.id]));
      const queue = [...due, ...fresh].slice(0, SMART_SESSION_SIZE);
      return config.mode === 'mixed' ? shuffle(queue) : queue;
    }
    case 'cram': {
      // Чем больше ошибок, ниже коробка и дольше не повторял — тем выше в списке. Новые — в конце.
      const weight = (q: Question) => {
        const r = records[q.id];
        if (!r) return 0;
        const idleDays = r.last ? (now - r.last) / DAY_MS : 3;
        return r.wrong * 3 + (5 - r.box) * 2 + Math.min(idleDays, 7) + (r.lastWrong ? 5 : 0);
      };
      return pool
        .map((q) => ({ q, w: weight(q) + Math.random() * 0.5 }))
        .sort((a, b) => b.w - a.w)
        .slice(0, CRAM_SESSION_SIZE)
        .map(({ q }) => q);
    }
    case 'custom': {
      const filtered = pool.filter((q, i) => {
        const n = numberOf(q, i);
        if (n < config.from || n > config.to) return false;
        const record = records[q.id];
        if (config.pool === 'new') return !record;
        if (config.pool === 'unlearned') return !record || record.box < LEARNED_BOX;
        if (config.pool === 'mistakes') return Boolean(record?.lastWrong);
        if (config.pool === 'favorites') return favorites.includes(q.id);
        return true;
      });
      const ordered = config.order === 'random' ? shuffle(filtered) : filtered;
      return config.count > 0 ? ordered.slice(0, config.count) : ordered;
    }
  }
}

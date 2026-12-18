import { LEARNED_BOX, type ProgressState } from '@/entities/progress';
import type { Question } from '@/entities/question';
import { shuffle } from '@/shared/lib';
import { SMART_SESSION_SIZE, type StudyConfig } from './config';

/** Номер вопроса для диапазона «с … по …» (у задач без номера — после всех). */
const numberOf = (q: Question, index: number) => q.n ?? 10_000 + index;

/** Собирает очередь вопросов для сессии по настройкам. */
export function buildQueue(pool: Question[], config: StudyConfig, progress: ProgressState, now = Date.now()): Question[] {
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
    case 'custom': {
      const filtered = pool.filter((q, i) => {
        const n = numberOf(q, i);
        if (n < config.from || n > config.to) return false;
        const record = records[q.id];
        if (config.pool === 'new') return !record;
        if (config.pool === 'unlearned') return !record || record.box < LEARNED_BOX;
        if (config.pool === 'mistakes') return Boolean(record?.lastWrong);
        return true;
      });
      const ordered = config.order === 'random' ? shuffle(filtered) : filtered;
      return config.count > 0 ? ordered.slice(0, config.count) : ordered;
    }
  }
}

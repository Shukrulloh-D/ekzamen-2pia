import { LEARNED_BOX, type ProgressState } from '@/entities/progress';
import type { Question } from '@/entities/question';
import { shuffle } from '@/shared/lib';
import { CRAM_SESSION_SIZE, SMART_SESSION_SIZE, type QuestionPool, type StudyConfig } from './config';

const DAY_MS = 86_400_000;

/** Номер вопроса для диапазона «с … по …» (у задач без номера — после всех). */
const numberOf = (q: Question, index: number) => q.n ?? 10_000 + index;

/** Подходит ли вопрос под фильтр «Какие вопросы». */
export function matchesPool(id: string, pool: QuestionPool, { records }: ProgressState, favorites: readonly string[]): boolean {
  const record = records[id];
  switch (pool) {
    case 'all': return true;
    case 'new': return !record;
    case 'unlearned': return !record || record.box < LEARNED_BOX;
    case 'mistakes': return Boolean(record?.lastWrong);
    case 'favorites': return favorites.includes(id);
  }
}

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
    case 'smart': {
      // Сначала то, что пора повторить (самое слабое раньше), потом новое.
      const due = pool
        .filter((q) => records[q.id] && records[q.id].due <= now)
        .sort((a, b) => records[a.id].box - records[b.id].box);
      const fresh = shuffle(pool.filter((q) => !records[q.id]));
      return [...due, ...fresh].slice(0, SMART_SESSION_SIZE);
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
        return n >= config.from && n <= config.to && matchesPool(q.id, config.pool, progress, favorites);
      });
      const mixed = shuffle(filtered);
      const picked = config.count > 0 ? mixed.slice(0, config.count) : mixed;
      if (config.order === 'random') return picked;
      // Без перемешивания: те же случайные вопросы, но по порядку номеров.
      const chosen = new Set(picked);
      return filtered.filter((q) => chosen.has(q));
    }
  }
}

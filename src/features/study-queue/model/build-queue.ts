import { LEARNED_BOX, type ProgressState } from '@/entities/progress';
import { getThemes, withoutRepeats, type Question } from '@/entities/question';
import { shuffle } from '@/shared/lib';
import { SMART_SESSION_SIZE, type StudyConfig } from './config';

/** Пока есть новые вопросы, повторение занимает не больше стольких мест в подходе. */
const MAX_REPEATS_WITH_NEW = 12;

/** Номер вопроса для диапазона «с … по …» (у задач без номера — после всех). */
const numberOf = (q: Question, index: number) => q.n ?? 10_000 + index;

/** Собирает очередь вопросов для подхода по настройкам. */
export function buildQueue(
  pool: Question[],
  config: StudyConfig,
  progress: ProgressState,
  favorites: readonly string[] = [],
  now = Date.now(),
): Question[] {
  const { records } = progress;
  const boxOf = (q: Question) => records[q.id]?.box ?? 0;

  switch (config.mode) {
    case 'mistakes':
      return withoutRepeats(shuffle(pool.filter((q) => records[q.id]?.lastWrong)));
    case 'all':
      return withoutRepeats(shuffle(pool));
    case 'smart':
      return smartQueue(withoutRepeats(pool), progress, now);
    case 'custom': {
      const filtered = pool.filter((q, i) => {
        const n = numberOf(q, i);
        if (n < config.from || n > config.to) return false;
        if (config.theme && (q.kind !== 'test' || q.theme !== config.theme)) return false;
        const record = records[q.id];
        if (config.pool === 'new') return !record;
        if (config.pool === 'unlearned') return !record || record.box < LEARNED_BOX;
        if (config.pool === 'mistakes') return Boolean(record?.lastWrong);
        if (config.pool === 'favorites') return favorites.includes(q.id);
        return true;
      });
      if (config.count === 0) return config.order === 'random' ? shuffle(filtered) : filtered;
      const unique = withoutRepeats(config.order === 'random' ? shuffle(filtered) : filtered);
      // По теме — сначала то, что знаешь хуже всего: за несколько подходов пройдёшь её целиком.
      const ordered = config.theme ? unique.sort((a, b) => boxOf(a) - boxOf(b)) : unique;
      return ordered.slice(0, config.count);
    }
  }
}

/**
 * «Учить»: что пора повторить (самое слабое раньше) + новое по темам.
 * Если всё пройдено и повторять ещё рано, берём самые слабые: очередь никогда не пустая.
 */
function smartQueue(pool: Question[], { records }: ProgressState, now: number): Question[] {
  const byWeakness = (a: Question, b: Question) =>
    records[a.id].box - records[b.id].box || records[b.id].wrong - records[a.id].wrong || records[a.id].due - records[b.id].due;
  const seen = pool.filter((q) => records[q.id]).sort(byWeakness);
  const due = seen.filter((q) => records[q.id].due <= now);
  const early = seen.filter((q) => records[q.id].due > now);
  const fresh = inThemeOrder(pool.filter((q) => !records[q.id]));

  const repeats = due.slice(0, fresh.length > 0 ? MAX_REPEATS_WITH_NEW : SMART_SESSION_SIZE);
  const queue = [...repeats, ...fresh, ...due.slice(repeats.length), ...early].slice(0, SMART_SESSION_SIZE);
  return shuffle(queue);
}

/** Новые вопросы идут тема за темой, внутри темы — вперемешку. Без тем — просто вперемешку. */
function inThemeOrder(questions: Question[]): Question[] {
  const themes = questions[0] ? getThemes(questions[0].examId) : [];
  if (themes.length === 0) return shuffle(questions);
  return themes.flatMap((theme) => shuffle(questions.filter((q) => q.kind === 'test' && q.theme === theme.id)));
}

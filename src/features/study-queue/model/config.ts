import type { StudyMode } from '@/shared/config/routes';

/** Какие вопросы брать в тест. */
export type QuestionPool = 'all' | 'new' | 'unlearned' | 'mistakes' | 'favorites';
export type QuestionOrder = 'random' | 'sequential';
/** Порядок вариантов ответа: вперемешку или как в списке вопросов. */
export type OptionOrder = 'random' | 'original';
/** learn — ответ сразу с пояснением; exam — как на экзамене, итог в конце. */
export type CheckMode = 'learn' | 'exam';

export interface StudyConfig {
  mode: StudyMode;
  /** Сколько вопросов (0 — все подходящие). */
  count: number;
  /** Диапазон номеров вопросов, включительно. */
  from: number;
  to: number;
  pool: QuestionPool;
  order: QuestionOrder;
  options: OptionOrder;
  check: CheckMode;
  /** Ограничение по времени в минутах (0 — без ограничения). */
  minutes: number;
}

/** Обычная «умная» сессия: не больше стольких вопросов за раз. */
export const SMART_SESSION_SIZE = 20;
/** «Последний день»: столько самых важных вопросов. */
export const CRAM_SESSION_SIZE = 30;

const pick = <T extends string>(value: string | null, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

const int = (value: string | null, fallback: number) => {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export function configFromSearch(mode: StudyMode, params: URLSearchParams): StudyConfig {
  return {
    mode,
    count: int(params.get('count'), mode === 'custom' ? 20 : 0),
    from: int(params.get('from'), 1),
    to: int(params.get('to'), Number.MAX_SAFE_INTEGER),
    pool: pick(params.get('pool'), ['all', 'new', 'unlearned', 'mistakes', 'favorites'] as const, 'all'),
    order: pick(params.get('order'), ['random', 'sequential'] as const, 'random'),
    options: pick(params.get('options'), ['random', 'original'] as const, 'random'),
    check: pick(params.get('check'), ['learn', 'exam'] as const, 'learn'),
    minutes: int(params.get('minutes'), 0),
  };
}

export function configToSearch(config: StudyConfig): string {
  const params = new URLSearchParams({
    count: String(config.count),
    from: String(config.from),
    to: String(config.to),
    pool: config.pool,
    order: config.order,
    options: config.options,
    check: config.check,
    minutes: String(config.minutes),
  });
  return params.toString();
}

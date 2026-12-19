/**
 * Прогресс по одному вопросу (интервальное повторение по «коробкам» Лейтнера).
 * box 1..5: чем выше, тем лучше вопрос выучен и тем реже он возвращается.
 */
export interface ProgressRecord {
  box: number;
  /** Когда снова показать, мс с 1970 г. */
  due: number;
  seen: number;
  wrong: number;
  /** Последний ответ был неверным — вопрос в «работе над ошибками». */
  lastWrong: boolean;
}

export type Grade = 'good' | 'partial' | 'bad';

export interface ProgressState {
  records: Record<string, ProgressRecord>;
  /** Дни, когда человек занимался (YYYY-MM-DD) — для серии «🔥 N дней подряд». */
  activeDays: string[];
}

export interface ExamStats {
  total: number;
  learned: number;
  due: number;
  fresh: number;
  mistakes: number;
  /** Процент выученного, 0–100. */
  percent: number;
}

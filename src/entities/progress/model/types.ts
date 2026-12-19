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
  /** Когда последний раз отвечал, мс. Нет у записей из старой версии. */
  last?: number;
}

/** Самооценка: не знал / сложно / почти знал (или верно в тесте) / знаю хорошо. */
export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface ProgressState {
  records: Record<string, ProgressRecord>;
}

export interface ExamStats {
  total: number;
  learned: number;
  due: number;
  fresh: number;
  mistakes: number;
  /** Процент выученного, 0–100. */
  percent: number;
  /** Процент освоения с учётом частично выученных, 0–100. */
  mastery: number;
}

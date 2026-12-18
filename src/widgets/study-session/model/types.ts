import type { Grade } from '@/entities/progress';
import type { Question } from '@/entities/question';

/** Ответ на один вопрос в рамках сессии. */
export interface SessionAnswer {
  question: Question;
  grade: Grade;
  /** Для теста — какой вариант выбран (индекс в исходном списке вариантов). */
  chosen?: number;
}

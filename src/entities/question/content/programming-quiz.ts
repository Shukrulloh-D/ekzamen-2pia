import type { TestQuestion } from '../model/types';
import { quizCpp } from './programming-quiz-cpp';
import { quizVb } from './programming-quiz-vb';

/** Задание: вопрос, варианты (первый всегда правильный, при показе они перемешиваются), объяснение, код. */
export type QuizItem = [q: string, options: string[], explain: string, code?: string];

/** Мини-тесты по программированию: ключ — id вопроса. В счётчик вопросов и прогресс предмета не входят. */
export const programmingQuiz: Record<string, TestQuestion[]> = Object.fromEntries(
  Object.entries({ ...quizVb, ...quizCpp }).map(([id, items]) => [
    id,
    items.map(([q, options, explain, code], i): TestQuestion => ({ id: `${id}-k${i + 1}`, q, options, answer: 0, explain, code })),
  ]),
);

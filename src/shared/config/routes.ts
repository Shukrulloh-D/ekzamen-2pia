/** Все адреса приложения в одном месте. Используется hash-роутинг (#/…), чтобы работать офлайн и на любом хостинге. */
/** cram — «последний день»: самые сложные и давно не повторённые вопросы. */
export type StudyMode = 'smart' | 'mistakes' | 'all' | 'custom' | 'cram';

export const routes = {
  home: () => '/',
  exam: (examId: string) => `/exam/${examId}`,
  study: (examId: string, mode: StudyMode, query = '') => `/study/${examId}/${mode}${query ? `?${query}` : ''}`,
  testSetup: (examId: string) => `/test/${examId}`,
  answers: (examId: string) => `/answers/${examId}`,
  cheats: (examId: string) => `/cheats/${examId}`,
  /** «С нуля»: предмет по главам. */
  basics: (examId: string) => `/basics/${examId}`,
  notes: (examId: string) => `/notes/${examId}`,
  /** Спидран: темы с короткими тестами. */
  speedrun: (examId: string) => `/speedrun/${examId}`,
  /** Мини-тест к одному вопросу билета; MIXED_QUIZ — случайные задания из всех тем. */
  quiz: (examId: string, questionId: string) => `/quiz/${examId}/${questionId}`,
  ticket: (examId: string) => `/ticket/${examId}`,
  topic: (examId: string, questionId: string) => `/topic/${examId}/${questionId}`,
  stats: () => '/stats',
} as const;

/** Идентификатор «все предметы сразу» для смешанной тренировки. */
export const ALL_EXAMS = 'all';
/** Мини-тест вперемешку по всем темам (вместо id вопроса). */
export const MIXED_QUIZ = 'mix';

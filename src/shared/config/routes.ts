/** Все адреса приложения в одном месте. Используется hash-роутинг (#/…), чтобы работать офлайн и на любом хостинге. */
/** cram — «последний день»: самые сложные и давно не повторённые вопросы. */
export type StudyMode = 'smart' | 'mistakes' | 'all' | 'mixed' | 'custom' | 'cram';

export const routes = {
  home: () => '/',
  exam: (examId: string) => `/exam/${examId}`,
  study: (examId: string, mode: StudyMode, query = '') => `/study/${examId}/${mode}${query ? `?${query}` : ''}`,
  testSetup: (examId: string) => `/test/${examId}`,
  answers: (examId: string) => `/answers/${examId}`,
  notes: (examId: string) => `/notes/${examId}`,
  ticket: (examId: string) => `/ticket/${examId}`,
  topic: (examId: string, questionId: string) => `/topic/${examId}/${questionId}`,
  stats: () => '/stats',
} as const;

/** Идентификатор «все предметы сразу» для смешанной тренировки. */
export const ALL_EXAMS = 'all';

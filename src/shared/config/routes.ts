/** Все адреса приложения в одном месте. Используется hash-роутинг (#/…), чтобы работать офлайн и на любом хостинге. */
export type StudyMode = 'smart' | 'mistakes' | 'all' | 'custom';

export const routes = {
  home: () => '/',
  exam: (examId: string) => `/exam/${examId}`,
  study: (examId: string, mode: StudyMode, query = '') => `/study/${examId}/${mode}${query ? `?${query}` : ''}`,
  testSetup: (examId: string) => `/test/${examId}`,
  answers: (examId: string) => `/answers/${examId}`,
  theme: (examId: string, themeId: string) => `/theme/${examId}/${themeId}`,
  cheats: (examId: string) => `/cheats/${examId}`,
  notes: (examId: string) => `/notes/${examId}`,
  ticket: (examId: string) => `/ticket/${examId}`,
  topic: (examId: string, questionId: string) => `/topic/${examId}/${questionId}`,
  stats: () => '/stats',
} as const;

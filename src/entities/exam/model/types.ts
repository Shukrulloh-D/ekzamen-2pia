export type ExamId = 'philosophy' | 'programming' | 'web' | 'databases';

/** test — тест с вариантами ответа, trad — традиционный экзамен по билетам. */
export type ExamType = 'test' | 'trad';

export interface Exam {
  id: ExamId;
  name: string;
  /** Дата экзамена, YYYY-MM-DD (местное время). */
  date: string;
  time: string;
  room: string;
  type: ExamType;
  teachers: string;
  /** Короткая подпись на карточке предмета. */
  tagline: string;
}

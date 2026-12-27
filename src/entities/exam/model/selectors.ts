import { isFinished } from '../lib/days';
import { exams } from './exams';
import type { Exam, ExamId } from './types';

export function findExam(id: string | undefined): Exam | undefined {
  return exams.find((exam) => exam.id === id);
}

export function isExamId(id: string | undefined): id is ExamId {
  return findExam(id) !== undefined;
}

/** Ближайший предстоящий экзамен (или тот, что идёт прямо сейчас). */
export function nextExam(now = new Date()): Exam | undefined {
  return exams.find((exam) => !isFinished(exam, now));
}

export function upcomingExams(now = new Date()): Exam[] {
  return exams.filter((exam) => !isFinished(exam, now));
}

/** Все экзамены для списков: сначала предстоящие по дате, сданные в самом конце. */
export function examsInOrder(now = new Date()): Exam[] {
  return [...upcomingExams(now), ...exams.filter((exam) => isFinished(exam, now))];
}

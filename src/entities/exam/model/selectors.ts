import { daysUntil } from '../lib/days';
import { exams } from './exams';
import type { Exam, ExamId } from './types';

export function findExam(id: string | undefined): Exam | undefined {
  return exams.find((exam) => exam.id === id);
}

export function isExamId(id: string | undefined): id is ExamId {
  return findExam(id) !== undefined;
}

/** Ближайший предстоящий экзамен (включая сегодняшний). */
export function nextExam(now = new Date()): Exam | undefined {
  return exams.find((exam) => daysUntil(exam, now) >= 0);
}

export function upcomingExams(now = new Date()): Exam[] {
  return exams.filter((exam) => daysUntil(exam, now) >= 0);
}

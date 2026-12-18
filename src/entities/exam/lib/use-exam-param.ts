import { useParams } from 'react-router';
import { findExam } from '../model/selectors';
import type { Exam } from '../model/types';

/** Экзамен из адреса (/exam/:examId). undefined — такого предмета нет. */
export function useExamParam(): Exam | undefined {
  const { examId } = useParams();
  return findExam(examId);
}

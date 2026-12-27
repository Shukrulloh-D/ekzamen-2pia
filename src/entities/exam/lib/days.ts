import { plural } from '@/shared/lib/plural';
import type { Exam } from '../model/types';

const DAY_MS = 86_400_000;

/** Сколько полных дней осталось до экзамена (0 — сегодня, отрицательное — уже прошёл). */
export function daysUntil(exam: Exam, now = new Date()): number {
  const examDay = new Date(`${exam.date}T00:00:00`);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.round((examDay.getTime() - today.getTime()) / DAY_MS);
}

/** Начало экзамена в мс (местное время). */
export function examStartMs(exam: Exam): number {
  return new Date(`${exam.date}T${exam.time}:00`).getTime();
}

/** Сколько длится экзамен, с запасом. */
const EXAM_MS = 4 * 3_600_000;

/** Экзамен уже позади. */
export function isFinished(exam: Exam, now = new Date()): boolean {
  return now.getTime() > examStartMs(exam) + EXAM_MS;
}

/** «через 5 дней», «завтра», «сегодня!», «сдан». */
export function daysLabel(days: number): string {
  if (days < 0) return 'сдан';
  if (days === 0) return 'сегодня!';
  if (days === 1) return 'завтра';
  return `через ${days} ${plural(days, 'день', 'дня', 'дней')}`;
}

/** «26 декабря, сб». */
export function formatExamDate(exam: Exam): string {
  return new Date(`${exam.date}T00:00:00`).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  });
}

/** Насколько пора паниковать: от спокойного до «завтра экзамен». */
export type Urgency = 'calm' | 'soon' | 'close' | 'panic';

export function urgencyOf(days: number): Urgency {
  if (days <= 1) return 'panic';
  if (days <= 3) return 'close';
  if (days <= 7) return 'soon';
  return 'calm';
}

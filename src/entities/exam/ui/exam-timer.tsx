import { useEffect, useState } from 'react';
import { cn } from '@/shared/lib';
import { urgencyOf } from '../lib/days';
import type { Exam } from '../model/types';
import styles from './exam-timer.module.css';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Время начала экзамена в местном времени. */
function examStart(exam: Exam): Date {
  return new Date(`${exam.date}T${exam.time}:00`);
}

/** Посекундный отсчёт до начала экзамена: дни, часы, минуты, секунды. */
export function ExamTimer({ exam }: { exam: Exam }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), SECOND);
    return () => window.clearInterval(timer);
  }, []);

  const left = examStart(exam).getTime() - now;
  if (left <= 0) {
    return <div className={cn(styles.timer, styles.done)}>Экзамен уже начался или прошёл</div>;
  }

  const parts = [
    { value: Math.floor(left / DAY), label: 'дн' },
    { value: Math.floor((left % DAY) / HOUR), label: 'ч' },
    { value: Math.floor((left % HOUR) / MINUTE), label: 'мин' },
    { value: Math.floor((left % MINUTE) / SECOND), label: 'сек' },
  ];

  return (
    <div className={cn(styles.timer, styles[urgencyOf(parts[0].value)])} aria-label="До начала экзамена">
      {parts.map((part) => (
        <div key={part.label} className={styles.cell}>
          <b className={styles.value}>{String(part.value).padStart(2, '0')}</b>
          <span className={styles.label}>{part.label}</span>
        </div>
      ))}
    </div>
  );
}

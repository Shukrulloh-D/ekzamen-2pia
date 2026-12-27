import { AlarmClock, ChevronDown, PartyPopper, Siren } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { examStartMs, isFinished, urgencyOf } from '../lib/days';
import { examsInOrder, upcomingExams } from '../model/selectors';
import type { Exam } from '../model/types';
import styles from './countdown-chip.module.css';

const SECOND = 1000;
const HOUR = 3600 * SECOND;
const DAY = 24 * HOUR;
const pad = (n: number) => String(n).padStart(2, '0');

/** «6д 04:12:33» — сколько осталось до начала экзамена. */
function timeLeft(exam: Exam, now: number): { days: number; text: string } {
  const left = examStartMs(exam) - now;
  if (left <= 0) return { days: 0, text: 'идёт сейчас' };
  const days = Math.floor(left / DAY);
  const clock = `${pad(Math.floor((left % DAY) / HOUR))}:${pad(Math.floor((left % HOUR) / 60000))}:${pad(Math.floor((left % 60000) / SECOND))}`;
  return { days, text: days > 0 ? `${days}д ${clock}` : clock };
}

/**
 * «Будильник» в шапке: ближайший экзамен и живые часы до него.
 * Нажал — выпадают часы до остальных экзаменов. Чем ближе экзамен, тем краснее.
 */
export function CountdownChip() {
  const [now, setNow] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), SECOND);
    return () => window.clearInterval(timer);
  }, []);

  // Клик мимо или Esc закрывает список.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const [next] = upcomingExams();
  if (!next) {
    return (
      <span className={cn(styles.chip, styles.calm)}>
        <PartyPopper size={16} aria-hidden /> Сессия закрыта!
      </span>
    );
  }

  const left = timeLeft(next, now);
  const urgency = urgencyOf(left.days);
  const Icon = urgency === 'panic' ? Siren : AlarmClock;

  return (
    <div className={styles.root} ref={root}>
      <button
        type="button"
        className={cn(styles.chip, styles[urgency])}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title="Часы до всех экзаменов"
      >
        <Icon size={16} aria-hidden className={styles.icon} />
        <span className={styles.name}>{next.name}</span>
        <b className={styles.when}>{left.text}</b>
        <ChevronDown size={14} aria-hidden className={cn(styles.chevron, open && styles.flip)} />
      </button>

      {open && (
        <div className={styles.menu}>
          {examsInOrder().map((exam) => {
            const done = isFinished(exam);
            const t = timeLeft(exam, now);
            return (
              <Link key={exam.id} to={routes.exam(exam.id)} className={cn(styles.row, done && styles.done)} onClick={() => setOpen(false)}>
                <span className={cn(styles.dot, styles[done ? 'calm' : urgencyOf(t.days)])} />
                <span className={styles.rowName}>{exam.name}</span>
                <b className={styles.when}>{done ? 'сдан' : t.text}</b>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

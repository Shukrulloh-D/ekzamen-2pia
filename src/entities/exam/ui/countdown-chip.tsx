import { AlarmClock, PartyPopper, Siren } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { examStartMs, urgencyOf } from '../lib/days';
import { nextExam } from '../model/selectors';
import styles from './countdown-chip.module.css';

const SECOND = 1000;
const HOUR = 3600 * SECOND;
const DAY = 24 * HOUR;
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * «Будильник» в шапке: ближайший экзамен и живые часы до него — «Философия 6д 04:12:33».
 * Чем ближе экзамен, тем краснее; в последний день начинает пульсировать.
 */
export function CountdownChip() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), SECOND);
    return () => window.clearInterval(timer);
  }, []);

  const exam = nextExam();
  if (!exam) {
    return (
      <span className={cn(styles.chip, styles.calm)}>
        <PartyPopper size={16} aria-hidden /> Сессия закрыта!
      </span>
    );
  }

  const left = Math.max(0, examStartMs(exam) - now);
  const days = Math.floor(left / DAY);
  const clock = `${pad(Math.floor((left % DAY) / HOUR))}:${pad(Math.floor((left % HOUR) / 60000))}:${pad(Math.floor((left % 60000) / SECOND))}`;
  const urgency = urgencyOf(days);
  const Icon = urgency === 'panic' ? Siren : AlarmClock;

  return (
    <Link
      to={routes.exam(exam.id)}
      className={cn(styles.chip, styles[urgency])}
      title={`До экзамена «${exam.name}»: ${exam.date} в ${exam.time}`}
    >
      <Icon size={16} aria-hidden className={styles.icon} />
      <span className={styles.name}>{exam.name}</span>
      <b className={styles.when}>
        {days > 0 && <>{days}д </>}
        {clock}
      </b>
    </Link>
  );
}

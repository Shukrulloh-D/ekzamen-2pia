import { AlarmClock, Hourglass, PartyPopper, Siren } from 'lucide-react';
import { Link } from 'react-router';
import { routes } from '@/shared/config/routes';
import { cn, plural } from '@/shared/lib';
import { daysUntil, urgencyOf } from '../lib/days';
import { nextExam } from '../model/selectors';
import styles from './countdown-chip.module.css';

/**
 * Небольшая плашка «до экзамена N дней» в шапке.
 * Чем ближе экзамен, тем она краснее; за день до него начинает пульсировать.
 */
export function CountdownChip() {
  const exam = nextExam();
  if (!exam) {
    return (
      <span className={cn(styles.chip, styles.calm)}>
        <PartyPopper size={16} aria-hidden /> Сессия закрыта!
      </span>
    );
  }

  const days = daysUntil(exam);
  const urgency = urgencyOf(days);
  const Icon = urgency === 'panic' ? Siren : urgency === 'calm' ? Hourglass : AlarmClock;
  const when =
    days === 0 ? 'сегодня!' : days === 1 ? 'завтра!' : `${days} ${plural(days, 'день', 'дня', 'дней')}`;

  return (
    <Link
      to={routes.exam(exam.id)}
      className={cn(styles.chip, styles[urgency])}
      title={`Ближайший экзамен: ${exam.name}, ${exam.date} в ${exam.time}`}
    >
      <Icon size={16} aria-hidden className={styles.icon} />
      <span className={styles.name}>{exam.name}</span>
      <b className={styles.when}>{when}</b>
    </Link>
  );
}

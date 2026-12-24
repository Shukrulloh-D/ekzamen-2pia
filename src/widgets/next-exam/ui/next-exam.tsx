import { Play } from 'lucide-react';
import { Link } from 'react-router';
import { daysLabel, daysUntil, formatExamDate, nextExam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { LinkButton, ProgressBar } from '@/shared/ui';
import styles from './next-exam.module.css';

/** Главное на главной: ближайший экзамен, сколько уже знаешь и одна кнопка «Учить». */
export function NextExam() {
  const progress = useProgress();
  const exam = nextExam();
  if (!exam) return null;
  const stats = computeStats(getQuestions(exam.id).map((q) => q.id), progress);

  return (
    <section className={styles.card} data-subject={exam.id}>
      <Link to={routes.exam(exam.id)} className={styles.info}>
        <span className={styles.when}>{daysLabel(daysUntil(exam))}, {formatExamDate(exam)}, {exam.time}, {exam.room}</span>
        <h1 className={styles.name}>{exam.name}</h1>
        <span className={styles.known}>Знаешь <b>{stats.learned}</b> из {stats.total}</span>
        <ProgressBar value={stats.mastery} label="Освоено" />
      </Link>
      <LinkButton to={routes.study(exam.id, 'smart')} wide icon={<Play size={18} />}>
        {stats.fresh === stats.total ? 'Начать учить' : 'Учить дальше'}
      </LinkButton>
      <Link to={routes.exam(exam.id)} className={styles.more}>{exam.type === 'test' ? 'Темы, тест и шпаргалка' : 'Конспект и билеты'}</Link>
    </section>
  );
}

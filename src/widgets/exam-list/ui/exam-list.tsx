import { CalendarDays, ChevronRight, MapPin } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { daysLabel, daysUntil, ExamIcon, exams, formatExamDate, type Exam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { ProgressBar } from '@/shared/ui';
import styles from './exam-list.module.css';

/** Карточки предметов на главной: дата, сколько осталось, прогресс. */
export function ExamList() {
  return (
    <div className={styles.list}>
      {exams.map((exam, i) => (
        <ExamTile key={exam.id} exam={exam} tilt={i % 2 === 0 ? -1 : 1} />
      ))}
    </div>
  );
}

function ExamTile({ exam, tilt }: { exam: Exam; tilt: number }) {
  const progress = useProgress();
  const ids = getQuestions(exam.id).map((q) => q.id);
  const stats = computeStats(ids, progress);
  const days = daysUntil(exam);

  return (
    <Link
      to={routes.exam(exam.id)}
      className={cn(styles.tile, days < 0 && styles.past)}
      data-subject={exam.id}
      style={{ '--tilt': `${tilt * 0.6}deg` } as CSSProperties}
    >
      <div className={styles.head}>
        <div className={styles.icon}><ExamIcon examId={exam.id} size={24} /></div>
        <div className={styles.titles}>
          <div className={styles.name}>{exam.name}</div>
          <div className={styles.tagline}>{exam.tagline}</div>
        </div>
        <ChevronRight className={styles.chevron} size={22} aria-hidden />
      </div>
      <div className={styles.facts}>
        <span><CalendarDays size={14} aria-hidden /> {formatExamDate(exam)}, {exam.time}</span>
        <span><MapPin size={14} aria-hidden /> {exam.room}</span>
        <span className={styles.type}>{exam.type === 'test' ? 'тест' : 'билеты'}</span>
        <span className={styles.days}>{daysLabel(days)}</span>
      </div>
      <ProgressBar value={stats.percent} label={`Выучено по предмету «${exam.name}»`} />
      <div className={styles.stats}>
        Выучено <b>{stats.learned}</b> из {stats.total}
        {stats.due > 0 && <> · повторить {stats.due}</>}
        {stats.mistakes > 0 && <> · ошибок {stats.mistakes}</>}
      </div>
    </Link>
  );
}

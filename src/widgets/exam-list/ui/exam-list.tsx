import { Link } from 'react-router';
import { daysUntil, ExamIcon, exams, type Exam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { ProgressBar } from '@/shared/ui';
import styles from './exam-list.module.css';

/** Предметы на главной — квадратные плитки 2×2. */
export function ExamList() {
  return (
    <div className={styles.grid}>
      {exams.map((exam) => (
        <ExamTile key={exam.id} exam={exam} />
      ))}
    </div>
  );
}

function ExamTile({ exam }: { exam: Exam }) {
  const progress = useProgress();
  const stats = computeStats(getQuestions(exam.id).map((q) => q.id), progress);
  const days = daysUntil(exam);
  const shortDate = new Date(`${exam.date}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });

  return (
    <Link to={routes.exam(exam.id)} className={cn(styles.tile, days < 0 && styles.past)} data-subject={exam.id}>
      <div className={styles.icon}><ExamIcon examId={exam.id} size={22} /></div>
      <div className={styles.name}>{exam.name}</div>
      <div className={styles.when}>{shortDate} · {shortDays(days)}</div>
      <div className={styles.bottom}>
        <div className={styles.statsRow}>
          <b className={styles.percent}>{stats.mastery}%</b>
          <span className={styles.stats}>{stats.learned}/{stats.total} выучено</span>
        </div>
        <ProgressBar value={stats.mastery} label={`Освоено по предмету «${exam.name}»`} />
      </div>
    </Link>
  );
}

/** Коротко, чтобы влезало в плитку: «7 дн.», «завтра», «сдан». */
function shortDays(days: number): string {
  if (days < 0) return 'сдан';
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return `${days} дн.`;
}

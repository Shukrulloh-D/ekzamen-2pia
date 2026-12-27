import { CalendarDays, MapPin, Play, RotateCw } from 'lucide-react';
import { Link } from 'react-router';
import { daysUntil, ExamIcon, examsInOrder, isFinished, type Exam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { lastStudyRoute } from '@/features/resume-study';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { ProgressBar } from '@/shared/ui';
import styles from './exam-list.module.css';

/** Предметы на главной — плитки 2×2, сданные в конце, с кнопкой «Начать» или «Продолжить». */
export function ExamList() {
  return (
    <div className={styles.grid}>
      {examsInOrder().map((exam) => (
        <ExamTile key={exam.id} exam={exam} />
      ))}
    </div>
  );
}

function ExamTile({ exam }: { exam: Exam }) {
  const progress = useProgress();
  const stats = computeStats(getQuestions(exam.id).map((q) => q.id), progress);
  const days = daysUntil(exam);
  const done = isFinished(exam);
  const shortDate = new Date(`${exam.date}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });

  const resumeTo = lastStudyRoute(exam.id);

  return (
    <div className={cn(styles.tile, done && styles.past)} data-subject={exam.id}>
      <Link to={routes.exam(exam.id)} className={styles.open}>
        <div className={styles.icon}><ExamIcon examId={exam.id} size={22} /></div>
        <div className={styles.name}>{exam.name}</div>
        <div className={styles.when}>
          <CalendarDays size={13} aria-hidden /> {shortDate}, {exam.time}
        </div>
        <div className={styles.when}>
          <MapPin size={13} aria-hidden /> {exam.room} · {done ? 'сдан' : shortDays(days)}
        </div>
        <div className={styles.bottom}>
          <div className={styles.statsRow}>
            <b className={styles.percent}>{stats.mastery}%</b>
            <span className={styles.stats}>{stats.learned}/{stats.total} выучено</span>
          </div>
          <ProgressBar value={stats.mastery} label={`Освоено по предмету «${exam.name}»`} />
        </div>
      </Link>
      <Link to={resumeTo ?? routes.study(exam.id, 'smart')} className={styles.go}>
        {resumeTo ? <RotateCw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        {resumeTo ? 'Продолжить' : 'Начать'}
      </Link>
    </div>
  );
}

/** Коротко, чтобы влезало в плитку: «7 дн.», «завтра». */
function shortDays(days: number): string {
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return `${days} дн.`;
}

import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { daysUntil, ExamIcon, exams, formatExamDate, nextExam, type Exam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import styles from './exam-list.module.css';

/** Остальные экзамены: ближайший показан отдельной карточкой выше. */
export function ExamList() {
  const next = nextExam();
  return (
    <div className={styles.list}>
      {exams.filter((exam) => exam !== next).map((exam) => (
        <ExamRow key={exam.id} exam={exam} />
      ))}
    </div>
  );
}

function ExamRow({ exam }: { exam: Exam }) {
  const progress = useProgress();
  const stats = computeStats(getQuestions(exam.id).map((q) => q.id), progress);
  const past = daysUntil(exam) < 0;

  return (
    <Link to={routes.exam(exam.id)} className={cn(styles.row, past && styles.past)} data-subject={exam.id}>
      <span className={styles.icon}><ExamIcon examId={exam.id} size={22} /></span>
      <span className={styles.text}>
        <b>{exam.name}</b>
        <span className={styles.meta}>{past ? 'Сдан' : `${formatExamDate(exam)}, ${exam.time}, ${exam.room}`}</span>
      </span>
      <span className={styles.meta}>{stats.learned}/{stats.total}</span>
      <ChevronRight size={18} className={styles.chevron} aria-hidden />
    </Link>
  );
}

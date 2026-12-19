import { Play, Shuffle } from 'lucide-react';
import { ExamIcon, ExamTimer, formatExamDate, nextExam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { lastStudyRoute } from '@/features/resume-study';
import { ALL_EXAMS, routes } from '@/shared/config/routes';
import { LinkButton, ProgressBar } from '@/shared/ui';
import styles from './next-exam-hero.module.css';

/** Верх главной: ближайший экзамен, отсчёт, освоение и «Продолжить обучение». */
export function NextExamHero() {
  const exam = nextExam();
  const progress = useProgress();
  if (!exam) return null;

  const stats = computeStats(getQuestions(exam.id).map((q) => q.id), progress);
  const resumeTo = lastStudyRoute() ?? routes.study(exam.id, 'smart');

  return (
    <section className={styles.hero} data-subject={exam.id}>
      <div className={styles.label}>Ближайший экзамен</div>
      <div className={styles.head}>
        <div className={styles.icon}><ExamIcon examId={exam.id} size={22} /></div>
        <div>
          <div className={styles.name}>{exam.name}</div>
          <div className={styles.meta}>{formatExamDate(exam)}, {exam.time} · {exam.room}</div>
        </div>
      </div>
      <ExamTimer exam={exam} />
      <div className={styles.mastery}>
        <div className={styles.masteryRow}>
          <span>Освоено</span>
          <b>{stats.mastery}%</b>
        </div>
        <ProgressBar value={stats.mastery} label="Освоено" />
        <div className={styles.masteryHint}>
          Выучено {stats.learned} из {stats.total}{stats.due > 0 && stats.total - stats.fresh > 0 ? ` · пора повторить ${stats.due}` : ''}
        </div>
      </div>
      <div className={styles.actions}>
        <LinkButton to={resumeTo} icon={<Play size={18} />}>Продолжить</LinkButton>
        <LinkButton to={routes.study(ALL_EXAMS, 'mixed')} variant="soft" icon={<Shuffle size={18} />}>Микс</LinkButton>
      </div>
    </section>
  );
}

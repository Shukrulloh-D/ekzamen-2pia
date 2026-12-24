import { ChevronRight, CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import type { ExamId } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions, getThemes, withoutRepeats } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import styles from './theme-list.module.css';

/** Темы предмета с прогрессом: нажал — читаешь ответы и проверяешь себя. */
export function ThemeList({ examId }: { examId: ExamId }) {
  const progress = useProgress();
  const themes = getThemes(examId);
  if (themes.length === 0) return null;
  const questions = withoutRepeats(getQuestions(examId));

  return (
    <section>
      <h2 className={styles.heading}>Темы</h2>
      <ul className={styles.list}>
        {themes.map((theme) => {
          const ids = questions.filter((q) => q.kind === 'test' && q.theme === theme.id).map((q) => q.id);
          const stats = computeStats(ids, progress);
          return (
            <li key={theme.id}>
              <Link to={routes.theme(examId, theme.id)} className={styles.row}>
                <span className={styles.text}>
                  <b>{theme.title}</b>
                  <span className={styles.hint}>{theme.hint}</span>
                </span>
                {stats.learned === stats.total
                  ? <CircleCheck size={20} className={styles.done} aria-label="Тема выучена" />
                  : <span className={styles.count}>{stats.learned}/{stats.total}</span>}
                <ChevronRight size={18} className={styles.chevron} aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

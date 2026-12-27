import { ChevronRight, Repeat } from 'lucide-react';
import { Link } from 'react-router';
import { upcomingExams } from '@/entities/exam';
import { useProgress } from '@/entities/progress';
import { getQuestions, questionLabel } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { plural } from '@/shared/lib';
import { Card } from '@/shared/ui';
import styles from './weak-topics.module.css';

const LIMIT = 5;

/** Вопросы, на которых человек ошибается чаще всего. Сданные предметы больше не напоминают о себе. */
export function WeakTopics() {
  const { records } = useProgress();
  const weak = upcomingExams()
    .flatMap((exam) => getQuestions(exam.id))
    .filter((q) => records[q.id]?.lastWrong)
    .sort((a, b) => records[b.id].wrong - records[a.id].wrong)
    .slice(0, LIMIT);

  if (weak.length === 0) return null;

  return (
    <Card className={styles.card}>
      <h2 className={styles.title}><Repeat size={18} aria-hidden /> Слабые места</h2>
      <ul className={styles.list}>
        {weak.map((q) => (
          <li key={q.id} data-subject={q.examId}>
            <Link to={routes.study(q.examId, 'mistakes')} className={styles.item}>
              <span className={styles.dot} aria-hidden />
              <span className={styles.text}>
                <span className={styles.q}>{q.q}</span>
                <span className={styles.meta}>
                  {questionLabel(q)} · {records[q.id].wrong} {plural(records[q.id].wrong, 'ошибка', 'ошибки', 'ошибок')}
                </span>
              </span>
              <ChevronRight size={18} className={styles.chevron} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

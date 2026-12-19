import { History } from 'lucide-react';
import { exams, findExam } from '@/entities/exam';
import { useProgress } from '@/entities/progress';
import { getQuestions, questionLabel } from '@/entities/question';
import { Card } from '@/shared/ui';
import styles from './recent-activity.module.css';

const LIMIT = 4;

/** «2 мин назад», «вчера». */
function ago(ms: number): string {
  const minutes = Math.round((Date.now() - ms) / 60_000);
  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'вчера' : `${days} дн назад`;
}

/** Последние вопросы, на которые человек отвечал. */
export function RecentActivity() {
  const { records } = useProgress();
  const recent = exams
    .flatMap((exam) => getQuestions(exam.id))
    .filter((q) => records[q.id]?.last)
    .sort((a, b) => (records[b.id].last ?? 0) - (records[a.id].last ?? 0))
    .slice(0, LIMIT);

  if (recent.length === 0) return null;

  return (
    <Card className={styles.card}>
      <h2 className={styles.title}><History size={18} aria-hidden /> Последняя активность</h2>
      <ul className={styles.list}>
        {recent.map((q) => (
          <li key={q.id} className={styles.item} data-subject={q.examId}>
            <span className={styles.dot} aria-hidden />
            <span className={styles.text}>{findExam(q.examId)?.name} · {questionLabel(q) || q.q}</span>
            <span className={styles.time}>{ago(records[q.id].last ?? 0)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

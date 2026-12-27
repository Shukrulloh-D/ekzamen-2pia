import { ChevronDown } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { BasicsBody, getBasics, getQuizThemes } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { PageHeader } from '@/shared/ui';
import styles from './basics-page.module.css';

/** «С нуля»: предмет по главам, от самого простого к сложному. Первая глава открыта сразу. */
export function BasicsPage() {
  const exam = useExamParam();
  const chapters = exam ? getBasics(exam.id) : [];
  if (!exam || chapters.length === 0) return <Navigate to={routes.home()} replace />;

  const next = exam.type === 'test'
    ? { to: routes.testSetup(exam.id), text: 'Прочитал? Проверь себя в тесте' }
    : getQuizThemes(exam.id).length > 0
      ? { to: routes.speedrun(exam.id), text: 'Прочитал? Проверь себя в спидране' }
      : { to: routes.notes(exam.id), text: 'Прочитал? Открывай конспект' };

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader title="С нуля" subtitle="Читай по порядку: каждая глава опирается на прошлую" backTo={routes.exam(exam.id)} />
      {chapters.map((chapter, i) => (
        <details key={chapter.id} className={styles.chapter} open={i === 0}>
          <summary>
            <span className={styles.num}>{i + 1}</span>
            <h2 className={styles.title}>{chapter.title}</h2>
            <ChevronDown size={18} className={styles.chevron} aria-hidden />
          </summary>
          <div className={styles.body}><BasicsBody chapter={chapter} /></div>
        </details>
      ))}
      <Link to={next.to} className={styles.next}>{next.text}</Link>
    </div>
  );
}

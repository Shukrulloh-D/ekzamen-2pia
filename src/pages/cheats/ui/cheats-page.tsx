import { Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getCheats } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { Card, PageHeader } from '@/shared/ui';
import styles from './cheats-page.module.css';

/** Шпаргалка: самое важное парами «увидел в вопросе — вспомни ответ». */
export function CheatsPage() {
  const exam = useExamParam();
  const sections = exam ? getCheats(exam.id) : [];
  if (!exam || sections.length === 0) return <Navigate to={routes.home()} replace />;

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader title="Шпаргалка" subtitle="Слева то, что увидишь в вопросе, справа ответ" backTo={routes.exam(exam.id)} />
      {sections.map((section) => (
        <Card key={section.title}>
          <h2 className={styles.title}>{section.title}</h2>
          <dl className={styles.rows}>
            {section.rows.map(([cue, answer]) => (
              <div key={cue} className={styles.row}>
                <dt>{cue}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  );
}

import { Shuffle } from 'lucide-react';
import { ALL_EXAMS, routes } from '@/shared/config/routes';
import { LinkButton } from '@/shared/ui';
import { ExamList } from '@/widgets/exam-list';
import styles from './home-page.module.css';

export function HomePage() {
  return (
    <div className={styles.page}>
      <ExamList />
      <LinkButton to={routes.study(ALL_EXAMS, 'mixed')} variant="soft" wide icon={<Shuffle size={18} />}>
        Смешанная тренировка
      </LinkButton>
      <p className={styles.footer}>Консультации — в 10:00 накануне экзамена. Прогресс хранится на этом устройстве.</p>
    </div>
  );
}

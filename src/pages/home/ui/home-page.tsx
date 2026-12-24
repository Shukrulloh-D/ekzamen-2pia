import { ExamList } from '@/widgets/exam-list';
import { RecentActivity } from '@/widgets/recent-activity';
import { WeakTopics } from '@/widgets/weak-topics';
import styles from './home-page.module.css';

export function HomePage() {
  return (
    <div className={styles.page}>
      <h2 className={styles.section}>Предметы</h2>
      <ExamList />
      <WeakTopics />
      <RecentActivity />
      <p className={styles.footer}>Консультации — в 10:00 накануне экзамена.</p>
    </div>
  );
}

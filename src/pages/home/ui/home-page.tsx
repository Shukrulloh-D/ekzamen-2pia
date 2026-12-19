import { ProgressTransfer } from '@/features/progress-transfer';
import { ExamList } from '@/widgets/exam-list';
import { NextExamHero } from '@/widgets/next-exam-hero';
import { RecentActivity } from '@/widgets/recent-activity';
import { WeakTopics } from '@/widgets/weak-topics';
import styles from './home-page.module.css';

export function HomePage() {
  return (
    <div className={styles.page}>
      <NextExamHero />
      <h2 className={styles.section}>Предметы</h2>
      <ExamList />
      <WeakTopics />
      <RecentActivity />
      <ProgressTransfer />
      <p className={styles.footer}>Консультации — в 10:00 накануне экзамена. Сайт работает и без интернета.</p>
    </div>
  );
}

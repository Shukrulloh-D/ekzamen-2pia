import { ExamList } from '@/widgets/exam-list';
import { NextExam } from '@/widgets/next-exam';
import styles from './home-page.module.css';

export function HomePage() {
  return (
    <div className={styles.page}>
      <NextExam />
      <ExamList />
      <p className={styles.footer}>Консультации в 10:00 накануне экзамена.</p>
    </div>
  );
}

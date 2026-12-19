import { BarChart3 } from 'lucide-react';
import { Link } from 'react-router';
import { CountdownChip } from '@/entities/exam';
import { routes } from '@/shared/config/routes';
import styles from './app-header.module.css';

/** Шапка: название слева, плашка с ближайшим экзаменом справа. */
export function AppHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={routes.home()} className={styles.logo}>Экзамены 2 ПИА</Link>
        <div className={styles.right}>
          <CountdownChip />
          <Link to={routes.stats()} className={styles.stats} aria-label="Статистика"><BarChart3 size={20} /></Link>
        </div>
      </div>
    </header>
  );
}

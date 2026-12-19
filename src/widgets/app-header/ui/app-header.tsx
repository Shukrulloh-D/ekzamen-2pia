import { Link } from 'react-router';
import { CountdownChip } from '@/entities/exam';
import { routes } from '@/shared/config/routes';
import styles from './app-header.module.css';

/** Шапка: логотип слева, плашка с ближайшим экзаменом справа. */
export function AppHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={routes.home()} className={styles.logo} aria-label="На главную">
          <span className={styles.logoMark} aria-hidden>2П</span>
          <span className={styles.logoText}>зачётка</span>
        </Link>
        <CountdownChip />
      </div>
    </header>
  );
}

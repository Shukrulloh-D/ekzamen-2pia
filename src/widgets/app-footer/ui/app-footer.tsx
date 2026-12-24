import { VERSIONS } from '@/shared/config/version';
import styles from './app-footer.module.css';

/** Низ главной: номер версии, по нажатию — что менялось. */
export function AppFooter() {
  return (
    <footer className={styles.footer}>
      <details>
        <summary className={styles.version}>Версия {VERSIONS[0].version}</summary>
        <ul className={styles.list}>
          {VERSIONS.map((v) => (
            <li key={v.version}><b>{v.version}</b> <span>{v.date}</span><br />{v.text}</li>
          ))}
        </ul>
      </details>
      <p>Экзамены 2 ПИА · работает без интернета</p>
    </footer>
  );
}

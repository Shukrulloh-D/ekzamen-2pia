import { Bug, GitBranch, Lightbulb } from 'lucide-react';
import { REPO_URL } from '@/shared/config/links';
import styles from './app-footer.module.css';

/** Низ каждой страницы: репозиторий и куда писать об ошибках и идеях. */
export function AppFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.links}>
        <a href={`${REPO_URL}/issues/new?labels=bug&title=${encodeURIComponent('Ошибка: ')}`} target="_blank" rel="noreferrer">
          <Bug size={16} /> Нашёл ошибку
        </a>
        <a href={`${REPO_URL}/issues/new?labels=enhancement&title=${encodeURIComponent('Идея: ')}`} target="_blank" rel="noreferrer">
          <Lightbulb size={16} /> Есть идея
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          <GitBranch size={16} /> GitHub
        </a>
      </div>
      <p>Экзамены 2 ПИА · сделано для своих · работает без интернета</p>
    </footer>
  );
}

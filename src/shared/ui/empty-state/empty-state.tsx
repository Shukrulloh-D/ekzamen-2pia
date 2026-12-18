import type { ReactNode } from 'react';
import styles from './empty-state.module.css';

interface EmptyStateProps {
  emoji: string;
  title: string;
  children?: ReactNode;
}

export function EmptyState({ emoji, title, children }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <div className={styles.emoji} aria-hidden>{emoji}</div>
      <h2 className={styles.title}>{title}</h2>
      {children && <div className={styles.text}>{children}</div>}
    </div>
  );
}

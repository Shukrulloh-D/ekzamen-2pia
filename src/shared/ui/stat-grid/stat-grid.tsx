import type { ReactNode } from 'react';
import styles from './stat-grid.module.css';

export interface StatItem {
  value: ReactNode;
  label: string;
  icon?: ReactNode;
}

export function StatGrid({ items }: { items: StatItem[] }) {
  return (
    <dl className={styles.grid}>
      {items.map((item) => (
        <div key={item.label} className={styles.cell}>
          <dt className={styles.label}>{item.icon}{item.label}</dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './page-header.module.css';

interface PageHeaderProps {
  title: string;
  /** Куда ведёт стрелка «назад». */
  backTo?: string;
  icon?: ReactNode;
  subtitle?: ReactNode;
}

export function PageHeader({ title, backTo, icon, subtitle }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {backTo && (
        <Link to={backTo} className={styles.back} aria-label="Назад">
          <ArrowLeft size={20} strokeWidth={2.5} />
        </Link>
      )}
      {icon && <div className={styles.icon}>{icon}</div>}
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
    </header>
  );
}

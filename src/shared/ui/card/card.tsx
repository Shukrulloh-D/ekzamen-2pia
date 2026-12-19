import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib';
import styles from './card.module.css';

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** Цветная «наклейка»: фон в цвет предмета. */
  tinted?: boolean;
}

export function Card({ children, tinted, className, ...rest }: CardProps) {
  return (
    <section className={cn(styles.card, tinted && styles.tinted, className)} {...rest}>
      {children}
    </section>
  );
}

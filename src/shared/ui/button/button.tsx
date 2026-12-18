import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/shared/lib';
import styles from './button.module.css';

type Variant = 'primary' | 'soft' | 'ghost' | 'good' | 'partial' | 'bad';

interface CommonProps {
  variant?: Variant;
  icon?: ReactNode;
  wide?: boolean;
  children: ReactNode;
  className?: string;
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant = 'primary', icon, wide, className, children, ...rest }: ButtonProps) {
  return (
    <button className={cn(styles.button, styles[variant], wide && styles.wide, className)} {...rest}>
      {icon}
      <span>{children}</span>
    </button>
  );
}

type LinkButtonProps = CommonProps & { to: string; disabled?: boolean };

export function LinkButton({ variant = 'primary', icon, wide, className, children, to, disabled }: LinkButtonProps) {
  return (
    <Link
      to={to}
      className={cn(styles.button, styles[variant], wide && styles.wide, disabled && styles.disabled, className)}
      aria-disabled={disabled || undefined}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}

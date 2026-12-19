import styles from './progress-bar.module.css';

interface ProgressBarProps {
  /** 0–100 */
  value: number;
  label?: string;
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={styles.track} role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={styles.fill} style={{ width: `${clamped}%` }} />
    </div>
  );
}

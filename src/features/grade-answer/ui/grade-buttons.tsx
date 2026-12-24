import type { Grade } from '@/entities/progress';
import { cn } from '@/shared/lib';
import styles from './grade-buttons.module.css';

const GRADES: Array<{ grade: Grade; label: string; hint: string }> = [
  { grade: 'again', label: 'Не знал', hint: 'сейчас' },
  { grade: 'hard', label: 'Сложно', hint: 'скоро' },
  { grade: 'good', label: 'Почти', hint: 'дни' },
  { grade: 'easy', label: 'Знаю', hint: 'реже' },
];

/** Самооценка после ответа: от неё зависит, когда вопрос вернётся. */
export function GradeButtons({ onGrade }: { onGrade: (grade: Grade) => void }) {
  return (
    <div className={styles.row}>
      {GRADES.map(({ grade, label, hint }) => (
        <button key={grade} type="button" className={cn(styles.button, styles[grade])} onClick={() => onGrade(grade)}>
          <span className={styles.label}>{label}</span>
          <span className={styles.hint}>{hint}</span>
        </button>
      ))}
    </div>
  );
}

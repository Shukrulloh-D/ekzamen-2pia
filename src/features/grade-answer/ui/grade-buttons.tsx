import { Check, Minus, X } from 'lucide-react';
import type { Grade } from '@/entities/progress';
import { Button } from '@/shared/ui';
import styles from './grade-buttons.module.css';

/** «Не знал / Частично / Знал» — самооценка после ответа на билет. */
export function GradeButtons({ onGrade }: { onGrade: (grade: Grade) => void }) {
  return (
    <div className={styles.row}>
      <Button variant="bad" icon={<X size={18} />} onClick={() => onGrade('bad')}>Не знал</Button>
      <Button variant="partial" icon={<Minus size={18} />} onClick={() => onGrade('partial')}>Частично</Button>
      <Button variant="good" icon={<Check size={18} />} onClick={() => onGrade('good')}>Знал</Button>
    </div>
  );
}

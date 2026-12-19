import { Lightbulb, Pin } from 'lucide-react';
import type { Explanation } from '../model/types';
import styles from './explanation-box.module.css';

/** «Простыми словами» + «Запомни». */
export function ExplanationBox({ explanation }: { explanation: Explanation }) {
  return (
    <div className={styles.box}>
      <div className={styles.simple}>
        <div className={styles.label}><Lightbulb size={15} aria-hidden /> Простыми словами</div>
        <p>{explanation.simple}</p>
      </div>
      <div className={styles.remember}>
        <Pin size={15} aria-hidden />
        <span><b>Запомни:</b> {explanation.remember}</span>
      </div>
    </div>
  );
}

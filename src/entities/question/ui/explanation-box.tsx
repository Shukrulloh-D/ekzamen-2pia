import { Lightbulb, Pin } from 'lucide-react';
import type { Explanation } from '../model/types';
import { WithYears } from './with-years';
import styles from './explanation-box.module.css';

interface ExplanationBoxProps {
  explanation: Explanation;
  /** Вопрос и варианты над объяснением: годы жизни оттуда не повторяем. */
  known?: string;
}

/** «Простыми словами» + «Запомни». */
export function ExplanationBox({ explanation, known = '' }: ExplanationBoxProps) {
  return (
    <div className={styles.box}>
      <div className={styles.simple}>
        <div className={styles.label}><Lightbulb size={15} aria-hidden /> Простыми словами</div>
        <p><WithYears text={explanation.simple} known={known} /></p>
      </div>
      <div className={styles.remember}>
        <Pin size={15} aria-hidden />
        <span><b>Запомни:</b> <WithYears text={explanation.remember} known={`${known}\n${explanation.simple}`} /></span>
      </div>
    </div>
  );
}

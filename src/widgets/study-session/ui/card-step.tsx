import { Eye, KeyRound, PenLine } from 'lucide-react';
import { useState } from 'react';
import type { Grade } from '@/entities/progress';
import { AnswerBody, KeyPoints, type TradItem } from '@/entities/question';
import { GradeButtons } from '@/features/grade-answer';
import { Button, Card } from '@/shared/ui';
import styles from './card-step.module.css';

interface CardStepProps {
  question: TradItem;
  onDone: (grade: Grade) => void;
}

/** Карточка билета: сначала вспомни сам, потом открой ответ и честно оцени себя. */
export function CardStep({ question, onDone }: CardStepProps) {
  const [revealed, setRevealed] = useState(false);
  const [hinted, setHinted] = useState(false);
  return (
    <div className={styles.step}>
      <h2 className={styles.question}>{question.q}</h2>
      {!revealed ? (
        <>
          <p className={styles.hint}>
            <PenLine size={18} aria-hidden /> Сначала ответь сам — вслух или на бумаге. Потом подглядывай.
          </p>
          {question.points && (hinted ? <Card><KeyPoints points={question.points} /></Card> : (
            <Button wide variant="soft" icon={<KeyRound size={18} />} onClick={() => setHinted(true)}>Подсказка: опорные слова</Button>
          ))}
          <Button wide icon={<Eye size={18} />} onClick={() => setRevealed(true)}>
            Показать ответ
          </Button>
        </>
      ) : (
        <>
          <AnswerBody question={question} />
          <div className={styles.grade}>
            <span className={styles.gradeLabel}>Как ответил?</span>
            <GradeButtons onGrade={onDone} />
          </div>
        </>
      )}
    </div>
  );
}

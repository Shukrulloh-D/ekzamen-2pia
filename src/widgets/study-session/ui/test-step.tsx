import { ArrowRight, CircleCheck, CircleX, Lightbulb } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { TestItem } from '@/entities/question';
import type { CheckMode } from '@/features/study-queue';
import { cn, shuffle } from '@/shared/lib';
import { Button } from '@/shared/ui';
import styles from './test-step.module.css';

interface TestStepProps {
  question: TestItem;
  check: CheckMode;
  onDone: (chosen: number) => void;
}

/**
 * Один тестовый вопрос: варианты в случайном порядке, клавиши 1–5 и Enter тоже работают.
 * Варианты пронумерованы цифрами, а не буквами: буквы A–E в пояснениях — это буквы из списка преподавателя.
 */
export function TestStep({ question, check, onDone }: TestStepProps) {
  const order = useMemo(() => shuffle(question.options.map((_, i) => i)), [question]);
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  const isRight = chosen === question.answer;

  const choose = (index: number) => {
    if (answered) return;
    if (check === 'exam') return onDone(index); // как на экзамене: сразу дальше, без подсказок
    setChosen(index);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const digit = Number(event.key);
      if (!answered && digit >= 1 && digit <= order.length) choose(order[digit - 1]);
      if (answered && event.key === 'Enter') onDone(chosen);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={styles.step}>
      <h2 className={styles.question}>{question.q}</h2>

      <div className={styles.options}>
        {order.map((index, position) => {
          const state = !answered ? '' : index === question.answer ? styles.right : index === chosen ? styles.wrong : styles.dim;
          return (
            <button key={index} type="button" className={cn(styles.option, state)} onClick={() => choose(index)} disabled={answered}>
              <span className={styles.letter}>{position + 1}</span>
              <span className={styles.text}>{question.options[index]}</span>
              {answered && index === question.answer && <CircleCheck size={20} className={styles.mark} />}
              {answered && index === chosen && !isRight && <CircleX size={20} className={styles.mark} />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={styles.after}>
          <div className={cn(styles.verdict, isRight ? styles.verdictOk : styles.verdictNo)}>
            <b>{isRight ? pickPraise(question.id) : 'Мимо.'}</b> {question.explain}
          </div>
          {question.note && (
            <div className={styles.note}>
              <Lightbulb size={18} aria-hidden /> <span>{question.note}</span>
            </div>
          )}
          <Button wide icon={<ArrowRight size={18} />} onClick={() => onDone(chosen)} autoFocus>
            Дальше
          </Button>
        </div>
      )}
    </div>
  );
}

const PRAISE = ['Верно!', 'Точно!', 'Есть!', 'В яблочко!', 'Красиво!', 'Так держать!'];
/** Похвала меняется от вопроса к вопросу, но для одного вопроса всегда одна и та же. */
function pickPraise(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return PRAISE[Math.abs(hash) % PRAISE.length];
}

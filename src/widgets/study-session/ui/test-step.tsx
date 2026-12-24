import { CircleCheck, CircleX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CodeBlock, type TestItem } from '@/entities/question';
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
 * Один тестовый вопрос. Варианты всегда в случайном порядке, чтобы запоминался ответ, а не буква.
 * С клавиатуры: 1–5 — выбрать, Enter — дальше.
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
      if (event.repeat) return;
      const digit = Number(event.key);
      if (!answered && digit >= 1 && digit <= order.length) choose(order[digit - 1]);
      if (answered && event.key === 'Enter') {
        event.preventDefault(); // иначе Enter ещё и нажмёт кнопку в фокусе
        onDone(chosen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={styles.step}>
      <h1 className={styles.question}>{question.q}</h1>
      {question.code && <CodeBlock code={question.code} />}

      <div className={styles.options}>
        {order.map((index) => {
          const state = !answered ? '' : index === question.answer ? styles.right : index === chosen ? styles.wrong : styles.dim;
          return (
            <button key={index} type="button" className={cn(styles.option, state)} onClick={() => choose(index)} disabled={answered}>
              <span className={styles.text}>{question.options[index]}</span>
              {answered && index === question.answer && <CircleCheck size={20} className={styles.mark} aria-label="верный ответ" />}
              {answered && index === chosen && !isRight && <CircleX size={20} className={styles.mark} aria-label="твой ответ" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <>
          {/* Ошибся — объяснение сразу открыто, ответил верно — не мешает идти дальше. */}
          <details className={styles.why} open={!isRight}>
            <summary>Почему так</summary>
            {question.explanation && <p>{question.explanation.simple}</p>}
            {question.note && <p>{question.note}</p>}
          </details>
          <div className={cn(styles.dock, isRight ? styles.dockOk : styles.dockNo)} role="status">
            <div>
              <b>{isRight ? 'Верно!' : 'Запомни:'}</b> {question.explanation?.remember}
            </div>
            <Button wide onClick={() => onDone(chosen)}>Дальше</Button>
          </div>
        </>
      )}
    </div>
  );
}

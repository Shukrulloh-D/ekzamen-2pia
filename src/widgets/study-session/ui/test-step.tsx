import { ArrowRight, CircleCheck, CircleX, Lightbulb } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CodeBlock, ExplanationBox, WithYears, type TestItem } from '@/entities/question';
import type { CheckMode, OptionOrder } from '@/features/study-queue';
import { cn, shuffle } from '@/shared/lib';
import { Button } from '@/shared/ui';
import styles from './test-step.module.css';

interface TestStepProps {
  question: TestItem;
  check: CheckMode;
  optionOrder: OptionOrder;
  onDone: (chosen: number) => void;
}

/**
 * Один тестовый вопрос: варианты вперемешку или как в списке, клавиши 1–5 и Enter тоже работают.
 * Перемешанные варианты пронумерованы цифрами, а не буквами: буквы A–E в пояснениях — это буквы из списка вопросов.
 * Годы жизни у имён видны только после ответа: до ответа они бы подсказывали эпоху.
 */
export function TestStep({ question, check, optionOrder, onDone }: TestStepProps) {
  const order = useMemo(() => {
    const original = question.options.map((_, i) => i);
    return optionOrder === 'random' ? shuffle(original) : original;
  }, [question, optionOrder]);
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
      {question.code && <CodeBlock code={question.code} />}

      <div className={styles.options}>
        {order.map((index, position) => {
          const state = !answered ? '' : index === question.answer ? styles.right : index === chosen ? styles.wrong : styles.dim;
          return (
            <button key={index} type="button" className={cn(styles.option, state)} onClick={() => choose(index)} disabled={answered}>
              <span className={styles.letter}>{optionOrder === 'random' ? position + 1 : 'ABCDEFGH'[position]}</span>
              <span className={styles.text}>{answered ? <WithYears text={question.options[index]} /> : question.options[index]}</span>
              {answered && index === question.answer && <CircleCheck size={20} className={styles.mark} />}
              {answered && index === chosen && !isRight && <CircleX size={20} className={styles.mark} />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={styles.after}>
          <div className={cn(styles.verdict, isRight ? styles.verdictOk : styles.verdictNo)}>
            <b>{isRight ? 'Верно!' : 'Неверно.'}</b> {question.explain}
          </div>
          {question.explanation && <ExplanationBox explanation={question.explanation} known={question.options.join('\n')} />}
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

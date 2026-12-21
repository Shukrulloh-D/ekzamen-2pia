import { Code2, HelpCircle, Lightbulb, MessageCircle } from 'lucide-react';
import { diagrams } from '../content/diagrams';
import type { TradQuestion } from '../model/types';
import styles from './answer-body.module.css';
import { RichText } from './rich-text';

/** Развёрнутый ответ на билет: по-простому → с чего начать → схема → ответ → код → доп. вопросы. */
export function AnswerBody({ question }: { question: TradQuestion }) {
  const diagram = question.img ? diagrams[question.img] : undefined;
  return (
    <div className={styles.body}>
      {question.simple && (
        <section className={styles.simple}>
          <div className={styles.label}><Lightbulb size={16} aria-hidden /> Если по-простому</div>
          <RichText text={question.simple} />
        </section>
      )}

      {question.short && (
        <section className={styles.say}>
          <div className={styles.label}><MessageCircle size={16} aria-hidden /> Начни ответ так</div>
          <RichText text={question.short} />
        </section>
      )}

      {diagram && (
        // Схемы — наш собственный SVG из diagrams.ts, внешнего HTML здесь нет.
        <figure className={styles.figure} dangerouslySetInnerHTML={{ __html: diagram }} />
      )}

      {question.a && <RichText text={question.a} />}

      {question.code && (
        <section>
          <div className={styles.label}><Code2 size={16} aria-hidden /> Код — напиши его на листке</div>
          <pre className={styles.code}><code>{question.code}</code></pre>
        </section>
      )}

      {question.ask && question.ask.length > 0 && (
        <section>
          <div className={styles.label}><HelpCircle size={16} aria-hidden /> Могут спросить</div>
          <div className={styles.askList}>
            {question.ask.map(([ask, answer]) => (
              <details key={ask} className={styles.ask}>
                <summary>{ask}</summary>
                <RichText text={answer} />
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

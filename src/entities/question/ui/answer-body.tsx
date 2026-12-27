import { ChevronDown, Code2, HelpCircle, Lightbulb, PenLine, Telescope } from 'lucide-react';
import type { ReactNode } from 'react';
import { diagrams } from '../content/diagrams';
import type { TradQuestion } from '../model/types';
import styles from './answer-body.module.css';
import { KeyPoints } from './key-points';
import { RichText } from './rich-text';

/**
 * Ответ на билет. На виду то, что пишешь на листке: определение, опорные пункты, схема, код.
 * Под кнопками: «Понять с нуля» (объяснение) и «Копнуть глубже» (полный ответ и доп. вопросы).
 */
export function AnswerBody({ question }: { question: TradQuestion }) {
  const diagram = question.img ? diagrams[question.img] : undefined;
  const { points, ask } = question;
  // Без опорных пунктов полный ответ остаётся на виду, иначе на листок нечего писать.
  const full = question.a && <RichText text={question.a} />;
  const questions = ask && ask.length > 0 && (
    <section>
      <div className={styles.label}><HelpCircle size={16} aria-hidden /> Могут спросить</div>
      <div className={styles.askList}>
        {ask.map(([title, answer]) => (
          <details key={title} className={styles.ask}>
            <summary>{title}</summary>
            <RichText text={answer} />
          </details>
        ))}
      </div>
    </section>
  );

  return (
    <div className={styles.body}>
      {(question.short || points) && (
        <section className={styles.say}>
          <div className={styles.label}><PenLine size={16} aria-hidden /> Напиши на листке</div>
          {question.short && <RichText text={question.short} />}
          {points && <KeyPoints points={points} />}
        </section>
      )}

      {diagram && (
        // Схемы — наш собственный SVG из diagrams.ts, внешнего HTML здесь нет.
        <figure className={styles.figure} dangerouslySetInnerHTML={{ __html: diagram }} />
      )}

      {!points && full}

      {question.code && (
        <section>
          <div className={styles.label}><Code2 size={16} aria-hidden /> Пример кода</div>
          <pre className={styles.code}><code>{question.code}</code></pre>
        </section>
      )}

      {(question.simple || question.zero) && (
        <More icon={<Lightbulb size={20} aria-hidden />} title="Понять с нуля" hint="Простыми словами, с примерами">
          {question.simple && <div className={styles.simple}><RichText text={question.simple} /></div>}
          {question.zero && <RichText text={question.zero} />}
        </More>
      )}

      {points && (full || questions) ? (
        <More icon={<Telescope size={20} aria-hidden />} title="Копнуть глубже" hint="Полный ответ и что могут спросить">
          {full}
          {questions}
        </More>
      ) : questions}
    </div>
  );
}

function More({ icon, title, hint, children }: { icon: ReactNode; title: string; hint: string; children: ReactNode }) {
  return (
    <details className={styles.more}>
      <summary>
        {icon}
        <span className={styles.moreText}><b>{title}</b><span>{hint}</span></span>
        <ChevronDown size={18} className={styles.chevron} aria-hidden />
      </summary>
      <div className={styles.moreBody}>{children}</div>
    </details>
  );
}

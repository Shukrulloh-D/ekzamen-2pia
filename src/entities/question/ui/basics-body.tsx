import { Code2, Pin } from 'lucide-react';
import { diagrams } from '../content/diagrams';
import type { BasicsChapter } from '../model/types';
import styles from './answer-body.module.css';
import { RichText } from './rich-text';

/** Глава раздела «С нуля»: объяснение, картинка, пример кода и что запомнить. */
export function BasicsBody({ chapter }: { chapter: BasicsChapter }) {
  const diagram = chapter.img ? diagrams[chapter.img] : undefined;
  return (
    <div className={styles.body}>
      <RichText text={chapter.text} />
      {diagram && (
        // Схемы — наш собственный SVG из diagrams.ts, внешнего HTML здесь нет.
        <figure className={styles.figure} dangerouslySetInnerHTML={{ __html: diagram }} />
      )}
      {chapter.code && (
        <section>
          <div className={styles.label}><Code2 size={16} aria-hidden /> Пример кода</div>
          <pre className={styles.code}><code>{chapter.code}</code></pre>
        </section>
      )}
      {chapter.remember && (
        <section className={styles.say}>
          <div className={styles.label}><Pin size={16} aria-hidden /> Запомни</div>
          <RichText text={chapter.remember} />
        </section>
      )}
    </div>
  );
}

import { Fragment, type ReactNode } from 'react';
import { CodeBlock } from './code-block';
import styles from './rich-text.module.css';

/**
 * Превращает текст ответа в аккуратную вёрстку:
 * строки «• …» → список, «1. …» → нумерованный пункт,
 * строки между ~~~ → блок кода,
 * строка целиком **жирная** → подзаголовок, **слово** → выделение маркером.
 */
export function RichText({ text }: { text: string }) {
  const blocks = toBlocks(text);
  return (
    <div className={styles.rich}>
      {blocks.map((block, i) => {
        if (block.type === 'heading') return <h4 key={i} className={styles.heading}>{inline(block.text)}</h4>;
        if (block.type === 'code') return <CodeBlock key={i} code={block.lines.join('\n')} />;
        if (block.type === 'list') {
          return (
            <ul key={i} className={styles.list}>
              {block.items.map((item, k) => <li key={k}>{inline(item)}</li>)}
            </ul>
          );
        }
        if (block.type === 'steps') {
          return (
            <ol key={i} className={styles.steps}>
              {block.items.map((item, k) => (
                <li key={k}>
                  <span className={styles.stepNum}>{item.num}</span>
                  <span>{inline(item.text)}</span>
                </li>
              ))}
            </ol>
          );
        }
        return <p key={i} className={styles.paragraph}>{inline(block.text)}</p>;
      })}
    </div>
  );
}

type Block =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; lines: string[] }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: Array<{ num: string; text: string }> };

const BULLET = /^\s*[•\-–]\s+/;
const STEP = /^\s*(\d+)[.)]\s+/;
const HEADING = /^\*\*[^*]+\*\*:?$/;

function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let code: string[] | null = null;
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    if (line.trim() === '~~~') {
      if (code) blocks.push({ type: 'code', lines: code });
      code = code ? null : [];
      continue;
    }
    if (code) {
      code.push(line);
      continue;
    }
    if (!line.trim()) continue;
    const last = blocks[blocks.length - 1];
    if (HEADING.test(line.trim())) {
      blocks.push({ type: 'heading', text: line.trim().replace(/\*\*/g, '').replace(/:$/, '') });
    } else if (BULLET.test(line)) {
      const item = line.replace(BULLET, '');
      if (last?.type === 'list') last.items.push(item);
      else blocks.push({ type: 'list', items: [item] });
    } else if (STEP.test(line)) {
      const num = STEP.exec(line)?.[1] ?? '';
      const item = { num, text: line.replace(STEP, '') };
      if (last?.type === 'steps') last.items.push(item);
      else blocks.push({ type: 'steps', items: [item] });
    } else {
      blocks.push({ type: 'paragraph', text: line });
    }
  }
  return blocks;
}

/** **жирный** → <mark>. */
export function inline(text: string): ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <mark key={i} className={styles.mark}>{part}</mark> : <Fragment key={i}>{part}</Fragment>,
  );
}

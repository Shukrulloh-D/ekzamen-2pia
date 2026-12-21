import styles from './code-block.module.css';

/** Кусок кода к тестовому вопросу (HTML/CSS) — моноширинным шрифтом, с переносами строк. */
export function CodeBlock({ code }: { code: string }) {
  return <pre className={styles.code}><code>{code}</code></pre>;
}

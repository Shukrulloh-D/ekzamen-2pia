import styles from './key-points.module.css';

/** Опорные пункты ответа: по ним легко пересказать вопрос. */
export function KeyPoints({ points }: { points: string[] }) {
  return (
    <ul className={styles.points}>
      {points.map((point) => <li key={point}>{point}</li>)}
    </ul>
  );
}

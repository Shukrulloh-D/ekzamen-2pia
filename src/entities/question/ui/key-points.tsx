import styles from './key-points.module.css';
import { inline } from './rich-text';

/** Опорные пункты ответа: по ним легко пересказать вопрос. */
export function KeyPoints({ points }: { points: string[] }) {
  return (
    <ul className={styles.points}>
      {points.map((point) => <li key={point}>{inline(point)}</li>)}
    </ul>
  );
}

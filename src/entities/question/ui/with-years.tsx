import { Fragment } from 'react';
import { splitByYears } from '../lib/years';
import styles from './with-years.module.css';

/** Текст, где рядом с именем философа в скобках стоят годы жизни: «Аристотель (384–322 до н. э.)». */
export function WithYears({ text, known }: { text: string; known?: string }) {
  return splitByYears(text, known).map((part, i) => (
    <Fragment key={i}>
      {part.text}
      {part.years && <span className={styles.years}> ({part.years})</span>}
    </Fragment>
  ));
}

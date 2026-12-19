import { dayKey, useActivity } from '@/entities/progress';
import { plural } from '@/shared/lib';
import styles from './daily-chart.module.css';

const DAYS = 14;

/** Столбики «сколько ответов в день» за последние 2 недели. Наведи или нажми — подсказка с цифрами. */
export function DailyChart() {
  const { days } = useActivity();
  const series = Array.from({ length: DAYS }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (DAYS - 1 - i));
    const stats = days[dayKey(date)] ?? { answered: 0, correct: 0 };
    return { date, ...stats };
  });
  const max = Math.max(1, ...series.map((d) => d.answered));
  const total = series.reduce((sum, d) => sum + d.answered, 0);

  return (
    <figure className={styles.chart}>
      <figcaption className={styles.caption}>
        Ответов за 2 недели: <b>{total}</b>
      </figcaption>
      <div className={styles.plot} role="img" aria-label={`Ответов по дням за 2 недели, всего ${total}`}>
        {series.map((d) => {
          const label = d.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
          const tip = `${label}: ${d.answered} ${plural(d.answered, 'ответ', 'ответа', 'ответов')}, верно ${d.correct}`;
          return (
            <div key={label} className={styles.col} title={tip} tabIndex={0} aria-label={tip}>
              <span className={styles.tip}>{d.answered}</span>
              <div className={styles.bar} style={{ height: `${(d.answered / max) * 100}%` }} />
            </div>
          );
        })}
      </div>
      <div className={styles.axis}>
        <span>{series[0].date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span>
        <span>сегодня</span>
      </div>
    </figure>
  );
}

import { ArrowUp, CircleCheck, Eye, EyeOff, Lightbulb } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { Link } from 'react-router';
import { useProgress } from '@/entities/progress';
import { ExplanationBox, WithYears, type TestItem } from '@/entities/question';
import { matchesQuery, SearchInput } from '@/features/search-questions';
import { FavoriteButton } from '@/features/toggle-favorite';
import { routes } from '@/shared/config/routes';
import { cn, plural } from '@/shared/lib';
import { Segmented, type SegmentedOption } from '@/shared/ui';
import styles from './answer-sheet.module.css';

type View = 'full' | 'compact';

const VIEW_OPTIONS: SegmentedOption<View>[] = [
  { value: 'full', label: <><Eye size={16} /> Все варианты</> },
  { value: 'compact', label: <><EyeOff size={16} /> Только ответ</> },
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Шпаргалка-«читалка»: все вопросы с вариантами, правильный подсвечен. Листай и запоминай. */
export function AnswerSheet({ questions }: { questions: TestItem[] }) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<View>('full');
  const deferredQuery = useDeferredValue(query);
  const progress = useProgress();

  const visible = questions.filter((q) => matchesQuery(q, deferredQuery));
  const hasMistakes = questions.some((q) => progress.records[q.id]?.lastWrong);

  return (
    <div className={styles.sheet}>
      <SearchInput value={query} onChange={setQuery} placeholder={questions[0]?.examId === 'web' ? 'Номер или слово: padding, form, 21…' : 'Номер или слово: Кант, буддизм, 120…'} />
      <Segmented label="Вид" options={VIEW_OPTIONS} value={view} onChange={setView} />
      <div className={styles.count}>
        {visible.length} {plural(visible.length, 'вопрос', 'вопроса', 'вопросов')}
        {hasMistakes && <span className={styles.legend}> · <span className={styles.legendDot} /> красный номер — в прошлый раз ответил неправильно</span>}
      </div>

      <ol className={styles.list}>
        {visible.map((q) => (
          <li key={q.id} className={styles.item} id={q.id}>
            <div className={styles.qRow}>
              <Link to={routes.topic(q.examId, q.id)} className={cn(styles.num, progress.records[q.id]?.lastWrong && styles.numWrong)} aria-label={`Открыть вопрос ${q.n}`}>{q.n}</Link>
              <Link to={routes.topic(q.examId, q.id)} className={styles.q}><WithYears text={q.q} /></Link>
              <FavoriteButton questionId={q.id} />
            </div>
            {view === 'full' ? (
              <ul className={styles.options}>
                {q.options.map((option, i) => (
                  <li key={i} className={cn(styles.option, i === q.answer && styles.correct)}>
                    <span className={styles.letter}>{LETTERS[i]}</span>
                    <span><WithYears text={option} known={q.q} /></span>
                    {i === q.answer && <CircleCheck size={18} className={styles.check} aria-label="правильный ответ" />}
                  </li>
                ))}
              </ul>
            ) : (
              <div className={cn(styles.option, styles.correct)}>
                <CircleCheck size={18} aria-hidden />
                <span><WithYears text={q.options[q.answer]} known={q.q} /></span>
              </div>
            )}
            {q.explanation && view === 'full' && (
              <details className={styles.explain}>
                <summary>Объяснение простыми словами</summary>
                <ExplanationBox explanation={q.explanation} known={[q.q, ...q.options].join('\n')} />
              </details>
            )}
            {q.note && (
              <div className={styles.note}><Lightbulb size={16} aria-hidden /> <span>{q.note}</span></div>
            )}
          </li>
        ))}
      </ol>

      <button type="button" className={styles.toTop} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Наверх">
        <ArrowUp size={20} strokeWidth={2.5} />
      </button>
    </div>
  );
}

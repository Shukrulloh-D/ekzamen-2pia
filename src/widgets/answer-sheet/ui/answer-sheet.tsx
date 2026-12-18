import { ArrowUp, CircleCheck, Eye, EyeOff, Lightbulb } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useProgress } from '@/entities/progress';
import type { TestItem } from '@/entities/question';
import { matchesQuery, SearchInput } from '@/features/search-questions';
import { cn, plural } from '@/shared/lib';
import { Segmented, type SegmentedOption } from '@/shared/ui';
import styles from './answer-sheet.module.css';

type View = 'full' | 'compact';
type Filter = 'all' | 'mistakes';

const VIEW_OPTIONS: SegmentedOption<View>[] = [
  { value: 'full', label: <><Eye size={16} /> Все варианты</> },
  { value: 'compact', label: <><EyeOff size={16} /> Только ответ</> },
];
const FILTER_OPTIONS: SegmentedOption<Filter>[] = [
  { value: 'all', label: 'Все вопросы' },
  { value: 'mistakes', label: 'Мои ошибки' },
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Шпаргалка-«читалка»: все вопросы с вариантами, правильный подсвечен. Листай и запоминай. */
export function AnswerSheet({ questions }: { questions: TestItem[] }) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<View>('full');
  const [filter, setFilter] = useState<Filter>('all');
  const deferredQuery = useDeferredValue(query);
  const progress = useProgress();

  const visible = questions.filter(
    (q) => matchesQuery(q, deferredQuery) && (filter === 'all' || progress.records[q.id]?.lastWrong),
  );

  return (
    <div className={styles.sheet}>
      <SearchInput value={query} onChange={setQuery} placeholder="Номер или слово: Кант, буддизм, 120…" />
      <div className={styles.controls}>
        <Segmented label="Вид" options={VIEW_OPTIONS} value={view} onChange={setView} />
        <Segmented label="Фильтр" options={FILTER_OPTIONS} value={filter} onChange={setFilter} />
      </div>
      <div className={styles.count}>
        {visible.length} {plural(visible.length, 'вопрос', 'вопроса', 'вопросов')}
      </div>

      <ol className={styles.list}>
        {visible.map((q) => (
          <li key={q.id} className={styles.item} id={q.id}>
            <div className={styles.qRow}>
              <span className={cn(styles.num, progress.records[q.id]?.lastWrong && styles.numWrong)}>{q.n}</span>
              <span className={styles.q}>{q.q}</span>
            </div>
            {view === 'full' ? (
              <ul className={styles.options}>
                {q.options.map((option, i) => (
                  <li key={i} className={cn(styles.option, i === q.answer && styles.correct)}>
                    <span className={styles.letter}>{LETTERS[i]}</span>
                    <span>{option}</span>
                    {i === q.answer && <CircleCheck size={18} className={styles.check} aria-label="правильный ответ" />}
                  </li>
                ))}
              </ul>
            ) : (
              <div className={cn(styles.option, styles.correct)}>
                <CircleCheck size={18} aria-hidden />
                <span>{q.options[q.answer]}</span>
              </div>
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

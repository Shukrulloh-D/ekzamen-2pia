import { ArrowUp, ChevronDown, CircleCheck } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useProgress } from '@/entities/progress';
import { CodeBlock, type TestItem } from '@/entities/question';
import { matchesQuery, SearchInput } from '@/features/search-questions';
import { FavoriteButton } from '@/features/toggle-favorite';
import { cn } from '@/shared/lib';
import { EmptyState } from '@/shared/ui';
import styles from './answer-sheet.module.css';

interface AnswerSheetProps {
  questions: TestItem[];
  /** Короткий список одной темы: без поиска и кнопки «Наверх». */
  simple?: boolean;
}

/** Вопросы с готовыми ответами: вопрос, ответ, зацепка. Объяснение и остальные варианты — по нажатию. */
export function AnswerSheet({ questions, simple }: AnswerSheetProps) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const { records } = useProgress();
  const visible = questions.filter((q) => matchesQuery(q, deferredQuery));

  return (
    <div className={styles.sheet}>
      {!simple && (
        <SearchInput value={query} onChange={setQuery} placeholder={questions[0]?.examId === 'web' ? 'Номер или слово: padding, form, 21…' : 'Номер или слово: Кант, буддизм, 120…'} />
      )}
      {visible.length === 0 && <EmptyState emoji="🔍" title="Ничего не нашлось">Попробуй другое слово или номер.</EmptyState>}

      <ol className={styles.list}>
        {visible.map((q) => (
          <li key={q.id} className={styles.item}>
            <div className={styles.qRow}>
              <span className={cn(styles.num, records[q.id]?.lastWrong && styles.numWrong)}>{q.n}</span>
              <span className={styles.q}>{q.q}</span>
              <FavoriteButton questionId={q.id} />
            </div>
            {q.code && <CodeBlock code={q.code} />}
            <div className={styles.answer}>
              <CircleCheck size={18} aria-hidden /> <span>{q.options[q.answer]}</span>
            </div>
            {q.explanation && <p className={styles.remember}>{q.explanation.remember}</p>}
            <details className={styles.more}>
              <summary>Почему так <ChevronDown size={16} aria-hidden /></summary>
              {q.explanation && <p>{q.explanation.simple}</p>}
              {q.note && <p>{q.note}</p>}
              <p className={styles.others}>Другие варианты: {q.options.filter((_, i) => i !== q.answer).map((o) => o.trim()).join('; ')}</p>
            </details>
          </li>
        ))}
      </ol>

      {!simple && (
        <button type="button" className={styles.toTop} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Наверх">
          <ArrowUp size={20} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

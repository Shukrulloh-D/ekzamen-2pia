import { ChevronDown, Compass, Maximize2 } from 'lucide-react';
import { Link } from 'react-router';
import { useDeferredValue, useState } from 'react';
import { AnswerBody, partTitle, RichText, type TradItem } from '@/entities/question';
import { matchesQuery, SearchInput } from '@/features/search-questions';
import { routes } from '@/shared/config/routes';
import { EmptyState } from '@/shared/ui';
import styles from './notes-list.module.css';

interface NotesListProps {
  questions: TradItem[];
  guide?: string;
}

/** Конспект: все билеты по разделам, ответ раскрывается по нажатию. */
export function NotesList({ questions, guide }: NotesListProps) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const visible = questions.filter((q) => matchesQuery(q, deferredQuery));
  const parts = [...new Set(questions.map((q) => q.part ?? ''))];

  return (
    <div className={styles.notes}>
      {guide && (
        <details className={styles.guide}>
          <summary><Compass size={20} aria-hidden /> Как готовиться и как сдавать <ChevronDown size={18} className={styles.chevron} /></summary>
          <div className={styles.guideBody}><RichText text={guide} /></div>
        </details>
      )}

      <SearchInput value={query} onChange={setQuery} placeholder={questions[0]?.examId === 'databases' ? 'Номер или слово: ключ, 3НФ, запрос…' : 'Номер или слово: массив, for, класс…'} />

      {visible.length === 0 && <EmptyState emoji="🔍" title="Ничего не нашлось">Попробуй другое слово или номер билета.</EmptyState>}

      {parts.map((part) => {
        const items = visible.filter((q) => (q.part ?? '') === part);
        if (items.length === 0) return null;
        return (
          <section key={part} className={styles.part}>
            {part && <h2 className={styles.partTitle}>{partTitle(part)}</h2>}
            {items.map((q) => (
              <NoteItem key={q.id} question={q} />
            ))}
          </section>
        );
      })}
    </div>
  );
}

function NoteItem({ question }: { question: TradItem }) {
  const [open, setOpen] = useState(false);
  return (
    <details className={styles.item} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className={styles.summary}>
        <span className={styles.num}>{question.n ?? '★'}</span>
        <span className={styles.q}>{question.q}</span>
        <ChevronDown size={18} className={styles.chevron} aria-hidden />
      </summary>
      {/* Ответ рендерится только когда открыт — страница с 64 билетами остаётся лёгкой. */}
      {open && (
        <div className={styles.body}>
          <AnswerBody question={question} />
          <Link to={routes.topic(question.examId, question.id)} className={styles.open}>
            <Maximize2 size={14} /> Открыть отдельно: «Понять тему» и «Расскажи преподавателю»
          </Link>
        </div>
      )}
    </details>
  );
}

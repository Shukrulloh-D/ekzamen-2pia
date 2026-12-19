import { X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { examStartMs, findExam } from '@/entities/exam';
import { gradeQuestion, type Grade } from '@/entities/progress';
import { questionLabel, type Question } from '@/entities/question';
import type { CheckMode } from '@/features/study-queue';
import { EmptyState, LinkButton, ProgressBar } from '@/shared/ui';
import type { SessionAnswer } from '../model/types';
import { CardStep } from './card-step';
import { SessionResult } from './session-result';
import styles from './study-session.module.css';
import { TestStep } from './test-step';

interface StudySessionProps {
  /** Собирает новую очередь (вызывается при старте и при «Ещё раунд»). */
  makeQueue: () => Question[];
  check: CheckMode;
  /** Смешанная сессия по нескольким предметам — показываем, откуда вопрос. */
  showSubject?: boolean;
  backTo: string;
  mistakesTo?: string;
  allTo?: string;
}

/** Прохождение очереди вопросов: тесты и карточки билетов вперемешку, ошибки возвращаются в конец один раз. */
export function StudySession({ makeQueue, check, showSubject, backTo, mistakesTo, allTo }: StudySessionProps) {
  const [queue, setQueue] = useState(makeQueue);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<SessionAnswer[]>([]);
  const [retried, setRetried] = useState<Set<string>>(() => new Set());

  const restart = () => {
    setQueue(makeQueue());
    setIndex(0);
    setAnswers([]);
    setRetried(new Set());
  };

  if (queue.length === 0) {
    return (
      <EmptyState emoji="🎉" title="Сейчас повторять нечего">
        <p>Всё, что было на сегодня, пройдено. Загляни позже или пройди всё вперемешку.</p>
        {allTo && <LinkButton to={allTo}>Все вопросы</LinkButton>}
      </EmptyState>
    );
  }

  if (index >= queue.length) {
    return <SessionResult answers={answers} backTo={backTo} mistakesTo={mistakesTo} onRestart={restart} />;
  }

  const question = queue[index];

  const finishStep = (grade: Grade, chosen?: number) => {
    const exam = findExam(question.examId);
    gradeQuestion(question.id, grade, exam && examStartMs(exam));
    setAnswers((list) => [...list, { question, grade, chosen }]);
    // В режиме «учусь» ошибка вернётся в конец очереди — закрепить сразу.
    if (grade === 'again' && check === 'learn' && !retried.has(question.id)) {
      setRetried((set) => new Set(set).add(question.id));
      setQueue((list) => [...list, question]);
    }
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={styles.session} data-subject={showSubject ? question.examId : undefined}>
      <div className={styles.top}>
        <Link to={backTo} className={styles.close} aria-label="Закончить">
          <X size={20} strokeWidth={2.5} />
        </Link>
        <div className={styles.bar}>
          <ProgressBar value={(index / queue.length) * 100} label="Пройдено" />
        </div>
        <span className={styles.counter}>{index + 1}/{queue.length}</span>
      </div>
      <div className={styles.meta}>
        {showSubject && <span className={styles.subject}>{findExam(question.examId)?.name}</span>}
        {questionLabel(question) && <span>{questionLabel(question)}</span>}
        {retried.has(question.id) && answers.some((a) => a.question.id === question.id) && <span className={styles.again}>ещё раз</span>}
      </div>

      {question.kind === 'test' ? (
        <TestStep key={`${question.id}-${index}`} question={question} check={check} onDone={(chosen) => finishStep(chosen === question.answer ? 'good' : 'again', chosen)} />
      ) : (
        <CardStep key={`${question.id}-${index}`} question={question} onDone={(grade) => finishStep(grade)} />
      )}
    </div>
  );
}

import { Flag, Timer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { examStartMs, findExam } from '@/entities/exam';
import { gradeQuestion, type Grade } from '@/entities/progress';
import { getThemes, questionLabel, sameQuestionIds, type Question } from '@/entities/question';
import type { CheckMode } from '@/features/study-queue';
import { cn } from '@/shared/lib';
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
  /** Ограничение по времени в минутах для режима «как на экзамене» (0 — без лимита). */
  minutes?: number;
  backTo: string;
  mistakesTo?: string;
}

/**
 * Прохождение очереди вопросов.
 * «Учусь»: ответ сразу, ошибки возвращаются в конец один раз. Верный ответ со второй попытки ошибку не снимает:
 * её надо вспомнить ещё раз позже.
 * «Как на экзамене»: без подсказок, таймер, отметка «Не уверен», оценка в конце.
 */
export function StudySession({ makeQueue, check, minutes = 0, backTo, mistakesTo }: StudySessionProps) {
  const [queue, setQueue] = useState(makeQueue);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<SessionAnswer[]>([]);
  const [retried, setRetried] = useState<Set<string>>(() => new Set());
  const [flagged, setFlagged] = useState<Set<string>>(() => new Set());
  const [deadline, setDeadline] = useState(() => (minutes > 0 ? Date.now() + minutes * 60_000 : 0));
  const [timeUp, setTimeUp] = useState(false);

  const restart = () => {
    setQueue(makeQueue());
    setIndex(0);
    setAnswers([]);
    setRetried(new Set());
    setFlagged(new Set());
    setDeadline(minutes > 0 ? Date.now() + minutes * 60_000 : 0);
    setTimeUp(false);
  };

  if (queue.length === 0) {
    return (
      <EmptyState emoji="🎉" title="Тут пусто">
        <p>Все ошибки разобраны.</p>
        <LinkButton to={backTo}>Назад</LinkButton>
      </EmptyState>
    );
  }

  if (index >= queue.length || timeUp) {
    return (
      <SessionResult
        answers={answers}
        total={check === 'exam' ? queue.length : undefined}
        examMode={check === 'exam'}
        timeUp={timeUp}
        flagged={queue.filter((q) => flagged.has(q.id))}
        backTo={backTo}
        mistakesTo={mistakesTo}
        onRestart={restart}
      />
    );
  }

  const question = queue[index];
  const isFlagged = flagged.has(question.id);

  const finishStep = (grade: Grade, chosen?: number) => {
    const exam = findExam(question.examId);
    const isRetry = retried.has(question.id);
    if (!isRetry || grade === 'again') gradeQuestion(sameQuestionIds(question.id), grade, exam && examStartMs(exam));
    setAnswers((list) => [...list, { question, grade, chosen }]);
    // В режиме «учусь» ошибка вернётся в конец очереди — закрепить сразу.
    if (grade === 'again' && check === 'learn' && !retried.has(question.id)) {
      setRetried((set) => new Set(set).add(question.id));
      setQueue((list) => [...list, question]);
    }
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  const toggleFlag = () =>
    setFlagged((set) => {
      const next = new Set(set);
      if (next.has(question.id)) next.delete(question.id);
      else next.add(question.id);
      return next;
    });

  return (
    <div className={styles.session}>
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
        <span>{(check === 'learn' && themeTitle(question)) || questionLabel(question)}</span>
        {retried.has(question.id) && answers.some((a) => a.question.id === question.id) && <span className={styles.again}>ещё раз</span>}
        <span className={styles.spacer} />
        {deadline > 0 && <Countdown deadline={deadline} onEnd={() => setTimeUp(true)} />}
        {check === 'exam' && (
          <button type="button" className={cn(styles.flag, isFlagged && styles.flagOn)} onClick={toggleFlag} aria-pressed={isFlagged}>
            <Flag size={14} /> Не уверен
          </button>
        )}
      </div>

      {question.kind === 'test' ? (
        <TestStep key={`${question.id}-${index}`} question={question} check={check} onDone={(chosen) => finishStep(chosen === question.answer ? 'good' : 'again', chosen)} />
      ) : (
        <CardStep key={`${question.id}-${index}`} question={question} onDone={(grade) => finishStep(grade)} />
      )}
    </div>
  );
}

/** Название темы вопроса (у тестовых предметов). */
function themeTitle(q: Question): string | undefined {
  return q.kind === 'test' ? getThemes(q.examId).find((t) => t.id === q.theme)?.title : undefined;
}

/** Оставшееся время экзамена; по нулю завершает сессию. */
function Countdown({ deadline, onEnd }: { deadline: number; onEnd: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.max(0, deadline - now);
  useEffect(() => {
    if (left === 0) onEnd();
  }, [left, onEnd]);
  const mm = String(Math.floor(left / 60_000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, '0');
  return (
    <span className={cn(styles.clock, left < 60_000 && styles.clockLow)}>
      <Timer size={14} /> {mm}:{ss}
    </span>
  );
}

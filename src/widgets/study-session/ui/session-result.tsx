import { ArrowRight, BookOpen, CircleCheck, CircleX, Flag, Home, Repeat, RotateCcw, Timer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { recordTest } from '@/entities/progress';
import type { Question, TestItem } from '@/entities/question';
import { questionLabel, WithYears } from '@/entities/question';
import { plural } from '@/shared/lib';
import { Button, Card, LinkButton } from '@/shared/ui';
import { pickMood } from '../model/mood';
import type { SessionAnswer } from '../model/types';
import styles from './session-result.module.css';

interface SessionResultProps {
  answers: SessionAnswer[];
  /** Сколько вопросов было в экзамене (неотвеченные к концу времени считаются ошибкой). */
  total?: number;
  examMode?: boolean;
  timeUp?: boolean;
  /** Вопросы, отмеченные «Не уверен». */
  flagged?: Question[];
  backTo: string;
  mistakesTo?: string;
  backLabel?: string;
  next?: { to: string; label: string };
  readTo?: string;
  onRestart: () => void;
}

/** Итог сессии: счёт, настроение и разбор ошибок. */
export function SessionResult({ answers, total, examMode, timeUp, flagged = [], backTo, mistakesTo, backLabel = 'К предмету', next, readTo, onRestart }: SessionResultProps) {
  // Повторно заданные (после ошибки) вопросы считаем по первой попытке.
  const firstTry = dedupe(answers);
  const good = firstTry.filter((a) => a.grade === 'good' || a.grade === 'easy').length;
  const partial = firstTry.filter((a) => a.grade === 'hard').length;
  const count = Math.max(total ?? 0, firstTry.length);
  const bad = count - good - partial;
  const percent = count ? Math.round((good / count) * 100) : 0;
  const [mood] = useState(() => pickMood(percent)); // фраза не меняется при перерисовке
  const wrongTests = firstTry.filter((a): a is SessionAnswer & { question: TestItem } => a.grade === 'again' && a.question.kind === 'test');
  const chosenById = new Map(firstTry.map((a) => [a.question.id, a.chosen]));

  // Итог теста — в статистику (один раз, даже в StrictMode).
  const saved = useRef(false);
  useEffect(() => {
    const tests = firstTry.filter((a) => a.question.kind === 'test');
    if (saved.current || tests.length === 0) return;
    saved.current = true;
    recordTest({ examId: tests[0].question.examId, correct: good, total: count });
  }, [firstTry, good, count]);

  return (
    <div className={styles.result}>
      <Card tinted className={styles.hero}>
        <div className={styles.emoji} aria-hidden>{mood.emoji}</div>
        <div className={styles.percent}>{percent}%</div>
        {examMode && <div className={styles.mark}>Оценка: <b>{markOf(percent)}</b></div>}
        {timeUp && <div className={styles.timeUp}><Timer size={16} /> Время вышло</div>}
        <div className={styles.mood}>{mood.text}</div>
        <div className={styles.counts}>
          <span><CircleCheck size={16} /> {good}</span>
          {partial > 0 && <span>〰 {partial}</span>}
          <span><CircleX size={16} /> {bad}</span>
          <span className={styles.muted}>из {count} {plural(count, 'вопроса', 'вопросов', 'вопросов')}</span>
        </div>
      </Card>

      {flagged.length > 0 && (
        <section className={styles.review}>
          <h2 className={styles.reviewTitle}><Flag size={18} /> Ты сомневался</h2>
          {flagged.map((question) => (
            <Card key={question.id} className={styles.reviewCard}>
              <div className={styles.reviewMeta}>{questionLabel(question)}</div>
              <div className={styles.reviewQ}>{question.q}</div>
              {question.kind === 'test' && (
                <div className={chosenById.get(question.id) === question.answer ? styles.correct : styles.info}>
                  {chosenById.get(question.id) === question.answer ? <CircleCheck size={16} /> : <CircleX size={16} />}
                  {chosenById.get(question.id) === question.answer ? 'Угадал верно: ' : 'Правильно: '}
                  {question.options[question.answer]}
                </div>
              )}
            </Card>
          ))}
        </section>
      )}

      {wrongTests.length > 0 && (
        <section className={styles.review}>
          <h2 className={styles.reviewTitle}>Разбор ошибок</h2>
          {wrongTests.map(({ question, chosen }) => (
            <Card key={question.id} className={styles.reviewCard}>
              <div className={styles.reviewMeta}>{questionLabel(question)}</div>
              <div className={styles.reviewQ}>{question.q}</div>
              {chosen !== undefined && (
                <div className={styles.yours}><CircleX size={16} /> <span><WithYears text={question.options[chosen]} /></span></div>
              )}
              <div className={styles.correct}><CircleCheck size={16} /> <span><WithYears text={question.options[question.answer]} /></span></div>
            </Card>
          ))}
        </section>
      )}

      <div className={styles.actions}>
        {next && <LinkButton to={next.to} wide icon={<ArrowRight size={18} />}>{next.label}</LinkButton>}
        {readTo && bad > 0 && <LinkButton to={readTo} variant="soft" wide icon={<BookOpen size={18} />}>Прочитать тему</LinkButton>}
        {bad > 0 && mistakesTo && (
          <LinkButton to={mistakesTo} wide icon={<Repeat size={18} />}>Прогнать ошибки ещё раз</LinkButton>
        )}
        <Button variant="soft" wide icon={<RotateCcw size={18} />} onClick={onRestart}>Ещё раунд</Button>
        <LinkButton to={backTo} variant="ghost" wide icon={<Home size={18} />}>{backLabel}</LinkButton>
      </div>
    </div>
  );
}

function dedupe(answers: SessionAnswer[]): SessionAnswer[] {
  const seen = new Set<string>();
  return answers.filter((a) => (seen.has(a.question.id) ? false : (seen.add(a.question.id), true)));
}

/** Оценка по 5-балльной шкале по проценту верных ответов. */
function markOf(percent: number): number {
  if (percent >= 86) return 5;
  if (percent >= 71) return 4;
  if (percent >= 56) return 3;
  return 2;
}

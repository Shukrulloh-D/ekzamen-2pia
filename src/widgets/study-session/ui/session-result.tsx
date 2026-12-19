import { CircleCheck, CircleX, Home, Repeat, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { TestItem } from '@/entities/question';
import { questionLabel } from '@/entities/question';
import { plural } from '@/shared/lib';
import { Button, Card, LinkButton } from '@/shared/ui';
import { pickMood } from '../model/mood';
import type { SessionAnswer } from '../model/types';
import styles from './session-result.module.css';

interface SessionResultProps {
  answers: SessionAnswer[];
  backTo: string;
  mistakesTo?: string;
  onRestart: () => void;
}

/** Итог сессии: счёт, настроение и разбор ошибок. */
export function SessionResult({ answers, backTo, mistakesTo, onRestart }: SessionResultProps) {
  // Повторно заданные (после ошибки) вопросы считаем по первой попытке.
  const firstTry = dedupe(answers);
  const good = firstTry.filter((a) => a.grade === 'good' || a.grade === 'easy').length;
  const partial = firstTry.filter((a) => a.grade === 'hard').length;
  const bad = firstTry.length - good - partial;
  const percent = firstTry.length ? Math.round((good / firstTry.length) * 100) : 0;
  const [mood] = useState(() => pickMood(percent)); // фраза не меняется при перерисовке
  const wrongTests = firstTry.filter((a): a is SessionAnswer & { question: TestItem } => a.grade === 'again' && a.question.kind === 'test');

  return (
    <div className={styles.result}>
      <Card tinted className={styles.hero}>
        <div className={styles.emoji} aria-hidden>{mood.emoji}</div>
        <div className={styles.percent}>{percent}%</div>
        <div className={styles.mood}>{mood.text}</div>
        <div className={styles.counts}>
          <span><CircleCheck size={16} /> {good}</span>
          {partial > 0 && <span>〰 {partial}</span>}
          <span><CircleX size={16} /> {bad}</span>
          <span className={styles.muted}>из {firstTry.length} {plural(firstTry.length, 'вопроса', 'вопросов', 'вопросов')}</span>
        </div>
      </Card>

      {wrongTests.length > 0 && (
        <section className={styles.review}>
          <h2 className={styles.reviewTitle}>Разбор ошибок</h2>
          {wrongTests.map(({ question, chosen }) => (
            <Card key={question.id} className={styles.reviewCard}>
              <div className={styles.reviewMeta}>{questionLabel(question)}</div>
              <div className={styles.reviewQ}>{question.q}</div>
              {chosen !== undefined && (
                <div className={styles.yours}><CircleX size={16} /> {question.options[chosen]}</div>
              )}
              <div className={styles.correct}><CircleCheck size={16} /> {question.options[question.answer]}</div>
            </Card>
          ))}
        </section>
      )}

      <div className={styles.actions}>
        {bad > 0 && mistakesTo && (
          <LinkButton to={mistakesTo} wide icon={<Repeat size={18} />}>Прогнать ошибки ещё раз</LinkButton>
        )}
        <Button variant="soft" wide icon={<RotateCcw size={18} />} onClick={onRestart}>Ещё раунд</Button>
        <LinkButton to={backTo} variant="ghost" wide icon={<Home size={18} />}>К предмету</LinkButton>
      </div>
    </div>
  );
}

function dedupe(answers: SessionAnswer[]): SessionAnswer[] {
  const seen = new Set<string>();
  return answers.filter((a) => (seen.has(a.question.id) ? false : (seen.add(a.question.id), true)));
}

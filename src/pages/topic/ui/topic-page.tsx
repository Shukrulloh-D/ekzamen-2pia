import { ChevronLeft, ChevronRight, Eye, Lightbulb, Mic } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ExamIcon, useExamParam } from '@/entities/exam';
import { AnswerBody, getQuestions, questionLabel, type TradItem } from '@/entities/question';
import { FavoriteButton } from '@/features/toggle-favorite';
import { routes } from '@/shared/config/routes';
import { Button, Card, PageHeader } from '@/shared/ui';
import styles from './topic-page.module.css';

/**
 * Один билет на экране: «Понять тему» (всё открыто) или «Расскажи сам»
 * (сначала отвечаешь сам вслух, потом открываешь ответ). Листается стрелками.
 */
export function TopicPage() {
  const exam = useExamParam();
  const { questionId } = useParams();
  const [recall, setRecall] = useState(false);
  const [revealed, setRevealed] = useState(false);
  if (!exam) return <Navigate to={routes.home()} replace />;
  if (exam.type === 'test') return <Navigate to={routes.answers(exam.id)} replace />;

  const questions = getQuestions(exam.id).filter((q): q is TradItem => q.kind === 'trad');
  const index = questions.findIndex((q) => q.id === questionId);
  if (index < 0) return <Navigate to={routes.exam(exam.id)} replace />;
  const question = questions[index];
  const prev = questions[index - 1];
  const next = questions[index + 1];
  const showAnswer = !recall || revealed;

  return (
    <div className={styles.page} data-subject={exam.id} key={question.id}>
      <PageHeader title={questionLabel(question) || 'Вопрос'} subtitle={exam.name} backTo={routes.notes(exam.id)} icon={<ExamIcon examId={exam.id} />} />

      <div className={styles.modes}>
        <button type="button" aria-pressed={!recall} className={styles.mode} onClick={() => setRecall(false)}>
          <Lightbulb size={16} /> Понять тему
        </button>
        <button type="button" aria-pressed={recall} className={styles.mode} onClick={() => { setRecall(true); setRevealed(false); }}>
          <Mic size={16} /> Расскажи сам
        </button>
        <FavoriteButton questionId={question.id} />
      </div>

      <h2 className={styles.question}>{question.q}</h2>

      {recall && !revealed && (
        <Card className={styles.recall}>
          <p>Ответь вслух своими словами, как на экзамене. Потом открой ответ и сравни.</p>
          <Button wide icon={<Eye size={18} />} onClick={() => setRevealed(true)}>Показать ответ</Button>
        </Card>
      )}

      {showAnswer && <AnswerBody question={question} />}

      <nav className={styles.nav}>
        {prev ? (
          <Link to={routes.topic(exam.id, prev.id)} className={styles.navLink} onClick={() => setRevealed(false)}>
            <ChevronLeft size={18} /> Назад
          </Link>
        ) : <span />}
        <span className={styles.position}>{index + 1} / {questions.length}</span>
        {next ? (
          <Link to={routes.topic(exam.id, next.id)} className={styles.navLink} onClick={() => setRevealed(false)}>
            Дальше <ChevronRight size={18} />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}

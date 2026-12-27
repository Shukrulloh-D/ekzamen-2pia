import { ChevronLeft, ChevronRight, CircleCheck, Eye, KeyRound, Lightbulb, Mic, Zap } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ExamIcon, useExamParam } from '@/entities/exam';
import { AnswerBody, CodeBlock, ExplanationBox, getQuestions, getQuiz, KeyPoints, questionLabel, RichText, WithYears } from '@/entities/question';
import { FavoriteButton } from '@/features/toggle-favorite';
import { routes } from '@/shared/config/routes';
import { Button, Card, LinkButton, PageHeader } from '@/shared/ui';
import styles from './topic-page.module.css';

/**
 * Один вопрос на экране: «Понять тему» (всё открыто) или «Расскажи сам»
 * (сначала отвечаешь сам вслух, потом открываешь ответ). Листается стрелками.
 */
export function TopicPage() {
  const exam = useExamParam();
  const { questionId } = useParams();
  const [recall, setRecall] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [hinted, setHinted] = useState(false);
  if (!exam) return <Navigate to={routes.home()} replace />;

  const questions = getQuestions(exam.id);
  const index = questions.findIndex((q) => q.id === questionId);
  if (index < 0) return <Navigate to={routes.exam(exam.id)} replace />;
  const question = questions[index];
  const prev = questions[index - 1];
  const next = questions[index + 1];
  const backTo = exam.type === 'test' ? routes.answers(exam.id) : routes.notes(exam.id);
  const quizSize = getQuiz(exam.id, question.id).length;
  const resetAnswer = () => { setRevealed(false); setHinted(false); };
  const showAnswer = !recall || revealed;

  return (
    <div className={styles.page} data-subject={exam.id} key={question.id}>
      <PageHeader title={questionLabel(question) || 'Вопрос'} subtitle={exam.name} backTo={backTo} icon={<ExamIcon examId={exam.id} />} />

      <div className={styles.modes}>
        <button type="button" aria-pressed={!recall} className={styles.mode} onClick={() => setRecall(false)}>
          <Lightbulb size={16} /> Понять тему
        </button>
        <button type="button" aria-pressed={recall} className={styles.mode} onClick={() => { setRecall(true); resetAnswer(); }}>
          <Mic size={16} /> Расскажи сам
        </button>
        <FavoriteButton questionId={question.id} />
      </div>

      <h2 className={styles.question}>{question.q}</h2>
      {question.kind === 'test' && question.code && <CodeBlock code={question.code} />}

      {recall && !revealed && (
        <Card className={styles.recall}>
          <p>Ответь вслух своими словами, как на экзамене. Потом открой ответ и сравни.</p>
          {question.kind === 'trad' && question.points && (hinted ? <KeyPoints points={question.points} /> : (
            <Button wide variant="soft" icon={<KeyRound size={18} />} onClick={() => setHinted(true)}>Подсказка: опорные слова</Button>
          ))}
          <Button wide icon={<Eye size={18} />} onClick={() => setRevealed(true)}>Показать ответ</Button>
        </Card>
      )}

      {showAnswer && (
        question.kind === 'trad' ? (
          <AnswerBody question={question} />
        ) : (
          <div className={styles.testAnswer}>
            <div className={styles.correct}><CircleCheck size={18} /> <span><WithYears text={question.options[question.answer]} /></span></div>
            {question.explanation ? <ExplanationBox explanation={question.explanation} known={question.options[question.answer]} /> : question.explain && <RichText text={question.explain} />}
            {question.note && <div className={styles.note}><Lightbulb size={16} /> <span>{question.note}</span></div>}
            <details className={styles.others}>
              <summary>Остальные варианты</summary>
              <ul>{question.options.map((o, i) => i !== question.answer && <li key={i}><WithYears text={o} /></li>)}</ul>
            </details>
          </div>
        )
      )}

      {showAnswer && quizSize > 0 && (
        <LinkButton wide to={routes.quiz(exam.id, question.id)} icon={<Zap size={18} />}>Проверить себя: мини-тест на {quizSize}</LinkButton>
      )}

      <nav className={styles.nav}>
        {prev ? (
          <Link to={routes.topic(exam.id, prev.id)} className={styles.navLink} onClick={resetAnswer}>
            <ChevronLeft size={18} /> Назад
          </Link>
        ) : <span />}
        <span className={styles.position}>{index + 1} / {questions.length}</span>
        {next ? (
          <Link to={routes.topic(exam.id, next.id)} className={styles.navLink} onClick={resetAnswer}>
            Дальше <ChevronRight size={18} />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}

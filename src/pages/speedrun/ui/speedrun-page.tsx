import { Check, ChevronRight, Shuffle, Zap } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { quizStatus, useProgress } from '@/entities/progress';
import { getQuestions, getQuiz, getQuizThemes } from '@/entities/question';
import { MIXED_QUIZ, routes } from '@/shared/config/routes';
import { cn, plural } from '@/shared/lib';
import { Card, LinkButton, PageHeader, ProgressBar } from '@/shared/ui';
import styles from './speedrun-page.module.css';

/** Спидран: темы от простых к сложным, у каждого вопроса короткий тест с объяснениями. */
export function SpeedrunPage() {
  const exam = useExamParam();
  const progress = useProgress();
  if (!exam) return <Navigate to={routes.home()} replace />;
  const themes = getQuizThemes(exam.id);
  if (themes.length === 0) return <Navigate to={routes.exam(exam.id)} replace />;

  const byId = new Map(getQuestions(exam.id).map((q) => [q.id, q]));
  const statusOf = (id: string) => quizStatus(getQuiz(exam.id, id).map((q) => q.id), progress);
  const ids = themes.flatMap((theme) => theme.ids);
  const passed = ids.filter((id) => statusOf(id) === 'passed').length;
  const nextId = ids.find((id) => statusOf(id) !== 'passed');

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader title="Спидран" subtitle={exam.name} backTo={routes.exam(exam.id)} icon={<Zap size={24} />} />

      <Card className={styles.top}>
        <p className={styles.lead}>Короткий тест по каждому вопросу, с объяснениями. Ответил на всё верно, значит, основу знаешь.</p>
        <ProgressBar value={(passed / ids.length) * 100} label="Пройдено" />
        <div className={styles.count}>Пройдено {passed} из {ids.length}</div>
        <div className={styles.buttons}>
          {nextId && <LinkButton wide to={routes.quiz(exam.id, nextId)} icon={<Zap size={18} />}>{passed ? 'Продолжить' : 'Начать с простого'}</LinkButton>}
          <LinkButton wide variant="soft" to={routes.quiz(exam.id, MIXED_QUIZ)} icon={<Shuffle size={18} />}>20 вперемешку</LinkButton>
        </div>
      </Card>

      {themes.map((theme, i) => (
        <section key={theme.title} className={styles.theme}>
          <h2 className={styles.themeTitle}>{i + 1}. {theme.title.replace(/^\d+\.\s*/, '')}</h2>
          {theme.ids.map((id) => {
            const size = getQuiz(exam.id, id).length;
            const status = statusOf(id);
            const question = byId.get(id);
            return (
              <Link key={id} to={routes.quiz(exam.id, id)} className={styles.item}>
                <span className={cn(styles.num, status === 'passed' && styles.passed, status === 'started' && styles.started)}>
                  {status === 'passed' ? <Check size={18} strokeWidth={3} aria-label="пройдено" /> : question?.n ?? '★'}
                </span>
                <span className={styles.text}>
                  <span className={styles.q}>{question?.q}</span>
                  <span className={styles.size}>{size} {plural(size, 'задание', 'задания', 'заданий')}{status === 'started' && ' · есть ошибки или не закончено'}</span>
                </span>
                <ChevronRight size={18} className={styles.arrow} aria-hidden />
              </Link>
            );
          })}
        </section>
      ))}
    </div>
  );
}

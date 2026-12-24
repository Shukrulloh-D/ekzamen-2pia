import { Play } from 'lucide-react';
import { Navigate, useParams } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions, getThemes, withoutRepeats, type TestItem } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { LinkButton, PageHeader } from '@/shared/ui';
import { AnswerSheet } from '@/widgets/answer-sheet';
import styles from './theme-page.module.css';

/** Одна тема: прочитал ответы с зацепками — проверил себя. */
export function ThemePage() {
  const exam = useExamParam();
  const { themeId } = useParams();
  const progress = useProgress();
  if (!exam) return <Navigate to={routes.home()} replace />;
  const theme = getThemes(exam.id).find((t) => t.id === themeId);
  if (!theme) return <Navigate to={routes.exam(exam.id)} replace />;

  const questions = withoutRepeats(getQuestions(exam.id)).filter((q): q is TestItem => q.kind === 'test' && q.theme === theme.id);
  const stats = computeStats(questions.map((q) => q.id), progress);

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader title={theme.title} subtitle={`Знаешь ${stats.learned} из ${stats.total}`} backTo={routes.exam(exam.id)} />
      <p className={styles.hint}>Прочитай ответы, потом проверь себя.</p>
      <AnswerSheet questions={questions} simple />
      <div className={styles.dock}>
        <LinkButton to={routes.study(exam.id, 'custom', `theme=${theme.id}&count=20&check=learn`)} wide icon={<Play size={18} />}>
          Проверить себя
        </LinkButton>
      </div>
    </div>
  );
}

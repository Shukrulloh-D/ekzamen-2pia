import { BookOpen, ListChecks, Play, Repeat, ScrollText, Ticket, Zap, type LucideIcon } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { formatExamDate, useExamParam, type Exam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { ResetProgressButton } from '@/features/reset-progress';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { Card, LinkButton, PageHeader, ProgressBar } from '@/shared/ui';
import { ThemeList } from '@/widgets/theme-list';
import styles from './exam-page.module.css';

interface Action {
  to: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  disabled?: boolean;
}

function actionsFor(exam: Exam, mistakes: number): Action[] {
  const id = exam.id;
  const mistakesAction: Action = {
    to: routes.study(id, 'mistakes'),
    icon: Repeat,
    title: 'Ошибки',
    hint: mistakes ? `Добей их: ${mistakes}` : 'Пока нет, красава',
    disabled: mistakes === 0,
  };
  if (exam.type === 'test') {
    return [
      { to: routes.testSetup(id), icon: ListChecks, title: 'Пробный тест', hint: 'Без подсказок, оценка в конце' },
      mistakesAction,
      { to: routes.cheats(id), icon: Zap, title: 'Шпаргалка', hint: 'Самое важное коротко' },
      { to: routes.answers(id), icon: ScrollText, title: 'Все ответы', hint: 'Листай или ищи по слову' },
    ];
  }
  return [
    { to: routes.notes(id), icon: BookOpen, title: 'Конспект', hint: 'Ответы на все вопросы' },
    { to: routes.ticket(id), icon: Ticket, title: 'Билет', hint: 'Случайный, как на экзамене' },
    mistakesAction,
  ];
}

export function ExamPage() {
  const exam = useExamParam();
  const progress = useProgress();
  if (!exam) return <Navigate to={routes.home()} replace />;

  const ids = getQuestions(exam.id).map((q) => q.id);
  const stats = computeStats(ids, progress);
  const started = stats.fresh < stats.total;

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader title={exam.name} subtitle={`${formatExamDate(exam)}, ${exam.time}, ${exam.room}`} backTo={routes.home()} />

      <Card className={styles.main}>
        <div className={styles.known}>Знаешь <b>{stats.learned}</b> из {stats.total}</div>
        <ProgressBar value={stats.mastery} label="Освоено" />
        <LinkButton to={routes.study(exam.id, 'smart')} wide icon={<Play size={18} />}>
          {started ? 'Учить дальше' : 'Начать учить'}
        </LinkButton>
        <p className={styles.hint}>
          {exam.type === 'test'
            ? 'По 20 вопросов за подход. Где ошибся, вернётся скорее.'
            : 'По 20 карточек. Вспомни ответ сам, потом открой и сверь.'}
        </p>
      </Card>

      <nav className={styles.actions} aria-label="Режимы подготовки">
        {actionsFor(exam, stats.mistakes).map((action) => (
          <Link
            key={action.title}
            to={action.to}
            className={cn(styles.action, action.disabled && styles.disabled)}
            aria-disabled={action.disabled || undefined}
            tabIndex={action.disabled ? -1 : undefined}
          >
            <action.icon size={22} className={styles.actionIcon} aria-hidden />
            <span className={styles.actionTitle}>{action.title}</span>
            <span className={styles.actionHint}>{action.hint}</span>
          </Link>
        ))}
      </nav>

      <ThemeList examId={exam.id} />
      {started && <ResetProgressButton subjectName={exam.name} questionIds={ids} />}
    </div>
  );
}

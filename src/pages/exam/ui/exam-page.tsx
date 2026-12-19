import {
  BookOpen, CalendarDays, CircleAlert, Layers, ListChecks, MapPin, Repeat, ScrollText, Sparkles, Ticket, Users,
  type LucideIcon,
} from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { daysLabel, daysUntil, ExamIcon, formatExamDate, useExamParam, type Exam } from '@/entities/exam';
import { computeStats, useProgress } from '@/entities/progress';
import { getGuide, getQuestions } from '@/entities/question';
import { ResetProgressButton } from '@/features/reset-progress';
import { routes } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { Card, EmptyState, PageHeader, ProgressBar, StatGrid } from '@/shared/ui';
import styles from './exam-page.module.css';

interface Action {
  to: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  disabled?: boolean;
}

function actionsFor(exam: Exam, mistakes: number, hasGuide: boolean): Action[] {
  const id = exam.id;
  const mistakesAction: Action = {
    to: routes.study(id, 'mistakes'), icon: Repeat, title: `Ошибки (${mistakes})`,
    hint: mistakes ? 'Повторить ошибки' : 'Ошибок нет', disabled: mistakes === 0,
  };
  if (exam.type === 'test') {
    return [
      { to: routes.study(id, 'smart'), icon: Sparkles, title: 'Учить', hint: 'По 20 вопросов' },
      { to: routes.testSetup(id), icon: ListChecks, title: 'Тест', hint: 'Сколько хочешь вопросов' },
      { to: routes.answers(id), icon: ScrollText, title: 'Все ответы', hint: 'Список с ответами' },
      mistakesAction,
    ];
  }
  return [
    { to: routes.notes(id), icon: BookOpen, title: 'Конспект', hint: hasGuide ? 'Все ответы и советы' : 'Все ответы' },
    { to: routes.study(id, 'smart'), icon: Layers, title: 'Карточки', hint: 'Вспомни и проверь' },
    { to: routes.ticket(id), icon: Ticket, title: 'Билет', hint: 'Репетиция экзамена' },
    mistakesAction,
  ];
}

export function ExamPage() {
  const exam = useExamParam();
  const progress = useProgress();
  if (!exam) return <Navigate to={routes.home()} replace />;

  const questions = getQuestions(exam.id);
  const ids = questions.map((q) => q.id);
  const stats = computeStats(ids, progress);
  const days = daysUntil(exam);

  return (
    <div className={styles.page} data-subject={exam.id}>
      <PageHeader
        title={exam.name}
        backTo={routes.home()}
        icon={<ExamIcon examId={exam.id} size={24} />}
        subtitle={exam.type === 'test' ? 'Тест' : 'Билеты'}
      />

      <Card className={styles.info}>
        <div className={styles.facts}>
          <span><CalendarDays size={16} aria-hidden /> {formatExamDate(exam)}, {exam.time} · <b>{daysLabel(days)}</b></span>
          <span><MapPin size={16} aria-hidden /> {exam.room}</span>
          <span><Users size={16} aria-hidden /> {exam.teachers}</span>
        </div>
        <ProgressBar value={stats.percent} label="Выучено" />
        <StatGrid
          items={[
            { value: stats.total, label: 'всего' },
            { value: stats.fresh, label: 'новых' },
            { value: stats.due, label: 'повторить' },
            { value: stats.learned, label: 'выучено' },
          ]}
        />
      </Card>

      {questions.length === 0 ? (
        <EmptyState emoji="🗂️" title="Вопросов пока нет">
          Как только появится список вопросов, они окажутся здесь.
        </EmptyState>
      ) : (
        <>
          {questions.length < 5 && (
            <p className={styles.warn}><CircleAlert size={16} aria-hidden /> Пока тут только пример. Настоящие вопросы добавим, как только будет список.</p>
          )}
          <nav className={styles.actions} aria-label="Режимы подготовки">
            {actionsFor(exam, stats.mistakes, Boolean(getGuide(exam.id))).map((action) => (
              <Link
                key={action.title}
                to={action.to}
                className={cn(styles.action, action.disabled && styles.disabled)}
                aria-disabled={action.disabled || undefined}
              >
                <span className={styles.actionIcon}><action.icon size={22} aria-hidden /></span>
                <span className={styles.actionTitle}>{action.title}</span>
                <span className={styles.actionHint}>{action.hint}</span>
              </Link>
            ))}
          </nav>
        </>
      )}

      <ResetProgressButton subjectName={exam.name} questionIds={ids} />
    </div>
  );
}

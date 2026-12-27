import { Zap } from 'lucide-react';
import { Navigate, useLocation, useParams } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getQuestions, getQuiz, getQuizThemes } from '@/entities/question';
import { MIXED_QUIZ, routes } from '@/shared/config/routes';
import { shuffle } from '@/shared/lib';
import { PageHeader } from '@/shared/ui';
import { StudySession } from '@/widgets/study-session';

const MIXED_SIZE = 20;

/** Мини-тест к одному вопросу билета (по порядку, от простого) или 20 случайных заданий из всех тем. */
export function QuizPage() {
  const exam = useExamParam();
  const { questionId = '' } = useParams();
  const location = useLocation();
  if (!exam) return <Navigate to={routes.home()} replace />;

  const ids = getQuizThemes(exam.id).flatMap((theme) => theme.ids);
  const mixed = questionId === MIXED_QUIZ;
  if (!mixed && !ids.includes(questionId)) return <Navigate to={routes.speedrun(exam.id)} replace />;

  const question = getQuestions(exam.id).find((q) => q.id === questionId);
  const nextId = mixed ? undefined : ids[ids.indexOf(questionId) + 1];

  return (
    <div data-subject={exam.id}>
      <PageHeader title={mixed ? 'Всё вперемешку' : 'Мини-тест'} subtitle={question?.q ?? exam.name} icon={<Zap size={24} />} />
      <StudySession
        key={location.key}
        makeQueue={() => (mixed ? shuffle(ids.flatMap((id) => getQuiz(exam.id, id))).slice(0, MIXED_SIZE) : getQuiz(exam.id, questionId))}
        check="learn"
        backTo={routes.speedrun(exam.id)}
        backLabel="Ко всем темам"
        next={nextId ? { to: routes.quiz(exam.id, nextId), label: 'Следующая тема' } : undefined}
        readTo={mixed ? undefined : routes.topic(exam.id, questionId)}
      />
    </div>
  );
}

import { ScrollText } from 'lucide-react';
import { Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getQuestions, type TestItem } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { PageHeader } from '@/shared/ui';
import { AnswerSheet } from '@/widgets/answer-sheet';

export function AnswersPage() {
  const exam = useExamParam();
  if (!exam || exam.type !== 'test') return <Navigate to={routes.home()} replace />;
  const questions = getQuestions(exam.id).filter((q): q is TestItem => q.kind === 'test');
  return (
    <div data-subject={exam.id}>
      <PageHeader
        title="Все ответы"
        subtitle={`${exam.name} · правильный вариант подсвечен`}
        backTo={routes.exam(exam.id)}
        icon={<ScrollText size={24} />}
      />
      <AnswerSheet questions={questions} />
    </div>
  );
}

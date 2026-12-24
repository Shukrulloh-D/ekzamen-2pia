import { Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getQuestions } from '@/entities/question';
import { TestFilterForm } from '@/features/test-filter';
import { routes } from '@/shared/config/routes';
import { PageHeader } from '@/shared/ui';

export function TestSetupPage() {
  const exam = useExamParam();
  if (!exam) return <Navigate to={routes.home()} replace />;
  return (
    <div data-subject={exam.id}>
      <PageHeader title="Пробный тест" subtitle={exam.name} backTo={routes.exam(exam.id)} />
      <TestFilterForm examId={exam.id} questions={getQuestions(exam.id)} />
    </div>
  );
}

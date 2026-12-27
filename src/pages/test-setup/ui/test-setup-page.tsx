import { ListChecks } from 'lucide-react';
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
      <PageHeader title="Тест" subtitle={exam.name} backTo={routes.exam(exam.id)} icon={<ListChecks size={24} />} />
      <TestFilterForm key={exam.id} examId={exam.id} questions={getQuestions(exam.id)} />
    </div>
  );
}

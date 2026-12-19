import { Ticket } from 'lucide-react';
import { Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getQuestions, type TradItem } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { PageHeader } from '@/shared/ui';
import { TicketRehearsal } from '@/widgets/ticket-rehearsal';

export function TicketPage() {
  const exam = useExamParam();
  if (!exam || exam.type !== 'trad') return <Navigate to={routes.home()} replace />;
  const questions = getQuestions(exam.id).filter((q): q is TradItem => q.kind === 'trad');
  return (
    <div data-subject={exam.id}>
      <PageHeader title="Репетиция" subtitle={exam.name} backTo={routes.exam(exam.id)} icon={<Ticket size={24} />} />
      <TicketRehearsal questions={questions} />
    </div>
  );
}

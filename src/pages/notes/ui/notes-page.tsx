import { BookOpen } from 'lucide-react';
import { Navigate } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getGuide, getQuestions, type TradItem } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { PageHeader } from '@/shared/ui';
import { NotesList } from '@/widgets/notes-list';

export function NotesPage() {
  const exam = useExamParam();
  if (!exam || exam.type !== 'trad') return <Navigate to={routes.home()} replace />;
  const questions = getQuestions(exam.id).filter((q): q is TradItem => q.kind === 'trad');
  return (
    <div data-subject={exam.id}>
      <PageHeader title="Конспект" subtitle={exam.name} backTo={routes.exam(exam.id)} icon={<BookOpen size={24} />} />
      <NotesList questions={questions} guide={getGuide(exam.id)} />
    </div>
  );
}

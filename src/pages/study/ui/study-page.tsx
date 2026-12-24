import { Navigate, useLocation, useParams, useSearchParams } from 'react-router';
import { useExamParam } from '@/entities/exam';
import { getActivity, getProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { buildQueue, configFromSearch } from '@/features/study-queue';
import { routes, type StudyMode } from '@/shared/config/routes';
import { StudySession } from '@/widgets/study-session';

const MODES: readonly StudyMode[] = ['smart', 'mistakes', 'all', 'custom'];

export function StudyPage() {
  const exam = useExamParam();
  const { mode } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (!exam) return <Navigate to={routes.home()} replace />;
  // Незнакомый или старый режим из сохранённой ссылки — обычное «Учить».
  if (!MODES.includes(mode as StudyMode)) return <Navigate to={routes.study(exam.id, 'smart')} replace />;

  const config = configFromSearch(mode as StudyMode, searchParams);

  return (
    <div data-subject={exam.id}>
      <StudySession
        key={location.key}
        makeQueue={() => buildQueue(getQuestions(exam.id), config, getProgress(), getActivity().favorites)}
        check={config.check}
        minutes={config.minutes}
        backTo={config.theme ? routes.theme(exam.id, config.theme) : routes.exam(exam.id)}
        mistakesTo={mode === 'mistakes' ? undefined : routes.study(exam.id, 'mistakes')}
      />
    </div>
  );
}

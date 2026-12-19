import { Navigate, useLocation, useParams, useSearchParams } from 'react-router';
import { ExamIcon, findExam, upcomingExams, type ExamId } from '@/entities/exam';
import { getActivity, getProgress } from '@/entities/progress';
import { getQuestions } from '@/entities/question';
import { buildQueue, configFromSearch } from '@/features/study-queue';
import { ALL_EXAMS, routes, type StudyMode } from '@/shared/config/routes';
import { PageHeader } from '@/shared/ui';
import { StudySession } from '@/widgets/study-session';

const MODES: readonly StudyMode[] = ['smart', 'mistakes', 'all', 'mixed', 'custom', 'cram'];

const TITLES: Record<StudyMode, string> = {
  smart: 'Учить',
  mistakes: 'Работа над ошибками',
  all: 'Все вопросы',
  mixed: 'Смешанная тренировка',
  custom: 'Тест',
  cram: 'Последний день',
};

export function StudyPage() {
  const { examId, mode } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const isAll = examId === ALL_EXAMS;
  const exam = findExam(examId);
  if ((!exam && !isAll) || !MODES.includes(mode as StudyMode)) return <Navigate to={routes.home()} replace />;

  const studyMode = mode as StudyMode;
  const config = configFromSearch(studyMode, searchParams);
  const examIds: ExamId[] = exam ? [exam.id] : upcomingExams().map((e) => e.id);
  const pool = examIds.flatMap((id) => getQuestions(id));
  const backTo = exam ? (studyMode === 'custom' ? routes.testSetup(exam.id) : routes.exam(exam.id)) : routes.home();

  return (
    <div data-subject={exam?.id}>
      <PageHeader
        title={TITLES[studyMode]}
        subtitle={exam ? exam.name : 'Все предметы вперемешку'}
        icon={exam ? <ExamIcon examId={exam.id} /> : undefined}
      />
      <StudySession
        key={location.key}
        makeQueue={() => buildQueue(pool, config, getProgress(), getActivity().favorites)}
        check={config.check}
        minutes={config.minutes}
        showSubject={isAll}
        backTo={backTo}
        mistakesTo={routes.study(examId ?? ALL_EXAMS, 'mistakes')}
        allTo={routes.study(examId ?? ALL_EXAMS, 'all')}
      />
    </div>
  );
}

import './styles/global.css';
import './styles/subjects.css';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router';
import { AnswersPage } from '@/pages/answers';
import { BasicsPage } from '@/pages/basics';
import { CheatsPage } from '@/pages/cheats';
import { ExamPage } from '@/pages/exam';
import { HomePage } from '@/pages/home';
import { NotesPage } from '@/pages/notes';
import { QuizPage } from '@/pages/quiz';
import { SpeedrunPage } from '@/pages/speedrun';
import { StatsPage } from '@/pages/stats';
import { StudyPage } from '@/pages/study';
import { TestSetupPage } from '@/pages/test-setup';
import { TicketPage } from '@/pages/ticket';
import { TopicPage } from '@/pages/topic';
import { AppLayout } from './layout/app-layout';
import { useServiceWorker } from './pwa/use-service-worker';

// Hash-роутинг (#/exam/philosophy): работает офлайн и не требует настроек сервера.
export function App() {
  useServiceWorker();
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="exam/:examId" element={<ExamPage />} />
          <Route path="study/:examId/:mode" element={<StudyPage />} />
          <Route path="test/:examId" element={<TestSetupPage />} />
          <Route path="answers/:examId" element={<AnswersPage />} />
          <Route path="cheats/:examId" element={<CheatsPage />} />
          <Route path="basics/:examId" element={<BasicsPage />} />
          <Route path="notes/:examId" element={<NotesPage />} />
          {/* Старый адрес конспекта из первой версии сайта. */}
          <Route path="read/:examId" element={<LegacyNotesRedirect />} />
          <Route path="speedrun/:examId" element={<SpeedrunPage />} />
          <Route path="quiz/:examId/:questionId" element={<QuizPage />} />
          <Route path="ticket/:examId" element={<TicketPage />} />
          <Route path="topic/:examId/:questionId" element={<TopicPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

function LegacyNotesRedirect() {
  const { examId = '' } = useParams();
  return <Navigate to={`/notes/${examId}`} replace />;
}

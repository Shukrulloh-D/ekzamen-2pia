import { BarChart3 } from 'lucide-react';
import { exams, ExamIcon, type ExamId } from '@/entities/exam';
import { computeStats, useActivity, useProgress } from '@/entities/progress';
import { getQuestions, getThemes, partTitle, type Question } from '@/entities/question';
import { routes } from '@/shared/config/routes';
import { Card, PageHeader, ProgressBar, StatGrid } from '@/shared/ui';
import { DailyChart } from '@/widgets/daily-chart';
import styles from './stats-page.module.css';

/** Тематические блоки: темы теста или разделы билетов. */
function blocksOf(examId: ExamId, questions: Question[]): Array<{ title: string; ids: string[] }> {
  const themes = getThemes(examId);
  if (themes.length > 0) {
    return themes.map((theme) => ({
      title: theme.title,
      ids: questions.filter((q) => q.kind === 'test' && q.theme === theme.id).map((q) => q.id),
    }));
  }
  const parts = [...new Set(questions.map((q) => (q.kind === 'trad' ? q.part ?? '' : '')))];
  return parts.map((part) => ({
    title: partTitle(part),
    ids: questions.filter((q) => q.kind === 'trad' && (q.part ?? '') === part).map((q) => q.id),
  }));
}

export function StatsPage() {
  const progress = useProgress();
  const { tests } = useActivity();

  return (
    <div className={styles.page}>
      <PageHeader title="Статистика" backTo={routes.home()} icon={<BarChart3 size={22} />} />

      <Card className={styles.section}>
        <h2 className={styles.title}>Активность</h2>
        <DailyChart />
      </Card>

      {exams.map((exam) => {
        const questions = getQuestions(exam.id);
        if (questions.length < 5) return null;
        const stats = computeStats(questions.map((q) => q.id), progress);
        const examTests = tests.filter((t) => t.examId === exam.id);
        const testAvg = examTests.length
          ? Math.round(examTests.slice(-10).reduce((sum, t) => sum + t.correct / t.total, 0) / Math.min(10, examTests.length) * 100)
          : null;
        return (
          <Card key={exam.id} className={styles.section} data-subject={exam.id}>
            <h2 className={styles.title}>
              <span className={styles.icon}><ExamIcon examId={exam.id as ExamId} size={18} /></span>
              {exam.name}
              <b className={styles.mastery}>{stats.mastery}%</b>
            </h2>
            <StatGrid
              items={[
                { value: stats.learned, label: 'выучено' },
                { value: stats.due, label: 'повторить' },
                { value: stats.fresh, label: 'не начато' },
                { value: stats.mistakes, label: 'ошибок' },
              ]}
            />
            {testAvg !== null && (
              <p className={styles.tests}>Тестов пройдено: <b>{examTests.length}</b> · средний результат последних: <b>{testAvg}%</b></p>
            )}
            <div className={styles.blocks}>
              {blocksOf(exam.id, questions).map((block) => {
                const s = computeStats(block.ids, progress);
                return (
                  <div key={block.title} className={styles.block}>
                    <div className={styles.blockRow}><span>{block.title}</span><span>{s.mastery}%</span></div>
                    <ProgressBar value={s.mastery} label={`${block.title}: освоено`} />
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
      <p className={styles.hint}>Вопрос выучен, когда ты верно ответил на него в двух разных подходах.</p>
    </div>
  );
}

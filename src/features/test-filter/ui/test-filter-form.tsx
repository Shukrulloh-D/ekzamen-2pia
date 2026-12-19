import { Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import type { ExamId } from '@/entities/exam';
import { useProgress } from '@/entities/progress';
import type { Question } from '@/entities/question';
import { buildQueue, configToSearch, defaultCustomConfig, type CheckMode, type QuestionPool, type StudyConfig } from '@/features/study-queue';
import { routes } from '@/shared/config/routes';
import { plural } from '@/shared/lib';
import { Button, Card, Segmented, type SegmentedOption } from '@/shared/ui';
import styles from './test-filter-form.module.css';

const COUNT_OPTIONS: SegmentedOption<number>[] = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
  { value: 0, label: 'Все' },
];

const POOL_OPTIONS: SegmentedOption<QuestionPool>[] = [
  { value: 'all', label: 'Случайные' },
  { value: 'unlearned', label: 'Не выученные' },
  { value: 'mistakes', label: 'Только ошибки' },
];

const CHECK_OPTIONS: SegmentedOption<CheckMode>[] = [
  { value: 'learn', label: 'Сразу показывать ответ' },
  { value: 'exam', label: 'Как на экзамене' },
];

interface TestFilterFormProps {
  examId: ExamId;
  questions: Question[];
}

/** Настройка теста: сколько вопросов, из какого диапазона и как проверять. */
export function TestFilterForm({ examId, questions }: TestFilterFormProps) {
  const navigate = useNavigate();
  const progress = useProgress();
  const maxNumber = useMemo(() => Math.max(...questions.map((q) => q.n ?? 0), questions.length), [questions]);
  const [config, setConfig] = useState<StudyConfig>(() => defaultCustomConfig(maxNumber));
  const update = (patch: Partial<StudyConfig>) => setConfig((current) => ({ ...current, ...patch }));

  const available = useMemo(
    () => buildQueue(questions, { ...config, count: 0, order: 'sequential' }, progress).length,
    [questions, config, progress],
  );
  const willGet = config.count > 0 ? Math.min(config.count, available) : available;

  return (
    <div className={styles.form}>
      <Card className={styles.section}>
        <h2 className={styles.title}>Сколько вопросов</h2>
        <Segmented label="Сколько вопросов" options={COUNT_OPTIONS} value={config.count} onChange={(count) => update({ count })} />
      </Card>

      <Card className={styles.section}>
        <h2 className={styles.title}>Какие вопросы</h2>
        <Segmented label="Какие вопросы" options={POOL_OPTIONS} value={config.pool} onChange={(pool) => update({ pool })} />
      </Card>

      <Card className={styles.section}>
        <h2 className={styles.title}>Номера вопросов</h2>
        <div className={styles.range}>
          <span>с</span>
          <input
            className={styles.number}
            type="number"
            inputMode="numeric"
            min={1}
            max={maxNumber}
            value={config.from}
            onChange={(e) => update({ from: Number(e.target.value) || 1 })}
          />
          <span>по</span>
          <input
            className={styles.number}
            type="number"
            inputMode="numeric"
            min={1}
            max={maxNumber}
            value={config.to}
            onChange={(e) => update({ to: Number(e.target.value) || maxNumber })}
          />
        </div>
      </Card>

      <Card className={styles.section}>
        <h2 className={styles.title}>Проверка</h2>
        <Segmented label="Проверка" options={CHECK_OPTIONS} value={config.check} onChange={(check) => update({ check })} />
      </Card>

      <Button wide icon={<Play size={18} />} disabled={willGet === 0} onClick={() => navigate(routes.study(examId, 'custom', configToSearch(config)))}>
        {willGet > 0 ? `Начать: ${willGet} ${plural(willGet, 'вопрос', 'вопроса', 'вопросов')}` : 'Нет вопросов в этом диапазоне'}
      </Button>
    </div>
  );
}

import { Dices, GraduationCap, ListOrdered, Play, Sparkles, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import type { ExamId } from '@/entities/exam';
import { useProgress } from '@/entities/progress';
import type { Question } from '@/entities/question';
import {
  buildQueue,
  configToSearch,
  defaultCustomConfig,
  type CheckMode,
  type QuestionOrder,
  type QuestionPool,
  type StudyConfig,
} from '@/features/study-queue';
import { routes } from '@/shared/config/routes';
import { plural } from '@/shared/lib';
import { Button, Card, Segmented, type SegmentedOption } from '@/shared/ui';
import styles from './test-filter-form.module.css';

const COUNT_PRESETS = [10, 20, 50, 100];

const POOL_OPTIONS: SegmentedOption<QuestionPool>[] = [
  { value: 'all', label: 'Все' },
  { value: 'new', label: 'Новые' },
  { value: 'unlearned', label: 'Не выученные' },
  { value: 'mistakes', label: 'Мои ошибки' },
];

const ORDER_OPTIONS: SegmentedOption<QuestionOrder>[] = [
  { value: 'random', label: <><Dices size={16} /> Вразброс</> },
  { value: 'sequential', label: <><ListOrdered size={16} /> По порядку</> },
];

const CHECK_OPTIONS: SegmentedOption<CheckMode>[] = [
  { value: 'learn', label: <><Sparkles size={16} /> Учусь</>, hint: 'Правильный ответ и пояснение сразу' },
  { value: 'exam', label: <><GraduationCap size={16} /> Как на экзамене</>, hint: 'Без подсказок, итог в конце' },
];

interface TestFilterFormProps {
  examId: ExamId;
  questions: Question[];
}

/** Конструктор теста: сколько вопросов, из какого диапазона, какие и как проверять. */
export function TestFilterForm({ examId, questions }: TestFilterFormProps) {
  const navigate = useNavigate();
  const progress = useProgress();
  const maxNumber = useMemo(() => Math.max(...questions.map((q) => q.n ?? 0), questions.length), [questions]);
  const [config, setConfig] = useState<StudyConfig>(() => defaultCustomConfig(maxNumber));
  const update = (patch: Partial<StudyConfig>) => setConfig((current) => ({ ...current, ...patch }));

  // Сколько вопросов подходит под фильтр (без учёта количества).
  const available = useMemo(
    () => buildQueue(questions, { ...config, count: 0, order: 'sequential' }, progress).length,
    [questions, config, progress],
  );
  const willGet = config.count > 0 ? Math.min(config.count, available) : available;
  const minutes = Math.max(1, Math.round(willGet * 0.4));

  const start = () => navigate(routes.study(examId, 'custom', configToSearch(config)));

  return (
    <div className={styles.form}>
      <Card>
        <h2 className={styles.title}>Сколько вопросов?</h2>
        <div className={styles.counts}>
          {COUNT_PRESETS.map((n) => (
            <button
              key={n}
              type="button"
              className={styles.count}
              aria-pressed={config.count === n}
              onClick={() => update({ count: n })}
            >
              {n}
            </button>
          ))}
          <button type="button" className={styles.count} aria-pressed={config.count === 0} onClick={() => update({ count: 0 })}>
            Все
          </button>
        </div>
        <label className={styles.inline}>
          <span>Своё число</span>
          <input
            className={styles.number}
            type="number"
            inputMode="numeric"
            min={1}
            max={questions.length}
            value={config.count || ''}
            placeholder="все"
            onChange={(e) => update({ count: Math.max(0, Number(e.target.value) || 0) })}
          />
        </label>
      </Card>

      <Card>
        <h2 className={styles.title}>Какие вопросы</h2>
        <Segmented label="Какие вопросы" options={POOL_OPTIONS} value={config.pool} onChange={(pool) => update({ pool })} />
        <div className={styles.range}>
          <span>Номера с</span>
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
        <div className={styles.quickRanges}>
          {splitRanges(maxNumber).map(([from, to]) => (
            <button key={from} type="button" className={styles.chip} onClick={() => update({ from, to })}>
              {from}–{to}
            </button>
          ))}
          <button type="button" className={styles.chip} onClick={() => update({ from: 1, to: maxNumber })}>
            все {maxNumber}
          </button>
        </div>
      </Card>

      <Card>
        <h2 className={styles.title}>Порядок и проверка</h2>
        <div className={styles.stack}>
          <Segmented label="Порядок" options={ORDER_OPTIONS} value={config.order} onChange={(order) => update({ order })} />
          <Segmented label="Проверка" options={CHECK_OPTIONS} value={config.check} onChange={(check) => update({ check })} />
        </div>
      </Card>

      <div className={styles.summary}>
        {willGet > 0 ? (
          <>
            <Zap size={18} aria-hidden />
            <span>
              Будет <b>{willGet}</b> {plural(willGet, 'вопрос', 'вопроса', 'вопросов')} · примерно {minutes} мин
            </span>
          </>
        ) : (
          <span>Под такой фильтр вопросов нет — поменяй настройки 🙂</span>
        )}
      </div>
      <Button wide icon={<Play size={18} />} disabled={willGet === 0} onClick={start}>
        Поехали
      </Button>
    </div>
  );
}

/** Быстрые диапазоны по 50 вопросов: 1–50, 51–100… */
function splitRanges(max: number, step = 50): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  for (let from = 1; from <= max && max > step; from += step) ranges.push([from, Math.min(max, from + step - 1)]);
  return ranges;
}

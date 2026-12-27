import { Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import type { ExamId } from '@/entities/exam';
import { useActivity, useProgress } from '@/entities/progress';
import type { Question } from '@/entities/question';
import { buildQueue, configToSearch, matchesPool, type CheckMode, type QuestionPool } from '@/features/study-queue';
import { routes } from '@/shared/config/routes';
import { plural } from '@/shared/lib';
import { Button, Card, Checkbox, Segmented, type SegmentedOption } from '@/shared/ui';
import { loadForm, rangeBlocks, rangeOf, saveForm, toConfig, type Scope, type TestForm } from '../model/form-state';
import styles from './test-filter-form.module.css';

const SCOPE_OPTIONS: SegmentedOption<Scope>[] = [
  { value: 'all', label: 'Все' },
  { value: 'random', label: 'Случайные' },
  { value: 'range', label: 'Диапазон' },
];

const COUNTS = [10, 20, 30, 50, 100];

const POOLS: Array<{ value: QuestionPool; label: string }> = [
  { value: 'all', label: 'Любые' },
  { value: 'new', label: 'Неотвеченные' },
  { value: 'mistakes', label: 'Ошибки' },
  { value: 'unlearned', label: 'Не выученные' },
  { value: 'favorites', label: 'Избранные' },
];

const CHECK_OPTIONS: SegmentedOption<CheckMode>[] = [
  { value: 'learn', label: 'Ответ сразу' },
  { value: 'exam', label: 'В конце, как на экзамене' },
];

const MINUTE_OPTIONS: SegmentedOption<number>[] = [
  { value: 0, label: 'Без лимита' },
  { value: 10, label: '10 мин' },
  { value: 20, label: '20 мин' },
  { value: 40, label: '40 мин' },
  { value: 60, label: '60 мин' },
];

interface TestFilterFormProps {
  examId: ExamId;
  questions: Question[];
}

/** Настройка теста: какие вопросы, в каком порядке и как проверять. Помнит прошлый выбор. */
export function TestFilterForm({ examId, questions }: TestFilterFormProps) {
  const navigate = useNavigate();
  const progress = useProgress();
  const { favorites } = useActivity();
  const maxNumber = useMemo(() => Math.max(0, ...questions.map((q) => q.n ?? 0)) || questions.length, [questions]);

  const [form, setForm] = useState<TestForm>(() => {
    const saved = loadForm(examId, maxNumber);
    // Прошлый фильтр мог опустеть, например все ошибки уже исправлены.
    const alive = questions.some((q) => matchesPool(q.id, saved.pool, progress, favorites));
    return alive ? saved : { ...saved, pool: 'all' };
  });
  const update = (patch: Partial<TestForm>) => setForm((current) => ({ ...current, ...patch }));

  const config = toConfig(form, maxNumber);
  const inRange = buildQueue(questions, { ...config, count: 0, pool: 'all', order: 'sequential' }, progress, favorites);
  const poolSize = (pool: QuestionPool) => inRange.filter((q) => matchesPool(q.id, pool, progress, favorites)).length;
  const available = poolSize(form.pool);
  const willGet = config.count > 0 ? Math.min(config.count, available) : available;

  const countOptions = COUNTS.filter((n) => n < inRange.length).map((n) => ({ value: n, label: String(n) }));
  const [from, to] = rangeOf(form, maxNumber);
  const blocks = rangeBlocks(maxNumber);

  const start = () => {
    saveForm(examId, form);
    navigate(routes.study(examId, 'custom', configToSearch(config)));
  };

  return (
    <div className={styles.form}>
      <Card className={styles.section}>
        <h2 className={styles.title}>Вопросы</h2>
        <Segmented label="Вопросы" options={SCOPE_OPTIONS} value={form.scope} onChange={(scope) => update({ scope })} />

        {form.scope === 'random' && (
          <div className={styles.sub}>
            <span className={styles.hint}>Сколько</span>
            <Segmented label="Сколько случайных" options={countOptions} value={form.count} onChange={(count) => update({ count })} />
          </div>
        )}

        {form.scope === 'range' && (
          <>
            <div className={styles.range}>
              <NumberField label="С номера" value={form.from} placeholder="1" onChange={(value) => update({ from: value })} />
              <NumberField label="По номер" value={form.to} placeholder={String(maxNumber)} onChange={(value) => update({ to: value })} />
            </div>
            <Segmented
              label="Готовые диапазоны"
              options={blocks.map(([a, b]) => ({ value: `${a}-${b}`, label: a === b ? String(a) : `${a}–${b}` }))}
              value={`${from}-${to}`}
              onChange={(value) => {
                const [a, b] = value.split('-');
                update({ from: a, to: b });
              }}
            />
            {countOptions.length > 0 && (
              <div className={styles.sub}>
                <span className={styles.hint}>Сколько взять из них</span>
                <Segmented
                  label="Сколько взять из диапазона"
                  options={[{ value: 0, label: 'Все' }, ...countOptions]}
                  value={form.rangeCount < inRange.length ? form.rangeCount : 0}
                  onChange={(rangeCount) => update({ rangeCount })}
                />
              </div>
            )}
          </>
        )}
      </Card>

      <Card className={styles.section}>
        <h2 className={styles.title}>Фильтр</h2>
        <Segmented
          label="Какие вопросы"
          options={POOLS.map(({ value, label }) => ({
            value,
            label: <>{label} <span className={styles.count}>{poolSize(value)}</span></>,
          }))}
          value={form.pool}
          onChange={(pool) => update({ pool })}
        />
        <div>
          <Checkbox checked={form.shuffleQuestions} onChange={(shuffleQuestions) => update({ shuffleQuestions })}>
            Перемешать вопросы
          </Checkbox>
          <Checkbox checked={form.shuffleOptions} onChange={(shuffleOptions) => update({ shuffleOptions })}>
            Перемешать ответы
          </Checkbox>
        </div>
      </Card>

      <Card className={styles.section}>
        <h2 className={styles.title}>Когда показать ответ</h2>
        <Segmented label="Когда показать ответ" options={CHECK_OPTIONS} value={form.check} onChange={(check) => update({ check })} />
        {form.check === 'exam' && (
          <div className={styles.sub}>
            <span className={styles.hint}>Лимит времени</span>
            <Segmented label="Лимит времени" options={MINUTE_OPTIONS} value={form.minutes} onChange={(minutes) => update({ minutes })} />
          </div>
        )}
      </Card>

      <div className={styles.start}>
        <Button wide icon={<Play size={18} />} disabled={willGet === 0} onClick={start}>
          {willGet > 0 ? `Начать: ${willGet} ${plural(willGet, 'вопрос', 'вопроса', 'вопросов')}` : 'Таких вопросов тут нет'}
        </Button>
      </div>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

function NumberField({ label, value, placeholder, onChange }: NumberFieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.hint}>{label}</span>
      <input
        className={styles.number}
        inputMode="numeric"
        value={value}
        placeholder={placeholder}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
      />
    </label>
  );
}

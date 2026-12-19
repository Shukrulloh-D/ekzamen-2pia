import type { ActivityState } from '../model/activity';
import type { ProgressRecord } from '../model/types';

/** Формат файла переноса прогресса на другое устройство. */
interface ProgressFile {
  app: 'ekzamen-2pia';
  version: 1;
  exportedAt: string;
  records: Record<string, ProgressRecord>;
  /** Статистика по дням, тесты, избранное (есть в файлах с этапа 2). */
  activity?: ActivityState;
}

export function serializeProgress(records: Record<string, ProgressRecord>, activity: ActivityState): string {
  const file: ProgressFile = { app: 'ekzamen-2pia', version: 1, exportedAt: new Date().toISOString(), records, activity };
  return JSON.stringify(file, null, 1);
}

const isRecord = (value: unknown): value is ProgressRecord => {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return ['box', 'due', 'seen', 'wrong'].every((key) => typeof r[key] === 'number') && typeof r.lastWrong === 'boolean';
};

/** Разбирает файл прогресса. Бросает ошибку с понятным текстом, если файл не тот. */
export function parseProgress(text: string): { records: Record<string, ProgressRecord>; activity?: ActivityState } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Это не JSON-файл прогресса.');
  }
  const file = data as Partial<ProgressFile>;
  if (file?.app !== 'ekzamen-2pia' || typeof file.records !== 'object' || file.records === null) {
    throw new Error('Файл не похож на прогресс из этого приложения.');
  }
  const records: Record<string, ProgressRecord> = {};
  for (const [id, record] of Object.entries(file.records)) {
    if (isRecord(record)) records[id] = record;
  }
  const activity = file.activity && typeof file.activity === 'object' ? file.activity : undefined;
  return { records, activity };
}

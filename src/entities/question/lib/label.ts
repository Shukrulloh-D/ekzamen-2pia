import type { Question } from '../model/types';

const PART_TITLES: Record<string, string> = {
  VB: 'Visual Basic',
  'C++': 'C++',
  'Задача': 'Практика: напиши программу',
};

/** «№ 12 · C++». */
export function questionLabel(q: Question): string {
  const part = q.kind === 'trad' ? q.part : undefined;
  return [q.n ? `№ ${q.n}` : '', part ?? ''].filter(Boolean).join(' · ');
}

export function partTitle(part: string): string {
  return PART_TITLES[part] ?? part;
}

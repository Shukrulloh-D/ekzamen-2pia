import type { Question } from '../model/types';

const PART_TITLES: Record<string, string> = {
  VB: 'Visual Basic',
  'C++': 'C++',
  'Задача': 'Практика: напиши программу',
  'Введение': '1. Введение в базы данных',
  Access: '2. Базы данных в MS Access',
  'Модели': '3. Модели данных',
  'Проектирование': '4. Основы проектирования БД',
  'Реляционная модель': '5. Реляционная модель и метод «сущность-связь»',
  'Зависимости': '6. Функциональные зависимости',
  'Нормализация': '7. Нормализация',
  'Алгебра': '8. Реляционная алгебра',
};

/** «№ 12 · C++». */
export function questionLabel(q: Question): string {
  const part = q.kind === 'trad' ? q.part : undefined;
  return [q.n ? `№ ${q.n}` : '', part ?? ''].filter(Boolean).join(' · ');
}

export function partTitle(part: string): string {
  return PART_TITLES[part] ?? part;
}

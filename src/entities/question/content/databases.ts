import type { TradQuestion } from '../model/types';

// Базы данных — традиционный экзамен, карточки. Формат как в programming-vb.ts.
export const databasesQuestions: TradQuestion[] = [
  { id: "db-demo-1", q: "ПРИМЕР. Что такое первичный ключ?",
    a: "Поле (или набор полей), однозначно определяющее строку таблицы; уникально и не NULL. (Пример-заглушка.)" },
];

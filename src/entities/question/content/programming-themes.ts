import type { QuizTheme } from '../model/types';

/** Порядок спидрана: от простого и частого к сложному. Похожие вопросы по VB и C++ стоят рядом. */
export const programmingThemes: QuizTheme[] = [
  { title: 'Что это за языки', ids: ['pr-27', 'pr-01', 'pr-02'] },
  { title: 'От кода до запуска', ids: ['pr-28', 'pr-09', 'pr-29'] },
  { title: 'Переменные и типы', ids: ['pr-31', 'pr-11', 'pr-12', 'pr-32'] },
  { title: 'Операции и выражения', ids: ['pr-34', 'pr-30', 'pr-10'] },
  { title: 'Присваивание и вывод', ids: ['pr-35', 'pr-14', 'pr-13', 'pr-16'] },
  { title: 'Условия: if', ids: ['pr-37', 'pr-19', 'pr-18'] },
  { title: 'Выбор: switch и Select Case', ids: ['pr-38', 'pr-20'] },
  { title: 'Циклы', ids: ['pr-39', 'pr-40', 'pr-41', 'pr-21', 'pr-22', 'pr-23'] },
  { title: 'Все операторы вместе', ids: ['pr-33', 'pr-36', 'pr-15', 'pr-17'] },
  { title: 'Массивы', ids: ['pr-43', 'pr-42', 'pr-24', 'pr-44', 'pr-25'] },
  { title: 'Окно программы в VB', ids: ['pr-03', 'pr-04', 'pr-05', 'pr-06', 'pr-08', 'pr-07'] },
  { title: 'Графики в VB', ids: ['pr-26'] },
  { title: 'Строки и указатели', ids: ['pr-45', 'pr-46'] },
  { title: 'Файлы', ids: ['pr-47', 'pr-48'] },
  { title: 'Классы и ООП', ids: ['pr-49', 'pr-50', 'pr-51', 'pr-52'] },
];

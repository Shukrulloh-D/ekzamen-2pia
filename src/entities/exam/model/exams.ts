import type { Exam } from './types';

// Расписание зимней сессии 2026–2027, группа 2 ПИА.
// Консультации — в 10:00 накануне каждого экзамена.
// type: "test" — экзамен в тестовой форме (варианты ответов),
//       "trad" — традиционный (билеты, ответ на листке + устно).
export const exams: Exam[] = [
  {
    id: 'philosophy', name: 'Философия', date: '2026-12-26', time: '12:30', room: 'ЦИТ', type: 'test',
    teachers: 'Шонсматуллоева З.Ш., Негматуллоева С.Р.',
    tagline: 'Буддизм, Сократ, Кант и ещё 247 вопросов',
  },
  {
    id: 'programming', name: 'Программирование', date: '2026-12-30', time: '08:00', room: 'ауд. 218', type: 'trad',
    teachers: 'Хасанов Ю.Х., Нышанбаева О.В.',
    tagline: 'Visual Basic и C++: 52 билета и задачи',
  },
  {
    id: 'web', name: 'WEB-программирование', date: '2027-01-05', time: '12:30', room: 'ЦИТ', type: 'test',
    teachers: 'Кабилов М.М., Сафарова Ф.Г.',
    tagline: 'HTML, CSS, JavaScript',
  },
  {
    id: 'databases', name: 'Базы данных', date: '2027-01-09', time: '08:00', room: 'ауд. 218', type: 'trad',
    teachers: 'Халимов И., Сафарова Ф.Г.',
    tagline: 'Таблицы, ключи, SQL',
  },
];

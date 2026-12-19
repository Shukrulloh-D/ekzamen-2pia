import type { TestQuestion } from '../model/types';

// WEB-программирование — тест. Формат как в philosophy.ts.
export const webQuestions: TestQuestion[] = [
  { id: "web-demo-1", q: "ПРИМЕР. Какой тег задаёт гиперссылку в HTML?",
    options: ["<link>", "<a>", "<href>", "<url>"], answer: 1,
    explain: "<a href=\"...\"> — ссылка; <link> подключает ресурсы в <head>. (Пример-заглушка.)" },
];

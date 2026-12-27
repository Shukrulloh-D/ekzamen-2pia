// Картинки к разделу «С нуля» по WEB. Подключаются в diagrams.ts, стили (.box, .hl, .acc-box …) в global.css.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const svg = (w: number, h: number, label: string, body: string) =>
  `<svg class="dg" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${body}</svg>`;
const text = (x: number, y: number, t: string, cls = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${esc(t)}</text>`;
const rect = (x: number, y: number, w: number, h: number, cls = 'box', r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;
/** Прямоугольник с подписью по центру. */
const box = (x: number, y: number, w: number, h: number, t: string, cls = 'box', textCls = '') =>
  rect(x, y, w, h, cls) + text(x + w / 2, y + h / 2 + 4, t, textCls);
const line = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln"/>`;

export const webDiagrams: Record<string, string> = {
  'web-tag': svg(360, 96, 'Из чего состоит элемент: открывающий тег, содержимое, закрывающий тег',
    box(10, 14, 170, 32, '<a href="page.html">', 'box hl', 'mono') + box(186, 14, 100, 32, 'Страница 1', 'box') + box(292, 14, 58, 32, '</a>', 'box hl', 'mono') +
    text(95, 64, 'открывающий тег') + text(95, 80, 'href это атрибут', 'small') + text(236, 64, 'содержимое') + text(321, 64, 'закрывающий') + text(321, 80, 'со слешем /', 'small')),

  'web-page': svg(360, 176, 'Страница: html, внутри head и body',
    rect(10, 6, 340, 164) + text(24, 26, '<html> вся страница', '', 'start') +
    rect(24, 38, 150, 118, 'box hl') + text(99, 58, '<head>') + text(99, 74, 'на странице не видно', 'small') +
    text(99, 98, 'название вкладки') + text(99, 116, 'кодировка') + text(99, 134, 'подключение CSS') +
    rect(186, 38, 150, 118, 'box hl') + text(261, 58, '<body>') + text(261, 74, 'это видит человек', 'small') +
    text(261, 98, 'заголовки, текст') + text(261, 116, 'картинки, ссылки') + text(261, 134, 'таблицы, формы')),

  'web-path': svg(360, 158, 'Путь из папки pages в папку images',
    box(120, 8, 120, 28, 'корень сайта') + line(180, 36, 90, 62) + line(180, 36, 270, 62) +
    box(40, 62, 100, 28, 'pages', 'box hl') + box(220, 62, 100, 28, 'images', 'box hl') +
    line(90, 90, 90, 108) + line(270, 90, 270, 108) + box(40, 108, 100, 26, 'page.html') + box(220, 108, 100, 26, 'foto.jpg') +
    text(104, 46, '1. наверх: ..', 'small') + text(262, 46, '2. в images', 'small') + text(180, 152, '../images/foto.jpg', 'mono')),

  'web-layout': svg(360, 214, 'Смысловые теги на странице: header, nav, main, article, section, aside, footer',
    box(10, 6, 340, 28, '<header> шапка', 'box hl') + box(10, 40, 340, 26, '<nav> меню') +
    rect(10, 72, 236, 100, 'box hl') + text(128, 90, '<main> главное') +
    box(20, 98, 216, 30, '<article> статья') + box(20, 134, 216, 30, '<section> раздел') +
    rect(254, 72, 96, 100) + text(302, 118, '<aside>') + text(302, 134, 'сбоку', 'small') +
    box(10, 178, 340, 28, '<footer> подвал', 'box hl')),

  'web-table': svg(360, 132, 'Таблица: tr это строка, th ячейка-заголовок, td обычная ячейка',
    box(60, 24, 130, 30, '<th> Имя', 'box hl') + box(190, 24, 130, 30, '<th> Оценка', 'box hl') +
    box(60, 54, 130, 30, '<td> Али') + box(190, 54, 130, 30, '<td> 5') +
    box(60, 84, 130, 30, '<td> Зарина') + box(190, 84, 130, 30, '<td> 4') +
    text(190, 16, '<table> вся таблица') + [43, 73, 103].map((y) => text(30, y, '<tr>')).join('') + text(190, 128, '<tr> это одна строка', 'small')),

  'web-rule': svg(360, 104, 'Правило CSS: селектор, свойство, значение',
    box(10, 14, 60, 32, 'p', 'box hl', 'mono') + text(82, 35, '{', 'mono') + box(94, 14, 110, 32, 'color', 'box', 'mono') + text(213, 35, ':', 'mono') +
    box(222, 14, 96, 32, 'red', 'box', 'mono') + text(326, 35, ';', 'mono') + text(342, 35, '}', 'mono') +
    text(40, 66, 'селектор') + text(40, 82, 'кого', 'small') + text(149, 66, 'свойство') + text(149, 82, 'что меняем', 'small') + text(270, 66, 'значение') + text(270, 82, 'на что', 'small')),

  'web-box': svg(360, 200, 'Блок: содержимое, вокруг padding, потом рамка border, снаружи margin',
    `<rect x="10" y="8" width="340" height="184" rx="6" class="ln" fill="none" stroke-dasharray="5 4"/>` + text(180, 28, 'margin: снаружи, до соседей') +
    `<rect x="50" y="40" width="260" height="120" rx="4" class="box hl" style="stroke-width:4"/>` + text(180, 62, 'padding: внутри, до рамки') +
    box(100, 78, 160, 44, 'содержимое (текст)') + text(180, 146, 'padding') + text(180, 180, 'жирная линия это рамка, border', 'small')),

  'web-float': svg(360, 150, 'block, inline и float',
    text(62, 14, 'block') + [0, 1, 2].map((i) => box(12, 24 + i * 28, 100, 22, `блок ${i + 1}`)).join('') + text(62, 124, 'каждый с новой', 'small') + text(62, 138, 'строки', 'small') +
    text(180, 14, 'inline') + [0, 1, 2].map((i) => box(130 + i * 34, 24, 30, 22, `${i + 1}`)).join('') + text(180, 124, 'все в одну', 'small') + text(180, 138, 'строку', 'small') +
    text(298, 14, 'float: left') + box(248, 24, 44, 44, 'фото', 'box hl') +
    [30, 42, 54, 66].map((y) => line(300, y, 348, y)).join('') + [80, 92].map((y) => line(248, y, 348, y)).join('') + text(298, 124, 'текст обтекает', 'small') + text(298, 138, 'картинку', 'small')),
};

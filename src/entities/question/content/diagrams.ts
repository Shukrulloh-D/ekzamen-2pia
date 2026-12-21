// Схемы-картинки к вопросам (inline SVG, подстраиваются под светлую/тёмную тему через CSS-переменные).
// Ключ указывается в поле img вопроса.
const AR = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="acc"/></marker></defs>`;
const e = (s: string | number) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const svg = (w: number, h: number, body: string) => `<svg class="dg" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${AR}${body}</svg>`;
const box = (x: number, y: number, w: number, h: number, t: string, cls = "box", r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>` +
  (t ? String(t).split("|").map((s, i, a) => `<text x="${x + w / 2}" y="${y + h / 2 + 4 + (i - (a.length - 1) / 2) * 15}" text-anchor="middle">${e(s)}</text>`).join("") : "");
const dia = (cx: number, cy: number, w: number, h: number, t: string) =>
  `<polygon points="${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}" class="box hl"/><text x="${cx}" y="${cy + 4}" text-anchor="middle">${e(t)}</text>`;
const arr = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln" marker-end="url(#ar)"/>`;
const poly = (pts: string) => `<polyline points="${pts}" class="ln" fill="none" marker-end="url(#ar)"/>`;
const txt = (x: number, y: number, t: string, cls = "", anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${e(t)}</text>`;

export const diagrams: Record<string, string> = {
  "vb-ide": svg(360, 230,
    box(4, 4, 352, 18, "Главное меню: File  Edit  View  Project  Run …", "hl", 3) +
    box(4, 26, 352, 18, "Панель инструментов: ▶ Start (F5)  ⏸  ■", "hl", 3) +
    box(4, 48, 62, 178, "Toolbox|(панель|элементов)|A  ab|▭  ☑|◉  ▤") +
    box(72, 48, 190, 120, "") + box(80, 56, 174, 18, "Form1", "acc-box", 3) +
    txt(167, 100, "Конструктор формы") + box(95, 125, 60, 22, "Command1", "hl", 4) +
    box(72, 174, 190, 52, "Окно кода (F7)|Private Sub …") +
    box(268, 48, 88, 56, "Окно|проекта") +
    box(268, 108, 88, 72, "Окно|свойств (F4)|Name, Caption") +
    box(268, 184, 88, 42, "Form Layout")),

  "vb-form": svg(360, 170,
    box(20, 6, 320, 158, "") + box(20, 6, 320, 22, "Сложение — Form1", "acc-box", 6) +
    txt(40, 56, "Label: «a =»", "", "start") + box(150, 42, 120, 22, "TextBox  txtA", "hl", 3) +
    txt(40, 88, "Label: «b =»", "", "start") + box(150, 74, 120, 22, "TextBox  txtB", "hl", 3) +
    box(40, 108, 110, 28, "CommandButton|cmdSum", "box", 6) +
    txt(170, 126, "Label lblResult: «Сумма = 8»", "", "start") +
    txt(180, 156, "Click по кнопке → код cmdSum_Click читает txtA, txtB", "small")),

  "vb-steps": svg(384, 120,
    ["Задача", "Форма,|элементы", "Свой-|ства", "Код|событий", "Запуск|F5", "Make|.exe"].map((t, i) =>
      box(4 + i * 64, 30, 56, 44, t, i === 5 ? "hl" : "box") + (i < 5 ? arr(60 + i * 64, 52, 68 + i * 64, 52) : "")).join("") +
    txt(192, 18, "Этапы создания программы в VB") +
    txt(192, 100, "Режимы среды: Design → Run → Break (отладка, F8)", "small")),

  "vb-types": svg(360, 150,
    txt(180, 14, "Сколько байт занимает тип (VB 6.0)") +
    ([["Byte", 1], ["Boolean", 2], ["Integer", 2], ["Long", 4], ["Single", 4], ["Double", 8], ["Currency", 8], ["Date", 8]] as Array<[string, number]>).map(([n, b], i) =>
      txt(70, 34 + i * 15, n, "", "end") + `<rect x="78" y="${24 + i * 15}" width="${b * 30}" height="11" rx="2" class="bar-fill"/>` + txt(84 + b * 30, 34 + i * 15, b + " Б", "small", "start")).join("") +
    txt(340, 60, "Variant —", "small", "end") + txt(340, 75, "любой тип,", "small", "end") + txt(340, 90, "16+ байт", "small", "end")),

  "flow-three": svg(360, 190,
    txt(55, 14, "Следование") + box(15, 24, 80, 26, "действие 1") + arr(55, 50, 55, 64) + box(15, 64, 80, 26, "действие 2") + arr(55, 90, 55, 104) + box(15, 104, 80, 26, "действие 3") +
    txt(170, 14, "Ветвление") + dia(170, 45, 86, 40, "условие?") + poly("127,45 117,45 117,80") + poly("213,45 223,45 223,80") +
    txt(122, 38, "да", "small", "end") + txt(218, 38, "нет", "small", "start") + box(92, 80, 50, 26, "А") + box(198, 80, 50, 26, "Б") +
    txt(310, 14, "Цикл") + dia(310, 45, 70, 40, "пока?") + arr(310, 65, 310, 84) + box(278, 84, 64, 26, "тело") +
    poly("278,97 266,97 266,45 273,45") + txt(316, 78, "да", "small", "start") + poly("345,45 355,45 355,140") + txt(350, 152, "нет → выход", "small", "end")),

  "flow-if": svg(360, 200,
    box(130, 4, 100, 26, "начало", "hl", 13) + arr(180, 30, 180, 44) +
    dia(180, 70, 140, 50, "x > 0 ?") +
    poly("110,70 72,70 72,104") + poly("250,70 288,70 288,104") +
    txt(98, 64, "да (True)", "small", "end") + txt(262, 64, "нет (False)", "small", "start") +
    box(4, 104, 136, 32, "Then-ветка|«положительное»") + box(220, 104, 136, 32, "Else-ветка|«не положительное»") +
    poly("72,136 72,160 172,160") + poly("288,136 288,160 188,160") +
    box(130, 166, 100, 26, "дальше…", "hl", 13)),

  "flow-case": svg(360, 170,
    box(110, 4, 140, 28, "Select Case d / switch(d)", "hl") +
    [["1 To 5 / case 1…5", "Рабочий"], ["6, 7 / case 6: case 7:", "Выходной"], ["Else / default", "Нет дня"]].map(([c, r], i) =>
      poly(`180,32 180,40 ${60 + i * 120},40 ${60 + i * 120},58`) + txt(60 + i * 120, 72, c, "small") + box(10 + i * 120, 80, 100, 28, r) + poly(`${60 + i * 120},108 ${60 + i * 120},130 180,130 180,138`)).join("") +
    box(110, 140, 140, 24, "End Select / }", "hl")),

  "flow-loops": svg(360, 210,
    txt(90, 14, "Предусловие") + txt(90, 28, "Do While … Loop / while", "small") +
    dia(90, 60, 110, 40, "условие?") + arr(90, 80, 90, 100) + txt(98, 94, "да", "small", "start") + box(45, 100, 90, 30, "тело цикла") +
    poly("45,115 25,115 25,60 35,60") + poly("145,60 165,60 165,160") + txt(160, 176, "нет → выход", "small", "end") +
    txt(90, 200, "может не выполниться ни разу", "small") +
    txt(270, 14, "Постусловие") + txt(270, 28, "Do … Loop Until / do-while", "small") +
    arr(270, 34, 270, 44) + box(225, 44, 90, 30, "тело цикла") + arr(270, 74, 270, 90) +
    dia(270, 110, 110, 40, "условие?") + poly("215,110 200,110 200,59 225,59") +
    arr(270, 130, 270, 160) + txt(275, 150, "выход", "small", "start") +
    txt(270, 200, "выполнится хотя бы 1 раз", "small")),

  "flow-for": svg(360, 150,
    txt(180, 16, "for ( ① int i = 0 ;  ② i < n ;  ④ i++ )  { ③ тело }") +
    box(10, 50, 70, 30, "① иниц.", "hl") + arr(80, 65, 102, 65) +
    dia(150, 65, 95, 44, "② i < n ?") + arr(197, 65, 222, 65) + txt(208, 58, "да", "small") +
    box(222, 50, 60, 30, "③ тело") + arr(282, 65, 300, 65) + box(300, 50, 54, 30, "④ i++") +
    poly("327,50 327,32 150,32 150,41") +
    arr(150, 87, 150, 118) + txt(160, 132, "② ложно → выход из цикла", "small", "start")),

  "array-1d": svg(360, 120,
    txt(10, 18, "int a[6] = {5, 2, 9, 1, 7, 3};", "mono", "start") +
    [5, 2, 9, 1, 7, 3].map((v, i) => box(20 + i * 54, 34, 52, 40, String(v), i === 2 ? "hl" : "box", 3) + txt(46 + i * 54, 90, `a[${i}]`, "small mono")).join("") +
    txt(180, 112, "индексы с 0 до n−1 (в VB по умолчанию тоже с 0, или Dim a(1 To 6))", "small")),

  "array-2d": svg(360, 175,
    txt(10, 16, "int m[3][4];   VB: Dim m(1 To 3, 1 To 4)", "mono", "start") +
    [0, 1, 2].map(i => [0, 1, 2, 3].map(j => box(70 + j * 62, 40 + i * 36, 60, 34, `m[${i}][${j}]`, i === 1 && j === 2 ? "hl" : "box", 2)).join("") + txt(55, 62 + i * 36, "строка " + i, "small", "end")).join("") +
    [0, 1, 2, 3].map(j => txt(100 + j * 62, 34, "столбец " + j, "small")).join("") +
    txt(180, 166, "m[1][2]: строка 1, столбец 2 · обход — два вложенных цикла", "small")),

  "vb-graph": svg(360, 170,
    `<rect x="10" y="6" width="340" height="140" class="box"/>` +
    `<line x1="10" y1="76" x2="350" y2="76" class="ln"/><line x1="180" y1="6" x2="180" y2="146" class="ln"/>` +
    `<polyline class="curve" fill="none" points="${Array.from({ length: 141 }, (_, k) => { const x = -7 + k * 0.1; return `${(180 + x * 24).toFixed(1)},${(76 - Math.sin(x) * 55).toFixed(1)}`; }).join(" ")}"/>` +
    txt(344, 70, "x", "small", "end") + txt(186, 18, "y", "small", "start") +
    txt(16, 20, "(-7, 2)", "small mono", "start") + txt(344, 140, "(7, -2)", "small mono", "end") +
    txt(180, 164, "Scale (-7,2)-(7,-2) · Line — оси · PSet (x, Sin(x)) в цикле", "small")),

  "cpp-build": svg(384, 150,
    [["main.cpp", "исходник"], ["Препро-|цессор"], ["Компи-|лятор"], ["main.obj", "объектный"], ["Компо-|новщик"], ["main.exe", "запуск"]].map(([t, s], i) =>
      box(4 + i * 64, 40, 58, 44, t, i % 3 === 0 ? "hl" : "box") + (s ? txt(33 + i * 64, 100, s, "small") : "") + (i < 5 ? arr(62 + i * 64, 62, 68 + i * 64, 62) : "")).join("") +
    txt(192, 24, "Путь от кода к программе") +
    txt(90, 130, "#include → вставка", "small") + txt(290, 130, "+ библиотеки (iostream…)", "small")),

  "cpp-types": svg(360, 150,
    txt(180, 14, "sizeof(тип) в байтах (типичный 64-битный ПК)") +
    ([["bool", 1], ["char", 1], ["short", 2], ["int", 4], ["float", 4], ["long long", 8], ["double", 8]] as Array<[string, number]>).map(([n, b], i) =>
      txt(80, 36 + i * 16, n, "mono", "end") + `<rect x="88" y="${26 + i * 16}" width="${b * 30}" height="12" rx="2" class="bar-fill"/>` + txt(94 + b * 30, 36 + i * 16, b + " Б", "small", "start")).join("")),

  "cpp-incr": svg(360, 130,
    txt(90, 16, "b = a++ (постфикс)") + box(20, 26, 140, 30, "1) b = a  → b = 5") + arr(90, 56, 90, 68) + box(20, 68, 140, 30, "2) a = a+1 → a = 6", "hl") +
    txt(270, 16, "c = ++a (префикс)") + box(200, 26, 140, 30, "1) a = a+1 → a = 6", "hl") + arr(270, 56, 270, 68) + box(200, 68, 140, 30, "2) c = a  → c = 6") +
    txt(180, 120, "a = 5 в обоих случаях до операции", "small")),

  "tabulation": svg(360, 160,
    txt(90, 16, "y = f(x) на [a; b], шаг h") +
    box(20, 26, 70, 22, "x", "hl", 2) + box(90, 26, 70, 22, "y", "hl", 2) +
    [["0.0", "0.000"], ["0.2", "0.239"], ["0.4", "0.549"], ["…", "…"], ["1.0", "1.841"]].map(([x, y], i) =>
      box(20, 48 + i * 20, 70, 20, x, "box", 0) + box(90, 48 + i * 20, 70, 20, y, "box", 0)).join("") +
    `<line x1="190" y1="140" x2="350" y2="140" class="ln"/><line x1="200" y1="150" x2="200" y2="20" class="ln"/>` +
    [0, 0.2, 0.4, 0.6, 0.8, 1].map(x => { const y = Math.sin(x) + x * x; return `<circle cx="${200 + x * 140}" cy="${140 - y * 60}" r="4" class="acc"/>`; }).join("") +
    txt(275, 158, "каждая строка таблицы = точка", "small")),

  "nested-loops": svg(360, 150,
    txt(180, 14, "for i (внешний) → for j (внутренний)") +
    [1, 2, 3].map(i => txt(30, 46 + i * 28 - 28, "i=" + i, "mono", "end") + [1, 2, 3, 4].map(j => box(40 + j * 60 - 60, 28 + i * 28 - 28, 56, 24, `j=${j}`, j === 1 ? "hl" : "box", 3)).join("")).join("") +
    txt(180, 120, "внутренний цикл проходит целиком на каждом i", "small") +
    txt(180, 138, "всего: 3 × 4 = 12 повторений тела", "small")),

  "cstring": svg(360, 120,
    txt(10, 18, 'char s[8] = "Hello";', "mono", "start") +
    ["H", "e", "l", "l", "o", "\\0", "?", "?"].map((c, i) => box(14 + i * 42, 30, 40, 36, c, c === "\\0" ? "hl" : "box", 3) + txt(34 + i * 42, 82, `[${i}]`, "small mono")).join("") +
    txt(180, 104, 'strlen(s) = 5 — нулевой символ \\0 не считается', "small")),

  "pointer": svg(360, 170,
    txt(10, 16, "int x = 25;  int *p = &x;", "mono", "start") +
    box(20, 34, 110, 44, "x = 25", "hl") + txt(75, 94, "адрес 0x1F40", "small mono") +
    box(220, 34, 120, 44, "p = 0x1F40") + txt(280, 94, "указатель p", "small") +
    `<path d="M220,56 C180,56 170,56 132,56" class="ln" fill="none" marker-end="url(#ar)"/>` +
    txt(175, 48, "*p → 25", "small mono") +
    txt(10, 122, "int *a = new int[4];   // в куче (heap)", "mono", "start") +
    [0, 1, 2, 3].map(i => box(140 + i * 50, 130, 48, 28, `a[${i}]`, "box", 3)).join("") +
    box(20, 130, 70, 28, "a") + arr(90, 144, 138, 144)),

  "file-stream": svg(360, 120,
    box(10, 40, 90, 44, "Программа|(C++)", "hl") +
    box(260, 40, 90, 44, "Файл|data.txt") +
    arr(100, 52, 258, 52) + txt(180, 44, "ofstream  out << x", "small mono") +
    arr(258, 74, 102, 74) + txt(180, 92, "ifstream  in >> x", "small mono") +
    txt(180, 18, "#include <fstream>", "mono") + txt(180, 112, "fstream — оба направления", "small")),

  "oop": svg(360, 175,
    box(120, 6, 120, 40, "Animal|(базовый класс)", "hl") +
    poly("150,80 150,62 165,62 165,48") + poly("210,80 210,62 195,62 195,48") +
    box(90, 80, 80, 34, "Cat|speak(): Мяу") + box(190, 80, 80, 34, "Dog|speak(): Гав") +
    txt(275, 30, "наследование ↑", "small", "start") +
    box(10, 130, 105, 38, "Инкапсуляция|private + методы", "box") +
    box(127, 130, 105, 38, "Наследование|: public Base", "box") +
    box(244, 130, 106, 38, "Полиморфизм|virtual", "box")),

  "class": svg(360, 190,
    box(20, 10, 170, 26, "class Student", "acc-box", 3) +
    box(20, 36, 170, 48, "− name : string|− age : int") +
    box(20, 84, 170, 92, "+ Student(n, a)  конструктор|+ getName()  аксессор|+ setAge(a)  мутатор|+ ~Student()  деструктор") +
    txt(200, 60, "private — скрыто", "small", "start") + txt(200, 172, "public — интерфейс", "small", "start") +
    box(250, 84, 100, 40, "объект s2|«Мадина», 19", "hl") + `<line x1="190" y1="104" x2="248" y2="104" class="ln" stroke-dasharray="4 3"/>` +
    txt(300, 140, "экземпляр класса", "small")),

  // ───── Базы данных ─────
  "db-hierarchy": svg(360, 175,
    box(130, 6, 100, 28, "Университет", "acc-box", 6) +
    arr(160, 34, 80, 62) + arr(200, 34, 280, 62) +
    box(30, 62, 100, 28, "Факультет ИТ", "hl") + box(230, 62, 100, 28, "Экономика", "hl") +
    arr(65, 90, 45, 116) + arr(95, 90, 125, 116) + arr(280, 90, 280, 116) +
    box(5, 116, 80, 26, "2 ПИА") + box(90, 116, 80, 26, "2 ПИБ") + box(240, 116, 80, 26, "1 ЭК") +
    txt(180, 166, "Дерево: у каждой записи ровно один родитель (1:М)", "small")),

  "db-network": svg(360, 165,
    box(20, 10, 120, 30, "Студент Али") + box(220, 10, 120, 30, "Студентка Мадина") +
    box(20, 100, 120, 30, "Математика", "hl") + box(220, 100, 120, 30, "Базы данных", "hl") +
    arr(80, 40, 80, 98) + arr(110, 40, 250, 98) + arr(280, 40, 280, 98) + arr(250, 40, 110, 98) +
    txt(180, 155, "Сеть: у записи может быть несколько «владельцев» (М:М)", "small")),

  "db-er": svg(360, 190,
    `<ellipse cx="60" cy="26" rx="52" ry="17" class="box"/><text x="60" y="30" text-anchor="middle" text-decoration="underline">Номер</text>` +
    `<ellipse cx="60" cy="168" rx="52" ry="17" class="box"/><text x="60" y="172" text-anchor="middle">ФИО</text>` +
    `<ellipse cx="300" cy="26" rx="52" ry="17" class="box"/><text x="300" y="30" text-anchor="middle" text-decoration="underline">Код</text>` +
    `<ellipse cx="300" cy="168" rx="52" ry="17" class="box"/><text x="300" y="172" text-anchor="middle">Название</text>` +
    `<line x1="60" y1="43" x2="60" y2="80" class="ln"/><line x1="60" y1="151" x2="60" y2="112" class="ln"/>` +
    `<line x1="300" y1="43" x2="300" y2="80" class="ln"/><line x1="300" y1="151" x2="300" y2="112" class="ln"/>` +
    box(10, 80, 100, 32, "Студент", "acc-box", 2) + box(250, 80, 100, 32, "Группа", "acc-box", 2) +
    `<line x1="110" y1="96" x2="135" y2="96" class="ln"/><line x1="225" y1="96" x2="250" y2="96" class="ln"/>` +
    dia(180, 96, 90, 50, "учится в") + txt(122, 88, "М") + txt(238, 88, "1") +
    txt(180, 150, "▭ сущность  ◇ связь  ⬭ атрибут", "small") + txt(180, 164, "подчёркнут — ключ", "small")),

  "db-relation": svg(360, 180,
    box(10, 30, 240, 24, "", "acc-box", 2) +
    txt(40, 46, "Номер") + txt(120, 46, "ФИО") + txt(210, 46, "Группа") +
    [["1024", "Алиев А.", "2 ПИА"], ["1025", "Каримова М.", "2 ПИА"], ["1026", "Саидов Р.", "1 ЭК"]].map((r, i) =>
      box(10, 54 + i * 24, 240, 24, "", i === 1 ? "hl" : "box", 0) + txt(40, 70 + i * 24, r[0]) + txt(120, 70 + i * 24, r[1]) + txt(210, 70 + i * 24, r[2])).join("") +
    txt(130, 20, "Отношение «Студенты» (таблица)") +
    txt(256, 94, "← кортеж", "small", "start") + txt(256, 106, "(строка, запись)", "small", "start") +
    txt(120, 144, "↑ атрибут (столбец, поле) ФИО", "small") +
    txt(180, 162, "Степень = 3 (столбца)   Мощность = 3 (строки)", "small") +
    txt(180, 176, "Номер — первичный ключ: не повторяется", "small")),
};

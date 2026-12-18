"use strict";
// ===== Хранилище прогресса (localStorage) =====
// progress[qid] = { box: 1..5, due: ms, seen: n, wrong: n, lastWrong: bool }
const STORE_KEY = "ekz2pia-progress-v1";
const DAY = 86400000;
const BOX_DAYS = [0, 0, 1, 2, 4, 7]; // интервал повторения для коробок 1..5 (под сжатые сроки сессии)
let progress = load();

function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; } }
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); }
function rec(id) { return progress[id] || { box: 0, due: 0, seen: 0, wrong: 0, lastWrong: false }; }

function grade(id, result) { // result: "good" | "partial" | "bad"
  const r = rec(id);
  r.seen++;
  if (result === "good") { r.box = Math.min(5, Math.max(1, r.box) + 1); r.lastWrong = false; }
  else if (result === "partial") { r.box = Math.max(1, r.box); r.lastWrong = true; }
  else { r.box = 1; r.wrong++; r.lastWrong = true; }
  r.due = Date.now() + BOX_DAYS[r.box] * DAY;
  progress[id] = r;
  save();
}

// ===== Утилиты =====
const $app = document.getElementById("app");
const $title = document.getElementById("title");
const $back = document.getElementById("back");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Текст ответа: экранирование, **жирный**, переносы строк
const fmt = s => esc(s || "").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
function answerHtml(q) {
  if (!q.short && !q.code && !q.img && !q.ask) return `<div class="answer">${fmt(q.a)}</div>`;
  let h = "";
  if (q.short) h += `<div class="say"><div class="lbl">🗣 Начни ответ так</div>${fmt(q.short)}</div>`;
  if (q.img && window.DIAGRAMS && DIAGRAMS[q.img]) h += `<figure class="fig">${DIAGRAMS[q.img]}</figure>`;
  if (q.a) h += `<div class="answer">${fmt(q.a)}</div>`;
  if (q.code) h += `<div class="lbl">💻 Пример кода — напиши его на листке</div><pre class="code"><code>${esc(q.code)}</code></pre>`;
  if (q.ask && q.ask.length) h += `<div class="lbl">❓ Могут спросить</div>` +
    q.ask.map(([k, v]) => `<details class="ask"><summary>${esc(k)}</summary><div>${fmt(v)}</div></details>`).join("");
  return h;
}
const qLabel = q => [q.n ? `№ ${q.n}` : "", q.part || ""].filter(Boolean).join(" · ");
const examById = id => EXAMS.find(e => e.id === id);
const questionsOf = id => (QUESTIONS[id] || []).map(q => ({ ...q, exam: id }));

function daysLeft(exam) {
  const d = new Date(exam.date + "T00:00:00"), t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((d - t) / DAY);
}
function daysLabel(n) {
  if (n < 0) return "сдан";
  if (n === 0) return "сегодня!";
  if (n === 1) return "завтра";
  const m10 = n % 10, m100 = n % 100;
  const w = m10 === 1 && m100 !== 11 ? "день" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "дня" : "дней";
  return `через ${n} ${w}`;
}
function fmtDate(s) { return new Date(s + "T00:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "short" }); }

function stats(examId) {
  const qs = questionsOf(examId), now = Date.now();
  let learned = 0, due = 0, fresh = 0, mistakes = 0;
  for (const q of qs) {
    const r = progress[q.id];
    if (!r) { fresh++; continue; }
    if (r.box >= 4) learned++;
    if (r.due <= now) due++;
    if (r.lastWrong) mistakes++;
  }
  return { total: qs.length, learned, due, fresh, mistakes, pct: qs.length ? Math.round(learned / qs.length * 100) : 0 };
}

// ===== Роутинг по hash =====
window.addEventListener("hashchange", route);
$back.addEventListener("click", () => history.length > 1 ? history.back() : (location.hash = ""));
function route() {
  const [, view, id, mode] = location.hash.split("?")[0].split("/");
  window.scrollTo(0, 0);
  if (view === "exam" && examById(id)) return renderExam(id);
  if (view === "study") return startSession(id, mode);
  if (view === "read" && examById(id)) return renderRead(id);
  if (view === "ticket" && examById(id)) return renderTicket(id);
  renderHome();
}
function setHeader(title, back) { $title.textContent = title; $back.hidden = !back; document.title = title; }

// ===== Главная =====
function renderHome() {
  setHeader("Экзамены 2 ПИА", false);
  const upcoming = EXAMS.filter(e => daysLeft(e) >= 0);
  const next = upcoming[0];
  let html = "";
  if (next) {
    html += `<section class="hero"><div class="muted">Ближайший экзамен</div>
      <div class="hero-name">${esc(next.name)}</div>
      <div class="hero-when">${daysLabel(daysLeft(next))} · ${fmtDate(next.date)}, ${esc(next.time)}</div></section>`;
  }
  html += `<div class="list">`;
  for (const e of EXAMS) {
    const s = stats(e.id), n = daysLeft(e);
    html += `<a class="card exam ${n < 0 ? "past" : ""}" href="#/exam/${e.id}">
      <div class="row"><strong>${esc(e.name)}</strong><span class="badge ${e.type}">${e.type === "test" ? "тест" : "устно/письм."}</span></div>
      <div class="muted small">${fmtDate(e.date)}, ${esc(e.time)} · ${esc(e.room)} · ${daysLabel(n)}</div>
      <div class="bar"><i style="width:${s.pct}%"></i></div>
      <div class="muted small">Выучено ${s.learned}/${s.total}${s.due ? ` · к повторению ${s.due}` : ""}${s.mistakes ? ` · ошибок ${s.mistakes}` : ""}</div>
    </a>`;
  }
  html += `</div>
    <a class="btn wide secondary" href="#/study/all/mixed">🔀 Смешанная тренировка по всем предметам</a>
    <p class="muted small center">Консультации — в 10:00 накануне экзамена. Прогресс хранится только на этом устройстве.</p>`;
  $app.innerHTML = html;
}

// ===== Страница предмета =====
function renderExam(id) {
  const e = examById(id), s = stats(id);
  setHeader(e.name, true);
  $app.innerHTML = `
    <section class="card">
      <div class="muted small">${fmtDate(e.date)}, ${esc(e.time)} · ${esc(e.room)}</div>
      <div class="muted small">${esc(e.teachers)}</div>
      <div class="muted small">Форма: ${e.type === "test" ? "тестовая" : "традиционная"} · ${daysLabel(daysLeft(e))}</div>
      <div class="bar big"><i style="width:${s.pct}%"></i></div>
      <div class="grid4">
        <div><b>${s.total}</b><span>всего</span></div>
        <div><b>${s.fresh}</b><span>новых</span></div>
        <div><b>${s.due}</b><span>повторить</span></div>
        <div><b>${s.mistakes}</b><span>ошибок</span></div>
      </div>
    </section>
    ${e.type === "trad" && s.total ? `<a class="btn wide secondary" href="#/read/${id}">📖 Конспект: все ответы${window.GUIDES && GUIDES[id] ? " + как сдавать" : ""}</a>` : ""}
    <a class="btn wide" href="#/study/${id}/smart">▶ Учить (новые + повторение)</a>
    ${e.type === "trad" && s.total ? `<a class="btn wide secondary" href="#/ticket/${id}">🎫 Вытянуть билет (репетиция экзамена)</a>` : ""}
    <a class="btn wide secondary" href="#/study/${id}/mistakes" ${s.mistakes ? "" : "aria-disabled='true'"}>🔁 Работа над ошибками (${s.mistakes})</a>
    <a class="btn wide secondary" href="#/study/${id}/all">📚 Все вопросы вперемешку</a>
    <button class="btn wide ghost" id="reset">Сбросить прогресс по предмету</button>
    ${s.total === 0 ? `<p class="muted center">Вопросов пока нет — добавьте их в <code>data/${id}.js</code>.</p>` : ""}`;
  document.getElementById("reset").onclick = () => {
    if (!confirm("Удалить прогресс по предмету «" + e.name + "»?")) return;
    for (const q of questionsOf(id)) delete progress[q.id];
    save(); renderExam(id);
  };
}

// ===== Сессия обучения =====
function buildQueue(id, mode) {
  const now = Date.now();
  const pool = id === "all"
    ? EXAMS.filter(e => daysLeft(e) >= 0).flatMap(e => questionsOf(e.id))
    : questionsOf(id);
  if (mode === "mistakes") return shuffle(pool.filter(q => progress[q.id]?.lastWrong));
  if (mode === "all") return shuffle(pool);
  // smart / mixed: сначала просроченные (самые слабые раньше), затем новые; не более 20 за раз
  const due = pool.filter(q => progress[q.id] && progress[q.id].due <= now)
                  .sort((a, b) => progress[a.id].box - progress[b.id].box);
  const fresh = shuffle(pool.filter(q => !progress[q.id]));
  const queue = due.concat(fresh).slice(0, 20);
  return mode === "mixed" ? shuffle(queue) : queue;
}

function startSession(id, mode) {
  const exam = examById(id);
  setHeader(exam ? exam.name : "Смешанная тренировка", true);
  const queue = buildQueue(id, mode);
  const result = { good: 0, partial: 0, bad: 0 };
  const retry = []; // ошибки в этой сессии вернутся в конец очереди один раз
  let i = 0;

  if (!queue.length) {
    $app.innerHTML = `<section class="card center"><p>🎉 Сейчас повторять нечего.</p>
      <p class="muted small">Загляните позже или пройдите все вопросы вперемешку.</p>
      ${exam ? `<a class="btn" href="#/study/${id}/all">Все вопросы</a>` : ""}</section>`;
    return;
  }

  function next() {
    if (i >= queue.length) return finish();
    const q = queue[i];
    const ex = examById(q.exam);
    const head = `<div class="progress-line"><span>${i + 1} / ${queue.length}${qLabel(q) ? ` · ${esc(qLabel(q))}` : ""}</span>${id === "all" ? `<span class="muted">${esc(ex.name)}</span>` : ""}</div>`;
    if (q.options) showTest(q, head); else showCard(q, head);
  }
  function done(q, res) {
    grade(q.id, res);
    result[res]++;
    if (res === "bad" && !retry.includes(q.id)) { retry.push(q.id); queue.push(q); }
    i++; next();
  }

  function showTest(q, head) {
    const order = shuffle(q.options.map((t, k) => k));
    $app.innerHTML = `${head}<section class="card"><div class="q">${esc(q.q)}</div>
      <div class="options">${order.map(k => `<button class="opt" data-k="${k}">${esc(q.options[k])}</button>`).join("")}</div>
      <div id="after"></div></section>`;
    $app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ok = k === q.answer;
      $app.querySelectorAll(".opt").forEach(o => {
        o.disabled = true;
        if (+o.dataset.k === q.answer) o.classList.add("right");
      });
      if (!ok) b.classList.add("wrong");
      document.getElementById("after").innerHTML = `
        <div class="explain ${ok ? "ok" : "no"}"><b>${ok ? "Верно!" : "Неверно."}</b> ${esc(q.explain || "")}</div>
        ${q.note ? `<div class="note">💡 ${esc(q.note)}</div>` : ""}
        <button class="btn wide" id="nextBtn">Дальше →</button>`;
      const nb = document.getElementById("nextBtn");
      nb.onclick = () => done(q, ok ? "good" : "bad");
      nb.focus();
    });
  }

  function showCard(q, head) {
    $app.innerHTML = `${head}<section class="card"><div class="q">${esc(q.q)}</div>
      <p class="muted small">Сначала ответьте сами — вслух или на бумаге, — потом откройте ответ.</p>
      <div id="ans"><button class="btn wide" id="show">Показать ответ</button></div></section>`;
    document.getElementById("show").onclick = () => {
      document.getElementById("ans").innerHTML = `${answerHtml(q)}
        <div class="grade3">
          <button class="btn bad" data-r="bad">Не знал</button>
          <button class="btn partial" data-r="partial">Частично</button>
          <button class="btn good" data-r="good">Знал</button>
        </div>`;
      $app.querySelectorAll(".grade3 button").forEach(b => b.onclick = () => done(q, b.dataset.r));
    };
  }

  function finish() {
    const total = result.good + result.partial + result.bad;
    $app.innerHTML = `<section class="card center">
      <h2>Готово!</h2>
      <p>Ответов: ${total}</p>
      <p>✅ ${result.good} · 🟡 ${result.partial} · ❌ ${result.bad}</p>
      <p class="muted small">Ошибки попадут в «Работу над ошибками» и вернутся раньше остальных.</p>
      <a class="btn wide" href="${exam ? `#/exam/${id}` : "#/"}">Готово</a></section>`;
  }

  next();
}

// ===== Конспект: все ответы списком =====
function renderRead(id) {
  const e = examById(id), qs = questionsOf(id);
  setHeader("Конспект: " + e.name, true);
  const guide = window.GUIDES && GUIDES[id];
  const parts = [...new Set(qs.map(q => q.part || ""))];
  $app.innerHTML = `
    ${guide ? `<details class="card guide"><summary><b>💡 Как готовиться и как сдавать</b></summary><div class="answer">${fmt(guide)}</div></details>` : ""}
    <input id="flt" class="search" type="search" placeholder="Поиск: номер или слово (массив, for, класс…)">
    <div id="list"></div>`;
  const $list = document.getElementById("list");
  function draw(f) {
    f = f.trim().toLowerCase();
    const hit = q => !f || String(q.n) === f || (q.q + " " + (q.short || "") + " " + (q.a || "")).toLowerCase().includes(f);
    $list.innerHTML = parts.map(p => {
      const items = qs.filter(q => (q.part || "") === p && hit(q));
      if (!items.length) return "";
      return `${p ? `<h3 class="part">${esc(p === "VB" ? "Visual Basic" : p === "Задача" ? "Практика: напишите программу" : p)}</h3>` : ""}` +
        items.map(q => `<details class="card item" id="q-${q.id}"><summary>${q.n ? `<span class="num">${q.n}</span>` : ""}${esc(q.q)}</summary><div class="body"></div></details>`).join("");
    }).join("") || `<p class="muted center">Ничего не найдено.</p>`;
    $list.querySelectorAll("details.item").forEach(d => d.addEventListener("toggle", () => {
      const body = d.querySelector(".body");
      if (d.open && !body.innerHTML) body.innerHTML = answerHtml(qs.find(q => "q-" + q.id === d.id));
    }));
  }
  draw("");
  document.getElementById("flt").addEventListener("input", ev => draw(ev.target.value));
}

// ===== Билет: репетиция экзамена =====
function renderTicket(id) {
  const e = examById(id), qs = questionsOf(id);
  setHeader("Билет: " + e.name, true);
  const theory = qs.filter(q => q.n), tasks = qs.filter(q => !q.n);
  const groups = [...new Set(theory.map(q => q.part))];
  // по одному теоретическому вопросу из каждой части (VB, C++) + одна задача
  let pick = groups.map(g => shuffle(theory.filter(q => q.part === g))[0]);
  if (pick.length < 2) pick = shuffle(theory).slice(0, 2);
  if (tasks.length) pick.push(shuffle(tasks)[0]);
  const PREP = 20 * 60; let left = PREP, timer;
  $app.innerHTML = `
    <section class="card">
      <div class="row"><b>Билет</b><span id="tm" class="timer">20:00</span></div>
      <p class="muted small">Как на экзамене: 20 минут — напишите ответы на листке (план, определения, пример кода). Потом расскажите вслух, как преподавателю, и только затем откройте ответы.</p>
      <ol class="ticket">${pick.map(q => `<li>${esc(q.q)}${q.n ? ` <span class="muted small">(№ ${q.n})</span>` : ""}</li>`).join("")}</ol>
      <button class="btn wide" id="reveal">Показать ответы</button>
      <a class="btn wide secondary" href="#/ticket/${id}?${Date.now()}">🎲 Другой билет</a>
    </section><div id="answers"></div>`;
  const $tm = document.getElementById("tm");
  timer = setInterval(() => {
    if (!document.getElementById("tm")) return clearInterval(timer);
    left--; $tm.textContent = `${left < 0 ? "−" : ""}${String(Math.floor(Math.abs(left) / 60)).padStart(2, "0")}:${String(Math.abs(left) % 60).padStart(2, "0")}`;
    if (left < 0) $tm.classList.add("over");
  }, 1000);
  document.getElementById("reveal").onclick = () => {
    clearInterval(timer);
    document.getElementById("reveal").remove();
    document.getElementById("answers").innerHTML = pick.map((q, k) => `<section class="card">
      <div class="q">${k + 1}. ${esc(q.q)}</div>${answerHtml(q)}
      <div class="grade3" data-id="${q.id}">
        <button class="btn bad" data-r="bad">Не знал</button>
        <button class="btn partial" data-r="partial">Частично</button>
        <button class="btn good" data-r="good">Знал</button>
      </div></section>`).join("");
    document.querySelectorAll("#answers .grade3").forEach(g => g.querySelectorAll("button").forEach(b => b.onclick = () => {
      grade(g.dataset.id, b.dataset.r);
      g.innerHTML = `<p class="muted small center">Оценка сохранена: ${b.textContent}</p>`;
    }));
  };
}

// ===== Офлайн (service worker) =====
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

route();

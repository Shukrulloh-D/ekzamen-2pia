// Офлайн-кэш. При изменении файлов увеличьте VERSION, чтобы телефоны получили обновление.
const VERSION = "v5";
const CACHE = "ekz2pia-" + VERSION;
const FILES = [
  "./", "index.html", "styles.css", "app.js", "manifest.json",
  "data/exams.js", "data/philosophy.js", "data/diagrams.js", "data/programming.js", "data/programming-cpp.js", "data/web.js", "data/databases.js",
  "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Сначала сеть (чтобы видеть свежие вопросы), при отсутствии сети — кэш.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

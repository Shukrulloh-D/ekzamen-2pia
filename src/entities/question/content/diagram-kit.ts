// Кирпичики для схем (inline SVG): рамки, ромбы, стрелки, подписи, таблички.
const AR = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="acc"/></marker></defs>`;
const e = (s: string | number) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const svg = (w: number, h: number, body: string) => `<svg class="dg" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${AR}${body}</svg>`;
export const box = (x: number, y: number, w: number, h: number, t: string, cls = "box", r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>` +
  (t ? String(t).split("|").map((s, i, a) => `<text x="${x + w / 2}" y="${y + h / 2 + 4 + (i - (a.length - 1) / 2) * 15}" text-anchor="middle">${e(s)}</text>`).join("") : "");
export const dia = (cx: number, cy: number, w: number, h: number, t: string) =>
  `<polygon points="${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}" class="box hl"/><text x="${cx}" y="${cy + 4}" text-anchor="middle">${e(t)}</text>`;
export const arr = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln" marker-end="url(#ar)"/>`;
export const poly = (pts: string) => `<polyline points="${pts}" class="ln" fill="none" marker-end="url(#ar)"/>`;
export const txt = (x: number, y: number, t: string, cls = "", anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${e(t)}</text>`;

/** Маленькая таблица: шапка + строки. Клетки с «*» в начале подсвечены. */
export const tbl = (x: number, y: number, widths: number[], rows: string[][], h = 20) =>
  rows.map((row, r) => row.map((cell, c) => {
    const left = x + widths.slice(0, c).reduce((sum, w) => sum + w, 0);
    const marked = cell.startsWith("*");
    return box(left, y + r * h, widths[c], h, marked ? cell.slice(1) : cell, r === 0 ? "acc-box" : marked ? "box hl" : "box", 0);
  }).join("")).join("");

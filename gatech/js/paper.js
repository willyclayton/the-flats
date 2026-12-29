// The front page of a game (data/papers.js): newsprint to 1946, a programme to 1985, then a page in colour. One drawing of it serves the
// loading screen (arrival.js) and the layer opened from the tools.
import { PAPERS, yearOf, paperOf } from './data/papers.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const long = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function drawPaper(box, p) {
  const y = yearOf(p), [us, them] = p.score; box.className = 'paper ' + (y < 1947 ? 'news' : y < 1986 ? 'programme' : 'modern') + (p.photo ? '' : ' bare'); box.replaceChildren();
  const mast = el('header', 'mast'); mast.append(el('strong', '', 'The Flats'), el('span', '', long(p.date)), el('span', '', p.field + (p.crowd ? `, ${p.crowd} there` : '')));
  const card = el('p', 'card'); for (const [who, n] of [['Georgia Tech', us], [p.guest, them]]) { const r = el('span'); r.append(el('i', '', who), el('b', '', n)); card.append(r); }
  const say = el('div', 'say'); say.append(el('h2', '', p.head), el('h3', '', p.deck), el('p', 'body', p.body));
  box.append(mast, card, say);
  if (p.photo) {
    const [src, page, credit, licence, , [x0, y0, x1, y1], ar] = p.photo, w = x1 - x0, h = y1 - y0, fig = el('figure'), win = el('div', 'win'), img = el('img'), a = el('a', '', `${credit}. ${licence}`);
    img.src = src; img.alt = p.cap; img.draggable = false; Object.assign(img.style, { width: `${100 / w}%`, left: `${-100 * x0 / w}%`, top: `${-100 * y0 / h}%` }); win.style.aspectRatio = (w * ar) / h; if (w * ar / h < 1) fig.className = 'tall';
    a.href = page; a.target = '_blank'; a.rel = 'noopener'; win.append(img); const c = el('figcaption', '', p.cap + '. '); c.append(a); fig.append(win, c); card.after(fig);
  }
}

export function bindPaper(app, explore) {
  const box = $('paperBox'), sheet = $('paper'); let k = 0;
  function show(i) {
    k = Math.min(PAPERS.length - 1, Math.max(0, i)); const p = PAPERS[k], y = yearOf(p); drawPaper(sheet, p); box.querySelector('.desk').scrollTop = 0;
    $('paperYear').textContent = y; $('paperPrev').disabled = k === 0; $('paperNext').disabled = k === PAPERS.length - 1;
    const f = $('paperFrom'); f.replaceChildren('Written for this page, from '); p.from.forEach(([t, u], j) => { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; if (j) f.append(' and '); f.append(a); });
    const told = explore.replay.tells(p.date); $('paperGo').textContent = told ? 'Watch the play' : `Show ${y} in the model`; $('paperGo').hidden = !told && app.clock.whole === y;
  }
  $('paperOpen').addEventListener('click', () => { explore.hold(); show(paperOf(app.clock.whole)); app.rest = true; box.showModal(); });
  box.addEventListener('close', () => { app.rest = false; });
  $('paperClose').addEventListener('click', () => box.close());
  $('paperPrev').addEventListener('click', () => show(k - 1)); $('paperNext').addEventListener('click', () => show(k + 1));
  $('paperGo').addEventListener('click', () => { const p = PAPERS[k], y = yearOf(p); box.close(); if (explore.replay.tells(p.date)) explore.replay.start(y); else explore.goYear(y); });
  addEventListener('keydown', (e) => { if (!box.open) return; if (e.key === 'ArrowLeft') show(k - 1); if (e.key === 'ArrowRight') show(k + 1); });
}

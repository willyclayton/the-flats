// What one arrives to, chosen before the model is loaded: with no year in the address, a game in its turn, whose front page is the loading
// screen and whose play is then seen from a seat (`Explore.arrive`). An address that names a year has that year's page, if it has one, and the model.
import { PAPERS, yearOf } from './data/papers.js';
import { drawPaper } from './paper.js';

const TURNS = [1917, 2015, 1928, 1962, 2009, 1905, 1999, 1952, 1976, 2008, 1990, 2023, 1916, 2024];
const q = new URLSearchParams(location.search), asked = parseFloat(q.get('year')), still = ['still', 'bench', 'at'].some((k) => q.has(k));
let year = asked;
if (!Number.isFinite(asked) && !still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let n = 0; try { n = +localStorage.getItem('flats-turn') || 0; localStorage.setItem('flats-turn', String((n + 1) % TURNS.length)); } catch (e) { /* the first, then */ }
  year = window.__arrive = TURNS[n % TURNS.length];
}
const p = still ? null : PAPERS.findLast((x) => yearOf(x) === year), L = document.getElementById('loading');
if (p && L && !L.classList.contains('done')) { const a = document.createElement('article'); drawPaper(a, p); L.querySelector('.yr').replaceWith(a); L.classList.add('page'); }

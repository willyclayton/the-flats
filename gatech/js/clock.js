// The year on show, from 1905 to today: set at once, or run to over some seconds.
import { YEAR0, YEAR1 } from './data/site.js';
import { BUILD } from './buildings.js';

export class YearClock {
  constructor(onYear) { this.year = YEAR1; this.anim = null; this.onYear = onYear; this.onRest = null; }
  get whole() { return Math.min(YEAR1, Math.floor(this.year + 1e-6)); }

  set(year, { stop = true } = {}) {
    if (stop) this.anim = null;
    this.year = Math.max(YEAR0, Math.min(YEAR1, year));
    BUILD.uYear.value = this.year;
    this.onYear?.(this.year);
  }
  animateTo(year, secs) { this.anim = { from: this.year, to: year, t: 0, secs: Math.max(0.01, secs) }; }

  update(dt) {
    const a = this.anim;
    if (!a) return;
    // (by the clock on the wall where frames are slow: a frame's dt is capped at 0.1 s)
    const now = performance.now(), real = a.last ? Math.min(1, (now - a.last) / 1000) : 0;
    a.last = now;
    a.t = Math.min(1, a.t + Math.max(dt, real) / a.secs);
    const e = a.t * a.t * (3 - 2 * a.t);
    this.set(a.t >= 1 ? a.to : a.from + (a.to - a.from) * e, { stop: false });
    if (a.t >= 1) { this.anim = null; this.onRest?.(this.year); }
  }
}

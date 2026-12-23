// The year clock and its dock: a year from 1905 to today that drives everything on the map. Play,
// pause, three speeds, a slider with the milestones on it, a year you can type, one year back or
// on, and the stadium's name and size that year.
import { YEAR0, YEAR1, MILESTONES, stadiumName, shortName, holds } from './data/site.js';
import { BUILD } from './buildings.js';
import { typing } from '../../shared/engine/util.js';

const $ = (id) => document.getElementById(id);

export class YearClock {
  constructor({ records, onYear }) {
    this.year = YEAR1; this.playing = false; this.speed = 0.8; this.onYear = onYear; this.onPlay = null;
    this.anim = null;
    this.records = records;
    // campus buildings by the year they went up or came down
    this.events = new Map();
    const seen = new Set();
    for (const r of records) {
      // only buildings whose years are on record (estimates are not news)
      if (!r.campus || r.partOf || !r.name || r.undated) continue;
      const key = r.name + r.built;
      if (r.techwood) continue;
      if (!seen.has(key)) { seen.add(key); this.ev(r.built).built.push(r.name); }
      if (r.gone < 9999 && !r.swap) this.ev(r.gone).gone.push(r.name);      // (swap: it became part of a larger building)
    }
    this.onNote = null;   // (text) => show a passing note
    this.onStory = null;  // (milestone) => a click on a milestone's dot: tell its story
    this.bindUI();
  }
  ev(y) { if (!this.events.has(y)) this.events.set(y, { built: [], gone: [] }); return this.events.get(y); }

  // quiet: the site moved the clock itself (a class year, a place): no note on the sources' waves
  set(year, { stop = true, quiet = false } = {}) {
    if (stop) this.anim = null;
    this.year = Math.max(YEAR0, Math.min(YEAR1 + 0.999, year));
    BUILD.uYear.value = this.year;
    this.onYear?.(this.year);
    this._quiet = quiet;
    this.render();
    this._quiet = false;
  }
  play() { if (this.year >= YEAR1) this.set(YEAR0); this.playing = true; this.anim = null; this.render(); this.onPlay?.(); }
  pause() { this.playing = false; this.anim = null; this.render(); }
  // (a tour's run through its years counts as playing: the button then stops it. It used to start
  // the years playing from there, with the camera swinging out to the whole campus)
  toggle() { this.playing || this.anim ? this.pause() : this.play(); }
  // run the clock to `year` over `secs` seconds (the guided tour)
  animateTo(year, secs) { this.playing = false; this.anim = { from: this.year, to: year, t: 0, secs: Math.max(0.01, secs) }; this.render(); }
  step(d) { this.playing = false; this.set(Math.round(this.year) + d); }

  update(dt) {
    if (this.anim) {
      const a = this.anim;
      // (by the clock on the wall where frames are slow: a frame's dt is capped at 0.1 s, and the
      // year then ran far behind the tour's caption)
      const now = performance.now(), real = a.last ? Math.min(1, (now - a.last) / 1000) : 0;
      a.last = now;
      a.t = Math.min(1, a.t + Math.max(dt, real) / a.secs);
      const e = a.t * a.t * (3 - 2 * a.t);
      this.set(a.from + (a.to - a.from) * e, { stop: false });
      if (a.t >= 1) this.anim = null;
      return;
    }
    if (!this.playing) return;
    this.set(this.year + dt * this.speed, { stop: false });
    if (this.year >= YEAR1) { this.set(YEAR1); this.pause(); }
  }

  // ---------------------------------------------------------------- UI
  bindUI() {
    const sl = $('ybSlider');
    if (!sl) return;
    sl.min = YEAR0; sl.max = YEAR1;
    sl.addEventListener('input', () => { this.playing = false; this.set(parseFloat(sl.value)); });
    $('ybPlay').addEventListener('click', () => this.toggle());
    $('ybPrev').addEventListener('click', () => this.step(-1));
    $('ybNext').addEventListener('click', () => this.step(1));
    const speeds = [[0.8, '1×', 'normal'], [2.4, '3×', 'fast'], [0.8 / 3, '⅓×', 'slow']];
    let si = 0;
    $('ybSpeed').addEventListener('click', (e) => {
      si = (si + 1) % speeds.length;
      const [v, t, n] = speeds[si];
      this.speed = v; e.currentTarget.textContent = t; e.currentTarget.setAttribute('aria-label', `Speed: ${n}`);
    });
    // type a year
    const yr = $('ybYear'), inp = $('ybInput');
    const open = () => { yr.classList.add('hidden'); inp.classList.remove('hidden'); inp.value = Math.floor(this.year); inp.focus(); inp.select(); };
    const close = (apply) => {
      // (a year outside the range goes to the nearest end, and says what the range is)
      if (apply) {
        const v = parseInt(inp.value, 10);
        if (Number.isFinite(v)) {
          const c = Math.max(YEAR0, Math.min(YEAR1, v));
          this.playing = false; this.set(c);
          if (c !== v) this.onNote?.(`The map runs from ${YEAR0} to ${YEAR1}: showing ${c}`);
        }
      }
      inp.classList.add('hidden'); yr.classList.remove('hidden');
    };
    yr.addEventListener('click', open);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') close(true); if (e.key === 'Escape') close(false); e.stopPropagation(); });
    inp.addEventListener('blur', () => close(true));
    // the milestones on the line: each a dot with room round it for a finger, its name shown as
    // the pointer or the keyboard reaches it; a click goes to its year and tells its story.
    // Dots within five years of each other sit on two rows, so that each can be hit. For the
    // keyboard they are one stop (Tab), with ← → between them.
    const marks = $('ybMarks');
    const tip = document.createElement('div'); tip.className = 'yb-tip'; tip.setAttribute('aria-hidden', 'true');
    let up = false, prevY = -99;
    const dots = MILESTONES.map((m, k) => {
      const b = document.createElement('button');
      up = m.y - prevY <= 5 ? !up : false; prevY = m.y;
      b.className = 'yb-mark' + (up ? ' up' : ''); b.style.left = `${((m.y - YEAR0) / (YEAR1 - YEAR0)) * 100}%`;
      b.setAttribute('aria-label', `${m.y}: ${m.label}`);
      b.tabIndex = k ? -1 : 0;
      const show = () => { tip.textContent = `${m.y} · ${m.label}`; tip.style.left = b.style.left; tip.classList.add('on'); };
      const hide = () => tip.classList.remove('on');
      b.addEventListener('pointerenter', show); b.addEventListener('focus', show);
      b.addEventListener('pointerleave', hide); b.addEventListener('blur', hide);
      b.addEventListener('click', () => { this.playing = false; this.set(m.y); this.onStory?.(m); });
      b.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        const n = dots[Math.max(0, Math.min(dots.length - 1, k + d))];
        b.tabIndex = -1; n.tabIndex = 0; n.focus();
      });
      marks.appendChild(b);
      return b;
    });
    marks.appendChild(tip);
    // decade ticks
    const ticks = $('ybTicks');
    for (let y = 1910; y <= 2020; y += 10) {
      const t = document.createElement('span');
      t.className = 'yb-tick' + (y % 50 === 0 ? ' major' : '');
      t.style.left = `${((y - YEAR0) / (YEAR1 - YEAR0)) * 100}%`;
      if (y % 50 === 0 || y === 1900 || y === 1950 || y === 2000) t.dataset.y = y;
      ticks.appendChild(t);
    }
    // Space plays the years, except on a button reached with the keyboard or inside a panel: there
    // it presses the button. (A button left focused by a click of the mouse does not hold it.)
    let clicked = null;
    addEventListener('pointerdown', (e) => { clicked = e.target.closest?.('button, a, summary') || null; }, true);
    const pressesButton = () => {
      const b = document.activeElement?.closest('button, a[href], summary, input[type=checkbox]');
      return !!b && (b !== clicked || !!b.closest('dialog, [popover], [role=dialog], .panel'));
    };
    addEventListener('keydown', (e) => {
      if (typing(e) || (e.code === 'Space' && pressesButton())) return;
      if (e.code === 'KeyP' || (e.code === 'Space' && !document.body.classList.contains('walking') && !document.body.classList.contains('flying'))) { e.preventDefault(); this.toggle(); }
      if (e.code === 'BracketRight' || e.code === 'Period') this.step(1);
      if (e.code === 'BracketLeft' || e.code === 'Comma') this.step(-1);
    });
  }

  render() {
    if (!$('ybSlider')) return;
    const y = this.year;
    if (document.activeElement !== $('ybSlider')) $('ybSlider').value = y;
    $('ybPlay').textContent = this.playing || this.anim ? '❚❚' : '▶︎';
    $('ybPlay').setAttribute('aria-label', this.playing || this.anim ? 'Pause' : 'Play');
    const Y = Math.floor(y + 1e-6);
    if (Y === this._last) return;
    this._last = Y;
    $('ybYear').textContent = Y;
    $('ybYear').title = 'Type a year';
    $('ybCount').textContent = shortName(stadiumName(Y)); $('ybCount').title = stadiumName(Y);
    $('ybName').textContent = holds(Y) ? `Seats ${holds(Y)}` : '';
    const ev = this.events.get(Y);
    const parts = [];
    if (ev?.built.length) parts.push('New: ' + ev.built.slice(0, 3).join(', ') + (ev.built.length > 3 ? ` +${ev.built.length - 3}` : ''));
    if (ev?.gone.length) parts.push('Gone: ' + ev.gone.join(', '));
    let cur = null;
    for (const m of MILESTONES) if (m.y === Y) cur = m;
    const note = '';    // (the count of undated buildings still to come: left out, the owner found it noise)
    $('ybNews').textContent = cur ? cur.label + (parts.length ? ' · ' + parts.join(' · ') : '') : parts.length ? parts.join(' · ') : note;
    $('ybNews').title = cur ? cur.text : '';
    $('ybNews').classList.toggle('yb-note', !cur && !parts.length && !!note);   // (the long note: phones leave it out)
    document.querySelectorAll('.yb-mark').forEach((b, i) => { b.classList.toggle('past', MILESTONES[i].y <= Y); b.classList.toggle('now', MILESTONES[i].y === Y); });
  }
}

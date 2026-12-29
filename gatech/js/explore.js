// The visitor's side of the page: the year, where one looks from, and what is pressed or tapped.
//
//   outside   the stadium as a model on its plinth (cutout.js): drag turns it, the wheel or a pinch zooms
//   stands    seated: tap any seat to sit in it, the arrows go from seat to seat; the year can change round it
//   field     standing on the grass, behind the side with the ball while a game is on (behind): tap to walk there
//   In both a drag looks round and the wheel or a pinch looks closer; the place's button again goes on to the next stand, or the other side of the play.
//
// A year is reached by its change (the row at the foot: site.js MILESTONES), year by year, by dragging the
// numeral sideways, or by typing it. The camera stays where it is. Play runs through all of them in about a minute, once round the
// stadium in one turn (tour).
import * as THREE from 'three';
import { YEAR0, YEAR1, MILESTONES, stadiumName, holds } from './data/site.js';
import { GRANT_FIELD } from './data/stadium.js';
import { SKIES } from './data/skies.js';
import { seatsOf, SIGHT } from './crowd.js';
import { SKYVIS } from '../../shared/engine/light.js';
import { EDGE } from './cutout.js';
import { Ways } from './ways.js';
import { bindCompare } from './compare.js';
import { bindPhotos } from './photos.js';
import { bindPaper } from './paper.js';
import { Replay, NOTED } from './replay.js';
import { GAMES, playsOf } from './data/plays.js';
import { PLAYED } from './gameday.js';
import { typing } from '../../shared/engine/util.js';

export const HOURS = { day: 17.2, night: 20.5 };
const $ = (id) => document.getElementById(id), rad = THREE.MathUtils.degToRad, clamp = THREE.MathUtils.clamp;

const WHOLE = [EDGE.x0, EDGE.x1, -132, 128, 24];
const STOPS = MILESTONES.filter((m) => !m.name);      // (the row of years)
const EACH = 2.8, TURN = 2 * Math.PI / (STOPS.length * EACH), YD = 0.9144;      // (the tour: seconds a change is given; once round in all of them)
const EYE = 1.2;      // (a seated spectator's eye over the step)
const STEPS = { ArrowUp: [1, 0], KeyW: [1, 0], ArrowDown: [-1, 0], KeyS: [-1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] };
const CLOSER = 4;      // (how much closer one can look from a seat or the field)

export class Explore {
  constructor(app, params) {
    this.app = app;
    this.where = 'outside'; this.token = 0; this.playing = 0; this.idle = !params.has('still'); this.night = false;
    this.fov = app.camera.fov; this.zoom = this.zoomTo = 1; this.seats = new WeakMap(); this.gy = app.terrain.heightAt(app.terrain.field.cx, app.terrain.field.cz);
    this.lift = 0; this.hours = app.sky.hours;
    this.ways = new Ways(app);
    // (round the stadium and under its stands: to the model's edge, but not through its walls)
    const W = app.walk.world, shut = W.blockedAt;
    W.blockedAt = (x, z) => shut?.(x, z) || (this.where === 'round' && !this.ways.free(x, z));
    W.addVolume({ id: 'slabs', inside: null, x0: EDGE.x0, x1: EDGE.x1, z0: EDGE.z0, z1: EDGE.z1, base: 0, range: (x, z) => (this.where === 'round' && !W.blockedAt(x, z) ? [this.ways.floor(x, z), Infinity] : null) });
    app.cfg.walkBounds = () => { if (this.where === 'round') return { x0: EDGE.x0 + 1, x1: EDGE.x1 - 1, z0: EDGE.z0 + 1, z1: EDGE.z1 - 1 }; const [x, z] = this.middle(); return { x0: x - 34, x1: x + 34, z0: z - 66, z1: z + 66 }; };
    this.replay = new Replay(app, this, (y) => this.call(y));
    for (const ev of ['pointerdown', 'wheel', 'keydown']) addEventListener(ev, () => { const live = this.replay.live; this.replay.stop(); if (live) setTimeout(() => { if (this.app.walk.seated && !this.replay.on) this.hint(true); }); }, { capture: true, passive: true });      // (a touch gives the head back; the words after it, since the touch itself hides them)
    this.buildStops(); this.bindYear(); this.bindTools(); this.bindModel(); this.bindKeys();
    this.compare = bindCompare(app, this); this.photos = bindPhotos(app, this); bindPaper(app, this);
    this.onYear(app.clock.year);
    app.clock.onRest = () => this.rested();
    this.resize(true);
    if (params.has('night')) this.setNight(true, true);
    if (params.has('crowd') || !params.has('still')) this.setCrowd(true);      // (a game is on when one arrives)
    if (window.__arrive) this.arrive(window.__arrive);
    const at = params.get('at');
    if (at === 'stands' || at === 'field') {
      const [x, h, z, yaw, pitch] = (params.get('spot') || '').split('~').map(Number), ok = [x, h, z, yaw, pitch].every(Number.isFinite);
      const p = ok && new THREE.Vector3(x, this.gy + h, z), s = ok && (at === 'field' ? p : this.nearestSeat(p, 12));
      this.go(at, s || null, true, s ? { yaw: rad(yaw), pitch: rad(clamp(pitch, -80, 80)) } : null);
    }
    document.fonts?.ready.then(() => this.resize(this.where === 'outside' && this.idle));
  }

  // ------------------------------------------------------------ the year --
  // the changes as a flight of steps, each a little higher than the one before (style.css); a phone shows the part of it round the year
  buildStops() {
    this.stops = STOPS.map((m) => {
      const b = document.createElement('button');
      b.textContent = m.y; b.style.setProperty('--i', $('stops').childElementCount);
      b.setAttribute('aria-label', `${m.y}: ${m.label}`); b.title = m.label;
      b.addEventListener('click', () => { this.hold(); this.goYear(m.y); });
      $('stops').append(b);
      return b;
    });
  }
  bindYear() {
    const num = $('year'), inp = $('yearIn'), step = (d) => { this.hold(); this.jump(this.app.clock.whole + d); };
    for (const [id, d] of [['prev', -1], ['next', 1]]) {        // (held down it runs on)
      const b = $(id); let t = 0;
      const stop = () => { clearTimeout(t); t = 0; };
      const run = (ms) => { t = setTimeout(() => { step(d); run(90); }, ms); };
      b.addEventListener('pointerdown', (e) => { if (e.button) return; step(d); run(420); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      b.addEventListener('click', (e) => { if (e.detail === 0) step(d); });      // (the keyboard's)
    }
    let g = null;
    num.addEventListener('pointerdown', (e) => { if (e.button) return; g = { x: e.clientX, y: this.app.clock.whole, moved: false }; num.setPointerCapture(e.pointerId); });
    num.addEventListener('pointermove', (e) => {
      if (!g) return;
      const dx = e.clientX - g.x;
      if (!g.moved && Math.abs(dx) < 6) return;
      if (!g.moved) { g.moved = true; this.hold(); document.body.classList.add('scrubbing'); }
      const y = clamp(g.y + Math.round(dx / (innerWidth < 900 ? 5 : 8)), YEAR0, YEAR1);
      if (y !== this.app.clock.whole) this.jump(y);
    });
    const end = () => { document.body.classList.remove('scrubbing'); setTimeout(() => { g = null; }, 0); };
    num.addEventListener('pointerup', end); num.addEventListener('pointercancel', end);
    num.addEventListener('click', () => { if (!g?.moved) this.typeYear(String(this.app.clock.whole), true); });
    const close = (apply) => {
      if (inp.hidden) return;
      const v = /^\d{4}$/.test(inp.value.trim()) ? +inp.value : NaN;      // (a year half typed is no year)
      inp.hidden = true; num.hidden = false;
      if (!apply || !Number.isFinite(v)) return;
      const y = clamp(v, YEAR0, YEAR1);
      if (y !== v) this.note(`The years run from ${YEAR0} to ${YEAR1}.`);
      this.hold(); this.goYear(y);
    };
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') close(true); if (e.key === 'Escape') close(false); });
    inp.addEventListener('blur', () => close(true));
    inp.addEventListener('input', () => { if (/^\d{4}$/.test(inp.value)) close(true); });
    $('play').addEventListener('click', () => (this.playing ? this.hold() : this.play()));
  }
  typeYear(text, all = false) {
    const inp = $('yearIn');
    $('year').hidden = true; inp.hidden = false; inp.value = text; inp.focus();
    if (all) inp.select();
  }

  // the change in force in a year
  changeOf(y) { let k = 0; MILESTONES.forEach((m, i) => { if (m.y <= y) k = i; }); return k; }
  onYear(year) {
    const Y = Math.min(YEAR1, Math.floor(year + 1e-6));
    if (Y === this.shownYear) return;
    this.shownYear = Y;
    const k = this.changeOf(Y), m = MILESTONES[k], on = STOPS.findLastIndex((q) => q.y <= Y), [name, rest] = stadiumName(Y).split(' at '), n = holds(Y);
    $('year').textContent = Y; $('year').setAttribute('aria-label', `${Y}. Drag sideways or press to type another year`);
    $('name').textContent = name;
    $('seats').textContent = [rest && 'at ' + rest, n && n[0].toUpperCase() + n.slice(1) + ' seats'].filter(Boolean).join(' · ');
    this.says = [m.y === Y ? m.label : `${m.label} (${m.y})`, m.text]; this.what();
    this.stops.forEach((b, i) => { if (i === on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.classList.toggle('past', i < on); b.style.setProperty('--r', clamp(i - on, -4, 4)); });
    this.showStop();
    $('prev').disabled = Y <= YEAR0; $('next').disabled = Y >= YEAR1;
    this.meshes = null; this.addrT = 0.7;
    if (this.where === 'stands') this.reseat = 0.2;
  }
  what([name, text] = this.says) { $('whatName').textContent = name; $('whatText').textContent = text; }
  // (where the flight is wider than the window, the year's step to its middle)
  showStop() {
    const l = $('stops'), b = l.querySelector('[aria-current]'); if (!b || l.scrollWidth <= l.clientWidth + 1) return;
    l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: this.app.STILL || this.app.reducedMotion.matches ? 'auto' : 'smooth' });
  }
  // straight to a year, the camera left where it is
  jump(y) { this.app.clock.set(y); }
  // to a year, through the years between, the camera left where it is
  goYear(y, secs = 0) {
    const { app } = this, d = Math.abs(y - app.clock.year);
    this.idle = false; this.hint(false);
    if (app.STILL || app.reducedMotion.matches || d < 0.01) app.clock.set(y); else app.clock.animateTo(y, secs || clamp(0.9 + d * 0.04, 1.1, app.coarse ? 1.6 : 2.6));
  }
  rested() {
    if (this.where === 'stands') this.reseat = 0;
    if (this.where !== 'round') return;
    // (the year's own walls: out of one, if it has come to stand where one is)
    this.pickables(); this.ways.reckon(this.meshes, this.app.clock.whole);
    const f = this.app.walk.feet; if (this.ways.free(f.x, f.z)) return;
    const p = this.ways.near(f.x, f.z, 12); if (p) { f.x = p[0]; f.z = p[1]; } else this.go('outside');
  }
  step(d) {
    const y = this.app.clock.anim ? this.app.clock.anim.to : this.app.clock.whole, list = STOPS.map((m) => m.y);
    const to = d > 0 ? list.find((q) => q > y) : [...list].reverse().find((q) => q < y);
    if (to !== undefined) this.goYear(to);
  }
  // the years, change by change, from the first of them (or from where the tour was stopped), in one turn round the stadium
  async play() {
    const me = this.playing = (this.plays = (this.plays || 0) + 1), { app } = this, last = this.stopped, k = last && STOPS[last - 1].y === app.clock.whole ? last : 0;
    this.stopped = 0; this.syncPlay(); this.idle = false; this.hint(false);
    if (this.where !== 'outside') { this.left = null; await this.go('outside', null, false, 'tour'); if (this.playing !== me) return; }
    app.cancelFly();
    const s = new THREE.Spherical().setFromVector3(app.camera.position.clone().sub(app.controls.target));
    this.tour = { k, t: 0, next: 0, v: 0, s0: s.clone(), az: s.theta, from: app.controls.target.clone(), d: this.round() };
  }
  // how far off the whole of it is seen from each side: a smooth ring, so that the turn neither cuts anything off nor jerks
  round() {
    const n = 48, tilt = this.tilt, el = this.tourEl = innerWidth < innerHeight ? 33 : 26, D = Array.from({ length: n }, (_, i) => this.fit(WHOLE, i * 360 / n, el).d); this.tilt = tilt;
    return D.map((_, i) => { let a = 0, w = 0; for (let j = -7; j <= 7; j++) { const q = 1 + Math.cos(j / 8 * Math.PI); a += D[(i + j + n) % n] * q; w += q; } return Math.min(a / w, this.far * 1.18); });
  }
  // each frame of it: the years by its own clock, the camera on its ring, reached in the first seconds from wherever it was
  turn(dt) {
    const T = this.tour, { camera, controls } = this.app, over = T.k >= STOPS.length; dt = Math.min(dt, 0.1); T.t += dt;
    if (!over && T.t >= T.next) { this.goYear(STOPS[T.k].y, T.k ? 1 : 1.6); T.next = T.t + EACH + (T.k ? 0 : 1.2); T.k++; }
    else if (over && T.t >= T.next) { this.tour = null; this.playing = 0; this.syncPlay(); return; }
    if (this.app.reducedMotion.matches) return;
    // (it gathers way, and in the last year comes to rest)
    const e = THREE.MathUtils.smootherstep(T.t, 0, 3.6), stop = over ? clamp((T.next - T.t) / 2.4, 0, 1) : 1;
    T.az += TURN * THREE.MathUtils.smoothstep(T.t, 0, 2.5) * stop * stop * (3 - 2 * stop) * dt;
    const n = T.d.length, u = ((T.az / (2 * Math.PI)) % 1 + 1) % 1 * n, i = Math.floor(u), d = T.d[i] + (T.d[(i + 1) % n] - T.d[i]) * (u - i), mix = THREE.MathUtils.lerp;
    const to = this._mid ??= new THREE.Vector3(); to.set((WHOLE[0] + WHOLE[1]) / 2, this.gy + WHOLE[4] * 0.3, (WHOLE[2] + WHOLE[3]) / 2);
    controls.target.lerpVectors(T.from, to, e);
    camera.position.setFromSpherical(T.s1 = (T.s1 ?? new THREE.Spherical()).set(mix(T.s0.radius, d, e), mix(T.s0.phi, rad(90 - this.tourEl), e), T.az)).add(controls.target); camera.lookAt(controls.target);
  }
  hold() { if (!this.playing) return; this.stopped = this.tour?.k ?? 0; if (this.stopped >= STOPS.length) this.stopped = 0; this.tour = null; this.playing = 0; this.syncPlay(); }
  syncPlay() { const b = $('play'), on = !!this.playing; b.classList.toggle('on', on); document.body.classList.toggle('touring', on); b.setAttribute('aria-label', on ? 'Stop' : 'Play the years'); b.querySelector('span').textContent = on ? 'Stop' : 'Play'; }

  // ----------------------------------------------------- the model's view --
  resize(home = false) {
    this.showStop();
    const cam = this.app.camera;
    this.lift = 0; this.left = null;
    const phone = innerWidth < 900, r = (id) => $(id).getBoundingClientRect();
    const t = phone ? r('title').bottom + 4 : innerHeight * 0.2, b = phone ? innerHeight - r('when').top + 4 : innerHeight - r('stops').top - 110;
    this.free = { t, b, h: Math.max(120, innerHeight - t - b) };
    this.lift = (b - t) / 2;
    const f = this.home();
    this.lift -= this.tilt; this.shift = phone ? 0 : innerWidth * 0.05;      // (clear of the year)
    // (another window: as near to the model as before)
    if (this.far && this.where === 'outside' && !home) { const t = this.app.controls.target; cam.position.sub(t).multiplyScalar(f.d / this.far).add(t); }
    this.far = f.d; this.app.controls.maxDistance = f.d * 1.2;
    if (home) { cam.position.copy(f.pos); this.app.controls.target.copy(f.target); this.app.controls.update(); }
  }
  home() { return innerWidth < innerHeight ? this.fit(WHOLE, 338, 31) : this.fit(WHOLE, 332, 21); }
  // the camera that shows a part as large as the free part of the screen allows
  fit([x0, x1, z0, z1, h], az, elev) {
    const c = this._c ??= new THREE.PerspectiveCamera(), v = new THREE.Vector3(), W = innerWidth, H = innerHeight, a = rad(az), e = rad(elev);
    c.fov = 50; c.aspect = W / H; c.near = 1; c.far = 1e5; c.updateProjectionMatrix();
    const target = new THREE.Vector3((x0 + x1) / 2, this.gy + h * 0.3, (z0 + z1) / 2), dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    let d = 300;
    for (let it = 0; it < 16; it++) {
      c.position.copy(target).addScaledVector(dir, d); c.lookAt(target); c.updateMatrixWorld();
      let lo = 9, hi = -9, w = 0;
      for (const x of [x0, x1]) for (const y of [this.gy - (h === WHOLE[4] ? 8 : 0), this.gy + h]) for (const z of [z0, z1]) { v.set(x, y, z).project(c); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); w = Math.max(w, Math.abs(v.x)); }
      // (the picture's middle to the middle of the free part: along the ground; the whole's by the lens, so that it turns about its own middle)
      const off = ((lo + hi) / 2 - (h === WHOLE[4] ? 0 : this.tilt * 2 / H)) * d * Math.tan(rad(25)) / Math.sin(e);
      if (h !== WHOLE[4]) { target.x -= Math.sin(a) * off; target.z -= Math.cos(a) * off; } else this.tilt = (lo + hi) / 4 * H;
      d = Math.max(h === WHOLE[4] ? 110 : this.far * 0.74, d * Math.max(w / (h === WHOLE[4] && W < H ? 1.06 : 0.96), (hi - lo) / 2 * H / this.free.h) ** 0.8);      // (upright, the streets at the sides may leave the picture; the stadium not)
    }
    return { pos: target.clone().addScaledVector(dir, d), target, d };
  }
  // the point looked at stays on the stadium; the farther off, the nearer to its middle
  clampTarget() {
    const { controls, camera } = this.app, t = controls.target, d = camera.position.distanceTo(t);
    const s = clamp((this.far - d) / (this.far * 0.3), 0, 1), [mx, mz] = [(EDGE.x0 + EDGE.x1) / 2, (EDGE.z0 + EDGE.z1) / 2];
    const x = clamp(t.x, mx - 72 * s, mx + 72 * s), z = clamp(t.z, mz - 118 * s, mz + 118 * s), y = clamp(t.y, this.gy, this.gy + 16);
    camera.position.x += x - t.x; camera.position.y += y - t.y; camera.position.z += z - t.z; t.set(x, y, z);
  }

  // ----------------------------------------------------- where one stands --
  middle(y = this.app.clock.year) {
    const F = this.app.terrain.field;
    return y >= 2002 ? [F.cx, F.cz] : (GRANT_FIELD.fields.find((f) => y < f.g) || GRANT_FIELD.fields[0]).c;
  }
  async go(where, at = null, now = false, view = null) {
    if (where === 'round') { this.pickables(); this.ways.reckon(this.meshes, this.app.clock.whole); const p = this.ways.near(at.x, at.z); if (!p) return; at = { x: p[0], z: p[1] }; }
    if (view !== 'tour') this.hold();
    const { app } = this, { camera, controls } = app, cur = camera.position.clone();
    this.idle = false; this.follow = null; if (app.game && !this.replay.on) app.game.held = false; this.hint(false); this.tip(null);
    // (the view one leaves is the one to come back to)
    if (this.where === 'outside' && where !== 'outside') this.left = app.fly || now ? null : { pos: cur.clone(), target: controls.target.clone() };
    let eye, look, spot = null;
    if (where === 'stands') {
      let s = at || this.bestSeat();
      if (!s) { this.note(`No stands are drawn in ${app.clock.whole}: no source shows where any stood.`); return; }
      s = this.seeing(s);
      const [mx, mz] = this.middle();
      eye = new THREE.Vector3(s[0], s[1] + EYE, s[2]); look = new THREE.Vector3(mx, this.gy + 1, mz);
      this.anchor = eye.clone(); this.reseat = null; this.slide = null;
    } else if (where === 'field') {
      // (by itself: behind the side with the ball, and its play from the beginning; with no game, near one end, looking up the field to the stand that closes the other: the south one to 1985)
      if ((at?.play || !at) && (at = at || this.behind())) { view = { yaw: at.yaw, pitch: 0.02 }; spot = at; if (at.ready) { app.game.i = at.i; app.game.t = 0; app.game.held = true; } }
      const [mx, mz] = this.middle(), B = app.cfg.walkBounds(), way = app.clock.year < 1986 ? -1 : 1, x = clamp(at ? at.x : mx + 6, B.x0, B.x1), z = clamp(at ? at.z : mz + 36 * way, B.z0, B.z1);
      eye = new THREE.Vector3(x, app.terrain.floorAt(x, z, app.clock.year) + 1.62, z);
      // (facing the way one looked from outside; else the length of the field)
      const f = spot ? new THREE.Vector3(-Math.sin(spot.yaw), 0, -Math.cos(spot.yaw)) : at && this.where === 'outside' ? controls.target.clone().sub(cur).setY(0).normalize() : new THREE.Vector3(-0.22, 0, -way).normalize();
      look = eye.clone().addScaledVector(f, 30); look.y += spot ? 0.6 : 2.6;
    }
    if (where === 'round') {
      // (along the stands' side one is on, the way one looked)
      eye = new THREE.Vector3(at.x, this.ways.floor(at.x, at.z) + 1.62, at.z);
      const f = controls.target.clone().sub(cur), side = eye.x < 112 || eye.x > 242;
      if (this.app.state.mode === 'walk') app.camera.getWorldDirection(f);
      look = eye.clone().add(side ? new THREE.Vector3(0, 0, 30 * (Math.sign(f.z) || 1)) : new THREE.Vector3(30 * (Math.sign(f.x) || 1), 0, 0)); look.y += 1.2;
    }
    const me = ++this.token;
    this.where = where; this.zoomTo = 1;
    document.body.classList.toggle('inside', where !== 'outside');
    for (const b of $('where').children) b.setAttribute('aria-pressed', String(b.dataset.at === where));
    app.setMode('orbit');
    this.addrT = 0;
    if (where === 'outside') {
      app.cut.open(false, now);
      const f = this.left ?? this.home();
      if (now) { camera.position.copy(f.pos); controls.target.copy(f.target); controls.update(); return; }
      await app.flyTo(f.pos, f.target, 1900, { free: true });
      return;
    }
    app.cut.open(true, now);
    const dir = look.clone().sub(eye).normalize(), yaw = view?.yaw ?? Math.atan2(-dir.x, -dir.z), pitch = view?.pitch ?? Math.asin(dir.y);
    if (!now) await app.flyTo(eye, eye.clone().addScaledVector(dir, 30), cur.distanceTo(eye) > 120 ? 2200 : 1100, { free: true });
    if (me !== this.token) return;
    if (where === 'stands') app.sitAt(eye, yaw, pitch);
    else app.walkFrom(eye.clone(), THREE.MathUtils.radToDeg(yaw), pitch);
    if (spot) { if (!this.replay.on && app.game) app.game.held = false; this.follow = { ...spot, x: eye.x, z: eye.z }; }
    this.addrT = 0.7;
    if (!now && where !== 'round' && !this.replay.on) this.hint(true);
  }
  // where one stands to a play: some way behind the side with the ball, clear of its deepest man (side -1: behind the other), looking the way it goes; once it is over, to the one after
  behind(side = 1) {
    const g = this.app.game, y = this.app.clock.whole; if (!this.crowd || !PLAYED(y)) return null;
    const ready = g?.key === String(y), i = !ready ? 0 : g.over() && g.worked[(g.i + 1) % g.plays.length] ? (g.i + 1) % g.plays.length : g.i, pl = ready ? g.plays[i] : playsOf(y)[0], D = pl.dir ?? 1, [mx, mz] = this.middle(y), men = ready ? g.worked[i].men.filter((m) => m.side < 2).map((m) => m.y0 * side) : [];
    const deep = clamp(4.5 - Math.min(0, ...men), 11, 20) * YD, B = this.app.cfg.walkBounds(), x = mx - D * (pl.x ?? 0) * YD + 1.7 * D * side;
    return { x: clamp(x, B.x0, B.x1), z: clamp(mz + D * pl.los * YD - D * side * deep, B.z0, B.z1), yaw: D * side > 0 ? Math.PI : 0, side, ready, i, key: `${y}/${i}/${ready}` };
  }
  // left there, one goes along to the next play, round the men and not through them; a step or a look of one's own ends it
  keepUp(dt) {
    const F = this.follow, { app } = this, w = app.walk; if (!F || !w.enabled || app.clock.anim) return;
    const own = F.auto && w.auto === F.auto;
    if (own) {
      if (w.auto.lookHold < 1e6) { F.looks = true; w.auto.lookHold = 1e9; }
      if (!F.looks) { const b = app.game?.ball?.position, to = w.auto.i < w.auto.pts.length - 1 && b ? Math.atan2(w.feet.x - b.x, w.feet.z - b.z) : F.yaw, d = to - w.yaw; w.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 2.2)); }
      return;
    }
    if (Math.hypot(w.feet.x - F.x, w.feet.z - F.z) > 1.2) { this.follow = null; return; }
    if (F.auto && !F.looks) { const d = F.yaw - w.yaw; w.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 2.2)); }
    const n = this.behind(F.side); if (!n || n.key === F.key || app.game?.key !== String(app.clock.whole)) return;
    F.key = n.key; const far = Math.hypot(n.x - F.x, n.z - F.z); if (far < 1.5 && n.yaw === F.yaw) return;
    const P = (x, z) => new THREE.Vector3(x, 0, z), [mx] = this.middle(), out = mx + 19 * (F.x < mx ? -1 : 1), pts = [P(n.x, n.z)]; if (n.yaw !== F.yaw || far > 25) pts.unshift(P(out, F.z + (n.z - F.z) * 0.25), P(out, F.z + (n.z - F.z) * 0.75));
    let len = 0, p = F; for (const q of pts) { len += Math.hypot(q.x - p.x, q.z - p.z); p = q; }
    Object.assign(F, n); w.autoWalk(pts, { speed: clamp(len / 6, 1.6, 10) }); F.auto = w.auto; w.auto.lookHold = 1e9; F.looks = false;
  }
  // the place's button pressed again: the next stand round the field, or the other side of the play
  next() {
    const { app } = this, [mx, mz] = this.middle();
    if (this.where === 'field') {
      const f = app.walk.feet, b = this.behind(), o = b && this.behind(-1), s = f.z > mz ? -1 : 1;
      if (b) return this.go('field', { ...(Math.hypot(b.x - f.x, b.z - f.z) < Math.hypot(o.x - f.x, o.z - f.z) ? o : b), play: true });
      return this.go('field', { x: mx + 6 * s, z: mz + 36 * s }, false, { yaw: s > 0 ? 0.22 : Math.PI + 0.22, pitch: 0.08 });
    }
    const list = [];
    for (const [x, h, z] of [[-50, 10, 12], [-80, 32, 6], [0, 9, -78], [6, 26, -98], [82, 28, -6], [43, 5, -20], [0, 8, 78]]) {
      const s = this.nearestSeat(new THREE.Vector3(mx + x, this.gy + h, mz + z), 26);
      if (s && list.every((q) => Math.hypot(q[0] - s[0], q[1] - s[1], q[2] - s[2]) > 14)) list.push(s);
    }
    if (!list.length) return undefined;
    const d = list.map((s) => Math.hypot(s[0] - this.anchor.x, s[1] + EYE - this.anchor.y, s[2] - this.anchor.z)), k = d.indexOf(Math.min(...d));
    return list.length > 1 || d[k] > 1 ? this.go('stands', list[(k + 1) % list.length]) : undefined;
  }
  // from seat to seat: `f` rows the way one looks, `s` seats to the right; the stand's own rows say which way they run
  moveSeat(f, s) {
    const { walk } = this.app, now = performance.now();
    if (!walk.seated || this.app.clock.anim || now - (this.movedAt || 0) < 120) return;
    this.movedAt = now;
    const p = this.anchor.clone(); p.y -= EYE;
    const near = this.seatsNear(p, 16); let gx = 0, gz = 0;
    for (const q of near) { const x = q[0] - p.x, y = q[1] - p.y, z = q[2] - p.z; if (x * x + z * z < 7 && Math.abs(y) < 2.5) { gx -= x * y; gz -= z * y; } }
    const look = Math.atan2(-Math.sin(walk.yaw), -Math.cos(walk.yaw)), down = Math.hypot(gx, gz) > 0.5 ? Math.atan2(gx, gz) : look, q = Math.PI / 2;
    const a = down + Math.round((look - down) / q) * q - Math.atan2(s, f), dx = Math.sin(a), dz = Math.cos(a), along = Math.abs(Math.cos(a - down)) < 0.5;
    let best = null, bd = 30;
    for (const c of near) {
      const x = c[0] - p.x, z = c[2] - p.z, on = x * dx + z * dz;
      if (on < (along ? 1.3 : 0.35)) continue;
      const cost = on + 2.5 * Math.abs(x * dz - z * dx) + 2 * Math.abs(c[1] - p.y);
      if (cost < bd) { bd = cost; best = c; }
    }
    if (!best) return;
    this.hint(false); this.reseat = null; this.addrT = 0.7;
    this.anchor.set(best[0], best[1] + EYE, best[2]); this.slide = this.anchor.clone();
  }

  // the stands of the year, each with its seats [x, y, z, ...] in a flat list
  shownStands() { return this.app.crowd.list().filter((s) => s.mesh.geometry.attributes.aRow?.array && this.app.crowd.shown(s.mesh)).map((s) => s.mesh); }
  seatsIn(mesh) {
    let l = this.seats.get(mesh);
    if (!l) { mesh.updateWorldMatrix(true, false); const q = seatsOf(mesh, 1); l = new Float32Array(q.length * 3); q.forEach((s, i) => l.set([s[0], s[1], s[2]], i * 3)); this.seats.set(mesh, l); }
    return l;
  }
  // (the lowest a seat is to be picked: over the walls round the field of 2002 on, which hide it from the first rows)
  get lowest() { return this.app.clock.year >= 2002 ? this.gy + 2.4 - EYE : -Infinity; }
  seatsNear(p, reach) {
    const out = [], box = new THREE.Box3(), low = this.lowest;
    for (const m of this.shownStands()) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      m.updateWorldMatrix(true, false);
      if (box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).distanceToPoint(p) > reach) continue;
      const l = this.seatsIn(m);
      for (let i = 0; i < l.length; i += 3) if (l[i + 1] >= low && (l[i] - p.x) ** 2 + (l[i + 2] - p.z) ** 2 < reach * reach) out.push([l[i], l[i + 1], l[i + 2]]);
    }
    return out;
  }
  nearestSeat(p, reach = Infinity) {
    let best = null, bd = reach * reach;
    const low = this.lowest;
    const box = new THREE.Box3();
    for (const m of this.shownStands()) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      m.updateWorldMatrix(true, false);
      const near = box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).distanceToPoint(p);
      if (near * near > bd) continue;
      const l = this.seatsIn(m);
      for (let i = 0; i < l.length; i += 3) { const d = (l[i] - p.x) ** 2 + (l[i + 1] - p.y) ** 2 + (l[i + 2] - p.z) ** 2; if (d < bd && l[i + 1] >= low) { bd = d; best = [l[i], l[i + 1], l[i + 2]]; } }
    }
    return best;
  }
  // does the field show from a seat: its middle, either half and the near side of each, all but one of the five (a press box, a stair or a wall stands before some)
  sees(s) {
    this.pickables(); const [mx, mz] = this.middle(), ray = this._see ??= new THREE.Raycaster(), eye = new THREE.Vector3(s[0], s[1] + EYE, s[2]); let miss = 0;
    const w = clamp(eye.x - mx, -20, 20), l = clamp(eye.z - mz, -20, 20);
    for (const [x, z] of [[0, 0], [0, -28], [0, 28], [w, l - 14], [w, l + 14]]) { const d = new THREE.Vector3(mx + x, this.gy + 1, mz + z).sub(eye); ray.near = 0.6; ray.far = d.length() - 1; ray.set(eye, d.normalize());
      // (what hid the field from the last seat asked first: it mostly hides it from the next as well)
      const hid = (this._hid && this.meshes.includes(this._hid) && ray.intersectObject(this._hid, false).length ? this._hid : null) ?? ray.intersectObjects(this.meshes, false)[0]?.object;
      if (hid) { this._hid = hid; if (++miss > 1) return false; }
    }
    return true;
  }
  // the seat itself, or the nearest round it from which the field shows (one in each few asked)
  seeing(s) {
    if (this.sees(s)) return s;
    const far = (q) => Math.hypot(q[0] - s[0], q[1] - s[1], q[2] - s[2]), tried = [s];
    for (const q of this.seatsNear(new THREE.Vector3(...s), 24).sort((a, b) => far(a) - far(b))) {
      if (tried.some((t) => Math.hypot(t[0] - q[0], t[2] - q[2]) < 2 + far(q) * 0.35)) continue;
      if (this.sees(q)) return q; if (tried.push(q) > 20) break;
    }
    return s;
  }
  // the seat the button takes one to: the west stand, near the middle of the field, some twenty rows up
  bestSeat() { const [x, z] = this.middle(); return this.nearestSeat(new THREE.Vector3(x - 50, this.gy + 10, z + 12)); }

  // what is under a point of the screen: a seat, or the field
  pickables() {
    if (this.meshes) return;
    this.meshes = [];
    this.app.landmarks.group.traverseVisible((o) => { if (o.isMesh && o.layers.mask === 1 && o.geometry.attributes.position?.array?.length) this.meshes.push(o); });
  }
  // what is pointed at: a seat, the field, or the ground round the stadium and under its stands
  pick(x, y) {
    const { app } = this, r = app.renderer.domElement.getBoundingClientRect(), ray = this._ray ??= new THREE.Raycaster();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;      // (off the picture)
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), app.camera);
    this.pickables();
    const hit = ray.intersectObjects(this.meshes, false)[0], [mx, mz] = this.middle();
    // (from a seat, whoever sits in the way is what is pointed at, not the ground seen past him)
    if (this.where === 'stands') {
      const o = ray.ray.origin, d = ray.ray.direction, h2 = d.x * d.x + d.z * d.z; let t = hit?.distance ?? Infinity, who = null;
      for (const p of app.crowd?.round || []) { const s = ((p.x - o.x) * d.x + (p.z - o.z) * d.z) / h2, y = o.y + d.y * s; if (s > 0.3 && s < t && y > p.yy && y < p.yy + 1.4 && Math.hypot(o.x + d.x * s - p.x, o.z + d.z * s - p.z) < 0.3) { t = s; who = p; } }
      const s = who && this.nearestSeat(new THREE.Vector3(who.x, who.yy, who.z), 2); if (s) return { at: 'stands', seat: s };
    }
    const g = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.gy), new THREE.Vector3());
    const onField = (p) => Math.abs(p.x - mx) < 28 && Math.abs(p.z - mz) < 60;
    if (hit && !(onField(hit.point) && hit.point.y < this.gy + 1)) {
      const land = app.terrain.floorAt(hit.point.x, hit.point.z, app.terrain.now);
      if (hit.point.y < land + 0.6 && this.onGround(hit.point)) return { at: 'round', point: hit.point };
      const s = this.nearestSeat(hit.point, app.crowd.seats.has(hit.object.material) ? 2.5 : 7);
      return s ? { at: 'stands', seat: s } : null;
    }
    if (g && onField(g)) return { at: 'field', point: g };
    // the ground: down the line of sight until it is under it
    const p = new THREE.Vector3(), reach = hit ? hit.distance : 900;
    for (let d = 1; d < reach; d += Math.max(0.4, d * 0.004)) { ray.ray.at(d, p); if (p.y <= app.terrain.floorAt(p.x, p.z, app.terrain.now)) return this.onGround(p) ? { at: 'round', point: p } : null; }
    return null;
  }
  // (inside the model's edge, off the field, and not in a building)
  onGround(p) { return p.x > EDGE.x0 + 1.5 && p.x < EDGE.x1 - 1.5 && p.z > EDGE.z0 + 1.5 && p.z < EDGE.z1 - 1.5 && this.app.groundedAt(p.x, p.z) === null; }
  bindModel() {
    const dom = this.app.renderer.domElement;
    let down = null;
    const touched = () => {
      this.idle = false; this.hint(false);
      if (this.app.state.mode !== 'orbit') return;
      if (this.where === 'outside') { this.hold(); this.app.cancelFly(); }
    };
    dom.addEventListener('pointerdown', (e) => { touched(); this.tip(null); down = down || !e.isPrimary || !$('yearIn').hidden ? { off: true } : { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
    dom.addEventListener('wheel', touched, { passive: true });
    addEventListener('pointercancel', () => { down = null; });
    addEventListener('pointerup', (e) => {
      const d = down; if (e.isPrimary) down = null;
      if (!d || d.off || e.target !== dom || e.button || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || e.timeStamp - d.t > 600) return;
      const p = this.pick(e.clientX, e.clientY);
      if (!p) return;
      if (p.at !== 'stands' && p.at === this.where) { const w = this.app.walk; w.autoWalk([p.point], { speed: clamp(w.feet.distanceTo(p.point) / 5, 2.5, 9) }); return; }
      this.go(p.at, p.seat || (p.at === 'field' && this.behind() ? null : p.point));      // (a game is on: to its play, not to an empty part of the grass)
    });
    if (this.app.coarse) return;
    let last = 0;
    dom.addEventListener('pointermove', (e) => {
      if (e.buttons || this.app.fly) { this.tip(null); return; }
      const now = performance.now();
      if (now - last < 110) { if (!$('tip').hidden) this.tip($('tip').textContent, e); return; }
      last = now;
      const p = this.pick(e.clientX, e.clientY);
      this.tip(!p ? null : p.at === 'stands' ? 'Sit here' : p.at === this.where ? 'Walk here' : 'Stand here', e);
    });
    dom.addEventListener('pointerleave', () => this.tip(null));
  }
  tip(text, e) {
    const t = $('tip');
    t.hidden = !text; this.app.renderer.domElement.style.cursor = text ? 'pointer' : '';
    if (text) { t.textContent = text; t.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 14}px)`; }
  }

  // --------------------------------------------------- night, crowd, notes --
  bindTools() {
    $('night').addEventListener('click', () => { this.lent = false; this.setNight(!this.night); });
    $('crowd').addEventListener('click', () => { this.setCrowd(!this.crowd); if (this.crowd && !PLAYED(this.app.clock.whole)) this.note('No games here from 1908 to 1911: Tech played at Ponce de Leon Park.'); });
    for (const b of $('where').children) b.addEventListener('click', () => { if (b.dataset.at !== this.where) this.go(b.dataset.at); else if (this.app.state.mode === 'walk') this.next(); });
    this.app.walk.onZoom = (k) => { this.hint(false); this.zoomTo = clamp(this.zoomTo * k, 1, CLOSER); };
    this.app.walk.onLooked = () => { this.addrT = 0.7; };
    addEventListener('popstate', () => { this.addrT = 0.3; });      // (the entry gone back to still names the place one left: shared/app/back.js)
    this.hint(!this.app.STILL);
  }
  setNight(on, now = false) {
    this.night = on; $('night').setAttribute('aria-pressed', String(on)); document.body.classList.toggle('night', on);
    document.querySelector('meta[name=theme-color]').content = on ? '#0a1526' : '#cfdae4';
    this.hoursTo = on ? HOURS.night : this.game?.hour ?? HOURS.day;
    if (now || this.app.STILL || this.app.reducedMotion.matches) { this.hours = this.hoursTo; this.app.setTime(this.hours); this.app.sky.updateEnvironment(); }
  }
  // a game replayed has its own day, hour and sky, where they are known (data/skies.js): a night game puts the night on, and gives it back
  weather() {
    const { app } = this, y = app.clock.whole, game = this.crowd && !this.playing && !app.clock.anim ? SKIES[y] : this.crowd && !this.playing ? this.game : undefined; if (game === this.game) return;
    this.game = game; this.usual ??= app.sky.date; app.sky.grey = game?.grey ?? 0; app.sky.date = game?.day ? new Date(y, game.day[0] - 1, game.day[1]) : this.usual; app.sky.updateOffset();
    const night = game?.night ? true : this.lent ? false : this.night; this.lent = !!game?.night && (this.lent || !this.night);
    this.setNight(night); this.hours ??= HOURS.day; app.setTime(this.hours); app.sky.updateEnvironment();
  }
  setCrowd(on) { this.crowd = on; $('crowd').setAttribute('aria-pressed', String(on)); this.app.applyToggle('gameday', on); }
  hint(on) {
    const h = $('hint'), c = this.app.coarse, seen = this.hinted ??= new Set();
    clearTimeout(this.hintT);
    if (on && this.where !== 'outside') { if (seen.has(this.where)) on = false; seen.add(this.where); this.hintT = setTimeout(() => this.hint(false), 8000); }      // (once each)
    if (on) h.textContent = this.where === 'stands' ? (c ? 'Drag to look, pinch to zoom. Tap a seat to move.' : 'Drag to look, scroll to zoom. The arrow keys change seat.')
      : this.where === 'field' ? (c ? 'Drag to look, pinch to zoom. Tap the grass to walk.' : 'Drag to look, scroll to zoom. Click the grass to walk.')
      : c ? 'Drag to turn it. Tap a seat to sit there.' : 'Drag to turn it, scroll to zoom. Click a seat to sit there.';
    h.classList.toggle('on', on);
  }
  // one arrives to a game (arrival.js): its play from a seat, then the model, if nothing is touched
  async arrive(year) {
    while (!window.__ready) await new Promise((r) => setTimeout(r, 100));
    this.replay.start(year, async () => { await this.go('outside'); if (this.where === 'outside') this.hint(true); });
  }
  // what is being replayed, while it is
  call(year) { document.body.classList.toggle('replaying', !!year); this.what(year ? [`The play of ${year}`, GAMES[year][0].note] : undefined); }
  note(text) {
    const n = $('note'); n.textContent = text; n.classList.add('on');
    clearTimeout(this.noteT); this.noteT = setTimeout(() => n.classList.remove('on'), 5000);
  }
  bindKeys() {
    addEventListener('keydown', (e) => {
      if (!window.__ready || typing(e) || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      const k = e.key;
      if (/^[12]$/.test(k)) { e.preventDefault(); this.typeYear(k); }
      else if (k === '[' || k === ',') { this.hold(); this.jump(this.app.clock.whole - 1); }
      else if (k === ']' || k === '.') { this.hold(); this.jump(this.app.clock.whole + 1); }
      else if (this.where === 'stands' && STEPS[e.code]) { e.preventDefault(); this.moveSeat(...STEPS[e.code]); }
      else if ((k === 'ArrowLeft' || k === 'ArrowRight') && this.where === 'outside') { e.preventDefault(); this.hold(); this.step(k === 'ArrowRight' ? 1 : -1); }
      else if (k === 'Escape' && this.where !== 'outside') this.go('outside');
      else if (k === ' ' && !document.activeElement?.closest('button, a')) { e.preventDefault(); if (this.playing) this.hold(); else this.play(); }
    });
  }
  // what the phone's back gesture closes
  layers() {
    const dlg = (id) => ({ id, el: () => $(id), open: () => $(id).open, close: () => $(id).close() });
    return [{ id: 'inside', open: () => this.where !== 'outside', close: () => this.go('outside') }, dlg('compareBox'), dlg('photoBox'), dlg('paperBox')];
  }

  // ------------------------------------------------------------ each frame --
  update(dt) {
    const { app } = this, cam = app.camera; this.weather(); this.replay.update(dt); if (this.tour) this.turn(dt); if (this.follow) this.keepUp(dt);
    // (a seat has the field before it: crowd.js, hides)
    if (this.where === 'stands' && this.anchor) { const [x, z] = this.middle(); SIGHT.uSee.value.copy(this.anchor); SIGHT.uPitch.value.set(x, z, this.gy, 0); } else SIGHT.uSee.value.x = 1e9;
    // (on foot, under the stands too, the eye has got used to the shade: more of its light is seen there than from outside)
    { const K = SKYVIS.uSkyK.value, w = this.where === 'round' && !app.fly ? 0.7 : 0.22; if (K.w !== w) K.w = app.STILL || Math.abs(w - K.w) < 0.01 ? w : K.w + (w - K.w) * Math.min(1, dt * 2.5); }
    // (where one can walk, worked out while nothing else is: standing there is then no wait. After the people on foot have their ways)
    if (this.where === 'outside' && !app.STILL && !this.playing && !app.clock.anim && !app.fly && this.ways.year !== app.clock.whole && (!this.crowd || app.strollers?.done)) { this.pickables(); this.ways.ahead(this.meshes, app.clock.whole, 3); }
    // the eye's angle: wider from a seat than of the model
    const want = this.where === 'outside' ? 50 : cam.aspect < 0.8 ? 78 : cam.aspect < 1.2 ? 68 : 60;
    if (Math.abs(this.fov - want) > 0.05) this.fov = app.STILL ? want : this.fov + (want - this.fov) * Math.min(1, dt * 3);
    if (this.zoom !== this.zoomTo) { this.zoom += (this.zoomTo - this.zoom) * (app.STILL ? 1 : Math.min(1, dt * 12)); if (Math.abs(this.zoom - this.zoomTo) < 0.002) this.zoom = this.zoomTo; }
    const fov = this.zoom === 1 ? this.fov : 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(rad(this.fov / 2)) / this.zoom));
    if (Math.abs(cam.fov - fov) > 1e-4) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (this.hoursTo !== undefined && Math.abs(this.hours - this.hoursTo) > 0.004) { this.hours += (this.hoursTo - this.hours) * Math.min(1, dt * 3.2); if (Math.abs(this.hours - this.hoursTo) < 0.01) this.hours = this.hoursTo; app.setTime(this.hours); }
    if (this.where === 'outside') { const d = cam.position.distanceTo(app.controls.target) / this.far, b = document.body.classList; if (d < 0.92) b.add('near'); else if (d > 0.96) b.remove('near'); }
    // the model turns slowly until it is touched; not on a phone or a slow computer, where a picture that stands still is
    // kept (keepStill, main.js) and one that turns, however slowly, is drawn whole every time
    if (!app.coarse && !app.slow && this.idle && this.where === 'outside' && !app.fly && !app.reducedMotion.matches) {
      const t = app.controls.target;
      cam.position.sub(t).applyAxisAngle(this._up ??= new THREE.Vector3(0, 1, 0), Math.min(dt, 0.1) * 0.045).add(t); cam.lookAt(t);
    }
    // seated while the stands change: the seat nearest to the one chosen
    if (this.where === 'stands' && this.reseat !== null && this.reseat !== undefined && !app.clock.anim && !app.fly && (this.reseat -= dt) <= 0) {
      this.reseat = null;
      const n = this.nearestSeat(this.anchor.clone().setY(this.anchor.y - EYE)), s = n && this.seeing(n);
      if (!s) { this.note(`No stands are drawn in ${app.clock.whole}: no source shows where any stood.`); this.go('outside'); }
      else this.slide = new THREE.Vector3(s[0], s[1] + EYE, s[2]);
    }
    if (this.slide && app.walk.seated) { app.walk.seated.lerp(this.slide, app.STILL ? 1 : 1 - Math.exp(-dt * 5)); app.walk.feet.copy(app.walk.seated); if (app.walk.seated.distanceTo(this.slide) < 0.01) this.slide = null; }
    this.keepAddress(dt);
  }
  // the address names the year and the place once they rest, so that it can be shared
  keepAddress(dt) {
    if (this.addrT === undefined || this.app.STILL || this.app.clock.anim || this.playing || document.body.classList.contains('scrubbing')) return;
    if ((this.addrT -= dt) > 0) return;
    if (this.where !== 'outside' && !this.app.walk.enabled) return;      // (on the way there: named on arrival)
    this.addrT = undefined;
    try {
      const u = new URL(location.href), y = this.app.clock.whole;
      u.searchParams.set('year', y);
      if (this.where === 'outside' || this.where === 'round') { u.searchParams.delete('at'); u.searchParams.delete('spot'); }
      else {
        const w = this.app.walk, p = this.where === 'stands' ? this.anchor.clone().setY(this.anchor.y - EYE) : w.feet, deg = THREE.MathUtils.radToDeg;
        u.searchParams.set('at', this.where);
        u.searchParams.set('spot', [p.x, p.y - this.gy, p.z, deg(Math.atan2(Math.sin(w.yaw), Math.cos(w.yaw))), deg(w.pitch)].map((v) => +v.toFixed(1)).join('~'));
      }
      if (u.href !== location.href) history.replaceState(history.state, '', u);
    } catch (e) { /* file:// */ }
  }
}

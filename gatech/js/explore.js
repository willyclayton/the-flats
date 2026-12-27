// The visitor's side of the page: the year, where one looks from, and what is pressed or tapped.
//
//   outside   the stadium as a model on its plinth (cutout.js): drag turns it, the wheel or a pinch zooms
//   stands    seated: tap any seat to sit in it; the year can change round it
//   field     standing on the grass: tap to walk there
//
// A year is reached by its change (the row at the foot: site.js MILESTONES), year by year, by dragging the
// numeral sideways, or by typing it. A change seen from outside brings the camera to the part that changed.
import * as THREE from 'three';
import { YEAR0, YEAR1, MILESTONES, stadiumName, holds } from './data/site.js';
import { GRANT_FIELD } from './data/stadium.js';
import { SKIES } from './data/skies.js';
import { seatsOf } from './crowd.js';
import { EDGE } from './cutout.js';
import { Ways } from './ways.js';
import { bindCompare } from './compare.js';
import { bindPhotos } from './photos.js';
import { typing } from '../../shared/engine/util.js';

export const HOURS = { day: 17.8, night: 20.5 };
const $ = (id) => document.getElementById(id), rad = THREE.MathUtils.degToRad, clamp = THREE.MathUtils.clamp;

// what each change is shown by: the part of the stadium (west, east, north, south, its height over the
// field), and where the camera stands (degrees: 0 south of it, 90 east) and how high it looks from.
// The others are shown by the whole of it.
const PARTS = {
  1925: [[94, 258, -56, 140, 14], 28, 38], 1947: [[84, 154, -64, 84, 20], 58, 26],
  1958: [[130, 226, -84, 4, 16], 18, 28], 1962: [[192, 262, -64, 86, 30], -58, 26], 1967: [[86, 154, -66, 84, 32], 58, 24],
  1986: [[108, 252, 44, 146, 16], 16, 34], 2003: [[92, 258, -140, 60, 30], 24, 32],
};
const WHOLE = [EDGE.x0, EDGE.x1, -132, 128, 24];
const STOPS = MILESTONES.filter((m) => !m.name);      // (the row of years)
const EYE = 1.2;      // (a seated spectator's eye over the step)

export class Explore {
  constructor(app, params) {
    this.app = app;
    this.where = 'outside'; this.token = 0; this.playing = 0; this.idle = !params.has('still');
    this.fov = app.camera.fov; this.seats = new WeakMap(); this.gy = app.terrain.heightAt(app.terrain.field.cx, app.terrain.field.cz);
    this.lift = 0; this.hours = app.sky.hours;
    this.ways = new Ways(app);
    // (round the stadium and under its stands: to the model's edge, but not through its walls)
    const W = app.walk.world, shut = W.blockedAt;
    W.blockedAt = (x, z) => shut?.(x, z) || (this.where === 'round' && !this.ways.free(x, z));
    W.addVolume({ id: 'slabs', inside: null, x0: EDGE.x0, x1: EDGE.x1, z0: EDGE.z0, z1: EDGE.z1, base: 0, range: (x, z) => (this.where === 'round' && !W.blockedAt(x, z) ? [this.ways.floor(x, z), Infinity] : null) });
    app.cfg.walkBounds = () => { if (this.where === 'round') return { x0: EDGE.x0 + 1, x1: EDGE.x1 - 1, z0: EDGE.z0 + 1, z1: EDGE.z1 - 1 }; const [x, z] = this.middle(); return { x0: x - 34, x1: x + 34, z0: z - 66, z1: z + 66 }; };
    this.buildStops(); this.bindYear(); this.bindTools(); this.bindModel(); this.bindKeys();
    this.compare = bindCompare(app, this); this.photos = bindPhotos(app, this);
    this.onYear(app.clock.year);
    app.clock.onRest = () => this.rested();
    this.resize(true);
    if (params.has('night')) this.setNight(true, true);
    if (params.has('crowd') || !params.has('still')) this.setCrowd(true);      // (a game is on when one arrives)
    const at = params.get('at');
    if (at === 'stands' || at === 'field') this.go(at, null, true);
    document.fonts?.ready.then(() => this.resize(this.where === 'outside' && this.idle));
  }

  // ------------------------------------------------------------ the year --
  buildStops() {
    this.stops = STOPS.map((m) => {
      const b = document.createElement('button');
      b.textContent = m.y;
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
      const v = parseInt(inp.value, 10);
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
    $('whatName').textContent = m.y === Y ? m.label : `${m.label} (${m.y})`;
    $('whatText').textContent = m.text;
    this.stops.forEach((b, i) => { if (i === on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    $('prev').disabled = Y <= YEAR0; $('next').disabled = Y >= YEAR1;
    this.meshes = null; this.addrT = 0.7;
    if (this.where === 'stands') this.reseat = 0.2;
  }
  // straight to a year, the camera left where it is
  jump(y) { this.app.clock.set(y); }
  // to a year, through the years between; from outside the camera goes to what changed
  goYear(y, { move = true } = {}) {
    const { app } = this, m = MILESTONES.find((q) => q.y === y), d = Math.abs(y - app.clock.year);
    this.idle = false; this.hint(false);
    if (app.STILL || app.reducedMotion.matches || d < 0.01) app.clock.set(y); else app.clock.animateTo(y, clamp(0.9 + d * 0.04, 1.1, app.coarse ? 1.6 : 2.6));
    if (move && this.where === 'outside' && m) { const f = PARTS[y] ? this.fit(...PARTS[y]) : this.home(); return app.flyTo(f.pos, f.target, 1700, { free: true }); }
    return Promise.resolve();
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
  // the years, change by change
  async play() {
    const me = this.playing = (this.plays = (this.plays || 0) + 1), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    this.syncPlay();
    let k = STOPS.findLastIndex((q) => q.y <= this.app.clock.whole) + 1;
    if (k >= STOPS.length) k = 0;
    for (; k < STOPS.length; k++) {
      this.goYear(STOPS[k].y);
      await wait(2700 + clamp(STOPS[k].text.length * 34, 1500, 5200));
      if (this.playing !== me) return;
    }
    this.playing = 0; this.syncPlay();
  }
  hold() { if (this.playing) { this.playing = 0; this.syncPlay(); } }
  syncPlay() { const b = $('play'), on = !!this.playing; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Stop' : 'Play the years'); b.querySelector('span').textContent = on ? 'Stop' : 'Play'; }

  // ----------------------------------------------------- the model's view --
  resize(home = false) {
    const cam = this.app.camera;
    this.lift = 0;
    const phone = innerWidth < 900, r = (id) => $(id).getBoundingClientRect();
    const t = phone ? r('title').bottom + 4 : innerHeight * 0.2, b = phone ? innerHeight - r('when').top + 4 : innerHeight - r('stops').top - 60;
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
  async go(where, at = null, now = false) {
    if (where === 'round') { this.pickables(); this.ways.reckon(this.meshes, this.app.clock.whole); const p = this.ways.near(at.x, at.z); if (!p) return; at = { x: p[0], z: p[1] }; }
    const { app } = this, { camera, controls } = app, cur = camera.position.clone();
    this.idle = false; this.hint(false); this.tip(null);
    let eye, look;
    if (where === 'stands') {
      const s = at || this.bestSeat();
      if (!s) { this.note(`No stands are drawn in ${app.clock.whole}: no source shows where any stood.`); return; }
      const [mx, mz] = this.middle();
      eye = new THREE.Vector3(s[0], s[1] + EYE, s[2]); look = new THREE.Vector3(mx, this.gy + 1, mz);
      this.anchor = eye.clone(); this.reseat = null; this.slide = null;
    } else if (where === 'field') {
      // (by itself: near one end, looking up the field to the stand that closes the other: the south one to 1985)
      const [mx, mz] = this.middle(), B = app.cfg.walkBounds(), way = app.clock.year < 1986 ? -1 : 1, x = clamp(at ? at.x : mx + 6, B.x0, B.x1), z = clamp(at ? at.z : mz + 36 * way, B.z0, B.z1);
      eye = new THREE.Vector3(x, app.terrain.heightAt(x, z) + 1.62, z);
      // (facing the way one looked from outside; else the length of the field)
      const f = at && this.where === 'outside' ? controls.target.clone().sub(cur).setY(0).normalize() : new THREE.Vector3(-0.22, 0, -way).normalize();
      look = eye.clone().addScaledVector(f, 30); look.y += 2.6;
    }
    if (where === 'round') {
      // (along the stands' side one is on, the way one looked)
      eye = new THREE.Vector3(at.x, this.ways.floor(at.x, at.z) + 1.62, at.z);
      const f = controls.target.clone().sub(cur), side = eye.x < 112 || eye.x > 242;
      if (this.app.state.mode === 'walk') app.camera.getWorldDirection(f);
      look = eye.clone().add(side ? new THREE.Vector3(0, 0, 30 * (Math.sign(f.z) || 1)) : new THREE.Vector3(30 * (Math.sign(f.x) || 1), 0, 0)); look.y += 1.2;
    }
    const me = ++this.token;
    this.where = where;
    document.body.classList.toggle('inside', where !== 'outside');
    for (const b of $('where').children) b.setAttribute('aria-pressed', String(b.dataset.at === where));
    app.setMode('orbit');
    this.addrT = 0;
    if (where === 'outside') {
      app.cut.open(false, now);
      const k = this.changeOf(app.clock.whole), m = MILESTONES[k], f = m.y === app.clock.whole && PARTS[m.y] && app.clock.whole !== YEAR1 ? this.fit(...PARTS[m.y]) : this.home();
      if (now) { camera.position.copy(f.pos); controls.target.copy(f.target); controls.update(); return; }
      await app.flyTo(f.pos, f.target, 1900, { free: true });
      return;
    }
    app.cut.open(true, now);
    const dir = look.clone().sub(eye).normalize(), yaw = Math.atan2(-dir.x, -dir.z), pitch = Math.asin(dir.y);
    if (!now) await app.flyTo(eye, eye.clone().addScaledVector(dir, 30), cur.distanceTo(eye) > 120 ? 2200 : 1100, { free: true });
    if (me !== this.token) return;
    if (where === 'stands') app.sitAt(eye, yaw, pitch);
    else app.walkFrom(eye.clone(), THREE.MathUtils.radToDeg(yaw), pitch);
  }

  // the stands of the year, each with its seats [x, y, z, ...] in a flat list
  shownStands() { return this.app.crowd.list().filter((s) => s.mesh.geometry.attributes.aRow?.array && this.app.crowd.shown(s.mesh)).map((s) => s.mesh); }
  seatsIn(mesh) {
    let l = this.seats.get(mesh);
    if (!l) { mesh.updateWorldMatrix(true, false); const q = seatsOf(mesh, 1); l = new Float32Array(q.length * 3); q.forEach((s, i) => l.set([s[0], s[1], s[2]], i * 3)); this.seats.set(mesh, l); }
    return l;
  }
  nearestSeat(p, reach = Infinity) {
    let best = null, bd = reach * reach;
    const box = new THREE.Box3();
    for (const m of this.shownStands()) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      m.updateWorldMatrix(true, false);
      const near = box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).distanceToPoint(p);
      if (near * near > bd) continue;
      const l = this.seatsIn(m);
      for (let i = 0; i < l.length; i += 3) { const d = (l[i] - p.x) ** 2 + (l[i + 1] - p.y) ** 2 + (l[i + 2] - p.z) ** 2; if (d < bd) { bd = d; best = [l[i], l[i + 1], l[i + 2]]; } }
    }
    return best;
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
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), app.camera);
    this.pickables();
    const hit = ray.intersectObjects(this.meshes, false)[0], [mx, mz] = this.middle();
    const g = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.gy), new THREE.Vector3());
    const onField = (p) => Math.abs(p.x - mx) < 28 && Math.abs(p.z - mz) < 60;
    if (hit && !(onField(hit.point) && hit.point.y < this.gy + 1)) {
      const land = app.terrain.heightAt(hit.point.x, hit.point.z);
      if (hit.point.y < land + 0.6 && this.onGround(hit.point)) return { at: 'round', point: hit.point };
      const s = this.nearestSeat(hit.point, app.crowd.seats.has(hit.object.material) ? 2.5 : 7);
      return s ? { at: 'stands', seat: s } : null;
    }
    if (g && onField(g)) return { at: 'field', point: g };
    // the ground: down the line of sight until it is under it
    const p = new THREE.Vector3(), reach = hit ? hit.distance : 900;
    for (let d = 1; d < reach; d += Math.max(0.4, d * 0.004)) { ray.ray.at(d, p); if (p.y <= app.terrain.heightAt(p.x, p.z)) return this.onGround(p) ? { at: 'round', point: p } : null; }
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
    dom.addEventListener('pointerdown', (e) => { touched(); this.tip(null); down = down || !e.isPrimary ? { off: true } : { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
    dom.addEventListener('wheel', touched, { passive: true });
    addEventListener('pointercancel', () => { down = null; });
    addEventListener('pointerup', (e) => {
      const d = down; if (e.isPrimary) down = null;
      if (!d || d.off || e.target !== dom || e.button || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || e.timeStamp - d.t > 600) return;
      const p = this.pick(e.clientX, e.clientY);
      if (!p) return;
      if (p.at !== 'stands' && p.at === this.where) { const w = this.app.walk; w.autoWalk([p.point], { speed: clamp(w.feet.distanceTo(p.point) / 5, 2.5, 9) }); return; }
      this.go(p.at, p.seat || p.point);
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
    $('crowd').addEventListener('click', () => this.setCrowd(!this.crowd));
    for (const b of $('where').children) b.addEventListener('click', () => { if (b.dataset.at !== this.where) this.go(b.dataset.at); });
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
    const h = $('hint');
    if (on) h.textContent = this.app.coarse ? 'Drag to turn it. Tap a seat to sit there.' : 'Drag to turn it, scroll to zoom. Click a seat to sit there.';
    h.classList.toggle('on', on);
  }
  note(text) {
    const n = $('note'); n.textContent = text; n.classList.add('on');
    clearTimeout(this.noteT); this.noteT = setTimeout(() => n.classList.remove('on'), 5000);
  }
  bindKeys() {
    addEventListener('keydown', (e) => {
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      const k = e.key;
      if (/^[12]$/.test(k)) { e.preventDefault(); this.typeYear(k); }
      else if (k === '[' || k === ',') { this.hold(); this.jump(this.app.clock.whole - 1); }
      else if (k === ']' || k === '.') { this.hold(); this.jump(this.app.clock.whole + 1); }
      else if ((k === 'ArrowLeft' || k === 'ArrowRight') && this.where !== 'field' && this.where !== 'round') { e.preventDefault(); this.hold(); this.step(k === 'ArrowRight' ? 1 : -1); }
      else if (k === 'Escape' && this.where !== 'outside') this.go('outside');
      else if (k === ' ' && !document.activeElement?.closest('button, a')) { e.preventDefault(); if (this.playing) this.hold(); else this.play(); }
    });
  }
  // what the phone's back gesture closes
  layers() {
    const dlg = (id) => ({ id, el: () => $(id), open: () => $(id).open, close: () => $(id).close() });
    return [{ id: 'inside', open: () => this.where !== 'outside', close: () => this.go('outside') }, dlg('compareBox'), dlg('photoBox')];
  }

  // ------------------------------------------------------------ each frame --
  update(dt) {
    const { app } = this, cam = app.camera; this.weather();
    // the eye's angle: wider from a seat than of the model
    const want = this.where === 'outside' ? 50 : cam.aspect < 0.8 ? 78 : cam.aspect < 1.2 ? 68 : 60;
    if (Math.abs(this.fov - want) > 0.05) { this.fov = app.STILL ? want : this.fov + (want - this.fov) * Math.min(1, dt * 3); cam.fov = this.fov; cam.updateProjectionMatrix(); }
    if (this.hoursTo !== undefined && Math.abs(this.hours - this.hoursTo) > 0.004) { this.hours += (this.hoursTo - this.hours) * Math.min(1, dt * 3.2); if (Math.abs(this.hours - this.hoursTo) < 0.01) this.hours = this.hoursTo; app.setTime(this.hours); }
    if (this.where === 'outside') { const d = cam.position.distanceTo(app.controls.target) / this.far, b = document.body.classList; if (d < 0.92) b.add('near'); else if (d > 0.96) b.remove('near'); }
    // the model turns slowly until it is touched, and while the years play; not on a phone or a slow computer, where a picture that stands still is
    // kept (keepStill, main.js) and one that turns, however slowly, is drawn whole every time
    if (!app.coarse && !app.slow && (this.idle || this.playing) && this.where === 'outside' && !app.fly && !app.reducedMotion.matches) {
      const t = app.controls.target;
      cam.position.sub(t).applyAxisAngle(this._up ??= new THREE.Vector3(0, 1, 0), Math.min(dt, 0.1) * 0.045).add(t); cam.lookAt(t);
    }
    // seated while the stands change: the seat nearest to the one chosen
    if (this.where === 'stands' && this.reseat !== null && this.reseat !== undefined && !app.clock.anim && !app.fly && (this.reseat -= dt) <= 0) {
      this.reseat = null;
      const s = this.nearestSeat(this.anchor.clone().setY(this.anchor.y - EYE));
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
    this.addrT = undefined;
    try {
      const u = new URL(location.href), y = this.app.clock.whole;
      u.searchParams.set('year', y);
      if (this.where === 'outside' || this.where === 'round') u.searchParams.delete('at'); else u.searchParams.set('at', this.where);
      if (u.href !== location.href) history.replaceState(history.state, '', u);
    } catch (e) { /* file:// */ }
  }
}

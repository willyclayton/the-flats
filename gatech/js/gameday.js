// Game day: two teams at a play on the field, the officials, the benches, the vendors in the aisles and the noise. On or off
// with the button. The plays and the dress of each year are data (data/plays.js); how they move is plays.js, the figures players.js.
import * as THREE from 'three';
import { loadHumans, peopleData } from './humans.js';
import { Side } from './players.js';
import { POSE, N, P, run, blend } from './motion.js';
import { work, STATES, STEP, RATE } from './plays.js';
import { playsOf } from './data/plays.js';
import { kitsOf, OFFICIALS, VENDOR, COACH, CHEER } from './data/kits.js';
import { CROWD } from './stadium.js';

const YD = 0.9144, S0 = 2.6, REST = 3.2, BACK = 7.5, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const rnd = (i) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const A = new Float32Array(N), B = new Float32Array(N), C = new Float32Array(N), LEGS = [0, 1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 17, 18];

function ballMesh(year) {
  // (the ball of the years before the forward pass changed it was rounder: 1912, 1929 and 1934 made it slimmer)
  const w = year < 1912 ? 0.118 : year < 1929 ? 0.108 : year < 1934 ? 0.096 : 0.0855, g = new THREE.SphereGeometry(1, 24, 16).rotateX(Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), r = Math.hypot(p.getX(i), p.getY(i)) || 1, q = Math.pow(Math.max(0, 1 - Math.abs(z) ** 1.75), 0.72) * w; p.setXYZ(i, p.getX(i) / r * q, p.getY(i) / r * q, z * 0.141); }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0x5a2c17, roughness: 0.55 });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <map_fragment>', 'if (vB.y > 0.03 && abs(vB.x) < 0.006 && abs(vB.z) < 0.055 || vB.y > 0.03 && abs(vB.x) < 0.016 && abs(vB.z) < 0.05 && fract(vB.z * 80.0) < 0.35 || vB.y > 0.0 && abs(abs(vB.z) - 0.082) < 0.011) diffuseColor.rgb = vec3(0.8);'); };
  const b = new THREE.Mesh(g, m); b.castShadow = true; b.name = 'ball'; b.raycast = () => {}; return b;
}

export class GameDay {
  constructor(app) { this.app = app; this.on = false; this.t = 0; this.group = new THREE.Group(); this.group.name = 'game'; app.scene.add(this.group); this.key = ''; this.sides = {}; this.small = !!app.coarse; this.now = 0; this.cast = !app.coarse && app.quality === 'high'; this.spots(); }
  start() { this.on = true; loadHumans(this.small); this.noise ??= new Noise(); this.noise.on(!this.app.STILL); }
  stop() { this.on = false; this.group.visible = false; this.noise?.on(false); CROWD.uJoy.value = 0; }
  clear() { for (const k in this.sides) this.sides[k].dispose(); this.sides = {}; if (this.ball) { this.group.remove(this.ball); this.ball.geometry.dispose(); this.ball.material.dispose(); this.ball = null; } }
  // the year's plays, and those who play them
  setUp(year) {
    this.clear(); const L = this.plays = playsOf(year), K = kitsOf(year, L[0]);
    this.year = year; this.worked = []; this.i = 0; this.t = 0;
    const w0 = this.film(0), man = (m, i) => ({ num: K.numbers === false ? -1 : m.num, skin: K.whiteOnly ? 0.35 + rnd(i) * 0.02 : rnd(i * 3 + m.side * 7 + 1), big: m.big, tall: 5.95 + m.big * 0.3 + rnd(i + 5) * 0.35 });
    // (a side is dressed by which has the ball: Tech, or the visitors)
    const kits = [K.tech, K.guests];
    for (const s of [0, 1]) this.sides[s] = new Side(this.group, kits[s], w0.men.slice(0, 11).map(man), { shadow: this.cast });
    const nB = this.small ? 9 : 26, bench = (s) => Array.from({ length: nB }, (_, i) => ({ num: K.numbers === false ? -1 : 1 + Math.floor(rnd(i * 7 + s * 50) * 98), skin: K.whiteOnly ? 0.35 : rnd(i * 5 + s), big: rnd(i + s * 9) > 0.6 ? 1 : 0, tall: 5.9 + rnd(i * 2 + s) * 0.5 }));
    for (const s of [0, 1]) this.sides['b' + s] = new Side(this.group, kits[s], bench(s), { shadow: this.cast });
    this.sides.o = new Side(this.group, OFFICIALS(year), Array.from({ length: year < 1955 ? 4 : year < 1978 ? 6 : year < 2013 ? 7 : 8 }, (_, i) => ({ skin: K.whiteOnly ? 0.35 : rnd(i + 70), tall: 5.9 })), { shadow: this.cast });
    this.sides.c = new Side(this.group, COACH(year), Array.from({ length: this.small ? 2 : 8 }, (_, i) => ({ skin: K.whiteOnly ? 0.35 : rnd(i + 80), tall: 5.9 })), { shadow: false });
    const ch = CHEER(year); if (ch) this.sides.y = new Side(this.group, ch, Array.from({ length: year < 1959 ? 5 : this.small ? 6 : 10 }, (_, i) => ({ skin: K.whiteOnly ? 0.6 : rnd(i + 120), tall: year < 1959 ? 5.9 : 5.5 })), { shadow: this.cast });
    this.lanes = this.aisles(); this.sides.v = new Side(this.group, VENDOR(year), this.lanes.map((_, i) => ({ skin: rnd(i + 90), tall: 5.7 })), { shadow: false });
    this.group.add(this.ball = ballMesh(year));
    this.ground = this.app.explore.gy; this.mid = this.app.explore.middle(year);
  }
  // soft shade on the grass under each man: all he has on a phone and under the floodlights, a touch of it in the sun
  spots() {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { k: { value: 0.4 } }, vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 q; uniform float k; void main() { float d = dot(q, q); if (d > 1.0) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, k * (1.0 - d) * (1.0 - d)); }' });
    const s = this.spot = new THREE.InstancedMesh(g, m, 140); s.frustumCulled = false; s.raycast = () => {}; s.name = 'shade'; s.renderOrder = 1; this.group.add(s);
  }
  shade() {
    const s = this.spot, sun = this.app.sky.sunDir, day = sun.y > 0.06, live = this.cast && day, l = day && !live ? Math.min(2.6, Math.hypot(sun.x, sun.z) / sun.y * 1.5) : 0, a = Math.atan2(sun.x, sun.z), M = this.m4 ??= new THREE.Matrix4(), e = this.eu ??= new THREE.Euler(), sc = this.sc ??= new THREE.Vector3(); let n = 0;
    for (const k of ['0', '1', 'o', 'b0', 'b1', 'c', 'y']) { const G = this.sides[k]; if (G) for (const m of G.M) if (n < 140) { const p = m.elements; M.makeRotationFromEuler(e.set(0, a, 0)).scale(sc.set(1.05, 1, 1.05 + l)).setPosition(p[12] - Math.sin(a) * l / 2, this.ground + 0.045, p[14] - Math.cos(a) * l / 2); s.setMatrixAt(n++, M); } }
    s.count = n; s.instanceMatrix.needsUpdate = true; s.material.uniforms.k.value = live ? 0.28 : day ? 0.6 : 0.42;
  }
  film(i) { return this.worked[i] ??= work(this.plays[i].play); }
  // the aisles the vendors work: up the stand through its steps, read off the seats' own rule
  aisles() {
    const ex = this.app.explore, out = [];
    for (const m of ex.shownStands()) {
      const l = ex.seatsIn(m); if (l.length < 900) continue;
      // (rows by height; in the middle rows, the widest gap between neighbours nearest the stand's own middle)
      const rows = new Map(); for (let i = 0; i < l.length; i += 3) { const k = Math.round(l[i + 1] * 20); (rows.get(k) || rows.set(k, []).get(k)).push([l[i], l[i + 1], l[i + 2]]); }
      const R = [...rows.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]).filter((r) => r.length > 12); if (R.length < 8) continue;
      for (let q = 0; q < 3; q++) {
        const way = []; let near = null;
        for (const r of R.slice(1, 24)) {
          const along = Math.abs(r[0][0] - r.at(-1)[0]) > Math.abs(r[0][2] - r.at(-1)[2]) ? 0 : 2; r.sort((a, b) => a[along] - b[along]); near ??= r[Math.floor(r.length * (0.22 + q * 0.27 + rnd(out.length) * 0.08))];
          let best = null, bd = 1e9; for (let i = 1; i < r.length; i++) { const g = Math.hypot(r[i][0] - r[i - 1][0], r[i][2] - r[i - 1][2]); if (g < 0.9 || g > 3.4) continue; const x = (r[i][0] + r[i - 1][0]) / 2, z = (r[i][2] + r[i - 1][2]) / 2, d = Math.hypot(x - near[0], z - near[2]); if (d < bd) { bd = d; best = [x, r[i][1], z]; } }
          if (!best || (way.length && bd > 2.5)) { if (way.length > 5) break; way.length = 0; if (best && bd < 14) { way.push(best); near = best; } continue; }
          way.push(best); near = best;
        }
        if (way.length > 6 && !out.some((o) => Math.hypot(o[0][0] - way[0][0], o[0][2] - way[0][2]) < 6)) out.push(way);
      }
    }
    return out.slice(0, this.small ? 5 : 14);
  }
  // a figure's pose in a state st, `age` seconds into it, f his stride, v feet a second
  stance(out, st, age, f, v, carry, i, now) {
    const s = STATES[st];
    if (s === 'run') run(out, f, v, { carry });
    else if (s === 'block') { out.set(POSE.block); run(C, f + now * 1.9 * (v < 4 ? 1 : 0), 7); for (const k of [11, 12, 13, 14, 15, 16, 17, 18]) out[k] = C[k] * 0.62 + POSE.block[k] * 0.38; }
    else if (s === 'prone') { blend(out, POSE.dive, POSE.prone, sm(age / 0.22)); }
    else if (s === 'cheer') { out.set(POSE.cheer); out[P.up] = Math.max(0, Math.sin(now * 6 + i)) * 0.5; }
    else { out.set(POSE[s] || POSE.stand); const b = Math.sin(now * 1.7 + i * 1.9); out[P.cp] += 0.012 * b; out[P.hy] += 0.012 * b; out[P.ny] += 0.16 * Math.sin(now * 0.37 + i * 2.3); }
    return out;
  }
  update(dt) {
    const { app } = this, year = app.clock.whole; if (!this.on) return;
    if (!peopleData()) { this.group.visible = false; return; }
    // (while the years run nobody is on the field)
    if (app.clock.anim) { this.group.visible = false; this.key = ''; return; }
    if (this.key !== String(year)) { this.key = String(year); this.setUp(year); if (this.plays[0].note) app.explore.note(this.plays[0].note); }
    this.group.visible = true; this.t += dt; this.now += dt; this.dt = Math.max(dt, 1e-3); this.draw();
  }
  // the state at a moment of the round: set, the play, the end of it, and the walk back
  draw() {
    const pl = this.plays[this.i], W = this.film(this.i), round = S0 + W.T + REST + BACK; if (this.t > round) { this.t -= round; this.i = (this.i + 1) % this.plays.length; return this.draw(); }
    const { app } = this, now = this.now, t = this.t - S0, eye = app.camera.position, D = pl.dir ?? 1, [mx, mz] = this.mid, gy = this.ground + 0.02, V = this.v ??= new Float32Array(N);
    const wx = (x) => mx - D * (x + (pl.x ?? 0)) * YD, wz = (y) => mz + D * (pl.los + y) * YD, yaw = (h) => Math.atan2(-D * Math.sin(h), D * Math.cos(h));
    const q = clamp(t, 0, W.T) * RATE, k0 = Math.min(W.n, Math.floor(q)), k1 = Math.min(W.n, k0 + 1), k = q - k0, b0 = k0 * 6, bs = W.ball[b0], back = t - W.T - REST, next = this.film((this.i + 1) % this.plays.length), np = this.plays[(this.i + 1) % this.plays.length];
    const off = pl.offence === 'guests' ? 1 : 0, noff = np.offence === 'guests' ? 1 : 0; let carrier = null;
    W.men.forEach((m, i) => {
      const f = m.f, a = k0 * STEP, b = k1 * STEP, side = m.side ^ off, s = this.sides[side], j = i % 11; let x = f[a] + (f[b] - f[a]) * k, y = f[a + 1] + (f[b + 1] - f[a + 1]) * k, dh = f[b + 2] - f[a + 2]; dh -= Math.round(dh / 6.283185) * 6.283185;
      let h = f[a + 2] + dh * k, v = (f[a + 3] + (f[b + 3] - f[a + 3]) * k) * 3, stride = f[a + 4] + (f[b + 4] - f[a + 4]) * k; const st = f[a + 5], age = f[a + 6] + k / RATE + Math.max(0, t - W.T), has = bs === 0 && W.ball[b0 + 1] === i;
      s.who[j].num = s.who[j].num < 0 ? -1 : m.num; s.who[j].big = m.big;
      let X = wx(x), Z = wz(y), Y = yaw(h);
      this.stance(V, st, age, stride, v, has ? 1 : 0, i, now);
      if (age < 0.28 && t < W.T) { this.stance(B, f[a + 7], 1, stride, v, has ? 1 : 0, i, now); blend(V, B, V, sm(age / 0.28)); }
      if (back > -1.4) {
        // up, and back to the line for the next one: whoever will play his part from there
        const e = next.men.findIndex((o) => (o.side ^ noff) === side && o.i % 11 === j), g = next.men[e], D2 = np.dir ?? 1, tx = mx - D2 * (g.f[0] + (np.x ?? 0)) * YD, tz = mz + D2 * (np.los + g.f[1]) * YD, late = rnd(i) * 1.1, u = clamp((back - late) / (BACK - 2.1), 0, 1), du = sm(u), d = Math.hypot(tx - X, tz - Z), sp = d / (BACK - 2.1) * 3.28 * 6 * u * (1 - u), go = Math.atan2(tx - X, tz - Z);
        X += (tx - X) * du; Z += (tz - Z) * du; run(A, d * 3.28 * du / 8.2 + i * 0.3, clamp(sp, 0, 16)); blend(V, V, A, sm((back + 1.4 - late * 0.5) / 1.2));
        let turn = go - Y; turn -= Math.round(turn / 6.283185) * 6.283185; Y += turn * sm(back * 1.6 - late); if (u > 0.9) { let r = Math.atan2(-D2 * Math.sin(g.f[2]), D2 * Math.cos(g.f[2])) - Y; r -= Math.round(r / 6.283185) * 6.283185; Y += r * sm((u - 0.9) * 10); }
        this.stance(B, g.f[5], 1, 0, 0, 0, i, now); blend(V, V, B, sm((back - (BACK - 1.1 - late * 0.4)) / 0.8));
      }
      s.set(j, V, X, gy, Z, Y); if (has) carrier = [s, j];
    });
    // the ball
    const ball = this.ball, c0 = W.men[2], hand = carrier && carrier[0].hands[carrier[1]];
    if (t <= 0.02 || back > BACK - 2.2) { const n = back > 0 ? next : W, p2 = back > 0 ? np : pl, D2 = p2.dir ?? 1; ball.position.set(mx - D2 * (n.men[2].x * 0 + (p2.x ?? 0)) * YD, gy + 0.1, mz + D2 * p2.los * YD); ball.rotation.set(0, 0, 0); }
    else if (bs === 1) { const g = (o) => W.ball[b0 + o] + (W.ball[k1 * 6] === 1 ? (W.ball[k1 * 6 + o] - W.ball[b0 + o]) * k : 0); const x = wx(g(1)), z = wz(g(2)), y = gy + g(3) * YD, dx = x - ball.position.x, dy = y - ball.position.y, dz = z - ball.position.z; ball.position.set(x, y, z); ball.rotation.set(W.ball[b0 + 5] ? now * 14 : -Math.atan2(dy, Math.hypot(dx, dz) || 1), yaw(W.ball[b0 + 4]), 0, 'YXZ'); }
    else if (hand) { const st = STATES[W.men[W.ball[b0 + 1]].f[k0 * STEP + 5]], two = ['under', 'gun', 'reach', 'basket', 'hold'].includes(st); ball.position.copy(hand[1]); if (two) ball.position.lerp(hand[0], 0.5); else if (st === 'run') ball.position.y += 0.05; ball.rotation.set(-0.5, yaw(W.men[W.ball[b0 + 1]].f[k0 * STEP + 2]), 0, 'YXZ'); if (ball.position.y < gy + 0.1) ball.position.y = gy + 0.1; }
    else if (bs === 2 && !carrier) { ball.position.set(wx(W.ball[b0 + 2]), gy + 0.1, wz(W.ball[b0 + 3])); }
    // officials: round the ball, a little late
    const bz = clamp((ball.position.z - mz) / YD, -52, 52), bx = clamp((ball.position.x - mx) / YD, -24, 24), l0 = D * pl.los, over = t > 0 ? (bz - l0) * 0.85 : 0, sig = pl.score && t > W.T - 1.4 && back < 0.5;
    this.oz = this.oz === undefined || Math.abs(over - this.oz) > 40 ? over : this.oz + clamp(over - this.oz, -8.2 * this.dt, 8.2 * this.dt);
    [[7, -12], [1, 6.5], [-27.6, 0.2], [27.6, 0.2], [-25, 20], [25, 20], [2, 27], [-6, -12]].slice(0, this.sides.o.n).forEach(([ox, oy], i) => {
      const x = mx + clamp(ox + (Math.abs(ox) < 20 ? bx * 0.25 : 0), -28.5, 28.5) * YD, z = mz + clamp(l0 + D * oy + this.oz, -58, 58) * YD, O = this.off0 ??= [], p = O[i] ?? [x, z, 0], dx = x - p[0], dz = z - p[1], v = Math.hypot(dx, dz) / this.dt * 3.28; p[2] += Math.hypot(dx, dz) * 3.28 / 9; O[i] = [x, z, p[2]];
      if (sig && i < 4) V.set(POSE.signal); else if (v > 2 && v < 40) run(V, p[2], Math.min(v, 18)); else this.stance(V, STATES.indexOf(i === 1 ? 'handsOnKnees' : i % 3 ? 'stand' : 'hips'), 1, 0, 0, 0, i + 40, now);
      this.sides.o.set(i, V, x, gy, z, Math.atan2(ball.position.x - x, ball.position.z - z));
    });
    // the benches: Tech's on one side, the guests' on the other (which had which is not known here), looking on
    const joy = this.joy(pl, t, W, back);
    for (const s of [0, 1]) for (const key of ['b' + s, 'c']) {
      const G = this.sides[key], n = key === 'c' ? G.n / 2 : G.n, w = s ? 1 : -1, glad = joy * (s === (pl.glad === 'guests' ? 1 : 0) ? 1 : 0);
      for (let i = 0; i < n; i++) { const e = key === 'c' ? i + s * n : i, r = rnd(i * 3 + s * 31 + (key === 'c' ? 500 : 0)), x = mx + w * (key === 'c' ? 26.7 : 28 + rnd(i * 11 + s) * 2.4) , z = mz + ((i + 0.5 + (r - 0.5) * 1.1) / n - 0.5) * 42; this.stance(V, STATES.indexOf(r < 0.35 ? 'hips' : r < 0.5 ? 'handsOnKnees' : r < 0.6 ? 'knee' : 'stand'), 1, 0, 0, 0, i * 3 + s * 11, now); if (key !== 'c' && r > 0.6 && r < 0.75) V.set(POSE.fold); if (glad > 0.05) { this.stance(B, STATES.indexOf('cheer'), 1, 0, 0, 0, i + s * 9, now); blend(V, V, B, clamp(glad * 2 - r, 0, 1)); } G.set(e, V, x, gy, z, Math.atan2(ball.position.x - x, ball.position.z - z)); }
    }
    // those who lead the cheers, before Tech's stand and facing it
    const Y = this.sides.y; if (Y) for (let i = 0; i < Y.n; i++) {
      const c = Math.floor(now / 5.2 + i * 0) % 3, b = now * 5.4, a = Math.sin(b), glad = joy > 0.15; this.stance(V, STATES.indexOf(glad || c === 1 ? 'cheer' : 'hips'), 1, 0, 0, 0, glad ? i : 0, now);
      if (!glad && c !== 1) blend(V, V, POSE.cheer, sm(0.5 + 0.5 * a) * (c ? 0.55 : 0.9)); V[P.hy] -= 0.1 * Math.max(0, a);
      Y.set(i, V, mx - 31.2 - 0.5 * (i % 2), gy, mz + (i - (Y.n - 1) / 2) * 1.9, -Math.PI / 2);
    }
    // the vendors: up an aisle, a stop to call and to sell, and down again
    this.lanes.forEach((L, i) => {
      const pace = 0.42, len = L.length - 1, tt = now * pace + i * 7.3, per = len * 2 + 8, u = tt % per, stop = (a) => { const s = Math.floor(a / 4), r = a / 4 - s; return (s + sm(clamp(r * 1.8, 0, 1))) * 4; }, up = u < len + 4, r0 = clamp(up ? stop(u) : len - stop(u - len - 4), 0, len), a = Math.min(len - 1, Math.floor(r0)), g = r0 - a, p = L[a], q2 = L[a + 1], step = sm(clamp((g - 0.2) / 0.5, 0, 1));
      const was = (this.vend ??= [])[i] ?? r0, moving = Math.abs(r0 - was) > 0.0005; this.vend[i] = r0; const x = p[0] + (q2[0] - p[0]) * g, z = p[2] + (q2[2] - p[2]) * g, y = p[1] + (q2[1] - p[1]) * step;
      if (moving) { run(V, r0 * 0.5, 4.5); for (const e of [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]) V[e] = POSE.tray[e]; V[P.cp] = 0; } else { this.stance(V, 0, 1, 0, 0, 0, i, now); blend(V, POSE.tray, POSE.hawk, sm(Math.sin(now * 0.8 + i) * 2)); }
      const out = Math.atan2(L[0][0] - L[len][0], L[0][2] - L[len][2]);
      this.sides.v.set(i, V, x, y, z, moving ? out + (up ? Math.PI : 0) : out + 0.5 * Math.sin(now * 0.3 + i));
    });
    const near = this.small ? 11 : 34; for (const k in this.sides) this.sides[k].end(eye, near * (k === 'v' || k[0] === 'b' ? 0.6 : 1));
    this.shade(); CROWD.uJoy.value = joy; this.noise?.set(joy, t > -0.2 && t < W.T ? 1 : 0, t, pl);
  }
  // how glad the place is: rising as the play breaks, and dying away
  joy(pl, t, W, back) { const a = pl.play.rise ?? 1.5, z = W.T; return t < a ? 0 : clamp((t - a) / Math.max(0.6, z - a - 0.8), 0, 1) * (back > -1 ? clamp(1 - (back + 1) / 4, 0, 1) : 1) * (pl.big ?? 0.45); }
}

// The noise of a full stadium, made here from filtered noise (no recording is played): a murmur that swells with the play,
// and the whistle at the end of it
class Noise {
  on(yes) {
    if (yes && !this.c) {
      try { const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), len = c.sampleRate * 6, b = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let p = 0; for (let i = 0; i < len; i++) { p = p * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = p * (0.8 + 0.2 * Math.sin(i / c.sampleRate * 2 * Math.PI * (ch ? 1 / 2 : 1 / 3))); } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[len - 4000 + i] * (1 - k); } }
        const out = this.out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
        this.g = [[420, 0.7], [900, 0.8], [1900, 0.9]].map(([f, q]) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 6 - 4000 / c.sampleRate; s.playbackRate.value = 0.9 + Math.random() * 0.2; const w = c.createBiquadFilter(); w.type = 'bandpass'; w.frequency.value = f; w.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(w).connect(g).connect(out); s.start(); return g; });
        document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else if (this.live) c.resume(); });
      } catch (e) { this.c = null; return; }
    }
    this.live = yes; if (!this.c) return;
    if (yes) this.c.resume(); this.out.gain.setTargetAtTime(yes ? 0.55 : 0, this.c.currentTime, 0.4); if (!yes) setTimeout(() => { if (!this.live) this.c.suspend(); }, 1800);
  }
  set(joy, playing, t, pl) {
    if (!this.c || !this.live) return; const n = this.c.currentTime, near = [0.30 + 0.12 * playing + 0.7 * joy, 0.12 + 0.08 * playing + 0.9 * joy, 0.03 + 0.55 * joy * joy]; this.g.forEach((g, i) => g.gain.setTargetAtTime(near[i], n, 0.35));
    const w = pl.play.whistle ?? pl.play.time - 3; if (this.was !== undefined && this.was < w && t >= w) this.whistle(); this.was = t;
  }
  whistle() { const c = this.c, n = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(0.09, n + 0.02); g.gain.setValueAtTime(0.09, n + 0.35); g.gain.linearRampToValueAtTime(0, n + 0.45); g.connect(this.out); const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 38; a.gain.value = 160; l.connect(a); for (const f of [2850, 3110]) { const o = c.createOscillator(); o.frequency.value = f; a.connect(o.frequency); o.connect(g); o.start(n); o.stop(n + 0.5); } l.start(n); l.stop(n + 0.5); }
}

// Game day: two teams at a play on the field, the officials, the benches, the vendors in the aisles and the noise. On or off
// with the button. The plays and the dress of each year are data (data/plays.js); how they move is plays.js, the figures players.js.
import * as THREE from 'three';
import { loadHumans, peopleData } from './humans.js';
import { Side } from './players.js';
import { POSE, N, P, run, blend } from './motion.js';
import { work, working, setOf, bench, scene, figure, state, STATES, RATE } from './plays.js';
import { playsOf } from './data/plays.js';
import { kitsOf, OFFICIALS, VENDOR, COACH, CHEER } from './data/kits.js';
import { CROWD } from './stadium.js';
import { buildSideline } from './sideline.js';

const YD = 0.9144, FT = 0.3048, S0 = 2.6, REST = 3.2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const rnd = (i) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const B = new Float32Array(N), V = new Float32Array(N), REL = {}, ZED = new THREE.Vector3(0, 0, 1), ID = Object.fromEntries(STATES.map((k, i) => [k, i]));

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
  constructor(app) { this.app = app; this.on = false; this.t = 0; this.group = new THREE.Group(); this.group.name = 'game'; app.scene.add(this.group); this.key = ''; this.sides = {}; this.small = !!app.coarse; this.now = 0; this.v1 = new THREE.Vector3(); this.q1 = new THREE.Quaternion(); this.cast = !app.coarse && app.quality === 'high'; this.spots(); this.m5 = new THREE.Matrix4(); const c = this.cups = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.036, 0.027, 0.085, 8), new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.8 }), 12); c.count = 0; c.frustumCulled = false; c.raycast = () => {}; this.group.add(c); }
  start() { this.on = true; loadHumans(this.small); this.noise ??= new Noise(); this.noise.on(!this.app.STILL); }
  stop() { this.on = false; this.sideline?.show(0, false); this.group.visible = false; this.noise?.on(false); CROWD.uJoy.value = 0; }
  clear() { for (const k in this.sides) this.sides[k].dispose(); this.sides = {}; if (this.ball) { this.group.remove(this.ball); this.ball.geometry.dispose(); this.ball.material.dispose(); this.ball = null; } }
  // the year's plays, and those who play them
  setUp(year) {
    this.clear(); const L = this.plays = playsOf(year), K = kitsOf(year, L[0]);
    this.year = year; this.worked = []; this.next = null; this.i = 0; this.t = 0;
    this.set = setOf(year); const w0 = this.first = work(this.plays, 0, this.set), white = (i) => 0.35 + rnd(i) * 0.02;
    // (a side is dressed by which has the ball: Tech, or the visitors)
    const kits = [K.tech, K.guests]; this.bare = K.numbers === false;
    for (const s of [0, 1]) this.sides[s] = new Side(this.group, kits[s], Array.from({ length: 11 }, (_, j) => { const m = w0.men.find((o) => o.side < 2 && o.team === s && o.j === j); return { num: this.bare ? -1 : m.num, skin: K.whiteOnly ? white(j) : rnd(j * 3 + s * 7 + 1), big: m.big, tall: m.tall }; }), { shadow: this.cast });
    const nB = this.small ? 9 : 26, squad = (s) => Array.from({ length: nB }, (_, i) => ({ num: this.bare ? -1 : 1 + Math.floor(rnd(i * 7 + s * 50) * 98), skin: K.whiteOnly ? 0.35 : rnd(i * 5 + s), big: rnd(i + s * 9) > 0.6 ? 1 : 0, tall: 5.9 + rnd(i * 2 + s) * 0.5 }));
    for (const s of [0, 1]) this.sides['b' + s] = new Side(this.group, kits[s], squad(s), { shadow: this.cast });
    this.sides.o = new Side(this.group, OFFICIALS(year), Array.from({ length: this.set.crew }, (_, i) => ({ skin: K.whiteOnly ? 0.35 : rnd(i + 70), tall: 5.9, big: i % 3 === 1 ? 0.3 : 0 })), { shadow: this.cast });
    this.sides.c = new Side(this.group, COACH(year), Array.from({ length: this.small ? 2 : 8 }, (_, i) => ({ skin: K.whiteOnly ? 0.35 : rnd(i + 80), tall: 5.9 })), { shadow: false });
    const ch = CHEER(year); if (ch) this.sides.y = new Side(this.group, ch, Array.from({ length: year < 1959 ? 5 : this.small ? 6 : 10 }, (_, i) => ({ skin: K.whiteOnly ? 0.6 : rnd(i + 120), tall: year < 1959 ? 5.9 : 5.5 })), { shadow: this.cast });
    this.lanes = this.aisles(); this.sides.v = new Side(this.group, VENDOR(year), this.lanes.map((_, i) => ({ skin: rnd(i + 90), tall: 5.7 })), { shadow: false });
    this.group.add(this.ball = ballMesh(year));
    this.ground = this.app.explore.gy; this.mid = this.app.explore.middle(year);
  }
  // soft shade on the grass under each man: a dark place under each foot that is down, one under his trunk (the nearer the ground the
  // darker), and round him what light his body keeps off: nearly all he has on a phone and under the floodlights
  spots() {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, vertexShader: 'varying vec3 q; void main() { q = vec3(uv * 2.0 - 1.0, instanceMatrix[1][1]); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 q; void main() { float d = dot(q.xy, q.xy); if (d > 1.0) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, q.z * (1.0 - d) * (1.0 - d)); }' });
    const s = this.spot = new THREE.InstancedMesh(g, m, 480); s.frustumCulled = false; s.raycast = () => {}; s.name = 'shade'; s.renderOrder = 4; this.group.add(s);
  }
  // (the strength goes in the matrix, as the height of a thing that has none)
  shade() {
    const s = this.spot, sun = this.app.sky.sunDir, eye = this.app.camera.position, day = sun.y > 0.06, live = this.cast && day, l = day && !live ? Math.min(2.6, Math.hypot(sun.x, sun.z) / sun.y * 1.5) : 0, a = Math.atan2(sun.x, sun.z), M = this.m4 ??= new THREE.Matrix4(), y = this.ground + 0.045, K = live ? 0.26 : day ? 0.55 : 0.42; let n = 0;
    const put = (x, z, w, h, turn, k) => { if (n >= 480) return; const c = Math.cos(turn), q = Math.sin(turn); M.set(c * w, 0, q * h, x, 0, k, 0, y, -q * w, 0, c * h, z, 0, 0, 0, 1); s.setMatrixAt(n++, M); };
    for (const k of ['0', '1', 'o', 'b0', 'b1', 'c', 'y']) { const G = this.sides[k]; if (G) for (let i = 0; i < G.n; i++) {
      const p = G.M[i].elements, [fl, fr, hip] = G.feet[i], turn = Math.atan2(p[8], p[10]), low = clamp(1 - hip.w / 0.8, 0, 1); put(hip.x - Math.sin(a) * l / 2, hip.z - Math.cos(a) * l / 2, 1.1 + 0.2 * low, 1.1 + l + 0.9 * low, l ? a : turn, K + 0.4 * low);
      if (Math.hypot(p[12] - eye.x, p[14] - eye.z) < 60) for (const f of [fl, fr]) { const d = clamp(1 - f.w / 0.3, 0, 1); if (d > 0.02) put(f.x, f.z, 0.26 + 0.16 * (1 - d), 0.46 + 0.16 * (1 - d), turn, 0.8 * d); }
    } }
    s.count = n; s.instanceMatrix.needsUpdate = true;
  }
  // a round worked out (some tens of milliseconds, once), with the men along the sides
  film(i) {
    if (this.worked[i]?.side) return this.worked[i]; if (this.next?.i !== i) this.next = { i, g: this.making(i) }; for (const g = this.next.g; !g.next().done;); this.next = null; return this.worked[i];
  }
  *making(i) {
    const W = i === 0 && this.first ? this.first : yield* working(this.plays, i, this.set), pl = this.plays[i]; W.V = W.men.map(() => new Float32Array(N)); W.A = W.men.map(() => ({}));
    // (Tech's men on one side, the guests' on the other: which had which is not known here)
    const side = [], won = (pl.play.score || (pl.big ?? 0) > 0.7) && W.star ? W.star.team : pl.play.score || pl.score ? (pl.offence === 'guests' ? 1 : 0) : -1;
    const near = [[], []]; for (const s of [0, 1]) for (const k of ['b' + s, 'c']) { const G = this.sides[k], n = k === 'c' ? G.n / 2 : G.n; for (let i = 0; i < n; i++) { const e = k === 'c' ? i + s * n : i, w = G.who[e]; const b = bench(W, s, i, n, { boss: k === 'c', tall: w.tall, big: w.big ?? 0, glad: won === s, by1: near[s] }); near[s].push(b); side.push([G, e, b]); yield; } }
    if (i === 0) this.first = null; W.side = side; this.worked[i] = W;
  }
  // the round after this one, a millisecond or two of it at a time
  ahead() {
    const i = (this.i + 1) % this.plays.length; if (this.worked[i]) return; if (this.next?.i !== i) this.next = { i, g: this.making(i) };
    const t = performance.now(); while (performance.now() - t < 1.5) if (this.next.g.next().done) { this.next = null; return; }
  }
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
  update(dt) {
    const { app } = this, year = app.clock.whole; if (!this.on) return;
    if (!peopleData()) { this.group.visible = false; return; }
    // (while the years run nobody is on the field)
    if (app.clock.anim) { this.sideline?.show(0, false); this.group.visible = false; this.key = ''; return; }
    if (this.key !== String(year)) { this.key = String(year); this.setUp(year); }
    this.group.visible = true; (this.sideline ??= buildSideline(app)).show(year, true); this.t += dt; this.now += dt; this.dt = Math.max(dt, 1e-3); this.draw();
  }
  // the state at a moment of the round: set, the play, the end of it, and the walk back
  draw() {
    const pl = this.plays[this.i], W = this.film(this.i); if (this.t - S0 > W.end) { this.t -= W.end; this.i = (this.i + 1) % this.plays.length; this.t += this.film(this.i).T0; return this.draw(); }
    const { app } = this, now = this.now, t = Math.max(this.t - S0, W.T0), eye = app.camera.position, D = pl.dir ?? 1, [mx, mz] = this.mid, gy = this.ground + 0.02, back = t - W.T - REST;
    const wx = (x) => mx - D * (x + (pl.x ?? 0)) * YD, wz = (y) => mz + D * (pl.los + y) * YD, yaw = (h) => Math.atan2(-D * Math.sin(h), D * Math.cos(h)), f = (t - W.T0) * RATE, ball = this.ball, b = this.hot ??= { pos: new THREE.Vector3(), ax: new THREE.Vector3() };
    this.sideline?.spot(mz + D * pl.los * YD, D);
    // the men, the officials and the ball
    scene(W, f, now, W.V, W.A, b);
    W.men.forEach((m, i) => {
      const a = W.A[i], s = this.sides[m.side === 2 ? 'o' : m.team]; if (m.j >= s.n) return; if (m.side < 2) { const w = s.who[m.j], q = m.off && t > (m.swap ?? 1e9) ? m.to : m; w.num = this.bare ? -1 : q.num; w.big = q.big; w.tall = m.tall; }
      s.set(m.j, W.V[i], wx(a.x), gy, wz(a.y), yaw(a.h));
    });
    ball.position.set(wx(b.pos.x), Math.max(gy + 0.075, gy + b.pos.y * FT), wz(b.pos.z)); ball.quaternion.setFromUnitVectors(ZED, this.v1.set(-D * b.ax.x, b.ax.y, D * b.ax.z).normalize()).multiply(this.q1.setFromAxisAngle(ZED, b.spin));
    // the men along the sides, looking on
    const joy = this.joy(pl, t, W, back);
    let cups = 0; this.ahead(); W.side.forEach(([G, e, m], i) => {
      figure(V, m, f, now, REL); if (V[P.wl] < 0.5) { const dx = b.pos.x - REL.x, dy = b.pos.z - REL.y; let l = REL.h - Math.atan2(dx, dy); l -= Math.round(l / 6.283185) * 6.283185; if (Math.abs(l) < 2.4) V[P.ny] += (clamp(l, V[P.cy] - 1.1, V[P.cy] + 1.1) - V[P.ny]) * 0.85; }
      G.set(e, V, wx(REL.x), gy, wz(REL.y), yaw(REL.h));
      // (a cup in the hand of one who drinks)
      if (cups < 12 && m.seg.some(([a, s], k) => s === ID.drink && f > a + 8 && f < (m.seg[k + 1]?.[0] ?? 1e9) + 3)) { const h = G.hands[e][G.hands[e][0].y > G.hands[e][1].y ? 0 : 1]; this.cups.setMatrixAt(cups++, this.m5.makeTranslation(h.x, h.y + 0.015, h.z)); }
    });
    this.cups.count = cups; this.cups.visible = cups > 0; this.cups.instanceMatrix.needsUpdate = true;
    // those who lead the cheers, before Tech's stand and facing it
    const Y = this.sides.y; if (Y) for (let i = 0; i < Y.n; i++) {
      const c = Math.floor(now / 5.2 + i * 0) % 3, b = now * 5.4, a = Math.sin(b), glad = joy > 0.15; state(V, ID[glad || c === 1 ? 'cheer' : c === 2 ? 'clap' : 'hips'], 0, V, now, glad ? i : 0);
      if (!glad && !c) blend(V, B.fill(0) && (B.set(V), B), POSE.cheer, sm(0.5 + 0.5 * a) * 0.9); V[P.hy] -= 0.1 * Math.max(0, a);
      Y.set(i, V, mx - 31.2 - 0.5 * (i % 2), gy, mz + (i - (Y.n - 1) / 2) * 1.9, -Math.PI / 2);
    }
    // the vendors: up an aisle, a stop to call and to sell, and down again
    this.lanes.forEach((L, i) => {
      const pace = 0.42, len = L.length - 1, tt = now * pace + i * 7.3, per = len * 2 + 8, u = tt % per, stop = (a) => { const s = Math.floor(a / 4), r = a / 4 - s; return (s + sm(clamp(r * 1.8, 0, 1))) * 4; }, up = u < len + 4, r0 = clamp(up ? stop(u) : len - stop(u - len - 4), 0, len), a = Math.min(len - 1, Math.floor(r0)), g = r0 - a, p = L[a], q2 = L[a + 1], step = sm(clamp((g - 0.2) / 0.5, 0, 1));
      const was = (this.vend ??= [])[i] ?? r0, moving = Math.abs(r0 - was) > 0.0005; this.vend[i] = r0; const x = p[0] + (q2[0] - p[0]) * g, z = p[2] + (q2[2] - p[2]) * g, y = p[1] + (q2[1] - p[1]) * step;
      if (moving) { run(V, r0 * 0.5, 4.5); for (const e of [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]) V[e] = POSE.tray[e]; V[P.cp] = 0; } else { state(V, ID.stand, 0, V, now, i); blend(V, POSE.tray, POSE.hawk, sm(Math.sin(now * 0.8 + i) * 2)); }
      const out = Math.atan2(L[0][0] - L[len][0], L[0][2] - L[len][2]);
      this.sides.v.set(i, V, x, y, z, moving ? out + (up ? Math.PI : 0) : out + 0.5 * Math.sin(now * 0.3 + i));
    });
    const near = this.small ? 11 : 34; for (const k in this.sides) this.sides[k].end(eye, near * (k === 'v' || k[0] === 'b' ? 0.6 : 1));
    this.shade(); CROWD.uJoy.value = joy; CROWD.side = !pl.note && pl.offence === 'guests' ? -1 : 1; this.noise?.set(joy, t > -0.2 && t < W.T ? 1 : 0, t, W.whistle);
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
  set(joy, playing, t, w) {
    if (!this.c || !this.live) return; const n = this.c.currentTime, near = [0.30 + 0.12 * playing + 0.7 * joy, 0.12 + 0.08 * playing + 0.9 * joy, 0.03 + 0.55 * joy * joy]; this.g.forEach((g, i) => g.gain.setTargetAtTime(near[i], n, 0.35));
    if (this.was !== undefined && this.was < w && t >= w) this.whistle(); this.was = t;
  }
  whistle() { const c = this.c, n = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(0.09, n + 0.02); g.gain.setValueAtTime(0.09, n + 0.35); g.gain.linearRampToValueAtTime(0, n + 0.45); g.connect(this.out); const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 38; a.gain.value = 160; l.connect(a); for (const f of [2850, 3110]) { const o = c.createOscillator(); o.frequency.value = f; a.connect(o.frequency); o.connect(g); o.start(n); o.stop(n + 0.5); } l.start(n); l.stop(n + 0.5); }
}

// Those on foot on game day: arriving along the pavements, in line at the gates, standing about and strolling under and behind
// the stands, and before there were any, round the field's edge. How many came on foot, and where they stood, is a guess;
// where they can go is not: the ground of ways.js, less the carriageways, the houses, the banks too steep to stroll on, the
// field, and every parked car, tree, lamp and bench. Their figures are the crowd's (crowd.js): real bodies near, its pictures
// beyond, dressed for the year. Where everyone is follows from the time alone. Nothing is reckoned until there is a game and the
// year is at rest, and then a few milliseconds a frame.
import * as THREE from 'three';
import { Ways, GRID } from './ways.js';
import { EDGE } from './cutout.js';
import { streetIndex } from './roads.js';
import { Pools, loadHumans, peopleData } from './humans.js';
import { CROWD } from './stadium.js';
import { LOD } from './cells.js';

const { C, W, H } = GRID, TAU = Math.PI * 2, UP = 100, AWAY = -9000;       // (UP: crowd.js's mark for one on his feet; twice, one who goes)
const fr = (x) => x - Math.floor(x), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const turn = (a, b, k) => { let d = b - a; d -= Math.round(d / TAU) * TAU; return a + d * k; };
const seeded = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const WALK = Array.from({ length: 16 }, (_, i) => 'walk' + String(i).padStart(2, '0')), STRIDE = 4.1, BARE = /Shorts|Skirt|Dress|Day/;   // (a full stride, in the figures' feet: humans.js)
const OPEN = 0.4;                                   // (metres kept from what stands in the way)

// Where they make for: [from, until, x, z, what, how many]. e: the pavements' ends; g: before a gate; c: in a concourse, a drive or a
// yard. Gates and concourses: evidence/grant-field/concourse.md. A post no ground is found for in a year is left out.
const POSTS = [
  [1905, 9999, 249.6, -138, 'e', 2], [1905, 9999, 249, 128, 'e', 2], [1905, 9999, 112, 138, 'e', 2], [1905, 9999, 226, 138, 'e', 2], [1905, 9999, 104.5, -125, 'e', 1], [1905, 9999, 104.5, 88, 'e', 1],
  [1913, 1947, 106.6, -11.2, 'g', 3], [1913, 1947, 106.6, 11.3, 'g', 3], [1913, 1947, 106.6, 44.5, 'g', 3], [1913, 1947, 106.6, 67.2, 'g', 2],
  [1913, 1924, 150, -52, 'c', 2], [1913, 1924, 180, -46, 'c', 3], [1913, 1924, 212, -50, 'c', 2], [1913, 1924, 238, 62, 'c', 3], [1913, 1924, 236, 20, 'c', 2],
  [1924, 1992, 249.4, -38, 'g', 3], [1924, 1992, 249.4, -14, 'g', 3], [1924, 1992, 249.4, 10, 'g', 4], [1924, 1992, 249.4, 34, 'g', 4], [1924, 1992, 249.4, 58, 'g', 3],
  [1925, 1986, 160, 138.2, 'g', 4], [1925, 1986, 172, 138.2, 'g', 4], [1925, 1986, 184, 138.2, 'g', 5], [1925, 1986, 196, 138.2, 'g', 4], [1925, 1986, 207, 138.2, 'g', 4],
  [1925, 1986, 163, 133.4, 'c', 3], [1925, 1986, 176, 133.4, 'c', 3], [1925, 1986, 192, 133.4, 'c', 3], [1925, 1986, 205, 133.4, 'c', 3],
  [1924, 1947, 150, -55, 'c', 2], [1924, 1947, 178, -56, 'c', 3], [1924, 1947, 206, -57, 'c', 2],
  [1947, 9999, 110.6, -44, 'c', 4], [1947, 9999, 110.6, -24, 'c', 4], [1947, 9999, 110.6, -4, 'c', 4], [1947, 9999, 110.6, 16, 'c', 4], [1947, 9999, 110.6, 36, 'c', 4], [1947, 9999, 110.6, 56, 'c', 4], [1947, 9999, 110.6, 72, 'c', 3], [1947, 9999, 107, -56, 'g', 3],
  [1947, 2003, 140, -61, 'c', 3], [1947, 2003, 165, -61, 'c', 3], [1947, 2003, 190, -61, 'c', 3], [1947, 2003, 213, -66, 'c', 3], [1986, 2003, 170, -90, 'c', 2],
  [1986, 9999, 150, 137.5, 'g', 3], [1986, 9999, 180, 137.5, 'g', 4], [1986, 9999, 212, 137.5, 'g', 3], [1988, 9999, 160, 126, 'c', 3], [1988, 9999, 205, 126, 'c', 3],
  [1988, 9999, 235, 117, 'c', 5], [1988, 9999, 243, 116, 'c', 4], [1988, 9999, 232, 131, 'g', 5], [1988, 9999, 242.6, 100, 'c', 3], [1988, 9999, 242.6, 86, 'c', 3], [1988, 9999, 122, 86, 'c', 3],
  [1992, 9999, 250.2, -34, 'g', 3], [1992, 9999, 250.2, -12, 'g', 3], [1992, 9999, 250.6, 13, 'g', 5], [1992, 9999, 250.2, 36, 'g', 3], [1992, 9999, 250.2, 60, 'g', 3],
  [1996, 9999, 174, -122, 'c', 3], [2003, 9999, 146, -92, 'c', 4], [2003, 9999, 166, -90, 'c', 5], [2003, 9999, 186, -92, 'c', 4], [2003, 9999, 196, -70, 'c', 4], [2003, 9999, 212, -70, 'c', 3], [2003, 9999, 150, -112, 'c', 2], [2013, 9999, 244, -58, 'g', 4],
];
// The lines at the gates: [from, until, the head's x, z, which way the line runs back, where they go on to: inside, or along the front where
// no source shows the inside]
const LINES = [
  [1913, 1947, 107.4, 11.3, 0, -1, 106.4, 32], [1924, 1992, 249, -8, 0, 1, 249.6, -34], [1924, 1992, 249, 42, 0, 1, 249.6, 16],
  [1925, 1986, 166.3, 137.4, -1, 0, 170, 133.4], [1925, 1986, 181.5, 137.4, -1, 0, 186, 133.4], [1925, 1986, 201, 137.4, 1, 0, 198, 133.4],
  [1947, 9999, 107.6, -52, 0, -1, 110.6, -40], [1988, 9999, 233, 124.5, 0.45, 0.9, 235, 116], [1988, 9999, 240, 121, 0.45, 0.9, 242, 114], [1992, 9999, 249.9, 9, 0, -1, 250.2, 30], [2003, 9999, 180, -96, 0, -1, 172, -88],
];

export class Strollers {
  constructor(app) {
    this.app = app; this.small = !!app.coarse;
    this.group = new THREE.Group(); this.group.name = 'strollers'; this.group.visible = false;
    this.pools = new Pools(this.group, !!app.fine); this.ways = new Ways(app, true); this.M = new Float32Array(16); this.t = 0; this.still = 0; this.drop();
  }
  // how far and how many the real bodies, how many of them in full, how many parties; and the same where the crowd has no pictures (no stand stood)
  reach() {
    const low = (this.app.govLevel || 0) >= 3;
    if (this.small) return { far: 13, cap: low ? 8 : 14, full: 0, bare: low ? 8 : 20, parties: 46, open: 9 };
    return this.app.fine ? { far: 34, cap: low ? 24 : 64, full: 10, bare: low ? 24 : 90, parties: 150, open: 38 } : { far: 22, cap: low ? 16 : 34, full: 4, bare: low ? 16 : 50, parties: 90, open: 24 };
  }
  drop() {
    if (this.cards) { this.app.crowd.group.remove(this.cards); this.cards.geometry.dispose(); }
    this.cards = this.folk = this.work = null; this.year = -1; this.done = false; this.group.visible = false; this.count = this.close = 0;
  }
  update(dt, budget = this.small ? 3 : 5) {
    const { app } = this, y = app.clock.whole;
    if (!CROWD.uCrowd.value) { if (this.year !== -1) this.drop(); return; }
    this.still = app.clock.anim || app.explore?.playing || y !== this.was ? 0 : this.still + dt; this.was = y;
    if (this.year !== y && this.year !== -1) this.drop();
    if (this.still < 0.7) return;
    if (this.year === -1) { this.year = y; this.work = this.plan(y); if (!peopleData()) loadHumans(this.small); }
    if (this.work) {
      const t0 = performance.now(); let q;
      do q = this.work.next(); while (!q.done && performance.now() - t0 < budget);
      if (!q.done) return;
      this.work = null; this.done = true; this.count = this.folk.length;
    }
    if (this.folk?.length && peopleData()) { this.t += dt; this.draw(y); }
  }

  // ---- the ground, where they stand and the ways between
  *plan(y) {
    const { app } = this, E = app.explore, ways = this.ways, rnd = seeded(y * 7919 + 13), T = app.terrain, n = W * H;
    E.pickables(); yield* ways.steps(E.meshes, y);
    // how high each half metre lies, and whether one can walk there
    const h = this.h = new Float32Array(n), no = new Uint8Array(ways.shut), near = this.near = new Uint8Array(n);   // (near: beside a street)
    const roads = streetIndex({ scale: app.osm.scale, roads: app.osm.roads.filter((r) => !['service', 'track'].includes(r.c)) }, {});
    const [mx, mz] = E.middle(y), field = y < 1913 ? [mx - 31, mx + 31, mz - 62, mz + 62] : y < 1924 ? [120, 224, -33, 118] : [118, 246, -38, 126];
    const old = []; for (const o of app.oldStreets) if ((o.gone || 9999) > y) for (let i = 1; i < o.p.length; i++) old.push([...o.p[i - 1], ...o.p[i], (o.w || 8) / 2]);
    // (the old streets marked once each, over their own cells: asked at every cell they were most of the reckoning)
    const lane = new Uint8Array(n);
    for (const [ax, az, bx, bz, w] of old) {
      const dx = bx - ax, dz = bz - az, r = w + 4, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - EDGE.x0) / C)), i1 = Math.min(W - 1, Math.floor((Math.max(ax, bx) + r - EDGE.x0) / C)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - r - EDGE.z0) / C)), j1 = Math.min(H - 1, Math.floor((Math.max(az, bz) + r - EDGE.z0) / C));
      for (let j = j0; j <= j1; j++) { if (j % 32 === 0) yield; for (let i = i0; i <= i1; i++) {
        const x = EDGE.x0 + (i + 0.5) * C, z = EDGE.z0 + (j + 0.5) * C, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        if (d < r) lane[j * W + i] |= d < w ? 3 : 1;
      } }
    }
    for (let k = 0; k < n; k++) {
      if (k % 64 === 0) yield;
      const x = EDGE.x0 + (k % W + 0.5) * C, z = EDGE.z0 + (Math.floor(k / W) + 0.5) * C; if (Number.isNaN(ways.land[k])) ways.land[k] = T.floorAt(x, z, y);
      h[k] = ways.land[k] + ways.slab[k];
      if (no[k]) continue;
      if ((x > field[0] && x < field[1] && z > field[2] && z < field[3]) || app.groundedAt(x, z, y) || roads.hit(x, z, 0.1)) { no[k] = 1; continue; }
      if (lane[k]) { near[k] = 1; if (lane[k] & 2) no[k] = 1; }
      if (!no[k] && !near[k] && roads.hit(x, z, 4)) near[k] = 1;
    }
    for (let k = 2 * W; k < n - 2 * W; k++) {
      if (k % 4096 === 0) yield;
      if (Math.abs(h[k + 2] - h[k - 2]) > 0.72 || Math.abs(h[k + 2 * W] - h[k - 2 * W]) > 0.72 || Math.abs(h[k + 1] - h[k]) > 0.3 || Math.abs(h[k + W] - h[k]) > 0.3) no[k] = 1;
    }
    yield* this.things(no, y);
    // metres to the nearest thing in the way (less the half cell it may reach into)
    const clr = this.clr = new Float32Array(n), R2 = Math.SQRT2; for (let k = 0; k < n; k++) { const i = k % W, j = (k - i) / W; clr[k] = no[k] || !i || !j || i === W - 1 || j === H - 1 ? 0 : 99; }
    for (let k = W + 1; k < n - W - 1; k++) clr[k] = Math.min(clr[k], clr[k - 1] + 1, clr[k - W] + 1, clr[k - W - 1] + R2, clr[k - W + 1] + R2);
    yield;
    for (let k = n - W - 2; k > W; k--) clr[k] = Math.min(clr[k], clr[k + 1] + 1, clr[k + W] + 1, clr[k + W + 1] + R2, clr[k + W - 1] + R2);
    for (let k = 0; k < n; k++) clr[k] = Math.max(0, clr[k] * C - 0.25);
    yield;
    // the pieces of ground that hang together, and how large each is
    const part = this.part = new Int32Array(n), size = [0], stack = [];
    for (let k = 0; k < n; k++) {
      if (part[k] || clr[k] < OPEN) continue;
      const id = size.length; let m = 0; part[k] = id; stack.push(k);
      while (stack.length) { const q = stack.pop(); if (++m % 4096 === 0) yield; for (const d of [1, -1, W, -W]) if (!part[q + d] && clr[q + d] >= OPEN) { part[q + d] = id; stack.push(q + d); } }
      size.push(m);
    }
    // a place to stand near a post, with room for so many, apart from the others
    const spots = [], spot = (p, m, only = 0) => {
      for (let t = 0; t < 26; t++) {
        const r = (p.r || (p.kind === 'c' ? 7 : 5)) * Math.sqrt(rnd()) * (0.3 + 0.03 * t), a = rnd() * TAU, x = p.x + r * Math.cos(a), z = p.z + r * Math.sin(a), k = ways.at(x, z);
        if (k < 0 || !part[k] || size[part[k]] < 120 || (only && part[k] !== only) || clr[k] < (m > 1 ? (t < 16 ? 1.3 : 1) : 0.6) || Math.abs(h[k] - h[ways.at(p.x, p.z)]) > 2.5) continue;
        if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 1.15 + 0.2 * (m + s.m))) continue;
        const s = { x, z, m, a: rnd() * TAU, kind: p.kind, part: part[k], face: p.face }; spots.push(s); return s;
      }
      return null;
    };
    const posts = POSTS.filter((p) => y >= p[0] && y < p[1]).map(([, , x, z, kind, w]) => ({ x, z, kind, w: kind === 'e' ? w * 0.6 : w }));
    // (before the great stands: round the field, a little back from its lines, with their eyes on it)
    if (y < 1913) for (let a = 0; a < 22; a++) {
      const u = fr(a / 22 + 0.02) * 4, side = Math.floor(u), g = (u - side) * 2 - 1, [x, z] = side % 2 ? [mx + g * 28, mz + (side === 1 ? 65 : -65)] : [mx + (side ? 33.4 : -33.4), mz + g * 56];
      posts.push({ x, z, kind: 'w', w: 3, r: 2.6, face: [mx, mz] });
    }
    const w = (p) => p.w, pick = (l, f = w) => { let s = 0; for (const p of l) s += f(p); s *= rnd(); for (const p of l) if ((s -= f(p)) <= 0) return p; return l[l.length - 1]; };
    const R = this.reach(), folk = this.folk = [], parties = y < 1906 ? R.open : y < 1913 ? Math.round(R.parties * 0.4) : y < 1924 ? Math.round(R.parties * 0.6) : R.parties;
    for (const l of LINES) if (y >= l[0] && y < l[1]) yield* this.line(l, rnd, spots);
    for (let g = 0, tries = 0; g < parties && tries < parties * 3; tries++) {
      yield;
      const q = rnd(), m = q < 0.24 ? 1 : q < 0.7 ? 2 : q < 0.88 ? 3 : 4, a = spot(pick(posts), m); if (!a) continue;
      const party = { m, seed: rnd(), v: (1.42 - 0.09 * m) * (0.86 + 0.3 * rnd()), legs: [], all: 0, lane: 0.25 + 0.55 * rnd() };
      const stay = (s) => { const T = (s.kind === 'e' ? 6 : s.kind === 'g' ? 16 : 25) * (0.6 + 1.6 * rnd()); party.legs.push({ T, s }); party.all += T; };
      const walk = (p, from, to) => { const T = p.L / party.v + 1.2; party.legs.push({ T, p, from, to }); party.all += T; };
      if (rnd() < (a.kind === 'e' ? 0 : a.kind === 'w' ? 0.72 : 0.34)) { party.legs.push({ T: 1e9, s: a }); party.all = 1e9; }
      else {
        // (off to another post, sooner a near one, and back; or by a third)
        const next = (f) => { const l = posts.filter((o) => Math.hypot(o.x - f.x, o.z - f.z) > 13); return l.length ? spot(pick(l, (o) => o.w * Math.exp(-Math.hypot(o.x - f.x, o.z - f.z) / 45)), m, a.part) : null; };
        const b = next(a), c = b && rnd() < 0.4 ? next(b) : null, one = b && (yield* this.path(a, b)); if (!one) continue;
        const two = c && (yield* this.path(b, c)), home = two && (yield* this.path(c, a));
        stay(a); walk(one, a, b); stay(b); if (home) { walk(two, b, c); stay(c); walk(home, c, a); } else walk(this.back(one), b, a);
      }
      if (party.all < 1e9 && !(yield* this.sound(party))) continue;
      party.off = rnd() * Math.min(party.all, 900); g++;
      for (let k = 0; k < m; k++) folk.push({ party, k, h: rnd() });
    }
    const own = new Uint8Array(folk.length * 4); for (let i = 0; i < own.length; i++) own[i] = 256 * rnd();
    this.c = { seat: new Float32Array(folk.length * 4), own, sphere: new THREE.Sphere(new THREE.Vector3(), 1e5) };
  }
  // a party's round walked once before it is given: nobody in it through a wall, or at a run where they form up or close into a file
  *sound(P) {
    const was = this.t, o = {}, dt = 0.05; let ok = true, from = 0; P.off = 0;
    for (const L of P.legs) {
      if (ok && L.p) for (let k = 0; k < P.m && ok; k++) {
        let x, z; for (let t = 0; t < L.T && ok; t += dt) { this.t = from + t; this.place({ party: P, k }, o); ok = this.ways.free(o.x, o.z) && (t === 0 || Math.hypot(o.x - x, o.z - z) < 2.45 * dt); x = o.x; z = o.z; }
        this.t = was; yield;
      }
      from += L.T;
    }
    return ok;
  }
  // the cars, trees, lamps and benches of the year, read off what draws them
  *things(no, y) {
    const { app } = this, kinds = [[app.cars, 1.2, 2.75], [app.trees, 0.45, 0.45], [app.lampPosts, 0.3, 0.3], [app.scene.getObjectByName('furniture'), 0.75, 0.75]], cx = (EDGE.x0 + EDGE.x1) / 2, cz = (EDGE.z0 + EDGE.z1) / 2;
    for (const c of LOD.meshes) {
      const kind = kinds.find((q) => q[0] && q[0] === c.parent); if (!kind || c.near > 0 || (c.era && (y < c.era[0] || y >= c.era[1])) || Math.hypot(c.sphere.center.x - cx, c.sphere.center.z - cz) > c.sphere.radius + 178) continue;
      yield;
      (c.mesh || c.make()).traverse((o) => {
        if (!o.isInstancedMesh) return;
        const m = o.instanceMatrix.array, yr = o.geometry.attributes.aYear, gone = o.geometry.attributes.aGone, [, a, b] = kind; if (!m || !yr?.array) return;
        for (let i = 0; i < o.count; i++) {
          const q = i * 16, x = m[q + 12], z = m[q + 14]; if (x < EDGE.x0 || x > EDGE.x1 || z < EDGE.z0 || z > EDGE.z1 || yr.getX(i) > y || (gone && gone.getX(i) <= y) || (yr.itemSize > 1 && yr.getY(i) > 500 && y > yr.getY(i) - 1000)) continue;
          const l = Math.hypot(m[q + 8], m[q + 10]) || 1, fx = m[q + 8] / l, fz = m[q + 10] / l, s = Math.min(a, 0.4);
          for (let u = -a; u <= a + 0.01; u += s) for (let v = -b; v <= b + 0.01; v += s) { const k = this.ways.at(x + fz * u + fx * v, z - fx * u + fz * v); if (k >= 0) no[k] = 1; }
        }
      });
    }
  }
  // the shortest way that keeps off walls and to the pavements, rounded, as points half a metre apart
  *path(a, b, most = 230) {
    const n = W * H, A = this.ways.at(a.x, a.z), B = this.ways.at(b.x, b.z), { clr, near, h } = this; if (A < 0 || B < 0 || !this.part[A] || this.part[A] !== this.part[B]) return null;
    const S = this.search ??= { g: new Float32Array(n), from: new Int32Array(n), run: new Int32Array(n), shut: new Int32Array(n), id: 0 }, { g, from, run, shut } = S, id = ++S.id;
    const bi = B % W, bj = (B - bi) / W, far = (k) => { const i = Math.abs(k % W - bi), j = Math.abs(Math.floor(k / W) - bj); return Math.max(i, j) + 0.414 * Math.min(i, j); };
    const heap = [], cost = [], put = (k, c) => { let i = heap.length; while (i) { const p = (i - 1) >> 1; if (cost[p] <= c) break; heap[i] = heap[p]; cost[i] = cost[p]; i = p; } heap[i] = k; cost[i] = c; };
    const take = () => { const k = heap[0], l = heap.pop(), c = cost.pop(), m = heap.length; if (m) { let i = 0; for (;;) { let j = 2 * i + 1; if (j >= m) break; if (j + 1 < m && cost[j + 1] < cost[j]) j++; if (cost[j] >= c) break; heap[i] = heap[j]; cost[i] = cost[j]; i = j; } heap[i] = l; cost[i] = c; } return k; };
    g[A] = 0; from[A] = -1; run[A] = id; put(A, far(A)); let steps = 0, hit = false;
    while (heap.length) {
      const k = take(); if (shut[k] === id) continue; shut[k] = id; if (k === B) { hit = true; break; } if (++steps % 300 === 0) yield;
      for (const [d, l] of [[1, 1], [-1, 1], [W, 1], [-W, 1], [W + 1, 1.414], [W - 1, 1.414], [-W + 1, 1.414], [-W - 1, 1.414]]) {
        const q = k + d, c = clr[q]; if (c < OPEN || shut[q] === id) continue;
        const t = g[k] + l * (1 + (c < 1.3 ? (1.3 - c) * 1.3 : 0) + (near[q] ? 0 : 0.35) + Math.abs(h[q] - h[k]) * 3);
        if (run[q] !== id || t < g[q]) { run[q] = id; g[q] = t; from[q] = k; put(q, t + far(q)); }
      }
    }
    if (!hit) return null;
    const P = []; for (let k = B; k >= 0; k = from[k]) P.push([EDGE.x0 + (k % W + 0.5) * C, EDGE.z0 + (Math.floor(k / W) + 0.5) * C]); P.reverse(); if (P.length < 14 || P.length * C > most) return null;
    P[0] = [a.x, a.z]; P[P.length - 1] = [b.x, b.z];
    for (let t = 0; t < 60; t++) for (let i = 1; i < P.length - 1; i++) { const x = P[i][0] * 0.4 + (P[i - 1][0] + P[i + 1][0]) * 0.3, z = P[i][1] * 0.4 + (P[i - 1][1] + P[i + 1][1]) * 0.3; if (clr[this.ways.at(x, z)] >= OPEN) { P[i][0] = x; P[i][1] = z; } }
    yield;
    let L = 0, gone = 0, next = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const out = [], step = L / Math.max(1, Math.round(L / 0.5));
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (; next < gone + l && next < L - step / 2; next += step) { const s = (next - gone) / l; out.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]); } gone += l; }
    out.push(P[P.length - 1]); if (out.length < 6) return null;
    // (the room on either side, a little ahead and behind and evened, so that a party closes up before the narrow place)
    const m = out.length, raw = out.map((p) => clr[this.ways.at(...p)]), low = raw.map((_, i) => Math.min(...raw.slice(Math.max(0, i - 5), i + 6))), room = new Float32Array(m);
    for (let i = 0; i < m; i++) { const l = low.slice(Math.max(0, i - 5), i + 6); room[i] = l.reduce((s, v) => s + v, 0) / l.length; }
    return { x: Float32Array.from(out, (p) => p[0]), z: Float32Array.from(out, (p) => p[1]), room, L, step };
  }
  back(p) { return { x: p.x.slice().reverse(), z: p.z.slice().reverse(), room: p.room.slice().reverse(), L: p.L, step: p.step }; }
  // A line: each stands his turn, goes in, and long after joins its end again (so nobody comes from nowhere): one round of places and a
  // walk, as many turns behind one another as there are people in it
  *line([, , x, z, dx, dz, ix, iz], rnd, spots) {
    const { clr, part } = this, at = (x, z) => this.ways.at(x, z), l = Math.hypot(dx, dz), slot = []; dx /= l; dz /= l;
    const about = (x, z, far, ok) => { for (let r = 0; r < far; r += 0.5) for (let a = 0; a < 8; a++) { const q = { x: x + r * Math.cos(a * TAU / 8), z: z + r * Math.sin(a * TAU / 8) }; if (ok(at(q.x, q.z))) return q; } return null; };
    const head = about(x, z, 3.1, (k) => clr[k] >= OPEN); if (!head) return;
    // (one behind another, the line bending round what stands in its way)
    let bend = 0; for (let k = 0; k < (this.small ? 6 : 11); k++) {
      const w = [0, 0.25, -0.25, 0.5, -0.5].find((e) => clr[at(head.x + dx * k * 0.82 - dz * (bend + e), head.z + dz * k * 0.82 + dx * (bend + e))] >= OPEN + 0.1); if (w === undefined) break;
      bend += w; const j = bend + (rnd() - 0.5) * 0.2; slot.push({ x: head.x + dx * k * 0.82 - dz * j, z: head.z + dz * k * 0.82 + dx * j });
    }
    const Q = slot.length, there = (k) => clr[k] >= 0.6 && part[k] === part[at(head.x, head.z)]; let inn = about(ix, iz, 4, there);
    // (a gate drawn shut: along the front from it)
    for (const u of [14, 10, 18]) inn ??= about(head.x - dx * u, head.z - dz * u, 2.6, there); if (Q < 4 || !inn) return;
    const one = yield* this.path(slot[0], inn, 70), two = one && (yield* this.path(inn, slot[Q - 1], 90)); if (!two) return;
    const tick = 6 + 2.5 * rnd(), m1 = Math.max(1, Math.round(one.L / 1.15 / tick)), m2 = Math.max(1, Math.round(two.L / 1.15 / tick)), rest = 2, M = Q + m1 + rest + m2;
    const party = { line: true, slot, tick, Q, M, one, two, m1, m2, rest, inn, face: Math.atan2(-dx, -dz), off: rnd() * 100, lane: 0.3 };
    for (const s of slot) spots.push({ ...s, m: 1 });
    for (let k = 0; k < M; k++) this.folk.push({ party, k, h: rnd() });
  }

  // ---- where one is
  along(p, s, off, o) {
    const u = clamp(s / p.step, 0, p.x.length - 1.001), i = Math.floor(u), f = u - i, n = p.x.length - 1, X = (j) => p.x[clamp(j, 0, n)], Z = (j) => p.z[clamp(j, 0, n)], room = p.room[i] + (p.room[i + 1] - p.room[i]) * f;
    // (the heading: from a metre and a half behind to as much before, eased between the points, so that one on the outside of a corner need not run)
    const hx = (X(i + 3) - X(i - 3)) * (1 - f) + (X(i + 4) - X(i - 2)) * f, hz = (Z(i + 3) - Z(i - 3)) * (1 - f) + (Z(i + 4) - Z(i - 2)) * f, l = Math.hypot(hx, hz) || 1, r = Math.max(0, room - 0.3), w = clamp(off, -r, r);
    o.x = p.x[i] + (p.x[i + 1] - p.x[i]) * f - hz / l * w; o.z = p.z[i] + (p.z[i + 1] - p.z[i]) * f + hx / l * w; o.yaw = Math.atan2(hx, hz); o.room = room;
  }
  // standing about: in a ring, facing one another; those who watch, abreast and facing the field
  stand(P, k, s, o) {
    const m = P.m, t = this.t + P.seed * 99;
    if (s.face) { const a = Math.atan2(s.face[0] - s.x, s.face[1] - s.z), u = (k - (m - 1) / 2) * 0.62; o.x = s.x - Math.cos(a) * u; o.z = s.z + Math.sin(a) * u; o.yaw = a + 0.35 * Math.sin(t * 0.11 + k * 2); }
    else if (m === 1) { o.x = s.x; o.z = s.z; o.yaw = s.a + 0.5 * Math.sin(t * 0.07); }
    else { const a = s.a + k * TAU / m + 0.3 * Math.sin(k * 5 + P.seed * 30), r = 0.3 + 0.1 * m; o.x = s.x + Math.sin(a) * r; o.z = s.z + Math.cos(a) * r; o.yaw = a + Math.PI + 0.3 * Math.sin(t * 0.13 + k * 1.7); }
    o.go = 0; o.d = 0;
  }
  place(q, o) {
    const P = q.party, k = q.k, B = this.B ??= {};
    if (P.line) return this.queue(q, P, k, o);
    let t = (this.t + P.off) % P.all, i = 0; while (i < P.legs.length - 1 && t >= P.legs[i].T) t -= P.legs[i++].T;
    const L = P.legs[i]; if (L.s) return this.stand(P, k, L.s, o);
    // (off slowly and slowly to a stop)
    const v = P.v, T = L.T, D = L.p.L, ramp = 1.2, s = clamp(t < ramp ? v * t * t / (2 * ramp) : t > T - ramp ? D - v * (T - t) ** 2 / (2 * ramp) : v * (t - ramp / 2), 0, D);
    // (abreast where there is room, else closing up into a file)
    this.along(L.p, s, 0, o); const w = P.m > 1 ? clamp((o.room - 0.3) * 2 / (0.66 * (P.m - 1)), 0, 1) : 1, file = k * 0.85 * (1 - w);
    this.along(L.p, clamp(s - file, 0, D), P.lane * w + (k - (P.m - 1) / 2) * 0.66 * w, o); o.d = s - file + k * 0.41; o.go = soft(Math.min(s, D - s) / 0.5);
    const e = Math.min(soft(s / 4.2), soft((D - s) / 4.2)); if (e >= 1) return;
    this.stand(P, k, s < D / 2 ? L.from : L.to, B); o.x = B.x + (o.x - B.x) * e; o.z = B.z + (o.z - B.z) * e; o.yaw = turn(B.yaw, o.yaw, soft(e * 1.6));
  }
  queue(q, P, k, o) {
    const u = (this.t / P.tick + P.off + k) % P.M, i = Math.floor(u), g = (u - i) * P.tick;
    if (i < P.Q) {
      // (each moves up a moment after the one before him)
      const n = P.Q - 1 - i, to = P.slot[n], was = P.slot[Math.min(P.Q - 1, n + 1)], e = i ? clamp((g - 0.15 * n) / 1.1, 0, 1) : 1;
      o.x = was.x + (to.x - was.x) * soft(e); o.z = was.z + (to.z - was.z) * soft(e); o.d = soft(e) * 0.82; o.go = clamp(4 * Math.min(e, 1 - e), 0, 1); o.yaw = P.face + 0.35 * Math.sin(this.t * 0.17 + q.h * 40); return;
    }
    const v = u - P.Q, ease = (p, s) => P.lane * soft(s / 2) * soft((p.L - s) / 2); o.go = 1;
    if (v < P.m1) { const s = v / P.m1 * P.one.L; this.along(P.one, s, ease(P.one, s), o); o.d = s; o.yaw = turn(P.face, o.yaw, soft(s)); return; }
    if (v < P.m1 + P.rest) {
      // (inside, a moment aside)
      const a = q.h * TAU, near = Math.min(v - P.m1, P.m1 + P.rest - v) * P.tick, r = soft(near) * 0.45; o.x = P.inn.x + Math.cos(a) * r; o.z = P.inn.z + Math.sin(a) * r; o.yaw = a; o.d = r; o.go = near > 1 ? 0 : 0.6; return;
    }
    const s = (v - P.m1 - P.rest) / P.m2 * P.two.L; this.along(P.two, s, ease(P.two, s), o); o.d = s; o.yaw = turn(o.yaw, P.face, soft(s - P.two.L + 1));
  }
  // the ground under a foot, evened between the half metres that lie nearly level
  floor(x, z) {
    const u = (x - EDGE.x0) / C - 0.5, v = (z - EDGE.z0) / C - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = this.h, k = j * W + i, o = h[this.ways.at(x, z)], c = (q) => (Math.abs(h[q] - o) < 0.32 ? h[q] : o);
    return (c(k) * (1 - a) + c(k + 1) * a) * (1 - b) + (c(k + W) * (1 - a) + c(k + W + 1) * a) * b;
  }

  // ---- drawing: bodies near the eye, the crowd's pictures beyond; where it has none (no stand stood), bodies for all in sight
  draw(y) {
    const { app, folk, M } = this, d = peopleData(), crowd = app.crowd, eye = LOD.uEye.value, R = this.reach(), S = this.c.seat, pics = !!crowd.paper && crowd.group.visible, o = this.o ??= {}, near = this.at ??= []; near.length = 0;
    if (pics && !this.cards) { this.cards = crowd.mesh(this.c); this.cards.renderOrder = -0.0002; }
    if (this.cards) this.cards.visible = pics;
    const reach = pics ? Math.max(R.far, CROWD.uFan.value.x + 0.5) : 160;
    for (let i = 0; i < folk.length; i++) {
      this.place(folk[i], o); const fy = this.floor(o.x, o.z), D = Math.hypot(o.x - eye.x, fy + 0.8 - eye.y, o.z - eye.z), k = i * 4, yaw = Math.atan2(Math.sin(o.yaw), Math.cos(o.yaw));
      S[k] = o.x; S[k + 1] = fy; S[k + 2] = o.z; S[k + 3] = yaw + 2 * UP;
      if (D < reach) near.push({ D, i, x: o.x, y: fy, z: o.z, yaw, d: o.d, go: o.go });
    }
    near.sort((a, b) => a.D - b.D); near.length = Math.min(near.length, pics ? R.cap : R.bare); this.close = near.length;
    // (two who meet give way a little, if there is room to)
    const push = (q, x, z) => { if (this.clr[this.ways.at(q.x + x, q.z + z)] > 0.15) { q.x += x; q.z += z; } };
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) { const a = near[i], b = near[j], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); if (l > 0.55 || l < 0.01) continue; const s = (0.55 - l) / 2 / l; push(a, -dx * s, -dz * s); push(b, dx * s, dz * s); }
    // (and they go round whoever is looking, to the side they pass on; one who has no room to is not drawn, rather than looked into)
    for (const q of near) {
      const x = q.x - eye.x, z = q.z - eye.z; if (Math.hypot(x, z) > 0.95 || Math.abs(eye.y - q.y - 1.2) > 1.3) continue;
      const sx = Math.cos(q.yaw), sz = -Math.sin(q.yaw), side = x * sx + z * sz, on = x * Math.sin(q.yaw) + z * Math.cos(q.yaw), more = (Math.sqrt(Math.max(0, 0.95 ** 2 - on * on)) - Math.abs(side)) * (side < 0 ? -1 : 1);
      push(q, sx * more, sz * more); q.off = Math.hypot(q.x - eye.x, q.z - eye.z) < 0.6;
    }
    this.group.visible = near.length > 0; this.pools.begin(); const blob = this.shade(R), m4 = this.m4 ??= new THREE.Matrix4();
    near.forEach((q, n) => {
      const p = crowd.person(this.c, q.i, y), s = p.tall, v = s * p.wide, fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), f = fr(q.d / (STRIDE * s) + p.seed) * 16, e = Math.floor(f), lod = n < R.full ? 0 : 1, go = q.go;
      S[q.i * 4 + 1] = AWAY;                      // (a body: no picture)
      if (q.off) { if (blob) blob.setMatrixAt(n, m4.makeScale(0, 0, 0)); return; }
      M.set([fz * v, 0, -fx * v, 0, 0, s, 0, 0, fx * v, 0, fz * v, 0, q.x, q.y + 2.93 * s, q.z, 1]);
      // (at a walk, between two frames of it; setting off and stopping, between it and standing)
      const [a, b, mix] = go >= 1 ? [WALK[e], WALK[(e + 1) % 16], 1 + f - e] : go > 0 ? [p.rest[0], WALK[e], 1 + go] : [...p.rest, 0], pose = [d.pose[a], d.pose[b], (p.hat ? 1 : 0) + (p.early ? 4 : 0) + (p.sex === 'f' ? 8 : 0), p.seed], gait = [p.own, 0, mix];
      this.pools.put('body.' + p.body, BARE.test(p.body) ? 0 : lod, M, p.top, p.w, pose, gait); this.pools.put('head.' + p.head, lod, M, p.hair, p.w, pose, gait); if (p.hat) this.pools.put(`hat.${p.sex}.${p.hat}`, lod, M, p.hatC, p.w, pose, gait);
      if (blob) blob.setMatrixAt(n, m4.set(0.42, 0, 0, q.x, 0, 1, 0, q.y + 0.015, 0, 0, 0.42, q.z, 0, 0, 0, 1));
    });
    this.pools.end(); if (blob) { blob.count = near.length; blob.instanceMatrix.needsUpdate = true; }
    if (this.cards) this.cards.geometry.attributes.aSeat.needsUpdate = true;
  }
  // the soft dark under each (humans.js's)
  shade(R) {
    if (this.blob || !this.app.humans) return this.blob;
    const from = this.app.humans.extra().blob, m = this.blob = new THREE.InstancedMesh(from.geometry, from.material, Math.max(R.cap, R.bare, 64));
    m.frustumCulled = false; m.raycast = () => {}; m.matrixAutoUpdate = false; m.name = 'human'; m.renderOrder = 2; this.group.add(m); return m;
  }
}

// The shape of a man in football dress, made here ring by ring round the skeleton of humans.js (feet; its resting stance): the
// jersey over its pads, trousers, limbs, shoes, and the helmet of the year. Only the heads, hands, caps and the women are
// MakeHuman's meshes. Every point is made twice, for a lean man and a very heavy one, and players.js mixes the two by the man.
// Proportions are an athlete's in general (girths, not any one man's); what a photograph here shows is said where it is used.
import * as THREE from 'three';
import { shape } from './humans.js';

// what a point belongs to (aBone.w)
export const R = { JERSEY: 0, SLEEVE: 1, ARM: 2, HAND: 3, PANTS: 4, LEG: 5, SHOE: 6, SOLE: 7, SKIN: 9, HAIR: 10, EYE: 11, SHELL: 12, LINING: 13, CAGE: 14, STRAP: 15, CAP: 16, TRAY: 17, CUPS: 18, TOWEL: 19, CUP: 20, PLATE: 21, VISOR: 22, FTOP: 23, FSKIRT: 24, FSHOE: 25, LACE: 26, COLLAR: 27, TIE: 28, SET: 29, APRON: 30, CRATE: 31, BOX: 32 };
const { abs, max, min, sqrt, cos, sin, hypot, PI, sign, pow } = Math, TAU = PI * 2;
const mix = (a, b, k) => a + (b - a) * k, sat = (x) => min(1, max(0, x)), ss = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const bell = (x, c, w) => { const t = (x - c) / w; return Math.exp(-t * t); };
// a curve through rows [at, ...values]
function curve(rows) {
  const n = rows.length, m = rows[0].length - 1;
  return (x, i) => {
    if (x <= rows[0][0]) return rows[0][i + 1]; if (x >= rows[n - 1][0]) return rows[n - 1][i + 1];
    let k = 0; while (x > rows[k + 1][0]) k++;
    const a = rows[k], b = rows[k + 1], h = b[0] - a[0], t = (x - a[0]) / h, p = rows[k - 1] || a, q = rows[k + 2] || b, j = i + 1, s0 = p === a ? (b[j] - a[j]) / h : (b[j] - p[j]) / (b[0] - p[0]), s1 = q === b ? (b[j] - a[j]) / h : (q[j] - a[j]) / (q[0] - a[0]), t2 = t * t, t3 = t2 * t;
    return a[j] * (2 * t3 - 3 * t2 + 1) + s0 * h * (t3 - 2 * t2 + t) + b[j] * (3 * t2 - 2 * t3) + s1 * h * (t3 - t2);
  };
}
// -------------------------------------------------------- the man's girths --
const SH = [0.6137, 1.8997, 0.065], EL = [1.1596, 1.2786, 0.0645], WR = [1.5886, 0.8709, 0.6696], HIP = [0.3634, 0.3676, -0.0124], KN = [0.5008, -1.0121, 0.0995], AN = [0.6352, -2.4492, 0.0533];
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L1 = dist(SH, EL), L2 = dist(EL, WR), T1 = dist(HIP, KN), T2 = dist(KN, AN);
const unit = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const U1 = unit(sub(EL, SH)), U2 = unit(sub(WR, EL)), HINGE = unit(cross(U1, U2));
// along the arm (s feet from the shoulder), the corner of the elbow rounded: the point, the way, and across it
const armAt = (s) => { const w = 0.16, k = sat((s - L1 + w) / (2 * w)), d = unit([0, 1, 2].map((i) => mix(U1[i], U2[i], k))); let p; if (s <= L1 - w) p = SH.map((x, i) => x + U1[i] * s); else if (s >= L1 + w) p = EL.map((x, i) => x + U2[i] * (s - L1)); else { const a = EL.map((x, i) => x - U1[i] * w), b = EL.map((x, i) => x + U2[i] * w); p = [0, 1, 2].map((i) => (1 - k) * (1 - k) * a[i] + 2 * k * (1 - k) * EL[i] + k * k * b[i]); } return { p, d, h: HINGE, n: cross(d, HINGE) }; };
const V1 = unit(sub(KN, HIP)), V2 = unit(sub(AN, KN));
const legAt = (s) => { const k = ss(T1 - 0.15, T1 + 0.15, s), d = unit([0, 1, 2].map((i) => mix(V1[i], V2[i], k))), p = s < T1 ? HIP.map((x, i) => x + V1[i] * s) : KN.map((x, i) => x + V2[i] * (s - T1)), x = unit(cross(d, [0, 0, -1])).map((v) => -v), sx = x[0] < 0 ? x.map((v) => -v) : x; return { p, d, h: sx, n: unit(cross(sx, d)).map((v) => v * (cross(sx, d)[2] < 0 ? -1 : 1)) }; };
// [along the arm, lean, very heavy]
const ARM = curve([[-0.3, 0.2, 0.24], [0, 0.215, 0.255], [0.2, 0.226, 0.266], [0.38, 0.203, 0.245], [0.52, 0.205, 0.248], [0.72, 0.168, 0.205], [0.83, 0.156, 0.186], [0.98, 0.172, 0.202], [1.12, 0.166, 0.195], [1.38, 0.118, 0.142], [1.58, 0.092, 0.11], [1.7, 0.094, 0.11]]);
const LEG = curve([[-0.3, 0.335, 0.4], [0, 0.345, 0.41], [0.3, 0.338, 0.402], [0.62, 0.312, 0.375], [0.95, 0.262, 0.312], [1.2, 0.215, 0.252], [1.4, 0.2, 0.232], [1.56, 0.188, 0.218], [1.78, 0.207, 0.238], [1.98, 0.2, 0.232], [2.25, 0.152, 0.178], [2.55, 0.115, 0.134], [2.75, 0.113, 0.13], [2.9, 0.12, 0.135]]);
// (how a limb is not round: f from 1 before to -1 behind, o from 1 outside to -1 inside)
const armR = (s, f, o, b) => ARM(s, 0) * (1 - b) + ARM(s, 1) * b + 0.034 * bell(s, 0.52, 0.15) * max(0, f) + 0.024 * bell(s, 0.4, 0.17) * max(0, -f) - 0.014 * bell(s, 0.5, 0.2) * o * o + 0.022 * bell(s, 0.96, 0.14) * o + 0.012 * bell(s, 0.86, 0.07) * max(0, -f) - 0.02 * bell(s, 1.6, 0.2) * f * f;
const legR = (s, f, o, b) => LEG(s, 0) * (1 - b) + LEG(s, 1) * b + 0.03 * bell(s, 0.55, 0.35) * max(0, f) + 0.02 * bell(s, 0.75, 0.3) * max(0, o) + 0.022 * bell(s, 1.13, 0.12) * max(0, f * 0.6 - o * 0.8) + 0.02 * bell(s, 0.6, 0.35) * max(0, -f) + 0.05 * bell(s, 1.84, 0.23) * max(0, -f) + 0.014 * bell(s, 1.75, 0.2) * max(0, -o) - 0.03 * bell(s, 1.9, 0.35) * max(0, f) + 0.016 * bell(s, 1.42, 0.09) * max(0, f);
// the trunk, by height: half its width, its depth before and behind, and its middle
const BARE = curve([[0.5, 0.53, 0.38, 0.34, 0.02], [0.64, 0.56, 0.41, 0.36, 0], [0.85, 0.555, 0.41, 0.365, -0.01], [1.2, 0.625, 0.46, 0.42, -0.03], [1.55, 0.7, 0.5, 0.45, -0.03], [1.82, 0.7, 0.42, 0.44, -0.02], [2.02, 0.56, 0.29, 0.38, -0.01], [2.15, 0.38, 0.235, 0.29, 0.02], [2.25, 0.27, 0.22, 0.25, 0.05], [2.36, 0.235, 0.2, 0.235, 0.06]]);
const PADDED = curve([[0.5, 0.54, 0.39, 0.35, 0.02], [0.6, 0.565, 0.42, 0.38, 0.01], [0.7, 0.605, 0.46, 0.415, 0], [1.05, 0.63, 0.49, 0.45, -0.02], [1.4, 0.74, 0.565, 0.53, -0.03], [1.68, 0.85, 0.61, 0.6, -0.03], [1.94, 0.88, 0.58, 0.62, -0.02], [2.1, 0.83, 0.5, 0.58, -0.01], [2.21, 0.66, 0.42, 0.5, 0.01], [2.3, 0.42, 0.33, 0.41, 0.03], [2.38, 0.31, 0.29, 0.33, 0.05]]);
// a man's measures: k the cut of what he wears (see CUTS), b how heavy
function form(k, b) {
  const pd = k.pads, tr = (y, i) => mix(BARE(y, i), PADDED(y, i), pd * mix(1, ss(0.35, 0.85, pd), ss(1.95, 2.15, y))), belly = (y) => b * (0.17 * bell(y, 0.86, 0.36) + 0.05), wide = (y) => b * (0.13 * bell(y, 0.7, 0.45) + 0.045);
  const torso = (x, y, z) => { const rx = (tr(y, 0) + wide(y)) * k.bulk + k.loose * 0.6, dz = z - tr(y, 3), rz = (dz > 0 ? tr(y, 1) + belly(y) : tr(y, 2) + b * 0.08) * k.bulk + k.loose * 0.6, q = pow(pow(abs(x) / rx, 2.35) + pow(abs(dz) / rz, 2.35), 1 / 2.35); return (q - 1) * min(rx, rz) * 0.85; };
  const c = [mix(0.655, 0.8, pd) + 0.05 * b, mix(1.85, 1.985, pd), mix(0.055, 0.03, pd)], r = [mix(0.2, 0.285, pd) + 0.02 * b, mix(0.21, 0.2, pd) + 0.02 * b, mix(0.215, 0.38, pd) + 0.02 * b];
  const cap = (x, y, z) => { const q = hypot((abs(x) - c[0]) / r[0], (y - c[1] + mix(0.42, 0.26, pd) * (abs(x) - c[0])) / r[1], (z - c[2]) / r[2]); return (q - 1) * min(...r) * 0.8; };
  const limb = (x, y, z, A, B, u, l, s0, rad) => { const px = x - A[0], py = y - A[1], pz = z - A[2], t = max(-0.2, min(l, px * u[0] + py * u[1] + pz * u[2])), ox = px - u[0] * t, oy = py - u[1] * t, oz = pz - u[2] * t, len = hypot(ox, oy, oz); return len - rad(s0 + t, len > 1e-4 ? oz / len : 0, len > 1e-4 ? ox / len : 0); };
  // (a sleeve hangs clear of the arm, more at its end)
  const ease = (s) => k.ease * (0.35 + 0.65 * ss(0.25, k.sleeve, s)) * (1 - 0.8 * ss(1.3, 1.5, s)) + 0.045 * pd * bell(s, 0.2, 0.25), arm = (x, y, z) => min(limb(abs(x), y, z, SH, EL, U1, L1, 0, (s, f, o) => armR(s, f, o, b) * k.bulk + ease(s)), limb(abs(x), y, z, EL, WR, U2, L2, L1, (s, f, o) => armR(s, f, o, b) * k.bulk + ease(s)));
  const top = (x, y, z) => smin(smin(torso(x, y, z), cap(x, y, z), 0.16), arm(x, y, z), mix(0.12, 0.09, pd));
  // the trousers: their own ease, and the pads in them (k.thigh, k.knee: how far they stand out)
  const pad = (s, f, o) => k.thigh * ss(-0.03, 0.035, f * 0.88 + o * 0.38 - 0.6) * ss(0.3, 0.345, s) * ss(1.03, 0.985, s) + k.knee * ss(0.4, 0.62, f) * ss(1.19, 1.27, s) * ss(1.63, 1.55, s);
  const slack = (s) => k.slack * (k.long ? 0.75 + 0.5 * ss(1.0, 2.7, s) : 0.8 + 0.35 * bell(s, 1.1, 0.4)) * ss(-0.1, 0.35, s) + (k.long ? max(0, 0.185 - LEG(s, 0)) * ss(1.7, 2.4, s) : 0);
  const legP = (s, f, o) => legR(s, f, o, b) * k.bulk + 0.012 + slack(s) + pad(s, f, o);
  const leg = (x, y, z, g) => min(limb(abs(x), y, z, HIP, KN, V1, T1, 0, g), limb(abs(x), y, z, KN, AN, V2, T2, T1, g));
  const hipR = [0.6 + 0.09 * b, 0.36, 0.39 + 0.05 * b], seat = (x, y, z) => { const e = (hypot(x / hipR[0], (y - 0.2) / hipR[1], (z + 0.02) / hipR[2]) - 1) * 0.33, g = hypot(abs(x) - 0.26, (y - 0.1) * 0.9, z + 0.2 + 0.03 * b) - 0.27 - 0.03 * b; return smin(e, g, 0.12) - 0.4 * k.slack; };
  const waist = (x, y, z) => { const yy = max(y, 0.5), rx = (tr(yy, 0) * 0.93 + wide(yy)) * k.bulk, dz = z - tr(yy, 3), rz = ((dz > 0 ? tr(yy, 1) + belly(yy) * 0.55 : tr(yy, 2) + b * 0.06) * 0.93) * k.bulk; return max((hypot(x / rx, dz / rz) - 1) * min(rx, rz) * 0.9, 0.2 - y); };
  const low = (x, y, z) => smin(smin(seat(x, y, z), waist(x, y, z), 0.12), leg(x, y, z, legP), 0.1);
  return { b, top, low, torso, legP, arm, armRad: (s, f, o) => armR(s, f, o, b) * k.bulk, legRad: (s, f, o) => legR(s, f, o, b) * k.bulk, ease };
}
// out from a point inside to the skin of a shape
function cast(f, o, d, far) {
  let t = 0, last = 0; const N = 9;
  for (let i = 1; i <= N; i++) { t = far * i / N; if (f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t) > 0) break; last = t; if (i === N) return far; }
  let a = last, b = t; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) > 0) b = m; else a = m; }
  return (a + b) / 2;
}
const slope = (f, p) => { const e = 0.012, x = f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), y = f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), z = f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e); return unit([x, y, z]); };

// ------------------------------------------------------------ the weights --
const cut = (w) => { const l = Object.entries(w).filter(([, v]) => v > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 3), s = l.reduce((a, [, v]) => a + v, 0) || 1; return l.map(([k, v]) => [+k, v / s]); };
const armShare = (p) => ss(-0.35, 0.5, (abs(p[0]) - SH[0]) * U1[0] + (p[1] - SH[1]) * U1[1] + (p[2] - SH[2]) * U1[2]) * ss(0.48, 0.82, abs(p[0])) * ss(1.2, 1.6, p[1]);
function wTop(p) { const a = ss(0.5, 0.98, p[1]), b = ss(0.9, 1.42, p[1]), u = armShare(p); return cut({ 0: (1 - a) * (1 - u), 1: a * (1 - b) * (1 - u), 2: a * b * (1 - u), [p[0] > 0 ? 7 : 8]: u }); }
const wArm = (s) => (p) => { const k = ss(L1 - 0.15, L1 + 0.15, s), u = s > 0.75 ? 1 : max(armShare(p), ss(0.3, 0.6, s)), l = p[0] > 0; return cut({ 2: 1 - u, [l ? 7 : 8]: u * (1 - k), [l ? 9 : 10]: u * k }); };
const wLow = (s) => (p) => {
  const l = p[0] >= 0, q = ss(0.4, -0.22, p[1]) * mix(ss(-0.02, 0.2, abs(p[0])), 1, ss(0.02, -0.2, p[1])), k = s === undefined ? 0 : ss(T1 - 0.2, T1 + 0.17, s), f = s === undefined ? 0 : ss(-2.3, -2.5, p[1]), a = ss(0.5, 0.98, p[1]);
  return cut({ 0: (1 - q) * (1 - a), 1: (1 - q) * a, [l ? 13 : 14]: q * (1 - k), [l ? 15 : 16]: q * k * (1 - f), [l ? 17 : 18]: q * k * f });
};
const one = (b) => () => [[b, 1]];

// --------------------------------------------------------------- the mesh --
class Made {
  constructor() { this.p = []; this.q = []; this.n = []; this.uv = []; this.b = []; this.w = []; this.i = []; this.N = 0; }
  vert(p, q, n, uv, w, reg, ao) { this.p.push(...p); this.q.push(q[0] - p[0], q[1] - p[1], q[2] - p[2]); this.n.push(...n); this.uv.push(uv[0], uv[1]); const x = [0, 1, 2].map((k) => w[k] || [0, 0]); this.b.push(x[0][0], x[1][0], x[2][0], reg); this.w.push(x[0][1], x[1][1], x[2][1], sat(ao)); return this.N++; }
  // three corners, wound so as to face the way their normals do
  tri(a, b, c) {
    const { p, n } = this, x1 = p[b * 3] - p[a * 3], y1 = p[b * 3 + 1] - p[a * 3 + 1], z1 = p[b * 3 + 2] - p[a * 3 + 2], x2 = p[c * 3] - p[a * 3], y2 = p[c * 3 + 1] - p[a * 3 + 1], z2 = p[c * 3 + 2] - p[a * 3 + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2;
    if (nx * nx + ny * ny + nz * nz < 1e-12) return;
    const s = nx * (n[a * 3] + n[b * 3] + n[c * 3]) + ny * (n[a * 3 + 1] + n[b * 3 + 1] + n[c * 3 + 1]) + nz * (n[a * 3 + 2] + n[b * 3 + 2] + n[c * 3 + 2]); if (s >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
  }
  // a sheet of U by V points: at(u, v, heavy) gives a point; the normal is a shape's own (o.of) or the sheet's
  sheet(U, V, at, o) {
    const A = [], B = [], base = this.N, id = (i, j) => j * (U + 1) + i;
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { A.push(at(i / U, j / V, 0)); B.push(o.stiff ? A.at(-1) : at(i / U, j / V, 1)); }
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const p = A[id(i, j)]; let n;
      if (o.of) n = slope(o.of, p);
      else { const l = i ? i - 1 : o.wrap ? U - 1 : 0, r = i < U ? i + 1 : o.wrap ? 1 : U, a = sub(A[id(r, j)], A[id(l, j)]), b = sub(A[id(i, min(V, j + 1))], A[id(i, max(0, j - 1))]); n = unit(cross(a, b)); if (hypot(...n) < 0.5) n = [0, 1, 0]; if (o.flip) n = n.map((x) => -x); }
      if (o.nrm) n = o.nrm(n, i / U, j / V, p);
      this.vert(p, B[id(i, j)], n, o.uv ? o.uv(i / U, j / V, p) : [i / U, j / V], (typeof o.w === 'function' && o.w.length === 2 ? o.w(p, j / V) : o.w(p)), o.reg, o.ao ? o.ao(p, n, i / U, j / V) : 1);
    }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { if (o.keep && !o.keep((i + 0.5) / U, (j + 0.5) / V)) continue; const a = base + id(i, j), b = a + 1, c = a + U + 1, d = c + 1; this.tri(a, c, b); this.tri(b, c, d); }
  }
  // a round bar through some points
  bar(pts, r, reg, n = 14, m = 6, w = one(4), ao = 1, lap = false) {
    const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), lap, 'centripetal'), F = c.computeFrenetFrames(n, lap), P = Array.from({ length: n + 1 }, (_, j) => c.getPointAt(j / n));
    const at = (u, v) => { const j = Math.round(v * n), a = u * TAU, N = F.normals[j], B = F.binormals[j], p = P[j]; return [p.x + r * (cos(a) * N.x + sin(a) * B.x), p.y + r * (cos(a) * N.y + sin(a) * B.y), p.z + r * (cos(a) * N.z + sin(a) * B.z)]; };
    this.sheet(m, n, at, { reg, w, wrap: true, stiff: true, ao: () => ao, nrm: (_, u, v, p) => { const q = P[Math.round(v * n)]; return unit([p[0] - q.x, p[1] - q.y, p[2] - q.z]); }, uv: (u, v) => [u, v] });
  }
  // a flat strap through some points, its face away from a middle
  ribbon(pts, wide, thick, reg, mid, n = 14, w = one(4), ao = 1) {
    const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'centripetal'), len = c.getLength();
    const F = Array.from({ length: n + 1 }, (_, j) => { const p = c.getPointAt(j / n).toArray(), t = c.getTangentAt(j / n).toArray(), o = unit(sub(p, mid)), x = unit(cross(t, o)), y = cross(x, t); return { p, x, y: dot(y, o) < 0 ? y.map((v) => -v) : y }; });
    const ring = [[-1, 0], [-0.86, 1], [0.86, 1], [1, 0]];
    this.sheet(3, n, (u, v) => { const f = F[Math.round(v * n)], [a, h] = ring[Math.round(u * 3)]; return f.p.map((x, i) => x + f.x[i] * a * wide / 2 + f.y[i] * h * thick); }, { reg, w, stiff: true, ao: () => ao, uv: (u, v) => [u, v * len], nrm: (_, u, v) => { const f = F[Math.round(v * n)], [a] = ring[Math.round(u * 3)]; return unit(f.y.map((x, i) => x + f.x[i] * a * 0.55)); } });
  }
  // a piece of humans.js: its regions renamed, what is not wanted left out, its points moved
  piece(s, { reg, keep = () => true, move, bone, ao = 1 }) {
    const c = s.position.count, map = new Int32Array(c).fill(-1), P = s.position, ix = s.index.array, need = new Uint8Array(c), at = (i) => [P.getX(i), P.getY(i), P.getZ(i)];
    const tris = []; for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], d = ix[t + 2]; if ([a, b, d].every((i) => keep(s.aBone.array[i * 4 + 3], at(i)))) { tris.push(a, b, d); need[a] = need[b] = need[d] = 1; } }
    for (let i = 0; i < c; i++) if (need[i]) { let p = at(i), q = p; const r = s.aBone.array[i * 4 + 3]; if (move) { q = move(p, r, 1); p = move(p, r, 0); } const w = bone !== undefined ? [[bone, 1]] : [0, 1, 2].map((k) => [s.aBone.array[i * 4 + k], s.aWgt.array[i * 4 + k] / 255]); map[i] = this.vert(p, q, unit([s.normal.getComponent(i, 0), s.normal.getComponent(i, 1), s.normal.getComponent(i, 2)]), [s.uv.getX(i), s.uv.getY(i)], w, reg(r, at(i)), min(1, s.aWgt.array[i * 4 + 3] / 255 * ao)); }
    for (let t = 0; t < tris.length; t += 3) this.i.push(map[tris[t]], map[tris[t + 1]], map[tris[t + 2]]);
  }
  done() {
    const u8 = (a, k) => new THREE.BufferAttribute(Uint8Array.from(a, (x) => Math.round(x * k)), 4, k > 1), nn = new Int8Array(this.N * 4); for (let i = 0; i < this.N; i++) for (let k = 0; k < 3; k++) nn[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127);
    // (three shares that make one, whatever the rounding)
    const w = u8(this.w, 255); for (let i = 0; i < this.N; i++) w.array[i * 4] = 255 - w.array[i * 4 + 1] - w.array[i * 4 + 2];
    return { position: new THREE.BufferAttribute(Float32Array.from(this.p), 3), aBig: new THREE.BufferAttribute(Float32Array.from(this.q), 3), normal: new THREE.BufferAttribute(nn, 4, true), aUv: new THREE.BufferAttribute(Float32Array.from(this.uv), 2), aBone: u8(this.b, 1), aWgt: w, index: new THREE.BufferAttribute(this.N > 65535 ? Uint32Array.from(this.i) : Uint16Array.from(this.i), 1), tris: this.i.length / 3 };
  }
}
const flip = (m, f) => (u, v, b) => { const p = f(u, v, b); return m > 0 ? p : [-p[0], p[1], p[2]]; };

// ---------------------------------------------------------------- the body --
// how finely, by distance: near, middle, far
const FINE = [{ torso: [40, 28], sleeve: [26, 12], arm: [16, 16], hip: [36, 9], leg: [28, 34], calf: [18, 16], shoe: [26, 6] }, { torso: [22, 13], sleeve: [12, 6], arm: [8, 8], hip: [18, 4], leg: [11, 12], calf: [8, 7], shoe: [12, 3] }, { torso: [10, 6], sleeve: [6, 3], arm: [4, 4], hip: [8, 2], leg: [8, 9], calf: [6, 4], shoe: [8, 2] }];
// where a jersey's collar ends
export const collarTop = (pads) => (pads > 0.5 ? 2.35 : pads ? 2.215 : 2.28);
function clothed(M, k, lod) {
  const F = [form(k, 0), form(k, 1)], D = FINE[lod], hem = k.sleeve, all = (p) => min(F[0].top(...p), F[0].low(...p)), ao = (p, n) => { const e = 0.16, d = all([p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e]) / e; return 0.35 + 0.65 * sat(d); };
  // the jersey, from inside the trousers up to the collar and over its edge
  const y0 = k.out ? 0.3 : 0.575, y1 = collarTop(k.pads), V = D.torso[1];
  M.sheet(D.torso[0], V, (u, v, b) => {
    const a = u * TAU, last = v > 1 - 0.5 / V, y = last ? y1 - 0.05 : mix(y0, y1, pow(min(1, v * V / (V - 1)), 0.86)), o = [0, y, mix(-0.01, 0.035, ss(1.6, 2.2, y))], d = [sin(a), 0, cos(a)];
    let r = cast(F[b].top, o, d, 1.3);
    if (y < 0.85) { const t = ss(0.85, 0.7, y), l = cast(F[b].low, [0, k.out ? max(0.2, y) : min(y, 0.57), 0], d, 1); r = mix(r, max(r, k.out ? l + 0.045 : l + 0.012 + 0.055 * bell(y, 0.665, 0.07)), t); if (v === 0) r = k.out ? r - 0.02 : l - 0.05; }
    const x = abs(d[0] * r); if (x > 0.8 + 0.05 * b) r *= (0.8 + 0.05 * b) / x; if (last) r *= 0.9;
    // (the collar dips before; it blouses over the belt)
    const dip = -(k.vee + 0.16 * ss(0.5, 1, k.pads)) * ss(2.0, y1, y) * pow(max(0, cos(a)), 3) - 0.05 * ss(0.5, 1, k.pads) * ss(2.1, y1, y) * abs(sin(a)) + (k.out ? 0 : 0.022 * sin(3 * a + 1) * ss(0.66, 0.6, y)); return [d[0] * r, y + dip - (last ? 0.05 : 0), o[2] + d[2] * r - dip * 0.25];
  }, { reg: R.JERSEY, wrap: true, of: F[0].top, w: wTop, ao, uv: (u, v, p) => [(u - 0.5) * 3.8, p[1]] });
  for (const m of [1, -1]) {
    // the sleeve, over the pad's cap and down the arm; its end turned in
    const SV = D.sleeve[1], s0 = -0.12;
    M.sheet(D.sleeve[0], SV, flip(m, (u, v, b) => {
      const last = v > 1 - 0.5 / SV, s = last ? hem - 0.03 : mix(s0, hem, min(1, v * SV / (SV - 1))), A = armAt(s), a = u * TAU, d = A.n.map((x, i) => x * cos(a) + A.h[i] * sin(a));
      let r = cast(F[b].top, A.p, d, 0.52); if (s > 0.12) r = mix(r, F[b].armRad(s, cos(a), sin(a)) + F[b].ease(s), ss(0.12, 0.36, s)); if (last) r -= 0.03; if (v === 0) r -= 0.035; else r += 0.004; return A.p.map((x, i) => x + d[i] * r);
    }), { reg: R.SLEEVE, wrap: true, of: F[0].top, w: (p, v) => wArm(mix(s0, hem, v))(p), ao: (p, n, u, v) => ao(p, n) * (v > 0.99 ? 0.5 : 1), uv: (u, v) => [u * 1.5, v > 1 - 0.5 / SV ? hem + 0.02 : mix(s0, hem, min(1, v * SV / (SV - 1)))] });
    // the arm in it
    if (hem < 1.55) M.sheet(D.arm[0], D.arm[1], flip(m, (u, v, b) => { const s = mix(max(0.15, hem - 0.1), L1 + L2 + 0.05, v), A = armAt(s), a = u * TAU, r = F[b].armRad(s, cos(a), sin(a)); return A.p.map((x, i) => x + (A.n[i] * cos(a) + A.h[i] * sin(a)) * r); }), { reg: R.ARM, wrap: true, w: (p, v) => wArm(mix(max(0.15, hem - 0.1), L1 + L2 + 0.05, v))(p), ao: (p, n, u, v) => { const s = mix(max(0.15, hem - 0.1), L1 + L2, v); return 0.3 + 0.7 * ss(hem - 0.06, hem + 0.16, s); }, uv: (u, v) => [u * 1.1, mix(max(0.15, hem - 0.1), L1 + L2 + 0.05, v)], nrm: (n, u, v, p) => { const A = armAt(mix(max(0.15, hem - 0.1), L1 + L2 + 0.05, v)), o = [abs(p[0]) - A.p[0], p[1] - A.p[1], p[2] - A.p[2]]; return dot([n[0] * m, n[1], n[2]], o) < 0 ? n.map((x) => -x) : n; } });
    // the trousers' leg
    const h = k.hem, LV = D.leg[1];
    M.sheet(D.leg[0], LV, flip(m, (u, v, b) => {
      const last = v > 1 - 0.5 / LV, s = last ? h - 0.03 : mix(-0.12, h, min(1, v * LV / (LV - 1))), A = legAt(s), a = (u - 0.25) * TAU, d = A.n.map((x, i) => x * cos(a) + A.h[i] * sin(a));
      let r = cast(F[b].low, A.p, d, 0.62) - 0.014 * ss(0.2, 0.1, s); if (!k.long) { const g = ss(h - 0.16, h, s); r = mix(r, F[b].legRad(s, cos(a), sin(a)) + 0.022, g); } if (last) r -= 0.03; const p = A.p.map((x, i) => x + d[i] * r); if (p[0] < 0.004) p[0] = 0.004; return p;
    }), { reg: R.PANTS, wrap: true, of: F[0].low, w: (p, v) => wLow(mix(-0.12, h, v))(p), ao, uv: (u, v) => [(0.5 - u) * 1.7, v > 1 - 0.5 / LV ? h + 0.02 : mix(-0.12, h, min(1, v * LV / (LV - 1)))] });
    // the leg below, stockinged or bare, into the shoe
    if (h < 2.5) M.sheet(D.calf[0], D.calf[1], flip(m, (u, v, b) => { const s = mix(h - 0.18, T1 + T2 + 0.06, v), A = legAt(s), a = u * TAU, r = F[b].legRad(s, cos(a), sin(a)) + 0.012 * ss(k.sock - 0.012, k.sock + 0.012, s) - 0.045 * ss(h + 0.01, h - 0.05, s); return A.p.map((x, i) => x + (A.n[i] * cos(a) + A.h[i] * sin(a)) * r); }), { reg: R.LEG, wrap: true, w: (p, v) => wLow(mix(h - 0.18, T1 + T2 + 0.06, v))(p), ao: (p, n, u, v) => 0.45 + 0.55 * ss(h - 0.03, h + 0.12, mix(h - 0.18, T1 + T2, v)), uv: (u, v) => [u * 1.3, mix(h - 0.18, T1 + T2 + 0.06, v)], nrm: (n, u, v, p) => { const A = legAt(mix(h - 0.18, T1 + T2 + 0.06, v)), o = [abs(p[0]) - A.p[0], p[1] - A.p[1], p[2] - A.p[2]]; return dot([n[0] * m, n[1], n[2]], o) < 0 ? n.map((x) => -x) : n; } });
    shoe(M, k, m, D.shoe, lod);
  }
  // the seat of the trousers, from the waistband down
  const HV = D.hip[1];
  M.sheet(D.hip[0], HV, (u, v, b) => {
    const a = u * TAU, first = v < 0.5 / HV, y = first ? 0.55 : mix(k.out ? 0.5 : 0.615, -0.1, (v * HV - 1) / (HV - 1)), o = [0, y, 0], d = [sin(a), 0, cos(a)]; let r = v > 0.999 ? 0.02 : cast(F[b].low, o, d, 1.0) - 0.014 * ss(0.1, 0.02, y);
    if (first) r -= 0.04; return [d[0] * r, y, d[2] * r];
  }, { reg: R.PANTS, wrap: true, of: F[0].low, w: wLow(), ao, uv: (u, v, p) => { const q = [abs(p[0]) - HIP[0], p[1] - HIP[1], p[2] - HIP[2]], A = legAt(0); return [Math.atan2(dot(q, A.n), dot(q, A.h)) / TAU * 1.7, dot(q, V1)]; } });
  // a shirt's collar, folded over, and a tie down the front of it (the coaches of 1947 and 1978)
  if (k.turned && lod < 2) for (const m of [1, -1]) M.sheet(lod ? 5 : 9, lod ? 1 : 3, flip(m, (u, v, b) => { const a = mix(0.13, PI, u), y = collarTop(k.pads) + 0.055 - 0.085 * v - 0.075 * v * pow(max(0, cos(a)), 2) - 0.07 * pow(max(0, cos(a)), 2), yy = min(y, collarTop(k.pads) + 0.02), r = cast(F[b].top, [0, yy, 0.03], [sin(a), 0, cos(a)], 1), r0 = cast(F[b].top, [0, collarTop(k.pads) + 0.02, 0.03], [sin(a), 0, cos(a)], 1), rr = min(r, r0 + 0.045) + 0.012 + 0.03 * v; return [sin(a) * rr, y, 0.03 + cos(a) * rr]; }), { reg: R.COLLAR, w: wTop, uv: (u, v) => [u, v], nrm: (n, u, v, p) => (dot(n, [p[0], 0.1, p[2]]) < 0 ? n.map((x) => -x) : n), ao: () => 0.95 });
  if (k.tie && lod < 2) M.sheet(3, lod ? 4 : 9, (u, v, b) => { const y = mix(2.1, 0.66, v), w = (v < 0.06 ? 0.05 : mix(0.035, 0.088, v)) * (v > 0.99 ? 0.3 : 1), x = mix(-w, w, u), r = cast(F[b].top, [0, y, 0], unit([x, 0, 1]), 1.2); return [x, y, r + 0.016 + 0.016 * sin(PI * u)]; }, { reg: R.TIE, w: wTop, uv: (u, v) => [u * 0.18, v * 1.5], nrm: (n) => (n[2] < 0 ? n.map((x) => -x) : n) });
  // a towel at the belt, for those who have one (players.js folds away the rest)
  if (lod < 2 && k.towel) M.sheet(4, 6, (u, v, b) => { const x = mix(-0.2, 0.2, u) * (1 - 0.15 * v), y = mix(0.54, -0.5, v), z = 0.0; const r = cast(F[b].low, [0, max(y, 0.05), 0], unit([0.75 + x, 0, 1]), 1.0), d = unit([0.75 + x, 0, 1]); return [d[0] * (r + 0.11 + 0.02 * sin(u * 9)), y, z + d[2] * (r + 0.11 + 0.02 * sin(u * 9))]; }, { reg: R.TOWEL, w: (p) => cut({ 0: 1 - 0.45 * ss(0.4, -0.2, p[1]), 13: 0.45 * ss(0.4, -0.2, p[1]) }), nrm: (n) => (n[2] < 0 ? n.map((x) => -x) : n), uv: (u, v) => [u * 0.2, v * 0.75] });
}
// a shoe: k.boot how high it comes (feet above the ankle joint). Its upper is drawn in from the edge of the sole to the ridge of the
// instep; laces cross over the tongue; the sole has a rim and cleats. High and black, laced to the shin, as on the bench in 1945
// and in the portrait of 1939; cut low since the seventies (1978, 1989).
function shoe(M, k, m, [U, V], lod) {
  const y0 = -2.7, c = AN[0] - 0.005, top = curve([[-0.24, 0.27], [-0.14, 0.33], [0.06, 0.36], [0.2, 0.305], [0.34, 0.235], [0.5, 0.19], [0.64, 0.17], [0.76, 0.145], [0.8, 0.13]]), wide = curve([[-0.24, 0.1], [-0.1, 0.113], [0.1, 0.108], [0.25, 0.118], [0.48, 0.16], [0.62, 0.163], [0.8, 0.14]]);
  const foot = one(m > 0 ? 17 : 18), bend = (z) => 0.035 * ss(0.5, 0.8, z), mid = (z) => c + 0.07 * z - 0.014 * ss(0.4, 0.8, z);
  const edge = (u, more) => { const a = u * TAU, z = 0.28 + (0.52 + more) * cos(a), w = (wide(z, 0) + more) * pow(abs(sin(a)), 0.62) * sign(sin(a)); return [w, z]; }, spine = (z) => min(0.6, max(-0.1, z));
  const put = (w, z, y) => [mid(z) + w, y0 + y + bend(z), z], opt = (reg, o) => ({ reg, wrap: true, w: foot, stiff: true, ...o });
  M.sheet(U, V, flip(m, (u, v) => { const [w, z] = edge(u, 0), t = v * PI / 2, p = pow(max(0, cos(t)), 0.72), zz = mix(spine(z), z, p); return put(w * p, zz, 0.045 + (top(zz, 0) - 0.045) * pow(sin(t), 0.86)); }), opt(R.SHOE, { ao: (p, n, u, v) => 0.6 + 0.4 * ss(0, 0.4, v), uv: (u, v) => { const [w, z] = edge(u, 0), p = pow(max(0, cos(v * PI / 2)), 0.72); return [w * p, mix(spine(z), z, p)]; }, nrm: (n, u, v, p) => { const o = [p[0] - m * mid(spine(p[2])), p[1] - y0 - 0.06, p[2] - spine(p[2])]; return v > 0.999 ? unit([0, 1, 0.35]) : dot(n, o) < 0 ? n.map((x) => -x) : n; } }));
  if (lod === 2) return collar();
  // the sole: its rim, and its underside
  const rim = [[0.004, -0.004], [0.014, 0.012], [0.014, 0.046], [-0.004, 0.056]], RV = lod ? 1 : 3;
  M.sheet(U, RV, flip(m, (u, v) => { const [r, y] = rim[lod ? (v ? 2 : 0) : Math.round(v * 3)], [w, z] = edge(u, r); return put(w, z, y); }), opt(R.SOLE, { ao: () => 0.7, uv: (u, v) => [u, 0.1 + v], nrm: (n, u) => { const [w, z] = edge(u, 0); return unit([m * w, 0.15, z - spine(z)]); } }));
  M.sheet(U, 1, flip(m, (u, v) => { const [w, z] = edge(u, 0.004); return put(v ? 0 : w, v ? spine(z) : z, -0.003); }), opt(R.SOLE, { ao: () => 0.6, uv: () => [0, 0], nrm: () => [0, -1, 0] }));
  if (k.cleats) for (const [x, zz] of lod ? [[0, 0.5], [0, -0.1]] : [[-0.08, 0.62], [0.08, 0.62], [-0.1, 0.42], [0.1, 0.42], [-0.08, 0.24], [0.08, 0.24], [-0.06, -0.1], [0.06, -0.1]]) M.sheet(5, 1, flip(m, (u, v) => { const r = v ? 0.012 : 0.021; return [mid(zz) + x + cos(u * TAU) * r, y0 + 0.004 - 0.048 * v + bend(zz), zz + sin(u * TAU) * r]; }), { reg: R.SOLE, wrap: true, w: foot, stiff: true, ao: () => 0.6, uv: () => [0, 0], nrm: (n, u) => [cos(u * TAU) * m, 0, sin(u * TAU)] });
  collar();
  // the collar round the ankle, higher on a boot, its tongue standing up before
  function collar() {
    if (k.long && lod) return;
    const h = k.boot, C = lod ? 2 : 5, B = [0, 1].map((b) => form(k, b)), yt = AN[1] + h, ring = (y, a, b, more) => { const s = min(T1 + (KN[1] - y) / -V2[1], T1 + T2), A = legAt(s), r = B[b].legRad(s, cos(a), sin(a)) + 0.028 + more + 0.02 * ss(-2.35, -2.5, y); return [A.p[0] + r * sin(a), y, A.p[2] + r * cos(a) * 1.12 + 0.02 * ss(-2.3, -2.5, y)]; };
    const CU = lod ? 8 : 16;
    M.sheet(CU, C, flip(m, (u, v, b) => { const last = v === 1, a = u * TAU, y = mix(-2.5, yt, min(1, v * C / (C - 1))), p = ring(y, a, b, last ? -0.025 : 0), g = ss(-2.5, yt, y); p[1] += (0.05 * pow(max(0, cos(a)), 5) + 0.012 * max(0, -cos(a)) - 0.02 * abs(sin(a))) * g - (last ? 0.03 : 0); return p; }), { reg: R.SHOE, wrap: true, w: wLow(2.9), ao: (p, n, u, v) => (v === 1 ? 0.4 : 0.9), uv: (u) => { const a = u * TAU; return [cos(a) > 0 ? sin(a) * 0.15 : 0.15 * sign(sin(a) || 1), 0.3]; }, nrm: (n, u) => { const o = [sin(u * TAU) * m, 0, cos(u * TAU)]; return dot(n, o) < 0 ? n.map((x) => -x) : n; } });
    if (lod || !k.lace) return;
    // the laces, crossed over the tongue
    const way = []; for (const z of [0.445, 0.4, 0.355]) way.push([mid(z), y0 + top(z, 0) + 0.007, z]); const p0 = way[2], p1 = ring(-2.33, 0, 0, 0.012); for (const t of [0.33, 0.67]) way.push(p0.map((x, i) => mix(x, p1[i], t))); for (let y = -2.33; y < yt - 0.02; y += 0.055) { const p = ring(y, 0, 0, 0.01); way.push([p[0], y + 0.01, p[2]]); }
    for (let i = 0; i + 1 < way.length; i++) for (const t of i + 1 < way.length ? [1, -1] : [1]) { const a = way[i], b = way[i + 1], q = (w, f, d) => [mix(a[0], b[0], f) + w, mix(a[1], b[1], f) - d * 0.6, mix(a[2], b[2], f) - d]; M.bar([q(-0.048 * t, 0.1, 0.014), q(0, 0.5, t > 0 ? 0 : 0.004), q(0.048 * t, 0.9, 0.014)].map((p) => [p[0] * m, p[1], p[2]]), 0.0072, R.LACE, 2, 3, wLow(2.9), 0.9); }
  }
}

// ------------------------------------------------------------- the helmet --
const HC = [0, 2.7, 0.13];
// A shell's skin in a direction: f from the brow (0) round to the nape (pi), e up from its middle. Three makes, by what the
// photographs of each time here show: 'leather' (to 1946, 1921 and 1923 prints), 'plain' and its sisters (hard shell, a low ridge along the
// crown, 1949-66), 'cage' (1967 on: fuller behind, jaw pieces), and 'late' (after 2010: the general look of the day, no maker's).
// GENERAL for the time, not read off a picture here: how the leather is pieced, the ear holes and vents, the linings' colour before 1967.
function shell(kind) {
  const L = kind === 'leather', late = kind === 'late', rx = L ? 0.364 : late ? 0.425 : 0.412, up = L ? 0.4 : 0.452, fz = L ? 0.45 : 0.49, bz = L ? 0.38 : late ? 0.46 : 0.44;
  const at = (f, e, out = 0) => {
    const ce = cos(e), se = sin(e), x = sin(f) * ce, z = cos(f) * ce, down = max(0, -se), n = 2.25, rz = z > 0 ? fz : bz, q = pow(pow(abs(x) / rx, n) + pow(abs(se) / (se > 0 ? up : 0.62), n) + pow(abs(z) / rz, n), -1 / n); let r = q;
    // (in towards the jaw below; the nape tucked in)
    const s = 1 - (L ? 0.3 : 0.16) * down * (z < 0 ? 1.5 : 1); let px = x * r * s, py = se * r, pz = z * r * s;
    let k = out; if (!L && se > 0) k += kind === 'late' ? 0.014 * ss(0.075, 0.1, abs(px)) * ss(0.22, 0.17, abs(px)) * ss(0.0, 0.2, se) : kind === 'cage' ? 0.006 * ss(0.12, 0.05, abs(px)) : 0.012 * ss(0.075, 0.03, abs(px));
    if (late && z < -0.2) k += 0.016 * ss(0.25, 0.05, abs(se + 0.1));
    const l = hypot(px, py, pz); return [HC[0] + px * (1 + k / l), HC[1] + py * (1 + k / l), HC[2] + pz * (1 + k / l)];
  };
  // its lower edge: the brow, down before the ear, the jaw or the ear flap, the nape
  const brow = L ? 0.23 : 0.36, jaw = L ? -0.7 : -0.86, nape = L ? -0.62 : -0.66, f1 = L ? 0.9 : 0.78, f2 = L ? 1.32 : 1.08;
  const edge = (f) => { f = abs(f); const a = ss(f1, f2, f), b = ss(1.75, 2.5, f); return mix(mix(brow + 0.05 * f, jaw, a), nape, b) + (L ? 0 : 0.05 * bell(f, f2 + 0.05, 0.12)); };
  // points of the edge, evenly spaced along it
  const N = 400, len = [0], pt = (i) => { const f = -PI + TAU * i / N; return at(f, edge(f)); }; for (let i = 1; i <= N; i++) len.push(len[i - 1] + dist(pt(i), pt(i - 1)));
  const f = (u) => { const w = u * len[N]; let i = 1; while (i < N && len[i] < w) i++; return -PI + TAU * (i - 1 + (w - len[i - 1]) / (len[i] - len[i - 1] || 1)) / N; };
  return { at, edge, f, L, late };
}
function helmet(M, kind, lod) {
  const S = shell(kind === 'bars1' || kind === 'bars2' || kind === 'shell' ? 'plain' : kind), W = one(4), U = [60, 26, 12][lod], V = [15, 7, 4][lod], mid = HC, out = (n, u, v, p) => (dot(n, sub(p, mid)) < 0 ? n.map((x) => -x) : n);
  const at = (t) => (u, v) => { const f = S.f(u), e0 = S.edge(f); return S.at(f, mix(PI / 2, e0, pow(v, 0.9)), t); };
  M.sheet(U, V, at(0), { reg: R.SHELL, wrap: true, w: W, stiff: true, nrm: out, ao: (p) => 0.75 + 0.25 * ss(2.35, 2.7, p[1]), uv: (u, v, p) => [p[2], p[1]] });
  if (lod === 2) { if (kind === 'cage' || kind === 'late') for (const y of [2.6, 2.42]) M.ribbon([[-0.36, y, 0.42], [0, y, 0.78], [0.36, y, 0.42]], 0.05, 0.02, R.CAGE, [0, y, 0.2], 4); return; }
  // its thickness: the rim, and what lines it
  const rim = lod ? 1 : 2; M.sheet(U, rim, (u, v) => { const f = S.f(u), e = S.edge(f), a = v * PI / 2; return S.at(f, e - 0.012 * sin(a * 2), -0.04 * v); }, { reg: R.SHELL, wrap: true, w: W, stiff: true, ao: () => 0.9, uv: () => [9, 9], nrm: (n, u, v, p) => { const f = S.f(u), e = S.edge(f), a = S.at(f, e), b = S.at(f, e + 0.1), d = unit(sub(a, b)), o = unit(sub(p, mid)); return unit(d.map((x, i) => x + o[i] * (0.6 - 1.2 * v))); } });
  M.sheet(U, V >> 1, (u, v) => { const f = S.f(u), e0 = S.edge(f); return S.at(f, mix(PI / 2, e0 + 0.03, v), -0.05 - 0.02 * sin(v * 3)); }, { reg: R.LINING, wrap: true, w: W, stiff: true, nrm: (n, u, v, p) => (dot(n, sub(p, mid)) > 0 ? n.map((x) => -x) : n), ao: (p, n, u, v) => 0.2 + 0.5 * pow(v, 4), uv: (u, v, p) => [p[2], p[1]] });
  // a point on the skin at a side (s), a height y and a depth z
  const on = (s, y, z, t = 0.012) => { const f = Math.atan2(s * 0.41 * sqrt(max(0.05, 1 - ((z - HC[2]) / 0.5) ** 2)), z - HC[2]), h = 0.44, e = Math.atan2(y - HC[1], h); return S.at(f, e, t); };
  const side = [-1, 1], tube = (p, r, n = 12) => M.bar(p, r, R.CAGE, lod ? max(5, n >> 1) : n, lod ? 4 : 7);
  if ((kind === 'cage' || S.late) && lod === 0) for (const s of side) {
    // the jaw pads inside, white in the photographs of 1980 and 1993, and the pad at the brow
    M.sheet(6, 6, (u, v) => { const a = mix(0.62, 1.25, u), y = mix(2.36, 2.66, v), k = 0.315 + 0.05 * sin(PI * u) * 0 - 0.035 * sin(PI * v) * sin(PI * u); return [s * sin(a) * k * 1.12, y, HC[2] + cos(a) * k * 1.02]; }, { reg: R.CUP, w: W, stiff: true, nrm: (n, u, v, p) => { const o = [-p[0], 0, 0.5]; return dot(n, o) < 0 ? n.map((x) => -x) : n; }, ao: () => 0.5, uv: (u, v) => [u, v] });
  }
  if (!S.L && lod === 0) M.sheet(14, 3, (u, v) => { const f = mix(-0.8, 0.8, u), e = S.edge(f); return S.at(f, e + mix(0.1, -0.14, v), -0.045 - 0.028 * sin(PI * v)); }, { reg: R.CUP, w: W, stiff: true, nrm: out, ao: () => 0.55, uv: (u, v) => [u, v] });
  if (kind === 'bars1' || kind === 'bars2') {
    const bar = (y, d, r) => tube([on(-1, y + 0.03, 0.3), [-0.38, y, 0.5], [-0.24, y - 0.01, d - 0.09], [0, y - 0.01, d], [0.24, y - 0.01, d - 0.09], [0.38, y, 0.5], on(1, y + 0.03, 0.3)], r, 20);
    if (kind === 'bars1') bar(2.47, 0.79, 0.027); else { bar(2.53, 0.8, 0.022); bar(2.4, 0.79, 0.022); }
  }
  if (kind === 'cage' || kind === 'late') {
    // the cage after the close photographs: from the brow's clips down the sides, two or three bars across, uprights between
    const late = kind === 'late', r = late ? 0.0125 : 0.0145, arc = (y, d, w, back, dy = 0) => [[-w, y + dy, back], [-w * 0.93, y + dy * 0.4, mix(back, d, 0.45)], [-w * 0.55, y, d - 0.055], [0, y, d], [w * 0.55, y, d - 0.055], [w * 0.93, y + dy * 0.4, mix(back, d, 0.45)], [w, y + dy, back]];
    tube(arc(2.845, 0.67, 0.375, 0.4, -0.03), r, 18); tube(arc(late ? 2.6 : 2.575, 0.78, 0.375, 0.42, 0.02), r, 20); tube(arc(2.48, 0.815, 0.365, 0.42, 0.0), r, 20); tube(arc(2.36, 0.79, 0.33, 0.42, 0.06), r, 20);
    if (late) tube(arc(2.79, 0.7, 0.385, 0.38, -0.05), r, 18);
    for (const s of side) {
      tube([[s * 0.2, 2.85, 0.632], [s * 0.225, 2.72, 0.71], [s * 0.235, 2.59, 0.735], [s * 0.225, 2.48, 0.762], [s * 0.2, 2.355, 0.742]], r, 10);
      tube([[s * 0.375, 2.82, 0.4], [s * 0.4, 2.7, 0.43], [s * 0.385, 2.59, 0.44], [s * 0.365, 2.45, 0.43], [s * 0.33, 2.42, 0.42]], r, 8); tube([[s * 0.075, 2.578, 0.777], [s * 0.078, 2.48, 0.808], [s * 0.07, 2.36, 0.785]], r, 6);
      tube([[s * 0.39, 2.66, 0.43], on(s, 2.65, 0.28, 0.02)], r, 4); M.ribbon([on(s, 2.69, 0.27, 0.004), on(s, 2.62, 0.27, 0.004)], 0.075, 0.02, R.PLATE, mid, 2);
    }
    // the plate at the brow that holds it, with a word on it from the eighties (players.js)
    M.sheet(8, 3, (u, v) => { const f = mix(0.29, -0.29, u), h = [0.014, 0.03, 0.03, 0.012][Math.round(v * 3)]; return S.at(f, mix(0.535, 0.385, v), h); }, { reg: R.PLATE, w: W, stiff: true, nrm: out, uv: (u, v) => [1 - u, v] });
  }
  // the strap under the chin: a cup of its own from the shell of the fifties on, a mere thong before
  if (S.L) { M.ribbon([on(-1, 2.42, 0.2, -0.03), [-0.27, 2.32, 0.34], [-0.1, 2.262, 0.42], [0, 2.258, 0.43], [0.1, 2.262, 0.42], [0.27, 2.32, 0.34], on(1, 2.42, 0.2, -0.03)], 0.045, 0.012, R.STRAP, [0, 2.5, 0.2], lod ? 8 : 18); return; }
  const four = kind === 'cage' || kind === 'late';
  for (const s of side) { M.ribbon([[s * 0.09, 2.285, 0.45], [s * 0.2, 2.34, 0.41], [s * 0.33, 2.47, 0.36], on(s, 2.6, 0.31, 0.012), on(s, 2.76, 0.22, 0.012)], 0.055, 0.01, R.STRAP, [0, 2.55, 0.1], lod ? 6 : 14); if (four) M.ribbon([[s * 0.09, 2.27, 0.44], [s * 0.22, 2.31, 0.38], [s * 0.34, 2.37, 0.27], on(s, 2.42, 0.1, 0.012)], 0.05, 0.01, R.STRAP, [0, 2.5, 0.1], lod ? 5 : 12); }
  if (lod === 0) M.sheet(10, 6, (u, v) => { const a = mix(-1.05, 1.05, u), y = mix(2.355, 2.235, v), k = 1 - 0.35 * v * v; return [sin(a) * 0.135 * k, y, 0.325 + cos(a) * 0.15 * k]; }, { reg: R.CUP, w: W, stiff: true, nrm: (n, u, v, p) => (dot(n, [p[0], (p[1] - 2.32), p[2] - 0.28]) < 0 ? n.map((x) => -x) : n), uv: (u, v) => [u, v], ao: () => 0.85 });
}

// --------------------------------------------------------- what is wanted --
const made = new Map(), lazy = (key, f) => made.get(key) || made.set(key, f()).get(key);
// all of a man but his face near by: what he wears by its cut, his helmet, his hands
export function body(k, kind, lod, head) {
  return lazy(['b', JSON.stringify(k), kind, lod, head].join('|'), () => {
    const M = new Made(); clothed(M, k, lod);
    M.piece(shape('body.mTee', lod ? 1 : 0), { reg: () => R.HAND, keep: (r, p) => r === 1 && abs(p[0]) > (lod === 2 ? 1.5 : 1.535) && p[1] < 0.95, move: (p, r, b) => { const w = sign(p[0]), c = [w * 1.5886, 0.8709, 0.6696], g = k.hand + 0.1 * b; const q = p.map((x, i) => c[i] + (x - c[i]) * g), A = armAt(L1 + L2 - 0.02), l = [abs(q[0]) - A.p[0], q[1] - A.p[1], q[2] - A.p[2]], al = dot(l, U2), pr = l.map((x, i) => x - al * U2[i]), len = hypot(...pr) || 1, k2 = mix(1, (ARM(L1 + L2, b) + 0.004) / len, ss(0.1, -0.02, al)), e = A.p.map((x, i) => x + U2[i] * al + pr[i] * k2); return [w * e[0], e[1], e[2]]; } });
    if (kind === 'cap') { M.piece(shape(k.hat || 'hat.m.cap', lod ? 1 : 0), { reg: () => R.CAP, move: k.hat ? undefined : flat }); if (k.headset && lod < 2) headset(M, lod); } else if (kind === 'tray') { if (k.vend) crate(M, k, lod); else tray(M); } else if (kind !== 'none') helmet(M, kind, lod);
    if (lod) face(M, head, kind, lod); return M.done();
  });
}
// (a cap sits lower than a baseball player's of today)
const flat = (p) => [p[0] * 0.95, p[1] > 2.82 ? 2.82 + (p[1] - 2.82) * 0.68 : p[1], p[2]];
// a headset over the cap: a band, two cups, a boom to the mouth (1981, 1990, 1996)
function headset(M, lod) {
  const w = one(4), n = lod ? 5 : 10; M.ribbon([[-0.33, 2.66, 0.1], [-0.31, 2.88, 0.1], [-0.17, 3.05, 0.1], [0, 3.1, 0.1], [0.17, 3.05, 0.1], [0.31, 2.88, 0.1], [0.33, 2.66, 0.1]], 0.05, 0.014, R.SET, [0, 2.7, 0.1], n, w);
  for (const s of [-1, 1]) M.sheet(lod ? 6 : 12, 3, (u, v) => { const a = u * TAU, r = [0.1, 0.105, 0.085, 0][Math.round(v * 3)], x = [0.27, 0.33, 0.36, 0.362][Math.round(v * 3)]; return [s * x, 2.58 + cos(a) * r * 1.15, 0.1 + sin(a) * r]; }, { reg: R.SET, wrap: true, w, stiff: true, nrm: (_, u, v) => { const a = u * TAU; return v > 0.6 ? [s, 0, 0] : unit([s * 0.3, cos(a), sin(a)]); }, uv: () => [0, 0] });
  M.bar([[0.34, 2.52, 0.14], [0.31, 2.42, 0.34], [0.14, 2.385, 0.5]], 0.011, R.SET, 6, 4, w);
}
// a face apart, near by: one body wears several
export const headOf = (head, kind, k) => lazy(['h', head, kind].join('|'), () => { const M = new Made(); face(M, head, kind, 0); return M.done(); });
function face(M, head, kind, lod) {
  const under = !['none', 'cap', 'tray'].includes(kind);
  // (under a helmet only what shows: the face and the neck, thick as a player's; the hair stays under it)
  M.piece(shape(head, lod ? 1 : 0), { reg: (r) => (r === 4 ? R.HAIR : r === 5 ? R.EYE : R.SKIN), keep: (r, p) => !under || (r !== 4 && !(p[1] > 2.93 || (p[1] > 2.62 && p[2] < 0.1))), move: (p, r, b) => { let [x, y, z] = p; const t = ss(2.5, 2.2, y), g = 1 + (under ? 0.2 : 0.1) * t + (0.05 + 0.2 * t) * b; x *= g; z = 0.13 + (z - 0.13) * (1 + (g - 1) * 0.8); if (y < 2.34) { const q = ss(2.34, 2.15, y); y -= 0.2 * q; z -= 0.05 * q; }      // (its ragged end well down inside the collar)
    return [x, y, z]; }, ao: under ? 0.72 : 1 });
}
// (the visor is glass: drawn apart)
export const visor = () => lazy('v', () => { const M = new Made(); M.sheet(16, 5, (u, v) => { const a = mix(-0.92, 0.92, u), y = mix(2.86, 2.585, v), r = 0.565 + 0.045 * v; return [sin(a) * 0.45, y, HC[2] + 0.02 + cos(a) * r]; }, { reg: R.VISOR, w: one(4), stiff: true, nrm: (n) => (n[2] < 0 ? n.map((x) => -x) : n) }); return M.done(); });
export function woman(bodyKind, head, lod) {
  return lazy(['w', bodyKind, head, lod].join('|'), () => { const M = new Made(); M.piece(shape(bodyKind, lod ? 1 : 0), { reg: (r) => ({ 0: R.FTOP, 3: R.FSKIRT, 7: R.FSHOE }[r] ?? R.SKIN), keep: (r) => r !== 6 }); M.piece(shape(head, lod ? 1 : 0), { reg: (r) => (r === 4 ? R.HAIR : r === 5 ? R.EYE : R.SKIN) }); return M.done(); });
}
// what a vendor carried here in 1939 (a white bib apron, a wooden crate of bottles) and in 1941 (a long white box on a strap);
// players.js folds one of the two away. How each is held is the pose's, not the pictures'
function crate(M, k, lod) {
  const F = [form(k, 0), form(k, 1)], n = lod ? 5 : 12, m = lod ? 5 : 14; M.piece(shape('hat.m.cap', lod ? 1 : 0), { reg: () => R.CAP, move: k.hat ? undefined : flat });
  M.sheet(n, m, (u, v, b) => { const y = mix(1.8, -0.72, v), x = (u - 0.5) * 2 * mix(0.36, 0.66, ss(0.35, 0.5, v)), d = unit([x, 0, 0.62]), at = max(y, 0.66), r = max(cast(F[b].top, [0, at, 0], d, 1.2), cast(F[b].low, [0, min(0.5, max(0.1, y)), 0], d, 1)) + 0.03 + (0.06 + 0.07 * ss(0.4, 1, abs(u - 0.5) * 2)) * ss(0.75, 0.3, y) + 0.05 * ss(0.3, -0.7, y); return [d[0] * r, y, d[2] * r]; }, { reg: R.APRON, w: (p) => (p[1] > 0.5 ? wTop(p) : cut({ 0: 1 - 0.6 * ss(0.3, -0.5, p[1]), [p[0] > 0 ? 13 : 14]: 0.6 * ss(0.3, -0.5, p[1]) })), nrm: (q) => (q[2] < 0 ? q.map((x) => -x) : q), uv: (u, v, p) => [p[0], p[1]] });
  const add = (g, reg) => { const a = g.attributes, p = a.position, b = M.N; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; M.vert(q, q, [a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)], [q[0], q[1]], [[2, 1]], reg, 1); } for (const i of g.index.array) M.i.push(i + b); }, slab = (w, h, d, x, y, z, reg) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), reg);
  for (const z of [0.86, 1.62]) for (const y of [0.5, 0.72]) slab(1.45, 0.18, 0.05, 0, y, z, R.CRATE); for (const x of [-0.71, 0.71]) slab(0.05, 0.44, 0.76, x, 0.62, 1.24, R.CRATE); slab(1.4, 0.04, 0.74, 0, 0.42, 1.24, R.CRATE);
  for (let i = 0; i < (lod ? 0 : 18); i++) { const x = -0.55 + (i % 6) * 0.22, z = 1.0 + Math.floor(i / 6) * 0.24; add(new THREE.CylinderGeometry(0.035, 0.085, 0.3, 7, 1, true).translate(x, 0.86, z), R.CUPS); }
  slab(1.75, 0.5, 0.7, 0, 0.62, 1.2, R.BOX); for (const x of [-1, 1]) M.ribbon([[x * 0.8, 0.82, 1.2], [x * 0.62, 1.5, 0.86], [x * 0.42, 2.1, 0.42], [x * 0.36, 2.26, 0.05], [x * 0.3, 2.1, -0.4]], 0.13, 0.012, R.BOX, [0, 1.2, 0], lod ? 5 : 12, one(2));
}
function tray(M) {
  const add = (g, reg) => { const n = g.attributes, p = n.position; const b = M.N; for (let i = 0; i < p.count; i++) M.vert([p.getX(i), p.getY(i), p.getZ(i)], [p.getX(i), p.getY(i), p.getZ(i)], [n.normal.getX(i), n.normal.getY(i), n.normal.getZ(i)], [p.getX(i), p.getY(i)], [[2, 1]], reg, 1); for (const i of g.index.array) M.i.push(i + b); };
  add(new THREE.BoxGeometry(1.7, 0.4, 1.0).translate(0, 0.62, 1.1), R.TRAY); for (let i = 0; i < 12; i++) add(new THREE.CylinderGeometry(0.11, 0.085, 0.42, 9).translate(-0.6 + (i % 4) * 0.4, 0.98, 0.8 + Math.floor(i / 4) * 0.3), R.CUPS);
}

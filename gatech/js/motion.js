// How the men on the field move: a pose says where the hips, the feet and the hands are, and the knees and elbows follow.
// Lengths in feet, x to the figure's left, y up from the ground, z ahead. players.js draws them; gameday.js says who does what.
import * as THREE from 'three';
import { peopleData } from './humans.js';

// ------------------------------------------------------------------ poses --
export const P = { hx: 0, hy: 1, hz: 2, pp: 3, py: 4, pr: 5, cp: 6, cy: 7, cr: 8, np: 9, ny: 10, fl: 11, fr: 15, al: 19, el: 22, ar: 25, er: 28, tp: 31, tr: 32, up: 33 };
export const N = 34;
// a pose in words: h hips, p pelvis, c chest, n head (pitch, turn, lean), l r feet (x y z toe), a b hands left and right
// (in the chest's own frame, where a hanging hand is near 1.6 0.9 0.7), e f where those elbows point, t the whole body tipped
const pose = (o) => {
  const v = new Float32Array(N), set = (k, a) => a.forEach((x, i) => { v[k + i] = x; });
  set(0, o.h || [0, 3.02, 0]); set(3, o.p || [0.03, 0, 0]); set(6, o.c || [0.05, 0, 0]); set(9, o.n || [0, 0]);
  set(11, o.l || [0.48, 0.3, 0, 0]); set(15, o.r || [-0.48, 0.3, 0, 0]);
  set(19, o.a || [1.0, 0.25, 0.25]); set(22, o.e || [0.5, 0, -1]); set(25, o.b || [-1.0, 0.25, 0.25]); set(28, o.f || [-0.5, 0, -1]); set(31, o.t || [0, 0, 0]);
  return v;
};
export const POSE = {
  stand: pose({}),
  hips: pose({ a: [0.78, 0.62, 0.05], e: [1, 0, -0.5], b: [-0.78, 0.62, 0.05], f: [-1, 0, -0.5], l: [0.62, 0.3, 0.05, 0], r: [-0.62, 0.3, -0.05, 0], h: [0, 2.98, 0] }),
  fold: pose({ a: [-0.25, 1.32, 0.72], e: [1, -0.5, 0.2], b: [0.25, 1.22, 0.72], f: [-1, -0.5, 0.2] }),
  knee: pose({ h: [0, 1.75, 0], p: [0.05, 0, 0], c: [0.12, 0, 0], l: [0.5, 0.3, 1.15, 0], r: [-0.45, 0.32, -1.3, 1.1], a: [0.5, 0.35, 1.0], b: [-0.7, 0.45, 0.7] }),
  // down in a stance: the hand on the ground is put there by ground()
  three: pose({ h: [0, 2.35, -0.35], p: [0.75, 0, 0], c: [1.18, 0, 0], n: [0.15, 0], l: [0.62, 0.3, 0.45, 0.1], r: [-0.62, 0.42, -0.85, 0.5], a: [0.75, 0.55, 0.95], e: [1, -0.3, -0.4], b: [-0.45, 0.05, 1.8], f: [-1, 0, 0] }),
  four: pose({ h: [0, 2.2, -0.35], p: [0.8, 0, 0], c: [1.25, 0, 0], n: [0.15, 0], l: [0.62, 0.36, 0.1, 0.3], r: [-0.62, 0.42, -0.8, 0.5], a: [0.5, 0.05, 1.8], b: [-0.5, 0.05, 1.8] }),
  two: pose({ h: [0, 2.6, -0.25], p: [0.35, 0, 0], c: [0.6, 0, 0], n: [0.05, 0], l: [0.4, 0.3, 0.8, 0], r: [-0.42, 0.42, -1.0, 0.5], a: [0.85, 0.5, 0.8], b: [-0.85, 0.5, 0.8] }),
  ready: pose({ h: [0, 2.45, -0.2], p: [0.4, 0, 0], c: [0.7, 0, 0], n: [0.0, 0], l: [0.75, 0.3, 0.12, 0.05], r: [-0.75, 0.3, -0.1, 0.05], a: [0.75, 0.45, 1.0], b: [-0.75, 0.45, 1.0] }),
  handsOnKnees: pose({ h: [0, 2.7, -0.3], p: [0.5, 0, 0], c: [0.85, 0, 0], n: [0, 0], l: [0.62, 0.3, 0.1, 0], r: [-0.62, 0.3, -0.05, 0], a: [0.75, 0.1, 1.05], b: [-0.75, 0.1, 1.05], e: [1, 0, -0.3], f: [-1, 0, -0.3] }),
  under: pose({ h: [0, 2.5, -0.1], p: [0.3, 0, 0], c: [0.45, 0, 0], n: [-0.05, 0], l: [0.55, 0.3, 0.1, 0], r: [-0.55, 0.32, -0.25, 0.2], a: [0.12, 0.32, 1.35], b: [-0.12, 0.4, 1.35] }),
  gun: pose({ h: [0, 2.75, -0.1], p: [0.15, 0, 0], c: [0.25, 0, 0], l: [0.6, 0.3, 0.12, 0], r: [-0.6, 0.3, -0.15, 0], a: [0.32, 0.95, 1.25], b: [-0.32, 0.95, 1.25] }),
  snap: pose({ h: [0, 2.35, -0.2], p: [0.85, 0, 0], c: [1.3, 0, 0], n: [0.2, 0], l: [0.72, 0.3, 0.1, 0.1], r: [-0.72, 0.3, -0.1, 0.1], a: [0.6, 0.5, 0.9], b: [-0.05, 0.0, 1.75] }),
  block: pose({ h: [0, 2.6, 0], p: [0.2, 0, 0], c: [0.42, 0, 0], n: [-0.05, 0], l: [0.72, 0.3, 0.55, 0], r: [-0.72, 0.42, -0.85, 0.45], a: [0.42, 1.5, 1.72], e: [1, -0.6, 0], b: [-0.42, 1.5, 1.72], f: [-1, -0.6, 0] }),
  cock: pose({ h: [0, 2.85, -0.1], p: [0, -0.9, 0], c: [-0.08, -1.1, 0], n: [0, 0.05], l: [0.35, 0.3, 0.95, 0], r: [-0.4, 0.32, -0.85, 0.1], a: [0.35, 1.7, 0.95], e: [1, -0.3, 0.3], b: [-1.15, 2.35, -0.35], f: [-1, -0.2, -0.4] }),
  release: pose({ h: [0, 2.85, 0.25], p: [0.05, 0.15, 0], c: [0.2, 0.35, 0.1], n: [0, 0], l: [0.4, 0.3, 1.05, 0], r: [-0.4, 0.5, -1.2, 0.8], a: [0.9, 1.1, 0.1], e: [1, -0.2, -0.6], b: [-0.75, 2.9, 1.15], f: [-1, 0.1, 0.2] }),
  through: pose({ h: [0, 2.8, 0.35], p: [0.15, 0.4, 0], c: [0.45, 0.6, 0.1], n: [-0.1, -0.1], l: [0.4, 0.3, 1.0, 0], r: [-0.4, 0.6, -1.2, 0.9], a: [0.95, 0.9, 0.0], b: [0.2, 0.95, 1.35], f: [-1, 0.2, 0.3] }),
  reach: pose({ h: [0, 3.1, 0], p: [0, 0, 0], c: [-0.05, 0, 0], n: [-0.45, 0], l: [0.42, 0.42, 0.4, 0.4], r: [-0.42, 0.55, -0.6, 0.7], a: [0.28, 3.05, 1.0], e: [1, 0, 0], b: [-0.28, 3.05, 1.0], f: [-1, 0, 0] }),
  basket: pose({ h: [0, 2.9, 0], p: [0.1, 0, 0], c: [0.15, 0, 0], n: [-0.3, 0], l: [0.45, 0.3, 0.4, 0], r: [-0.45, 0.4, -0.5, 0.4], a: [0.22, 1.3, 1.15], b: [-0.22, 1.2, 1.15] }),
  // thrown forward at a man's legs or waist, then on the ground
  dive: pose({ h: [0, 1.9, 0], p: [1.05, 0, 0], c: [1.3, 0, 0], n: [0.5, 0], l: [0.4, 0.95, -2.0, 1.2], r: [-0.4, 0.7, -1.7, 1.3], a: [0.45, 1.9, 1.75], e: [1, -0.3, 0], b: [-0.45, 1.9, 1.75], f: [-1, -0.3, 0] }),
  prone: pose({ h: [0, 0.62, 0], p: [1.5, 0, 0], c: [1.5, 0, 0], n: [1.0, 0.5], l: [0.55, 0.3, -2.7, 1.5], r: [-0.5, 0.35, -2.55, 1.5], a: [0.7, 2.3, 0.35], e: [1, 0, 0], b: [-0.55, 1.4, 0.55], f: [-1, 0, 0] }),
  supine: pose({ h: [0, 0.6, 0], p: [-1.5, 0, 0], c: [-1.42, 0, 0], n: [-1.0, 0.3], l: [0.5, 0.32, 2.4, -0.9], r: [-0.55, 1.0, 1.75, -0.2], a: [0.3, 1.2, 0.75], b: [-0.3, 1.0, 0.75], f: [-1, 0, 0] }),
  cheer: pose({ h: [0, 3.05, 0], c: [-0.1, 0, 0], n: [-0.3, 0], a: [1.15, 3.15, 0.3], e: [1, 0, -0.2], b: [-1.15, 3.15, 0.3], f: [-1, 0, -0.2], l: [0.6, 0.3, 0.1, 0], r: [-0.6, 0.3, -0.1, 0] }),
  signal: pose({ a: [0.72, 3.6, 0.1], e: [1, 0, 0], b: [-0.72, 3.6, 0.1], f: [-1, 0, 0] }),
  plant: pose({ h: [0, 2.85, 0.1], p: [-0.05, -0.35, 0.1], c: [0.05, 0.3, 0.1], n: [0.35, 0], l: [0.35, 0.3, 0.35, 0], r: [-0.7, 1.35, -1.75, 1.2], a: [1.7, 1.75, 0.3], b: [-1.3, 0.9, -0.4] }),
  kick: pose({ h: [0, 2.98, 0.4], p: [-0.35, 0.35, 0], c: [0.15, -0.3, 0], n: [0.3, 0], l: [0.3, 0.38, 0.1, 0.3], r: [-0.15, 2.35, 2.35, 0.9], a: [1.2, 1.4, 0.9], b: [-1.5, 1.2, -0.7] }),
  hold: pose({ h: [0, 1.65, 0], p: [0.35, 0, 0], c: [0.75, 0, 0], n: [0.2, 0], l: [0.55, 0.3, 0.9, 0], r: [-0.4, 0.32, -1.2, 1.2], a: [0.5, 0.05, 1.35], b: [-0.1, 0.35, 1.7] }),
  tray: pose({ a: [0.62, 0.62, 1.15], e: [1, -0.2, -0.6], b: [-0.62, 0.62, 1.15], f: [-1, -0.2, -0.6], c: [-0.03, 0, 0] }),
  hawk: pose({ a: [0.62, 0.62, 1.15], e: [1, -0.2, -0.6], b: [-0.75, 3.2, 0.5], f: [-1, 0, 0], c: [-0.05, 0, 0], n: [-0.1, 0.2] }),
};
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, sat = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function blend(out, a, b, k) { for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; }
// the swinging foot's way from where it leaves the ground to where it lands: [z, height, toe]
const SWING = [[-1.75, 0.55, 1.0], [-1.75, 1.35, 1.35], [-0.7, 1.75, 1.1], [0.75, 1.45, 0.5], [1.55, 0.85, 0.05], [1.2, 0.34, -0.1]];
// one figure running: f how far through a stride (two steps), v feet a second, carry the ball in the right arm (1) or not
export const strideOf = (v) => 3.2 + 0.42 * Math.max(v, 1);
export function run(out, f, v, { carry = 0, back = false } = {}) {
  const k = sat(v / 24), w = sat(v / 7), L = strideOf(v), st = Math.min(0.62, 2.9 / L), size = mix(0.42, 1, k);
  out.set(POSE.stand);
  for (const s of [0, 1]) {
    let p = f + s * 0.5; p -= Math.floor(p); if (back) p = 1 - p;
    const o = s ? P.fr : P.fl; let z, y, toe;
    if (p < st) { const q = p / st; z = mix(1.2, -1.75, q); y = 0.3 + 0.25 * ss(0.7, 1, q); toe = ss(0.6, 1, q); }
    else { const q = (p - st) / (1 - st) * (SWING.length - 1), i = Math.min(SWING.length - 2, Math.floor(q)), t = q - i, a = SWING[i], b = SWING[i + 1], e = t * t * (3 - 2 * t) * 0.35 + t * 0.65; z = mix(a[0], b[0], e); y = 0.3 + (mix(a[1], b[1], e) - 0.3) * mix(0.35, 1, k); toe = mix(a[2], b[2], e); }
    out[o] = (s ? -1 : 1) * mix(0.42, 0.3, k); out[o + 1] = mix(0.3, y, w); out[o + 2] = z * size * w; out[o + 3] = toe * w * size;
  }
  const a = Math.sin((back ? -f : f) * TAU + 0.55), b = Math.cos(f * TAU * 2 + 0.6);
  out[P.hy] = mix(3.0, 2.84, k) + 0.1 * w * b; out[P.hz] = 0.1 * k;
  out[P.pp] = (back ? 0.02 : 0.1) + 0.12 * k; out[P.py] = -0.2 * a * w * k; out[P.pr] = 0.06 * Math.cos(f * TAU) * w;
  out[P.cp] = (back ? 0.12 : 0.12 + 0.24 * k); out[P.cy] = 0.24 * a * w; out[P.np] = 0.04;
  const arm = (o, e, s, q) => {      // q from -1 (behind) to 1 (before)
    const t = (q * w + 1) / 2;
    out[o] = s * mix(1.02, 0.5, t); out[o + 1] = mix(0.72, 1.62, t) - 0.45 * (1 - w); out[o + 2] = mix(-0.75, 1.3, t) * mix(0.5, 1, k);
    out[e] = s * 0.55; out[e + 1] = -0.15; out[e + 2] = -1;
  };
  arm(P.al, P.el, 1, -a); arm(P.ar, P.er, -1, a);
  if (carry) { const r = [-0.42, 1.12, 0.78, -1, -0.35, -0.55]; for (let i = 0; i < 6; i++) out[P.ar + i] = mix(out[P.ar + i], r[i], carry); }
  return out;
}

// -------------------------------------------------------------- the joints --
export const BONES = 19, W = BONES * 3;
const v3 = () => new THREE.Vector3(), m3 = () => new THREE.Matrix3();
const T = Array.from({ length: 24 }, v3), Q = Array.from({ length: 10 }, () => new THREE.Quaternion()), E = new THREE.Euler();
let J = null;
function joints() {
  if (J) return J;
  const j = peopleData().head.sexes.m.joints, v = (k) => new THREE.Vector3(...j[k]); J = {};
  for (const k of ['hips', 'spine', 'chest', 'neck', 'head', 'uarmL', 'uarmR', 'farmL', 'farmR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR']) J[k] = v(k);
  J.floor = j.floor[0];
  const limb = (a, b, c, pole) => { const A = J[a], B = J[b], C = J[c], h = v3().crossVectors(C.clone().sub(A), pole || B.clone().sub(A.clone().add(C).multiplyScalar(0.5))).normalize(); return { A, B, C, u: A.distanceTo(B), l: B.distanceTo(C), fu: frame(m3(), B.clone().sub(A).normalize(), h).transpose(), fl: frame(m3(), C.clone().sub(B).normalize(), h).transpose() }; };
  J.legL = limb('thighL', 'shinL', 'footL', new THREE.Vector3(0, 0, 1)); J.legR = limb('thighR', 'shinR', 'footR', new THREE.Vector3(0, 0, 1));
  J.armL = limb('uarmL', 'farmL', 'handL'); J.armR = limb('uarmR', 'farmR', 'handR');
  return J;
}
const _x = v3(), _z = v3();
function frame(m, d, h) { _x.copy(h).addScaledVector(d, -h.dot(d)).normalize(); _z.crossVectors(_x, d); return m.set(_x.x, d.x, _z.x, _x.y, d.y, _z.y, _x.z, d.z, _z.z); }
const quat = (q, p, y, r) => q.setFromEuler(E.set(p, y, r, 'YXZ'));
const R1 = m3(), R2 = m3(), M4 = new THREE.Matrix4();
function put(a, o, b, R, from, to) {      // a turn R (row by row in a Matrix3) about `from`, taken to `to`
  const e = R.elements; o += b * 12;
  for (let r = 0; r < 3; r++) { const x = e[r], y = e[3 + r], z = e[6 + r]; a[o + r * 4] = x; a[o + r * 4 + 1] = y; a[o + r * 4 + 2] = z; a[o + r * 4 + 3] = to.getComponent(r) - (x * from.x + y * from.y + z * from.z); }
}
const at = (a, o, b, p, out) => { o += b * 12; const { x, y, z } = p; return out.set(a[o] * x + a[o + 1] * y + a[o + 2] * z + a[o + 3], a[o + 4] * x + a[o + 5] * y + a[o + 6] * z + a[o + 7], a[o + 8] * x + a[o + 9] * y + a[o + 10] * z + a[o + 11]); };
// the nineteen matrices of a pose into a[o...]; hands, if given, gets where the hands are
export function solve(v, a, o, hands) {
  const j = joints(), qp = quat(Q[0], v[3], v[4], v[5]), qc = quat(Q[1], v[6], v[7], v[8]), qs = Q[2].copy(qp).slerp(qc, 0.5), qh = quat(Q[3], v[9], v[10], 0), qn = Q[4].copy(qc).slerp(qh, 0.5);
  const R = (q) => R1.setFromMatrix4(M4.makeRotationFromQuaternion(q));
  const H = T[0].set(v[0], v[1], v[2]);
  put(a, o, 0, R(qp), j.hips, H); const s = at(a, o, 0, j.spine, T[1]); put(a, o, 1, R(qs), j.spine, s); const c = at(a, o, 1, j.chest, T[2]);
  put(a, o, 2, R(qc), j.chest, c); for (const b of [5, 6]) a.copyWithin(o + b * 12, o + 24, o + 36);
  const n = at(a, o, 2, j.neck, T[3]); put(a, o, 3, R(qn), j.neck, n); const hd = at(a, o, 3, j.head, T[4]); put(a, o, 4, R(qh), j.head, hd);
  const limb = (L, A, C, pole, bu, bl) => {
    const d = T[10].copy(C).sub(A), far = (L.u + L.l) * 0.995; let len = d.length() || 0.01; if (len > far) { C.copy(A).addScaledVector(d, far / len); d.copy(C).sub(A); len = far; }
    d.divideScalar(len); const q = Math.min(1, Math.max(-1, (L.u * L.u + len * len - L.l * L.l) / (2 * L.u * len))), h = T[11].crossVectors(d, pole); if (h.lengthSq() < 1e-6) h.set(-1, 0, 0); h.normalize();
    const out = T[12].crossVectors(h, d), B = T[13].copy(A).addScaledVector(d, L.u * q).addScaledVector(out, L.u * Math.sqrt(1 - q * q));
    put(a, o, bu, R1.multiplyMatrices(frame(R2, T[14].copy(B).sub(A).normalize(), h), L.fu), L.A, A);
    put(a, o, bl, R1.multiplyMatrices(frame(R2, T[14].copy(C).sub(B).normalize(), h), L.fl), L.B, B);
  };
  for (const s2 of [0, 1]) {
    const f = s2 ? P.fr : P.fl, A = at(a, o, 0, s2 ? j.thighR : j.thighL, T[5]), C = T[6].set(v[f], v[f + 1], v[f + 2]);
    // (the knee points where the pelvis does, a little out, and up when the thigh is level)
    const k = T[7].set(s2 ? -0.18 : 0.18, 0.25 * Math.abs(v[P.pp]), 1).applyQuaternion(Q[5].setFromEuler(E.set(Math.max(-0.9, Math.min(0.5, v[P.pp] * 0.5)), v[P.py], 0, 'YXZ')));
    limb(s2 ? j.legR : j.legL, A, C, k, s2 ? 14 : 13, s2 ? 16 : 15);
    put(a, o, s2 ? 18 : 17, R(quat(Q[6], v[f + 3], v[P.py] * 0.6 + (s2 ? -0.12 : 0.12), 0)), s2 ? j.footR : j.footL, C);
    const h = s2 ? P.ar : P.al, S = at(a, o, 2, s2 ? j.uarmR : j.uarmL, T[8]), G = at(a, o, 2, T[9].set(v[h], v[h + 1], v[h + 2]), T[15]), e = T[16].set(v[h + 3], v[h + 4], v[h + 5]).applyQuaternion(qc);
    S.y += 0.14 * ss(1.9, 3, v[h + 1]);
    limb(s2 ? j.armR : j.armL, S, G, e, s2 ? 8 : 7, s2 ? 10 : 9);
    const b = s2 ? 12 : 11, fa = s2 ? 10 : 9; a.copyWithin(o + b * 12, o + fa * 12, o + fa * 12 + 12);
    if (hands) at(a, o, fa, T[17].set((s2 ? -1 : 1) * 1.68, 0.72, 0.86), hands[s2]);
  }
}


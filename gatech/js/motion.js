// How the men on the field move: a pose says where the hips, the feet and the hands are, and the knees and elbows follow.
// Lengths in feet, x to the figure's left, y up from the ground, z ahead. players.js draws them; gameday.js says who does what.
import * as THREE from 'three';
import { peopleData } from './humans.js';

// ------------------------------------------------------------------ poses --
// (fyl fyr: which way each foot points; hl hr: a weight and a place, in the figure's own frame, that a palm is held to;
// wl wr: how far a leg is the pose's own, 1, or walks on the ground by its planned steps, 0)
export const P = { hx: 0, hy: 1, hz: 2, pp: 3, py: 4, pr: 5, cp: 6, cy: 7, cr: 8, np: 9, ny: 10, fl: 11, fr: 15, al: 19, el: 22, ar: 25, er: 28, tp: 31, tr: 32, up: 33, fyl: 34, fyr: 35, hl: 36, hr: 40, wl: 44, wr: 45 };
export const N = 46;
// a pose in words: (gl gr: a palm put on a spot; y the feet's turn; w legs off the ground) h hips, p pelvis, c chest, n head (pitch, turn, lean), l r feet (x y z toe), a b hands left and right
// (in the chest's own frame, where a hanging hand is near 1.6 0.9 0.7), e f where those elbows point, t the whole body tipped
const pose = (o) => {
  const v = new Float32Array(N), set = (k, a) => a.forEach((x, i) => { v[k + i] = x; });
  set(0, o.h || [0, 3.02, 0]); set(3, o.p || [0.03, 0, 0]); set(6, o.c || [0.05, 0, 0]); set(9, o.n || [0, 0]);
  set(11, o.l || [0.48, 0.3, 0, 0]); set(15, o.r || [-0.48, 0.3, 0, 0]);
  set(19, o.a || [1.0, 0.25, 0.25]); set(22, o.e || [0.5, 0, -1]); set(25, o.b || [-1.0, 0.25, 0.25]); set(28, o.f || [-0.5, 0, -1]); set(31, o.t || [0, 0, 0]);
  set(34, o.y || [0.14, -0.14]); if (o.gl) set(36, [1, ...o.gl]); if (o.gr) set(40, [1, ...o.gr]); set(44, o.w || [0, 0]);
  return v;
};
export const POSE = {
  stand: pose({ h: [0, 3.0, 0], l: [0.45, 0.3, 0.12, 0], r: [-0.47, 0.3, -0.1, 0], y: [0.2, -0.24] }),
  hips: pose({ a: [0.92, 0.66, 0.0], e: [1, 0.1, -0.55], b: [-0.92, 0.66, 0.0], f: [-1, 0.1, -0.55], l: [0.6, 0.3, 0.12, 0], r: [-0.55, 0.3, -0.12, 0], h: [0.05, 2.97, 0], p: [0.02, 0, 0.04], c: [0.04, 0, -0.03], y: [0.25, -0.3] }),
  fold: pose({ a: [-0.25, 1.32, 0.72], e: [1, -0.5, 0.2], b: [0.25, 1.22, 0.72], f: [-1, -0.5, 0.2], h: [-0.05, 2.99, 0], l: [0.5, 0.3, 0.1, 0], r: [-0.5, 0.3, -0.06, 0], y: [0.25, -0.2] }),
  knee: pose({ h: [0, 1.75, 0], p: [0.05, 0, 0], c: [0.16, 0, 0], l: [0.5, 0.3, 1.15, 0], r: [-0.45, 0.32, -1.3, 1.1], a: [0.5, 0.35, 1.0], b: [-0.7, 0.45, 0.7], w: [1, 1] }),
  crouch: pose({ h: [0, 1.75, -0.35], p: [0.5, 0, 0], c: [0.75, 0, 0], n: [-0.02, 0], l: [0.62, 0.36, 0.35, 0.25], r: [-0.62, 0.42, -0.1, 0.5], a: [0.35, 0.35, 1.3], b: [-0.35, 0.35, 1.3] }),
  // down in a stance, a hand on the grass
  three: pose({ h: [0, 2.3, -0.35], p: [0.8, 0, 0], c: [1.2, 0.1, 0], n: [0.2, 0], l: [0.62, 0.3, 0.45, 0.1], r: [-0.62, 0.42, -0.75, 0.55], a: [0.8, 0.55, 0.85], e: [1, -0.1, -0.5], b: [-0.45, 0.05, 1.8], f: [-1, 0, 0], gr: [-0.28, 0.28, 1.55] }),
  four: pose({ h: [0, 2.1, -0.4], p: [0.85, 0, 0], c: [1.3, 0, 0], n: [0.2, 0], l: [0.62, 0.36, 0.1, 0.35], r: [-0.62, 0.42, -0.7, 0.55], a: [0.5, 0.05, 1.8], b: [-0.5, 0.05, 1.8], gl: [0.45, 0.28, 1.45], gr: [-0.42, 0.28, 1.5] }),
  two: pose({ h: [0, 2.6, -0.2], p: [0.35, 0, 0], c: [0.6, 0, 0], n: [0.05, 0], l: [0.4, 0.3, 0.8, 0], r: [-0.42, 0.42, -1.0, 0.6], a: [0.75, 0.7, 0.85], e: [0.6, -0.2, -1], b: [-0.75, 0.7, 0.85], f: [-0.6, -0.2, -1] }),
  ready: pose({ h: [0, 2.5, -0.2], p: [0.4, 0, 0], c: [0.68, 0, 0], n: [0.02, 0], l: [0.75, 0.32, 0.12, 0.08], r: [-0.75, 0.32, -0.12, 0.12], a: [0.85, 0.72, 0.95], e: [0.7, -0.1, -0.9], b: [-0.85, 0.72, 0.95], f: [-0.7, -0.1, -0.9], y: [0.12, -0.12] }),
  handsOnKnees: pose({ h: [0, 2.72, -0.35], p: [0.55, 0, 0], c: [0.95, 0, 0], n: [0.05, 0], l: [0.62, 0.3, 0.1, 0], r: [-0.62, 0.3, -0.05, 0], a: [0.75, 0.1, 1.05], b: [-0.75, 0.1, 1.05], e: [1, 0, -0.3], f: [-1, 0, -0.3], gl: [0.6, 1.68, 0.42], gr: [-0.6, 1.68, 0.4] }),
  huddle: pose({ h: [0, 2.8, -0.3], p: [0.4, 0, 0], c: [0.72, 0, 0], n: [0.35, 0], l: [0.58, 0.3, 0.1, 0], r: [-0.58, 0.3, -0.05, 0], e: [1, 0, -0.3], f: [-1, 0, -0.3], gl: [0.62, 1.78, 0.45], gr: [-0.62, 1.78, 0.42] }),
  under: pose({ h: [0, 2.42, -0.1], p: [0.3, 0, 0], c: [0.5, 0, 0], n: [-0.05, 0], l: [0.62, 0.3, 0.1, 0], r: [-0.62, 0.32, -0.25, 0.2], a: [0.12, 0.32, 1.35], b: [-0.12, 0.4, 1.35], gl: [0.12, 2.32, 1.62], gr: [-0.1, 2.52, 1.66] }),
  gun: pose({ h: [0, 2.72, -0.1], p: [0.2, 0, 0], c: [0.34, 0, 0], l: [0.6, 0.3, 0.12, 0], r: [-0.6, 0.3, -0.15, 0], a: [0.32, 0.98, 1.2], b: [-0.32, 0.98, 1.2] }),
  snap: pose({ h: [0, 2.35, -0.2], p: [0.85, 0, 0], c: [1.3, 0, 0], n: [0.2, 0], l: [0.78, 0.3, 0.1, 0.1], r: [-0.78, 0.3, -0.1, 0.1], a: [0.6, 0.5, 0.9], b: [-0.05, 0.0, 1.75], gr: [-0.08, 0.42, 1.62], gl: [0.62, 1.4, 0.6] }),
  // hands inside, elbows in, the back flat, driving up through the man
  block: pose({ h: [0, 2.48, -0.05], p: [0.34, 0, 0], c: [0.55, 0, 0], n: [-0.02, 0], l: [0.72, 0.3, 0.45, 0], r: [-0.72, 0.42, -0.75, 0.45], a: [0.32, 1.5, 1.5], e: [0.8, -1, 0], b: [-0.32, 1.5, 1.5], f: [-0.8, -1, 0] }),
  // waiting for him: hips down, back straight, both hands up before the chest
  guard: pose({ h: [0, 2.42, -0.2], p: [0.28, 0, 0], c: [0.42, 0, 0], n: [-0.04, 0], l: [0.85, 0.3, 0.25, 0], r: [-0.85, 0.34, -0.35, 0.2], a: [0.5, 1.3, 1.15], e: [0.9, -1, -0.2], b: [-0.5, 1.3, 1.15], f: [-0.9, -1, -0.2] }),
  // the quarterback going back, the ball held high in both hands
  drop: pose({ h: [0, 2.86, 0], p: [0.05, -0.55, 0], c: [0.1, -0.75, 0], n: [0, 0.1], l: [0.4, 0.3, 0.45, 0], r: [-0.45, 0.32, -0.5, 0.1], a: [0.15, 1.5, 0.95], e: [0.7, -0.8, 0], b: [-0.3, 1.55, 0.85], f: [-0.7, -0.8, 0], y: [-0.3, -0.9] }),
  cock: pose({ h: [0, 2.82, -0.15], p: [-0.02, -0.95, 0], c: [-0.1, -1.15, -0.05], n: [0, 0.05], l: [0.35, 0.3, 0.75, 0], r: [-0.4, 0.32, -0.75, 0.05], a: [0.55, 1.75, 0.95], e: [1, -0.3, 0.3], b: [-1.15, 2.35, -0.35], f: [-1, -0.2, -0.4], y: [-0.2, -1.1] }),
  release: pose({ h: [0, 2.8, 0.35], p: [0.08, 0.15, 0], c: [0.22, 0.35, 0.16], n: [0, 0], l: [0.4, 0.3, 0.95, 0], r: [-0.4, 0.5, -1.0, 0.8], a: [0.9, 1.1, 0.1], e: [1, -0.2, -0.6], b: [-0.75, 2.9, 1.15], f: [-1, 0.1, 0.2], y: [0, -0.4] }),
  through: pose({ h: [0, 2.75, 0.45], p: [0.18, 0.45, 0], c: [0.5, 0.65, 0.12], n: [-0.05, -0.1], l: [0.4, 0.3, 0.95, 0], r: [-0.4, 0.6, -0.9, 0.9], a: [0.95, 0.9, 0.0], b: [0.25, 0.85, 1.25], f: [-1, 0.2, 0.3], y: [0, -0.2] }),
  reach: pose({ h: [0, 3.05, 0], p: [0, 0, 0], c: [-0.05, 0, 0], n: [-0.45, 0], l: [0.42, 0.42, 0.4, 0.3], r: [-0.42, 0.55, -0.4, 0.5], a: [0.28, 3.05, 1.0], e: [1, 0, 0], b: [-0.28, 3.05, 1.0], f: [-1, 0, 0] }),
  basket: pose({ h: [0, 2.85, 0], p: [0.1, 0, 0], c: [0.15, 0, 0], n: [-0.3, 0], l: [0.45, 0.3, 0.4, 0], r: [-0.45, 0.4, -0.4, 0.3], a: [0.22, 1.3, 1.15], b: [-0.22, 1.2, 1.15] }),
  // an arm above and an arm below, for the ball to be put between
  pocket: pose({ h: [0, 2.7, 0], p: [0.2, 0, 0], c: [0.42, 0, 0], n: [0, 0], a: [-0.3, 1.62, 0.95], e: [1, 0.2, 0], b: [0.3, 0.72, 0.95], f: [-1, -0.3, -0.2] }),
  stiff: pose({ h: [0, 2.72, 0], p: [0.15, 0, 0], c: [0.3, -0.3, 0], n: [0, 0], a: [1.15, 1.95, 1.45], e: [0.5, -1, 0], b: [-0.42, 1.12, 0.78], f: [-1, -0.35, -0.55] }),
  // stooping to a ball on the grass
  scoop: pose({ h: [0, 1.95, -0.3], p: [0.85, 0, 0], c: [1.35, 0, 0], n: [0.7, 0], l: [0.6, 0.3, 0.7, 0], r: [-0.6, 0.45, -0.7, 0.6], a: [0.25, 0.2, 1.9], b: [-0.25, 0.2, 1.9] }),
  // into a man, low, arms round him, legs driving
  hit: pose({ h: [0, 2.2, 0.1], p: [0.6, 0, 0], c: [0.95, 0, 0.12], n: [0.15, 0.35], l: [0.6, 0.32, 0.5, 0], r: [-0.6, 0.5, -1.2, 0.8], a: [0.5, 1.6, 1.4], e: [1, 0, 0], b: [-0.5, 1.6, 1.4], f: [-1, 0, 0] }),
  buckle: pose({ h: [0, 2.35, 0.1], p: [0.45, 0.2, 0.12], c: [0.75, 0.3, 0.15], n: [0.3, 0], l: [0.5, 0.32, 0.4, 0], r: [-0.5, 0.5, -1.1, 0.8], a: [0.95, 1.2, 1.2], b: [-0.42, 1.12, 0.78], f: [-1, -0.35, -0.55] }),
  rock: pose({ h: [0, 2.3, -0.4], p: [-0.35, 0, 0.1], c: [-0.15, 0.15, 0.1], n: [0.1, 0], l: [0.5, 0.32, 0.6, 0], r: [-0.5, 0.4, 0.1, 0], a: [1.5, 1.4, 0.6], b: [-0.42, 1.12, 0.78], f: [-1, -0.35, -0.55] }),
  // thrown forward at a man's legs or waist, and falling
  dive: pose({ h: [0, 1.7, 0.2], p: [1.05, 0, 0], c: [1.35, 0, 0.1], n: [0.55, 0.2], l: [0.4, 0.95, -2.0, 1.2], r: [-0.4, 0.62, -1.6, 1.3], a: [0.45, 1.9, 1.75], e: [1, -0.3, 0], b: [-0.45, 1.9, 1.75], f: [-1, -0.3, 0], w: [1, 1] }),
  fall: pose({ h: [0, 1.35, 0.35], p: [1.05, 0.15, 0.1], c: [1.25, 0.2, 0.15], n: [0.7, 0.2], l: [0.45, 0.6, -1.3, 1.1], r: [-0.45, 0.5, -1.75, 1.3], a: [0.8, 2.0, 1.2], e: [1, -0.3, 0], b: [-0.42, 1.12, 0.78], f: [-1, -0.3, -0.5], w: [1, 1] }),
  fallback: pose({ h: [0, 1.3, -0.35], p: [-0.95, 0, 0.12], c: [-0.65, 0, 0.12], n: [-0.1, 0], l: [0.5, 0.75, 1.75, -0.4], r: [-0.55, 0.4, 1.2, 0], a: [1.4, 1.5, -0.2], b: [-0.42, 1.12, 0.78], f: [-1, -0.3, -0.5], w: [1, 1] }),
  prone: pose({ h: [0, 0.6, 0.3], p: [1.5, 0, 0.05], c: [1.46, 0, 0.08], n: [1.0, 0.5], l: [0.6, 0.3, -2.25, 1.5], r: [-0.5, 0.42, -1.75, 1.5], a: [0.85, 2.2, 0.35], e: [1, 0, 0.1], b: [-0.6, 1.4, 0.5], f: [-1, 0, 0.2], w: [1, 1] }),
  supine: pose({ h: [0, 0.6, -0.3], p: [-1.5, 0, 0], c: [-1.4, 0, 0], n: [-0.95, 0.3], l: [0.5, 0.32, 2.1, -0.9], r: [-0.55, 0.45, 1.35, -0.2], a: [0.9, 0.8, 0.7], b: [-0.3, 1.0, 0.75], f: [-1, 0, 0], w: [1, 1] }),
  sit: pose({ h: [0, 0.62, -0.5], p: [-0.35, 0, 0], c: [0.25, 0.1, 0], n: [0.2, 0], l: [0.5, 0.32, 1.55, -0.2], r: [-0.55, 0.32, 1.05, 0], a: [0.9, 0.3, -0.3], b: [-0.4, 0.9, 0.95], w: [1, 1] }),
  crawl: pose({ h: [0, 1.55, 0], p: [1.05, 0, 0], c: [1.25, 0, 0], n: [0.7, 0], l: [0.45, 0.32, -1.2, 1.35], r: [-0.45, 0.34, -1.5, 1.4], a: [0.5, 1.5, 1.6], b: [-0.5, 1.5, 1.6], gl: [0.55, 0.28, 1.45], gr: [-0.55, 0.28, 1.35], w: [1, 1] }),
  cheer: pose({ h: [0, 3.02, 0], c: [-0.08, 0, 0], n: [-0.25, 0], a: [1.15, 3.15, 0.3], e: [1, 0, -0.2], b: [-1.15, 3.15, 0.3], f: [-1, 0, -0.2], l: [0.6, 0.3, 0.1, 0], r: [-0.6, 0.3, -0.1, 0] }),
  pump: pose({ h: [0, 2.95, 0], p: [0.05, 0, 0], c: [0.05, 0.1, 0.05], n: [-0.1, 0], a: [0.85, 0.95, 0.75], e: [0.6, 0, -1], b: [-0.95, 2.95, 0.5], f: [-1, 0, 0.3], l: [0.6, 0.3, 0.2, 0], r: [-0.6, 0.3, -0.15, 0] }),
  hug: pose({ h: [0, 2.95, 0], p: [0.05, 0, 0], c: [0.15, 0, 0], n: [0.1, 0.4], a: [0.75, 1.75, 1.3], e: [1, 0, 0.2], b: [-0.6, 2.05, 1.3], f: [-1, 0, 0.2] }),
  clap: pose({ h: [0, 2.98, 0], a: [0.2, 1.45, 1.1], e: [1, -0.5, 0], b: [-0.2, 1.45, 1.1], f: [-1, -0.5, 0], l: [0.5, 0.3, 0.1, 0], r: [-0.5, 0.3, -0.08, 0] }),
  drink: pose({ h: [0, 2.99, 0], c: [-0.08, 0, 0], n: [-0.4, 0], b: [-0.2, 2.34, 0.86], f: [-0.75, -0.85, 0.2] }),
  point: pose({ h: [0, 2.98, 0], a: [1.0, 1.95, 1.5], e: [1, -0.3, 0], c: [0.05, -0.25, 0], b: [-0.78, 0.62, 0.05], f: [-1, 0, -0.5] }),
  whistle: pose({ h: [0, 3.0, 0], a: [0.7, 3.3, 0.3], e: [1, 0, 0], b: [-0.12, 2.25, 0.85], f: [-1, -0.2, 0.2] }),
  signal: pose({ a: [0.72, 3.6, 0.1], e: [1, 0, 0], b: [-0.72, 3.6, 0.1], f: [-1, 0, 0] }),
  // the kick: the leg drawn back, the foot at the ball, the leg gone on up after it
  plant: pose({ h: [0, 2.72, -0.1], p: [0.0, -0.4, 0.12], c: [0.02, 0.35, 0.16], n: [0.45, 0], l: [0.4, 0.3, 0.45, 0], r: [-0.75, 1.35, -1.5, 1.2], a: [1.75, 1.85, 0.4], b: [-1.2, 0.8, -0.5], w: [0, 1] }),
  kick: pose({ h: [0.05, 2.72, 0.05], p: [-0.2, 0.15, 0.14], c: [0.18, 0, 0.12], n: [0.5, 0], l: [0.4, 0.3, 0.2, 0], r: [-0.22, 0.42, 1.0, 0.45], a: [1.65, 1.8, 0.6], b: [-1.3, 0.9, -0.3], w: [0, 1] }),
  follow: pose({ h: [0.05, 2.9, 0.3], p: [-0.35, 0.45, 0.05], c: [0.3, -0.3, 0], n: [0.2, 0], l: [0.3, 0.4, 0.1, 0.35], r: [0.05, 2.5, 2.05, 0.8], a: [0.95, 1.2, 1.1], b: [-1.6, 1.4, -0.4], w: [0, 1] }),
  hold: pose({ h: [0, 1.6, 0], p: [0.35, 0, 0], c: [0.75, 0, 0], n: [0.2, 0], l: [0.55, 0.3, 0.9, 0], r: [-0.4, 0.32, -1.2, 1.2], a: [0.5, 0.05, 1.35], b: [-0.1, 0.35, 1.7], w: [1, 1] }),
  // between plays: a hand down to a man on the grass; at the chin strap; both hands round the mouth, calling; an arm straight out
  help: pose({ h: [0, 2.72, -0.15], p: [0.38, 0, 0], c: [0.62, 0.2, 0], n: [0.3, 0], l: [0.5, 0.3, 0.35, 0], r: [-0.55, 0.34, -0.5, 0.2], a: [0.75, 0.75, 0.7], b: [-0.35, 0.75, 1.75], f: [-1, -0.4, 0] }),
  strap: pose({ h: [0.03, 3.0, 0], c: [0.03, 0, 0], n: [-0.12, 0.12], l: [0.5, 0.3, 0.12, 0], r: [-0.48, 0.3, -0.1, 0], a: [0.34, 2.28, 0.72], e: [1, -0.5, 0.1], b: [-0.3, 2.3, 0.72], f: [-1, -0.5, 0.1], y: [0.25, -0.2] }),
  call: pose({ h: [0, 2.96, 0.05], p: [0.1, 0, 0], c: [0.16, 0, 0], n: [-0.12, 0], l: [0.5, 0.3, 0.3, 0], r: [-0.5, 0.3, -0.25, 0], a: [0.27, 2.36, 0.88], e: [0.55, -1, 0.25], b: [-0.27, 2.36, 0.88], f: [-0.55, -1, 0.25] }),
  first: pose({ h: [0, 3.0, 0], a: [2.75, 2.0, 0.12], e: [0, -1, -0.4], n: [0, 0.5], l: [0.45, 0.3, 0.05, 0], r: [-0.45, 0.3, -0.05, 0] }),
  tray: pose({ a: [0.62, 0.62, 1.15], e: [1, -0.2, -0.6], b: [-0.62, 0.62, 1.15], f: [-1, -0.2, -0.6], c: [-0.03, 0, 0] }),
  hawk: pose({ a: [0.62, 0.62, 1.15], e: [1, -0.2, -0.6], b: [-0.75, 3.2, 0.5], f: [-1, 0, 0], c: [-0.05, 0, 0], n: [-0.1, 0.2] }),
};
// a pose seen in a mirror: half the men stand, reach, fall and get up on the other hand
export function flip(v) {
  const o = v.slice(), swap = (a, b, n, sg) => { for (let i = 0; i < n; i++) { o[a + i] = v[b + i] * sg[i]; o[b + i] = v[a + i] * sg[i]; } };
  for (const i of [P.hx, P.py, P.pr, P.cy, P.cr, P.ny, P.tr]) o[i] = -v[i];
  swap(P.fl, P.fr, 4, [-1, 1, 1, 1]); swap(P.al, P.ar, 6, [-1, 1, 1, -1, 1, 1]); swap(P.fyl, P.fyr, 1, [-1]); swap(P.hl, P.hr, 4, [1, -1, 1, 1]); swap(P.wl, P.wr, 1, [1]); return o;
}
// the same with the other arm
POSE.stiffR = (() => { const v = POSE.stiff.slice(), s = POSE.stiff; for (let i = 0; i < 6; i++) { const k = i % 3 ? 1 : -1; v[P.al + i] = s[P.ar + i] * k; v[P.ar + i] = s[P.al + i] * k; } v[P.cy] *= -1; return v; })();
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, sat = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function blend(out, a, b, k) {
  for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * k;
  // (a palm let go of keeps the place it was at)
  for (const h of [P.hl, P.hr]) { const u = a[h], w = b[h], q = u < 0.01 ? b : w < 0.01 ? a : null; if (q) for (let i = 1; i < 4; i++) out[h + i] = q[h + i]; }
  return out;
}
const line = (T, x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const [a, b] = T[i], [c, d] = T[i + 1]; return b + (d - b) * sat((x - a) / (c - a)); };
// steps a second, and the part of a stride a foot is down, by speed in feet a second (a walk, a jog, a run, a sprint)
const STEPS = [[0.5, 1.35], [4.6, 1.95], [8, 2.6], [14, 3.0], [21, 3.55], [31, 4.4]], DUTY = [[1, 0.72], [4.6, 0.62], [7.5, 0.44], [14, 0.35], [21, 0.3], [31, 0.23]];
export const stepsAt = (v) => line(STEPS, v), dutyAt = (v) => line(DUTY, v);
export const strideOf = (v) => 2 * v / stepsAt(v);
// ---- a foot: down it stays on its spot and rolls over the ball of the foot; in the air it goes from one spot to the next
const BZ = 0.5, BY = 0.29, HZ = 0.2;      // (the ball of the foot ahead of the ankle, the ankle's height, the heel behind)
export const BALL = BZ;
// the foot at rest on the ground, its ball at (x, z), turned by yaw, pitched by q: where the ankle is
function ankle(out, o, x, z, y, yaw, q) {
  let b, h; if (q >= 0) { b = BY * Math.sin(q) - BZ * Math.cos(q); h = BY * Math.cos(q) + BZ * Math.sin(q); } else { b = -(BZ + HZ) + BY * Math.sin(q) + HZ * Math.cos(q); h = BY * Math.cos(q) - HZ * Math.sin(q); }
  out[o] = x + Math.sin(yaw) * b; out[o + 1] = y + h; out[o + 2] = z + Math.cos(yaw) * b; out[o + 3] = q;
}
const pushOff = (v) => 0.45 + 0.62 * sat(v / 18), landing = (v) => v < 1.5 ? 0 : v < 12 ? -0.24 + 0.012 * v : Math.min(0.1, (v - 20) * 0.01);
// how a foot is pitched while it is down (q through it, T how long it is down, `rest` its pitch when standing)
function roll(q, T, rest, v, vOff) { const a = q * T, z = (1 - q) * T, on = Math.min(0.09, T * 0.3), off = Math.min(0.26, T * 0.55); let p = rest + (landing(v) - rest) * (1 - sat(a / on)); if (z < off) p = mix(p, Math.max(p, pushOff(vOff)), Math.pow(1 - z / off, 1.6)); return p; }
// and in the air: u through it. How far along, how high its ball, and its pitch
const _f = [0, 0, 0];
function swing(u, v, from, to) { const e = u * u * (3 - 2 * u), k = sat((v - 3) / 24), up = Math.sin(Math.PI * Math.pow(u, 0.82)); _f[0] = e; _f[1] = (0.1 + 0.16 * sat(v / 5) + 1.15 * k) * up * (1 - 0.18 * u); const top = mix(0.55, 1.4, sat(v / 20)); _f[2] = u < 0.3 ? mix(from, Math.max(from, top), ss(0, 0.3, u)) : mix(Math.max(from, top), to, ss(0.3, 0.92, u)); return _f; }

// the body above the hips in a run: c through a stride (0 at the middle of the left foot's time down, 0.5 the right's), v feet a
// second along his facing, side feet a second to his left, st his own way of it, go how hard he is starting (feet a second he is about to have)
export function carriage(out, c, v, side = 0, st = STYLE0, go = 0) {
  const s = Math.hypot(v, side), k = sat(s / 25), w = sat(s / 6), a = Math.sin(c * TAU), b = Math.cos(c * TAU * 2), back = v < -1;
  out.set(POSE.stand);
  out[P.hy] = mix(3.0, 2.8, sat(s / 14)) - (s > 7 ? 0.09 : -0.05) * w * b * st.bob; out[P.hz] = 0.02;
  out[P.pp] = back ? 0.3 : 0.06 + 0.14 * k; out[P.py] = 0.2 * a * w * (0.4 + 0.6 * k); out[P.pr] = 0.055 * Math.cos(c * TAU) * w;
  out[P.cp] = (back ? 0.42 : 0.07 + 0.2 * k + st.lean); out[P.cy] = -(0.12 + 0.14 * k) * a * w; out[P.cr] = -0.03 * Math.cos(c * TAU) * w; out[P.np] = 0.02 + 0.05 * k; out[P.ny] = 0;
  const arm = (o, e, sd, q) => {      // q from -1 (behind) to 1 (before)
    const t = (q * w * st.arms + 1) / 2, j = sat((s + go - 5) / 7);      // (hanging in a walk, bent at the elbow in a run, and from the first step of a start)
    out[o] = sd * mix(1.12, mix(1.0, 0.42, t), j); out[o + 1] = mix(0.32 + 0.12 * t, mix(0.62, 1.72, t), j); out[o + 2] = mix(mix(-0.35, 0.8, t), mix(-0.6, 1.2, t), j);
    out[e] = sd * mix(0.45, 0.75, j); out[e + 1] = -0.1; out[e + 2] = -1;
  };
  arm(P.al, P.el, 1, a); arm(P.ar, P.er, -1, -a);
  return out;
}
export const STYLE0 = { arms: 1, lean: 0, bob: 1, wide: 0 };
// one figure running on the spot, for a stride he is not given a way for: f how far through it, v feet a second
export function run(out, f, v, { carry = 0, back = false } = {}) {
  f -= Math.floor(f); carriage(out, f, back ? -v : v); const d = dutyAt(v), T = 2 / stepsAt(v), L = v * T, w = 0.16 + 0.24 * (1 - sat(v / 14));
  for (const s of [0, 1]) {
    let p = f - s * 0.5 + d / 2; p -= Math.floor(p); const m = back ? -1 : 1;
    if (p < d) { const q = p / d; ankle(out, s ? P.fr : P.fl, (s ? -w : w), m * (0.5 - q) * L * d + 0.2, 0, s ? -0.1 : 0.1, roll(q, d * T, 0, v, v)); }
    else { const u = (p - d) / (1 - d), g = swing(u, v, pushOff(v), landing(v)), z = -0.5 * L * d + g[0] * L - u * (1 - d) * L; ankle(out, s ? P.fr : P.fl, (s ? -w : w), m * z + 0.2, g[1], s ? -0.1 : 0.1, g[2]); }
  }
  if (carry) { const r = [-0.42, 1.12, 0.78, -1, -0.35, -0.55]; for (let i = 0; i < 6; i++) out[P.ar + i] = mix(out[P.ar + i], r[i], carry); }
  settle(out); return out;
}
// the hips no higher than the legs reach to feet that are down
export function settle(out) {
  const h0 = out[P.hy], c = Math.cos(out[P.py]) * 0.3634, s = Math.sin(out[P.py]) * 0.3634; let h = h0;
  for (let n = 0; n < 4; n++) {
    h = h0; let far = 0, fx = 0, fz = 0;
    for (const o of [P.fl, P.fr]) {
      const w = o === P.fl ? out[P.wl] : out[P.wr]; if (w >= 0.5 || out[o + 1] >= 1.0) continue; const q = o === P.fl ? 1 : -1, x = out[o] - out[P.hx] - q * c, z = out[o + 2] - out[P.hz] + q * s, d2 = x * x + z * z, m = out[o + 1] + Math.sqrt(Math.max(0.6, 7.86 - d2));
      if (h > m - 0.12) { const t = Math.max(0, (m + 0.12 - h) / 0.24); h = t > 0 && h < m + 0.12 ? Math.min(h, m - 0.06 * t * t) : m; } if (d2 > far) { far = d2; fx = x; fz = z; }
    }
    // (sooner than sink he goes over the foot he is stretched to)
    const low = h0 - 0.3 - h; if (n === 3 || low <= 0) break; const k = Math.min(0.2, low * 0.35) / Math.sqrt(far); out[P.hx] += fx * k; out[P.hz] += fz * k;
  }
  out[P.hy] = Math.min(h0, h);
}

// --------------------------------------------------------------- the steps --
// A man's way over the ground is known before he goes: from it, where each foot comes down and when. Down, it does not move.
// tr: { n, X, Y (yards), H (which way he faces, 0 downfield, a quarter turn to the right positive), AX, AY }, thirtieths of a second;
// idle(i): the pose he stands in at that time; k: feet of his own frame in a yard. Out: for each foot, spots
// [down, up, x, y, turned, pitch at rest, speed at landing, speed at leaving], times in thirtieths; and the middles of the times down.
const ROW = 8;
export function steps(tr, idle, k, { wide = 0, pace = 1, first = -1 } = {}) {
  const { n, X, Y, H, AX, AY } = tr, F = [[], []], mid = [], I = (t) => Math.max(0, Math.min(n, Math.round(t)));
  const vel = (t) => { const a = I(t - 1.5), b = I(t + 1.5); return b > a ? Math.hypot(X[b] - X[a], Y[b] - Y[a]) / (b - a) * 90 : 0; };
  const at = (t, A) => { t = Math.max(0, Math.min(n, t)); const i = Math.min(n - 1, Math.floor(t)); return A[i] + (A[i + 1] - A[i]) * (t - i); };
  const rest = (t, s, r) => {        // where he would put this foot, standing
    const p = idle(I(t)), o = s ? P.fr : P.fl, yaw = p[s ? P.fyr : P.fyl], x = p[o] + Math.sin(yaw) * BZ, z = p[o + 2] + Math.cos(yaw) * BZ, h = at(t, H), c = Math.cos(h), q = Math.sin(h);
    r[0] = at(t, X) + (-x * c + z * q) / k; r[1] = at(t, Y) + (x * q + z * c) / k; r[2] = h - yaw; r[3] = p[o + 3]; return r;
  };
  const put = (s, td, x, y, h, p, v) => F[s].push([td, 1e9, x, y, h, p, v, 0]), r = [0, 0, 0, 0], r2 = [0, 0, 0, 0];
  for (const s of [0, 1]) { rest(0, s, r); put(s, -1e9, ...r, 0); }
  let t = 0, last = first >= 0 ? 1 - first : 0, tl = -99, on = false;
  while (t < n) {
    const v = Math.max(vel(t), vel(t + 4), vel(t + 8));
    if (v > 1.3) {
      const T = 30 / (stepsAt(v) * pace); let s = 1 - last;
      if (!on) { on = true; tl = Math.max(tl, t - T * 0.45); if (first < 0 || mid.length) { const i = I(t + 5), dx = X[i] - at(t, X), dy = Y[i] - at(t, Y), g = (q) => { const f = F[q].at(-1); return f[2] * dx + f[3] * dy; }; s = g(0) < g(1) ? 0 : 1; } }
      const td = tl + T, d = dutyAt(v), tm = td + d * T, f = F[s].at(-1), i = I(tm), vm = vel(tm), h = at(tm, H), c = Math.cos(h), q = Math.sin(h);
      // his way as he sees it: ahead, and to his left
      const j0 = I(tm - 1.5), j1 = I(tm + 1.5), ux = X[j1] - X[j0], uy = Y[j1] - Y[j0], ul = Math.hypot(ux, uy) || 1, fwd = (ux * q + uy * c) / ul, sd = Math.abs(ux * c - uy * q) / ul;
      const w = (mix(0.4, 0.16, sat(vm / 18)) + wide + 0.55 * sd * sat(vm / 5)) * (s ? -1 : 1), z = 0.22 * sat(vm / 8) * Math.sign(fwd || 1) + 0.1;
      // (he leans the way he is speeding up or turning: the foot is out from under him the other way)
      let ax = AX[i], ay = AY[i]; const al = Math.hypot(ax, ay), lim = Math.min(1, 5 / (al || 1)) * (0.16 - 0.1 * sat(-fwd * 1.5)); ax *= -lim; ay *= -lim;      // (going backwards he keeps them under him)
      let x = at(tm, X) + (-w * c + z * q) / k + ax, y = at(tm, Y) + (w * q + z * c) / k + ay, yaw = h - (s ? -0.1 : 0.1), p = 0.06 * sat((vm - 12) / 10); const st = 1 - sat((vm - 0.8) / 4);
      if (st > 0) { rest(tm + 4, s, r); x += (r[0] - x) * st; y += (r[1] - y) * st; yaw += (r[2] - yaw) * st; p += (r[3] - p) * st; }
      f[1] = Math.max(f[0] + Math.min(3, T * 0.5), td - 2 * T * (1 - d)); if (f[1] > td - 3) f[1] = td - 3; f[7] = v;
      put(s, td, x, y, yaw, p, vm); mid.push([tm, s]); last = s; tl = td; t = td;
    } else {
      on = false; const end = n - t < 34, tol = end ? 0.05 : 0.33, e = (s, q) => { const f = F[s].at(-1); rest(t + 9, s, q); let dy = q[2] - f[4]; dy -= Math.round(dy / TAU) * TAU; return Math.hypot(q[0] - f[2], q[1] - f[3]) * 3 + Math.abs(dy) * 0.55 + Math.abs(q[3] - f[5]) * 0.3; };
      const a = e(0, r), b = e(1, r2); if (Math.max(a, b) > tol && t + 9 < n) { const s = a > b ? 0 : 1, q = s ? r2 : r, f = F[s].at(-1), td = t + Math.min(12, 7 + 2.4 * Math.max(a, b)); rest(td + 3, s, q); f[1] = Math.max(t, f[0] + 1); f[7] = 2; put(s, td, ...q, 2); mid.push([td + 3, s]); last = s; tl = td; t = td + 0.5; } else t += 1;
    }
  }
  // a foot is let go when the leg will reach no farther, and put down no sooner than it reaches
  const far = (q, t) => { const x = (q[2] - at(t, X)) * k, y = (q[3] - at(t, Y)) * k; return x * x + y * y; };
  for (const l of F) l.forEach((q, i) => {
    const a = Math.max(0, q[0]), b = Math.min(n, q[1]); if (b - a > 400) { let e = b; while (e > a && far(q, e) > 3) e -= 1; if (e < b) q[1] = e; return; }
    let m = a, d = 1e9; for (let t = a; t <= b; t += 0.5) { const g = far(q, t); if (g < d) { d = g; m = t; } } let u = m, v = m; while (v < b && far(q, v) < 3) v += 0.5; while (u > a && far(q, u) < 3.1) u -= 0.5;
    if (v < b) q[1] = Math.max(v, a + 1); if (u > a && i) q[0] = Math.min(u, q[1] - 1);
  });
  return { F: F.map((l) => { const a = new Float32Array(l.length * ROW); l.forEach((q, i) => a.set(q, i * ROW)); return a; }), M: Float32Array.from(mid.flat()), k };
}
const seek = (a, w, t) => { let l = 0, h = a.length / w - 1; while (l < h) { const m = (l + h + 1) >> 1; if (a[m * w] <= t) l = m; else h = m - 1; } return l; };
// how far through a stride he is at t: 0 the middle of the left foot's time down, 0.5 of the right's
export function strideAt(S, t) { const M = S.M, c = M.length / 2; if (!c) return 0; const i = seek(M, 2, t), a = M[i * 2 + 1] * 0.5; if (i >= c - 1 || t < M[0]) return a; const d = M[i * 2 + 2] - M[i * 2], e = M[i * 2 + 3] * 0.5 === a ? 1 : 0.5; return a + Math.min(1, (t - M[i * 2]) / Math.max(d, 1)) * e; }
// the two feet at t, for a man at x, y facing h: into a pose, as far as his legs are not the pose's own
const _a = new Float32Array(4);
export function walk(out, S, t, x, y, h, high = 0) {
  const c = Math.cos(h), q = Math.sin(h), k = S.k;
  for (const s of [0, 1]) {
    const w = 1 - out[s ? P.wr : P.wl]; if (w <= 0) continue; const A = S.F[s], i = seek(A, ROW, t), o = i * ROW, up = A[o + 1]; let px, py, yaw, hi = 0, p;
    if (t < up || (i + 1) * ROW >= A.length) { px = A[o + 2]; py = A[o + 3]; yaw = A[o + 4]; const T = Math.min(300, up - A[o]) / 30; p = roll(sat(A[o] < -1e6 ? 1 - (up - t) / 30 / 10 : (t - A[o]) / (up - A[o])), A[o] < -1e6 ? 10 : (up - A[o]) / 30, A[o + 5], A[o + 6], A[o + 7]); }
    else {
      const b = o + ROW, u = sat((t - up) / Math.max(A[b] - up, 0.01)), g = swing(u, Math.max(A[o + 7], A[b + 6]), Math.max(A[o + 5], pushOff(A[o + 7])), A[b + 6] < 1.5 ? A[b + 5] : landing(A[b + 6]));
      px = A[o + 2] + (A[b + 2] - A[o + 2]) * g[0]; py = A[o + 3] + (A[b + 3] - A[o + 3]) * g[0]; let dy = A[b + 4] - A[o + 4]; dy -= Math.round(dy / TAU) * TAU; yaw = A[o + 4] + dy * g[0]; hi = g[1] * (1 + 0.6 * high); p = g[2];
      // (a foot brought by the other keeps clear of it)
    }
    const dx = (px - x) * k, dy = (py - y) * k; let yw = h - yaw; yw -= Math.round(yw / TAU) * TAU; ankle(_a, 0, -dx * c + dy * q, dx * q + dy * c, hi, yw, p);
    const f = s ? P.fr : P.fl; for (let j = 0; j < 4; j++) out[f + j] += (_a[j] - out[f + j]) * w; out[s ? P.fyr : P.fyl] += (yw - out[s ? P.fyr : P.fyl]) * w; if (w < 1) out[f + 1] += Math.sin(Math.PI * w) * 0.35;
  }
}
// a place in the chest's own frame, and one in the head's, as the figure stands
const _s1 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export function chestAt(v, p, out) {
  const j = joints(), qp = quat(_q1, v[3], v[4], v[5]), qc = quat(_q2, v[6], v[7], v[8]); out.copy(p).sub(j.chest).applyQuaternion(qc); const qs = qc.slerp(qp, 0.5);
  out.add(_s1.copy(j.chest).sub(j.spine).applyQuaternion(qs)).add(_s1.copy(j.spine).sub(j.hips).applyQuaternion(qp)); out.x += v[0]; out.y += v[1]; out.z += v[2]; return out;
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
  // (the arm to the palm, when the palm is to be on something)
  J.palmL = v3().fromArray([1.7, 0.72, 0.88]); J.palmR = v3().fromArray([-1.7, 0.72, 0.88]); J.holdL = limb('uarmL', 'farmL', 'palmL'); J.holdR = limb('uarmR', 'farmR', 'palmR');
  return J;
}
const _x = v3(), _z = v3(), MIX = {};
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
    const k = T[7].set(s2 ? -0.18 : 0.18, 0.25 * Math.abs(v[P.pp]), 1).applyQuaternion(Q[5].setFromEuler(E.set(Math.max(-0.9, Math.min(0.5, v[P.pp] * 0.5)), v[P.py] * 0.5 + v[s2 ? P.fyr : P.fyl] * 0.5, 0, 'YXZ')));
    limb(s2 ? j.legR : j.legL, A, C, k, s2 ? 14 : 13, s2 ? 16 : 15);
    put(a, o, s2 ? 18 : 17, R(quat(Q[6], v[f + 3], v[s2 ? P.fyr : P.fyl], 0)), s2 ? j.footR : j.footL, C);
    const h = s2 ? P.ar : P.al, S = at(a, o, 2, s2 ? j.uarmR : j.uarmL, T[8]), G = at(a, o, 2, T[9].set(v[h], v[h + 1], v[h + 2]), T[15]), e = T[16].set(v[h + 3], v[h + 4], v[h + 5]).applyQuaternion(qc);
    const t = s2 ? P.hr : P.hl, w = v[t]; let L = s2 ? j.armR : j.armL;
    if (w > 0.001) { const D = s2 ? j.holdR : j.holdL; G.lerp(T[18].set(v[t + 1], v[t + 2], v[t + 3]), w); if (w > 0.999) L = D; else { const m = MIX, a1 = w; m.A = L.A; m.B = L.B; m.u = L.u; m.l = mix(L.l, D.l, a1); m.fu = a1 > 0.5 ? D.fu : L.fu; m.fl = a1 > 0.5 ? D.fl : L.fl; L = m; } }
    S.y += 0.14 * ss(1.9, 3, w > 0.5 ? G.y - S.y + 1.9 : v[h + 1]);
    limb(L, S, G, e, s2 ? 8 : 7, s2 ? 10 : 9);
    const b = s2 ? 12 : 11, fa = s2 ? 10 : 9; a.copyWithin(o + b * 12, o + fa * 12, o + fa * 12 + 12);
    if (hands) at(a, o, fa, T[17].set((s2 ? -1 : 1) * 1.68, 0.72, 0.86), hands[s2]);
  }
}


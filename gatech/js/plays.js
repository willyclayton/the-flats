// A play worked out: the men break the huddle, line up, play it, get up and go to the next, all in steps of a thirtieth of a
// second, so that it can be shown at any moment and again. Yards: x to the offence's right, y downfield from the line of
// scrimmage. What a source tells of a play (who, from where to where) is given to it; how the others ran is made up here.
import { Vector3 } from 'three';
import { P, N, POSE, STYLE0, blend, carriage, chestAt, flip, settle, steps, strideAt, walk } from './motion.js';

export const RATE = 30;
const DT = 1 / RATE, TAU = Math.PI * 2, hyp = Math.hypot, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sat = (x) => clamp(x, 0, 1), ss = (x) => { x = sat(x); return x * x * (3 - 2 * x); };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const near0 = (a) => a - Math.round(a / TAU) * TAU;

// formations: [part, x, y] (y behind the line below nothing)
const LINE = [['LT', -3.2, -1.1], ['LG', -1.6, -1], ['C', 0, -0.75], ['RG', 1.6, -1], ['RT', 3.2, -1.1]];
export const FORMS = {
  // the single wing and the box of the teens and twenties: the ball straight back to a halfback, no man far out
  wing: [...LINE, ['LE', -4.8, -1], ['RE', 4.8, -1], ['QB', 1.4, -2.6], ['TB', -0.4, -5], ['FB', 1.4, -4.6], ['WB', 6, -2.2]],
  t: [...LINE, ['LE', -4.8, -1], ['RE', 5.2, -1], ['QB', 0, -1.75], ['FB', 0, -5], ['LH', -2.6, -4.7], ['RH', 2.6, -4.7]],
  i: [...LINE, ['TE', 4.8, -1.1], ['X', -17, -1], ['Z', 16, -1.8], ['QB', 0, -1.75], ['FB', 0, -5], ['TB', 0, -7.4]],
  // the spread option of 2008-18: two wings close in, two ends wide
  bone: [...LINE, ['X', -18, -1], ['Z', 18, -1], ['QB', 0, -1.75], ['FB', 0, -4.6], ['LW', -4.6, -2.2], ['RW', 4.6, -2.2]],
  gun: [...LINE, ['TE', 4.8, -1.4], ['X', -19, -1], ['Z', 19, -1.6], ['S', -10, -1.6], ['QB', 0, -5.2], ['TB', 1.6, -5.4]],
  // a kickoff: ten in a row and the kicker
  off: [...[-22, -17.5, -13, -8.5, -4, 4, 8.5, 13, 17.5, 22].map((x, i) => ['G' + i, x, -1.2]), ['K', -1.2, -8]],
  kick: [...LINE, ['LE', -4.8, -1.2], ['RE', 4.8, -1.2], ['LW', -6.2, -2], ['RW', 6.2, -2], ['H', 0.8, -7.2], ['K', -2.4, -9.9]],
};
const FRONT = {
  old: [['DL', -4.6, 1.1], ['DL', -2.7, 1.1], ['DL', -0.9, 1.1], ['DL', 0.9, 1.1], ['DL', 2.7, 1.1], ['DL', 4.6, 1.1], ['DL', 6.2, 1.3], ['LB', -2, 4], ['LB', 2.4, 4], ['DB', -7, 8], ['DB', 7, 9]],
  mid: [['DL', -4.4, 1.1], ['DL', -1.8, 1.1], ['DL', 0, 1.1], ['DL', 1.8, 1.1], ['DL', 4.6, 1.1], ['LB', -3.6, 4], ['LB', 0, 4.2], ['LB', 3.8, 4], ['DB', -9, 7], ['DB', 9, 7], ['DB', 0.5, 12]],
  new: [['DL', -4.3, 1.1], ['DL', -1.3, 1.1], ['DL', 1.3, 1.1], ['DL', 4.5, 1.1], ['LB', -4, 4.4], ['LB', 0, 4.6], ['LB', 4.6, 4.4], ['CB', 0, 7], ['CB', 0, 7], ['DB', -5, 11.5], ['DB', 6, 12.5]],
  ret: [...[-16, -8, 0, 8, 16].map((x, i) => ['DL', x, 11 + (i % 2)]), ['LB', -10, 28], ['LB', 0, 31], ['LB', 10, 28], ['DB', -7, 46], ['DB', 8, 48], ['DB', 0, 66]],
  kick: [['DL', -4.4, 1.1], ['DL', -2.6, 1.1], ['DL', -0.95, 1.1], ['DL', 0.95, 1.1], ['DL', 2.6, 1.1], ['DL', 4.4, 1.1], ['DL', -6, 1.2], ['DL', 6, 1.2], ['LB', -1.8, 2.8], ['LB', 2, 2.8], ['DB', 0, 14]],
};
const DOWN = new Set(['LT', 'LG', 'RG', 'RT', 'TE', 'LE', 'RE', 'DL']);
const FAST = { LT: 7.4, LG: 7.3, C: 7.2, RG: 7.3, RT: 7.4, TE: 8.6, DL: 7.9, LB: 8.8, K: 8, H: 8, QB: 8.8 };
export const NUMBERS = { LT: 74, LG: 66, C: 55, RG: 68, RT: 77, TE: 88, LE: 84, RE: 86, X: 5, Z: 8, S: 2, QB: 9, FB: 34, TB: 27, LH: 24, RH: 22, WB: 42, LW: 14, RW: 1, H: 13, K: 96, DL: [94, 97, 91, 52, 90, 99, 71, 79], LB: [45, 51, 40, 35], CB: [21, 6], DB: [3, 28, 25, 20] };
// (men who played both ways kept their numbers)
const BOTH = [[74, 66, 55, 68, 77, 84, 86, 12, 27, 34, 42], [71, 63, 50, 61, 78, 82, 87, 14, 25, 36, 44]];

// ------------------------------------------------------------- the states --
export const STATES = Object.keys(POSE);
const ID = Object.fromEntries(STATES.map((k, i) => [k, i]));
// how long he takes to come into each, seconds, and how much of a run's body and arms he keeps in it
const INTO = { guard: 0.22, three: 0.7, four: 0.7, two: 0.6, under: 0.5, snap: 0.6, handsOnKnees: 0.6, huddle: 0.6, hips: 0.6, stand: 0.5, fold: 0.7, cock: 0.26, release: 0.11, through: 0.16, drop: 0.25, dive: 0.24, hit: 0.18, buckle: 0.2, rock: 0.18, fall: 0.26, fallback: 0.28, prone: 0.24, supine: 0.24, crawl: 0.5, sit: 0.5, knee: 0.5, crouch: 0.45, block: 0.2, reach: 0.24, basket: 0.3, pocket: 0.2, stiff: 0.16, stiffR: 0.16, plant: 0.2, kick: 0.1, follow: 0.16, scoop: 0.3, help: 0.45, strap: 0.5, call: 0.4, first: 0.35, drink: 0.6, clap: 0.25, cheer: 0.3, pump: 0.25, hug: 0.4 };
const KEEP = { guard: [0.3, 0.12], block: [0.15, 0], hit: [0.2, 0], drop: [0.3, 0], cock: [0.1, 0], release: [0, 0], through: [0.1, 0], reach: [0.6, 0], basket: [0.6, 0], pocket: [0.5, 0], stiff: [0.85, 0], stiffR: [0.85, 0], scoop: [0.1, 0], cheer: [0.7, 0], pump: [0.7, 0], hug: [0.3, 0], clap: [0.8, 0], signal: [0.8, 0], whistle: [0.8, 0.3], buckle: [0.3, 0], rock: [0.1, 0], under: [0.4, 0], plant: [0, 0], kick: [0, 0], follow: [0, 0], point: [0.8, 0], help: [0.4, 0], strap: [0.9, 0], call: [0.8, 0], first: [0.8, 0], drink: [0.8, 0], three: [1, 1] };
const LOW = new Set(['dive', 'fall', 'fallback', 'prone', 'supine', 'crawl', 'sit']);
const FLAT = new Set(['prone', 'supine', 'fall', 'fallback', 'dive']);
const LOWI = new Set([...LOW].map((k) => ID[k])), BUSY = new Set([...LOW, 'hit', 'buckle', 'rock', 'crouch', 'knee', 'scoop', 'cock', 'release', 'through', 'plant', 'kick', 'follow', 'hold']);

// half the men do a thing on the other hand; and each has a way of his own of standing
const POSED = STATES.map((k) => POSE[k]), OTHER = STATES.map((k) => (/^(stand|hips|fold|knee|crouch|two|ready|handsOnKnees|huddle|block|hit|dive|fall|fallback|prone|supine|sit|crawl|pump|hug|clap|cheer|point|help|strap)$/.test(k) ? flip(POSE[k]) : POSE[k]));
// and no two men stand quite alike: how wide, how low, which foot is back, where the hands hang; the same man always the same
const VARY = { ready: 1, two: 0.6, three: 0.45, four: 0.3, stand: 0.8, hips: 0.7, fold: 0.6, handsOnKnees: 0.5, huddle: 0.5 }, OWN = new Map();
function poseOf(st, i) {
  const k = st * 64 + i; let v = OWN.get(k); if (v) return v; const p = (rnd(i * 13 + 2) < 0.5 ? OTHER : POSED)[st], a = VARY[STATES[st]]; if (!a) { OWN.set(k, p); return p; }
  v = p.slice(); const q = (n, w) => (rnd(i * 17 + n) - 0.5) * 2 * w * a, z = q(1, 0.3), w = q(2, 0.13);
  v[P.fl + 2] += z; v[P.fr + 2] -= z; v[P.fl] += w; v[P.fr] -= w; v[P.fyl] += q(3, 0.16); v[P.fyr] += q(4, 0.16); v[P.hy] += q(5, 0.16) - 0.04 * a; v[P.pp] += q(6, 0.08); v[P.cp] += q(7, 0.12); v[P.cy] += q(8, 0.1);
  if (!v[P.hl]) { v[P.al] += q(9, 0.12); v[P.al + 1] += q(10, 0.3); v[P.al + 2] += q(11, 0.2); } if (!v[P.hr]) { v[P.ar] += q(12, 0.12); v[P.ar + 1] += q(13, 0.3); v[P.ar + 2] += q(14, 0.2); } OWN.set(k, v); return v;
}

// where the ball is held, in the chest's own frame, its long axis, and which hands are on it
const HOLD = {
  tuckR: [[-0.62, 1.2, 0.56], [0.34, 0.2, 0.92], 0, 1], tuckL: [[0.62, 1.2, 0.56], [-0.34, 0.2, 0.92], 1, 0], two: [[-0.05, 1.5, 0.98], [0.85, 0.45, 0.15], 1, 1],
  cock: [[-1.12, 2.5, -0.22], [0.35, 0.5, 0.8], 0, 1], rel: [[-0.7, 3.02, 1.12], [0, 0.12, 1], 0, 1], hi: [[0.02, 2.72, 1.12], [0, 0.5, 0.85], 1, 1], low: [[0.0, 1.32, 1.15], [0.3, 0.3, 0.9], 1, 1], side: [[0.35, 0.95, 1.25], [0.9, 0.2, 0.3], 1, 1],
  belly: [[0, 1.12, 0.62], [1, 0.1, 0], 1, 1], up: [[-0.9, 3.35, 0.55], [0.3, 0.2, 0.9], 0, 1], carry: [[-0.95, 0.72, 0.5], [0.3, 0.1, 0.9], 0, 1], drops: [[-0.2, 1.05, 1.45], [0, -0.1, 1], 1, 1],
};

const tuckOf = (m) => m.tuck ??= rnd(m.i + 8) < 0.6 ? 'tuckR' : 'tuckL', tuckAt = (m, t) => m.over?.findLast((o) => o[0] <= t)?.[1] ?? tuckOf(m);
// a way through points: [t, x, y], smooth, held at both ends
function way(K) {
  const n = K.length, vx = [], vy = [], seg = (i) => { const d = Math.max(0.01, K[i + 1][0] - K[i][0]); return [(K[i + 1][1] - K[i][1]) / d, (K[i + 1][2] - K[i][2]) / d, d]; };
  for (let i = 0; i < n; i++) { if (i === 0) { vx.push(0); vy.push(0); } else if (i === n - 1) { const s = seg(i - 1), k = K[i][3] === 'stop' ? 0 : 1; vx.push(s[0] * k); vy.push(s[1] * k); } else { const a = seg(i - 1), b = seg(i), w = a[2] / (a[2] + b[2]); vx.push(b[0] * w + a[0] * (1 - w)); vy.push(b[1] * w + a[1] * (1 - w)); } }
  return (t, o) => {
    if (t <= K[0][0]) { o[0] = K[0][1]; o[1] = K[0][2]; return o; } const e = K[n - 1]; if (t >= e[0]) { o[0] = e[1] + vx[n - 1] * (t - e[0]); o[1] = e[2] + vy[n - 1] * (t - e[0]); return o; }
    let i = 0; while (t > K[i + 1][0]) i++; const d = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / d, u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = 3 * u2 - 2 * u3, g = u3 - u2;
    o[0] = a * K[i][1] + b * d * vx[i] + c * K[i + 1][1] + g * d * vx[i + 1]; o[1] = a * K[i][2] + b * d * vy[i] + c * K[i + 1][2] + g * d * vy[i + 1]; return o;
  };
}
// a route given as points with times, or with speeds: timed all through, as a man can run it
function timed(p, x, y, t0, fast) {
  const K = [[Math.min(t0, p[0].t !== undefined ? p[0].t - 0.3 : 99), x, y]]; if (p[0].t !== undefined && p[0].t < 0) K[0][0] = p[0].t - 1; let v = 0;
  for (const q of p) {
    const a = K.at(-1), d = hyp(q.x - a[1], q.y - a[2]);
    if (q.t !== undefined) { if (q.t <= a[0]) continue; v = d / (q.t - a[0]); K.push([q.t, q.x, q.y, q.stop && 'stop']); if (q.stop || d < 0.2) v = 0; continue; }
    const w = q.v ?? fast; v = Math.min(v, w + 1.5); const A = 5.2, da = Math.abs(w * w - v * v) / (2 * A);
    if (da < d * 0.92 && w > v + 0.5) { const t = (w - v) / A, k = da / d, h = 0.55, vm = v + (w - v) * h, dm = (vm * vm - v * v) / (2 * A) / d; K.push([a[0] + t * h, a[1] + (q.x - a[1]) * dm, a[2] + (q.y - a[2]) * dm]); K.push([a[0] + t, a[1] + (q.x - a[1]) * k, a[2] + (q.y - a[2]) * k]); K.push([a[0] + t + (d - da) / w, q.x, q.y]); v = w; }
    else if (da < d) { K.push([a[0] + d / Math.max((v + w) / 2, 1), q.x, q.y]); v = w; } else { const e = Math.sqrt(v * v + 2 * A * d); K.push([a[0] + (e - v) / A, q.x, q.y]); v = e; }
  }
  return K;
}

// ---- who is where at the snap, and in the huddle before it
const unitOf = (pl, side) => (side === 0 ? 'o' : 'd') + (pl.play.form === 'kick' || pl.play.form === 'off' ? 'k' : '');
export function lineUp(pl, set) {
  const play = pl.play, men = [], F = FORMS[play.form], D = FRONT[play.front || (play.form === 'off' ? 'ret' : play.form === 'kick' ? 'kick' : play.form === 'wing' || play.form === 't' ? 'old' : play.form === 'i' ? 'mid' : 'new')], off = pl.offence === 'guests' ? 1 : 0;
  const wide = F.filter(([k]) => k === 'X' || k === 'Z'); let cb = 0; const seen = {}, deep = (F.find(([k]) => k === 'QB')?.[2] ?? 0) < -4;
  F.forEach(([part, x, y], i) => men.push({ part, side: 0, x, y, i }));
  D.forEach(([part, x, y], i) => { if (part === 'CB' && wide.length) x = wide[cb++ % wide.length][1] * 0.97; men.push({ part, side: 1, x, y, i: 11 + i }); });
  const nf = pl.los < 0 ? 0 : clamp(((pl.goal ?? 50) - pl.los - 6) / 12, 0.25, 1);      // (no room behind them near their own goal)
  for (const m of men) {
    const k = m.side + m.part, n = seen[k] = (seen[k] ?? -1) + 1, q = NUMBERS[m.part], given = play.men?.[m.side ? 'd' : 'o']?.[m.part + (n || '')]; m.j = m.i % 11; m.team = m.side ^ off;
    m.num = given?.num ?? (set.both ? BOTH[m.team][m.j] : Array.isArray(q) ? q[n % q.length] : q ?? 30 + m.i * 5); m.id = m.part + (n || ''); if (m.side && m.y > 6 && play.form !== 'off' && pl.los >= 0) m.y = Math.max(6, m.y * Math.max(nf, 0.45)); if (given?.at) [m.x, m.y] = given.at;
    m.big = set.both ? (m.j < 5 ? 1 : m.j < 7 ? 0.4 : 0) : /^(LT|LG|C|RG|RT|DL)$/.test(m.part) ? 1 : m.part === 'TE' || m.part === 'LB' || m.part === 'FB' ? 0.4 : 0;
    if (play.kind === 'try' && m.id === 'K' && play.straight) { m.x = 0.05; m.y = -9.6; }
    m.fast = (FAST[m.part] ?? 9.3) + rnd(m.i) * 0.4; m.face = m.side ? Math.PI : m.part === 'H' ? -1.15 : m.part === 'K' && play.form === 'kick' && !play.straight ? 0.72 : 0;
    m.stance = m.part === 'C' ? 'snap' : play.form === 'off' ? (m.side ? 'ready' : 'two') : DOWN.has(m.part) ? (set.year < 1958 && m.part === 'DL' && m.j % 3 === 0 ? 'four' : 'three') : m.part === 'QB' && play.form !== 'wing' ? (deep ? 'gun' : 'under') : m.part === 'H' ? 'hold' : m.part === 'K' ? 'stand' : m.part === 'FB' && set.year > 1945 ? 'three' : m.part === 'TB' && play.form === 'i' ? 'handsOnKnees' : m.side || /TB|LH|RH|FB|LW|RW|WB|QB/.test(m.part) ? 'ready' : 'two';
  }
  // the huddle: the offence in a ring round the man who calls it, the others in a looser one
  if (set.huddle && play.form !== 'off') for (const s of [0, 1]) {
    const l = men.filter((m) => m.side === s), c = s ? [0, 5.6] : [0, -7.6], r = s ? 2.05 : 1.85, call = l.find((m) => m.part === (s ? 'LB' : play.form === 'kick' ? 'H' : 'QB')), from = s ? Math.PI : 0, an = (m) => (Math.atan2(m.x, m.y - c[1]) - from + TAU * 2) % TAU, ring = l.filter((m) => m !== call).sort((a, b) => an(a) - an(b));
    ring.forEach((m, i) => { const a = from + 0.52 + (TAU - 1.04) * i / (ring.length - 1); m.hud = [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r, a + Math.PI, 'huddle']; });
    call.hud = [c[0], c[1] + (s ? -0.75 : 0.75) * r, s ? 0 : Math.PI, s ? 'hips' : 'crouch'];
  } else for (const m of men) m.hud = [m.x * 1.02 + rnd(m.i) - 0.5, m.y + (m.side ? 1.2 : -1.6) + (m.stance === 'under' ? -1.5 : 0), m.face, rnd(m.i + 3) < 0.6 ? 'hips' : 'stand'];
  return men;
}
const POSTS = [[8, -12], [-1, 6.8], [-27.9, 0.2], [27.9, 0.2], [-27.9, 20], [27.9, 20], [2, 25], [-8, -12]];      // (the officials, from the ball: the referee, the umpire, the linesmen, those deep)
function crewAt(pl, n, set) { const D = pl.dir ?? 1, off = pl.play.form === 'off'; return POSTS.slice(0, n).map(([x, y], i) => ({ part: 'O' + i, id: 'O' + i, side: 2, team: 2, i: 22 + i, j: i, x: Math.abs(x) > 20 ? x - (pl.x ?? 0) : x, y: clamp(off ? [66, 40, 30, 30, 50, 50, 68, 0][i] : y, -58 - pl.los, 59 - pl.los), face: y > 0.5 ? Math.PI : 0, stance: i === 1 ? 'handsOnKnees' : i % 3 === 2 ? 'stand' : 'hips', big: i % 3 === 1 ? 0.3 : 0, fast: 6.8, num: -1, D })).map((m) => { if (Math.abs(m.x + (pl.x ?? 0)) > 20) m.face = m.x < 0 ? Math.PI / 2 : -Math.PI / 2; m.hud = [m.x, m.y, m.face, m.stance === 'handsOnKnees' ? 'stand' : m.stance]; if (m.j === 1 && !off) m.hud = [-5.2, 3.4, 1.2, 'stand']; return m; }); }

// a round: play i of a year's plays and the way to the next. set: { year, crew, huddle, both, tall(team, j, big) }
export const work = (...a) => { const g = working(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } };
// (the same a little at a time, while the round before it is on)
export function* working(plays, at, set) {
  const pl = plays[at], nx = plays[(at + 1) % plays.length], play = pl.play, men = [...lineUp(pl, set), ...crewAt(pl, set.crew, set)], next = [...lineUp(nx, set), ...crewAt(nx, set.crew, set)];
  const D = pl.dir ?? 1, D2 = nx.dir ?? 1, r = D2 / D, px = pl.x ?? 0, there = (h) => [r * (h[0] + (nx.x ?? 0)) - px, r * (nx.los + h[1]) - pl.los, h[2] + (r < 0 ? Math.PI : 0), h[3]];
  const tk = play.tackle && { n: 2, ...play.tackle, by: [...(play.tackle.by || [])] }; let whistle = play.whistle ?? 5;
  const PRE = set.huddle && play.form !== 'off' ? 8.2 : 6.4, near = play.near ?? 2;
  for (const m of men) {
    // whoever will play his part from there: the same man, or, when the side changes and there are two platoons, his relief
    m.to = m.side === 2 ? next[22 + m.j] : next.find((o) => o.side < 2 && o.team === m.team && o.j === m.j); const n = m.to, other = m.side < 2 && !set.both && unitOf(pl, m.side) !== unitOf(nx, n.side);
    m.end = there(n.hud); if (other) m.off = [(m.team ? -1 : 1) * 27.6 / D * 1 - px, clamp(pl.los * D + 0, -22, 22) / D - pl.los + (m.j - 5) * 1.5];
    m.vx = m.vy = 0; [m.x0, m.y0] = [m.x, m.y]; [m.x, m.y, m.h] = m.hud; m.seg = []; m.st = null; m.lag = (play.lag ?? 0.1) + rnd(m.i + 40) * 0.14; m.tall = set.tall(m.team, m.j, m.big);
    m.s = m.tall / 5.85; m.k = 3 / (m.s * (1 + 0.03 * m.big)); m.style = { arms: 0.86 + 0.3 * rnd(m.i + m.team * 31), lean: (rnd(m.i * 3 + 2) - 0.5) * 0.1, bob: 0.75 + 0.5 * rnd(m.i * 5), wide: rnd(m.i * 7 + 1) * 0.12 + (m.big > 0.5 ? 0.1 : 0) };
    m.X = []; m.Y = []; m.H = [];
  }
  for (const m of men) if (m.side === 2) for (const h of [m.hud, m.end]) for (let k = 0; k < 6; k++) { const o = men.find((q) => q.side < 2 && hyp((h === m.hud ? q.hud : q.end)[0] - h[0], (h === m.hud ? q.hud : q.end)[1] - h[1]) < 1.2); if (!o) break; h[1] += 1.25 * (h === m.hud ? 1 : r); }
  const by = (id) => (id[0] === 'd' && id[1] === ':' ? men.find((m) => m.side === 1 && m.id === id.slice(2)) : men.find((m) => m.side === 0 && m.id === id)), hold = play.ball.map((b) => ({ ...b })).sort((a, b) => a.t - b.t);
  const set2 = (m, st, t) => { if (m.st !== st) { m.st = st; m.seg.push([t, ID[st]]); } };
  for (const m of men) set2(m, m.hud[3], -PRE);
  // the ways given
  const lastTo = hold.findLast((b) => b.to);
  for (const [id, p0] of Object.entries(play.routes || {})) { const m = by(id), th = hold.find((b) => b.how === 'pass'), e = p0.at(-1); let p = p0; if (th && e.stop && e.t < th.t - 0.3 && m.id === hold.findLast((b) => b.to && b.t < th.t)?.to) p = [...p0.slice(0, -1), { ...e, stop: false }, { x: e.x, y: e.y + 0.15, t: th.t - 0.5 }, { x: e.x + (th.air[0] - e.x) * 0.03, y: e.y + 1.0, t: th.t + 0.22, stop: true }]; m.K = timed(p, m.x0, m.y0, Math.max(0.04, m.lag - 0.08), m.fast); m.way = way(m.K); m.from = m.K[0][0]; }
  const o2 = [0, 0]; let now = -PRE; const ahead = (m, t) => { if (m.way && t < Math.min(m.free ?? 1e9, m.hitAt ?? 1e9)) return m.way(t, o2); o2[0] = m.x + m.vx * Math.min(t - now, 1); o2[1] = m.y + m.vy * Math.min(t - now, 1); return o2; };
  const owner = (t) => { let o = null; for (const b of hold) if ((b.to || (b.air && b.how !== 'snap')) && b.t <= t) o = b; return o?.to ? by(o.to) : null; }, flight = (t) => hold.find((b) => b.air && b.how !== 'snap' && t >= b.t && t < b.t + b.over);
  // how it ends: he is brought down at a yard line (going on a little as he falls), or is over the goal line, or out at the side
  if (lastTo && (tk ? tk.at !== undefined : play.whistle === undefined)) { const m = by(lastTo.to), up = m.side === 0, goal = (up ? 1 : -1) * (pl.goal ?? 50) - pl.los, y = tk ? tk.at - (up ? 1 : -1) * 1.5 : goal; for (let t = lastTo.t; t < 30 && m.way; t += DT) { m.way(t, o2); if (up ? o2[1] >= y : o2[1] <= y) { if (tk) { tk.t = t; whistle = t + 0.95; } else whistle = t + 0.45; break; } if (!tk && Math.abs(o2[0] + px) > 26.4) { whistle = t + 0.35; break; } } }
  else if (tk) whistle = play.whistle ?? tk.t + 0.95;
  if (tk) tk.t0 = tk.t;
  for (const m of men) if (m.way) m.free = m === by(lastTo?.to ?? 'K') || m.passer ? whistle : Math.min(whistle, m.K.at(-1)[0] + (play.routes[(m.side ? 'd:' : '') + m.id].at(-1).stop ? 1e9 : 0));
  // what those with the ball in hand must do, and when: throw, catch, take a handoff, kick, stoop for it
  const acts = (play.acts || []).map((a) => ({ for: 99, ...a, m: by(a.who) })), add = (m, t, d, pose, more) => m && acts.push({ m, t, for: d, pose, ...more }), snapped = hold.find((b) => b.how === 'snap');
  let passAt = 1e9; const link = [];
  hold.forEach((b) => {
    const from = b.air && hold.findLast((q) => q.to && (q.t < b.t || (q.t === b.t && b.how !== 'snap'))), m = from && by(from.to), to = b.to && by(b.to), prev = b.to && hold.findLast((q) => q !== b && (q.t < b.t) && (q.to || q.air));
    if (b.how === 'pass') { passAt = Math.min(passAt, b.t); const a = Math.atan2(b.air[0] - ahead(m, b.t)[0], b.air[1] - ahead(m, b.t)[1]); add(m, (snapped ? snapped.t + snapped.over : 0.2), b.t - 0.4 - (snapped ? snapped.t + snapped.over : 0.2), 'drop', { face: clamp(a, -0.5, 0.5) }); add(m, b.t - 0.4, 0.34, 'cock', { face: a }); add(m, b.t - 0.07, 0.11, 'release', { face: a }); add(m, b.t + 0.04, 0.42, 'through', { face: a }); m.passer = true; }
    if (b.how === 'pitch') { const a = Math.atan2(b.air[0] - ahead(m, b.t)[0], b.air[1] - ahead(m, b.t)[1]); add(m, b.t - 0.12, 0.4, 'basket', { turn: 0.55, toward: a }); }
    if (b.how === 'kick' && b.by) { const k = by(b.by); add(k, b.t - 0.3, 0.2, 'plant'); add(k, b.t - 0.1, 0.12, 'kick'); add(k, b.t + 0.02, 0.42, 'follow'); k.kickAt = b.t; }
    if (to && prev?.air && prev.how !== 'snap') { b.after = prev; if (prev.how === 'loose' || prev.how === 'roll') { if (!acts.some((a) => a.m === to && Math.abs(a.t - b.t) < 0.6)) add(to, b.t - 0.35, 0.5, 'scoop'); } else { b.catch = prev.air[2] > 1.9 ? 'hi' : 'low'; add(to, b.t - 0.42, 0.56, b.catch === 'hi' ? 'reach' : 'basket', { look: true }); } }
    if (to && prev?.to && prev.to !== b.to) { add(to, b.t - 0.3, 0.42, 'pocket'); b.give = by(prev.to); add(b.give, b.t - 0.25, 0.4, 'basket', { turn: 0.5, to }); }
  });
  // the ball in the arm away from the field: in the other when he has crossed it
  hold.forEach((b, i) => {
    if (!b.to || b.to === 'C') return; const m = by(b.to), e = Math.min(hold.slice(i + 1).find((q) => q.to || q.air)?.t ?? 1e9, whistle) - 0.6; if (!m.way || m.part === 'H') return; let was = null, since = 0; m.over = [];
    for (let t = b.t + 0.3; t < e; t += 0.1) { m.way(t, o2); const x = o2[0], y = o2[1]; m.way(t + 0.1, o2); const dx = o2[0] - x, dy = o2[1] - y, X = x + px + dx * 6; if (Math.abs(dy) < 0.3 && was) continue; const w = X * (dy < 0 ? -1 : 1) > 0 ? 'tuckR' : 'tuckL'; if (!was) { was = m.tuck = w; since = t; } else if (w !== was && Math.abs(X) > 3 && t - since > 1.5) { was = w; since = t; m.over.push([t, w]); } }
  });
  const spot = {}, T0 = -PRE, blocks = [], held = [], fell = []; let pile = null, dead = null, cheerFor = null, arrived = 0, t = T0, tEnd = 56, spotter = men[23] ?? men[22];
  const go = (m, x, y, v, face, stop = true) => { m.gx = x; m.gy = y; m.sp = v; m.face1 = face; m.stop = stop; };
  // at a man's side: as fast as he is going, and to a place by him
  const shadow = (m, o, x, y, face) => { const wx = o.vx + (o.x + x - m.x) * 2.2, wy = o.vy + (o.y + y - m.y) * 2.2, v = Math.min(m.fast * 1.04, hyp(wx, wy)), a = Math.atan2(wx, wy); go(m, m.x + Math.sin(a) * 9, m.y + Math.cos(a) * 9, v, face, false); m.sharp = true; };
  // about a place, not on it
  const round = (m, c, r0, v) => { const dx = m.x - c.x, dy = m.y - c.y, d = hyp(dx, dy) || 1, q = Math.min(d, r0 + rnd(m.i + 4) * 2.2); go(m, c.x + dx / d * q, c.y + dy / d * q, v, d < 5 ? Math.atan2(-dx, -dy) : null); };
  // round a huddle, not through it (his own he goes into)
  const rings = set.huddle && nx.play.form !== 'off' ? [0, 1].map((k) => [...there([0, k ? 5.6 : -7.6, 0]), k]) : [];
  const round2 = (m, gx, gy) => { for (const [cx, cy, , , k] of rings) { if (m.to.side === k) continue; const dx = gx - m.x, dy = gy - m.y, l = hyp(dx, dy); if (l < 0.6) continue; const u = ((cx - m.x) * dx + (cy - m.y) * dy) / l; if (u < 0 || u > l) continue; const off = (dx * (cy - m.y) - dy * (cx - m.x)) / l; if (Math.abs(off) > 2.9 || hyp(gx - cx, gy - cy) < 2.7) continue; const q = off > 0 ? 1 : -1; return [cx + dy / l * q * 3.2, cy - dx / l * q * 3.2]; } return [gx, gy]; };
  // a ball on the grass: the two nearest of each side go down for it, the rest close round
  const scrum = (m, c, t) => {
    const got = hold.find((b) => b.to && b.t > t - 0.7 && hold.some((q) => q.how === 'loose' && q.t < b.t && q.t < t && q.t + q.over >= b.t - 0.4)); if (!got || flight(t)?.how === 'pass') return false; const O = by(got.to), d = hyp(c.x - m.x, c.y - m.y); if (t > got.t && !LOW.has(O.st) && O.st !== 'scoop') return false;
    if (d > 7 || men.filter((o) => o.side === m.side && o !== O && !o.way && !low(o) && !o.blk && hyp(c.x - o.x, c.y - o.y) < d).length > 1) return false;
    if (d < 1.9 && t > got.t - 0.1 + rnd(m.i) * 0.3 && hyp(m.vx, m.vy) > 1) { const a = Math.atan2(c.x - m.x, c.y - m.y); m.face1 = a; set2(m, 'dive', t); m.down = { t, up: Math.min(whistle + 0.5 + rnd(m.i + 8) * 0.8, t + 1.6) }; return true; }
    go(m, c.x + (m.x - c.x) / (d || 1) * 0.8, c.y + (m.y - c.y) / (d || 1) * 0.8, m.fast, Math.atan2(c.x - m.x, c.y - m.y), false); m.sharp = true; return true;
  };
  const low = (m) => LOW.has(m.st);
  const last = (tt) => { const O = owner(tt); if (O) return [O.x, O.y]; const l = hold.findLast((b) => b.air && b.t <= tt); return l ? l.air : [0, 0]; };
  // free of whom he blocks or is blocked by
  const part = (p, tt, cool = 0.9) => { p.t1 = tt; p.b.on = null; p.d.blk = null; p.b.idle = tt + 0.25; p.d.cool = tt + cool; for (const m of [p.b, p.d]) if (m.st === 'block') set2(m, 'ready', tt); };
  const free0 = men.filter((m) => m.side === 1 && m.part !== 'CB'), blockers0 = men.filter((m) => m.side === 0 && !['QB', 'X', 'Z', 'S', 'K', 'H'].includes(m.part) && !m.way && !m.part.startsWith('G'));
  for (const b of blockers0) { let best = null, bd = 1e9; for (const d of free0) if (!d.by) { const q = hyp(d.x0 - b.x0, (d.y0 - b.y0) * 0.8) + (d.part === 'DB' ? 6 : 0) + (d.way ? 4 : 0); if (q < bd) { bd = q; best = d; } } if (best) { best.by = b; b.on = best; } }
  const drops = play.kind === 'pass' ? hold.filter((b) => b.how === 'pass')[0] : null;
  for (let s = 0; t < tEnd; s++, t = T0 + s * DT) {
    now = t; const O = t >= 0 ? owner(t) : null, fly = flight(t), lie = !O && !fly && hold.findLast((b) => b.air && b.how !== 'snap' && b.t + b.over <= t), live = t < whistle;
    const C = fly ? { spot: true, x: fly.air[0], y: fly.air[1], vx: 0, vy: 0, h: 0, side: fly.how === 'pass' ? 0 : fly.how === 'kick' && fly.over > 1 ? 1 : 0 } : O || (lie ? { spot: true, x: lie.air[0], y: lie.air[1], vx: 0, vy: 0, h: 0, side: 0 } : by('C'));
    for (const m of men) { m.gx = m.x; m.gy = m.y; m.sp = 0; m.face1 = null; m.heavy = false; m.stop = true; m.act = null; }
    for (const a of acts) if (t >= a.t && t < a.t + a.for) a.m.act = a;
    if (t < 0) {
      // out of the huddle and down in their stances
      for (const m of men) {
        const break1 = -PRE + (m.side === 1 ? 0.9 : 1.1) + rnd(m.i + 9) * 0.35, d = hyp(m.x0 - m.x, m.y0 - m.y), setAt = m.st === m.stance ? 9 : m.stance === 'snap' ? -2.9 : m.stance === 'under' ? -2.2 : m.side === 1 ? -1.75 + rnd(m.i) * 0.4 : m.stance === 'three' ? -1.95 + rnd(m.i) * 0.12 : m.stance === 'hold' ? -2.4 : -2.3 + rnd(m.i) * 0.5;
        if (m.way && t >= m.from) { m.way(t + DT, o2); m.vx = (o2[0] - m.x) / DT; m.vy = (o2[1] - m.y) / DT; m.heavy = true; set2(m, 'ready', t); continue; }
        if (set.huddle && m.side < 2 && t > break1 - 0.45 && t < break1 && m.side === 0) set2(m, 'clap', t);
        if (t < break1) { m.face1 = m.hud[2]; continue; }
        const left = Math.max(0.3, -3.0 - t); go(m, m.x0, m.y0, m.side === 2 ? 3 : clamp(d / left * 1.15, 1.6, 6.4), d < 0.9 ? m.face : null);
        if (d < 0.25 && t > setAt) set2(m, m.stance, t); else if (m.st === 'huddle' || m.st === 'clap' || m.st === 'crouch') { if (t > break1 + 0.05) set2(m, 'stand', t); } else if (d < 0.6 && m.stance === 'three' && t > -3.4 && m.st !== m.stance) set2(m, 'handsOnKnees', t);
      }
    } else if (live) {
      // the tacklers are chosen before they get there: those who can
      if (tk && !pile && !tk.picked && t >= Math.max(tk.t - (tk.at === undefined ? 4.4 : 6), 0.45, lastTo.t - 2.6)) {
        const S = by(lastTo.to); tk.picked = true; tk.ease = tk.at === undefined ? clamp((tk.t - t - 1.2) / 2, 0.2, 1) : 0.3; ahead(S, tk.t); const [ex, ey] = o2, l = tk.t - t, [ox, oy] = [S.x, S.y], need = (m) => { const d = hyp(m.x - ex, m.y - ey) - 0.8, v = hyp(ex - m.x - m.vx * 0.35, ey - m.y - m.vy * 0.35) / l; return Math.max(v, 4) + Math.max(0, 1.5 - d) + (m.blk ? 1 : 0) + (low(m) ? 9 : 0) + (m.way ? 50 : 0) + (hyp(m.x - ox, m.y - oy) < 2 ? 3 : 0) + 0.06 * d; };
        if (!tk.by.length) tk.by = men.filter((m) => m.side === 1 - S.side).sort((a, b) => need(a) - need(b)).slice(0, tk.n); else tk.by = tk.by.map((q) => by(q)); for (const m of tk.by) { if (m.blk) part(m.blk, t, 9); m.cool = 99; }
      }
      if (tk && !pile && t >= tk.t && O && tk.at === undefined && t < tk.t0 + 1.3 && !tk.by.some((m) => hyp(m.x - O.x, m.y - O.y) < 1.35)) { tk.t += DT; const w = whistle; whistle += DT; for (const m of men) if (m.free === w) m.free = whistle; }
      else if (tk && !pile && t >= tk.t && O) {
        const v = hyp(O.vx, O.vy) || 0.1, hx = Math.sin(O.h), hy = Math.cos(O.h); /* (they go on together with what each brought, by his weight) */ pile = { c: O, t, top: tk.by, vx: 0, vy: 0 }; { const kg = (m) => 0.85 + 0.35 * (m.big ?? 0); let M = kg(O), X = O.vx * M, Y = O.vy * M; tk.by.forEach((m, i) => { const w = kg(m) * (i ? 0.5 : 0.9), d = hyp(m.x - O.x, m.y - O.y) || 1, q = hyp(m.vx, m.vy) * 0.6 + m.fast * 0.15; M += w; X += w * (m.vx * 0.4 - (m.x - O.x) / d * q); Y += w * (m.vy * 0.4 - (m.y - O.y) / d * q); }); pile.vx = X / M; pile.vy = Y / M; if (tk.at !== undefined) { const u = hyp(pile.vx, pile.vy) || 1, q = clamp(hyp(O.vx, O.vy) * 0.5, 0, 4.4) / u; pile.vx *= q; pile.vy *= q; const up = O.side === 0 ? 1 : -1; if (pile.vy * up < 0) pile.vy = 0; } /* (where he went down is known) */ }
         O.hitAt = t;
        tk.by.sort((a, b) => hyp(a.x - O.x, a.y - O.y) - hyp(b.x - O.x, b.y - O.y)); let front = 0;
        const near1 = tk.by.filter((m, i) => !i || hyp(m.x - O.x, m.y - O.y) < 1.5); for (const m of tk.by) if (!near1.includes(m)) m.cool = 0; tk.by = near1; pile.top = near1; let a0 = 0;
        tk.by.forEach((m, i) => { let dx = m.x - O.x, dy = m.y - O.y; const d = hyp(dx, dy) || 1; if (!i) a0 = Math.atan2(dx, dy); else { const e = near0(Math.atan2(dx, dy) - a0), g = 1.2 * Math.ceil(i / 2), w = a0 + (Math.abs(e) < g ? (e < 0 ? -g : g) : e); dx = Math.sin(w) * d; dy = Math.cos(w) * d; } if (i === 0) front = (dx * hx + dy * hy) / d; m.tie = [dx / d, dy / d, Math.min(d, 1.1), d]; held.push({ kind: 'wrap', a: m, b: O, t0: t - 0.16 + i * 0.05, t1: whistle + 0.7 }); });
        pile.back = front > 0.72 && v < 7.5; set2(O, pile.back ? 'rock' : 'buckle', t);
      }
      // blocks: two men locked, one between the other and the ball
      for (const p of blocks) if (p.t1 === undefined) {
        const { b, d } = p, c = C || b, run1 = !drops || t > passAt, ux = c.x - d.x, uy = c.y - d.y, ul = hyp(ux, uy) || 1, nx1 = b.x - d.x, ny1 = b.y - d.y, nl = hyp(nx1, ny1) || 1, gone = c.y > d.y + 3 && C?.side === b.side && !C.spot;
        if (t > p.shed || low(b) || low(d) || gone || nl > 2.2) { part(p, t); continue; }
        // (he works round him; the blocker keeps his hips in the way)
        const cr = (nx1 * uy - ny1 * ux) / (nl * ul), tx = -ny1 / nl, ty = nx1 / nl, drive = (run1 && !(drops && t < passAt) ? 1.15 * p.push : -0.95 * p.push) * (0.6 + 0.4 * Math.sin((t + p.push * 9) * 3.1)), wob = 0.5 * Math.sin(t * 2.3 + b.i * 2.1), ex = -nx1 / nl * drive + tx * wob, ey = -ny1 / nl * drive + ty * wob, gap = (1.08 - nl) * 5;
        b.vx += (ex + tx * clamp(cr * 3, -1.5, 1.5) + nx1 / nl * gap * 0.5 - b.vx) * 0.22; b.vy += (ey + ty * clamp(cr * 3, -1.5, 1.5) + ny1 / nl * gap * 0.5 - b.vy) * 0.22; d.vx += (ex - nx1 / nl * gap * 0.5 - d.vx) * 0.22; d.vy += (ey - ny1 / nl * gap * 0.5 - d.vy) * 0.22;
        if (nl < 0.88) { const q = (0.88 - nl) / DT * 0.2; b.px = (b.px || 0) + nx1 / nl * q; b.py = (b.py || 0) + ny1 / nl * q; d.px = (d.px || 0) - nx1 / nl * q; d.py = (d.py || 0) - ny1 / nl * q; }
        for (const m of [b, d]) { m.locked = t; m.heavy = false; m.face1 = Math.atan2((m === b ? d : b).x - m.x, (m === b ? d : b).y - m.y); set2(m, 'block', t); }
      }
      for (const m of men) {
        if (m.locked === t || (pile && (m === pile.c || pile.top.includes(m)))) continue;
        if (m.down) { rise(m, t); continue; }
        if (m.side === 2) { crew(m, t, C, true); continue; }
        if (m.way && t < m.free && !(m.hitAt <= t)) {
          if (t < m.from) continue; m.way(t + DT, o2); { const x = (o2[0] - m.x) / DT, y = (o2[1] - m.y) / DT, v = hyp(x, y), z = m === C ? 1 : Math.min(1, 10.4 / (v || 1)); m.vx = x * z; m.vy = y * z; } m.heavy = true; if (!m.act && !(m.passer && t < passAt)) set2(m, m === C && t < (m.dodge ?? -1) && (m.arm > 0) === (tuckAt(m, t) === 'tuckL') ? (m.arm > 0 ? 'stiffR' : 'stiff') : 'ready', t); continue;
        }
        if (t < m.lag) continue;
        if (m.passer || (m.part === 'QB' && !m.way)) { set2(m, 'ready', t); continue; }
        if (!C) continue;
        const own = !C.spot && m.side === C.side || (C.spot && m.side === C.side);
        if (tk?.picked && tk.by.includes(m)) {
          const O = by(lastTo.to);
          // to where he will be, a little on, to get there as he does
          ahead(O, tk.t + (tk.by[0] === m ? 0.09 : 0.03)); const l = Math.max(0.05, tk.t - t), i = tk.by.indexOf(m); let dx = m.x - o2[0], dy = m.y - o2[1]; const d = hyp(dx, dy) || 1, q = (i ? 0.95 : 0.8) + clamp(l - 0.12, 0, 0.8) * 4 * tk.ease * clamp((7.5 - d / l) / 3, 0, 1); if (i) { const f = tk.by[0], g = Math.atan2(f.x - o2[0], f.y - o2[1]), e = near0(Math.atan2(dx, dy) - g), w = g + (Math.abs(e) < 1.1 * i ? (e < 0 ? -1.1 : 1.1) * i : e); dx = Math.sin(w) * d; dy = Math.cos(w) * d; } go(m, o2[0] + dx / d * q, o2[1] + dy / d * q, Math.min(9.6, Math.abs(d - q) / l * 1.12 + (l < 0.4 ? 2 : l > 0.9 ? 1 : 0.4)), l < 0.5 ? Math.atan2(O.x - m.x, O.y - m.y) : null, false); m.sharp = true; if (l < 0.22 && d < 2.4) set2(m, 'hit', t); else set2(m, 'ready', t);
        } else if (own) block1(m, t, C); else chase(m, t, C, O);
      }
    } else after(t);
    // the pile: they go on the way they were going, and down
    if (pile) {
      const u = t - pile.t, k = Math.max(0, 1 - u / 0.55), O1 = pile.c; if (!O1.fallen) { O1.vx = pile.vx * k; O1.vy = pile.vy * k; O1.heavy = true; O1.locked = t; if (u > 0.2) set2(O1, pile.back ? 'fallback' : 'fall', t); if (u > 0.46) { set2(O1, pile.back ? 'supine' : 'prone', t); O1.fallen = true; O1.down = { t, up: whistle + 1.5 + pile.top.length * 0.3 }; dead ??= [O1.x + O1.vx * 0.05, O1.y + O1.vy * 0.05]; } }
      pile.top.forEach((m, i) => { if (m.lay) return; const r2 = m.tie[2] + (0.62 + i * 0.12 - m.tie[2]) * ss(u / 0.35), gx = O1.x + m.tie[0] * r2, gy = O1.y + m.tie[1] * r2; m.vx += ((gx - m.x) / DT * 0.35 - m.vx) * 0.6; m.vy += ((gy - m.y) / DT * 0.35 - m.vy) * 0.6; const v = hyp(m.vx, m.vy); if (v > 9) { m.vx *= 9 / v; m.vy *= 9 / v; } m.locked = t; m.face1 = Math.atan2(O1.x - m.x, O1.y - m.y); if (u < 0.24 + i * 0.12) set2(m, 'hit', t); else if (u < 0.52 + i * 0.12) set2(m, 'fall', t); else { set2(m, 'prone', t); m.down = { t, up: whistle + 0.35 + (pile.top.length - 1 - i) * 0.35 }; m.lay = [t, m.down.up, 0.42 + 0.12 * i]; } });
    }
    move(t);
    if (t > whistle + 1 && men.every((m) => m.home)) { if (!arrived) { arrived = t; tEnd = t + 1.25; } }
    for (const m of men) { m.X.push(m.x); m.Y.push(m.y); m.H.push(m.h); }
    if (s % 8 === 0) yield;
  }

  function block1(m, t, c) {
    if (t < (m.idle ?? 0)) { m.sp = 0; return; } let d = m.on;
    const scr = drops && t < passAt; if (d && (low(d) || (d.blk && d.blk.b !== m) || (!scr && c.y > d.y + 2.5 && hyp(c.x - d.x, c.y - d.y) > 3))) d = m.on = null;
    if (!d && !(m.seek > t)) { let bd = 13; for (const q of men) if (q.side === 1 - m.side && !q.blk && !low(q) && !(q.cool > t) && !q.way) { const a = hyp(q.x - m.x, q.y - m.y), b = hyp(q.x - c.x - c.vx * 0.6, q.y - c.y - c.vy * 0.6), w = a + 0.45 * b + (men.some((o) => o !== m && o.on === q) ? 4 : 0); if (w < bd) { bd = w; d = q; } } m.on = d; m.seek = t + 0.3; }
    // (hands up before him as soon as there is a man to meet)
    set2(m, scr || (d && hyp(d.x - m.x, d.y - m.y) < 2.6) ? 'guard' : 'ready', t);
    if (d) {
      const l = 0.25, dx = c.x - d.x - d.vx * l, dy = c.y - d.y - d.vy * l, q = hyp(dx, dy) || 1, k = scr ? 1.25 : 1.0, D1 = hyp(d.x - m.x, d.y - m.y); let gx = d.x + d.vx * l + dx / q * k, gy = d.y + d.vy * l + dy / q * k; if (scr) { gy = Math.min(gy, m.y0 - 0.3); }
      go(m, gx, gy, scr ? 3.4 : m.fast * 0.92, scr || D1 < 3 ? Math.atan2(d.x - m.x, d.y - m.y) : null, scr); m.sharp = true;
      if (D1 < 1.35 && !d.blk && !(d.cool > t) && !d.way) { const p = { b: m, d, t0: t, push: 0.7 + rnd(m.i + s0(t)) * 0.6, shed: t + (scr ? Math.max(passAt - t + 0.15, 1.2) + rnd(d.i) * 0.8 : 1.3 + rnd(d.i + 5) * 1.8) }; d.blk = p; m.on = d; blocks.push(p); held.push(p); }
    } else { const w = (m.j - 5) * 0.9, v = hyp(c.vx, c.vy), q = v < 2 ? [0, 0] : [c.vx / v, c.vy / v]; if (c.spot || LOW.has(c.st) || pile) { if (!pile && scrum(m, c, t)) return; round(m, c, 2.5, m.fast * 0.8); return; } go(m, c.x + q[0] * 3 + q[1] * w, c.y + q[1] * 3 - q[0] * w, Math.min(m.fast * 0.9, v + 2.5), null); }
  }
  function s0(t) { return Math.floor(t * 7); }
  function chase(m, t, c, O) {
    const run1 = play.kind === 'run', sees = t > (play.read ?? (run1 ? 0.55 : 2.0)) + rnd(m.i + 9) * 0.35; set2(m, 'ready', t);
    const cover = !sees && !c.spot && drops && (m.part === 'CB' || m.part === 'DB') && men.filter((o) => o.side === 0 && o.way && o !== O).sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y))[0];
    if (cover) { const deep = m.part === 'DB', soft = clamp(1 - (cover.y - m.y + 9) / 9, 0, 1); shadow(m, cover, cover.x > 0 ? -0.8 : 0.8, deep ? 4 : 1.6 - 2 * (1 - soft), hyp(m.vx, m.vy) > 5.4 || cover.y > m.y - 1.5 ? null : Math.PI); return; }
    if (c.spot && scrum(m, c, t)) return;
    if (c.spot) {
      // (a ball in the air: his own man, close; a ball loose: round it, not all on it)
      const f = flight(t), man = f?.how === 'pass' && m.part !== 'DL' && men.filter((o) => o.side === 0 && o.way && !o.passer).sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y))[0];
      if (man && hyp(man.x - m.x, man.y - m.y) < 8) shadow(m, man, man.x > m.x ? -0.9 : 0.9, -0.5, null); else round(m, c, f?.how === 'pass' ? 2 : 1.4, m.part === 'DL' && drops ? 3 : m.fast * (sees ? 1 : 0.7)); return;
    }
    if (O && (low(O) || pile)) { if (!pile && scrum(m, c, t)) return; round(m, c, 2.3, m.fast * 0.7); return; }
    // where he will be when he can be there
    let l = 0; for (let i = 0; i < 3; i++) { ahead(c, t + l); l = Math.min(2.2, hyp(o2[0] - m.x, o2[1] - m.y) / m.fast); } ahead(c, t + l * 0.9);
    const d = hyp(c.x - m.x, c.y - m.y), passing = drops && t < passAt + 0.1 && c.passer; go(m, o2[0], o2[1], m.fast * (sees || m.part === 'DL' ? 1 : 0.4), !sees && m.part !== 'DL' ? Math.PI : null, false); m.sharp = d < 4;
    if (!sees && m.part === 'LB' && drops) go(m, m.x0 * 1.3, m.y0 + 4, 4, Math.PI);
    if (passing) { if (d < 3.4) { m.sp = Math.min(m.sp, Math.max(0, (d - 1.9) * 2.2)); m.face1 = Math.atan2(c.x - m.x, c.y - m.y); if (t > passAt - 0.32 && d < 4.5) set2(m, 'reach', t); } return; }
    // (how the play ends is known: nobody else brings him down before it. He throws himself at him, and misses)
    if (!(t < whistle)) return; const ahead1 = (m.x - c.x) * c.vx + (m.y - c.y) * c.vy; if (d < 3 && hyp(c.vx, c.vy) > 5) m.lvl = (m.lvl ?? 0) + DT; if (m.spent !== undefined) { const u = t - m.spent; m.sp = Math.min(m.sp, m.fast * (u < 0.8 ? 0.86 : u < 2 ? 0.7 : 0.55)); } else if (sees && t > 1.5 && ((m.lvl ?? 0) > 0.7 + 0.4 * rnd(m.i + 21) || (ahead1 < 0 && d > 6 + 5 * rnd(m.i + 22) && hyp(c.vx, c.vy) > 7))) m.spent = t;
    const before = t < (tk?.t ?? 1e9) - 0.3, v1 = hyp(c.vx, c.vy); if (before && v1 > 3) { const ux = c.vx / v1, uy = c.vy / v1, on = (m.x - c.x) * ux + (m.y - c.y) * uy, lat = (m.x - c.x) * uy - (m.y - c.y) * ux; if (on > 0.3 && on < 6 && Math.abs(lat) < 1.25) { const q = lat < 0 ? -1.5 : 1.5, l1 = on / (v1 + 3); go(m, c.x + ux * (v1 * l1) + uy * q, c.y + uy * (v1 * l1) - ux * q, m.fast * 0.8, Math.atan2(c.x - m.x, c.y - m.y), false); m.sharp = true; } }
    if (before && sees && d < near * 0.5 + (m.lvl > 0.35 ? 1.15 : 0.75) && fell.filter((f) => t - f < 0.8).length < 1 && fell.length < 6 && hyp(c.vx, c.vy) > 3.5 && hyp(m.vx, m.vy) > 2.5 && !men.some((o) => o !== m && o !== c && hyp(o.x - (m.x + c.x) / 2, o.y - (m.y + c.y) / 2) < 1.1)) { const a = Math.atan2(c.x + c.vx * 0.12 - m.x, c.y + c.vy * 0.12 - m.y); const q = [Math.sin(a) * 6.2 - m.vx, Math.cos(a) * 6.2 - m.vy], w = Math.min(1, 1.6 / hyp(...q)); m.vx += q[0] * w; m.vy += q[1] * w; m.face1 = a; set2(m, 'dive', t); m.down = { t, up: t + 1.0 }; fell.push(t); (c.hops ??= []).push([t - T0 + 0.05, t - T0 + 0.75]); (c.jukes ??= []).push([t + 0.12, a]); if ((m.x - c.x) * c.vx + (m.y - c.y) * c.vy > 0.1 * d * hyp(c.vx, c.vy)) { if (c === O) held.push({ kind: 'fend', a: c, b: m, t0: t + 0.04, t1: t + 0.5 }); c.dodge = t + 0.42; } c.arm = near0(a + Math.PI - c.h) > 0 ? 1 : -1; held.push({ kind: 'grab', a: m, b: c, t0: t, t1: t + 0.32 }); }
    else if (before && d < 1.45 && !m.blk && !(m.grab > t)) { m.grab = t + 0.7; held.push({ kind: 'grab', a: m, b: c, t0: t, t1: t + 0.45 }); m.sp = Math.min(m.sp, hyp(c.vx, c.vy) * 0.8); }
    else if (before && d < near + 0.6) { const v = hyp(c.vx, c.vy); m.sp = Math.min(m.sp, v * 0.9); }
  }
  function s1(m) { return m.st === 'sit' || m.st === 'crouch'; }
  // up off the grass: on hands and knees, on one knee, and away
  function rise(m, t) {
    const d = m.down, u = t - d.t, v = hyp(m.vx, m.vy), f = Math.max(0, v - 9 * DT) / (v || 1); m.vx *= f; m.vy *= f; m.heavy = v > 0.5; m.locked = t;
    if (m.st === 'dive' && u > 0.24) set2(m, 'prone', t); const up = t - d.up; if (up < 0) return; if (m.hlp && !m.near && t < m.wait && t > whistle) { d.up = t + DT; return; } const s = m.st === 'supine' || s1(m);
    if (up < 0.5) set2(m, s ? 'sit' : 'crawl', t); else if (up < 1.0) set2(m, s1(m) ? 'crouch' : 'knee', t); else { set2(m, t < whistle ? 'ready' : 'stand', t); if (up > 1.35) { m.down = null; m.lag = 0; m.cool = t + 0.5; } }
  }
  // the officials: round the ball, a little late, out of the way
  function crew(m, t, c, live1) {
    const deep = m.y0 > 15, side = Math.abs(m.x0 + px) > 20, y = play.form === 'off' ? clamp(c.y + (m.j % 2 ? 8 : -6) * (m.j > 3 ? 2 : 1), -1e3, 1e3) : side ? (deep ? Math.max(m.y0, c.y + 5) : c.y + (t > 1 ? 1 : 0)) : m.j === 0 || m.j === 7 ? c.y - (t > 1 ? 9 : 12) : m.j === 1 ? m.y0 : Math.max(m.y0, c.y + 9), x = side ? m.x0 : m.x0 + (c.x - m.x0) * 0.3, late = 1.1, dy = clamp(y, -58 - pl.los, 58.5 - pl.los);
    const d = hyp(x - m.x, dy - m.y); go(m, x, dy, d < late ? 0 : clamp((d - late) * 1.3, 0, 8.3), Math.atan2(c.x - m.x, c.y - m.y)); set2(m, m.stance === 'handsOnKnees' && t > 0.5 ? 'ready' : m.st === 'handsOnKnees' || m.st === 'ready' ? m.st : 'stand', t);
  }
  function after(t) {
    const u = t - whistle, O = owner(1e9); dead ??= last(whistle).slice(0, 2); if (cheerFor === null) { const f = play.form === 'kick' && pl.score && !O; cheerFor = play.score || pl.score ? { side: O ? O.side : f ? 0 : 0, m: O && !O.down ? O : f ? by('K') : O } : 0; if (O && !O.down) { O.hero = true; } }
    const cy = nx.los * r - pl.los, cx = r * (nx.x ?? 0) - px;
    // a man on the grass: one of his own comes over and gives him a hand up
    if (u > 0.5) for (const d of men) if (d.down && d.side < 2 && !d.hlp && d.hlp !== null && t < d.down.up + 0.4) {
      let b1 = null, bd = 9; if (rnd(d.i + 77) < 0.85) for (const o of men) if (o.side === d.side && !o.down && !o.helps && o !== O && o.a === undefined && !low(o)) { const q = hyp(o.x - d.x, o.y - d.y); if (q > 0.7 && q < bd) { bd = q; b1 = o; } }
      d.hlp = b1; if (b1) { b1.helps = d; const a = Math.atan2(b1.x - d.x, b1.y - d.y); const g = d.h + clamp(near0(a - d.h), -0.8, 0.8); d.from = [Math.sin(g), Math.cos(g)]; d.wait = Math.max(d.down.up, t + 0.4) + 1.7; }
    }
    for (const m of men) {
      if (m.helps) {
        const d = m.helps, gx = d.x + d.from[0] * 1.0, gy = d.y + d.from[1] * 1.0, l = hyp(gx - m.x, gy - m.y); m.t2 = t + 0.4 + rnd(m.i + 6);
        if (!d.down) { m.helps = null; if (m.hand) m.hand.t1 = t - 0.25; set2(m, rnd(m.i + 5) < 0.5 ? 'clap' : 'stand', t); }
        else { go(m, gx, gy, l > 2 ? 4.2 : 2, l < 2.2 ? Math.atan2(d.x - m.x, d.y - m.y) : null); if (l < 0.6) { set2(m, 'help', t); if (!d.near) { d.near = t; d.down.up = Math.min(d.down.up, t + 0.35); } if (!m.hand && t > d.down.up - 0.1) held.push(m.hand = { kind: 'help', a: m, b: d, t0: t, t1: t + 1.6 }); } else if (l > 2) set2(m, 'stand', t); continue; }
      }
      if (m.down) { rise(m, t); m.t2 = t + 0.2 + rnd(m.i); continue; } if (pile && (m === pile.c || pile.top.includes(m)) && m.locked >= t - DT * 1.5 && !m.down) { if (m.locked === undefined) continue; }
      if (m.side === 2) { ref(m, t, u, cx, cy); continue; }
      const glad = cheerFor && m.side === cheerFor.side && m.st !== 'prone', H = glad && cheerFor.m, dh = H ? hyp(H.x - m.x, H.y - m.y) : 99, party = glad && u < 5 + rnd(m.i) * 0.8;
      if (m.blow === undefined) { m.blow = t; m.t2 = Math.max(m.t2 ?? 0, t + 0.9 + rnd(m.i + 60) * 1.1 + (glad ? 4.4 : 0)); }
      if (m === O && !spot.got && set.crew && u < 13.5 && t >= m.t2 - 0.1) m.t2 = t + 0.2;      // (he has the ball still: he waits for the man who comes for it)
      if (t < m.t2) {
        if (party && m !== H && dh < 34 && H) {
          // to the man who did it, round him, up and down
          if (m.a === undefined && !H.ringed) { H.ringed = true;
            // (each to the side he comes from: the near ones close round him, the others behind them)
            const l = men.filter((o) => o.side === m.side && o !== H && !o.down).sort((p, q) => hyp(p.x - H.x, p.y - H.y) - hyp(q.x - H.x, q.y - H.y)), an = (o) => (Math.atan2(o.x - H.x, o.y - H.y) + TAU) % TAU;
            for (const [k, w] of [[l.slice(0, 6), 1.04], [l.slice(6), 2.0]]) { k.sort((p, q) => an(p) - an(q)); let c = 0; k.forEach((o, i) => { c += near0(an(o) - TAU * i / k.length) / k.length; }); k.forEach((o, i) => { o.a = c + TAU * i / k.length + (w > 1.5 ? 0.3 : 0); o.ar = w; }); }
          }
          if (m.a === undefined) { m.a = Math.atan2(m.x - H.x, m.y - H.y) + 0.26; m.ar = 2.95; }
          const i = m.i, gx = H.x + Math.sin(m.a) * m.ar, gy = H.y + Math.cos(m.a) * m.ar, d = hyp(gx - m.x, gy - m.y);
          go(m, gx, gy, u < 0.4 ? 3 : 6.2, d < 3 ? Math.atan2(H.x - m.x, H.y - m.y) : null); set2(m, d > 5 ? (rnd(m.i + 2) < 0.4 ? 'cheer' : 'stand') : d > 1.4 ? (i % 2 ? 'cheer' : 'pump') : ['cheer', 'hug', 'pump', 'clap', 'cheer'][i % 5], t);
        } else if (glad) { if (m.st !== 'prone') set2(m, m === H ? (u > 0.8 ? 'pump' : 'stand') : ['cheer', 'pump', 'clap'][m.i % 3], t); slow(m, m === H ? 6.5 : 4.5); if (m === H && u > 0.7) m.face1 = Math.atan2(-m.x, -8 - m.y); }
        else { slow(m, hyp(m.x - dead[0], m.y - dead[1]) < 5 ? 9.5 : m.way ? 5 : 6); if (hyp(m.vx, m.vy) < 1.5 && u > 0.5) set2(m, m.rest1 && t < m.restT ? m.rest1 : rests(m, t), t); else if (m.st === 'block' || m.st === 'reach') set2(m, 'stand', t); }
        continue;
      }
      // away: to his own bench when others come on for him, and they from it; then to the huddle
      const last1 = m.off ? 7.5 : 6.5, [ex, ey, eh, est] = m.end, dl = m.lead ??= Math.max(t + 5.5, t + (hyp(ex - m.x, ey - m.y) + (m.off ? hyp(m.off[0] - m.x, m.off[1] - m.y) * 1.1 : 0)) / 5.6);
      let gx = ex, gy = ey; if (m.off && !m.swap) { gx = m.off[0]; gy = m.off[1]; if (hyp(gx - m.x, gy - m.y) < 1.1) m.swap = t; }
      const d = hyp(gx - m.x, gy - m.y) + (m.off && !m.swap ? hyp(ex - gx, ey - gy) : 0), v = clamp(d / Math.max(0.8, dl - t) * 1.1, 1.7, m.off ? 7 : last1); if (d < 0.04 && hyp(m.vx, m.vy) < 0.12) m.home = true;
      [gx, gy] = round2(m, gx, gy); go(m, gx, gy, v, d < 1.0 ? eh : null, !(m.off && !m.swap)); set2(m, d < 0.6 && (!m.off || m.swap) ? est : d < 2 ? 'stand' : m.rest1 && t < m.restT ? m.rest1 : v < 4.5 && rnd(Math.floor(t * 1.3) * 7 + m.i) < 0.12 ? (m.restT = t + 1.6, m.rest1 = ['strap', 'clap', 'hips', 'hips'][Math.floor(rnd(t + m.i) * 4)]) : 'stand', t);
    }
  }
  // hands on hips, bent over, at the chin strap, a clap: something none of those near him is at
  function rests(m, t) {
    const l = ['hips', 'handsOnKnees', 'strap', 'stand', 'clap', 'hips', 'fold', 'point', 'handsOnKnees'], k = m.kk = (m.kk ?? Math.floor(rnd(m.i + at * 5 + 11) * 9)) + 1, by1 = men.filter((o) => o !== m && hyp(o.x - m.x, o.y - m.y) < 5).map((o) => o.st);
    let s = 'stand'; for (let i = 0; i < l.length; i++) { s = l[(k + i * 2) % l.length]; if (!by1.includes(s) && (s !== 'point' || m.part === 'QB' || m.part === 'LB' || m.part === 'C')) break; } m.restT = t + (s === 'clap' || s === 'point' ? 1.3 : 2.4) + rnd(m.i + k) * 1.8; return m.rest1 = s;
  }
  function slow(m, a) { const v = hyp(m.vx, m.vy), w = Math.max(0, v - a * DT) / (v || 1); m.vx *= w; m.vy *= w; m.sp = -1; }
  // an official after the whistle: the umpire takes the ball to where it is next put down; two arms up for a score
  function ref(m, t, u, cx, cy) {
    const O = owner(1e9), near3 = men.filter((o) => o.side === 2 && o.j).sort((p, q) => hyp(p.x - dead[0], p.y - dead[1]) - hyp(q.x - dead[0], q.y - dead[1])).slice(0, 3), score = set.signals && pl.score && (m.sees ??= m.j === 0 || near3.includes(m)), gain = dead[1], turned = O && O.side === 1 && !pl.score, first = set.signals && m.j === 0 && !pl.score && (turned || (O && O.side === 0 && play.kind !== 'kick' && gain >= 10));
    // (a first down: his arm out the way they are going, who now have it)
    if (first && u > 1.1 && u < 3.1) { slow(m, 6); m.face1 = (turned ? -1 : 1) * Math.PI / 2; set2(m, u > 1.35 ? 'first' : 'stand', t); return; }
    // (the linesmen come in level with where he was stopped, a foot on the spot)
    if ((m.j === 2 || m.j === 3) && !pl.score && u > 0.3 && u < 3.4 && Math.abs(gain - m.y) < 22 && m.blow !== undefined) { const d1 = Math.abs(gain - m.y); go(m, clamp(m.x0 * 0.9, -26.4 - px, 26.4 - px), gain, clamp(d1 * 1.6, 1.4, 6), d1 < 3 ? (m.x0 < 0 ? Math.PI / 2 : -Math.PI / 2) : null); set2(m, u < 1.3 && m.j === 2 ? 'whistle' : 'stand', t); return; } m.blow ??= t; const [ex, ey, eh, est] = m.end; m.t2 ??= t + (score ? 3.6 : m === spotter ? 0.3 : 1 + rnd(m.i) * 0.8);
    if (score && u < 3.4) { slow(m, 6); m.face1 = Math.atan2(dead[0] - m.x, dead[1] - m.y); set2(m, u > 0.35 + (m.j ? near3.indexOf(m) * 0.16 : 0.5) + rnd(m.i) * 0.1 ? 'signal' : 'stand', t); if (m !== spotter || u < 2.2) return; }
    else if (u < 0.9 && m !== spotter) { slow(m, 6); set2(m, m.j === 2 || m.j === 0 ? 'whistle' : 'stand', t); m.face1 = Math.atan2(dead[0] - m.x, dead[1] - m.y); return; }
    if (m === spotter && set.crew) {
      const B = O ? [O.x, O.y] : dead, far = hyp(B[0] - m.x, B[1] - m.y);
      if (!spot.got) { const q = pile && pile.c.down ? 1.75 : 1.25; go(m, B[0] + (m.x - B[0]) / (far || 1) * q * 0.7, B[1] + (m.y - B[1]) / (far || 1) * q * 0.7, clamp(far * 1.6, 1.6, 6.8), far < 3 ? Math.atan2(B[0] - m.x, B[1] - m.y) : null); set2(m, far < 1.8 && !(O && O.st !== 'prone') ? 'scoop' : 'stand', t); if ((far < q + 0.15 && u > 1.5 && (!pile || t > whistle + 2.1)) || u > 14) { spot.got = t; spot.far = far; } return; }
      if (!spot.set) { let gx = cx, gy = cy - r * 0.55; const d = hyp(gx - m.x, gy - m.y); if (t - spot.got < 0.35) return; [gx, gy] = round2(m, gx, gy); go(m, gx, gy, clamp(d * 1.4, 1.3, 7.2), d < 1.6 ? (r < 0 ? Math.PI : 0) : null); set2(m, d < 0.35 ? 'scoop' : 'stand', t); if (d < 0.3 && hyp(m.vx, m.vy) < 0.4) { spot.near ??= t; if (t - spot.near > 0.45) spot.set = t; } return; }
      if (t - spot.set < 0.3) return;
    }
    if (t < m.t2) return; const d = hyp(ex - m.x, ey - m.y); if (d < 0.04 && hyp(m.vx, m.vy) < 0.12) m.home = true; go(m, ...round2(m, ex, ey), clamp(d * 0.8, 1.6, 6.8), d < 2 ? eh : null); set2(m, d < 0.8 ? est : 'stand', t);
  }
  function move(t) {
    const all = men.length, lead1 = t >= 0 && t < whistle ? owner(t) : null;
    for (const m of men) {
      m.pvx = m.vx; m.pvy = m.vy; if (t > whistle && m.sp > 0 && hyp(m.gx - m.x, m.gy - m.y) > 0.4 && hyp(m.vx, m.vy) < 0.5) { m.stuck = (m.stuck ?? 0) + DT; if (m.stuck > 0.7) { m.slip = t + 1.2; m.stuck = 0; } } else m.stuck = 0;
      if (m.act) { const a = m.act; if (a.pose && !m.fallen && !(m.down && a.pose !== 'prone' && a.pose !== 'supine') && !(pile && pile.c === m)) { if (a.pose === 'dive' || a.pose === 'fall') m.locked = t; set2(m, a.pose, t); if (a.pose === 'prone' || a.pose === 'supine') { m.fallen = true; m.down ??= { t, up: whistle + 1.2 + rnd(m.i) }; } } if (a.still && !(m.fallen && !m.down)) slow(m, 9); }
      if (m.heavy || m.locked === t || m.sp < 0) continue;
      const dx = m.gx - m.x, dy = m.gy - m.y, d = hyp(dx, dy), v = hyp(m.vx, m.vy), want = m.sp <= 0 || d < 0.004 ? 0 : m.stop ? Math.min(m.sp, Math.sqrt(2 * 3.4 * d), d * 3.2) : m.sp; let ax = (d > 0.004 ? dx / d * want : 0) - m.vx, ay = (d > 0.004 ? dy / d * want : 0) - m.vy;
      const a = hyp(ax, ay), along = v > 0.5 ? (ax * m.vx + ay * m.vy) / (a * v || 1) : 1, most = (along > 0.3 ? (m.sharp ? 9.6 : t < whistle ? 8.8 : 5.2) * Math.max(0.2, 1 - v / 11.5) : m.sharp ? 9 : t < whistle ? 7.6 : 5.5) * DT; if (a > most) { ax *= most / a; ay *= most / a; } m.vx += ax; m.vy += ay; m.sharp = false;
    }
    // no two in one place: they turn aside before it, and if they meet, give way
    for (let i = 0; i < all; i++) for (let j = i + 1; j < all; j++) {
      const a = men[i], b = men[j]; let dx = b.x - a.x, dy = b.y - a.y; if (dx > 2.4 || dx < -2.4 || dy > 2.4 || dy < -2.4) continue; for (const [q, g] of [[a, 1], [b, -1]]) if (FLAT.has(q.st)) { const x = Math.sin(q.h), y = Math.cos(q.h), u = clamp((dx * x + dy * y) * g, -0.85, 0.85); dx -= x * u * g; dy -= y * u * g; } const d = hyp(dx, dy) || 0.01; if (t < whistle && (a.blk?.b === b || b.blk?.b === a)) continue; if (pile && t > pile.t - 0.35 && t < whistle + 2.6 && ((a === pile.c && pile.top.includes(b)) || (b === pile.c && pile.top.includes(a)))) continue;
      const lo = low(a) || low(b), hugs = a.a !== undefined && b.a !== undefined, nigh = t > whistle && (hyp(a.x - a.end[0], a.y - a.end[1]) < 1.3 || hyp(b.x - b.end[0], b.y - b.end[1]) < 1.3), r0 = hugs ? 0.78 : a.side === 2 || b.side === 2 ? 1.25 : lo ? 1.0 : 0.9, r1 = nigh ? Math.min(r0, hyp(a.end[0] - b.end[0], a.end[1] - b.end[1]) * 0.95) : r0, wa = a === lead1 ? 0 : b === lead1 ? 1 : b.side === 2 && a.side < 2 ? 0 : low(a) || (a.heavy && !b.heavy) ? 0 : a.side === 2 && b.side < 2 ? 1 : !a.heavy && (b.heavy || low(b)) ? 1 : 0.5, wb = low(b) || b === lead1 ? 0 : a === lead1 ? 1 : 1 - wa;
      const slip = a.slip > t || b.slip > t, rvx = b.vx - a.vx, rvy = b.vy - a.vy, close = -(dx * rvx + dy * rvy) / d; dx /= d; dy /= d;
      if (close > 0.4 && d < 2.3 && !hugs && !slip) { const cr = dx * rvy - dy * rvx, sd = Math.abs(cr) < 0.05 ? 1 : Math.sign(cr), f = Math.min(7, close * 2.2) * (2.3 - d) / 1.4 * DT; if (wa && !a.locked1) { a.vx += dy * sd * f * wa; a.vy -= dx * sd * f * wa; } if (wb && !b.locked1) { b.vx -= dy * sd * f * wb; b.vy += dx * sd * f * wb; } }
      if (d < (slip ? Math.min(r1, 0.58) : r1)) { if (close > 0 && !hugs) { const c1 = close * 0.6, f = wa + wb || 1; a.vx -= dx * c1 * wa / f; a.vy -= dy * c1 * wa / f; b.vx += dx * c1 * wb / f; b.vy += dy * c1 * wb / f; } const k = ((slip ? Math.min(r1, 0.58) : r1) - d) / DT * (d < 0.5 ? 0.8 : 0.4); a.px = (a.px || 0) - dx * k * wa; a.py = (a.py || 0) - dy * k * wa; b.px = (b.px || 0) + dx * k * wb; b.py = (b.py || 0) + dy * k * wb; }
    }
    for (const m of men) {
      if (!m.heavy || m.down) { const ax = m.vx - m.pvx, ay = m.vy - m.pvy, a = hyp(ax, ay), mx = (m.locked === t ? 26 : 12.5) * DT; if (a > mx) { m.vx = m.pvx + ax / a * mx; m.vy = m.pvy + ay / a * mx; } const v = hyp(m.vx, m.vy); if (v > 9.8) { m.vx *= 9.8 / v; m.vy *= 9.8 / v; } }
      if (m.px || m.py) { const p = hyp(m.px, m.py), q = Math.min(p, 6.5) / p; let wx = m.vx + m.px * q, wy = m.vy + m.py * q; const w = hyp(wx, wy), z = Math.max(9.6, hyp(m.vx, m.vy)); if (w > z) { wx *= z / w; wy *= z / w; } m.x += (wx - m.vx) * DT; m.y += (wy - m.vy) * DT; m.px = m.py = 0; }
      const sx = m.side === 2 ? 31 : 40; m.x = clamp(m.x + m.vx * DT, -sx - px, sx - px); m.y = clamp(m.y + m.vy * DT, -66 - pl.los, 66 - pl.los);
      const v = hyp(m.vx, m.vy); let w = m.face1; const a = m.act;
      if (a?.face !== undefined) w = a.face; else if (a?.look && v > 1) { const f = hold.find((b) => b.air && t < b.t + b.over + 0.2 && t > b.t - 0.5), src = f?.x0 ?? ahead(by(hold.findLast((q) => q.to && q.t < (f?.t ?? 0))?.to ?? 'QB') ?? men[0], t), mv = Math.atan2(m.vx, m.vy); w = mv + clamp(near0(Math.atan2(src[0] - m.x, src[1] - m.y) - mv), -1.15, 1.15); }
      else if (a?.turn && v > 1) { const mv = Math.atan2(m.vx, m.vy), g = a.to ? Math.atan2(a.to.x - m.x, a.to.y - m.y) : a.toward; w = mv + clamp(near0(g - mv), -a.turn, a.turn); }
      if (w === null || w === undefined) w = v > 1 ? Math.atan2(m.vx, m.vy) : m.face0 ?? m.h; else m.face0 = undefined;
      if (low(m)) w = m.st === 'dive' ? Math.atan2(m.vx, m.vy) : m.h;
      m.h += clamp(near0(w - m.h) * 0.24, -8.5 * DT, 8.5 * DT);
    }
  }

  const n = men[0].X.length - 1;
  for (const m of men) if (m.jukes && m.way) for (const [t1, a] of m.jukes) {
    if (Math.abs(t1 - (tk?.t ?? 1e9)) < 0.9 || t1 > whistle - 0.3 || hold.some((b) => Math.abs(b.t - t1) < 0.5 && (b.to || b.air))) continue; const c = Math.round((t1 - T0) * RATE), hx = m.X[Math.min(n, c + 3)] - m.X[c - 3], hy = m.Y[Math.min(n, c + 3)] - m.Y[c - 3], l = hyp(hx, hy); if (l < 0.8) continue;
    let sx = -hy / l, sy = hx / l; if (sx * Math.sin(a) + sy * Math.cos(a) < 0) { sx = -sx; sy = -sy; } if (Math.abs(m.X[c] + px + sx) > 24.6) continue; for (let f = Math.max(0, c - 24); f <= Math.min(n, c + 24); f++) { const w = 0.42 * Math.exp(-(((f - c) / RATE / 0.23) ** 2) / 2); m.X[f] += sx * w; m.Y[f] += sy * w; }
  }
  yield* apart(men, n, T0, whistle, pile, by(lastTo?.to ?? 'K'), blocks, pl);
  { const m = lastTo && by(lastTo.to); if (m?.way) { m.looks = []; let next1 = lastTo.t + 1.6; for (let t = next1; t < whistle - 0.4; t += 0.1) { const f = Math.round((t - T0) * RATE), q = Math.min(n, f + 3), hx = (m.X[q] - m.X[f]) * 10, hy = (m.Y[q] - m.Y[f]) * 10, v = hyp(hx, hy); if (t < next1 || v < 7) continue; let best = 11, sd = 0, free = true; for (const o of men) if (o.side === 1 - m.side) { const dx = o.X[f] - m.X[f], dy = o.Y[f] - m.Y[f], on = (dx * hx + dy * hy) / v, d = hyp(dx, dy); if (on > 0.5 && d < 12) free = false; if (on < -1 && d < best) { best = d; sd = -dx * hy + dy * hx; } } if (free && best < 11) { m.looks.push([t, sd > 0 ? 1 : -1]); next1 = t + 2.1 + rnd(t); } } } } for (const m of men) { m.seg = m.seg.map(([t, s]) => [(t - T0) * RATE, s]); keep(m, n, m.kickAt !== undefined ? (m.kickAt - T0) * RATE : -1); m.done = (whistle - T0) * RATE; m.hops = m.hops?.map((h) => h.map((q) => q * RATE)); yield; }
  const W = { men, n, T0, T: whistle + 3, whistle, end: T0 + n * DT, hold, held: held.map((h) => ({ kind: h.kind ?? 'block', a: h.a ?? h.b, b: h.kind ? h.b : h.d, t0: h.t0, t1: h.t1 ?? whistle + 0.25 })), spot, spotter, next: there([0, 0, 0]), pl, by, dead: dead ?? [0, 0], pile };
  W.star = lastTo ? by(lastTo.to) : null; ballWay(W); return W;
}

// ---- no man's shoulders in another's: where two come too near each gives ground, over a third of a second or so, before a foot
// is put down. Who carries the ball keeps his way, and who lies on the grass; a man and those who bring him down are let be.
function* apart(men, n, T0, whistle, pile, star, blocks, pl) {
  const L = men.length, low = men.map((m) => { const a = new Uint8Array(n + 1); let k = 0; for (let f = 0; f <= n; f++) { while (k < m.seg.length - 1 && (m.seg[k + 1][0] - T0) * RATE <= f) k++; const s = STATES[m.seg[k][1]]; a[f] = FLAT.has(s) ? 2 : LOW.has(s) || s === 'knee' ? 1 : 0; } return a; });
  const fp = pile ? Math.round((pile.t - 0.4 - T0) * RATE) : 1e9, fw = Math.round((whistle - T0) * RATE), pair = new Map(), edge = new Float32Array(n + 1); for (const p of blocks) { const k = men.indexOf(p.b) * 64 + men.indexOf(p.d); (pair.get(k) || pair.set(k, []).get(k)).push([(p.t0 - T0) * RATE - 4, ((p.t1 ?? whistle) - T0) * RATE + 6]); }
  for (let f = 0; f <= n; f++) edge[f] = Math.min(ss(f / 25), ss((n - f) / 25));
  for (let turn = 0; turn < 7; turn++) {
    const DX = men.map(() => null), DY = men.map(() => null); let any = false;
    for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
      const a = men[i], b = men[j], tied = pile && ((a === pile.c && pile.top.includes(b)) || (b === pile.c && pile.top.includes(a)) || (pile.top.includes(a) && pile.top.includes(b))), gr = pair.get(i * 64 + j) || pair.get(j * 64 + i);
      for (let f = 1; f < n; f++) {
        let dx = b.X[f] - a.X[f], dy = b.Y[f] - a.Y[f]; if (dx > 1.8 || dx < -1.8 || dy > 1.8 || dy < -1.8) { const g = Math.max(Math.abs(dx), Math.abs(dy)); if (g > 6) f += Math.floor((g - 2) / 0.7); continue; }
        if (tied && f > fp) break; const la = low[i][f], lb = low[j][f]; if (la && lb) continue;
        for (const [q, m, g] of [[la, a, 1], [lb, b, -1]]) if (q === 2) { const x = Math.sin(m.H[f]), y = Math.cos(m.H[f]), u = clamp((dx * x + dy * y) * g, -0.8, 0.8); dx -= x * u * g; dy -= y * u * g; }
        const need = gr?.some((q) => f >= q[0] && f <= q[1]) ? 0.86 : la || lb ? 0.72 : a.a !== undefined && b.a !== undefined && f > fw ? 0.72 : 0.84, d = hyp(dx, dy) || 0.01; if (d >= need) continue;
        const fix = (m, q) => q || (m === star && f <= fw) ? 0 : m.way && f <= fw ? 0.25 : 1, wa = fix(a, la), wb = fix(b, lb), sum = wa + wb; if (!sum) continue; const k = (need - d) / d * 1.15 / sum * edge[f]; any = true;
        DX[i] ??= new Float32Array(n + 1); DY[i] ??= new Float32Array(n + 1); DX[j] ??= new Float32Array(n + 1); DY[j] ??= new Float32Array(n + 1); DX[i][f] -= dx * k * wa; DY[i][f] -= dy * k * wa; DX[j][f] += dx * k * wb; DY[j][f] += dy * k * wb;
      }
      if (j === L - 1 && i % 3 === 2) yield;
    }
    if (!any) break; for (let i = 0; i < L; i++) if (DX[i]) { const x = smooth(DX[i], 3.6), y = smooth(DY[i], 3.6), m = men[i], lo = low[i]; for (let f = 1; f < n; f++) if (!lo[f]) { m.X[f] += clamp(x[f], -0.4, 0.4) * edge[f]; m.Y[f] += clamp(y[f], -0.4, 0.4) * edge[f]; } else if (!lo[f - 1]) { /* (he goes down where he then is) */ const ox = x[f] * edge[f], oy = y[f] * edge[f]; let g = f; while (g < n && lo[g]) { m.X[g] += ox; m.Y[g] += oy; g++; } for (let h = g; h < Math.min(n, g + 18); h++) { const w = 1 - ss((h - g) / 18); m.X[h] += (ox - x[h]) * w * edge[h]; m.Y[h] += (oy - y[h]) * w * edge[h]; } f = g - 1; } yield; }
  }
}

// ---- what is kept of a man's way: smoothed a little, how he leans, and where each foot comes down
const smooth = (a, sg) => { const n = a.length - 1, R = Math.ceil(sg * 2.6), w = Array.from({ length: R + 1 }, (_, i) => Math.exp(-i * i / (2 * sg * sg))), o = new Float32Array(n + 1); let q = w[0]; for (let k = 1; k <= R; k++) q += 2 * w[k]; for (let i = 0; i <= n; i++) { let s = a[i] * w[0]; for (let k = 1; k <= R; k++) s += (a[i < k ? 0 : i - k] + a[i + k > n ? n : i + k]) * w[k]; o[i] = s / q; } return o; };
const rate = (a) => { const n = a.length - 1, o = new Float32Array(n + 1); for (let i = 0; i <= n; i++) { const l = i ? i - 1 : 0, h = i < n ? i + 1 : n; o[i] = (a[h] - a[l]) / (h - l) * RATE; } return o; };
function keep(m, n, kick = -1) {
  m.X = smooth(m.X, 1.9); m.Y = smooth(m.Y, 1.9); m.H = smooth(m.H, 2); m.VX = rate(m.X); m.VY = rate(m.Y); m.AX = smooth(rate(m.VX), 2.6); m.AY = smooth(rate(m.VY), 2.6); m.n = n;
  // (what he was in for less than a tenth of a second he was not in)
  m.seg = m.seg.filter((g, i, l) => i === 0 || i === l.length - 1 || l[i + 1][0] - g[0] > 3 || LOWI.has(g[1])).filter((g, i, l) => i === 0 || g[1] !== l[i - 1][1]);
  let c = 0; const idle = (i) => { while (c < m.seg.length - 1 && m.seg[c + 1][0] <= i) c++; while (c > 0 && m.seg[c][0] > i) c--; const p = poseOf(m.seg[c][1], m.i); return p[P.wl] > 0.5 ? p[P.hy] > 1.5 ? POSE.stand : POSE.ready : p; }, o = { wide: m.style.wide, pace: 0.92 + 0.16 * rnd(m.i * 9 + 4) };
  m.S = steps(m, idle, m.k, o); if (kick < 0) return;
  // (a kicker's left foot is down beside the ball when he strikes it)
  let best = -1e9; for (const first of [0, 1]) for (const pace of [0.86, 0.93, 1, 1.07, 1.15]) { const S = steps(m, idle, m.k, { ...o, pace, first }), A = S.F[0]; for (let i = 0; i < A.length; i += 8) if (A[i] <= kick && A[i + 1] > kick) { const q = Math.min(kick - A[i], A[i + 1] - kick, 5); if (q > best) { best = q; m.S = S; } } }
}

// ------------------------------------------------------------ as they stand --
const V1 = new Float32Array(N), V2 = new Float32Array(N), R0 = new Float32Array(N), v3 = new Vector3(), w3 = new Vector3();
export const lerp = (A, f, n) => { const i = Math.min(n - 1, Math.floor(f)), k = f - i; return A[i] + (A[i + 1] - A[i]) * k; };
const FLATI = new Set(['prone', 'supine'].map((k) => ID[k]));
const EASE = new Set(['prone', 'supine', 'fall', 'fallback', 'dive'].map((k) => ID[k]));
// one state, with as much of the run in it as he is running
export function state(out, st, u, run, now, i) {
  const s = STATES[st], p = poseOf(st, i), k = KEEP[s] ?? [1, 1], tor = u * k[0], arm = u * k[1]; out.set(p); if (LOW.has(s)) { out[P.cp] += 0.02 * Math.sin(now * 2.2 + i); return out; }
  const b = Math.sin(now * 1.55 + i * 1.9), sw = Math.sin(now * 0.43 + i * 2.7); out[P.cp] += 0.014 * b; out[P.hx] += 0.05 * sw; out[P.cr] += 0.02 * sw; out[P.cy] += 0.03 * Math.sin(now * 0.31 + i);
  if (s === 'cheer') { const j = Math.max(0, Math.sin(now * (6.2 + (i % 3) * 0.7) + i)); out[P.al + 1] -= 0.35 * (1 - j); out[P.ar + 1] -= 0.35 * (1 - j); } else if (s === 'clap') { const c = 0.22 + 0.3 * Math.max(0, Math.sin(now * 13 + i * 2)); out[P.al] = c; out[P.ar] = -c; } else if (s === 'pump') out[P.ar + 1] += 0.35 * Math.sin(now * 9 + i);
  if (out[P.hy] > 2.2 && !out[P.hl] && !out[P.hr]) { out[P.hy] += (rnd(i * 5 + 1) - 0.5) * 0.12; out[P.cp] += (rnd(i * 5 + 2) - 0.5) * 0.12; out[P.cy] += (rnd(i * 5 + 3) - 0.5) * 0.14; for (let q = 0; q < 3; q++) { out[P.al + q] += (rnd(i * 7 + q) - 0.5) * 0.16; out[P.ar + q] += (rnd(i * 7 + q + 3) - 0.5) * 0.16; } }
  if (u > 0) { for (let q = 0; q < 11; q++) out[q] += (run[q] - out[q]) * tor; for (let q = P.al; q < P.tp; q++) out[q] += (run[q] - out[q]) * arm; if (arm < 0.5) { const bob = 0.12 * (run[P.py] / 0.2) * tor; out[P.al + 2] += bob; out[P.ar + 2] -= bob; } out[P.hl] *= 1 - u; out[P.hr] *= 1 - u; }
  return out;
}
// a man at f thirtieths into the round: his pose, and into at: x, y, the way he faces
export function figure(out, m, f, now, at) {
  f = clamp(f, 0, m.n); const { n } = m, x = lerp(m.X, f, n), y = lerp(m.Y, f, n), h = lerp(m.H, f, n), vx = lerp(m.VX, f, n) * 3, vy = lerp(m.VY, f, n) * 3, ax = lerp(m.AX, f, n), ay = lerp(m.AY, f, n), c = Math.cos(h), s = Math.sin(h);
  const v = vx * s + vy * c, side = -vx * c + vy * s, sp = hyp(v, side), u = ss((sp - 1.2) / 6), cy = strideAt(m.S, f); carriage(R0, cy, v, side, m.style ?? STYLE0, sp > 1 ? Math.max(0, hyp(lerp(m.VX, Math.min(f + 9, n), n), lerp(m.VY, Math.min(f + 9, n), n)) * 3 - sp) : 0); at.x = x; at.y = y; at.h = h; at.v = sp;
  const G = m.seg; let i = 0; while (i < G.length - 1 && G[i + 1][0] <= f) i++;
  const a = Math.max(0, i - 2); state(out, G[a][1], u, R0, now, m.i);
  for (let j = a + 1; j <= i; j++) { const st = G[j][1]; let k = (f - G[j][0]) / RATE / (INTO[STATES[st]] ?? 0.32); if (k >= 1) state(out, st, u, R0, now, m.i); else { state(V1, st, u, R0, now, m.i); k = EASE.has(st) ? k * k * (1.6 - 0.6 * k) : ss(k); V2.set(out); blend(out, V2, V1, k); } }
  // winded when it is over, and less so as he goes back
  const pf = m.done === undefined ? 0 : f < m.done ? 0.25 * (1 - ss(f / 90)) : ss((f - m.done) / 40) * (1 - 0.75 * ss((f - m.done - 120) / 200)), hop = m.hops ? m.hops.reduce((a, [p, q]) => Math.max(a, ss((f - p) / 6) * (1 - ss((f - q) / 8))), 0) : 0;
  if (pf && out[P.hy] > 1.4) { const b = Math.sin(now * (3.9 + 0.5 * rnd(m.i + 5)) + m.i * 2.1) * pf; out[P.cp] += 0.045 * b; out[P.hy] += 0.018 * b; out[P.np] -= 0.05 * b; out[P.al + 1] += 0.05 * b; out[P.ar + 1] += 0.05 * b; }
  // (come down on the grass he gives, and lies still)
  if (FLATI.has(G[i][1]) && i) { const e = (f - G[i][0]) / RATE - 0.12; if (e > 0 && e < 0.9) { const b = Math.exp(-6 * e) * Math.sin(e * 15); out[P.hy] += 0.16 * Math.abs(b); out[P.cp] += 0.1 * b; out[P.fl + 1] += 0.5 * Math.abs(b); out[P.fr + 1] += 0.35 * Math.abs(b); } }
  // into the turn, and into the start and the stop; his hips go down before he turns, his shoulders turn after them
  { const g = Math.min(f + 4, n), a1 = lerp(m.AX, g, n), a2 = lerp(m.AY, g, n), lat = (-a1 * c + a2 * s), on = (a1 * s + a2 * c), q = sat((sp - 6) / 8) * (out[P.hy] > 2 ? 1 : 0); out[P.hy] -= q * Math.min(0.42, Math.abs(lat) * 0.034 + Math.max(0, -on - 2) * 0.03); out[P.cy] -= q * clamp(lat * 0.028, -0.3, 0.3); out[P.py] += q * clamp(lat * 0.016, -0.18, 0.18); }
  // (going backwards he keeps his chest over his feet, however hard he goes)
  const up = 1 - Math.max(out[P.wl], out[P.wr]) * (out[P.hy] < 1.9 ? 1 : 0), af = clamp((ax * s + ay * c) * 0.078, -0.42, 0.5) * up * (ax * s + ay * c < 0 ? 1 - 0.85 * sat(-v / 2.5) : 1), as = clamp((-ax * c + ay * s) * 0.078, -0.55, 0.55) * up;
  out[P.pp] += af * 0.75; out[P.cp] += af * (af < 0 ? 0.6 : 0.95); out[P.pr] -= as * 0.75; out[P.cr] -= as * 0.95; out[P.hx] += as * 0.25;
  if (out[P.wl] < 1 || out[P.wr] < 1) { walk(out, m.S, f, x, y, h, hop); settle(out); }
  return out;
}
// from his own frame to the field's (yards, and feet up) and back
export const outOf = (m, at, p, o) => { const c = Math.cos(at.h), s = Math.sin(at.h); o.set(at.x + (-p.x * c + p.z * s) / m.k, p.y * m.s, at.y + (p.x * s + p.z * c) / m.k); return o; };
export const into = (m, at, p, o) => { const c = Math.cos(at.h), s = Math.sin(at.h), dx = (p.x - at.x) * m.k, dy = (p.z - at.y) * m.k; return o.set(-dx * c + dy * s, p.y / m.s, dx * s + dy * c); };
const turned = (at, p, o) => { const c = Math.cos(at.h), s = Math.sin(at.h); return o.set(-p.x * c + p.z * s, p.y, p.x * s + p.z * c); };

// --------------------------------------------------------------- the ball --
// its whole way, from one hand to the next: { t, who, hold } or { t, over, a, b, how }
const _at = {}, _v = new Float32Array(N), C0 = new Vector3(0, 1.112, -0.0889);
function heldAt(W, m, mode, t, o) { figure(_v, m, (t - W.T0) * RATE, t, _at); return outOf(m, _at, chestAt(_v, w3.fromArray(HOLD[mode][0]), w3), o); }
function ballWay(W) {
  const { hold, by, pl } = W, B = W.ball = [], play = pl.play; let man = null; const off = play.form === 'off';
  B.push({ t: W.T0, lie: [0, off ? 0.45 : 0.29, 0], stand: off });
  const isQ = (m) => m.side === 0 && (m.part === 'QB' || m.passer), mode = (m) => (isQ(m) || m.part === 'K' ? 'two' : tuckOf(m));
  if (!hold.some((b) => b.how === 'snap') && hold[0]?.to && hold[0].to !== 'C') hold.unshift({ t: 0.02, air: [0, 0, 0], over: 0.16, how: 'snap', to0: hold[0].to });
  for (const b of hold) {
    if (b.to) {
      if (b.to === 'C') continue; const m = by(b.to), prev = B.at(-1); if (!prev.air && prev.t >= b.t && prev.who) continue; const t = Math.max(b.t, prev.air ? prev.t + prev.over : -1e9);
      B.push({ t, who: m, hold: b.catch ?? (m.part === 'H' && prev.how === 'snap' ? 'spot' : prev.air && prev.how === 'snap' ? 'two' : prev.air && prev.how === 'loose' ? 'low' : mode(m)), quick: 0.03, take: b.give ? 0.24 : prev.lie || prev.how === 'loose' ? 0.3 : 0.05 }); man = m;
      if (m.part === 'H' && prev.how === 'snap') continue; const lies = (play.acts || []).some((a) => by(a.who) === m && (a.pose === 'prone' || a.pose === 'dive') && a.t < b.t + 0.6); B.push({ t: t + (b.catch ? 0.12 : 0.1), who: m, hold: lies ? 'belly' : b.how1 ?? mode(m), take: 0.34 });
      for (const [at, h] of m.over || []) if (mode(m) !== 'two' && at > t + 0.5) B.push({ t: at, who: m, hold: 'two', take: 0.2 }, { t: at + 0.2, who: m, hold: h, take: 0.26 });
    } else if (b.air) {
      const e = hold.find((q) => q.to && q.t >= b.t + b.over - 0.02 && q.t < b.t + b.over + 0.1), who = b.to0 ? by(b.to0) : e && by(e.to), z = b.t + b.over, A = new Vector3(), Z = new Vector3(), prev = B.at(-1);
      if (b.how === 'snap') { A.set(0, 0.29, 0); if (who?.part === 'H') Z.set(...spotOf(who, W)); else heldAt(W, who, 'two', z, Z); }
      else {
        if (b.how === 'pass') { B.push({ t: b.t - 0.42, who: man, hold: 'cock', take: 0.3 }); B.push({ t: b.t - 0.1, who: man, hold: 'rel', take: 0.1 }); heldAt(W, man, 'rel', b.t, A); }
        else if (b.how === 'pitch') { B.push({ t: b.t - 0.16, who: man, hold: 'side', take: 0.16 }); heldAt(W, man, 'side', b.t, A); }
        else if (b.how === 'punt') { B.push({ t: b.t - 0.4, who: man, hold: 'drops', take: 0.25 }); heldAt(W, man, 'drops', b.t, A); A.y = Math.min(A.y, 2.4); }
        else if (b.how === 'kick' && !b.from) A.set(...(off ? [0, 0.45, 0] : spotOf(by('H'), W)));
        else if (b.from) A.set(b.from[0], b.from[2] * 3, b.from[1]); else if (man) { heldAt(W, man, prev?.hold && HOLD[prev.hold] ? prev.hold : 'tuckR', b.t, A); } else if (prev?.b) A.copy(prev.b);
        if (e && (b.how !== 'loose') && who.part !== 'H') heldAt(W, who, e.catch ?? 'low', z, Z); else Z.set(b.air[0], Math.max(0.29, b.air[2] * 3), b.air[1]);
      }
      B.push({ t: b.t, over: b.over, air: true, a: A.clone(), b: Z.clone(), how: b.how }); if (b.how === 'kick' && !who && !e && b === hold.at(-1) && Z.y > 2) {
        // (through or by the posts, and down behind them)
        const l = hyp(Z.x - A.x, Z.z - A.z) || 1, D1 = Z.clone(); D1.x += (Z.x - A.x) / l * 6; D1.z += (Z.z - A.z) / l * 6; D1.y = 0.29; B.push({ t: z, over: 2.6, air: true, a: Z.clone(), b: D1, how: 'loose' }, { t: z + 2.6, lie: D1.toArray() });
      } else if ((!e && !who) || b.how === 'loose') B.push({ t: z, lie: Z.toArray() });
    }
  }
  // then to the official who sets it down for the next
  const S = W.spot; if (S.got) { const up = B.at(-1), away = up?.how === 'loose' || (up?.lie && S.far > 3); B.push({ t: Math.max(S.got, up?.t ?? 0), who: W.spotter, hold: 'carry', take: away ? 0.02 : 0.35 + Math.max(0, S.far - 2) * 0.07 }); if (S.set) B.push({ t: S.set - 0.3, who: W.spotter, hold: 'low', take: 0.3 }, { t: S.set, lie: [W.next[0], 0.29, W.next[1]], take: 0.2 }); }
  B.sort((a, b) => a.t - b.t);
}
function spotOf(H, W) { const q = W.pl.play.tee ?? [0, -7.1]; return [q[0], 0.46, q[1]]; }
// the ball at f: where, its long axis, its turn about it; and who has it, how
const G0 = 32.2, _p = new Vector3(), _q = new Vector3(), _x = new Vector3(), _y = new Vector3();
function one(W, b, t, V, A, pos, ax) {
  if (b.who) {
    const i = W.men.indexOf(b.who), at = A[i], v = V[i]; if (b.hold === 'spot') { pos.set(...spotOf(b.who, W)); ax.set(0.05, 1, 0.1).normalize(); return; }
    const H = HOLD[b.hold]; chestAt(v, _p.fromArray(H[0]), _p); outOf(b.who, at, _p, pos); chestAt(v, _q.fromArray(H[0]).addScaledVector(_y.fromArray(H[1]).normalize(), 0.3), _q); turned(at, _q.sub(_p), ax).normalize(); if (pos.y < 0.3) pos.y = 0.3; return;
  }
  if (b.lie) { pos.fromArray(b.lie); const a = b.t * 3.7; if (b.stand) ax.set(0, 0.96, -0.28); else ax.set(b.t <= W.T0 + 0.01 || b.take ? 0 : Math.sin(a), 0, b.t <= W.T0 + 0.01 || b.take ? 1 : Math.cos(a)); return; }
  const k = sat((t - b.t) / b.over), T = b.over; pos.lerpVectors(b.a, b.b, k);
  if (b.how === 'loose') { // down, and a bounce or two, slowing
    const e = 1 - (1 - k) ** 1.7; pos.lerpVectors(b.a, b.b, e); const h0 = Math.max(0, b.a.y - 0.3), t0 = Math.sqrt(2 * h0 / G0), u = t - b.t; let y; if (u < t0) y = b.a.y - G0 * u * u / 2; else { let q = u - t0, vz = Math.max(5, G0 * t0 * 0.55); y = 0.3; for (let i = 0; i < 4; i++) { const d = 2 * vz / G0; if (q < d) { y = 0.3 + vz * q - G0 * q * q / 2; break; } q -= d; vz *= 0.5; } } pos.y = Math.min(y, 0.3 + (y - 0.3) * Math.min(1, (1 - k) * 4));
    const s = (1 - k) * 2.2; ax.set(Math.sin(b.t * 5) * 0.6, Math.sin(e * 9) * s, Math.cos(e * 5)).normalize(); return; }
  const g = b.how === 'kick' && T > 1.5 ? 0.92 : 1; pos.y += G0 * g * T * T / 2 * k * (1 - k); const vy = (b.b.y - b.a.y) / T + G0 * g * T / 2 * (1 - 2 * k);
  _x.set((b.b.x - b.a.x) / T * 3, 0, (b.b.z - b.a.z) / T * 3); const vh = _x.length() || 1;
  if (b.how === 'kick' || b.how === 'punt1') { const s = t * TAU * 2.6; _x.normalize(); ax.set(_x.x * Math.sin(s), Math.cos(s), _x.z * Math.sin(s)); } else if (b.how === 'pitch') { ax.set(-_x.z / vh, 0.1 + 0.25 * Math.sin(t * 9), _x.x / vh).normalize(); } else ax.set(_x.x, vy * 0.85, _x.z).normalize();
}
const p2 = new Vector3(), a2 = new Vector3(), P3 = Array.from({ length: 4 }, () => [new Vector3(), new Vector3()]);
// (from the last place it was held at, wherever that has got to, to this)
function held1(W, B, i, t, V, A, pos, ax, n) {
  const b = B[i]; one(W, b, b.air ? Math.min(t, b.t + b.over) : t, V, A, pos, ax); const take = b.air ? 0 : b.take ?? 0.12; if (!i || t - b.t >= take || n > 3) return 1; const k = ss((t - b.t) / take), [p, a] = P3[n]; held1(W, B, i - 1, t, V, A, p, a, n + 1); if (a.dot(ax) < 0) a.negate(); pos.lerpVectors(p, pos, k); ax.lerpVectors(a, ax, k).normalize(); return k;
}
export function ballAt(W, f, V, A, out) {
  const t = W.T0 + f / RATE, B = W.ball; let i = 0; while (i < B.length - 1 && B[i + 1].t <= t) i++; const b = B[i], c = B[i - 1], k = held1(W, B, i, t, V, A, out.pos, out.ax, 0);
  out.who = b.who ?? null; out.hold = b.hold; out.k = k; out.from = k < 1 && c?.who && c.who !== b.who ? c.who : null; out.spin = b.air && (b.how === 'pass' || b.how === 'snap') ? (t - b.t) * TAU * (b.how === 'pass' ? 9 : 3) : 0; out.air = b.air ? b : null; out.i = i;
  // who is about to have it: his hands go to meet it
  out.to = null; const e = B[i + 1]; if (e?.who && (b.air || b.lie) && e.hold !== 'spot') { const l = e.t - t; if (l < 0.34) { out.to = e.who; out.meet = ss((0.34 - l) / 0.26); one(W, b, e.t, V, A, p2, a2); out.at = p2; } } return out;
}

// ------------------------------------------------------------ hands on it --
const h1 = new Vector3(), h2 = new Vector3(), h3 = new Vector3();
const grip = (v, o, p, w) => { const g = v[o] < 0.01 ? 1 : ss((w - v[o]) / 0.5 + 0.5) * Math.min(1, w * 8); if (w < 0.005) return; v[o] = Math.max(v[o], w); v[o + 1] += (p.x - v[o + 1]) * g; v[o + 2] += (p.y - v[o + 2]) * g; v[o + 3] += (p.z - v[o + 3]) * g; };
// a block is a blow and a push: both rock back from it as they meet, then heave, not together
function shoved(W, t, V) {
  for (const c of W.held) if (c.kind === 'block' && t > c.t0 - 0.05 && t < c.t1) {
    const i = c.i ??= W.men.indexOf(c.a), j = c.j ??= W.men.indexOf(c.b), u = t - c.t0 - 0.06, hit = u > 0 && u < 0.7 ? Math.exp(-7 * u) * Math.sin(u * 11) : 0, w = ss(u / 0.4) * (1 - ss((t - c.t1 + 0.2) / 0.2));
    for (const [k, m, sg] of [[i, c.a, 1], [j, c.b, -1]]) { const v = V[k], g = 1 + 0.35 * (sg * ((c.a.big ?? 0) - (c.b.big ?? 0)) < 0 ? 1 : 0), h = Math.sin(t * (4.6 + rnd(m.i)) + m.i * 1.7) * w; v[P.cp] -= 0.62 * hit * g; v[P.pp] -= 0.25 * hit * g; v[P.np] += 0.35 * hit; v[P.hy] += 0.12 * hit - 0.07 * h; v[P.cp] += 0.07 * h; v[P.cy] += 0.12 * Math.sin(t * 3.3 + m.i) * w; v[P.cr] += 0.07 * Math.cos(t * 2.7 + m.i * 2) * w; }
  }
}
// heads and shoulders side by side: they lean away from each other sooner than go through (he who has the ball keeps his own)
const KP = [[0, 2.55, 0.12, 0.49], [0.55, 1.75, 0, 0.42], [-0.55, 1.75, 0, 0.42]], K1 = [], _k = new Vector3(), _l = new Vector3();
function keepOff(W, V, A) {
  const { men } = W, L = men.length; for (let i = 0; i < L; i++) (K1[i] ??= { p: KP.map(() => new Vector3()), ok: false }).ok = false;
  for (let turn = 0; turn < 2; turn++) {
    if (turn) for (let i = 0; i < L; i++) K1[i].ok = false;
    for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
      const dx = A[i].x - A[j].x, dy = A[i].y - A[j].y; if (dx * dx + dy * dy > 1.9 || V[i][P.hy] < 1.3 || V[j][P.hy] < 1.3) continue;
      for (const k of [i, j]) if (!K1[k].ok) { K1[k].ok = true; KP.forEach((q, e) => { outOf(men[k], A[k], chestAt(V[k], _k.set(q[0], q[1], q[2]), _k), _l); K1[k].p[e].set(_l.x * 3, _l.y, _l.z * 3); }); }
      let px = 0, pz = 0; for (let e = 0; e < 3; e++) for (let g = 0; g < 3; g++) { if (!e !== !g) continue; const a = K1[i].p[e], b = K1[j].p[g], x = a.x - b.x, y = a.y - b.y, z = a.z - b.z, need = KP[e][3] + KP[g][3], d2 = x * x + y * y + z * z; if (d2 >= need * need) continue; const h = hyp(x, z) || 0.01, q = Math.sqrt(Math.max(0, need * need - y * y)) - h; if (q > 0 && q > hyp(px, pz)) { px = x / h * q; pz = z / h * q; } }
      if (!px && !pz) continue; const wi = men[i] === W.star ? 0 : men[j] === W.star ? 1 : 0.5; lean(V[i], A[i], px * wi, pz * wi); lean(V[j], A[j], -px * (1 - wi), -pz * (1 - wi));
    }
  }
}
function lean(v, at, x, z) { const c = Math.cos(at.h), s = Math.sin(at.h), lx = clamp(-x * c + z * s, -0.6, 0.6), lz = clamp(x * s + z * c, -0.6, 0.6); v[P.cr] -= lx * 0.42; v[P.pr] -= lx * 0.14; v[P.hx] += lx * 0.14; v[P.cp] += lz * 0.42; v[P.pp] += lz * 0.14; v[P.hz] += lz * 0.14; }
// all of them at f: their poses into V, where they are into A, the ball into `ball`; hands on men and on the ball
export function scene(W, f, now, V, A, ball) {
  const { men } = W, t = W.T0 + f / RATE; men.forEach((m, i) => { figure(V[i], m, f, now, A[i]); if (m.lay) V[i][P.up] = m.lay[2] * ss((t - m.lay[0] + 0.15) / 0.3) * (1 - ss((t - m.lay[1]) / 0.45)); });
  shoved(W, t, V); keepOff(W, V, A); ballAt(W, f, V, A, ball);
  // where they look: at the ball, or at the man before them
  for (const m of men) m.at = null; for (const c of W.held) if (c.kind === 'block' && t > c.t0 - 0.2 && t < c.t1) { c.a.at = c.b; if (Math.sin(t * 2.1 + c.b.i * 1.7) < 0.35) c.b.at = c.a; }
  men.forEach((m, i) => {
    const v = V[i], w = 1 - Math.max(v[P.wl], v[P.wr]) * (v[P.hy] < 1.4 ? 1 : 0.3); if (w < 0.05) return; let eye = 0, fast = 0;
    if (ball.who === m) {
      // (looked into his hands, then up the field; and back, at who is after him)
      const got = W.ball[ball.i], u = t - got.t + (got.hold.startsWith('tuck') ? 0.15 : 0); eye = W.ball[ball.i - (got.hold.startsWith('tuck') ? 2 : 1)]?.air ? 1 - ss((u - 0.3) / 0.25) : 0;
      if (eye < 0.02) { v[P.np] = Math.min(v[P.np], 0.12); for (const [t1, sd] of m.looks || []) { const q = ss((t - t1) / 0.18) * (1 - ss((t - t1 - 0.55) / 0.22)); if (q > 0) { v[P.ny] += (v[P.cy] + sd * 1.3 - v[P.ny]) * q; v[P.cy] += sd * 0.16 * q; } } return; }
      h1.copy(ball.pos);
    } else if (m.at) { const j = men.indexOf(m.at), q = V[j]; outOf(m.at, A[j], h2.set(q[P.hx], q[P.hy] + 1.6, q[P.hz] + 0.3), h1); eye = 0.9; } else { h1.copy(ball.pos); fast = sat((A[i].v - 12) / 8) * (ball.air ? 0.15 : 0.4) * (m.side === 1 ? 0.3 : 1) * (ball.air && ball.to === m ? 0 : 1); eye = 1 - fast; }
    into(m, A[i], h1, h2); const d = hyp(h2.x, h2.z), a = Math.atan2(h2.x, h2.z), q = w * eye * (d < 0.5 ? 0.5 : 1) * (1 - ss((Math.abs(a) - 2.3) / 0.45)); if (q < 0.01) return;
    const yaw = clamp(a, v[P.cy] - 1.2, v[P.cy] + 1.2), pit = clamp(-Math.atan2(h2.y - v[P.hy] - 2.2, Math.max(d, 0.6)), -0.85, 0.75); v[P.ny] += (yaw - v[P.ny]) * q * 0.95; v[P.np] += (pit * 0.85 - v[P.np] + 0.04) * q * 0.8;
  });
  for (const c of W.held) {
    if (t < c.t0 || t > c.t1 + 0.12) continue; const i = c.i ??= men.indexOf(c.a), j = c.j ??= men.indexOf(c.b), a = V[i], b = V[j], k = ss((t - c.t0) / 0.14) * (1 - ss((t - c.t1) / 0.12));
    if (c.kind === 'block') for (const [x, y, w1, z, q] of [[i, j, a, b, 0], [j, i, b, a, 1]]) for (const s of [1, -1]) {
      // the blocker's hands inside, on his chest; the other's on his shoulders and arms
      chestAt(z, h1.set(-s * (q ? 0.55 : 0.26), q ? 1.55 : 1.32, q ? 0.38 : 0.46), h1); outOf(men[y], A[y], h1, h2); into(men[x], A[x], h2, h3); grip(w1, s > 0 ? P.hl : P.hr, h3, k * ss((h3.z - 0.1) / 0.8));
    } else if (c.kind === 'fend') {
      // the free hand on the helmet of the man who comes at him
      chestAt(b, h1.set(0, 2.5, 0.2), h1); outOf(c.b, A[j], h1, h2); into(c.a, A[i], h2, h3); const l = tuckAt(c.a, t) === 'tuckL', d = hyp(h3.x - a[P.hx], h3.y - a[P.hy] - 1.8, h3.z - a[P.hz]), q = k * (1 - ss((d - 2.5) / 0.7)) * ss((h3.z + 0.4) / 0.5) * ((h3.x > -0.5) !== l || Math.abs(h3.x) < 0.5 ? 1 : 0); if (q > 0.01) grip(a, l ? P.hr : P.hl, h3, q);
    } else if (c.kind === 'help') {
      // hand to hand, and up
      h1.set((A[i].x + A[j].x) / 2, Math.min(3.1, 0.9 + (b[P.hy] + 1.2) * 0.62), (A[i].y + A[j].y) / 2); for (const [m, v, at] of [[c.a, a, A[i]], [c.b, b, A[j]]]) { into(m, at, h1, h2); const l = m === ball.who ? ball.hold !== 'tuckL' : c.b === m ? (c.lb ??= h2.x > 0) : (c.la ??= h2.x > 0); if (ball.who !== m || (ball.hold || '').startsWith('tuck')) { const q = k * ss((h2.z + 0.2) / 0.4); if (q > 0.01) force(v, l ? P.hl : P.hr, h2, q); } }
    } else {
      chestAt(b, h1.set(0, c.kind === 'grab' ? 1.2 : 0.75, 0), h1); outOf(c.b, A[j], h1, h2); into(c.a, A[i], h2, h3); const cx = h3.x, cz = h3.z, d = hyp(cx, cz) || 1, y = h3.y; const k2 = k * (1 - ss((d - 2.1) / 0.8)) * (c.kind === 'grab' ? ss((cz / d + 0.45) / 0.5) : 1); if (k2 > 0) for (const s of [1, -1]) { h3.set(cx + s * 0.5 * cz / d + cx / d * 0.28, y + s * 0.12, cz - s * 0.5 * cx / d + cz / d * 0.28); if (!(ball.who === c.a)) grip(a, s > 0 ? P.hl : P.hr, h3, k2); }
    }
  }
  const on = (m, k, hold) => { const i = men.indexOf(m), H = HOLD[hold], v = V[i]; if (!H) return; const c = Math.cos(A[i].h), s = Math.sin(A[i].h), x = -ball.ax.x * c + ball.ax.z * s, z = ball.ax.x * s + ball.ax.z * c, y = ball.ax.y; into(m, A[i], ball.pos, h1); k *= 1 - ss((hyp(h1.x - v[P.hx], h1.y - v[P.hy] - 1.2, h1.z - v[P.hz]) - 3) / 1.2); if (k < 0.01) return;
    // (one hand: over the point when it is tucked, round the back of it when it is thrown; two: a side each)
    if (H[2] && H[3]) { const l = hyp(h1.x, h1.z) || 1, px1 = h1.z / l, pz1 = -h1.x / l; for (const q of [1, -1]) { h2.set(h1.x + q * px1 * 0.24 - h1.x / l * 0.06, h1.y - 0.05, h1.z + q * pz1 * 0.24 - h1.z / l * 0.06); v[q > 0 ? P.hl : P.hr] *= 1; force(v, q > 0 ? P.hl : P.hr, h2, k); } }
    else { const o = H[2] ? P.hl : P.hr, t1 = hold.startsWith('tuck') || hold === 'carry', d = t1 ? 0.3 : -0.12; h2.set(h1.x + x * d + (t1 ? (H[2] ? 0.14 : -0.14) : -0.05), h1.y + y * d - (t1 ? 0.12 : 0.08), h1.z + z * d + (t1 ? 0.04 : -0.14)); force(v, o, h2, k); } };
  if (ball.who && ball.hold !== 'spot') on(ball.who, ball.from ? ball.k : Math.max(ball.k, 0.55), ball.hold); if (ball.from) on(ball.from, 1 - ball.k, 'low');
  if (ball.to) { const i = men.indexOf(ball.to), v = V[i]; into(ball.to, A[i], ball.at, h1); if (hyp(h1.x, h1.y - v[P.hy] - 1.4, h1.z) < 3.4) for (const s of [1, -1]) { h2.set(h1.x + s * 0.24, h1.y - 0.05, h1.z - 0.06); force(v, s > 0 ? P.hl : P.hr, h2, ball.meet); } }
  if (ball.who && ball.hold === 'spot') { const i = men.indexOf(ball.who), v = V[i]; into(ball.who, A[i], ball.pos, h1); h1.y += 0.42; force(v, P.hl, h1, ball.k); h1.y -= 0.5; h1.z -= 0.2; force(v, P.hr, h1, ball.k * 0.8); }
  return t;
}
function force(v, o, p, w) { if (v[o] < 0.01) { v[o + 1] = p.x; v[o + 2] = p.y; v[o + 3] = p.z; v[o] = w; } else { v[o + 1] += (p.x - v[o + 1]) * w; v[o + 2] += (p.y - v[o + 2]) * w; v[o + 3] += (p.z - v[o + 3]) * w; v[o] = Math.max(v[o], w); } }
// how a year's men are drawn up. The officials' signals were made one set in 1929 (general knowledge too). The huddle was not yet general before 1922, and men played both ways but for the years about
// the war, until free substitution came back in 1965 (general knowledge of the game, not of this field)
export function setOf(year) {
  return { year, crew: year < 1955 ? 4 : year < 1978 ? 6 : year < 2013 ? 7 : 8, huddle: year >= 1922 && year < 2019, signals: year >= 1929, both: year < 1965 && !(year > 1944 && year < 1953), tall: (team, j, big) => (team === 2 ? 5.9 : 5.95 + (big > 0.5 ? 0.3 : 0.1) + rnd(j + team * 11 + 5) * 0.3) };
}

// ----------------------------------------------------------- the sidelines --
// The men who are not in: each has a place of his own by the side; he shifts, turns, claps, goes a few steps along with the
// play and back, and steps away when it comes at him. Worked out with the round, as the players are.
const EASY = ['stand', 'hips', 'stand', 'fold', 'hips', 'handsOnKnees', 'clap', 'stand', 'crouch', 'point', 'drink', 'strap', 'drink'], BOSS = ['hips', 'call', 'fold', 'clap', 'point', 'call', 'handsOnKnees', 'hips'];
export function bench(W, team, i, count, { boss = false, tall = 6, big = 0, glad = false, from = 1.5, by1 = [] } = {}) {
  const { n, T0, pl, whistle } = W, D = pl.dir ?? 1, px = pl.x ?? 0, q = i * 3 + team * 311 + (boss ? 900 : 0), R = (k) => rnd(q + k * 17.3), sd = (team ? 1 : -1), home = (((i + 0.5 + (R(1) - 0.5) * 1.3) / count - 0.5) * 42), row = boss ? 27.6 + R(2) * 0.7 : i % 3 === 0 && R(3) < 0.8 ? 28.4 + R(2) * 0.6 : 29.3 + R(2) * 2.4;
  const m = { X: new Array(n + 1), Y: new Array(n + 1), H: new Array(n + 1), i: 60 + q, side: 3, team, part: boss ? 'coach' : 'bench', tall, big, seg: [], style: { arms: 0.85, lean: 0, bob: 1, wide: 0.05 } }; m.s = tall / 5.85; m.k = 3 / (m.s * (1 + 0.03 * big));
  // (world: along the field and out from its middle; here x and y of the play)
  const lx = (o) => -sd * o / D - px, ly = (z) => D * z - pl.los, B = W.men.find((o) => o === W.star) ?? W.men[2], follow = boss ? 0.5 + 0.4 * R(4) : R(4) < 0.55 ? 0.15 + 0.4 * R(5) : 0, bx = (f) => B.X[f], by = (f) => B.Y[f];
  let x = lx(row), y = ly(home), h = 0, vx = 0, vy = 0, st = null, nextAt = T0, k = 0, hold = 0; const set = (s, t) => { if (s !== st) { st = s; m.seg.push([(t - T0) * RATE, ID[s]]); } }, list = boss ? BOSS : EASY; for (let c = 0; c < 8; c++) for (const o of by1) { const d = hyp(x - o.X[0], y - o.Y[0]); if (d < 1.05) y += (y < o.Y[0] ? -1 : 1) * (1.07 - d); }
  let gx = x, gy = y; const x0 = x, y0 = y, does = (o, t) => STATES[o.seg.findLast((q) => q[0] / RATE + T0 <= t)?.[1] ?? 0];
  h = Math.atan2(bx(0) - x, by(0) - y);
  for (let f = 0; f <= n; f++) {
    const t = T0 + f * DT, end = W.end - t, z = clamp(D * (by(f) + pl.los), -30, 30), side = Math.abs(bx(f) - x) < 5.5 && Math.abs(by(f) - y) < 7;
    if (t >= nextAt) { nextAt = t + (boss ? 2 : 3) + R(20 + k) * (boss ? 4 : 7); if (end < 2) nextAt = 1e9; let s = 'stand'; if (end >= 2) for (let c = 0; c < 6; c++) { s = list[Math.floor(R(40 + k + c * 31) * list.length)]; if (s === 'stand' || !by1.some((o) => (does(o, t) === s || does(o, t + 1.5) === s) && ((boss && o.part === 'coach') || hyp(o.X[f] - x, o.Y[f] - y) < 5))) break; s = 'stand'; } k++; if (t > hold) set(f === 0 ? 'stand' : s === 'crouch' && !boss && R(9) < 0.5 ? 'stand' : s, t);
      const w = t > -1 && t < whistle + 1 && end > 9 ? follow : 0, drift = (R(60 + k) - 0.5) * (boss ? 7 : 2.4); gy = end < 9 ? y0 : ly(clamp(home + (z - home) * w + drift, -28, 28)); gx = end < 9 ? x0 : lx(row + (R(80 + k) - 0.5) * 0.7); }
    if (end < 9 && nextAt < 1e9) { gx = x0; gy = y0; }
    if (glad && t > whistle - from && t < whistle + 4 + R(10) * 1.5 && t > whistle - from + R(11) * 0.8) { set(R(12) < 0.55 ? 'cheer' : R(12) < 0.8 ? 'pump' : 'clap', t); hold = t + 0.5; nextAt = Math.max(nextAt, hold + R(13)); }
    let ex = gx, sp = 1.5; if (side && t > 0 && t < whistle + 1) { ex = lx(row + 2.4); sp = 3.4; if (st !== 'cheer') set('stand', t); }
    const dx = ex - x, dy = gy - y, d = hyp(dx, dy), low1 = st === 'crouch', want = d < 0.03 ? 0 : Math.min(sp, d * 2.5, Math.sqrt(4 * d)); if (low1 && d > 0.6) set('stand', t); let ax = (d ? dx / d * want : 0) - vx, ay = (d ? dy / d * want : 0) - vy; if (end > 2) for (const o of by1) { const qx = x - o.X[f], qy = y - o.Y[f]; if (qx < 1.3 && qx > -1.3 && qy < 1.3 && qy > -1.3) { const e = hyp(qx, qy) || 0.01; if (e < 1.25) { ax += qx / e * (1.25 - e) * 5; ay += qy / e * (1.25 - e) * 5; } } } const a = hyp(ax, ay), mx = (side ? 5 : 2.6) * DT; if (a > mx) { ax *= mx / a; ay *= mx / a; } vx += ax; vy += ay; x += vx * DT; y += vy * DT;
    const wh = end < 1.6 ? m.H[0] : hyp(vx, vy) > 1.1 && !side ? Math.atan2(vx, vy) : Math.atan2(bx(f) - x, by(f) - y) + (R(90 + k) - 0.5) * 0.5; h += clamp(near0(wh - h) * 0.08, -4 * DT, 4 * DT); m.X[f] = x; m.Y[f] = y; m.H[f] = h;
  }
  keep(m, n); return m;
}

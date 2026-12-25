// A play worked out: twenty-two men, each with his part, moved in steps of a thirtieth of a second from the snap to the
// whistle, so that it can be shown at any moment and again. Yards: x to the offence's right, y downfield from the line of
// scrimmage. What a source tells of a play (who, from where to where) is given to it; how the others ran is made up here.
const DT = 1 / 30, hyp = Math.hypot, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// formations: [part, x, y] (y behind the line below nothing)
const LINE = [['LT', -3.2, -1.1], ['LG', -1.6, -1], ['C', 0, -0.75], ['RG', 1.6, -1], ['RT', 3.2, -1.1]];
export const FORMS = {
  // the single wing and the box of the teens and twenties: the ball straight back to a halfback, no man far out
  wing: [...LINE, ['LE', -4.8, -1], ['RE', 4.8, -1], ['QB', 1.4, -2.6], ['TB', -0.4, -5], ['FB', 1.4, -4.6], ['WB', 6, -2.2]],
  t: [...LINE, ['LE', -4.8, -1], ['RE', 5.2, -1], ['QB', 0, -1.7], ['FB', 0, -5], ['LH', -2.6, -4.7], ['RH', 2.6, -4.7]],
  i: [...LINE, ['TE', 4.8, -1.1], ['X', -17, -1], ['Z', 16, -1.8], ['QB', 0, -1.7], ['FB', 0, -5], ['TB', 0, -7.4]],
  // the spread option of 2008-18: two wings close in, two ends wide
  bone: [...LINE, ['X', -18, -1], ['Z', 18, -1], ['QB', 0, -1.7], ['FB', 0, -4.6], ['LW', -4.6, -2.2], ['RW', 4.6, -2.2]],
  gun: [...LINE, ['TE', 4.8, -1.4], ['X', -19, -1], ['Z', 19, -1.6], ['S', -10, -1.6], ['QB', 0, -5.2], ['TB', 1.6, -5.4]],
  // a kickoff: ten in a row and the kicker
  off: [...[-22, -17.5, -13, -8.5, -4, 4, 8.5, 13, 17.5, 22].map((x, i) => ['G' + i, x, -1.2]), ['K', -1, -8]],
  kick: [...LINE, ['LE', -4.6, -1.2], ['RE', 4.6, -1.2], ['LW', -5.8, -2], ['RW', 5.8, -2], ['H', 0, -7.2], ['K', 1.9, -9.6]],
};
const FRONT = {
  old: [['DL', -4.6, 1.1], ['DL', -2.7, 1.1], ['DL', -0.9, 1.1], ['DL', 0.9, 1.1], ['DL', 2.7, 1.1], ['DL', 4.6, 1.1], ['DL', 6.2, 1.3], ['LB', -2, 4], ['LB', 2.4, 4], ['DB', -7, 8], ['DB', 7, 9]],
  mid: [['DL', -4.4, 1.1], ['DL', -1.8, 1.1], ['DL', 0, 1.1], ['DL', 1.8, 1.1], ['DL', 4.6, 1.1], ['LB', -3.6, 4], ['LB', 0, 4.2], ['LB', 3.8, 4], ['DB', -9, 7], ['DB', 9, 7], ['DB', 0.5, 12]],
  new: [['DL', -4.3, 1.1], ['DL', -1.3, 1.1], ['DL', 1.3, 1.1], ['DL', 4.5, 1.1], ['LB', -4, 4.4], ['LB', 0, 4.6], ['LB', 4.6, 4.4], ['CB', 0, 7], ['CB', 0, 7], ['DB', -5, 11.5], ['DB', 6, 12.5]],
  ret: [...[-16, -8, 0, 8, 16].map((x, i) => ['DL', x, 11 + (i % 2)]), ['LB', -10, 28], ['LB', 0, 31], ['LB', 10, 28], ['DB', -7, 46], ['DB', 8, 48], ['DB', 0, 66]],
  kick: [['DL', -4.4, 1], ['DL', -2.6, 1], ['DL', -1, 1], ['DL', 1, 1], ['DL', 2.6, 1], ['DL', 4.4, 1], ['DL', -6, 1.1], ['DL', 6, 1.1], ['LB', -1.8, 2.6], ['LB', 2, 2.6], ['DB', 0, 14]],
};
const DOWN = new Set(['LT', 'LG', 'RG', 'RT', 'TE', 'LE', 'RE', 'DL']);
const FAST = { LT: 7.6, LG: 7.5, C: 7.4, RG: 7.5, RT: 7.6, TE: 8.8, DL: 8, LB: 9.1, K: 8, H: 8, QB: 9 };
export const NUMBERS = { LT: 74, LG: 66, C: 55, RG: 68, RT: 77, TE: 88, LE: 84, RE: 86, X: 5, Z: 8, S: 2, QB: 9, FB: 34, TB: 27, LH: 24, RH: 22, WB: 42, LW: 14, RW: 1, H: 13, K: 96, DL: [94, 97, 91, 52, 90, 99, 71, 79], LB: [45, 51, 40, 35], CB: [21, 6], DB: [3, 28, 25, 20] };

// a play: { form, front, kind, flight... }; see PLAYS in data/plays.js. Returns frames for each man and the ball
export function work(play) {
  const men = [], F = FORMS[play.form], D = FRONT[play.front || (play.form === 'off' ? 'ret' : play.form === 'kick' ? 'kick' : play.form === 'wing' || play.form === 't' ? 'old' : 'new')];
  const wide = F.filter(([k]) => k === 'X' || k === 'Z'); let cb = 0; const seen = {};
  F.forEach(([part, x, y], i) => men.push({ part, side: 0, x, y, i }));
  D.forEach(([part, x, y], i) => { if (part === 'CB' && wide.length) { x = wide[cb++ % wide.length][1] * 0.97; } men.push({ part, side: 1, x, y, i: 11 + i }); });
  for (const m of men) {
    const k = m.side + m.part, n = seen[k] = (seen[k] ?? -1) + 1, q = NUMBERS[m.part], given = play.men?.[m.side ? 'd' : 'o']?.[m.part + (n || '')];
    m.num = given?.num ?? (Array.isArray(q) ? q[n % q.length] : q ?? 30 + m.i * 5); m.id = m.part + (n || ''); if (given?.at) [m.x, m.y] = given.at;
    m.big = /^(LT|LG|C|RG|RT|DL)$/.test(m.part) ? 1 : m.part === 'TE' || m.part === 'LB' || m.part === 'FB' ? 0.4 : 0;
    m.fast = (FAST[m.part] ?? 9.6) + rnd(m.i) * 0.5; m.vx = m.vy = 0; m.h = m.side ? Math.PI : 0; m.st = m.part === 'C' ? 'snap' : DOWN.has(m.part) ? 'three' : m.part === 'QB' ? (y0(F, 'QB') < -4 ? 'gun' : 'under') : m.part === 'H' ? 'hold' : m.part === 'K' ? 'stand' : m.side || /TB|LH|RH|FB|LW|RW|WB/.test(m.part) ? 'ready' : 'two';
    m.t0 = 0; m.f = []; m.off = (play.lag ?? 0.12) + rnd(m.i + 40) * 0.16;
  }
  function y0(f, p) { return f.find(([k]) => k === p)?.[2] ?? 0; }
  const by = (id) => (id[0] === 'd' && id[1] === ':' ? men.find((m) => m.side && m.id === id.slice(2)) : men.find((m) => !m.side && m.id === id));
  // whom each blocks
  const free = men.filter((m) => m.side && m.part !== 'CB'), blockers = men.filter((m) => !m.side && !['QB', 'X', 'Z', 'S', 'K', 'H'].includes(m.part) && !play.routes?.[m.id] && by(play.carrier ?? 'QB') !== m);
  for (const b of blockers) { let best = null, bd = 1e9; for (const d of free) if (!d.by) { const q = hyp(d.x - b.x, (d.y - b.y) * 0.8) + (d.part === 'DB' ? 6 : 0); if (q < bd) { bd = q; best = d; } } if (best) { best.by = b; b.on = best; } }
  // the ball: who has it when; and through the air between
  const ball = [], hold = play.ball.map((b) => ({ ...b }));       // [{ t, to: id }, { t, air: [x, y, h] , over: seconds }]
  const T = play.time, n = Math.round(T / DT), set = (m, st, t) => { if (m.st !== st) { m.was = m.st; m.st = st; m.t0 = t; } };
  const path = {}; for (const [id, p] of Object.entries(play.routes || {})) path[id] = { p, k: 0, m: by(id) };
  const owner = (t) => { let o = null; for (const b of hold) if ((b.to || b.loose) && b.t <= t) o = b; return o?.to ? o : null; };
  const whistle = play.whistle ?? T - 3, tk = play.tackle && { n: 2, ...play.tackle, by: [...(play.tackle.by || [])] };
  for (let s = 0; s <= n; s++) {
    const t = s * DT, O = owner(t), fly = hold.find((b) => b.air && !b.end && t >= b.t && t < b.t + b.over), live = t < whistle;
    // (in the air it is where it will come down that they run to; on the ground, where it lies)
    const lie = !O && hold.findLast((b) => b.air && b.t <= t), C = fly || lie ? { x: (fly || lie).air[0], y: (fly || lie).air[1], vx: 0, vy: 0, h: 0, side: O ? by(O.to).side : 0, spot: true } : O && by(O.to);
    // who will bring him down: the nearest, a second before
    if (tk && !tk.by.length && t >= tk.t - 1.1 && C && !C.spot) tk.by = men.filter((m) => m.side !== C.side && m.miss === undefined).sort((a, b) => hyp(a.x - C.x, a.y - C.y) - hyp(b.x - C.x, b.y - C.y)).slice(0, tk.n).map((m) => m.id);
    for (const m of men) {
      let gx = m.x, gy = m.y, sp = 0, face = null; const R = path[m.side ? 'd:' + m.id : m.id];
      const act = (play.acts || []).findLast?.((a) => (a.who === (m.side ? 'd:' + m.id : m.id)) && t >= a.t && t < a.t + (a.for ?? 99));
      if (play.form === 'off' && t < 0 ? 0 : t > m.off || R?.p[0]?.t !== undefined) {
        if (R && live) {
          // his own way: points with, if given, the time he is there
          while (R.k < R.p.length && (R.p[R.k].t !== undefined ? t > R.p[R.k].t : hyp(R.p[R.k].x - m.x, R.p[R.k].y - m.y) < 0.8)) R.k++;
          const q = R.p[Math.min(R.k, R.p.length - 1)], d = hyp(q.x - m.x, q.y - m.y); gx = q.x; gy = q.y;
          sp = q.t !== undefined ? (q.t - t > 0.02 ? Math.min(d / Math.max(q.t - t, 0.05), 11.4) : 0) : d > 0.4 ? (q.v ?? m.fast) : 0; m.sure = q.t !== undefined;
          if (q.face !== undefined) face = q.face;
        } else if (!live) { sp = m.after ?? 0; if (sp) { gx = m.x + m.vx * 5; gy = m.y + m.vy * 5; m.after = Math.max(0, sp - 0.12); } }
        else if (m.side === 0 && m !== C) {
          const d = m.on;
          if (play.loose !== undefined && t > play.loose && C?.side === 1) { const lead = 0.4; gx = C.x + C.vx * lead; gy = C.y + C.vy * lead; sp = m.fast * 0.93; const q = hyp(gx - m.x, gy - m.y); if (q < (play.near ?? 2.2) + rnd(m.i) * 3) sp = Math.min(sp, hyp(C.vx, C.vy) * 0.98); }
          else if (d) {
            // between his man and the ball, and into him
            const c = C || men[0], ux = c.x - d.x, uy = c.y - d.y, l = hyp(ux, uy) || 1; gx = d.x + ux / l * 0.95; gy = d.y + uy / l * 0.95; sp = hyp(gx - m.x, gy - m.y) > 0.25 ? m.fast * (m.hit ? 0.5 : 0.8) : 0; face = Math.atan2(d.x - m.x, d.y - m.y);
            if (hyp(d.x - m.x, d.y - m.y) < 1.25) { m.hit = d.hit = true; d.held = t; set(m, 'block', t); } else if (m.st === 'block') set(m, 'run', t);
          } else if (C) { gx = C.x + (m.x > C.x ? 3 : -3); gy = C.y + 4; sp = Math.min(m.fast * 0.8, hyp(C.vx, C.vy) + 1); }
        } else if (m.side === 1 && m !== C) {
          const run1 = play.kind === 'run' || play.kind === 'keep', seesIt = t > (play.read ?? (run1 ? 0.9 : 2.4)) + rnd(m.i + 9) * 0.35;
          const cover = !seesIt && (m.part === 'CB' || m.part === 'DB' && play.kind === 'pass') && men.filter((o) => !o.side && path[o.id]).sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y))[0];
          if (C?.side === 1) { const L = C, near = men.filter((o) => !o.side).sort((a, b) => hyp(a.x - L.x - L.vx * 0.5, a.y - L.y - L.vy * 0.5) + hyp(a.x - m.x, a.y - m.y) - hyp(b.x - L.x - L.vx * 0.5, b.y - L.y - L.vy * 0.5) - hyp(b.x - m.x, b.y - m.y))[0]; gx = near.x + (L.x - near.x) * 0.25; gy = near.y + (L.y - near.y) * 0.25; sp = m.fast * 0.9; if (hyp(near.x - m.x, near.y - m.y) < 1.3) { set(m, 'block', t); near.slow = t + 0.5; } else if (m.st === 'block') set(m, 'run', t); }
          else if (cover) { gx = cover.x + (cover.x > 0 ? -0.8 : 0.8); gy = Math.max(cover.y + (m.part === 'DB' ? 5 : 2.2), m.y - 0.5); sp = clamp(hyp(gx - m.x, gy - m.y) * 2.2, 0, m.fast); face = m.vy > 5.5 ? null : Math.PI; }
          else if (C || t < 0.2) {
            const c = C || men[0], lead = clamp(hyp(c.x - m.x, c.y - m.y) / 14, 0, 0.9); gx = c.x + c.vx * lead; gy = c.y + c.vy * lead; sp = m.fast * (seesIt || m.part === 'DL' ? 1 : 0.35);
            const d = hyp(c.x - m.x, c.y - m.y), last = tk?.by || [], mine = last.includes(m.id);
            // (the end of the play is known: nobody else brings him down before it)
            if (d < (play.near ?? 2) + (mine ? -0.6 : 0.7 + rnd(m.i) * 1.6) && t < (tk?.t ?? 1e9) - (mine ? 0.45 : -9)) { sp = Math.min(sp, hyp(c.vx, c.vy) * 0.86); if (!mine && seesIt && !m.miss && d < 2.5 && m.part !== 'DL' && rnd(m.i + 3) < 0.5) { m.miss = t; } }
          }
          if (m.held !== undefined && t - m.held < 0.12) { sp *= 0.16; if (m.st !== 'dive' && m.st !== 'prone') set(m, 'block', t); face ??= m.by ? Math.atan2(m.by.x - m.x, m.by.y - m.y) : null; } else if (m.st === 'block' && C?.side !== 1) set(m, 'run', t);
        }
        if (m.slow > t) sp *= 0.45;
        if (m.miss !== undefined) { sp = 0; set(m, t - m.miss < 0.45 ? 'dive' : 'prone', t); if (t - m.miss > 1.9) { m.miss = undefined; m.st = 'run'; m.off = 0; m.slow = t + 1; } }
      }
      if (tk && C && !C.spot && t >= tk.t - 1 && t < tk.t - 0.28 && m.side !== C.side && tk.by.includes(m.id)) { const l = tk.t - t; gx = C.x + C.vx * l * 0.9; gy = C.y + C.vy * l * 0.9; sp = Math.min(11, hyp(gx - m.x, gy - m.y) / Math.max(l, 0.1)); m.held = undefined; if (m.st === 'block') set(m, 'run', t); }
      if (tk && t >= tk.t - 0.28) {
        const inIt = m.side !== (C?.side ?? 0) && tk.by.includes(m.id);
        if (inIt) { const c = C; if (c) { gx = c.x - Math.sin(c.h) * 0.4 + (tk.by.indexOf(m.id) ? 0.7 : 0); gy = c.y - Math.cos(c.h) * 0.4; } if (t < tk.t + 0.1) { sp = 11; m.miss = undefined; set(m, 'dive', t); } else { sp = 0; set(m, 'prone', t); } }
        if (m === C && t >= tk.t) { sp = Math.max(0, 5 - (t - tk.t) * 14); gx = m.x + Math.sin(m.h); gy = m.y + Math.cos(m.h); set(m, t < tk.t + 0.22 ? 'dive' : 'prone', t); }
      }
      if (act) { m.acted = true; if (act.pose) set(m, act.pose, act.t); if (act.still) sp = 0; if (act.face !== undefined) face = act.face; }
      // he cannot start, stop or turn at once
      const dx = gx - m.x, dy = gy - m.y, d = hyp(dx, dy) || 1, wx = dx / d * sp, wy = dy / d * sp, ax = wx - m.vx, ay = wy - m.vy, a = hyp(ax, ay), most = (m.sure ? 26 : a && sp < 1 ? 18 : 11) * DT;
      if (a > most) { m.vx += ax / a * most; m.vy += ay / a * most; } else { m.vx = wx; m.vy = wy; }
      m.sure = false;
    }
    // no two in one place
    for (let i = 0; i < 22; i++) for (let j = i + 1; j < 22; j++) { const a = men[i], b = men[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), low = a.st === 'prone' || b.st === 'prone' || a.st === 'dive' || b.st === 'dive', r = low ? 0.35 : 0.85; if (d < r && d > 0.001 && s > 5) { const k = (r - d) / d * 0.3, fa = a === C ? 0.2 : 1, fb = b === C ? 0.2 : 1; a.x -= dx * k * fa; a.y -= dy * k * fa; b.x += dx * k * fb; b.y += dy * k * fb; } }
    for (const m of men) {
      m.x += m.vx * DT; m.y += m.vy * DT; const v = hyp(m.vx, m.vy);
      const posed = (play.acts || []).some((a) => a.pose && a.who === (m.side ? 'd:' + m.id : m.id) && t >= a.t && t < a.t + (a.for ?? 99));
      if (!posed && v > 0.9 && !['run', 'block', 'dive', 'prone', 'supine', 'cheer'].includes(m.st)) set(m, 'run', t);
      if (!posed && m.acted && v < 0.35 && ['cock', 'release', 'through', 'reach', 'basket', 'plant', 'kick', 'under', 'gun'].includes(m.st)) set(m, 'stand', t);
      if (play.score && t > whistle + 0.5 + rnd(m.i) && m.side === (C?.side ?? 0) && !C?.spot && m.st !== 'prone' && (m !== C || rnd(m.i) < 0.4) && v < 4) set(m, 'cheer', t);
      if (v < 0.35 && m.st === 'run' && t > 1) set(m, t > whistle + 0.8 ? 'hips' : 'ready', t);
      let want = m.face; const act = (play.acts || []).findLast((a) => a.who === (m.side ? 'd:' + m.id : m.id) && a.face !== undefined && t >= a.t && t < a.t + (a.for ?? 99));
      want = act ? act.face : m.st === 'block' ? (() => { const o = m.side ? m.by : m.on; return o ? Math.atan2(o.x - m.x, o.y - m.y) : m.h; })() : v > 0.9 ? Math.atan2(m.vx, m.vy) : m.h;
      if (v > 0.9 && m.part === 'QB' && play.kind === 'pass' && C === m) want = play.look ?? 0;                                  // (dropping back, he looks downfield)
      if (v > 0.9 && m.side && m.part !== 'DL' && m.vy > 0 && v < 5.5 && C?.side !== 1) want = Math.PI;                                // (and those who cover, at the ball)
      let dh = want - m.h; dh -= Math.round(dh / (2 * Math.PI)) * 2 * Math.PI; m.h += clamp(dh, -9 * DT, 9 * DT);
      m.dist = (m.dist || 0) + v * 3 * DT / (3.2 + 1.26 * Math.max(v, 0.34)) * (Math.cos(Math.atan2(m.vx, m.vy) - m.h) < -0.2 && v > 0.4 ? -1 : 1);
      m.f.push(m.x, m.y, m.h, v, m.dist, STATES.indexOf(m.st), t - m.t0, STATES.indexOf(m.was ?? m.st));
    }
    const air = hold.find((b) => b.air && t >= b.t && t < b.t + b.over);
    if (air) { const k = (t - air.t) / air.over, a = air.from ??= C0(air), z = air.air; ball.push(1, a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, a[2] + (z[2] - a[2]) * k + 4 * (air.up ?? 1) * k * (1 - k), Math.atan2(z[0] - a[0], z[1] - a[1]), air.end ? 1 : 0); }
    else ball.push(O ? 0 : 2, O ? men.indexOf(by(O.to)) : 0, ...(O ? [0, 0] : (hold.findLast((b) => b.air && b.t + b.over <= t)?.air.slice(0, 2) ?? [0, 0])), 0, 0);
  }
  function C0(air) { const m = by(hold.filter((b) => b.to && b.t <= air.t).at(-1)?.to ?? 'C'); return [m.x + (air.off?.[0] ?? 0), m.y + (air.off?.[1] ?? 0), air.h0 ?? 2.1]; }
  return { men, ball, n, T };
}
export const STATES = ['stand', 'three', 'two', 'ready', 'under', 'gun', 'snap', 'run', 'block', 'dive', 'prone', 'cock', 'release', 'through', 'reach', 'basket', 'cheer', 'plant', 'kick', 'hold', 'hips', 'supine', 'knee', 'signal', 'handsOnKnees', 'four'];
export const STEP = 8, RATE = 30;

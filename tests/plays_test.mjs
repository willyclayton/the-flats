// The plays of game day, checked without a browser: node tests/plays_test.mjs [year ...] [-v]
// Feet that are down stay where they are; nobody runs, starts or turns faster than a man can; no two in one place; the ball
// never jumps and is in the hands of whoever has it; a play that was played ends at the yard line the sources give.
import { register } from 'node:module';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), raw = zlib.gunzipSync(fs.readFileSync(ROOT + '/gatech/data/people/people.bin'));
globalThis.__people = { head: JSON.parse(raw.subarray(8, 8 + raw.readUInt32LE(4))) };
const stub = 'data:text/javascript,' + encodeURIComponent('export const peopleData = () => globalThis.__people; export const FT = 0.3048;');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { if (s === 'three') return { url: ${JSON.stringify(pathToFileURL(ROOT + '/vendor/three/three.module.js').href)}, shortCircuit: true, format: 'module' }; if (/humans\\.js/.test(s)) return { url: ${JSON.stringify(stub)}, shortCircuit: true, format: 'module' }; return n(s, c); }
export async function load(u, c, n) { if (/gatech\\/js\\/|vendor\\/three/.test(u)) return n(u, { ...c, format: 'module' }); return n(u, c); }`));
const M = await import('../gatech/js/motion.js'), L = await import('../gatech/js/plays.js'), { playsOf } = await import('../gatech/js/data/plays.js'), { Vector3 } = await import('three');
const args = process.argv.slice(2), V0 = args.includes('-v'), years = args.filter((a) => /^\d+$/.test(a)).map(Number), YEARS = years.length ? years : [1905, 1916, 1917, 1925, 1928, 1952, 1955, 1962, 1970, 1976, 1990, 1999, 2008, 2009, 2012, 2015, 2023, 2024, 2025];
// where a carrier is down or goes out or over, from the line of scrimmage (evidence: scratch notes of the sources in data/plays.js)
const ENDS = { 1905: [[-85, 'over']], 1916: [[-14, 'over']], 1917: [[68, 'over']], 1928: [[-21, 'down'], [3, 'over']], 1952: [[9, 'over']], 1962: [[-13, 'down'], [9, 'over']], 1976: [[46, 'down'], [8, 'over']], 1990: [[-22, 'out'], [5, 'over']], 1999: [[0, 'down']], 2009: [[-62, 'over'], [34, 'over']], 2015: [[-61, 'over']], 2023: [[70, 'over']] };
const YD = 1, hyp = Math.hypot; let bad = 0; const fail = (s) => { bad++; console.log('  FAIL ' + s); }, all = { slip: 0, slips: 0, n: 0, v: 0, a: 0, j: 0, jump: 0, hand: 0 };
let cpu = 0, frames = 0, bake = 0;
for (const year of YEARS) {
  const plays = playsOf(year), set = L.setOf(year, plays);
  plays.forEach((pl, pi) => {
    let t0 = performance.now(); const W = L.work(plays, pi, set); bake = Math.max(bake, performance.now() - t0);
    const V = W.men.map(() => new Float32Array(M.N)), A = W.men.map(() => ({})), ball = { pos: new Vector3(), ax: new Vector3() }, J = new Float32Array(M.W * 4), hands = [new Vector3(), new Vector3()], was = W.men.map(() => [null, null]), slip = [], jumps = [], over = new Map(), wv = W.men.map(() => null); let bw = null, hand = 0, handN = 0, handAt = 0, pop = 0, popAt = '';
    const tag = `${year} play ${pi}`, up = (i) => V[i][M.P.wl] < 0.02 && V[i][M.P.wr] < 0.02, whoN = (m) => (m.side === 1 ? 'd:' : '') + m.id; let lastV = null; const STEP = 0.5; const slipBy = new Map();
    for (let f = 0; f <= W.n; f += STEP) {
      const t1 = performance.now(), t = L.scene(W, f, f / 30, V, A, ball); cpu += performance.now() - t1; frames++;
      W.men.forEach((m, i) => {
        const t2 = performance.now(); M.solve(V[i], J, 0, hands); cpu += performance.now() - t2;
        // the ball of each foot as the leg really put it
        for (const s of [0, 1]) {
          const F = m.S.F[s]; let k = 0; while ((k + 1) * 8 < F.length && F[(k + 1) * 8] <= f) k++; const down = f < F[k * 8 + 1] && up(i) && f > F[k * 8] + 0.5;
          const o = (s ? 18 : 17) * 12, x = s ? -0.6352 : 0.6352, y = -2.7392, z = 0.0533 + M.BALL, p = new Vector3(J[o] * x + J[o + 1] * y + J[o + 2] * z + J[o + 3], J[o + 4] * x + J[o + 5] * y + J[o + 6] * z + J[o + 7], J[o + 8] * x + J[o + 9] * y + J[o + 10] * z + J[o + 11]), q = L.outOf(m, A[i], p, new Vector3()), q0 = was[i][s];
          if (down && q0 && q0[1] === k) { const d = hyp(q.x - q0[0].x, q.z - q0[0].z) * 0.9144 / (STEP / 30); all.slip += d; all.slips += d > 0.25 ? 1 : 0; all.n++; slip.push(d); if (d > 0.4) slipBy.set(whoN(m), (slipBy.get(whoN(m)) || []).concat([[+t.toFixed(2), +d.toFixed(2)]])); }
          was[i][s] = down ? [q, k] : null;
        }
        if (up(i)) { all.up = (all.up || 0) + 1; const h = V[i][M.P.hy]; if (h < 2.0) all.deep = (all.deep || 0) + 1; if (h < 1.6) { all.sunk = (all.sunk || 0) + 1; if (args.includes('-d') && all.sunk % 12 === 1) console.log('  sunk', tag, whoN(m), t.toFixed(2), h.toFixed(2), L.STATES[m.seg.findLast((g) => g[0] <= f)[1]]); } }
        const v = [L.lerp(m.VX, f, W.n), L.lerp(m.VY, f, W.n)], sp = hyp(...v) * 0.9144, a = hyp(L.lerp(m.AX, f, W.n), L.lerp(m.AY, f, W.n)) * 0.9144; if (sp > all.v) { all.v = sp; all.vAt = tag + ' ' + whoN(m) + ' ' + t.toFixed(1); } if (a > all.a) { all.a = a; all.aAt = tag + ' ' + whoN(m) + ' ' + t.toFixed(1); }
        if (sp > 10.2) fail(`${tag} ${whoN(m)} runs ${sp.toFixed(1)} m/s at ${t.toFixed(1)}`); if (a > 11.5 && f % 5 === 0) jumps.push(`${whoN(m)} ${a.toFixed(1)}@${t.toFixed(1)}${L.STATES[m.seg.findLast((g) => g[0] <= f)[1]]}`);
        // a pose that snaps: the chest or a hand moved a long way against the body in a sixtieth
        const c = [V[i][0], V[i][1], V[i][2], V[i][6], V[i][7], V[i][8], hands[0].x, hands[0].y, hands[0].z, hands[1].x, hands[1].y, hands[1].z], w = wv[i]; if (w) { const h = Math.max(hyp(c[6] - w[6], c[7] - w[7], c[8] - w[8]), hyp(c[9] - w[9], c[10] - w[10], c[11] - w[11])) / 3.28 * 60; if (h > pop) { pop = h; popAt = whoN(m) + '@' + t.toFixed(2) + ' ' + L.STATES[m.seg.findLast((g) => g[0] <= f)?.[1] ?? 0]; } } wv[i] = c;
        if (ball.who === m && ball.k >= 1 && ball.hold !== 'spot') { const H = hands.map((h) => L.outOf(m, A[i], h, new Vector3())), d = Math.min(...H.map((h) => hyp((h.x - ball.pos.x) * 3, h.y - ball.pos.y, (h.z - ball.pos.z) * 3))); handN++; if (d > hand) { hand = d; handAt = whoN(m) + ' ' + ball.hold + '@' + t.toFixed(2); } }
      });
      for (let i = 0; i < W.men.length; i++) for (let j = i + 1; j < W.men.length; j++) if (up(i) && up(j)) { const d = hyp(A[i].x - A[j].x, A[i].y - A[j].y); if (d < (t > W.whistle && W.men[i].side === W.men[j].side ? 0.33 : 0.45)) { const k = whoN(W.men[i]) + '+' + whoN(W.men[j]); const o = over.get(k) || [0, 9, t]; o[0]++; o[1] = Math.min(o[1], d); over.set(k, o); } }
      // how near two men's chests and two men's helmets come, on their feet (a tackler and his man are left out)
      if (f % 2 === 0) { const on = W.men.map((m, i) => (up(i) ? [L.outOf(m, A[i], M.chestAt(V[i], new Vector3(0, 0.9, 0.05), new Vector3()), new Vector3()), L.outOf(m, A[i], M.chestAt(V[i], new Vector3(0, 2.55, 0.12), new Vector3()), new Vector3())] : null));
        const tied = (a, b) => W.pile && t > W.pile.t - 0.4 && ((a === W.pile.c && W.pile.top.includes(b)) || (b === W.pile.c && W.pile.top.includes(a)));
        for (let i = 0; i < on.length; i++) if (on[i]) for (let j = i + 1; j < on.length; j++) if (on[j] && hyp(A[i].x - A[j].x, A[i].y - A[j].y) < 1.3 && !tied(W.men[i], W.men[j])) { const q = (k) => hyp((on[i][k].x - on[j][k].x) * 3, on[i][k].y - on[j][k].y, (on[i][k].z - on[j][k].z) * 3); all.near = (all.near || 0) + 1; if (q(0) < 0.95) { all.chest = (all.chest || 0) + 1; const s = L.STATES[W.men[i].seg.findLast((g) => g[0] <= f)[1]] + '+' + L.STATES[W.men[j].seg.findLast((g) => g[0] <= f)[1]] + (t > W.whistle ? ' after' : ''); (all.why ??= {})[s] = (all.why[s] || 0) + 1; } if (q(1) < 0.86) { all.helm = (all.helm || 0) + 1; const s = 'helm ' + L.STATES[W.men[i].seg.findLast((g) => g[0] <= f)[1]] + '+' + L.STATES[W.men[j].seg.findLast((g) => g[0] <= f)[1]] + (t > W.whistle ? ' after' : ''); (all.why ??= {})[s] = (all.why[s] || 0) + 1; } } }
      const b = [ball.pos.x * 3, ball.pos.y, ball.pos.z * 3]; if (bw) { const d = hyp(b[0] - bw[0], b[1] - bw[1], b[2] - bw[2]) / 3.28 * 60; if (d > all.jump) { all.jump = d; all.jumpAt = `${tag} ${t.toFixed(2)} ${ball.who ? whoN(ball.who) + ' ' + ball.hold : ball.air ? 'air ' + ball.air.how : 'lies'}`; } if (d > 38) fail(`${tag} the ball jumps, ${d.toFixed(0)} m/s at ${t.toFixed(2)} (${ball.who ? whoN(ball.who) + ' ' + ball.hold : ball.air?.how ?? 'lies'})`); } bw = b;
    }
    const S = slip.sort((a, b) => a - b), av = S.reduce((a, b) => a + b, 0) / S.length, e = ENDS[year]?.[pi], c = W.hold.findLast((b) => b.to), C = c && W.by(c.to); let end = '';
    if (e) { let y = null; for (let f = 0; f <= W.n; f++) { const t = W.T0 + f / 30; if (t < c.t) continue; if (e[1] === 'over' ? (e[0] > 0 ? C.Y[f] >= e[0] : C.Y[f] <= e[0]) : e[1] === 'out' ? Math.abs(C.X[f] + (pl.x ?? 0)) > 26.6 : V && L.STATES[C.seg.findLast((g) => g[0] <= f)[1]] === 'prone' || L.STATES[C.seg.findLast((g) => g[0] <= f)[1]] === 'supine') { y = C.Y[f]; end = `${e[1]} at ${y.toFixed(1)} (${e[0]}) t ${t.toFixed(1)}`; break; } } if (y === null || Math.abs(y - e[0]) > 1.6) fail(`${tag} ends ${y === null ? 'nowhere' : 'at ' + y.toFixed(1)}, not ${e[0]}`); }
    const near = W.pile ? W.pile.top.map((m) => whoN(m) + ' ' + m.tie[3].toFixed(2)).join(', ') : '';
    console.log(`${tag}: ${W.T0.toFixed(1)}..${W.end.toFixed(1)} s, whistle ${W.whistle.toFixed(1)}; slip mean ${(av * 100).toFixed(1)} cm/s, 99% ${(S[Math.floor(S.length * 0.99)] * 100).toFixed(0)}, worst ${(S.at(-1) * 100).toFixed(0)}; hand off ball ${hand.toFixed(2)} ft ${handAt}; quickest hand ${pop.toFixed(0)} m/s ${popAt}; ${end} ${near && 'tackle: ' + near}`);
    const ov = [...over].filter(([k, o]) => o[0] > 4); if (ov.length) (ov.some(([, o]) => o[0] > 12) ? fail : console.log)(`${tag} on one spot: ` + ov.map(([k, o]) => `${k} ${o[1].toFixed(2)} yd ${o[0]} at ${o[2].toFixed(1)}`).join('; ')); if (jumps.length) console.log('  hard: ' + jumps.slice(0, 12).join(' '));
    if (W.pile && W.pile.top[0].tie[3] > 1.4) fail(`${tag} is brought down by nobody: ${W.pile.top[0].tie[3].toFixed(1)} yards off`); if (W.end > 58) fail(`${tag} takes ${W.end}`); if (V0) for (const [k, l] of slipBy) console.log('   slip', k, l.length, JSON.stringify(l.slice(0, 5))); if (S[Math.floor(S.length * 0.99)] > 0.25) fail(`${tag} feet slide`);
  });
}
console.log(`\nslip mean ${(all.slip / all.n * 100).toFixed(2)} cm/s over ${all.n} samples, ${(all.slips / all.n * 100).toFixed(2)}% above 25 cm/s; fastest ${all.v.toFixed(1)} m/s (${all.vAt}); hardest ${all.a.toFixed(1)} m/s2 (${all.aAt}); ball ${all.jump.toFixed(0)} m/s (${all.jumpAt})`);
console.log(`hips under 2 ft ${(100 * all.deep / all.up).toFixed(2)}%, under 1.6 ft ${(100 * (all.sunk || 0) / all.up).toFixed(3)}% of men on their feet`); console.log(`chests into each other ${(all.chest || 0)} and helmets ${(all.helm || 0)} times in ${all.near} looks at men side by side`); if (V0) console.log(Object.entries(all.why || {}).sort((a, b) => b[1] - a[1]).slice(0, 14)); console.log(`a frame of the field men costs ${(cpu / frames).toFixed(2)} ms; a round takes at most ${bake.toFixed(0)} ms to work out`);
console.log(bad ? bad + ' failed' : 'plays checked'); process.exitCode = bad ? 1 : 0;

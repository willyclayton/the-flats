// node tools/grant_lidar_check.mjs [year] [out.json]
// The model's stands of one year (default 2018) against the 2018 lidar survey (gatech/data/lidar.json
// `stadium`): the meshes of tools/grant_model.mjs are rasterised onto the survey's 1.5 m grid, smoothed
// as tools/gen_lidar.py smooths the survey (median 5 x 5, gaussian 1.3), and compared stand by stand.
// Heights are above the playing surface in both. Prints, for each stand: the median, 10th and 90th
// percentile of model minus survey (m), and cells where only one of the two has a stand.
// The survey grid is cut to OpenStreetMap's stadium outline: it stops at x 200 north of z -63, so the
// north upper deck's east end is NOT in it (evidence/grant-field/accuracy-audit.md, 3.1).
import { readFileSync, writeFileSync } from 'node:fs';
const repo = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), year = +(process.argv[2] || 2018);
const { parts } = await import(repo + '/tools/grant_model.mjs');
const osm = JSON.parse(readFileSync(repo + '/gatech/data/osm.json'));
const { obb } = await import(repo + '/gatech/js/buildings.js');
const F = obb(osm.areas.find(a => a.name?.includes('Grant Field')).p[0].map(q => q.map(x => x / osm.scale)));
const L = JSON.parse(readFileSync(repo + '/gatech/data/lidar.json')).stadium;
const { nx, nz, x0, z0, step } = L;
const lid = L.h.map(v => v === -9999 ? NaN : v / 10 - L.field);
// model top surface, sampled on a 0.5 m grid then max-pooled to the lidar cell (as the tool does: max of 2 m window)
const sub = 3, gx = nx * sub, gz = nz * sub, fine = new Float32Array(gx * gz).fill(-99);
const skip = /Bench planks|Floodlight|lamp|Eight floodlights/i;
let used = new Set();
for (const p of parts) {
  if (!(p.y <= year && year < p.g)) continue;
  if (/lights|poles|racks|gantries|masts|towers|goal|board|Ribbon|Bill Moore|glazing/i.test(p.name) || skip.test(p.part || '')) continue;
  used.add(p.name + (p.part ? ' / ' + p.part : ''));
  const P = p.xyz.map(([x, y, z]) => [(x + F.cx - x0) / step * sub, (-y + F.cz - z0) / step * sub, z - 0.3]);
  for (const [a, b, c] of p.faces) {
    const A = P[a], B = P[b], C = P[c];
    const minx = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), maxx = Math.min(gx - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
    const minz = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), maxz = Math.min(gz - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(den) < 1e-9) continue;
    for (let j = minz; j <= maxz; j++) for (let i = minx; i <= maxx; i++) {
      const w1 = ((B[1] - C[1]) * (i - C[0]) + (C[0] - B[0]) * (j - C[1])) / den;
      const w2 = ((C[1] - A[1]) * (i - C[0]) + (A[0] - C[0]) * (j - C[1])) / den;
      const w3 = 1 - w1 - w2;
      if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
      const h = w1 * A[2] + w2 * B[2] + w3 * C[2];
      if (h > fine[j * gx + i]) fine[j * gx + i] = h;
    }
  }
}
let H = new Float32Array(nx * nz);
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  let m = -99;
  for (let b = -sub; b < sub; b++) for (let a = -sub; a < sub; a++) { const q = (j * sub + b) * gx + i * sub + a; if (fine[q] > m) m = fine[q]; }
  H[j * nx + i] = Math.max(m, 0);
}
// the tool's smoothing: median 5x5, gaussian sigma 1.3
const at = (A, i, j) => A[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
const med = new Float32Array(nx * nz);
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const w = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) w.push(at(H, i + a, j + b)); w.sort((p, q) => p - q); med[j * nx + i] = w[12]; }
const k = []; for (let a = -5; a <= 5; a++) k.push(Math.exp(-a * a / (2 * 1.3 * 1.3))); const ks = k.reduce((s, v) => s + v, 0);
const t1 = new Float32Array(nx * nz), mod = new Float32Array(nx * nz);
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let a = -5; a <= 5; a++) s += k[a + 5] * at(med, i + a, j); t1[j * nx + i] = s / ks; }
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let a = -5; a <= 5; a++) s += k[a + 5] * at(t1, i, j + a); mod[j * nx + i] = s / ks; }
const X = i => x0 + i * step, Z = j => z0 + j * step;
// regions in frame metres: [name, x0, x1, z0, z1]
const R = [
  ['west lower (seats)', 112, 146, -40, 66], ['west upper deck', 86, 108, -55, 75],
  ['east lower (seats)', 208, 228, -40, 66], ['east upper deck', 230, 250, -50, 72],
  ['north lower', 150, 204, -72, -44], ['north upper deck', 110, 200, -112, -76],
  ['south seats', 150, 204, 72, 90],
];
const out = { year, used: [...used], regions: [] };
for (const [name, a, b, c, d] of R) {
  const diff = []; let lidOnly = 0, modOnly = 0, n = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = X(i), z = Z(j); if (x < a || x > b || z < c || z > d) continue;
    const l = lid[j * nx + i], m = mod[j * nx + i]; n++;
    if (Number.isNaN(l)) { if (m > 2) modOnly++; continue; }
    if (m < 0.6) { if (l > 2) lidOnly++; continue; }
    diff.push(m - l);
  }
  diff.sort((p, q) => p - q);
  const q = f => diff.length ? +diff[Math.floor(f * (diff.length - 1))].toFixed(1) : null;
  out.regions.push({ name, cells: n, compared: diff.length, median: q(0.5), p10: q(0.1), p90: q(0.9), rms: diff.length ? +Math.sqrt(diff.reduce((s, v) => s + v * v, 0) / diff.length).toFixed(1) : null, lidarOnly: lidOnly, modelOnly: modOnly });
}
// cross-sections
const row = z => { const j = Math.round((z - z0) / step); const o = []; for (let i = 0; i < nx; i++) o.push([X(i), +lid[j * nx + i].toFixed(1), +mod[j * nx + i].toFixed(1)]); return o; };
const col = x => { const i = Math.round((x - x0) / step); const o = []; for (let j = 0; j < nz; j++) o.push([Z(j), +lid[j * nx + i].toFixed(1), +mod[j * nx + i].toFixed(1)]); return o; };
out.sections = { 'z=10': row(10), 'z=-25': row(-25), 'z=45': row(45), 'x=177': col(177), 'x=150': col(150) };
// MAP=x0,x1,z0,z1: print model minus survey over that box, a cell a number (metres; '.' where either has nothing)
if (process.env.MAP) {
  const [a, b, c, d] = process.env.MAP.split(',').map(Number);
  let h = '       '; for (let i = 0; i < nx; i++) if (X(i) >= a && X(i) <= b) h += String(Math.round(X(i))).padStart(4).slice(-4);
  console.log(h);
  for (let j = 0; j < nz; j++) { if (Z(j) < c || Z(j) > d) continue; let r = Z(j).toFixed(1).padStart(6) + ' ';
    for (let i = 0; i < nx; i++) { if (X(i) < a || X(i) > b) continue; const l = lid[j * nx + i], m = mod[j * nx + i]; r += Number.isNaN(l) || (m < 0.6 && l < 2) ? '   .' : String(Math.round(m - l)).padStart(4); }
    console.log(r); }
}
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(out));
console.log(out.regions.map(r => JSON.stringify(r)).join('\n'));

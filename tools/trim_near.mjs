// Cuts the data to the stadium and the blocks round it (gatech/js/data/scope.js, AROUND) and the towers that rise over the
// stands; the second cut, 27 December 2026 (the first: trim_flats.mjs). Run on the files of c3060b4f:
//   for y in 1925 1947 1958 1967 1986 2003 2026: node tools/seen_from_seats.js $y <dir>
//   node tools/trim_near.mjs <dir>
// seen_from_seats.js finds what shows from 20 seats round the stands, the field and ten places on the streets, each year.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'gatech'), dir = process.argv[2];
const { buildCatalog } = await import(path.join(root, 'js/catalog.js'));
const { inAround, inBlock, AROUND, keepRecords } = await import(path.join(root, 'js/data/scope.js'));
const file = (f) => path.join(root, 'data', f), read = (f) => JSON.parse(fs.readFileSync(file(f)));
const write = (f, d) => { const a = fs.statSync(file(f)).size; fs.writeFileSync(file(f), JSON.stringify(d)); console.log(f.padEnd(18), (a / 1024).toFixed(0), '->', (fs.statSync(file(f)).size / 1024).toFixed(0), 'KB'); };
const osm = read('osm.json'), S = osm.scale;
if (osm.near) { console.log('already cut'); process.exit(0); }

// the towers: seen from two views from the seats or the field in some year, and either within 600 m or standing 4.6 degrees or more up
const G = new Map();
for (const f of fs.readdirSync(dir).filter((q) => /^\d{4}\.json$/.test(q))) for (const q of JSON.parse(fs.readFileSync(path.join(dir, f))).rec) {
  if (!q.sky) continue;
  const k = q.part || q.id, g = G.get(k) || { seat: 0, d: 1e9, a: 0 }, d = Math.hypot(q.x - 177, q.z - 20), s = (q.s.seat || 0) + (q.s.field || 0);
  g.seat = Math.max(g.seat, s); g.d = Math.min(g.d, d); if (s) g.a = Math.max(g.a, q.h / d); G.set(k, g);
}
const seen = new Set([...G].filter(([, g]) => g.seat >= 2 && (g.d < 600 || g.a > 0.08)).map(([k]) => k));
fs.writeFileSync(path.join(root, 'js/data/skyline.js'), `// The buildings beyond the block that rise over the stands, seen from a seat or the field in some year (tools/trim_near.mjs)\nexport const SKYLINE = new Set(${JSON.stringify([...seen].sort())});\n`);

const more = { survey: read('atlsurvey.json'), aerial: read('aerial.json'), lidar: read('lidar.json'), roofs: read('roofs.json'), wiki: read('wiki.json'), inventory: read('inventory.json'), factbook: read('factbook.json'), sanborn: read('sanborn.json'), pitched: read('pitched.json'), structures: read('structures.json'), airread: read('airread.json'), whole: true };
const topo = read('topo.json'), all = buildCatalog(osm, { heightAt: () => 0 }, topo, more), before = keepRecords(all, null), kept = keepRecords(all, seen), ids = new Set(kept.map((r) => r.id));
console.log('records', before.length, '->', kept.length, `(${kept.filter((r) => !r.partOf && r.sky).length} on the skyline)`);

// the years of what goes, for the walks that stay beside it (main.js nearYear)
const ghosts = read('ghosts.json');
for (const q of before) {
  if (ids.has(q.id) || q.partOf || (q.undated && (!q.seenBy || q.from === 'traced')) || !inAround(q.cx, q.cz, 80)) continue;
  const o = q.polys[0][0], xs = o.map((p) => p[0]), zs = o.map((p) => p[1]);
  ghosts.push([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), q.built].map((v) => Math.round(v * 10) / 10));
}
write('ghosts.json', ghosts);

const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const mid = (r) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
// a line's stretches within the map and 40 m past its edge
const A = { x0: AROUND.x0 - 40, x1: AROUND.x1 + 40, z0: AROUND.z0 - 40, z1: AROUND.z1 + 40 };
const clip = (p) => {
  const out = []; let cur = null;
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], [bx, bz] = p[i], dx = bx - ax, dz = bz - az; let t0 = 0, t1 = 1;
    for (const [q, w] of [[-dx, ax - A.x0 * S], [dx, A.x1 * S - ax], [-dz, az - A.z0 * S], [dz, A.z1 * S - az]]) { if (!q) { if (w < 0) t1 = -1; } else if (q < 0) t0 = Math.max(t0, w / q); else t1 = Math.min(t1, w / q); }
    if (t0 >= t1) { cur = null; continue; }
    const at = (t) => (t === 0 ? p[i - 1] : t === 1 ? p[i] : [Math.round(ax + dx * t), Math.round(az + dz * t)]);
    if (!cur || t0 > 0) out.push(cur = [at(t0)]);
    cur.push(at(t1)); if (t1 < 1) cur = null;
  }
  return out;
};
const boxHits = (r) => { const xs = r.map((q) => q[0] / S), zs = r.map((q) => q[1] / S); return Math.min(...xs) < 700 && Math.max(...xs) > -340 && Math.min(...zs) < 545 && Math.max(...zs) > -495; };
const b0 = osm.buildings.filter((b) => ids.has(b.id));
write('osm.json', { ...osm, near: true,
  buildings: osm.buildings.filter((b) => ids.has(b.id) || b.type === 'grandstand'),
  parts: osm.parts.filter((p) => ids.has(p.id) || b0.some((b) => b.polys.some((q) => inside(q[0], ...mid(p.polys[0][0]))))),
  roads: osm.roads.flatMap((r) => clip(r.p).map((p) => ({ ...r, p }))),
  areas: osm.areas.filter((a) => boxHits(a.p[0])),
  trees: osm.trees.filter(([x, z]) => inAround(x / S, z / S)), furn: osm.furn.filter(([x, z]) => inAround(x / S, z / S)) });

const pick = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ids.has(k)));
write('lidar.json', { ...more.lidar, b: pick(more.lidar.b) });
write('roofs.json', { ...more.roofs, c: pick(more.roofs.c) });
write('structures.json', { ...more.structures, b: pick(more.structures.b) });
write('aerial.json', { ...more.aerial, seen: pick(more.aerial.seen) });

// the trees, to 60 m past the edge
const canopy = read('canopy.json'), T = canopy.t, u = canopy.unit, t = [];
for (let i = 0; i < T.length; i += 4) if (inAround(T[i] * u, T[i + 1] * u, 60)) t.push(T[i], T[i + 1], T[i + 2], T[i + 3]);
write('canopy.json', { ...canopy, t });

// the ground beside the Connector, by the same box
const c = read('cut.json'), i1 = Math.min(c.nx, Math.ceil((A.x1 - c.x0) / c.step) + 1), j0 = Math.max(0, Math.floor((A.z0 - c.z0) / c.step));
const part = (b64) => { const a = Buffer.from(b64, 'base64'), rows = []; for (let j = j0; j < c.nz; j++) rows.push(a.subarray(j * c.nx, j * c.nx + i1)); return Buffer.concat(rows).toString('base64'); };
write('cut.json', { ...c, z0: c.z0 + j0 * c.step, nx: i1, nz: c.nz - j0, now: part(c.now), before: part(c.before), decks: c.decks.filter((d) => inAround(d.cx, d.cz, 40)) });

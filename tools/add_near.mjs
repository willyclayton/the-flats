// Puts back the buildings on the ground that is drawn round the stadium's block (gatech/js/data/scope.js, AROUND), which the two
// cuts (trim_flats.mjs, trim_near.mjs) had taken away: seen from the stands they left lawns where dormitories and houses stood.
// Reads the whole campus's data files, those of gatech-history c8cf21b, and adds what is missing here; 28 December 2026.
//   node tools/add_near.mjs <its gatech/data folder>
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'gatech'), from = process.argv[2];
const { buildCatalog } = await import(path.join(root, 'js/catalog.js'));
const { keepRecords } = await import(path.join(root, 'js/data/scope.js'));
const file = (f) => path.join(root, 'data', f), read = (f) => JSON.parse(fs.readFileSync(file(f))), full = (f) => JSON.parse(fs.readFileSync(path.join(from, f)));
const write = (f, d) => { const a = fs.statSync(file(f)).size; fs.writeFileSync(file(f), JSON.stringify(d)); console.log(f.padEnd(18), (a / 1024).toFixed(0), '->', (fs.statSync(file(f)).size / 1024).toFixed(0), 'KB'); };

const F = Object.fromEntries(['osm', 'topo', 'atlsurvey', 'aerial', 'lidar', 'roofs', 'wiki', 'inventory', 'factbook', 'sanborn', 'pitched', 'structures', 'airread'].map((f) => [f, full(f + '.json')]));
const all = buildCatalog(structuredClone(F.osm), { heightAt: () => 0 }, F.topo, { ...F, survey: F.atlsurvey, whole: true });
const near = keepRecords(all).filter((r) => r.near), ids = new Set(near.map((r) => r.id));
console.log(near.filter((r) => !r.partOf).length, 'buildings round the block');

const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const mid = (r) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
const pick = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ids.has(k)));
const more = (now, was, key = (o) => o.id) => { const have = new Set(now.map(key)); return [...now, ...was.filter((o) => !have.has(key(o)))]; };

const osm = read('osm.json'), b = F.osm.buildings.filter((o) => ids.has(o.id));
write('osm.json', { ...osm, buildings: more(osm.buildings, b), parts: more(osm.parts, F.osm.parts.filter((p) => ids.has(p.id) || b.some((o) => o.polys.some((q) => inside(q[0], ...mid(p.polys[0][0])))))) });
{ const d = read('lidar.json'); write('lidar.json', { ...d, b: { ...pick(F.lidar.b), ...d.b } }); }
{ const d = read('roofs.json'); write('roofs.json', { ...d, c: { ...pick(F.roofs.c), ...d.c } }); }
{ const d = read('pitched.json'); write('pitched.json', { ...d, b: { ...pick(F.pitched.b), ...d.b } }); }
{ const d = read('structures.json'); write('structures.json', { ...d, b: { ...pick(F.structures.b), ...d.b }, storeys: { ...pick(F.structures.storeys), ...d.storeys }, replaced: [...new Set([...d.replaced, ...F.structures.replaced.filter((i) => ids.has(i))])], p: [...new Set([...d.p, ...F.structures.p.filter((i) => ids.has(i))])] }); }
{ const d = read('aerial.json'); write('aerial.json', { ...d, seen: { ...pick(F.aerial.seen), ...d.seen }, extra: more(d.extra, F.aerial.extra.filter((e) => ids.has(e.id))) }); }
{ const d = read('topo.json'); write('topo.json', { ...d, seen: { ...pick(F.topo.seen), ...d.seen } }); }
{ const d = read('sanborn.json'); write('sanborn.json', { ...d, lost: more(d.lost, F.sanborn.lost.filter((o) => ids.has(o.id))) }); }
write('atlsurvey.json', { ...pick(F.atlsurvey), ...read('atlsurvey.json') });
write('wiki.json', { ...pick(F.wiki), ...read('wiki.json') });

// (what stands again needs no box to date the walks beside it)
const boxes = new Set(near.map((q) => { const o = q.polys[0][0], xs = o.map((p) => p[0]), zs = o.map((p) => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), q.built].map((v) => Math.round(v * 10) / 10).join(); }));
write('ghosts.json', read('ghosts.json').filter((g) => !boxes.has(g.join())));

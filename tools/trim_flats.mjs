// Cuts the whole-campus data files down to The Flats (gatech/js/data/scope.js): the stadium's
// block in full, the skyline beyond it, and the main streets out to it. Run once, on 23 December
// 2026, on the files of gatech-history c8cf21b; running it again changes nothing more.
// Run once more that evening with lower buildings on the skyline (scope.js SKY_MIN).
//   for f in osm lidar roofs ...; do git show c8cf21b:gatech/data/$f.json > gatech/data/$f.json; done
//   rm gatech/data/ghosts.json; node tools/trim_flats.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'gatech');
const { buildCatalog } = await import(path.join(root, 'js/catalog.js'));
const { inBlock, nearField, NEAR, keepRecords } = await import(path.join(root, 'js/data/scope.js'));
const file = (f) => path.join(root, 'data', f);
const read = (f) => JSON.parse(fs.readFileSync(file(f)));
const write = (f, d) => { const a = fs.statSync(file(f), { throwIfNoEntry: false })?.size || 0; fs.writeFileSync(file(f), JSON.stringify(d)); console.log(f.padEnd(18), (a / 1024).toFixed(0), '->', (fs.statSync(file(f)).size / 1024).toFixed(0), 'KB'); };

if (fs.existsSync(file('ghosts.json'))) { console.log('already cut'); process.exit(0); }
const osm = read('osm.json'), S = osm.scale;
const more = { survey: read('atlsurvey.json'), aerial: read('aerial.json'), lidar: read('lidar.json'), roofs: read('roofs.json'), wiki: read('wiki.json'), inventory: read('inventory.json'), factbook: read('factbook.json'), sanborn: read('sanborn.json'), pitched: read('pitched.json'), structures: read('structures.json'), airread: read('airread.json'), whole: true };
const topo = read('topo.json');
const all = buildCatalog(osm, { heightAt: () => 0 }, topo, more);
const kept = keepRecords(all), ids = new Set(kept.map((r) => r.id)), blockIds = new Set(kept.filter((r) => !r.sky).map((r) => r.id));
console.log('records', all.length, '->', kept.length, `(${kept.filter((r) => !r.partOf && !r.sky).length} on the block, ${kept.filter((r) => !r.partOf && r.sky).length} on the skyline)`);

// today's walks and car parks near the field take their year from the first dated building beside
// them (main.js nearYear): the ones cut away still say so, as a box and a year
const ghosts = [];
for (const q of all) {
  if (ids.has(q.id) || q.partOf) continue;
  if ((q.undated && (!q.seenBy || q.from === 'traced')) || q.techwood || q.clarkhowell || (q.sanborn && !q.campus)) continue;
  const o = q.polys[0][0], xs = o.map((p) => p[0]), zs = o.map((p) => p[1]);
  if (nearField(q.cx, q.cz, NEAR + 120)) ghosts.push([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), q.built].map((v) => Math.round(v * 10) / 10));
}

const pts = (p) => p.map(([x, z]) => [x / S, z / S]);
const anyNear = (p, r) => pts(p).some(([x, z]) => nearField(x, z, r));
const boxHits = (p) => { const q = pts(p), xs = q.map((a) => a[0]), zs = q.map((a) => a[1]); return Math.min(...xs) < 180.5 + NEAR && Math.max(...xs) > 180.5 - NEAR && Math.min(...zs) < 24.7 + NEAR && Math.max(...zs) > 24.7 - NEAR; };
const b0 = osm.buildings.filter((b) => ids.has(b.id));
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const mid = (r) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
const MAIN = /^(motorway|trunk|primary|secondary)(_link)?$/;
const out = { ...osm,
  // (the stadium's own outlines too: the ground's paint and the stands ask for them)
  buildings: osm.buildings.filter((b) => ids.has(b.id) || b.type === 'grandstand' && nearField(...mid(b.polys[0][0]).map((v) => v / S), 200)),
  parts: osm.parts.filter((p) => ids.has(p.id) || b0.some((b) => b.polys.some((q) => inside(q[0], ...mid(p.polys[0][0]))))),
  roads: osm.roads.filter((r) => anyNear(r.p, NEAR) || MAIN.test(r.c)),
  areas: osm.areas.filter((a) => boxHits(a.p[0]) || a.c === 'water'),
  trees: osm.trees.filter(([x, z]) => nearField(x / S, z / S)),
  furn: osm.furn.filter(([x, z]) => nearField(x / S, z / S)) };
write('osm.json', out);
fs.writeFileSync(file('ghosts.json'), JSON.stringify(ghosts));

const pick = (o, set = ids) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => set.has(k)));
// (the survey's roof levels only for the block and the towers: a low building far off is a plain one)
const tall = new Set(kept.filter((r) => !r.sky || r.h + (r.rise || 0) >= 25).map((r) => r.partOf || r.id));
write('lidar.json', { ...more.lidar, b: pick(more.lidar.b, tall) });
write('roofs.json', { ...more.roofs, c: pick(more.roofs.c) });
write('pitched.json', { ...more.pitched, b: pick(more.pitched.b) });
write('atlsurvey.json', pick(more.survey)); write('wiki.json', pick(more.wiki));
write('structures.json', { ...more.structures, b: pick(more.structures.b), storeys: pick(more.structures.storeys), replaced: more.structures.replaced.filter((i) => ids.has(i)), p: (more.structures.p || []).filter((i) => ids.has(i)) });
write('aerial.json', { ...more.aerial, seen: pick(more.aerial.seen), extra: more.aerial.extra.filter((e) => ids.has(e.id)) });
write('topo.json', { ...topo, seen: pick(topo.seen) });
const near10 = (o, r) => (o.p || o.ring || o.polys?.[0]?.[0] || []).some(([x, z]) => nearField(x, z, r));
write('sanborn.json', { ...more.sanborn, lost: more.sanborn.lost.filter((o) => ids.has(o.id)), streets: more.sanborn.streets.filter((o) => near10(o, NEAR)) });
for (const f of ['photos.json', 'histphotos.json', 'commons.json', 'openverse.json']) write(f, pick(read(f), blockIds));

// the trees: every one near the field, and past it every other one, biggest crowns first
const canopy = read('canopy.json'), T = canopy.t, u = canopy.unit, far = [], t = [];
for (let i = 0; i < T.length; i += 4) { const q = T.slice(i, i + 4); (nearField(q[0] * u, q[1] * u, 520) ? t : far).push(q); }
far.sort((a, b) => b[3] * b[3] * b[2] - a[3] * a[3] * a[2]);
write('canopy.json', { ...canopy, t: [...t, ...far.filter((_, i) => i % 2 === 0).slice(0, 9000)].flat() });

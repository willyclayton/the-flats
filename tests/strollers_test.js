// Those on foot on game day (gatech/js/strollers.js), followed for some minutes in several years: node tests/strollers_test.js [year ...]
// Feet on the ground; nobody through a wall, a stand, a house, a car or the field of play, on a carriageway, faster than a walk, or from
// one place to another at once; nothing reckoned or drawn with the game off. Prints what fails and exits 1.
const YEARS = [1905, 1907, 1912, 1916, 1925, 1955, 1975, 1987, 1995, 2005, 2024];

// (in the page)
const follow = async (year) => {
  const app = window.__app, THREE = await import('three'), { streetIndex } = await import('./js/roads.js'), { CROWD } = await import('./js/stadium.js'), S = app.strollers, E = app.explore, bad = {};
  const fail = (what, at) => { const b = bad[what] ??= { n: 0, at }; b.n++; };
  app.clock.set(year); for (let i = 0; i < 3; i++) app.onFrame(1 / 30);
  let longest = 0, frames = 0; const t0 = performance.now(); for (; frames < 90000 && !S.done; frames++) { const t = performance.now(); S.update(0.05); longest = Math.max(longest, performance.now() - t); if (frames % 40 === 0) await new Promise((r) => setTimeout(r)); }
  const made = performance.now() - t0; E.pickables();
  const [mx, mz] = E.middle(year), hw = 24.4, hl = 54.9, roads = streetIndex({ scale: app.osm.scale, roads: app.osm.roads.filter((r) => !['service', 'track'].includes(r.c)) }, {});
  // every car of the year, by its middle and which way it stands
  const cars = []; for (const m of app.cars.children.flatMap((o) => { const l = []; o.traverse((q) => q.isInstancedMesh && l.push(q)); return l; })) { const a = m.instanceMatrix.array, y = m.geometry.attributes.aYear, g = m.geometry.attributes.aGone; if (y) for (let i = 0; i < m.count; i++) if (y.getX(i) <= year && !(g && g.getX(i) <= year)) { const l = Math.hypot(a[i * 16 + 8], a[i * 16 + 10]) || 1; cars.push([a[i * 16 + 12], a[i * 16 + 14], a[i * 16 + 8] / l, a[i * 16 + 10] / l]); } }
  const ray = new THREE.Raycaster(), A = new THREE.Vector3(), D = new THREE.Vector3(), o = {}, was = S.folk.map(() => null), hit = (far) => { ray.near = 0; ray.far = far; ray.set(A, D); return ray.intersectObjects(E.meshes, false)[0]; };
  const seen = new Set(); let worst = '', rays = 0, fast = 0, slope = 0, close = 0, pairs = 0;
  for (let step = 0; step < 2400; step++) {
    S.t += 0.2; const at = [];
    S.folk.forEach((q, i) => {
      S.place(q, o); const { x, z } = o, y = S.floor(x, z), w = was[i], where = `${x.toFixed(1)},${z.toFixed(1)}`; at.push(x, z);
      if (![x, y, z, o.yaw].every(Number.isFinite)) fail('a place that is no number', q.k);
      const got = S.ways.floor(x, z); if (Math.abs(got - y) > 0.33) fail('off the ground', where + ' ' + (y - got).toFixed(2));
      if (!S.ways.free(x, z)) fail('in a wall', where); if (app.groundedAt(x, z, year)) fail('in a house', where);
      if (Math.abs(x - mx) < hw && Math.abs(z - mz) < hl) fail('on the field of play', where);
      if (roads.hit(x, z)) fail('on the carriageway', where);
      if (step % 25 === 0) for (const [cx, cz, fx, fz] of cars) { const u = (x - cx) * fx + (z - cz) * fz, v = (x - cx) * fz - (z - cz) * fx; if (Math.abs(u) < 2.3 && Math.abs(v) < 0.95) fail('in a car', where); }
      if (w) { const d = Math.hypot(x - w[0], z - w[2]); if (d / 0.2 > fast) { fast = d / 0.2; worst = `${where} ${q.party.line ? 'line' : 'party of ' + q.party.m} ${q.k}`; } if (d > 0.52) fail('too fast', where + ' ' + (d / 0.2).toFixed(1)); slope = Math.max(slope, Math.abs(y - w[1])); }
      was[i] = [x, y, z];
      // (against what is really drawn, once in each half metre: a level ray from here to where he will be half a second on, one down)
      const key = Math.round(x) + ',' + Math.round(z); if (rays < 900 && !seen.has(key) && year > 1905) {
        seen.add(key); rays++; A.set(x, y + 1.1, z); D.set(0, -1, 0); const down = hit(1.05); if (down && down.point.y > y + 0.2) fail('sunk', where + ' ' + (down.point.y - y).toFixed(2) + ' ' + down.object.name);
        const t = S.t; S.t += 0.5; S.place(q, o); S.t = t; D.set(o.x - x, 0, o.z - z); const l = D.length(); if (l > 0.2) { D.divideScalar(l); const wall = hit(l); if (wall) fail('through a wall', where + ' ' + wall.object.name); }
      }
    });
    if (step % 50 === 0) for (let i = 0; i < at.length; i += 2) for (let j = i + 2; j < at.length; j += 2) { const d = Math.hypot(at[i] - at[j], at[i + 1] - at[j + 1]); if (d < 3) pairs++; if (d < 0.3) close++; }
    if (step % 100 === 0) await new Promise((r) => setTimeout(r));
  }
  const n = 200, t1 = performance.now(); for (let i = 0; i < n; i++) S.update(1e-4); const each = (performance.now() - t1) / n;
  // and off: gone, and nothing done
  CROWD.uCrowd.value = 0; S.update(0.1); const off = !S.folk && !S.group.visible && !S.cards; CROWD.uCrowd.value = 1; S.still = 0;
  if (!off) fail('still there with the game off', '');
  return { folk: was.length, bad, rays, fast: +fast.toFixed(2), worst, rise: +slope.toFixed(2), overlap: `${close} of ${pairs}`, made: Math.round(made), frames, longest: Math.round(longest), each: +each.toFixed(2) };
};
module.exports = { follow, YEARS };

if (require.main === module) (async () => {
  const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((r) => server.listen(0, r)); const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 480, height: 320 } }); page.setDefaultTimeout(900000); let failed = 0;
  page.on('pageerror', (e) => { failed++; console.log('FAIL  page error: ' + e.message); });
  await page.goto(`http://localhost:${server.address().port}/gatech/?q=medium&skyvis=0&still=2&crowd&year=1925`, { timeout: 0 }); await page.waitForFunction(() => window.__stillDone);
  const years = process.argv.slice(2).filter((a) => /^\d{4}$/.test(a)).map(Number);
  for (const y of years.length ? years : YEARS) {
    const r = await page.evaluate(follow, y), no = Object.entries(r.bad); failed += no.length; if (!r.folk) { failed++; no.push(['nobody on foot', { n: 1, at: '' }]); }
    console.log(`${no.length ? 'FAIL ' : 'ok   '} ${y}: ${r.folk} on foot; at most ${r.fast} m/s; pairs nearer than 0.3 m ${r.overlap}; made in ${r.made} ms over ${r.frames} frames (longest ${r.longest}), then ${r.each} ms a frame`); for (const [k, v] of no) console.log(`        ${k}: ${v.n} times, first at ${v.at}`);
  }
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
})();

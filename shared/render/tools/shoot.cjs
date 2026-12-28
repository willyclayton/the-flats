// Pictures of a page through given cameras, one browser at a time on the whole machine (two at once on a small computer time each other out).
//   NODE_PATH=<where playwright is> node shoot.cjs <site folder> "<page?query>" out.png 1500x850 ["x,y,z;tx,ty,tz;fov[;upx,upy,upz]" | solved.json ...]
// The page must set window.ready when it can be drawn, and for cameras window.shoot = { camera, draw } (draw: one whole picture).
// solved.json: a photograph's camera, { camera: { C: [x,y,z], R: 3 rows (right, down, forward), fy, cy } }: the page seen exactly as the photograph was.
// READY="expression" waits for another sign; SHOOT="expression" finds camera and draw elsewhere.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const [, , root, page, out, size, ...views] = process.argv, [W, H] = size.split('x').map(Number), lock = path.join(os.tmpdir(), 'shoot.lock');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const alive = (p) => { try { process.kill(p, 0); return true; } catch { return false; } };
const free = () => { try { if (+fs.readFileSync(lock, 'utf8') === process.pid) fs.unlinkSync(lock); } catch {} };
process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
const cameraOf = (v) => {
  if (!v.endsWith('.json')) { const [a, t, f, u] = v.split(';').map((q) => q.split(',').map(Number)); return { at: a, to: t, fov: f?.[0] || 50, up: u || [0, 1, 0] }; }
  const c = JSON.parse(fs.readFileSync(v)).camera; return { at: c.C, to: c.C.map((x, i) => x + c.R[2][i] * 10), fov: 2 * Math.atan(c.cy / c.fy) * 180 / Math.PI, up: c.R[1].map((x) => -x) };
};
(async () => {
  for (;;) { try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }); break; } catch { let p = 0; try { p = +fs.readFileSync(lock, 'utf8'); } catch {} if (p && !alive(p)) fs.rmSync(lock, { force: true }); else await new Promise((r) => setTimeout(r, 1000)); } }
  const b = await chromium.launch(process.env.CHANNEL === '' ? {} : { channel: process.env.CHANNEL || 'chrome' }), g = await b.newPage({ viewport: { width: W, height: H } });
  g.on('pageerror', (e) => console.log('page error:', e.message)); g.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 1500)));
  await g.route('http://localhost:8123/**', (r) => { let f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname)); if (f.endsWith('/')) f += 'index.html'; fs.existsSync(f) ? r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': T[path.extname(f)] || 'application/octet-stream' } }) : r.fulfill({ status: 404, body: '' }); });
  await g.goto('http://localhost:8123/' + page, { waitUntil: 'commit' }); await g.waitForFunction(process.env.READY || 'window.ready', null, { timeout: 240000 });
  if (!views.length) await g.screenshot({ path: out });
  for (const [i, v] of views.entries()) {
    // (drawn five times: the first picture after a load can be black, and shadows and the eye's adjusting come a few pictures later)
    const u = await g.evaluate(async ([c, how]) => {
      const { camera, draw } = eval(how); camera.position.set(...c.at); camera.up.set(...c.up); camera.fov = c.fov; camera.clearViewOffset?.(); camera.updateProjectionMatrix(); camera.lookAt(...c.to); camera.updateMatrixWorld(true);
      for (let k = 0; k < 4; k++) { draw(); await new Promise((r) => setTimeout(r, 60)); } draw(); return document.querySelector('canvas').toDataURL('image/png');
    }, [cameraOf(v), process.env.SHOOT || 'window.shoot']);
    fs.writeFileSync(views.length > 1 ? out.replace(/\.png$/, `-${i}.png`) : out, Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });

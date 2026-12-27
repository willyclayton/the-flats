// The visitor's side (gatech/js/explore.js), pressed as a visitor would: node tests/explore_test.js [phone] [1|2|3]
// Prints what fails and exits 1. The runs are separate, to run side by side: desktop or phone; 1 the year and
// the places one looks from, 2 the tools, 3 the flights in motion (1 and 2 without a number).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const phone = process.argv.includes('phone'), part = Number(process.argv.find((a) => /^[123]$/.test(a)) || 0), root = path.join(__dirname, '..'), bad = [];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const ok = (c, what) => { console.log((c ? 'ok    ' : 'FAIL  ') + what); if (!c) bad.push(what); };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise((r) => server.listen(0, r));
  const browser = await chromium.launch();
  const page = await browser.newPage(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 620 } });
  page.setDefaultTimeout(50000);
  page.on('pageerror', (e) => ok(false, 'page error: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|404/.test(m.text())) ok(false, 'console: ' + m.text().slice(0, 200)); });
  // (reduced motion: the flights and the year's run are immediate, so the run is short)
  if (part !== 3) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`http://localhost:${server.address().port}/gatech/?q=low&skyvis=0&year=1970`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await page.evaluate(() => { window.app = window.__app; app.renderer.setPixelRatio(0.35); });      // (small pictures: the software renderer is slow)
  await page.waitForTimeout(1500);
  // (pressed through the page: the software renderer is too slow for Playwright's own waiting)
  const press = (sel) => page.evaluate((s) => { const e = document.querySelector(s); e.click(); }, sel);
  const get = (f, a) => page.evaluate(f, a), until = (f, a) => page.waitForFunction(f, a, { timeout: 40000 }).then(() => true, () => false);
  ok(await get(() => app.clock.whole === 1970 && document.getElementById('year').textContent === '1970'), 'opens in the address\'s year');
  ok(await get(() => document.scrollingElement.scrollHeight <= innerHeight && document.scrollingElement.scrollWidth <= innerWidth && getComputedStyle(document.body).overflow === 'hidden'), 'the page does not scroll');
  const layout = await get(() => {
    const out = [], B = [...document.querySelectorAll('button, #dock a')].filter((b) => b.offsetParent && !b.closest('dialog')).map((b) => [b.id || b.textContent.trim(), b.getBoundingClientRect(), b.tagName]);
    for (const [n, r, t] of B) { if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push(n + ' is off the screen'); if (t === 'BUTTON' && (r.height < 44 || r.width < 28)) out.push(`${n} is ${Math.round(r.width)} by ${Math.round(r.height)}`); }
    B.forEach(([n, a], i) => B.slice(i + 1).forEach(([m, b]) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(n + ' over ' + m); }));
    return out;
  });
  ok(!layout.length, 'every control fits and can be tapped ' + layout.join('; '));
  if (part === 3) {
    await press('[data-at=stands]');
    ok(await until(() => !!app.walk.seated && app.cut.k === 1 && !app.fly), 'the flight to a seat arrives');
    await press('[data-at=outside]');
    ok(await until(() => app.cut.k === 0 && !app.fly && app.state.mode === 'orbit'), 'and the one back');
    await get(() => { app.clock.set(1958); window.seen = []; app.explore.play(); });
    ok(await until(() => { const y = app.clock.whole; if (!seen.includes(y)) seen.push(y); return seen.includes(1962) && seen.includes(1967) && !app.fly; }), 'Play goes from change to change');
    await page.keyboard.press(' ');
    ok(await until(() => !app.explore.playing), 'and stops');
  }
  if (part < 2) {
  await press('#stops button:nth-child(3)');
  ok(await until(() => app.clock.whole === 1925), 'a change takes one to its year');
  ok(await get(() => /horseshoe/.test(document.getElementById('what').textContent) && document.querySelector('#stops [aria-current]').textContent === '1925'), 'and says what changed');
  await get(() => app.explore.typeYear('1953')); await get(() => document.getElementById('yearIn').dispatchEvent(new Event('input')));
  ok(await until(() => app.clock.whole === 1953 && document.getElementById('yearIn').hidden), 'a year can be typed');
  await page.keyboard.press(']');
  ok(await until(() => app.clock.whole === 1954), 'the next year by key');
  await press('[data-at=stands]');
  ok(await until(() => !!app.walk.seated && app.cut.k === 1), 'one can sit in the stands');
  const seat = await get(() => app.camera.position.toArray());
  await get(() => app.clock.set(1970));
  ok(await until(() => app.explore.reseat === null && !app.explore.slide), 'the seat follows the year');
  ok(await get((s) => { const c = app.camera.position, n = app.explore.nearestSeat(c.clone().setY(c.y - 1.2)); return Math.hypot(n[0] - c.x, n[2] - c.z) < 0.3 && Math.hypot(c.x - s[0], c.z - s[2]) < 12; }, seat), 'and is still a seat');
  // a seat across the field, by pointing at it (once the eye's angle has done widening: at the edge of a stand a tenth of a degree is another seat, or none)
  await until(() => { const now = performance.now(), v = window._view ??= {}, k = app.camera.fov + ',' + app.camera.position.toArray(); if (v.k !== k || app.fly) { v.k = k; v.t = now; } return now - v.t > 500; });
  const picked = await get(() => { for (let x = 0.2; x < 0.9; x += 0.1) for (let y = 0.3; y < 0.6; y += 0.05) { const p = app.explore.pick(innerWidth * x, innerHeight * y); if (p?.at === 'stands') return [innerWidth * x, innerHeight * y, ...p.seat]; } return null; });
  ok(!!picked, 'a seat can be pointed at');
  if (picked) { await get((p) => { const d = app.renderer.domElement; for (const t of ['pointerdown', 'pointerup']) d.dispatchEvent(new PointerEvent(t, { clientX: p[0], clientY: p[1], isPrimary: true, bubbles: true, pointerId: 1 })); }, picked); ok(await until((p) => app.walk.seated && Math.hypot(app.walk.seated.x - p[2], app.walk.seated.z - p[4]) < 20, picked), 'and sat in'); }
  await press('[data-at=field]');
  ok(await until(() => app.state.mode === 'walk' && !app.walk.seated && Math.abs(app.camera.position.x - 180) < 30), 'one can stand on the field');
  await press('[data-at=outside]');
  ok(await until(() => app.cut.k === 0 && app.state.mode === 'orbit'), 'and go back out');
  // under the stands: the drive behind the west stand, and the street before the arcade, neither through a wall
  for (const [n, x, z, tx] of [['under the west stand', 97, 20, 125], ['on Techwood Drive', 254, 20, 215]]) {
    await get(([x, z]) => app.explore.go('round', { x, z }, true), [x, z]);
    ok(await until(() => app.state.mode === 'walk' && app.explore.where === 'round'), 'one can stand ' + n);
    ok(await get(([x, z, tx]) => { const W = app.walk.world; let p = { x: app.walk.feet.x, y: app.walk.feet.y, z }; for (let i = 0; i < 400; i++) { const r = W.resolve(p, Math.sign(tx - x) * 0.1, 0); p = { x: r.x ?? p.x, y: r.floor ?? p.y, z: r.z ?? p.z }; } window.stopped = p.x; const d = Math.abs(p.x - x); return d > 1 && d < 15; }, [x, z, tx]), 'and is stopped by its wall');
  }
  ok(await get(() => app.explore.pick(-9e3, 0) === null), 'nothing is pointed at off the picture');
  await page.keyboard.press('Escape'); ok(await until(() => app.cut.k === 0 && app.state.mode === 'orbit'), 'and Escape leads out');
  await get(() => { app.controls.target.set(900, 50, 900); app.camera.position.set(1200, 300, 1200); });
  ok(await until(() => Math.abs(app.controls.target.x - 176) < 75 && Math.abs(app.controls.target.z) < 125), 'the view cannot leave the stadium');
  }
  if (part === 0 || part === 2) {
  await press('#night'); ok(await until(() => app.sky.hours > 20 && document.body.classList.contains('night')), 'night');
  const crowdOn = () => get(() => document.getElementById('crowd').getAttribute('aria-pressed') === 'true');
  ok(await crowdOn(), 'a game is on when one arrives');
  await press('#crowd'); ok(!(await crowdOn()), 'the crowd leaves');
  await press('#crowd'); ok(await crowdOn(), 'the crowd');
  ok(await get(async () => { for (let i = 0; i < 80 && !app.game?.group.visible; i++) await new Promise((r) => setTimeout(r, 250)); return app.game?.group.visible && app.game.sides[0].n === 11 && app.game.sides[1].n === 11; }), 'game day puts two teams on the field');
  await get(() => app.clock.set(1905)); await press('[data-at=stands]');
  ok(await until(() => /No stands/.test(document.getElementById('note').textContent) && app.explore.where === 'outside'), 'no seat where no stands are drawn, and the page says why');
  await press('#compare');
  ok(await until(() => document.getElementById('compareBox').open && document.getElementById('stillA').width > 100), 'two years compared');
  await page.keyboard.press('Escape'); ok(await until(() => !document.getElementById('compareBox').open && !app.rest), 'and closed again');
  await press('#photos'); ok(await until(() => document.getElementById('photoBox').open && /^\d{4}$/.test(document.getElementById('photoYear').textContent)), 'the photographs');
  await press('#photoGo'); ok(await until(() => !document.getElementById('photoBox').open && app.clock.whole > 1905), 'and the year of one, in the model');
  }
  await browser.close(); server.close();
  console.log(bad.length ? `${bad.length} failed` : 'all passed'); process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.log('FAIL  ' + e.message); process.exit(1); });

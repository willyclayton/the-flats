// What a page costs: one whole picture (ms), the graphics memory asked for (MB), pictures a second while it is turned, and any errors.
//   NODE_PATH=<where playwright is> node cost.cjs <site folder> "<page?query>" [phone|desktop]
// The page sets window.ready when it can be drawn and window.shoot = { camera, renderer, draw } (draw: one whole picture).
// READY="expression", SHOOT="expression": where else to find them. CHANNEL=chrome: the installed Chrome, not playwright's own.
// It gives the fastest pictures of 30: on a busy computer the middle one moved by a third from run to run, the fastest by a tenth or less.
// Compare two builds by turns (A, B, A, B), never one after the other, and distrust a faster build until its errors are none: a shader
// that failed draws nothing, and very fast. An iPhone's size here is not an iPhone: only its number of pixels.
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path');
const [, , root, page, kind = 'phone'] = process.argv, READY = process.env.READY || 'window.ready', SHOOT = process.env.SHOOT || 'window.shoot';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml' };
// (every texture, buffer and target by its size as it is made, less those thrown away; the browser's own copies are not in it)
const hook = () => { const G = WebGL2RenderingContext.prototype, m = new Map(); window.__asked = m;
 const bpp=f=>({0x8814:16,0x881A:8,0x8C43:4,0x8058:4,0x8C3A:4,0x8229:1,0x822B:2,0x822D:2,0x822F:4,0x8230:8,0x822E:4,0x81A5:2,0x81A6:4,0x8CAC:4,0x88F0:4,0x8059:4,0x8CAD:8,0x1908:4,0x1907:3,0x1903:1}[f]||4);
 const w=(n,f)=>{const o=G[n]; G[n]=function(...a){ f.call(this,a); return o.apply(this,a);} };
 const TB={0x0DE1:0x8069,0x8513:0x8514,0x806F:0x806A,0x8C1A:0x8C1D};
 const cur=(g,tg)=>g.getParameter(TB[tg>=0x8515&&tg<=0x851A?0x8513:tg]);
 w('texStorage2D',function(a){let s=0,W=a[3],H=a[4];for(let i=0;i<a[1];i++){s+=W*H;W=Math.max(1,W>>1);H=Math.max(1,H>>1);} m.set(cur(this,a[0]),s*bpp(a[2])*(a[0]===0x8513?6:1));});
 w('texStorage3D',function(a){m.set(cur(this,a[0]),a[3]*a[4]*a[5]*bpp(a[2])*(a[1]>1?1.34:1));});
 w('texImage2D',function(a){ if(a[1])return; let W,H; if(a.length>=9){W=a[3];H=a[4]} else {const s=a[5];W=s.width||s.videoWidth;H=s.height} if(W) m.set(cur(this,a[0]),W*H*bpp(a[2])*(a[0]!==0x0DE1?6:1));});
 w('renderbufferStorage',function(a){m.set(this.getParameter(0x8CA7),a[2]*a[3]*bpp(a[1]));});
 w('renderbufferStorageMultisample',function(a){m.set(this.getParameter(0x8CA7),a[3]*a[4]*bpp(a[2])*Math.max(1,a[1]));});
 w('bufferData',function(a){const k=this.getParameter({0x8892:0x8894,0x8893:0x8895,0x8A11:0x8A28}[a[0]]); m.set(k,typeof a[1]==='number'?a[1]:a[1].byteLength);});
 for(const n of ['deleteTexture','deleteRenderbuffer','deleteBuffer']) w(n,a=>m.delete(a[0]));
};
(async () => {
  const br = await chromium.launch({ channel: process.env.CHANNEL }), c = await br.newContext(kind === 'phone' ? { ...devices['iPhone 13'] } : { viewport: { width: 1440, height: 900 } }), p = await c.newPage(), wrong = new Set();
  await p.addInitScript(hook); p.on('pageerror', (e) => wrong.add(e.message)); p.on('console', (m) => m.type() === 'error' && wrong.add(m.text().slice(0, 300)));
  await p.route('http://localhost:8123/**', (r) => { let f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname)); if (f.endsWith('/')) f += 'index.html'; return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), headers: { 'content-type': T[path.extname(f)] || 'application/octet-stream' } }) : r.fulfill({ status: 404, body: '' }); });
  await p.goto('http://localhost:8123/' + page); await p.waitForFunction(READY, null, { timeout: 200000 }); await p.waitForTimeout(8000);
  // (a pixel read back waits until the card has really finished)
  const ms = await p.evaluate(async (S) => { const a = (0, eval)(S), gl = a.renderer.getContext(), px = new Uint8Array(4), t = [], done = () => { a.renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    for (let i = 0; i < 30; i++) { await new Promise(requestAnimationFrame); done(); const t0 = performance.now(); a.draw(); done(); t.push(performance.now() - t0); } return t.sort((x, y) => x - y)[1]; }, SHOOT);
  const mb = await p.evaluate(() => [...window.__asked.values()].reduce((a, b) => a + b, 0) / 1e6);
  await p.evaluate((S) => { const a = (0, eval)(S), d = a.draw; window.__n = []; window.__at = a.camera.position.clone(); a.draw = function (...x) { window.__n.push(performance.now()); return d.apply(this, x); }; }, SHOOT);
  // (real input: a page that captures the pointer refuses events made by script, and then nothing turns)
  const { width: w, height: h } = p.viewportSize(), y = h * 0.4, cdp = await c.newCDPSession(p), touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  if (kind === 'phone') await touch('touchStart', w / 2); else { await p.mouse.move(w / 2, y); await p.mouse.down(); }
  const t0 = await p.evaluate(() => performance.now()), s0 = Date.now(); let moved = 0;
  for (let t = 0; t < 25000; t = Date.now() - s0) { const x = w / 2 + w * 0.35 * Math.sin(t / 1500); await (kind === 'phone' ? touch('touchMove', x) : p.mouse.move(x, y)); if (t > 4000 && !moved) moved = await p.evaluate((S) => (0, eval)(S).camera.position.distanceTo(window.__at), SHOOT); await new Promise((r) => setTimeout(r, 12)); }
  const [first, last] = await p.evaluate((t0) => [[0, 5000], [15000, 25000]].map(([a, b]) => window.__n.filter((v) => v - t0 >= a && v - t0 < b).length / (b - a) * 1000), t0);
  console.log(kind, '· whole picture', ms.toFixed(1), 'ms · graphics memory', mb.toFixed(0), 'MB · turned', first.toFixed(1), 'then', last.toFixed(1), 'pictures a second', moved ? '' : '(IT DID NOT MOVE)', '· errors', wrong.size, [...wrong].slice(0, 3).join(' | '));
  await br.close();
})();

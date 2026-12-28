// Pictures and counts of a three.js model with no browser and no graphics card: flat colours, a depth buffer, seconds each. Finds what
// sinks into what, holes, and sides turned away; says nothing of materials or light.
//   THREE=<path to three.module.js> node soft.mjs model.mjs out- "name|x,y,z;tx,ty,tz;fov" ...      (N=12: the twelve heaviest meshes)
// model.mjs: export default (THREE) => an Object3D. Wants node 20.6 or newer.
import { register } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
const lib = pathToFileURL(path.resolve(process.env.THREE)).href;
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, n) => s === 'three' ? { url: ${JSON.stringify(lib)}, shortCircuit: true, format: 'module' } : n(s, c); export const load = (u, c, n) => n(u, /\\.js$/.test(u) ? { ...c, format: 'module' } : c);`));
const THREE = await import('three'), [, , file, pre, ...cams] = process.argv, root = await (await import(pathToFileURL(path.resolve(file)).href)).default(THREE);
root.updateMatrixWorld(true);
const T = [], tally = {}, M = new THREE.Matrix4(), v = new THREE.Vector3();
root.traverse((m) => {
  if (!m.isMesh || !m.visible) return;
  const P = m.geometry.attributes.position, C = m.geometry.attributes.color, X = m.geometry.index, n = X ? X.count : P.count, k = m.isInstancedMesh ? m.count : 1, mat = [].concat(m.material)[0];
  tally[m.name || m.parent?.name || m.type] = (tally[m.name || m.parent?.name || m.type] || 0) + n / 3 * k;
  for (let q = 0; q < k; q++) {
    if (m.isInstancedMesh) { m.getMatrixAt(q, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
    for (let i = 0; i + 2 < n; i += 3) { const t = { p: [], side: mat.side, c: (mat.color ?? new THREE.Color(1, 1, 1)).clone() }; for (let j = 0; j < 3; j++) { const a = X ? X.getX(i + j) : i + j; if (C && !j) t.c.multiply(new THREE.Color(C.getX(a), C.getY(a), C.getZ(a))); v.fromBufferAttribute(P, a).applyMatrix4(M); t.p.push([v.x, v.y, v.z]); } T.push(t); }
  }
});
console.log('triangles', T.length); for (const [a, b] of Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, +process.env.N || 0)) console.log(String(b).padStart(9), a);
const crc = (b) => { let k = ~0; for (const x of b) { let c = (k ^ x) & 255; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; k = c ^ (k >>> 8); } return ~k >>> 0; };
const png = (f, W, H, D) => { const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(d.length + 12); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), d.length + 8); return o; }, h = Buffer.alloc(13), r = Buffer.alloc((W * 3 + 1) * H); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2; for (let y = 0; y < H; y++) D.copy(r, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); fs.writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', h), part('IDAT', zlib.deflateSync(r)), part('IEND', Buffer.alloc(0))])); };
const W = 1000, H = 620, near = 0.1;
for (const c of cams) {
  const [name, q] = c.split('|'), [e, to, [fov]] = q.split(';').map((s) => s.split(',').map(Number)), cam = new THREE.PerspectiveCamera(fov); cam.position.set(...e); cam.lookAt(...to); cam.updateMatrixWorld();
  const V = cam.matrixWorldInverse.elements, f = H / 2 / Math.tan(fov * Math.PI / 360), Z = new Float32Array(W * H), D = Buffer.alloc(W * H * 3, 0xd8);
  for (const { p, side, c: tone } of T) {
    const n = new THREE.Vector3(...p[1]).sub(v.set(...p[0])).cross(new THREE.Vector3(...p[2]).sub(v)).normalize(), away = n.dot(new THREE.Vector3(...e).sub(v)) < 0;
    if (away) { if (side === THREE.FrontSide) continue; n.negate(); }
    let s = p.map(([x, y, z]) => [V[0] * x + V[4] * y + V[8] * z + V[12], V[1] * x + V[5] * y + V[9] * z + V[13], -(V[2] * x + V[6] * y + V[10] * z + V[14])]);
    if (s.every((a) => a[2] < near)) continue;
    if (s.some((a) => a[2] < near)) { const o = []; for (let i = 0; i < 3; i++) { const a = s[i], b = s[(i + 1) % 3]; if (a[2] >= near) o.push(a); if ((a[2] >= near) !== (b[2] >= near)) { const k = (near - a[2]) / (b[2] - a[2]); o.push(a.map((x, j) => x + (b[j] - x) * k)); } } s = o; }
    const lit = 0.45 + 0.4 * Math.max(0, -0.45 * n.x + 0.75 * n.y + 0.48 * n.z) + 0.12 * n.y + 0.06 * n.x, col = [tone.r, tone.g, tone.b].map((x) => Math.min(255, Math.pow(Math.max(0, x), 1 / 2.2) * 255 * lit)), a = s.map((x) => [W / 2 + x[0] * f / x[2], H / 2 - x[1] * f / x[2], 1 / x[2]]);
    for (let i = 1; i + 1 < a.length; i++) {
      const [A, B, Q] = [a[0], a[i], a[i + 1]], ar = (B[0] - A[0]) * (Q[1] - A[1]) - (B[1] - A[1]) * (Q[0] - A[0]); if (Math.abs(ar) < 1e-6) continue;
      const lo = (j) => Math.max(0, Math.ceil(Math.min(A[j], B[j], Q[j]) - 0.5)), hi = (j, m) => Math.min(m - 1, Math.floor(Math.max(A[j], B[j], Q[j]) - 0.5));
      for (let y = lo(1); y <= hi(1, H); y++) for (let x = lo(0); x <= hi(0, W); x++) { const X = x + 0.5, Y = y + 0.5, w1 = ((X - A[0]) * (Q[1] - A[1]) - (Y - A[1]) * (Q[0] - A[0])) / ar, w2 = ((B[0] - A[0]) * (Y - A[1]) - (B[1] - A[1]) * (X - A[0])) / ar, w0 = 1 - w1 - w2; if (w0 < 0 || w1 < 0 || w2 < 0) continue; const z = w0 * A[2] + w1 * B[2] + w2 * Q[2], k = y * W + x; if (z <= Z[k]) continue; Z[k] = z; for (let j = 0; j < 3; j++) D[k * 3 + j] = col[j]; }
    }
  }
  png(pre + name + '.png', W, H, D);
}

// What stands along the sidelines on a game day, by era. Seen on photographs of this field: the plank team bench with its
// ledge (Thanksgiving Day 1945), the numbered boards every ten yards (1938 to 1958), the corner flags (1953, 1958, 1964), the
// orange coolers, tables and round fans behind the visitors (2008) and the red line-to-gain post with its target (2019).
// ILLUSTRATIVE, ordinary things of their time with no photograph here: the chain and the down box before 2019, the benches of
// other years, water buckets, the pylons of 1979 to 2001, the kicking nets, the cameras and their cables. Where along the
// line each stood is not recorded. No maker's or sponsor's mark is drawn.
//
//   const S = buildSideline(app);  S.show(year, on);  S.spot(z, dir, down, togo);
// spot: the line of scrimmage's z in the world, which way the offence goes along z (1 south, -1 north), the down (1 to 4) and
// the yards to gain: the chain and the box go there.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const YD = 0.9144, HW = 24.384, HL = 54.864, UP = new THREE.Vector3(0, 1, 0);
const CELLS = ['10', '20', '30', '40', '50', 'G', '1', '2', '3', '4'];

// solid parts gathered into one mesh, coloured by vertex; x east, z south, from the middle of the field
function kit() {
  const parts = [], signs = [], C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1), E = new THREE.Euler();
  const put = (g, k) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(k); for (let i = 0; i < n; i++) C.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g); };
  const T = {
    box: (k, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => put(new THREE.BoxGeometry(w, h, d).applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S1)), k),
    rod: (k, a, b, r, n = 6, r2 = r) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), l = d.length(); put(new THREE.CylinderGeometry(r2, r, l, n).applyMatrix4(M.compose(p.add(q).multiplyScalar(0.5), Q.setFromUnitVectors(UP, d.normalize()), S1)), k); },
    drum: (k, x, y, z, r, h, r2 = r) => put(new THREE.CylinderGeometry(r2, r, h, 14).translate(x, y + h / 2, z), k),
    ring: (k, x, y, z, r, t, ry) => put(new THREE.TorusGeometry(r, t, 6, 18).applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), S1)), k),
    // a face with a number on it, turned to `ry`, leaning back by `lean`
    sign: (i, x, y, z, w, h, ry, lean = 0) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let j = 0; j < 4; j++) uv.setX(j, (i + uv.getX(j)) / CELLS.length); g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(-lean, ry, 0, 'YXZ')), S1)); signs.push(g); },
    done: (mat, signMat) => { const g = new THREE.Group(); if (parts.length) { const m = new THREE.Mesh(mergeGeometries(parts), mat); m.castShadow = m.receiveShadow = true; g.add(m); } if (signs.length) { const m = new THREE.Mesh(mergeGeometries(signs), signMat); m.castShadow = m.receiveShadow = true; g.add(m); } parts.forEach((p) => p.dispose()); signs.forEach((p) => p.dispose()); g.traverse((o) => { o.raycast = () => {}; }); return g; },
  };
  return T;
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// the team bench of 1945: planks on a boarded front, a ledge behind at elbow height
function plankBench(T, s, z, len, ledge) {
  const x = s * 30.4, wood = ['#5d4a37', '#66523d', '#574532'];
  for (let k = 0; k < 3; k++) T.box(wood[k], x + s * (k - 1) * 0.105, 0.45, z, 0.098, 0.036, len);
  for (let q = -len / 2 + 0.3; q <= len / 2; q += 1.75) { T.box('#4b3b2b', x, 0.22, z + q, 0.3, 0.43, 0.05); }
  if (ledge) { T.box('#5a4836', x - s * 0.13, 0.27, z, 0.025, 0.28, len); T.box('#66523d', x + s * 0.27, 0.72, z, 0.2, 0.034, len); for (let q = -len / 2 + 0.3; q <= len / 2; q += 1.75) T.box('#4b3b2b', x + s * 0.27, 0.36, z + q, 0.07, 0.72, 0.05); }
}
// a table with drinks on it: two coolers and stacks of cups
function table(T, x, z, late) {
  T.box(late ? '#1c2b45' : '#d9d6cc', x, 0.74, z, 0.74, 0.045, 1.83); if (late) T.box('#16233a', x, 0.45, z, 0.72, 0.56, 1.8); else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) T.rod('#777b7d', [x + a * 0.3, 0, z + b * 0.75], [x + a * 0.3, 0.73, z + b * 0.75], 0.016);
  for (const q of [-0.6, 0.05]) { T.drum('#e2571b', x, 0.765, z + q, 0.17, 0.43, 0.185); T.drum('#f1efe8', x, 1.195, z + q, 0.19, 0.05); T.box('#f1efe8', x - 0.18, 0.85, z + q, 0.05, 0.05, 0.05); }
  for (let i = 0; i < 6; i++) T.drum(i % 2 ? '#f4f2ea' : '#3a8a4a', x - 0.2 + rnd() * 0.35, 0.765, z + 0.42 + i * 0.07, 0.036, 0.1 + rnd() * 0.12, 0.042);
}
function camera(T, x, z, ry) {
  const f = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), k = '#1b1d20';
  for (let i = 0; i < 3; i++) { const a = ry + i * 2.094 + 0.5; T.rod('#2c2f33', [x + Math.sin(a) * 0.55, 0, z + Math.cos(a) * 0.55], [x, 1.32, z], 0.022); }
  T.drum(k, x, 1.3, z, 0.08, 0.12); T.box('#3c4046', x, 1.58, z, 0.2, 0.28, 0.46, ry);
  T.box(k, x + f.x * 0.52, 1.6, z + f.z * 0.52, 0.2, 0.22, 0.6, ry); T.box('#0b0c0e', x + f.x * 0.83, 1.6, z + f.z * 0.83, 0.25, 0.25, 0.04, ry);
  T.box(k, x - f.x * 0.2, 1.8, z - f.z * 0.2, 0.18, 0.13, 0.2, ry); T.rod(k, [x - f.x * 0.2, 1.42, z - f.z * 0.2], [x - f.x * 0.75, 1.22, z - f.z * 0.75], 0.014);
}
function net(T, x, z) {
  // a frame 2.1 m wide and 2.7 m high, the netting as cords
  for (const q of [-1.05, 1.05]) { T.rod('#c9ccce', [x, 0, z + q], [x, 2.7, z + q], 0.025); T.rod('#c9ccce', [x - 0.55, 0.03, z + q], [x + 0.75, 0.03, z + q], 0.025); T.rod('#c9ccce', [x + 0.75, 0.03, z + q], [x, 1.7, z + q], 0.018); }
  T.rod('#c9ccce', [x, 2.7, z - 1.05], [x, 2.7, z + 1.05], 0.025);
  for (let i = 0; i <= 14; i++) { const q = -1.05 + i * 0.15, d = 0.35 * (1 - (q / 1.05) ** 2); T.rod('#20242a', [x, 2.68, z + q], [x + d, 1.2, z + q * 0.96], 0.005, 3); T.rod('#20242a', [x + d, 1.2, z + q * 0.96], [x + 0.08, 0.06, z + q], 0.005, 3); }
  for (let j = 0; j < 15; j++) { const y = 0.25 + j * 0.165, d = 0.35 * Math.max(0, 1 - Math.abs(y - 1.2) / 1.5); T.rod('#20242a', [x, y, z - 1.05], [x + d, y, z], 0.005, 3); T.rod('#20242a', [x + d, y, z], [x, y, z + 1.05], 0.005, 3); }
}
function cable(T, pts, r = 0.014) { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); let p = null; for (let k = 0; k <= n; k++) { const t = k / n, w = k && k < n ? (rnd() - 0.5) * 0.35 : 0, q = [a[0] + (b[0] - a[0]) * t + w, r, a[1] + (b[1] - a[1]) * t + w]; if (p) T.rod('#15171a', p, q, r, 4); p = q; } } }

const ERAS = [1913, 1938, 1945, 1966, 1979, 1995, 2002, 2012];
function furnish(era, T, small) {
  const late = era >= 2002, step = small ? 2 : 1;
  if (era >= 1938 && era < 1966) {
    // the boards every ten yards, outside both lines: two leaves hinged at the top
    for (const s of [-1, 1]) for (let k = -4; k <= 5; k++) { if (k === 5) continue; const n = 5 - Math.abs(k), x = s * 26.6, z = -k * 10 * YD; for (const f of [-1, 1]) { T.box('#e9e6da', x + f * 0.13, 0.31, z, 0.022, 0.64, 0.62, 0, 0, f * 0.36); T.sign(n - 1, x + f * 0.143, 0.312, z, 0.56, 0.56, f * Math.PI / 2, 0.36); } }
  }
  if (era >= 1938 && era < 1979) for (const a of [-1, 1]) for (const b of [-HL, -HL + 9.144, HL - 9.144, HL]) { const x = a * (HW + 0.15), z = b; T.rod('#d8d4c8', [x, 0, z], [x, 0.95, z], 0.014); T.box(era < 1966 ? '#9c1f1c' : '#c4381f', x + 0.2, 0.74, z + 0.03, 0.4, 0.38, 0.012, 0.25); }   // (red, 18 in: the rule from 1940)
  if (era >= 1979) for (const a of [-1, 1]) {
    // (the corners from 2002 are in the Blender kit; the four at the hash marks on the end lines are the rule's)
    if (!late) for (const b of [-HL, -HL + 9.144, HL - 9.144, HL]) T.box('#ee5a1a', a * (HW + 0.06), 0.23, b, 0.105, 0.46, 0.105);
    for (const b of [-1, 1]) T.box('#ee5a1a', a * (HW - (era < 1995 ? 16.256 : 18.288)), 0.23, b * (HL + 0.12), 0.105, 0.46, 0.105);
  }
  if (!late) for (const s of [-1, 1]) for (const z of [-7.4, 0, 7.4]) plankBench(T, s, z, 6.6, era === 1945 || era === 1938);
  if (era < 1966) for (const s of [-1, 1]) for (const z of [-4, 4.2]) { T.drum('#8d9494', s * 29.5, 0, z, 0.13, 0.27, 0.155); T.drum('#8d9494', s * 29.4, 0, z + 0.45, 0.13, 0.27, 0.155); }
  if (era >= 1966) for (const s of [-1, 1]) {
    const x = s * (late ? 30.6 : 29.6);
    for (const z of late ? [-17.5, -9, 9, 17.5] : [-12, 12]) table(T, x, z, late);
    // kit bags and helmets' boxes along the wall
    for (let i = 0; i < (small ? 5 : 11); i++) { const z = -20 + i * 4 * step + rnd() * 2, w = 0.35 + rnd() * 0.2; T.box(['#1a2335', '#2d2f33', '#7b6d45', '#23324d'][i % 4], s * 31.5 + rnd() * 0.3, 0.17, z, w, 0.3 + rnd() * 0.12, 0.7 + rnd() * 0.4, rnd() * 0.5); }
  }
  if (late) for (const s of [-1, 1]) for (const z of [-13.2, 13.2]) {
    // the big round fans (2008)
    const x = s * 30.9; T.ring('#e8e8e4', x, 1.05, z, 0.62, 0.05, Math.PI / 2 - s * 0.3); T.ring('#e8e8e4', x - s * 0.18, 1.05, z, 0.62, 0.035, Math.PI / 2 - s * 0.3); T.drum('#3a3d40', x, 0.98, z, 0.1, 0.14);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; T.rod('#b9bcbc', [x, 1.05, z], [x, 1.05 + Math.cos(a) * 0.6, z + Math.sin(a) * 0.6], 0.012, 4); }
    for (const q of [-0.45, 0.45]) T.rod('#55595c', [x, 0, z + q], [x, 1.05, z + q * 1.3], 0.025);
  }
  if (era >= 1979 && !small) net(T, 30.2, -23.5), net(T, -30.2, 23.5);
  if (era >= 1966) {
    camera(T, 27.6, -3.2, -Math.PI / 2 + 0.2); camera(T, 6, HL + 3.4, Math.PI); camera(T, -7, -HL - 3.4, 0);
    cable(T, [[27.8, -2.8], [31.9, 2], [32.1, 30]]); cable(T, [[6.4, HL + 3.6], [16, HL + 4], [27, HL + 1], [32, HL - 8]]); cable(T, [[-7.4, -HL - 3.6], [-18, -HL - 3.9], [-30, -HL + 2]]);
  }
}

// the box that says the down, the two sticks and the chain between them
function chains(era, T) {
  const h = era >= 2002 ? 2.1 : era >= 1945 ? 1.75 : 1.5, red = era >= 1945 ? '#e2431e' : '#b03a26', out = {};
  // (from its foot at the origin)
  const stick = (K) => {
    K.rod('#d9d5c8', [0, 0, 0], [0, h, 0], 0.017);
    if (era >= 2002) { K.box(red, 0, h * 0.55, 0, 0.07, h * 0.9, 0.16); for (let k = 0; k < 7; k++) K.box('#f0b9a8', 0, 0.35 + k * 0.24, 0, 0.074, 0.02, 0.17); K.ring(red, 0, h + 0.17, 0, 0.13, 0.035, 0); K.ring(red, 0, h + 0.17, 0, 0.13, 0.035, Math.PI / 2); K.drum('#1a1b1d', 0, h + 0.13, 0, 0.04, 0.08); }
    else if (era >= 1966) { K.box(red, 0, h * 0.62, 0, 0.05, h * 0.7, 0.1); K.drum(red, 0, h - 0.02, 0, 0.09, 0.14, 0.03); }
    else for (let k = 0; k < 4; k++) K.rod(k % 2 ? '#efece0' : red, [0, h * (0.2 + 0.2 * k), 0], [0, h * (0.4 + 0.2 * k), 0], 0.02);
  };
  return { stick, h, red, out };
}

export function buildSideline(app) {
  const group = new THREE.Group(); group.name = 'sideline game'; app.scene.add(group); group.visible = false;
  const small = !!app.coarse || app.quality === 'low', mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 128; const c = cv.getContext('2d');
  CELLS.forEach((s, i) => { const d = i > 5; c.fillStyle = d ? '#e2431e' : '#efece0'; c.fillRect(i * 128, 0, 128, 128); c.fillStyle = d ? '#111' : '#14181f'; c.font = '900 ' + (s.length > 1 ? 88 : 112) + 'px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, i * 128 + 64, 70, 116); });
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const signMat = new THREE.MeshStandardMaterial({ map, roughness: 0.8 });
  let at = -1, still = null, sticks = [], box = null, chain = null, last = '', mid = [0, 0], gy = 0, seen = NaN;
  const drop = (o) => { if (o) { group.remove(o); o.traverse((m) => m.geometry?.dispose()); } };
  const S = {
    group,
    show(year, on) {
      group.visible = !!on && year >= 1913; if (!group.visible) return;
      const e = ERAS.findLastIndex((y) => year >= y);
      if (seen !== year) { seen = year; mid = app.explore.middle(); gy = app.explore.gy + 0.34; group.position.set(mid[0], gy, mid[1]); last = ''; }
      if (e === at) return;
      at = e; drop(still); sticks.forEach(drop); drop(box); drop(chain); seed = 7;
      const era = ERAS[e]; let T = kit(); furnish(era, T, small); still = T.done(mat, signMat); group.add(still);
      const K = chains(era, T); sticks = [0, 1].map(() => { T = kit(); K.stick(T); const o = T.done(mat, signMat); group.add(o); return o; });
      T = kit(); T.rod('#d9d5c8', [0, 0, 0], [0, K.h, 0], 0.017); if (era >= 1945) T.box(K.red, 0, K.h * 0.5, 0, 0.05, K.h * 0.6, 0.1);
      T.box('#1b1b1b', 0, K.h + 0.13, 0, 0.09, 0.3, 0.3); for (const f of [-1, 1]) T.sign(6, f * 0.048, K.h + 0.13, 0, 0.27, 0.27, f * Math.PI / 2);
      box = T.done(mat, signMat); group.add(box);
      // (ten yards of chain on the grass, along z from 0)
      T = kit(); let p = null; for (let i = 0; i <= 24; i++) { const t = i / 24, q = [0.05 * Math.sin(t * 21) * Math.sin(t * Math.PI), 0.015 + 0.5 * (Math.exp(-t * 14) + Math.exp(-(1 - t) * 14)), t * 10 * YD]; if (p) T.rod('#a9a48f', p, q, 0.011, 4); p = q; }
      chain = T.done(mat, signMat); group.add(chain); last = ''; this.spot(mid[1], 1, 1, 10);
    },
    spot(z, dir = 1, down = 1, togo = 10) {
      if (!group.visible || !box) return; const key = [z.toFixed(2), dir, down, togo].join(); if (key === last) return; last = key;
      const x = HW + 1.95, u = THREE.MathUtils.clamp(z - mid[1], -45.6, 45.6), to = u + dir * togo * YD, from = to - dir * 10 * YD;
      box.position.set(x + 0.35, 0, u); sticks[0].position.set(x, 0, from); sticks[1].position.set(x, 0, to);
      chain.position.set(x, 0, from); chain.scale.z = dir;
      const uv = box.children[1].geometry.attributes.uv, was = box.userData.down ?? 1; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + (down - was) / CELLS.length); uv.needsUpdate = true; box.userData.down = down;
    },
    dispose() { drop(still); sticks.forEach(drop); drop(box); drop(chain); map.dispose(); mat.dispose(); signMat.dispose(); app.scene.remove(group); },
  };
  return S;
}

// The outsides of the stadium since 1988: the Wardlaw Center and its North Avenue front, the north deck's frame and stair
// towers, the gates of 2003 on, the Fanning Center. Read off photographs and the county's aerials, heights over the field:
// evidence/grant-field/concourse.md says from which, and what is placed. Built like concourse.js; x, z the map's.
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { Kit, slab, brick, pier, glass, paint, iron, inside, globe, lightBlock, darkBlock, stucco } from './concourse.js';
import { lettering, plate } from './boards.js';

const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const steel = finish(std(0x31435c, 0.55, 0.25), false, 0.16, false);        // (the north deck's navy frame)
const bronze = std(0x2b2523, 0.5, 0.4), goldLine = std(0xb39452, 0.4, 0.5), rail = std(0xb9bfc4, 0.5, 0.5);
const plank = finish(std(0xcbbd9f, 0.9), false, 0.3, false), roofing = std(0x8d8a83, 0.95), paver = std(0x8a5a4c, 0.95), walk = finish(std(0xb7b2a6, 0.93), true, 0.25);
const wood = std(0x8a5a35, 0.7);
const leaf = std(0x3f5a2b, 1), mark = std(0x2e2a28, 0.9);

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a bar from one point to another, w wide and h deep
function bar(kit, mat, a, b, w, h) {
  const d = b.clone().sub(a), g = new THREE.BoxGeometry(w, h, d.length());
  kit.add(mat, g.applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(b, a, V(0, Math.abs(d.y) > 0.999 * d.length() ? 0 : 1, Math.abs(d.y) > 0.999 * d.length() ? 1 : 0)))).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
}
// a rolled section: a web between two flanges
function girder(kit, mat, a, b, w, h) {
  const d = b.clone().sub(a).normalize(), up = Math.abs(d.y) > 0.9 ? V(0, 0, 1) : V(0, 1, 0), n = up.addScaledVector(d, -up.dot(d)).normalize().multiplyScalar(h / 2 - 0.05);
  bar(kit, mat, a, b, w * 0.22, h); for (const s of [1, -1]) bar(kit, mat, a.clone().addScaledVector(n, s), b.clone().addScaledVector(n, s), w, 0.1);
}
const words = (group, text, w, h, colour, x, y, z, turn = 0) => { const m = lettering(text, w, h, colour); m.position.set(x, y, z); m.rotation.y = turn; m.name = 'Sign ' + text; group.add(m); return m; };
// a course along a line of points, its outside on the right hand as one goes; s: the metres along it
function course(pts) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (s) => { let i = 1; while (i < pts.length - 1 && d[i] < s) i++; const k = (s - d[i - 1]) / (d[i] - d[i - 1]), a = pts[i - 1], b = pts[i], L = d[i] - d[i - 1]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, nx: -(b[1] - a[1]) / L, nz: (b[0] - a[0]) / L }; };
  const put = (kit, mat, s0, s1, y0, y1, out = 0, thick = 0.4) => {
    const cuts = [s0, ...d.filter((q) => q > s0 + 0.02 && q < s1 - 0.02), s1];
    for (let i = 1; i < cuts.length; i++) {
      const a = at(cuts[i - 1] + 1e-4), b = at(cuts[i] - 1e-4), L = cuts[i] - cuts[i - 1] + (i < cuts.length - 1 ? 0.02 : 0), o = out - thick / 2;
      kit.add(mat, new THREE.BoxGeometry(L, y1 - y0, thick).rotateY(-Math.atan2(b.z - a.z, b.x - a.x)).translate((a.x + b.x) / 2 + a.nx * o, (y0 + y1) / 2, (a.z + b.z) / 2 + a.nz * o));
    }
  };
  return { L: d.at(-1), at, put };
}

// The Wardlaw Center from outside. Its outline is the map's, its heights the survey's of 2018 (three levels of roof), the south
// front's courses from two photographs of 2013. The drive and courts under the bridge lie at the ground the model has there
export function wardlaw(ox, oz, ground) {
  const kit = new Kit(), P = ([x, z]) => [x - ox, z - oz];
  const south = [[134.5, 110.2], [141.7, 113.3], [148.6, 116], [156.3, 118.1], [162, 119.4], [168.8, 120.3], [175.3, 120.7], [180.8, 120.8], [187.8, 120.6], [195.3, 119.7], [202.9, 118], [208.6, 116.5], [220.1, 112.2], [223.4, 110.6]].map(P);
  const C = course(south);      // (from the west end round to the east)
  // where along it an x lies
  const sOf = (x) => { let a = 0, b = C.L; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (C.at(m).x + ox < x) a = m; else b = m; } return (a + b) / 2; };
  const c0 = sOf(179.3), put = (mat, s0, s1, y0, y1, out, th) => { const a = Math.max(0, s0), b = Math.min(C.L, s1); if (b > a) C.put(kit, mat, a, b, y0, y1, out, th); };
  const street = ground(179.3 - ox, 135.5 - oz) + 0.12, base = Math.min(ground(150 - ox, 124 - oz), ground(210 - ox, 124 - oz)) - 0.8;
  const E0 = c0 - 4, E1 = c0 + 4;                                 // (the entrance: 8 m)
  // courses the whole way round: coping, brick with a dark string, the bands
  put(pier, 0, C.L, 18.5, 19.3, 0.12, 0.6);
  for (const [a, b] of [[0, c0 - 2.9], [c0 + 2.9, C.L]]) { put(brick, a, b, 17.3, 18.5, 0); put(mark, a, b, 17.9, 17.97, 0.012, 0.3); put(pier, a, b, 16.9, 17.3, 0.04); }
  put(pier, c0 - 2.9, c0 + 2.9, 15.7, 18.5, 0.04);
  put(brick, 0, C.L, 13.4, 15, 0); put(mark, 0, C.L, 14.6, 14.67, 0.012, 0.3); put(pier, 0, C.L, 12.7, 13.4, 0.05);
  // windows of two by two panes let into the bands, brick between: 2.1 m wide every 4.05 m, by the photograph of 14 March 2013
  const wins = [[c0 - 3.1, 1], [c0 + 3.1, 1]]; for (let k = 0; k < 11; k++) for (const s of [-1, 1]) wins.push([c0 + s * (6.6 + 4.05 * k), k ? 1 : 0.7]);
  wins.sort((a, b) => a[0] - b[0]);
  let last = 0;
  for (const [s, w] of [...wins.filter(([s]) => s > 1.6 && s < C.L - 1.6), [C.L + 1.05, 1]]) {
    const a = s - w * 1.05, b = s + w * 1.05, close = Math.abs((last + a) / 2 - c0) < 2.4;
    put(pier, last, a, 16.5, 16.9, 0.04); put(close ? pier : brick, last, a, 15.7, 16.5, close ? 0.04 : 0); put(pier, last, a, 15, 15.7, 0.04);
    if (s > C.L) break;
    put(glass, a, b, 15, 16.9, -0.32, 0.06); put(iron, s - 0.04, s + 0.04, 15, 16.9, -0.24, 0.1); put(iron, a, b, 15.95, 16.03, -0.24, 0.1);
    put(iron, a, a + 0.07, 15, 16.9, -0.2, 0.14); put(iron, b - 0.07, b, 15, 16.9, -0.2, 0.14); put(iron, a, b, 16.82, 16.9, -0.2, 0.14); put(pier, a, b, 14.92, 15.04, 0.08, 0.5);
    last = b;
  }
  // under the lintel: wide dark windows between brick piers, a pale base down to the courts
  for (const [a, b] of [[0, E0], [E1, C.L]]) {
    const n = Math.max(1, Math.round((b - a) / 4.05)), w = (b - a) / n;
    for (let i = 0; i < n; i++) { const m = a + w * (i + 0.5); put(brick, m - w / 2, m - 1.25, 10.6, 12.7, 0); put(brick, m + 1.25, m + w / 2, 10.6, 12.7, 0); put(glass, m - 1.25, m + 1.25, 10.6, 12.7, -0.35, 0.06); put(iron, m - 0.04, m + 0.04, 10.6, 12.7, -0.26, 0.1); put(iron, m - 1.25, m + 1.25, 11.9, 11.98, -0.26, 0.1); }
    put(pier, a, b, 9.9, 10.6, 0.06); put(brick, a, b, 7.2, 9.9, 0); put(mark, a, b, 8.9, 8.97, 0.012, 0.3); put(pier, a, b, 6.4, 7.2, 0.06); put(stucco, a, b, base, 6.4, 0.02);
  }
  // the entrance: a deep dark recess with doors, brick cheeks; the bridge to the pavement over the courts
  const X = 179.3 - ox, Z = 120.75 - oz, B = (mat, x, y, z, w, h, d) => kit.box(mat, x, y, z, w, h, d);
  for (const s of [-1, 1]) B(brick, X + s * 4.15, (street + 12.7) / 2, Z - 2.6, 0.5, 12.7 - street, 5.4), B(brick, X + s * 3.2, (street + 12.7) / 2, Z - 3.6, 1.4, 12.7 - street, 0.5);
  B(inside, X, 12.65, Z - 2.6, 8, 0.1, 5.4); B(glass, X, (street + 12.7) / 2, Z - 4.6, 8, 12.7 - street, 0.06);
  for (let i = -3; i <= 3; i++) B(bronze, X + i * 0.95, (street + 12.7) / 2, Z - 4.5, 0.09, 12.7 - street, 0.14);
  for (let y = street + 2.25; y < 12.6; y += 2.2) B(bronze, X, y, Z - 4.5, 6, 0.12, 0.14);
  for (const s of [-1, 1]) for (const k of [0.12, 0.83]) B(rail, X + s * k, street + 1.05, Z - 4.38, 0.03, 0.4, 0.06);
  for (const u of [-2, 0, 2]) B(globe, X + u, 12.57, Z - 2, 0.4, 0.05, 0.4);
  // the bridge: z 120.8 to 128.4 in red pavers, 7.2 m wide; brick parapets with a sloped pale cap and bronze plaques
  B(paver, X + 0.8, street - 0.25, Z + 1.4, 7.2, 0.5, 12.8); B(lightBlock, X + 0.8, street - 0.95, Z + 3.8, 6.4, 0.9, 8);
  const ap = new THREE.Shape(); ap.moveTo(-3, 0); ap.lineTo(3, 0); ap.lineTo(4.8, -6.7); ap.lineTo(-4.8, -6.7); ap.closePath();
  kit.add(walk, slab(ap, 0.6).rotateX(-Math.PI / 2).translate(X + 0.8, street - 0.6, Z + 7.6));
  for (const s of [-1, 1]) {
    const x = X + 0.8 + s * 3.75;
    B(brick, x, street - 0.4, Z + 4.6, 0.55, 2.1, 6.6); const cap = new THREE.BoxGeometry(0.72, 0.75, 6.7); cap.translate(x, street + 1.02, Z + 4.6); kit.add(pier, cap);
    for (let k = 0; k < 4; k++) B(bronze, x - s * 0.38, street + 1.02, Z + 2.4 + k * 1.35, 0.05, 0.5, 0.75);
    bar(kit, rail, V(x - s * 0.8, street + 0.95, Z + 2.5), V(x - s * 0.8, street + 0.95, Z + 8.4), 0.05, 0.05);
    for (const z of [2.5, 5.4, 8.4]) B(rail, x - s * 0.8, street + 0.48, Z + z, 0.05, 0.96, 0.05);
    // (the courts' wall at z 130.5 and the bed between it and the pavement)
    const x0 = s < 0 ? 148 : 187.4, x1 = s < 0 ? 173.6 : 222, n = Math.round((x1 - x0) / 3);
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / n - ox, w = (x1 - x0) / n, g = ground(x, 135.4 - oz);
      B(lightBlock, x, g - 1.6, 130.5 - oz, w + 0.01, 4, 0.4); B(pier, x, g + 0.45, 130.5 - oz, w + 0.01, 0.16, 0.56); B(leaf, x, g - 0.2, 132.9 - oz, w + 0.01, 0.5, 4.4);
      B(rail, x - w / 2, g + 1, 130.5 - oz, 0.05, 1, 0.05); for (const y of [0.75, 1.1, 1.45]) B(rail, x, g + y, 130.5 - oz, w, 0.04, 0.04);
    }
  }
  // the ends, slanted: brick, their coping up in two steps to the north front's; a pale and glass return at the north
  for (const [a, b, s] of [[[223.4, 110.6], [216.4, 96], 1], [[134.5, 110.2], [141.6, 96], -1]]) {
    const [p, q] = [P(a), P(b)], L = Math.hypot(q[0] - p[0], q[1] - p[1]), sh = new THREE.Shape(), prof = [[0, 18.7], [L * 0.42, 18.7], [L * 0.42, 20.9], [L * 0.63, 20.9], [L * 0.84, 22.8], [L, 22.6]], M = new THREE.Matrix4().makeRotationY(-Math.atan2(q[1] - p[1], q[0] - p[0])).setPosition(p[0], 0, p[1]);
    const low = Math.min(ground(...p), ground(...q)) - 0.6, foot = Math.max(low + 0.5, 6.4);
    sh.moveTo(0, foot); for (const [u, y] of prof) sh.lineTo(u, y); sh.lineTo(L, foot); sh.closePath();
    kit.add(brick, slab(sh, 0.5).translate(0, 0, s > 0 ? 0 : -0.5), M);
    for (let i = 1; i < prof.length; i++) { const [u, y] = prof[i - 1], [v, w] = prof[i], n = Math.hypot(v - u, w - y), g = new THREE.BoxGeometry(n + 0.55, 0.62, 0.66).rotateZ(Math.atan2(w - y, v - u)).translate((u + v) / 2, (y + w) / 2 + 0.28, s > 0 ? 0.25 : -0.25); kit.add(pier, g, M); }
    for (const y of [17.8, 14.6, 11.4, 8.9]) kit.box(mark, L / 2, y, s * 0.5, L, 0.07, 0.03, M);
    kit.box(stucco, L / 2, (low + foot) / 2, s > 0 ? 0.22 : -0.22, L, foot - low, 0.56, M);
    const r = course(s > 0 ? [[215.2, 91.2], [217.4, 92.6], [217.6, 94.4], [216.4, 96]].map(P).reverse() : [[142.8, 91.2], [140.6, 92.6], [140.4, 94.4], [141.6, 96]].map(P));
    for (const [y0, y1, m] of [[low, 12.6, stucco], [12.6, 15, glass], [15, 18, pier], [18, 21, glass], [21, 23.3, pier]]) r.put(kit, m, 0, r.L, y0, y1, m === glass ? -0.25 : 0, 0.4);
    r.put(kit, mark, 0, r.L, 16.5, 16.55, 0.01, 0.3); r.put(kit, mark, 0, r.L, 22.1, 22.15, 0.01, 0.3);
  }
  // the roofs: the low one behind the south coping, the step up at z 99.8, and the lift tower (28.7 m by the survey)
  const roof = (ring, y) => { const q = new THREE.Shape(ring.map(P).map(([x, z]) => new THREE.Vector2(x, -z))); kit.add(roofing, slab(q, 0.3).rotateX(-Math.PI / 2).translate(0, y - 0.3, 0)); };
  roof([[218.2, 100], [223, 110.3], [208.6, 116.2], [195.3, 119.4], [180.8, 120.5], [168.8, 120], [156.3, 117.8], [135, 110], [139.8, 100]], 18.5); roof([[216, 92.2], [217.8, 99.8], [140.2, 99.8], [142, 92.2]], 22.4);
  B(brick, 179 - ox, 20.2, 99.8 - oz, 77.6, 3.6, 0.4); B(pier, 179 - ox, 22.25, 99.8 - oz, 77.8, 0.6, 0.6); B(mark, 179 - ox, 20.6, 100.01 - oz, 77.6, 0.07, 0.02);
  B(brick, 176.5 - ox, 23.4, 100.5 - oz, 10.4, 10, 7); B(pier, 176.5 - ox, 28.55, 100.5 - oz, 10.6, 0.5, 7.2);
  for (let y = 20; y < 28; y += 1.35) B(mark, 176.5 - ox, y, 100.5 - oz, 10.43, 0.06, 7.03);
  for (const x of [173.4, 175.2, 180.6]) B(iron, x - ox, 30.2, 98 - oz, 0.05, 2.9, 0.05);
  // the brick spire of the Tech Tower on the pale panel, the letters, the white tiles
  const at = C.at(c0), T = new THREE.Matrix4().makeRotationY(Math.atan2(at.nx, at.nz)).setPosition(at.x, 0, at.z), sp = new THREE.Shape(); sp.moveTo(-1.55, 14.95); sp.lineTo(1.55, 14.95); sp.lineTo(1.55, 15.9); sp.lineTo(1.05, 15.9); sp.lineTo(0, 18.35); sp.lineTo(-1.05, 15.9); sp.lineTo(-1.55, 15.9); sp.closePath();
  kit.add(brick, slab(sp, 0.12).translate(0, 0, 0), T);
  for (const [u, y] of [[-1.2, 18.05], [1.2, 18.05], ...[-3, -2, -1, 0, 1, 2, 3].map((k) => [k * 1.18, 14.15])]) kit.box(paint, u, y, 0.04, 0.44, 0.44, 0.12, T);
  const out = kit.group('Wardlaw Center'), g = new THREE.Group(); g.applyMatrix4(T); out.add(g);
  for (const k of [0, 0.03, 0.06]) words(g, 'TECH', 1.95, 0.6, k < 0.06 ? '#4d5154' : '#a9adb0', 0, 15.35, 0.14 + k);
  words(g, 'WILLIAM C. WARDLAW JR. CENTER', 5.9, 0.27, '#6b665d', 0, 13.05, 0.07);
  return out;
}

// Gate 10 and its plaza at Techwood Drive and North Avenue (14 March 2013; piers and paving off the aerial of 2018)
export function anclien(ox, oz, ground) {
  const kit = new Kit(), out = new THREE.Group(), piers = [[225.4, 129], [229, 127.2], [233, 125.5], [237, 123.3], [241, 121.3]].map(([x, z]) => [x - ox, z - oz]);
  const turn = -Math.atan2(-7.7, 15.6), G = (x, z) => ground(x, z) + 0.1;
  const lamp = (x, z, y0, h) => {
    if (h > 1) { kit.add(bronze, new THREE.CylinderGeometry(0.06, 0.1, h, 8).translate(x, y0 + h / 2, z)); kit.add(bronze, new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8).translate(x, y0 + 0.25, z)); }
    const y = y0 + h; kit.add(globe, new THREE.CylinderGeometry(0.17, 0.11, 0.42, 6).translate(x, y + 0.24, z)); kit.add(bronze, new THREE.ConeGeometry(0.27, 0.25, 6).translate(x, y + 0.57, z)); kit.add(bronze, new THREE.CylinderGeometry(0.13, 0.06, 0.1, 6).translate(x, y, z));
    for (let k = 0; k < 6; k++) kit.box(bronze, x + 0.16 * Math.cos(k * Math.PI / 3), y + 0.24, z + 0.16 * Math.sin(k * Math.PI / 3), 0.02, 0.44, 0.02);
  };
  const top = Math.max(...piers.map((p) => G(...p))) + 2.95;
  piers.forEach(([x, z], i) => {
    const g = G(x, z), R = new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0, z);
    kit.box(brick, 0, (g - 0.4 + top) / 2, 0, 0.86, top - g + 0.4, 0.86, R); kit.box(pier, 0, top + 0.09, 0, 1.06, 0.18, 1.06, R); kit.box(pier, 0, g + 0.12, 0, 0.94, 0.24, 0.94, R);
    if (i % 2 === 0) kit.box(bronze, 0, top + 0.75, 0, 0.22, 1.2, 0.3, R);
    if (i) { const b = plate('GATE', '10', 0.62, 0.8); b.applyMatrix4(R); b.translateZ(0.45); b.position.y = top - 0.65; out.add(b); }
    if (i === 4) kit.box(bronze, 0, top - 1.8, 0.45, 0.5, 0.62, 0.05, R);
    if (i === 4) return;
    // a pair of picket leaves in a frame of paired rails, spear points above
    const [u, w] = piers[i + 1], L = Math.hypot(u - x, w - z), S = new THREE.Matrix4().makeRotationY(-Math.atan2(w - z, u - x)).setPosition(x, 0, z), lo = Math.max(g, G(u, w)) + 0.12;
    for (const y of [0.05, 0.75, 0.95, 2.05, 2.2, 2.65]) kit.box(bronze, L / 2, lo + y, 0, L - 0.9, 0.05, 0.05, S);
    for (let q = 0.5, k = 0; q < L - 0.44; q += 0.125, k++) { const post = k % 6 === 0; kit.box(bronze, q, lo + (post ? 1.45 : 1.33), 0, post ? 0.07 : 0.022, post ? 2.95 : 2.65, post ? 0.07 : 0.022, S); if (post) kit.add(bronze, new THREE.ConeGeometry(0.05, 0.16, 4).translate(q, lo + 2.98, 0), S); }
  });
  // two arched bands of dark bronze with a gold line, each over two bays; the eastern one lettered
  for (const [a, b, text] of [[0, 2, ''], [2, 4, 'ROBERT A. ANCLIEN GATE']]) {
    const p = piers[a], q = piers[b];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), M = new THREE.Matrix4().makeRotationY(-Math.atan2(q[1] - p[1], q[0] - p[0])).setPosition(p[0], 0, p[1]);
    const rise = 0.075 * L, y = (u) => top + 0.75 + rise * (1 - (2 * u / L - 1) ** 2), band = (d0, d1, t, mat) => { const s = new THREE.Shape(); for (let k = 0; k <= 16; k++) s[k ? 'lineTo' : 'moveTo'](L * k / 16, y(L * k / 16) + d0); for (let k = 16; k >= 0; k--) s.lineTo(L * k / 16, y(L * k / 16) + d1); s.closePath(); kit.add(mat, slab(s, t).translate(0, 0, -t / 2), M); };
    band(0, 0.78, 0.16, bronze); band(0.05, 0.075, 0.18, goldLine); band(0.7, 0.725, 0.18, goldLine);
    if (text) { const g = new THREE.Group(); g.applyMatrix4(M); out.add(g); const n = text.length; [...text].forEach((c, k) => { if (c === ' ') return; const u = L * (0.12 + 0.76 * (k + 0.5) / n), m = words(g, c, c === 'I' || c === '.' ? 0.12 : 0.27, 0.36, '#c2a05a', u, y(u) + 0.39, 0.1); m.rotation.z = -Math.atan(4 * rise / L * (2 * u / L - 1)); }); }
  }
  // the red pavers out to the corner and the pale ones within, laid on the slope; planter; posts with lanterns; obelisks
  const lay = (mat, ring, up) => {
    const xs = ring.map((q) => q[0]), zs = ring.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), n = Math.ceil((x1 - x0) / 1), m = Math.ceil((z1 - z0) / 1), pos = [];
    const inn = (x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [e, f] = ring[j]; if ((b > z) !== (f > z) && x < (e - a) * (z - b) / (f - b) + a) c = !c; } return c; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = x0 + i, z = z0 + j; if (!inn(x + 0.5, z + 0.5)) continue; for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) pos.push(x + a - ox, ground(x + a - ox, z + b - oz) + up, z + b - oz); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.add(mat, g);
  };
  lay(paver, [[224.5, 130], [241.6, 121.6], [243, 124.4], [247.4, 122], [246.4, 131], [241, 139.6], [221, 139.6], [221, 134]], 0.17);
  lay(walk, [[225, 116.5], [235, 112], [246, 112], [245.4, 119.5], [242, 122.4], [225.6, 130]], 0.16);
  for (const [x, z] of [[230.6, 139], [240.7, 128.4], [234.4, 132.6]]) lamp(x - ox, z - oz, G(x - ox, z - oz), 3.6);
  for (const i of [1, 3]) lamp(piers[i][0], piers[i][1], top + 0.2, 0.05);
  for (const [x, z, w, d] of [[243.4, 122, 3.6, 4]]) { const g = G(x - ox, z - oz); kit.box(brick, x - ox, g + 0.2, z - oz, w, 0.9, d); kit.box(pier, x - ox, g + 0.72, z - oz, w + 0.14, 0.14, d + 0.14); kit.box(leaf, x - ox, g + 0.8, z - oz, w - 0.6, 0.14, d - 0.6); }
  for (const [x, z] of [[233, 112.4], [238.6, 109.2]]) { const g = G(x - ox, z - oz); kit.box(pier, x - ox, g + 0.5, z - oz, 0.9, 1.2, 0.9); kit.add(pier, new THREE.ConeGeometry(0.62, 1.7, 4).rotateY(Math.PI / 4).translate(x - ox, g + 1.95, z - oz)); }
  out.add(kit.group('Gate 10')); out.name = 'Gate 10'; return out;
}

// The north upper deck from behind (17 November 2012): navy rakers with long raking columns, the steps of its underside, two
// brick stair towers, the balcony of its concourse. Rakers 12.8 m apart by the cross-ratios of that photograph; the
// towers and the floors are placed by eye against them. east: where the deck ends (cut back in 2024)
export function northDeck(ox, oz, ground, { east = 218 } = {}) {
  const kit = new Kit(), out = new THREE.Group(), N = [-0.445, -0.895], w0 = [136, -75.9];
  const S = (d) => 16.1 + 0.4588 * d;                      // (the underside)
  const pt = (o, n, d, drop) => V(o[0] + n[0] * d - ox, S(d) - drop, o[1] + n[1] * d - oz);
  const frames = [217.4, 208, 197.5, 182.3, 169.4, 156.6, 143.8].filter((x) => x < east - 4).map((x) => ({ o: [x, -75.9], n: [0, -1], D: 33.8 }));
  if (east < 210) frames.unshift({ o: [east - 0.5, -75.9], n: [0, -1], D: 33.8 });
  const bend = { o: w0, n: [-8 / 34, -1], D: 33.8 };
  frames.push(bend, { o: [131.7, -73.8], n: N, D: 33.4 }, { o: [122.6, -69.3], n: N, D: 33.6 }, { o: [117.4, -66.8], n: N, D: 30.6 }, { o: [117, -66.5], n: [-22 / 26, -18.2 / 26], D: 26 });
  const foot = (x, z) => ground(x - ox, z - oz) - 0.4;
  frames.forEach(({ o, n, D }, i) => {
    girder(kit, steel, pt(o, n, 0.4, 0.75), pt(o, n, D, 0.75), 0.42, 1.15);
    // the long raking column, its foot 10 m nearer the field than its head; the inner one; the V between them
    const h = D > 30 ? 24.4 : 20, head = pt(o, n, h, 1.3), fx = o[0] + n[0] * (h - 9.5), fz = o[1] + n[1] * (h - 9.5), ft = V(fx - ox, foot(fx, fz), fz - oz), on = (k) => ft.clone().lerp(head, k);
    girder(kit, steel, ft, head, 0.62, 0.62);
    const inner = pt(o, n, 11.5, 1.3), knee = on(0.68);
    bar(kit, steel, V(inner.x, foot(inner.x + ox, inner.z + oz), inner.z), inner, 0.5, 0.5);
    bar(kit, steel, knee, pt(o, n, h - 5.5, 1.3), 0.26, 0.26); bar(kit, steel, knee, V(inner.x, inner.y - 0.8, inner.z), 0.28, 0.34); bar(kit, steel, on(0.36), V(inner.x, 11.2, inner.z), 0.24, 0.24);
  });
  // between frames: lines along the deck, and the K of rods from each frame to the middle of the line below
  for (let i = 1; i < frames.length; i++) {
    const [A, B] = [frames[i - 1], frames[i]], P = (F, k, drop) => pt(F.o, F.n, F.D * k, drop);
    for (const [k, w] of [[0.34, 0.3], [0.53, 0.3], [0.73, 0.34]]) girder(kit, steel, P(A, k, 1), P(B, k, 1), 0.3, w + 0.2);
    for (const [k, j] of [[0.98, 0.73], [0.73, 0.53]]) { const m = P(A, j, 1).lerp(P(B, j, 1), 0.5); bar(kit, steel, P(A, k, 1), m, 0.16, 0.16); bar(kit, steel, P(B, k, 1), m, 0.16, 0.16); }
    // the rim: a deep navy beam, a pale kerb, a clear screen between thin posts
    const a = pt(A.o, A.n, A.D + 0.45, 0), b = pt(B.o, B.n, B.D + 0.45, 0), L = a.distanceTo(b);
    a.y += 1.2; b.y += 1.2; girder(kit, steel, a, b, 0.6, 2.3); a.y += 1.25; b.y += 1.25; bar(kit, pier, a, b, 0.75, 0.2);
    for (let k = 0; k * 1.6 < L; k++) { const q = a.clone().lerp(b, k * 1.6 / L); kit.box(steel, q.x, q.y + 0.85, q.z, 0.06, 1.6, 0.06); }
    // the stepped underside: a rib to every other row
    for (let r = 1; r < 20; r++) { const k = r / 20; bar(kit, plank, P(A, k, -0.02), P(B, k, -0.02), 0.85, 0.42); }
    // the concourse 12 m up: its floor's edge beam, a rail, a block wall behind, lamps
    const e = (F, d) => V(F.o[0] + F.n[0] * d - ox, 12, F.o[1] + F.n[1] * d - oz), c = e(A, 15.6), d = e(B, 15.6), l = c.distanceTo(d);
    const q = [e(A, 0.5), e(A, 15.6), e(B, 15.6), e(B, 0.5)], sh = new THREE.Shape(q.map((v) => new THREE.Vector2(v.x, -v.z)));
    kit.add(lightBlock, slab(sh, 0.3).rotateX(-Math.PI / 2).translate(0, 11.65, 0)); girder(kit, steel, c.clone().setY(11.5), d.clone().setY(11.5), 0.4, 0.8);
    for (const y of [0.45, 0.8, 1.15]) bar(kit, rail, c.clone().setY(12 + y), d.clone().setY(12 + y), 0.045, 0.045);
    for (let k = 0; k <= l / 1.4; k++) { const v = c.clone().lerp(d, Math.min(1, k * 1.4 / l)); kit.box(rail, v.x, 12.55, v.z, 0.05, 1.15, 0.05); }
    const f = e(A, 7).setY(13.7), g = e(B, 7).setY(13.7), n = Math.hypot(g.x - f.x, g.z - f.z); if (n > 2.5) bar(kit, darkBlock, f, g.clone().lerp(f, 2.2 / n), 0.3, 3.4);
    for (const t of [0.3, 0.7]) { const v = e(A, 12.8).lerp(e(B, 12.8), t); kit.box(iron, v.x, 16.8, v.z, 0.03, 2.8, 0.03); kit.add(globe, new THREE.ConeGeometry(0.26, 0.32, 8).translate(v.x, 15.4, v.z)); }
  }
  // a stair tower: u along the rim, v out from it; s: the side its stairs run down
  const tower = (x, z, turn, s) => {
    const M = new THREE.Matrix4().makeRotationY(turn).setPosition(x - ox, 0, z - oz), g = foot(x, z), B = (mat, u, y, v, w, h, d) => kit.box(mat, u, y, v, w, h, d, M);
    B(brick, 0, (g + 18.1) / 2, 0, 6, 18.1 - g, 5); for (const k of [-1, 1]) { B(brick, k * 2.6, (18.1 + 20.4) / 2, 0, 0.8, 2.3, 5); B(pier, k * 2.6, 20.52, 0, 0.95, 0.25, 5.15); B(brick, k * 2.55, (g + 18.1) / 2, 2.54, 0.9, 18.1 - g, 0.12); }
    B(brick, 0, 19.25, -2.2, 4.4, 2.3, 0.6); B(pier, 0, 18.1, 2.42, 4.5, 0.3, 0.4); B(steel, 0, 21.7, 0, 5.4, 3.4, 4.7);
    for (let k = -4; k <= 4; k++) B(steel, k * 0.6, 21.7, 2.37, 0.05, 3.4, 0.04);
    B(inside, 0, 19, 2.1, 4.4, 1.7, 0.1); for (let k = 0; k < 9; k++) B(steel, 0, 18.35 + k * 0.19, 2.25, 4.4, 0.05, 0.2); B(steel, 0, 19.1, 2.3, 0.1, 1.7, 0.14);
    for (const y of [12, 6.3]) for (const k of [-1, 1]) {
      const u = k * 4.7; B(steel, u, y - 0.35, 1.6, 3.4, 0.5, 3.2); B(lightBlock, u, y - 0.05, 1.6, 3.4, 0.1, 3.2);
      for (const h of [0.45, 0.8, 1.15]) { B(rail, u, y + h, 3.15, 3.4, 0.045, 0.045); B(rail, u + k * 1.68, y + h, 1.6, 0.045, 0.045, 3.1); }
      for (let p = 0; p < 5; p++) B(rail, u - 1.65 + p * 0.825, y + 0.55, 3.15, 0.045, 1.15, 0.045);
      B(iron, u, y - 1.1, 1.6, 0.03, 1, 0.03); kit.add(globe, new THREE.ConeGeometry(0.26, 0.32, 8).translate(u, y - 1.6, 1.6), M);
      if (y < 12) B(steel, u + k * 1.3, (g + y) / 2, 2.8, 0.3, y - g, 0.3); else B(steel, u + k * 1.3, 9, 2.8, 0.3, 5.6, 0.3);
      if (k === s) for (const h of [1.6, 0.6]) B(globe, k * 3.05, y + 1.4 + h, 0.6, 0.12, 0.2, 0.2);
    }
    for (const [y1, y0, v] of [[12, 6.3, 0.2], [6.3, g + 0.4, 0.2]]) {
      const run = (y1 - y0) / 0.62, a = V(s * 6.4, y1, v), b = V(s * (6.4 + run), y0, v), K = new Kit();
      for (const d of [-0.85, 0.85]) { bar(K, steel, a.clone().add(V(0, -0.25, d)), b.clone().add(V(0, -0.25, d)), 0.1, 0.4); for (const h of [0.55, 1]) bar(K, rail, a.clone().add(V(0, h, d)), b.clone().add(V(0, h, d)), 0.045, 0.045); for (let p = 0; p <= 6; p++) { const w = a.clone().lerp(b, p / 6); K.box(rail, w.x, w.y + 0.5, d + v, 0.04, 1, 0.04); } }
      const n = Math.round((y1 - y0) / 0.175); for (let p = 0; p < n; p++) { const w = a.clone().lerp(b, (p + 0.5) / n); K.box(steel, w.x, w.y - 0.05, v, 0.3, 0.05, 1.6); }
      for (const [m, l] of K.by) for (const q of l) kit.add(m, q, M);
    }
  };
  tower(169.4, -101.6, Math.PI, 1); tower(120.3, -96.7, Math.PI + 0.461, -1);
  // the brick wall at its foot, with a pale band and coping, and at the east the glazed entrance under a navy sign (seen 2019, 2024)
  const base = (x0, x1) => { for (let x = x0; x < x1; x += 5) { const w = Math.min(5, x1 - x), m = x + w / 2 - ox, z = -97.6 - oz, g = ground(m, z); kit.box(brick, m, g + 1.8, z, w + 0.01, 4.4, 0.45); kit.box(pier, m, g + 4.08, z, w + 0.01, 0.2, 0.62); kit.box(pier, m, g + 0.85, z - 0.04, w + 0.01, 0.35, 0.5); kit.box(rail, m, g + 4.6, z, w, 0.05, 0.05); } };
  base(133, 166.2); base(172.6, 185);
  { const g = Math.max(ground(185 - ox, -97.6 - oz), ground(195 - ox, -97.6 - oz)), x = 190 - ox, z = -98 - oz; kit.box(glass, x, g + 2.6, z, 9.6, 5.4, 0.08); kit.box(steel, x, g + 6, z - 0.15, 10.2, 1.5, 0.6); for (let i = 0; i <= 8; i++) kit.box(iron, x - 4.8 + i * 1.2, g + 2.6, z - 0.08, 0.07, 5.4, 0.16); for (let k = 0; k <= 5; k++) kit.box(iron, x, g + k * 1.06, z - 0.08, 9.6, 0.07, 0.16); for (const s of [-1, 1]) kit.box(brick, x + s * 5.4, g + 3.2, z, 0.8, 7.2, 0.9);
    words(out, 'Georgia Tech Football', 7.4, 0.62, '#ece8dc', x, g + 6, z - 0.47, Math.PI); }
  const m = kit.group('North deck frame'); out.add(m); out.name = 'North deck frame'; return out;
}

// Gates of the west drive and the north-east corner. Gate 2 (5 December 2019) and Gate 4 (early 2020) stand under and beside the west
// stand's ramps; their places along the drive are read off what is behind them. Gate 8 (17 November 2012) stands between the
// Techwood front and the Edge Center
export function portal(ox, oz, ground, { at, turn, w, h, tone = 'bronze', gate, sign, bays = 3 }) {
  const kit = new Kit(), out = new THREE.Group(), x = at[0] - ox, z = at[1] - oz, g = ground(x, z) + 0.36, mat = { bronze, white: paint, navy: steel }[tone];
  for (let i = 0; i <= bays; i++) { const u = -w / 2 + w * i / bays; kit.box(mat, u, g + h / 2, 0, i % bays ? 0.16 : 0.34, h, i % bays ? 0.16 : 0.34); if (!(i % bays)) kit.box(pier, u, g + 0.1, 0, 0.6, 0.2, 0.6); }
  kit.box(mat, 0, g + h, 0, w + 0.34, 0.3, 0.34); kit.box(mat, 0, g + h - 1.35, 0, w, 0.12, 0.2);
  if (sign) { kit.box(mat, 0, g + h - 0.72, 0, w, 1.05, 0.12); }
  for (let i = 0; i < bays; i++) {
    const a = -w / 2 + w * i / bays + 0.14, b = a + w / bays - 0.28, m = (a + b) / 2, top = h - 1.5;
    for (const y of [0.12, 1.05, top]) kit.box(mat, m, g + y, 0.02, b - a, 0.07, 0.06); for (const u of [a, m - 0.03, m + 0.03, b]) kit.box(mat, u, g + top / 2, 0.02, 0.06, top, 0.06);
    for (let u = a + 0.13; u < b; u += 0.13) kit.box(mat, u, g + top / 2 + 0.05, 0.02, 0.014, top - 0.1, 0.014); for (let y = 0.3; y < top; y += 0.26) kit.box(mat, m, g + y, 0.02, b - a, 0.012, 0.012);
  }
  out.add(kit.group('Gate')); for (const s of [1, -1]) {
    if (sign) words(out, sign, w * 0.86, 0.42, tone === 'white' ? '#1c2b45' : '#c7a65d', 0, g + h - 0.72, s * 0.14, s > 0 ? 0 : Math.PI);
    if (gate) { const b = plate('GATE', gate, 0.62, 0.8); b.position.set(-s * (w / 2 - 0.02), g + 1.9, s * 0.2); if (s < 0) b.rotation.y = Math.PI; out.add(b); }
  }
  out.children.forEach((o) => o.applyMatrix4(new THREE.Matrix4().makeRotationY(turn * Math.PI / 180).setPosition(x, 0, z))); out.name = 'Gate ' + gate; return out;
}

// What stands round the field since 2002: the brick wall along each sideline, unbroken, with its pale coping (photographs of 2007 and 2016), and the glazed club under the
// east deck's front (dark glass over a white sill, a post every 1.9 m; a balcony at each end, its lit board red in 2016: the words on it cannot be read, so none are drawn)
const fieldBrick = new THREE.MeshStandardMaterial({ color: 0x8c6152, roughness: 0.92 });   // (redder than the street's)
fieldBrick.customProgramCacheKey = brick.customProgramCacheKey; fieldBrick.onBeforeCompile = brick.onBeforeCompile;
const redLit = new THREE.MeshStandardMaterial({ color: 0x2a0806, emissive: 0xd8391f, emissiveIntensity: 0.75, roughness: 0.5 });
export function fieldside(ox, oz, what) {
  const kit = new Kit(), B = (mat, x0, y0, z0, x1, y1, z1) => kit.box(mat, (x0 + x1) / 2 - ox, (y0 + y1) / 2, (z0 + z1) / 2 - oz, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  if (what.startsWith('club')) {
    B(paint, 235.2, 7.6, -36, 234.7, 8.5, 78); B(glass, 235.2, 8.5, -36, 235, 11, 78); B(inside, 235.2, 11, -36, 234.9, 11.4, 78);
    for (let z = -36; z <= 78.1; z += 1.9) B(iron, 235, 8.5, z - 0.04, 234.86, 11, z + 0.04); B(iron, 235, 9.75, -36, 234.9, 9.81, 78);
    for (const [a, b, c, d] of [[-48, -31.5, -41.5, -33.8], [62.4, 73, 63.3, 71]]) {
      if (a < -40) B(inside, 235.2, 7.4, a, 235, 11.2, -36); B(paint, 235, 7.5, a, 231, 7.8, b); for (const y of [8.3, 8.9]) B(paint, 231.05, y, a, 231, y + 0.05, b);
      for (let z = a; z <= b; z += 1.5) B(paint, 231.06, 7.8, z - 0.025, 231, 8.95, z + 0.025);
      if (what === 'clubBoards') { B(iron, 230.98, 7.9, c, 230.86, 8.9, d); B(redLit, 230.86, 7.96, c + 0.06, 230.84, 8.84, d - 0.06); }
    }
    return kit.group('East club front');
  }
  const [x, z0, z1] = what === 'east' ? [210.32, -45, 73.6] : [140.69, -49.7, 77.2];
  const top = what === 'east' ? 1.9 : 2.2;                     // (through the cameras of 2016 and 2007, each to 0.3 m)
  B(fieldBrick, x - 0.12, 0, z0, x + 0.12, top - 0.14, z1); B(pier, x - 0.19, top - 0.14, z0, x + 0.19, top, z1);
  return kit.group('Sideline wall ' + what);
}

// The band of names along the east deck's front, from z 78 to -36, h 10.2 to 11.6; only names that a photograph shows, in the look of its
// years. They read from the south (first) or from the north
export function namesBand(ox, oz, { tone, ink, names = [], from = 'south', every = 9.6 }) {
  const out = new THREE.Group(), kit = new Kit(), mat = std(tone, 0.7), x = 230.05 - ox;
  for (const [a, b] of [[-36, 78]]) { const n = Math.round((b - a) / 4.8), w = (b - a) / n; for (let i = 0; i < n; i++) kit.box(mat, x, 10.9, a + w * (i + 0.5) - oz, 0.1, 1.36, w - 0.05); for (const y of [10.2, 11.6]) kit.box(paint, x - 0.02, y, (a + b) / 2 - oz, 0.16, 0.07, b - a); }
  out.add(kit.group('Names band'));
  let z = from === 'south' ? 75.5 : -33.5; const d = from === 'south' ? -1 : 1;
  for (const n of names) { const w = Math.min(every - 1.4, n.length * 0.52); let c = z + d * w / 2; words(out, n, w, 0.72, ink, x - 0.07, 10.9, c - oz, -Math.PI / 2); z = c + d * (w / 2 + 1.6); }
  out.name = 'Names band'; return out;
}

// Before the north wall: the obelisk seen in 2019 (its place along the plaza is not recorded)
export function obelisk(ox, oz, ground, [x, z]) {
  const kit = new Kit(), X = x - ox, Z = z - oz, g = ground(X, Z);
  kit.box(lightBlock, X, g + 0.35, Z, 2.4, 0.9, 2.4); kit.box(pier, X, g + 0.95, Z, 1.5, 0.35, 1.5); kit.box(pier, X, g + 1.2, Z, 1.25, 0.2, 1.25);
  kit.add(pier, new THREE.CylinderGeometry(0.5, 0.78, 3.6, 4).rotateY(Math.PI / 4).translate(X, g + 3.05, Z)); kit.add(pier, new THREE.ConeGeometry(0.5, 0.6, 4).rotateY(Math.PI / 4).translate(X, g + 5.15, Z));
  kit.box(bronze, X, g + 2.3, Z - 0.52, 0.55, 0.75, 0.1); kit.box(bronze, X, g + 0.5, Z - 1.22, 0.9, 0.5, 0.05);
  return kit.group('Callaway obelisk');
}

// The north-east corner of the lower bowl since 2002: the walkway the rows stop at, with its concrete edge and a rail of upright bars, a ribbed grey
// face where it cuts the corner over the lower rows, the stepped wall of the rows that go on up at x 186.5, the glazed room under a striped awning.
// `screen`: the navy screen on its scaffold before the new building, and the sections' signs (August 2025)
const ribbed = std(0x8b908f, 0.7, 0.25), galv = std(0x9ea3a3, 0.55, 0.45), signBlue = std(0x16294a, 0.7), deckFloor = finish(std(0x9b978d, 0.93), true, 0.3, false), awn = std(0xe4e4df, 0.8);
const NEWALK = [[186.5, -62.5], [212, -62.5], [227.5, -45.5]], NEH = 7.15;
export function cornerNE(ox, oz, ground, look) {
  const kit = new Kit(), R = (q) => [q[0] - ox, q[1] - oz], F = course(NEWALK.map(R).reverse()), B = (mat, a, y0, c, b, y1, d) => kit.box(mat, (a + b) / 2 - ox, (y0 + y1) / 2, (c + d) / 2 - oz, Math.abs(b - a), y1 - y0, Math.abs(d - c));
  // the floor, the edge, the face on the slant
  const sh = new THREE.Shape([[186.5, -62.5], [212, -62.5], [227.5, -45.5], [229.6, -45.5], [229.9, -66.4], [200, -66.4], [200, -70], [186.5, -70]].map(R).map((q) => new THREE.Vector2(q[0], q[1])));
  kit.add(deckFloor, new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, NEH, 0));
  const slant = Math.hypot(15.5, 17), L = F.L;
  F.put(kit, pier, 0, L, NEH - 0.62, NEH + 0.12, 0.02, 0.26);
  F.put(kit, ribbed, 0, slant, 1.6, NEH - 0.6, -0.04, 0.12); for (let u = 0.2; u < slant; u += 0.42) F.put(kit, ribbed, u, u + 0.09, 1.6, NEH - 0.6, 0.02, 0.07);
  B(pier, 227.4, 5.2, -45.5, 229.7, NEH, -45.3);                                  // (the step down to the east stand's walk)
  // the rail along it, and along the east stand's walk as far as the deck's front
  const rails = (C, s0, s1, y) => { for (const h of [0.14, 1.07]) C.put(kit, galv, s0, s1, y + h, y + h + 0.05, -0.05, 0.05); for (let u = s0 + 0.1; u < s1; u += 0.2) { const q = C.at(u); kit.box(galv, q.x - q.nx * 0.07, y + 0.6, q.z - q.nz * 0.07, 0.024, 0.92, 0.024); } for (let u = s0; u <= s1; u += (s1 - s0) / Math.round((s1 - s0) / 2.4)) { const q = C.at(Math.min(s1 - 0.01, u + 0.01)); kit.box(galv, q.x - q.nx * 0.07, y + 0.55, q.z - q.nz * 0.07, 0.06, 1.1, 0.06); } };
  rails(F, 0, L, NEH + 0.12); const E = course([[227.6, -36], [227.6, -45.4]].map(R)); E.put(kit, pier, 0, E.L, 5.3, 5.78, 0.02, 0.2); rails(E, 0, E.L, 5.78);
  // the wall beside the rows that go on up: its top climbs with them
  const w = new THREE.Shape(); w.moveTo(62.5, 5.5); w.lineTo(62.5, 7.9); w.lineTo(65.2, 8.3); w.lineTo(73.9, 12.4); w.lineTo(73.9, 5.5); w.closePath();
  kit.add(pier, new THREE.ExtrudeGeometry(w, { depth: 0.28, bevelEnabled: false }).rotateY(Math.PI / 2).translate(186.36 - ox, 0, -oz));
  // the room: dark glass between pale posts, the striped awning
  B(inside, 187, NEH, -72, 199.9, 10.1, -66.6); B(glass, 187, NEH + 0.1, -66.5, 199.9, 9.7, -66.4); for (let i = 0; i <= 8; i++) B(paint, 187 + 1.6 * i, NEH, -66.42, 187.1 + 1.6 * i, 9.75, -66.3); B(paint, 187, NEH, -66.45, 199.9, NEH + 0.14, -66.28); B(signBlue, 187, 9.72, -66.6, 199.9, 10.25, -65.75);
  for (let i = 0; i < 26; i++) kit.add(i % 2 ? signBlue : awn, new THREE.BoxGeometry(0.498, 0.05, 1.25).rotateX(0.32).translate(187.25 + i * 0.4985 - ox, 9.62, -65.72 - oz));
  if (look === 'screen') {
    const x0 = 200.2, x1 = 229.6, z = -66.2; B(signBlue, x0, NEH, z - 0.1, 220, 9.75, z); B(awn, 220, NEH + 0.3, z - 0.1, x1, 9.4, z);
    for (let x = x0; x <= x1 + 0.1; x += 2.45) { B(galv, x - 0.04, NEH, z + 0.02, x + 0.04, 10.5, z + 0.1); B(galv, x - 0.04, NEH, z + 1.2, x + 0.04, 10.3, z + 1.28); if (x + 2 < x1) bar(kit, galv, V(x - ox, 9.8, z + 1.24 - oz), V(x + 2.4 - ox, 10.35, z + 0.1 - oz), 0.05, 0.05); bar(kit, galv, V(x - ox, NEH + 0.4, z + 1.24 - oz), V(x - ox, 10.4, z + 0.06 - oz), 0.05, 0.05); }
    for (const [y, d] of [[10.45, 0.06], [9.75, 0.06], [10.25, 1.24], [8.9, 1.24]]) B(galv, x0, y, z + d - 0.03, x1, y + 0.06, z + d + 0.03);
  }
  const out = kit.group('Corner walkway');
  if (look === 'screen') {
    words(out, 'GT', 3.4, 2.1, '#b3a369', 206 - ox, 8.5, -66.14 - oz); words(out, 'RAMBLINWRECK.COM', 9.6, 1.05, '#c9ccd0', 214.9 - ox, 8.35, -66.14 - oz); words(out, 'GT', 3, 1.7, '#b3a369', 224.9 - ox, 8.4, -66.14 - oz);
    for (const [C, u, y, t] of [[F, L - 6.5, NEH, '118L'], [F, slant + 7, NEH, '119'], [F, slant * 0.5, NEH, '120'], [E, 5, 5.7, '121']]) { const q = C.at(u), b = plate('SECTION', t, 1.1, 1.1); b.position.set(q.x + q.nx * 0.06, y + 0.72, q.z + q.nz * 0.06); b.rotation.y = Math.atan2(q.nx, q.nz); out.add(b); }
  }
  return out;
}

// The Fanning Center on the Edge Center's ground, from the photographs of December 2024 to August 2025: no plan is published, so its
// depths and the number of its bays are by eye. With the navy ramp tower beside it
export function fanning(ox, oz, ground) {
  const kit = new Kit(), x0 = 222.5 - ox, x1 = 247.5 - ox, z0 = -123 - oz, z1 = -58 - oz, low = Math.min(ground(x0, z0), ground(x1, z0), ground(x1, z1)) - 0.5, B = (mat, a, y0, c, b, y1, d) => kit.box(mat, (a + b) / 2, (y0 + y1) / 2, (c + d) / 2, Math.abs(b - a), Math.abs(y1 - y0), Math.abs(d - c));
  // (the way up to the deck's cut end)
  const RX = 233 - ox, RZ = -51.5 - oz, rg = ground(RX, RZ);
  for (const a of [-3, 3]) for (const b of [-1.5, 1.5]) kit.box(steel, RX + a, (rg + 13) / 2, RZ + b, 0.3, 13 - rg + 0.4, 0.3);
  for (let y = rg + 2.6, k = 0; y < 13; y += 2.6, k++) { kit.box(steel, RX, y, RZ, 6.2, 0.25, 3.2); for (const h of [0.5, 1]) for (const b of [-1.5, 1.5]) kit.box(steel, RX, y + h, RZ + b, 6, 0.05, 0.05); bar(kit, steel, V(RX + (k % 2 ? 2.8 : -2.8), y - 2.5, RZ), V(RX + (k % 2 ? -2.8 : 2.8), y, RZ), 1.4, 0.14); }
  // brick bays along a front: M sets it (u along, out +z); a ground storey, then tall windows of four lights between piers up to y1
  const wall = (L, y0, y1, M, { bay = 5.4, w = 2.3, sill = 6.4, head = y1 - 2.6, ground: gf = true } = {}) => {
    const bx = (mat, u, a, v, uu, b, t) => kit.box(mat, u, (a + b) / 2, v, uu, b - a, t, M), m = Math.max(1, Math.round(L / bay)), q = L / m;
    bx(brick, L / 2, head, 0, L, y1 - 0.35, 0.6); bx(pier, L / 2, y1 - 0.35, 0.04, L + 0.1, y1, 0.85); if (gf) { bx(brick, L / 2, sill - 1.5, 0, L, sill, 0.6); bx(pier, L / 2, sill - 0.28, 0.06, L, sill, 0.7); }
    for (let i = 0; i < m; i++) {
      const c = q * (i + 0.5), side = (q - w) / 2; for (const s of [-1, 1]) bx(brick, c + s * (w + side) / 2, gf ? low : y0, 0, side, head, 0.6);
      if (!gf) bx(brick, c, y0, 0, w, sill, 0.6);
      for (const [a, b] of gf ? [[low, sill - 1.5], [sill, head]] : [[sill, head]]) { bx(glass, c, a, -0.22, w, b, 0.06); for (const k of [-0.5, 0, 0.5]) bx(iron, c + k * w, a, -0.14, k ? 0.1 : 0.06, b, 0.14); for (let y = a + 1.9; y < b - 0.8; y += 1.9) bx(iron, c, y, -0.14, w, y + 0.08, 0.12); }
    }
  };
  const X = (x) => x - ox, Z = (z) => z - oz, R = (t, x, z) => new THREE.Matrix4().makeRotationY(t).setPosition(X(x), 0, Z(z));
  // the north wing of two storeys; the block along Techwood Drive; the taller one at its south end with a row of windows more
  wall(27, low, 13.6, R(Math.PI, 232, -121), { bay: 4.6, sill: 7.4, head: 12.2 }); wall(15, low, 13.6, R(-Math.PI / 2, 205, -121), { bay: 5, sill: 7.4, head: 12.2 }); wall(7, low, 13.6, R(Math.PI / 2, 232, -114), { bay: 3.5, w: 1.9, sill: 7.4, head: 12.2 });
  B(roofing, X(205), 13, Z(-121), X(232), 13.3, Z(-104)); B(inside, X(205.6), low, Z(-120.4), X(231.4), 13, Z(-104));
  wall(15.5, low, 19.2, R(Math.PI, 247.5, -114), {}); wall(39, low, 19.2, R(Math.PI / 2, 247.5, -75), {}); B(inside, X(232.6), low, Z(-113.4), X(246.9), 18.6, Z(-58)); B(roofing, X(232), 18.6, Z(-114), X(247.5), 18.9, Z(-75)); B(brick, X(231.9), 13, Z(-114), X(232.4), 19.2, Z(-75));
  wall(17, low, 19.2, R(Math.PI / 2, 247.5, -58), {}); wall(17, 19.2, 27.5, R(Math.PI / 2, 247.5, -58), { bay: 4.2, w: 2, sill: 21.4, head: 25, ground: false }); wall(15.5, low, 19.2, R(0, 232, -58), {});
  B(brick, X(232), 19.2, Z(-58.6), X(247.4), 27.5, Z(-57.9)); B(brick, X(232), 19.2, Z(-75), X(247.4), 27.5, Z(-74.5)); B(brick, X(231.9), 19.2, Z(-75), X(232.4), 27.5, Z(-58)); B(roofing, X(232), 26.9, Z(-75), X(247.4), 27.2, Z(-58)); B(pier, X(231.8), 27.5, Z(-75.1), X(247.6), 27.75, Z(-57.8));
  // the middle, bowed toward the field: brick to 19.4 m with a row of windows, then glass set back under the timber roof
  B(inside, X(206), low, Z(-104), X(232), 19, Z(-70)); B(brick, X(205), low, Z(-104), X(205.5), 19.4, Z(-67)); B(brick, X(205), 13, Z(-104.4), X(232), 19.4, Z(-103.9)); B(roofing, X(205.5), 18.9, Z(-104), X(232), 19.1, Z(-68));
  const bow = []; for (let i = 0; i <= 10; i++) bow.push([X(205 + 2.7 * i), Z(-66 - 2.4 * (1 - (i / 5 - 1) ** 2))]); const F = course(bow), N = 8, q = F.L / N;
  F.put(kit, brick, 0, F.L, low, 15.9, 0, 0.5); F.put(kit, brick, 0, F.L, 18.1, 19.2, 0, 0.5); F.put(kit, pier, 0, F.L, 19.2, 19.5, 0.08, 0.7); F.put(kit, pier, 0, F.L, 15.6, 15.9, 0.06, 0.5);
  for (let i = 0; i < N; i++) { const c = q * (i + 0.5); F.put(kit, brick, c - q / 2, c - 1.1, 15.9, 18.1, 0, 0.5); F.put(kit, brick, c + 1.1, c + q / 2, 15.9, 18.1, 0, 0.5); F.put(kit, glass, c - 1.1, c + 1.1, 15.9, 18.1, -0.25, 0.06); F.put(kit, iron, c - 0.04, c + 0.04, 15.9, 18.1, -0.18, 0.1); }
  const G = course(bow.map(([x, z]) => [x, z - 3.6])); G.put(kit, glass, 0.6, G.L - 0.6, 19.2, 23.6, 0, 0.06); for (let u = 0.6; u < G.L; u += 1.5) G.put(kit, iron, u - 0.05, u + 0.05, 19.2, 23.6, 0.06, 0.1); G.put(kit, iron, 0.6, G.L - 0.6, 21.6, 21.7, 0.06, 0.1);
  B(glass, X(207), 19.1, Z(-104), X(231.5), 23.4, Z(-103.9));
  // the roof turns up at both ends, over a terrace on pale timber posts at the north; beams under it
  const up = (z) => { const e = Math.max(0, Math.abs(z + 90) - 9) / 14; return 23.6 + 2.1 * e * e; };
  for (let k = 0; k < 24; k++) {
    const a = -113 + 2.0 * k, b = a + 2.0, dy = up(b) - up(a), t = Math.atan2(dy, 2), cx = X(219.5), y = (up(a) + up(b)) / 2, z = Z((a + b) / 2), l = Math.hypot(2, dy) + 0.02;
    kit.add(paint, new THREE.BoxGeometry(31, 0.3, l).rotateX(-t).translate(cx, y + 0.42, z)); kit.add(wood, new THREE.BoxGeometry(30.6, 0.24, l).rotateX(-t).translate(cx, y + 0.14, z));
    if (k < 23) for (const u of [-14, -7, 0, 7, 14]) kit.add(wood, new THREE.BoxGeometry(0.3, 0.6, l).rotateX(-t).translate(cx + u, y - 0.25, z));
  }
  for (const x of [207, 215, 223, 231]) { kit.box(wood, X(x), 19.2, Z(-111), 0.45, 12.6, 0.45); const v = F.at(Math.min(F.L - 0.1, Math.max(0.1, (x - 205) * F.L / 27))); kit.add(pier, new THREE.CylinderGeometry(0.24, 0.24, 5.2, 12).translate(v.x - v.nx * 1.2, 21.9, v.z - v.nz * 1.2)); }
  B(lightBlock, X(206.5), 18.4, Z(-112), X(231.5), 19.1, Z(-104)); for (const y of [19.6, 20.1]) B(rail, X(206.5), y, Z(-112), X(231.5), y + 0.05, Z(-111.95));
  // the dark glass link to the deck's cut end
  B(glass, X(197.5), 5.5, Z(-92), X(205), 21.6, Z(-72)); for (let x = 197.5; x < 205.1; x += 1.5) for (const z of [-92.05, -71.95]) kit.box(iron, X(x), 13.6, Z(z), 0.09, 16.2, 0.12); for (const y of [5.5, 10, 14.4, 18.8, 21.6]) for (const z of [-92.05, -71.95]) kit.box(iron, X(201.2), y, Z(z), 7.6, 0.2, 0.14);
  return kit.group('Fanning Center');
}

// The names on the Beech gate and at Gate 8's ramp, as seen on 17 November 2012
export function techwoodNames(ox, oz, ground) {
  const out = new THREE.Group(), X = 247.7 - ox, m = 13.3 - oz, t = Math.PI / 2;
  words(out, 'BOBBY DODD STADIUM', 2.7, 0.2, '#3c3833', X + 0.89, 9.15, m, t); words(out, 'GRANT FIELD', 1.6, 0.2, '#3c3833', X + 0.89, 8.8, m, t); words(out, 'BEECH FAMILY GATE', 2.35, 0.24, '#c7a65d', X + 0.8, 5.85, m, t);
  for (const z of [6.9, 19.7]) { const b = plate('GATE', '9', 0.62, 0.8); b.position.set(X + 0.36, ground(X + 2, z - oz) + 2, z - oz); b.rotation.y = t; out.add(b); }
  out.name = 'Techwood Drive names'; return out;
}

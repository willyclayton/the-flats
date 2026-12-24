// The football field's paint in any year: lines, hash marks, numerals, end zones, midfield. One
// canvas, painted again when the year bar crosses into another look (FIELD below). What each look
// rests on is in evidence/grant-field/audit/g-field-all-years.md. u runs north, v east, in metres
// from the middle of the field.
import * as THREE from 'three';

const YD = 0.9144, HW = 24.384, HL = 54.864, EZ = 9.144;
const GOLD = '#c4a85a', NAVY = '#0b2a4a', WHITE = '#faf9f2';

// hash: distance in from each sideline; ticks: 'cross' (where the 5-yard lines meet the hash) or
// 'yard' (every yard, and by the sidelines); numbers: 'plain' | 'modern'; ends: the end zones;
// mid: 'four' (two GT, two ACC, none at midfield) | 'one' (GT at midfield)
export const FIELD = [
  { y: 1913 },
  { y: 1933, hash: 9.144, ticks: 'cross' },
  { y: 1938, hash: 13.716, ticks: 'cross' },
  { y: 1945, hash: 13.716, ticks: 'cross', numbers: 'plain', ends: 'diamonds' },     // aerial of 1 December 1945
  { y: 1947, hash: 16.256, ticks: 'cross', ends: 'diamonds' },                       // The Blue Print 1952
  { y: 1953, hash: 16.256, ticks: 'cross' },
  { y: 1956, hash: 16.256, ticks: 'yard' },                                          // (required from 1956)
  { y: 1964, hash: 16.256, ticks: 'yard', numbers: 'plain' },
  { y: 1993, hash: 18.288, ticks: 'yard', numbers: 'plain' },
  { y: 2002, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold' },         // (letters seen from 2006)
  { y: 2007, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'four' },
  { y: 2013, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'one' },
  { y: 2014, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'white', mid: 'one' },
  { y: 2018, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'navy', mid: 'one' },
  { y: 2020, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'edged', mid: 'one' },
  { y: 2024, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'dark', mid: 'one' },
];
export const fieldLook = (year) => FIELD.findLastIndex((f) => year >= f.y);

function paint(c, W, H, m, L) {
  const X = (u) => W / 2 + u * m, Y = (v) => H / 2 + v * m;
  const rect = (u0, v0, u1, v1) => c.fillRect(X(u0), Y(v0), (u1 - u0) * m, (v1 - v0) * m);
  c.clearRect(0, 0, W, H);
  // the mower's stripes, five yards wide
  for (let k = -12; k < 12; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,30,0,0.06)'; rect(k * 5 * YD, -HW, (k + 1) * 5 * YD, HW); }
  const words = (s, u, v, h, w, rot, layers) => {
    c.save(); c.translate(X(u), Y(v)); c.rotate(rot);
    c.font = `900 ${Math.round(h * m / 0.716)}px Arial, Helvetica, sans-serif`;       // (0.716: a capital's height in Arial)
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    if (w) c.scale(w * m / c.measureText(s).width, 1);
    for (const [style, edge] of layers) {
      if (edge) { c.strokeStyle = style; c.lineWidth = edge * m; c.strokeText(s, 0, h * m / 2); } else { c.fillStyle = style; c.fillText(s, 0, h * m / 2); }
    }
    c.restore();
  };
  // ------------------------------------------------------------ end zones and marks, under the lines
  for (const end of [-1, 1]) {
    const u0 = end < 0 ? -HL : HL - EZ;
    if (L.ends === 'diamonds') {
      // (crossed lines in both end zones: how many is not countable on the pictures)
      c.save(); c.beginPath(); c.rect(X(u0), Y(-HW), EZ * m, 2 * HW * m); c.clip();
      c.strokeStyle = 'rgba(250,250,245,0.9)'; c.lineWidth = 0.12 * m; c.beginPath();
      const d = 2 * HW / 15;
      for (let k = -4; k <= 19; k++) for (const s of [-1, 1]) { const v = -HW + k * d; c.moveTo(X(u0), Y(v)); c.lineTo(X(u0 + EZ), Y(v + s * EZ * 0.7)); }
      c.stroke(); c.restore();
    } else if (L.ends) {
      if (L.ends === 'dark') { c.fillStyle = '#112b48'; rect(u0, -HW, u0 + EZ, HW); }
      const layers = { gold: [[WHITE, 0.62], [NAVY, 0.36], [GOLD]], white: [[WHITE]], navy: [[GOLD, 0.6], [WHITE, 0.4], [NAVY]], edged: [[WHITE, 0.4], [GOLD]], dark: [[WHITE, 0.4], [GOLD]] }[L.ends];
      words('GEORGIA TECH', end * (HL - EZ / 2), 0, 4.9, 41, end * Math.PI / 2, layers);
    }
  }
  const mark = [[WHITE, 0.62], [NAVY, 0.36], [GOLD]];
  if (L.mid === 'one') words('GT', 0, 0, 7.4, 12, Math.PI, mark)          // (upright from the west stand);
  if (L.mid === 'four') {
    for (const s of [-1, 1]) {
      words('GT', s * 15 * YD, s * 10.5, 5, 8, Math.PI, mark);
      words('ACC', s * 25 * YD, -s * 10.5, 3.4, 8, Math.PI, mark);
    }
  }
  // ------------------------------------------------------------ the lines
  c.fillStyle = 'rgba(250,250,245,0.95)';
  const lw = 0.065;
  for (const s of [-1, 1]) {
    rect(-HL, s * HW - 0.1, HL, s * HW + 0.1); rect(s * HL - 0.1, -HW, s * HL + 0.1, HW);
  }
  for (let k = -10; k <= 10; k++) rect(k * 5 * YD - lw, -HW, k * 5 * YD + lw, HW);
  if (L.ticks) for (let k = -49; k <= 49; k++) {
    const u = k * YD;
    for (const s of [-1, 1]) {
      const v = s * (HW - L.hash);
      if (k % 5 === 0) { rect(u - 0.3, v - lw, u + 0.3, v + lw); continue; }          // (a cross on each 5-yard line)
      if (L.ticks !== 'yard') continue;
      rect(u - 0.05, s > 0 ? v : v - 0.61, u + 0.05, s > 0 ? v + 0.61 : v);
      const e = s * (HW - 0.1); rect(u - 0.05, Math.min(e, e - s * 0.61), u + 0.05, Math.max(e, e - s * 0.61));
    }
  }
  // ------------------------------------------------------------ numerals, every ten yards, upright to each sideline
  if (!L.numbers) return;
  const modern = L.numbers === 'modern', vn = HW - (modern ? 7.32 : 9.3);
  for (let k = 1; k <= 9; k++) {
    const n = k <= 5 ? k * 10 : (10 - k) * 10, u = (k * 10 - 50) * YD;
    for (const s of [-1, 1]) {
      // (the two digits stand either side of the line, 4 ft wide each)
      String(n).split('').forEach((d, i) => words(d, u + (i ? 1 : -1) * s * 0.85, s * vn, 1.83, 1.2, s < 0 ? Math.PI : 0, [[WHITE]]));
      if (modern && n < 50) {
        const g = k < 5 ? -1 : 1, a = u + g * 1.75;                                     // an arrow toward the nearer goal
        c.fillStyle = WHITE; c.beginPath(); c.moveTo(X(a), Y(s * vn - 0.23)); c.lineTo(X(a), Y(s * vn + 0.23)); c.lineTo(X(a + g * 0.9), Y(s * vn)); c.fill();
      }
    }
  }
}

// The mesh: a plane whose texture follows the year. `centre(year)` gives the middle of the field.
export function fieldPaint(centre, tilt = 0) {
  const W = 2048, m = W / 110, H = Math.round(49 * m);
  const mat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(110, H / m).rotateX(-Math.PI / 2), mat);
  mesh.name = 'Field paint'; mesh.renderOrder = 3; mesh.receiveShadow = true;
  let shown = -1;
  mesh.userData.field = true;
  mesh.userData.year = (year) => {
    const k = Math.max(0, fieldLook(year)), [x, y, z] = centre(year);
    mesh.position.set(x, y, z); mesh.rotation.y = Math.PI / 2 + (year >= 2002 ? tilt : 0);
    if (k === shown) return;
    shown = k;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    paint(cv.getContext('2d'), W, H, m, FIELD[k]);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    // (the canvas is let go once the picture is on the graphics card, and the last look's texture
    // with it: a phone holds one at a time)
    tex.onUpdate = () => { tex.onUpdate = null; cv.width = cv.height = 1; };
    mat.map?.dispose(); if (!mat.map) mat.needsUpdate = true; mat.map = tex;
  };
  return mesh;
}

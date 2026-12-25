// Football players, officials and the men on the sidelines: the same real bodies as the crowd's (humans.js), padded and
// kitted in the shader, on the same skeleton, moved by motion.js.
import * as THREE from 'three';
import { shape, FT } from './humans.js';
import { P, W, solve } from './motion.js';

// ------------------------------------------------------------------ dress --
let atlas = null;
function numerals() {
  if (atlas) return atlas;
  const c = document.createElement('canvas'); c.width = 1408; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'miter'; g.miterLimit = 3;
  // (block numerals, drawn: cut corners, one weight. red: the figure; green: with its edge)
  const S = { 0: ['abcdefa'], 1: ['hbc', 'ig'], 2: ['fabjked'], 3: ['fabcde', 'kj'], 4: ['fkj', 'bc'], 5: ['bafkjcde'], 6: ['bafedcjk'], 7: ['fabl'], 8: ['abcdefa', 'kj'], 9: ['cbafkj', 'cde'] };
  const X0 = 26, X1 = 102, Y0 = 26, Y1 = 166, YM = 96, Z = 20;
  const D = {
    0: [[X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0]], 1: [[40, Y0 + 14, 64, Y0, 64, Y1], [36, Y1, 92, Y1]],
    2: [[X0, Y0 + 30, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, YM - 14, X0, Y1, X1 + 6, Y1]], 3: [[X0, Y0 + 28, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, YM - 14, X1 - 14, YM, X1, YM + 14, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, Y1 - 28], [52, YM, X1 - 14, YM]],
    4: [[84, Y1 + 8, 84, Y0, X0, YM + 24, X1 + 10, YM + 24]], 5: [[X1 + 4, Y0, X0, Y0, X0, YM - 12, X1 - Z, YM - 12, X1, YM + 8, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, Y1 - 28]],
    6: [[X1, Y0 + 28, X1, Y0 + Z, X1 - Z, Y0, X0 + Z, Y0, X0, Y0 + Z, X0, Y1 - Z, X0 + Z, Y1, X1 - Z, Y1, X1, Y1 - Z, X1, YM + 8, X1 - Z, YM - 10, X0, YM - 10]], 7: [[X0 - 6, Y0, X1, Y0, X1, Y0 + 14, 56, Y1 + 8]],
    8: [[X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, YM - 14, X1 - 14, YM, X1, YM + 14, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, YM + 14, X0 + 14, YM, X0, YM - 14, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0], [X0 + 14, YM, X1 - 14, YM]],
    9: [[X0, Y1 - 28, X0, Y1 - Z, X0 + Z, Y1, X1 - Z, Y1, X1, Y1 - Z, X1, Y0 + Z, X1 - Z, Y0, X0 + Z, Y0, X0, Y0 + Z, X0, YM - 8, X0 + Z, YM + 10, X1, YM + 10]] };
  for (const [w, col] of [[44, '#0f0'], [26, '#ff0']]) { g.lineWidth = w; g.strokeStyle = col; for (const n in D) for (const l of D[n]) { g.beginPath(); for (let i = 0; i < l.length; i += 2) g[i ? 'lineTo' : 'moveTo'](n * 128 + l[i], l[i + 1]); g.stroke(); } }
  // the interlocking GT of the helmet, as the field's: a block T through a G
  for (const [w, col] of [[30, '#0f0'], [17, '#ff0']]) { g.lineWidth = w; g.strokeStyle = col; const x = 1280; for (const l of [[x + 100, 62, x + 84, 42, x + 40, 42, x + 22, 62, x + 22, 124, x + 40, 144, x + 74, 144, x + 74, 104, x + 52, 104], [x + 50, 78, x + 118, 78], [x + 96, 78, x + 96, 156]]) { g.beginPath(); for (let i = 0; i < l.length; i += 2) g[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1]); g.stroke(); } }
  atlas = new THREE.CanvasTexture(c); atlas.flipY = false; atlas.anisotropy = 8; atlas.generateMipmaps = true;
  return atlas;
}
// regions of what is added: 10 the shell, 11 the cage, 12 the chinstrap and pads, 13 what is carried
function helmet(kind) {
  const pos = [], nrm = [], reg = [], idx = [], add = (g, r) => { const b = pos.length / 3; pos.push(...g.attributes.position.array); nrm.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) reg.push(r); if (g.index) for (const i of g.index.array) idx.push(i + b); else for (let i = 0; i < g.attributes.position.count; i++) idx.push(i + b); };
  if (kind === 'none') return null;
  const old = kind === 'leather', rx = old ? 0.37 : 0.415, ry = old ? 0.42 : 0.45, rz = old ? 0.43 : 0.485, C = [0, 2.72, 0.135], U = 40, V = 26;
  const sp = new THREE.SphereGeometry(1, U, V), p = sp.attributes.position, keep = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const lo = Math.max(0, -y);
    // (fuller behind and at the ears, flat below)
    x *= 1 - 0.1 * lo; if (z < 0) z *= 1 + 0.06 * (1 - lo); y = y < 0 ? Math.max(y, -0.93) : y;
    p.setXYZ(i, C[0] + x * rx, C[1] + y * ry, C[2] + z * rz);
  }
  sp.computeVertexNormals();
  const ix = sp.index.array;
  for (let t = 0; t < ix.length; t += 3) {
    let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += (p.getX(ix[t + k]) - C[0]) / 3; y += (p.getY(ix[t + k]) - C[1]) / 3; z += (p.getZ(ix[t + k]) - C[2]) / 3; }
    // the face: open under the brow, back to the ears, lower at the jaw; the neck open below
    const brow = old ? 0.13 : 0.1, face = z > (old ? 0.08 : 0.17) + Math.max(0, -y - 0.12) * -0.15 && y < brow + (z - 0.4) * 0.15, neck = y < (z > -0.05 ? (old ? -0.3 : -0.37) : -0.28);
    if (!face && !neck) keep.push(ix[t], ix[t + 1], ix[t + 2]);
  }
  sp.setIndex(keep); add(sp, 10);
  const tube = (pts, r, g = 11) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 18, r, 6), g);
  if (kind === 'cage' || kind === 'bars1' || kind === 'bars2') {
    const bar = (y, d, w = 0.375, r = 0.02) => tube([[-w, y + 0.02, 0.34], [-w * 0.86, y, 0.56], [-0.13, y, d], [0.13, y, d], [w * 0.86, y, 0.56], [w, y + 0.02, 0.34]], r);
    if (kind === 'bars1') bar(2.5, 0.76, 0.385, 0.028);
    else if (kind === 'bars2') { bar(2.56, 0.77, 0.385, 0.025); bar(2.43, 0.76, 0.375, 0.025); }
    else {
      bar(2.66, 0.75); bar(2.53, 0.79); bar(2.41, 0.77, 0.35);
      for (const s of [-1, 1]) { tube([[s * 0.13, 2.67, 0.75], [s * 0.135, 2.53, 0.79], [s * 0.11, 2.4, 0.775]], 0.018); tube([[s * 0.33, 2.82, 0.44], [s * 0.345, 2.66, 0.545], [s * 0.3, 2.4, 0.58]], 0.018); }
    }
  }
  for (const s of [-1, 1]) tube([[s * 0.36, 2.52, 0.2], [s * 0.26, 2.34, 0.4], [s * 0.04, 2.27, 0.56]], 0.022, 12);
  return { pos, nrm, reg, idx };
}
function tray() {
  const g = new THREE.BoxGeometry(1.7, 0.5, 1.0).toNonIndexed().translate(0, 0.62, 1.05), n = g.attributes.position.count;
  const pos = [...g.attributes.position.array], nrm = [...g.attributes.normal.array], idx = [...Array(n).keys()], reg = Array(n).fill(13);
  for (let i = 0; i < 12; i++) { const c = new THREE.CylinderGeometry(0.11, 0.09, 0.42, 7).toNonIndexed().translate(-0.6 + (i % 4) * 0.4, 1.0, 0.75 + Math.floor(i / 4) * 0.3), b = pos.length / 3; pos.push(...c.attributes.position.array); nrm.push(...c.attributes.normal.array); for (let k = 0; k < c.attributes.position.count; k++) { idx.push(b + k); reg.push(14); } }
  return { pos, nrm, reg, idx };
}
const built = new Map();
function figure(body, head, lod, kind) {
  const key = [body, head, lod, kind].join('|'), hit = built.get(key); if (hit) return hit;
  const A = [shape(body, lod), shape(head, lod)], X = [kind === 'tray' ? tray() : helmet(kind)].filter(Boolean), hat = kind === 'cap' ? shape('hat.m.cap', lod) : null; if (hat) A.push(hat);
  let n = 0, t = 0; for (const s of A) { n += s.position.count; t += s.index.count; } for (const x of X) { n += x.pos.length / 3; t += x.idx.length; }
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), bone = new Uint8Array(n * 4), wgt = new Float32Array(n * 4), idx = new (n > 65535 ? Uint32Array : Uint16Array)(t); let b = 0, q = 0;
  A.forEach((s, w) => {
    const c = s.position.count; pos.set(s.position.array, b * 3);
    for (let i = 0; i < c; i++) { for (let k = 0; k < 3; k++) nrm[(b + i) * 3 + k] = s.normal.getComponent(i, k); for (let k = 0; k < 4; k++) { bone[(b + i) * 4 + k] = s.aBone.array[i * 4 + k]; wgt[(b + i) * 4 + k] = s.aWgt.array[i * 4 + k] / 255; } }
    for (let i = 0; i < s.index.count; i++) idx[q++] = s.index.array[i] + b;
    b += c;
  });
  for (const x of X) {
    const c = x.pos.length / 3; pos.set(x.pos, b * 3); nrm.set(x.nrm, b * 3);
    for (let i = 0; i < c; i++) { const o = (b + i) * 4; bone[o] = x.reg[i] > 12.5 ? 2 : 4; bone[o + 3] = x.reg[i]; wgt[o] = 1; wgt[o + 3] = 1; }
    for (const i of x.idx) idx[q++] = i + b; b += c;
  }
  const g = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nrm, 3), aBone: new THREE.BufferAttribute(bone, 4), aWgt: new THREE.BufferAttribute(wgt, 4), index: new THREE.BufferAttribute(idx, 1), tris: t / 3 };
  built.set(key, g); return g;
}
const col = (h) => new THREE.Color(h ?? '#888');
const SKIN = /* glsl */`
uniform highp sampler2D uJoints; uniform float uPads, uHelm; attribute vec4 aBone, aWgt; attribute vec4 iWho;
void body(inout vec3 p, inout vec3 n, vec3 r) {
  float reg = aBone.w;
  if (uPads > 0.01 && reg < 0.5) {
    // shoulder pads under the jersey: square and deep at the shoulders, thinning to the ribs
    float hi = smoothstep(0.95, 1.75, r.y), sh = smoothstep(0.28, 0.62, abs(r.x)) * smoothstep(1.35, 1.95, r.y);
    p += n * uPads * (0.035 + 0.11 * hi); p.y += uPads * 0.13 * sh; p.x += sign(r.x) * uPads * 0.17 * sh * (1.0 - smoothstep(0.75, 1.05, abs(r.x)));
  }
  // (and tucked in at the belt)
  if (uPads > 0.01 && reg < 0.5 && r.y < 1.1) { float t = smoothstep(1.1, 0.5, r.y); p.x *= 1.0 - 0.13 * t; p.z = mix(p.z, 0.06 + (p.z - 0.06) * 0.84, t); float u = smoothstep(0.66, 0.5, r.y); p.x *= 1.0 - 0.16 * u; p.z = mix(p.z, 0.04 + (p.z - 0.04) * 0.82, u); }
  if (uPads > 0.01 && reg > 2.5 && reg < 3.5 && r.y > 0.2) p.xz += normalize(n.xz + 1e-4) * 0.045;
  if (reg > 2.5 && reg < 3.5 && uPads > 0.01) {
    // breeches drawn close to the leg, with the thigh and knee pads in them
    float s = sign(r.x), t = clamp((0.3676 - r.y) / 1.38, 0.0, 1.0), u = clamp((-1.012 - r.y) / 1.437, 0.0, 1.0);
    vec2 ax = r.y > -1.012 ? mix(vec2(0.3634, -0.0124), vec2(0.5008, 0.0995), t) : mix(vec2(0.5008, 0.0995), vec2(0.6352, 0.0533), u);
    float leg = smoothstep(0.15, -0.35, r.y); vec2 off = vec2(abs(p.x), p.z) - ax; float len = length(off);
    float want = mix(len, min(len, mix(0.33, r.y > -1.012 ? 0.235 : mix(0.225, 0.15, smoothstep(0.35, 1.0, u)), smoothstep(0.0, 1.0, t))), leg);
    off *= want / max(len, 0.001); off.y += 0.055 * smoothstep(0.25, 0.0, abs(r.y + 0.42)) * step(0.0, off.y) + 0.05 * smoothstep(0.2, 0.0, abs(r.y + 1.02)) * step(0.0, off.y);
    p.x = s * (ax.x + off.x); p.z = ax.y + off.y;
  }
  if (reg > 3.5 && reg < 4.5 && uHelm > 0.5) p = vec3(0.0, 2.7, 0.14);        // (hair under the helmet)
  vec4 A = vec4(0.0), B = A, C = A; int y = int(iWho.x + 0.5);
  for (int i = 0; i < 3; i++) { float w = aWgt[i]; if (w <= 0.0) continue; int x = int(aBone[i] + 0.5) * 3; A += w * texelFetch(uJoints, ivec2(x, y), 0); B += w * texelFetch(uJoints, ivec2(x + 1, y), 0); C += w * texelFetch(uJoints, ivec2(x + 2, y), 0); }
  n = vec3(dot(A.xyz, n), dot(B.xyz, n), dot(C.xyz, n)); vec4 v = vec4(p, 1.0); p = vec3(dot(A, v), dot(B, v), dot(C, v));
}`;
const paint = /* glsl */`
uniform vec3 kShell, kShell2, kMask, kJersey, kNum, kEdge, kSleeve, kPants, kSide, kSock, kSock2, kShoe, kGlove; uniform vec4 kHow, kHow2; uniform sampler2D uNum;
varying vec3 vR; varying vec4 vWho, vReg; varying vec3 vSkin;
float digit(vec2 q, float d, out float edge) { edge = 0.0; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 0.0; vec2 uv = vec2((d + q.x) / 11.0, q.y); vec4 t = textureGrad(uNum, uv, dFdx(q) / vec2(11.0, 1.0), dFdy(q) / vec2(11.0, 1.0)); edge = smoothstep(0.35, 0.65, t.g); return smoothstep(0.35, 0.65, t.r); }
float number(vec2 q, float w, float h, float n, out float edge) {     // q from the middle of the number, feet
  float two = step(9.5, n), e; q.y = q.y / h + 0.5; edge = 0.0;
  if (two < 0.5) { return digit(vec2(q.x / w + 0.5, q.y), n, edge); }
  float left = q.x < 0.0 ? 1.0 : 0.0, d = left > 0.5 ? floor(n / 10.0) : mod(n, 10.0); return digit(vec2(q.x / w + (left > 0.5 ? 1.0 : 0.0), q.y), d, edge);
}
float cloth(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7)), dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7)), dot(i + 1.0, vec2(127.1, 311.7)))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
vec3 dressed(out float rough, out float metal) {
  vec3 r = vR; float reg = floor(vReg.x + 0.5), bone = vReg.y, e; rough = 0.86;
  if (kHow2.w < 0.5 && (reg < 0.5 && r.y < 0.44 || reg > 2.5 && reg < 3.5 && r.y > 0.6)) discard; metal = 0.0; vec3 c = kJersey;
  float arm = vReg.z;
  if (reg < 0.5 || (reg < 1.5 && arm > 0.02)) {
    // the jersey, and as much of the arm as its sleeve covers
    float out1 = length(vec2(abs(r.x) - 0.6137, r.y - 1.8997)); bool skinArm = reg > 0.5 && out1 > kHow.x;
    if (skinArm) { c = vSkin; rough = 0.5; if (vReg.w > 0.5 && kHow2.x > 0.5) { c = kGlove; rough = 0.6; } }
    else {
      if (kHow.y > 0.5 && kHow.y < 3.5) { float s = (kHow.x < 0.75 ? 0.5 : kHow.x - 0.28) , w = 0.055; for (float i = 0.0; i < kHow.y; i++) c = mix(c, kSleeve, step(abs(out1 - s + i * 0.13), w * 0.5) * step(0.3, abs(r.x) - 0.3)); }
      if (kHow.y > 3.5) c = mix(kJersey, kSleeve, step(0.5, fract(r.x * 4.2 + 0.25)));      // (an official's stripes)
      if (kHow.z > 0.5 && vWho.z >= 0.0) {
        bool front = r.z > 0.12; float n = floor(vWho.z + 0.5), k = number(vec2(front ? r.x : -r.x, (front ? 1.42 : 1.4) - r.y) , front ? 0.32 : 0.35, front ? 0.74 : 0.86, n, e);
        if (abs(r.x) < 0.52 && r.y < 1.95 && (front || kHow.z > 1.5 || true)) c = mix(mix(c, kEdge, e * step(0.5, kHow.w)), kNum, k);
        if (kHow.z > 2.5 && abs(r.x) > 0.5) { float k2 = number(vec2((r.z - 0.09) * sign(r.x) * -1.0, 1.72 - r.y), 0.15, 0.34, n, e); c = mix(c, kNum, k2); }
      }
      c *= 0.9 + 0.16 * cloth(r.xy * vec2(5.0, 2.2) + r.z * 3.0);
    }
  } else if (reg < 1.5) { c = vSkin; rough = 0.48; }
  else if (reg < 2.5) { c = kShell; }
  else if (reg < 3.5) {
    c = kPants; float side = smoothstep(0.17, 0.11, abs(r.z - 0.04 - (0.35 - r.y) * 0.04)) * step(0.3634 + max(0.35 - r.y, 0.0) * 0.1, abs(r.x));
    c = mix(c, kSide, side * step(0.5, kHow2.y)); rough = 0.6;
    if (kHow2.w < 0.5) { float k = -1.15; if (r.y < k) { c = kSock; rough = 0.9; if (kHow2.z > 0.5) { float q = (k - r.y); for (float i = 0.0; i < kHow2.z; i++) c = mix(c, kSock2, step(abs(q - 0.35 - i * 0.2), 0.05)); } } if (r.y > 0.49) { c = vec3(0.035); rough = 0.4; } }
    c *= 0.92 + 0.12 * cloth(r.xy * vec2(6.0, 3.0));
  } else if (reg < 4.5) { c = vec3(0.05, 0.035, 0.025); rough = 0.6; } else if (reg < 5.5) { c = vec3(0.35, 0.3, 0.27); rough = 0.3; }
  else if (reg < 7.5) { c = kShoe; rough = 0.45; if (r.y < -2.62) c = vec3(0.05); }
  else if (reg < 10.5) {
    c = kShell; rough = uShine; 
    float s = abs(r.x); if (uStripe > 0.5) c = mix(c, kShell2, uStripe < 1.5 ? step(s, 0.045) : step(s, 0.075) * step(0.03, s));
    if (uLeather > 0.5) { float a = atan(r.x, r.z - 0.135); c *= 1.0 - 0.5 * smoothstep(0.03, 0.0, abs(r.x)) - 0.4 * smoothstep(0.03, 0.0, abs(r.z - 0.135)); c *= 0.75 + 0.5 * cloth(r.xz * 9.0 + r.y * 5.0); }
    if (uDecal > 0.5 && s > 0.2) { float k = digit(vec2((r.z - 0.12) * -sign(r.x) / 0.36 * -1.0 + 0.5, (2.8 - r.y) / 0.5 + 0.5), 10.0, e); c = mix(mix(c, kDecal2, e), kDecal, k); }
  } else if (reg < 11.5) { c = kMask; rough = 0.35; } else if (reg < 12.5) { c = vec3(0.75); rough = 0.6; }
  else if (reg < 13.5) { c = kShell2; rough = 0.5; } else c = vec3(0.6, 0.08, 0.05);
  return c;
}`;
function clothes(k) {
  const U = { uJoints: { value: null }, uPads: { value: k.pads ?? 1 }, uHelm: { value: k.helmet && k.helmet !== 'none' && k.helmet !== 'cap' && k.helmet !== 'tray' ? 1 : 0 }, uNum: { value: numerals() }, uShine: { value: k.helmet === 'leather' ? 0.62 : 0.16 }, uStripe: { value: k.stripe ? k.stripes ?? 1 : 0 }, uLeather: { value: k.helmet === 'leather' ? 1 : 0 }, uDecal: { value: k.decal ? 1 : 0 }, kDecal: { value: col(k.decal) }, kDecal2: { value: col(k.decalEdge ?? k.decal) },
    kShell: { value: col(k.shell) }, kShell2: { value: col(k.stripe ?? k.shell) }, kMask: { value: col(k.mask) }, kJersey: { value: col(k.jersey) }, kNum: { value: col(k.num) }, kEdge: { value: col(k.edge ?? k.num) }, kSleeve: { value: col(k.bands ?? k.jersey) }, kPants: { value: col(k.pants) }, kSide: { value: col(k.side ?? k.pants) }, kSock: { value: col(k.socks) }, kSock2: { value: col(k.hoops ?? k.socks) }, kShoe: { value: col(k.shoes ?? '#17171a') }, kGlove: { value: col(k.gloves) },
    // (how far down the arm the sleeve comes, feet; its bands; numbers: 1 back, 2 and front, 3 and shoulders; an edge to them)
    kHow: { value: new THREE.Vector4(k.sleeve ?? 0.62, k.official ? 4 : k.bands ? k.nBands ?? 2 : 0, k.num ? k.numbers ?? 2 : 0, k.edge ? 1 : 0) }, kHow2: { value: new THREE.Vector4(k.gloves ? 1 : 0, k.side ? 1 : 0, k.hoops ? k.nHoops ?? 2 : 0, k.long ? 1 : 0) } };
  const uni = (sh) => Object.assign(sh.uniforms, U);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    uni(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 iSkin; varying vec3 vR, vSkin; varying vec4 vWho, vReg;\n' + SKIN)
      .replace('#include <beginnormal_vertex>', `vec3 hp = position, objectNormal = normal; vR = position; vWho = iWho; vSkin = iSkin; float ra = 0.0, rh = 0.0; for (int i = 0; i < 3; i++) { float b = aBone[i]; if (b > 6.5 && b < 12.5) ra += aWgt[i]; if (b > 10.5 && b < 12.5) rh += aWgt[i]; }
        vReg = vec4(aBone.w, aBone.x, ra, rh); vAo2 = aWgt.w; body(hp, objectNormal, position);`).replace('varying vec3 vR,', 'varying float vAo2; varying vec3 vR,')
      .replace('#include <begin_vertex>', 'vec3 transformed = hp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uShine, uStripe, uLeather, uDecal; uniform vec3 kDecal, kDecal2; varying float vAo2;\n' + paint)
      .replace('#include <map_fragment>', 'float pr, pm; diffuseColor.rgb = dressed(pr, pm);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pr;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat ha = clamp(vAo2 * 1.12, 0.0, 1.0); reflectedLight.indirectDiffuse *= mix(0.25, 1.1, ha); reflectedLight.directDiffuse *= mix(0.65, 1.0, ha);');
  };
  m.customProgramCacheKey = () => 'gt-player-1';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  depth.onBeforeCompile = (sh) => { uni(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + SKIN).replace('#include <begin_vertex>', 'vec3 transformed = position, hn = vec3(0.0, 1.0, 0.0); body(transformed, hn, position);'); };
  depth.customProgramCacheKey = () => 'gt-player-depth-1';
  return { m, depth, U };
}
const _x = new THREE.Vector3(), E = new THREE.Euler();
const SKINS = ['#8d6047', '#6d4530', '#4b2f22', '#a9785b', '#c0906f', '#5b3a2a'].map((h) => new THREE.Color(h));

// a side in one dress. who: [{ num, skin 0..1, big 0..1 }]
export class Side {
  constructor(parent, kit, who, { shadow = true, tall = 6.1 } = {}) {
    this.n = who.length; this.who = who; this.parent = parent; this.tall = tall; this.a = new Float32Array(W * 4 * this.n);
    this.tex = new THREE.DataTexture(this.a, W, this.n, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    const { m, depth, U } = clothes(kit); U.uJoints.value = this.tex; this.mats = [m, depth];
    // (two builds, two distances)
    this.sets = [0, 1].flatMap((big) => [0, 1].map((lod) => {
      const s = figure(kit.body ?? (big && !kit.slim ? 'body.mBig' : 'body.mTee'), kit.head ?? (big ? 'head.m0' : 'head.m3'), lod, kit.helmet ?? 'none'), g = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'aBone', 'aWgt']) g.setAttribute(k, s[k]); g.setIndex(s.index);
      g.setAttribute('iWho', new THREE.InstancedBufferAttribute(new Float32Array(this.n * 4), 4)); g.setAttribute('iSkin', new THREE.InstancedBufferAttribute(new Float32Array(this.n * 3), 3));
      const q = new THREE.InstancedMesh(g, m, this.n); q.customDepthMaterial = depth; q.castShadow = shadow; q.receiveShadow = true; q.frustumCulled = false; q.raycast = () => {}; q.matrixAutoUpdate = false; q.name = 'player'; q.count = 0; parent.add(q);
      return { q, big, lod };
    }));
    this.hands = who.map(() => [new THREE.Vector3(), new THREE.Vector3()]); this.M = who.map(() => new THREE.Matrix4());
  }
  // one of them: his pose, where he stands (world), which way he looks (0: +z)
  set(i, v, x, y, z, yaw) {
    solve(v, this.a, i * W * 4, this.hands[i]);
    const w = this.who[i], s = FT * (w.tall ?? this.tall) / 5.85, b = 1 + 0.16 * (w.big ?? 0), m = this.M[i];
    m.makeRotationFromEuler(E.set(v[P.tp], yaw, v[P.tr], 'YXZ')).scale(_x.set(s * b, s, s * b)).setPosition(x, y + v[P.up] * s, z);
    for (const h of this.hands[i]) h.applyMatrix4(m);
  }
  // draw: those nearer than `near` in full
  end(eye, near) {
    for (const s of this.sets) s.k = 0;
    this.who.forEach((w, i) => {
      if (w.off) return;
      const m = this.M[i], e = m.elements, lod = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z) < near ? 0 : 1, big = (w.big ?? 0) > 0.5 ? 1 : 0, s = this.sets[big * 2 + lod], k = s.k++;
      s.q.setMatrixAt(k, m); s.q.geometry.attributes.iWho.setXYZW(k, i, 0, w.num ?? -1, 0); const c = SKINS[Math.floor((w.skin ?? 0.5) * 5.99)]; s.q.geometry.attributes.iSkin.setXYZ(k, c.r, c.g, c.b);
    });
    for (const s of this.sets) { s.q.count = s.k; s.q.visible = s.k > 0; if (s.k) { s.q.instanceMatrix.needsUpdate = true; s.q.geometry.attributes.iWho.needsUpdate = true; s.q.geometry.attributes.iSkin.needsUpdate = true; } }
    this.tex.needsUpdate = true;
  }
  dispose() { for (const s of this.sets) { this.parent.remove(s.q); s.q.dispose(); for (const k of ['position', 'normal', 'aBone', 'aWgt']) s.q.geometry.deleteAttribute(k); s.q.geometry.setIndex(null); s.q.geometry.dispose(); } this.tex.dispose(); this.mats.forEach((m) => m.dispose()); }
}

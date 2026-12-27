// Football players, officials and the men on the sidelines: bodies and gear from gear.js, dressed here in the shader (cloth, folds,
// numerals, skin, leather, dirt), on the skeleton of humans.js, moved by motion.js.
import * as THREE from 'three';
import { FT, peopleData } from './humans.js';
import { P, W, solve } from './motion.js';
import { R, collarTop, body, headOf, visor, woman } from './gear.js';

export const FLOOD = { value: 0 };   // how much the floodlights give (main.js)

// -------------------------------------------------------------- pictures --
// Block numerals, the helmet's interlocking GT (its shape after the photographs of 1978 and 1993: a round G, whose bar is the
// left arm of a lower T) and the word of the plate at the brow. Red: the figure; green: with its edge.
let atlas = null;
const CELL = 144, AW = 2048, AH = 256;
function numerals() {
  if (atlas) return atlas;
  const c = document.createElement('canvas'); c.width = AW; c.height = AH; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, AW, AH); g.lineJoin = 'miter'; g.miterLimit = 3; g.lineCap = 'butt';
  const X0 = 32, X1 = 112, Y0 = 34, Y1 = 222, YM = 128, Z = 22;
  const D = {
    0: [[X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0]], 1: [[44, Y0 + 22, 74, Y0 + 2, 74, Y1], [40, Y1, 108, Y1]],
    2: [[X0, Y0 + 44, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, YM - 14, X0, Y1 - 18, X0, Y1, X1 + 15, Y1]], 3: [[X0, Y0 + 44, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, YM - 16, X1 - 16, YM, X1, YM + 16, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, Y1 - 44], [56, YM, X1 - 14, YM]],
    4: [[92, Y1 + 16, 92, Y0 - 4, X0 + 2, YM + 42, X1 + 18, YM + 42]], 5: [[X1 + 10, Y0, X0, Y0, X0, YM - 14, X1 - Z, YM - 14, X1, YM + 8, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, Y1 - 44]],
    6: [[X1, Y0 + 44, X1, Y0 + Z, X1 - Z, Y0, X0 + Z, Y0, X0, Y0 + Z, X0, Y1 - Z, X0 + Z, Y1, X1 - Z, Y1, X1, Y1 - Z, X1, YM + 10, X1 - Z, YM - 12, X0, YM - 12]], 7: [[X0 - 14, Y0, X1, Y0, X1, Y0 + 20, 62, Y1 + 16]],
    8: [[X0 + Z, Y0, X1 - Z, Y0, X1, Y0 + Z, X1, YM - 18, X1 - 18, YM, X1, YM + 18, X1, Y1 - Z, X1 - Z, Y1, X0 + Z, Y1, X0, Y1 - Z, X0, YM + 18, X0 + 18, YM, X0, YM - 18, X0, Y0 + Z, X0 + Z, Y0, X1 - Z, Y0], [X0 + 14, YM, X1 - 14, YM]],
    9: [[X0, Y1 - 44, X0, Y1 - Z, X0 + Z, Y1, X1 - Z, Y1, X1, Y1 - Z, X1, Y0 + Z, X1 - Z, Y0, X0 + Z, Y0, X0, Y0 + Z, X0, YM - 10, X0 + Z, YM + 12, X1, YM + 12]] };
  const line = (l) => { g.beginPath(); for (let i = 0; i < l.length; i += 2) g[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1]); g.stroke(); };
  for (const [w, col] of [[56, '#0f0'], [39, '#ff0']]) { g.lineWidth = w; g.strokeStyle = col; for (const n in D) for (const l of D[n]) { g.save(); g.beginPath(); g.rect(n * CELL, 0, CELL, AH); g.clip(); g.translate(n * CELL, 0); line(l); g.restore(); } }
  const x = 10 * CELL;
  for (const [w, col] of [[15, '#0f0'], [0, '#ff0']]) {
    g.strokeStyle = g.fillStyle = col; g.lineWidth = 34 + w; g.beginPath(); g.ellipse(x + 118, 128, 78, 88, 0, -0.62, 0.62, true); g.stroke();
    const box = (a, b, c2, d) => g.fillRect(x + a - w / 2, b - w / 2, c2 - a + w, d - b + w); box(166, 26, 194, 92); box(176, 122, 196, 186);                              // (the G's horn and its upright)
    box(122, 112, 288, 140); box(122, 112, 140, 164); box(270, 112, 288, 164); box(204, 112, 236, 236); box(180, 210, 260, 236);      // (the T: its arms, their ends, its stem, its foot)
  }
  g.font = '900 104px "Arial Black", Arial, "Liberation Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff0'; g.fillText('TECH', x + 304 + 152, 132, 270);
  atlas = new THREE.CanvasTexture(c); atlas.flipY = false; atlas.anisotropy = 8; atlas.generateMipmaps = true; return atlas;
}
// How cloth lies: two pictures that repeat. In the first the slopes of folds that run across (red, green) and down (blue, alpha); in
// the second how high those are, broad blotches, and a fine grain.
let folds = null;
function cloths(N) {
  if (folds) return folds;
  const h = (x, y, s) => { const a = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return a - Math.floor(a); };
  const noise = (u, v, a, b, s) => { const x = u * a, y = v * b, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, p = f * f * f * (f * (f * 6 - 15) + 10), q = g * g * g * (g * (g * 6 - 15) + 10), m = (k, n) => ((k % n) + n) % n; const A = h(m(i, a), m(j, b), s), B = h(m(i + 1, a), m(j, b), s), C = h(m(i, a), m(j + 1, b), s), D = h(m(i + 1, a), m(j + 1, b), s); return (A + (B - A) * p) * (1 - q) + (C + (D - C) * p) * q; };
  // (long folds side by side, wandering, now deep and now smoothed out, with finer ones between)
  const run = (u, v, n, w, s) => { const c = 0.5 + 0.5 * Math.cos(2 * Math.PI * (v * n + w * (noise(u, v, 2, 3, s) - 0.5) + 0.35 * w * (noise(u, v, 5, 6, s + 5) - 0.5))); return Math.pow(c, 1.7); };
  const fold = (u, v, s) => { const a = Math.max(0, Math.min(1, (noise(u, v, 3, 4, s + 9) - 0.36) * 3)), b = Math.max(0, Math.min(1, (noise(u, v, 4, 5, s + 11) - 0.4) * 3)); return run(u, v, 3, 3.4, s) * (0.12 + 0.95 * a) + 0.3 * run(u, v, 7, 5, s + 1) * b + 0.3 * noise(u, v, 4, 9, s + 2); };
  const H = new Float32Array(N * N), V = new Float32Array(N * N), a = new Uint8Array(N * N * 4), b = new Uint8Array(N * N * 4), at = (A, i, j) => A[((j + N) % N) * N + ((i + N) % N)];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { H[j * N + i] = fold(i / N, j / N, 1); V[j * N + i] = fold(j / N, i / N, 20); }
  const k = N / 256 * 17, e = (x) => Math.max(0, Math.min(255, Math.round(127.5 + x * k * 127.5 / 4)));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = (j * N + i) * 4, d = (A, x, y) => at(A, i + x, j + y) - at(A, i - x, j - y), u = i / N, v = j / N;
    a[o] = e(d(H, 1, 0)); a[o + 1] = e(d(H, 0, 1)); a[o + 2] = e(d(V, 1, 0)); a[o + 3] = e(d(V, 0, 1));
    b[o] = 160 * H[j * N + i]; b[o + 1] = 160 * V[j * N + i]; b[o + 2] = 255 * (0.5 * noise(u, v, 3, 3, 40) + 0.3 * noise(u, v, 8, 8, 41) + 0.2 * noise(u, v, 21, 21, 42)); b[o + 3] = 255 * (0.5 * noise(u, v, 64, 64, 43) + 0.5 * h(i, j, 5));
  }
  folds = [a, b].map((d) => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
  return folds;
}

// ---------------------------------------------------------------- dress --
const G = Object.fromEntries(Object.entries(R).map(([k, v]) => ['R_' + k, v])), DEFS = Object.entries(G).map(([k, v]) => `#define ${k} ${v}.0`).join('\n') + '\n#define IS(a) (abs(reg - a) < 0.5)\n';
// what a man may have on him besides, as bits
export const HAS = { GLOVES: 1, WRIST: 2, ELBOW: 4, UNDER: 8, TOWEL: 16, BLACK: 32, BRACE: 64, TIGHTS: 128, SPAT: 256, VISOR: 512, LOWSOCK: 1024, HAT: 2048, SET: 4096, PATCH: 8192, BOX: 16384 };
const SKIN = /* glsl */`
uniform highp sampler2D uJoints; attribute vec4 aBone, aWgt; attribute vec3 aBig; attribute vec2 aUv; attribute float iWho; uniform vec2 uHead; uniform float kVend;
flat varying float vReg; flat varying vec4 vWho; flat varying vec3 vSkin; varying vec4 vPos; varying vec4 vCl;   // vPos: where at rest, how open; vCl: along the cloth, how bent
bool bitOf(float all, float b) { return mod(floor(all / b), 2.0) > 0.5; }
void body(inout vec3 p, inout vec3 n) {
  float reg = floor(aBone.w + 0.5); int y = int(iWho + 0.5);
  vec4 legs = texelFetch(uJoints, ivec2(${W}, y), 0), arms = texelFetch(uJoints, ivec2(${W + 1}, y), 0), who = texelFetch(uJoints, ivec2(${W + 3}, y), 0), trunk = texelFetch(uJoints, ivec2(${W + 2}, y), 0), look = texelFetch(uJoints, ivec2(${W + 4}, y), 0);
  bool left = position.x > 0.0; float knee = left ? legs.x : legs.y, hip = left ? legs.z : legs.w, elb = left ? arms.x : arms.y, lift = left ? arms.z : arms.w;
  p += aBig * who.x; vReg = reg; vWho = vec4(who.yzw, look.w); vSkin = look.rgb; vPos = vec4(position, aWgt.w); vCl = vec4(aUv, 0.0, 0.0);
  if (IS(R_JERSEY)) vCl.zw = vec2(trunk.x, mix(arms.z, arms.w, smoothstep(0.5, -0.5, position.x)));
  else if (IS(R_SLEEVE) || IS(R_ARM)) {
    vCl.zw = vec2(elb, lift); float s = aUv.y;
    if (IS(R_ARM)) { if (bitOf(who.z, 4.0)) p += n * 0.03 * smoothstep(0.62, 0.68, s) * smoothstep(1.04, 0.98, s); if (bitOf(who.z, 2.0)) p += n * 0.013 * smoothstep(1.345, 1.355, s) * smoothstep(1.575, 1.565, s); }
    // (the biceps shortens as the elbow bends; the point of the elbow stays out)
    if (s > 0.3 && s < 0.75) p += n * 0.03 * smoothstep(0.5, 2.0, elb) * smoothstep(0.3, 0.5, s) * smoothstep(0.75, 0.55, s); p += (left ? vec3(0.45, -0.3, -0.84) : vec3(-0.45, -0.3, -0.84)) * 0.07 * smoothstep(0.7, 2.2, elb) * exp(-pow((s - 0.83) / 0.1, 2.0));
  } else if (IS(R_PANTS) || IS(R_LEG)) {
    vCl.zw = vec2(knee, hip); float s = aUv.y;
    // (the kneecap stays before the joint; the calf and hamstring press each other out)
    p.z += 0.075 * smoothstep(0.3, 1.8, knee) * exp(-pow((s - 1.38) / 0.16, 2.0)) * smoothstep(-0.1, 0.2, n.z); if (IS(R_LEG) && bitOf(who.z, 64.0) && left == (fract(who.w * 41.0) > 0.5)) p += n * 0.02 * smoothstep(1.98, 1.97, s) * smoothstep(1.62, 1.68, s);
    if (n.z < 0.0) p.z += 0.05 * smoothstep(0.8, 2.0, knee) * exp(-pow((s - 1.4) / 0.2, 2.0)) * n.z;
  }
  if (IS(R_SKIN) || IS(R_EYE) || IS(R_HAIR)) {      // no two faces alike: the breadth of head, jaw and neck, the nose, the brow, how long the chin
    float k = who.w, front = smoothstep(0.25, 0.5, p.z), a1 = fract(k * 7.3) - 0.5, a2 = fract(k * 13.1) - 0.5, a3 = fract(k * 5.7) - 0.5, a4 = fract(k * 23.9) - 0.5;
    p.x *= 1.0 + 0.08 * a1 + 0.13 * a2 * smoothstep(2.52, 2.36, p.y); p.y += 0.05 * a3 * smoothstep(2.5, 2.32, p.y) * smoothstep(2.1, 2.3, p.y) - 0.016 * a4 * front * exp(-pow((p.y - 2.665) / 0.03, 2.0));
    p.z += front * (0.045 * a4 * exp(-pow((p.y - 2.535) / 0.045, 2.0)) * smoothstep(0.07, 0.0, abs(p.x)) + 0.03 * a1 * exp(-pow((p.y - 2.345) / 0.05, 2.0)));
    if (IS(R_SKIN) && bitOf(who.z, 2048.0)) p.y = min(p.y, 2.84);
    if (IS(R_HAIR) && bitOf(who.z, 2048.0) && p.y > 2.72) { p.x *= 0.86; p.z = 0.1 + (p.z - 0.1) * 0.86; p.y = 2.72 + (p.y - 2.72) * 0.3; }
  }
  if ((reg > 8.5 && reg < 16.5) || (reg > 19.5 && reg < 22.5) || IS(R_SET)) { vec3 c = vec3(0.0, 2.3, 0.1); p = mix(p, c + (p - c) * uHead.x - vec3(0.0, uHead.y, 0.0), IS(R_SKIN) ? smoothstep(2.1, 2.42, p.y) : 1.0); }
  if (IS(R_FSKIRT)) p += n * 0.035;
  vec4 A = vec4(0.0), B = A, C = A;
  for (int i = 0; i < 3; i++) { float w = aWgt[i]; if (w <= 0.0) continue; int x = int(aBone[i] + 0.5) * 3; A += w * texelFetch(uJoints, ivec2(x, y), 0); B += w * texelFetch(uJoints, ivec2(x + 1, y), 0); C += w * texelFetch(uJoints, ivec2(x + 2, y), 0); }
  n = normalize(vec3(dot(A.xyz, n), dot(B.xyz, n), dot(C.xyz, n))); vec4 v = vec4(p, 1.0); p = vec3(dot(A, v), dot(B, v), dot(C, v));
  if ((IS(R_TOWEL) && !bitOf(who.z, 16.0)) || (IS(R_CAP) && !bitOf(who.z, 2048.0)) || (IS(R_SET) && !bitOf(who.z, 4096.0)) || (IS(R_BOX) && !bitOf(who.z, 16384.0)) || ((IS(R_APRON) || IS(R_CRATE) || (IS(R_CUPS) && kVend > 0.5)) && bitOf(who.z, 16384.0))) p = vec3(0.0, 3.0, 0.0);      // (he has none: all its points in one)
}`;
const paint = /* glsl */`
uniform vec3 kShell, kShell2, kMask, kDecal, kDecal2, kJersey, kNum, kEdge, kSleeve, kCollar, kPants, kSide, kSide2, kBelt, kSock, kSock2, kShoe, kLace, kSoleC, kTrim, kTie, kGlove, kSoil, kPad;
uniform vec4 kHow, kHow2, kHow3, kHow4, kTex; uniform sampler2D uNum, uFold, uLie, uFace;
flat varying float vReg; flat varying vec4 vWho; flat varying vec3 vSkin; varying vec4 vPos; varying vec4 vCl;
bool has(float b) { return mod(floor(vWho.y / b), 2.0) > 0.5; }
vec2 sheet(vec2 q, vec2 g, float x0, float w) { if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return vec2(0.0); vec2 k = vec2(w / ${AW}.0, 1.0); vec4 t = textureGrad(uNum, vec2(x0 / ${AW}.0 + q.x * k.x, q.y), vec2(dFdx(g.x), dFdx(g.y)) * k, vec2(dFdy(g.x), dFdy(g.y)) * k); float s = clamp(fwidth(g.y) * 6.0, 0.06, 0.4); return smoothstep(0.5 - s, 0.5 + s, t.rg); }
vec2 number(vec2 q, float w, float h, float n) {      // q from the middle of the number, feet
  q.y = q.y / h + 0.5; q.x /= w; if (n < 9.5) return sheet(vec2(q.x + 0.5, q.y), q, n * ${CELL}.0, ${CELL}.0);
  bool l = q.x < 0.0; return sheet(vec2(q.x + (l ? 1.0 : 0.0), q.y), q, (l ? floor(n / 10.0) : mod(n, 10.0)) * ${CELL}.0, ${CELL}.0);
}
float band(float x, float a, float b) { float w = fwidth(x) + 1e-4; return smoothstep(a - w, a + w, x) * smoothstep(b + w, b - w, x); }
float line(float x, float w) { float f = fwidth(x) + 1e-4; return smoothstep(w + f, w, abs(x)) * min(1.0, w * 2.0 / f); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a, q = p - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
struct Put { vec3 c; float rough, metal, coat; vec2 g; };       // g: the slope of its surface along vCl.xy
Put dressed() {
  Put o; vec3 r = vPos.xyz; float reg = vReg, seed = vWho.z, ax = abs(r.x); vec2 uv = vCl.xy; o.c = kJersey; o.rough = 0.85; o.metal = 0.0; o.coat = 0.0; o.g = vec2(0.0);
  vec4 F = vec4(0.0), L = vec4(0.3, 0.3, 0.5, 0.5); vec2 at = uv / 1.9 + vec2(seed * 7.1, seed * 3.7);
  float cloth = 0.0, across = 0.0, down = 0.0, soil = 0.0, hide = 0.0;
  bool jersey = IS(R_JERSEY) || IS(R_SLEEVE), pants = IS(R_PANTS);
#if NEAR < 2
  if (jersey || pants || IS(R_TOWEL) || IS(R_FTOP) || IS(R_FSKIRT)) {
    // folds that run down lean toward an arm that is raised
    vec2 q = at; if (IS(R_JERSEY)) q.x -= clamp(r.x * 3.0, -1.0, 1.0) * 0.35 * vCl.w * uv.y / 1.9; else if (pants) q.x += 0.16 * uv.y;
    F = (texture2D(uFold, q) - 0.5) * 8.0; L = texture2D(uLie, q); cloth = 1.0;
  } else L = texture2D(uLie, at * 1.3);
#else
  L = texture2D(uLie, at);
#endif
  if (jersey) {
    if (kGlass > 0.5 && has(16384.0)) o.c = IS(R_SLEEVE) ? vec3(0.6) : vec3(0.42, 0.38, 0.29);      // (the light sweater-vest and shirt sleeves of 1941)
    if (IS(R_JERSEY) ? ax > 0.785 && r.y > 1.3 : ax < 0.757 && uv.y < 0.3) discard;      // (they meet at the armhole's seam)
    float sewn = 0.0, n = floor(vWho.x + 0.5), h = kHow.x, arm = IS(R_SLEEVE) ? uv.y : 0.0; vec2 k;
    if (kHow3.w > 0.5) o.c = mix(kJersey, kSleeve, band(fract(kHow3.w > 1.5 ? (IS(R_SLEEVE) ? arm * 6.0 : uv.x * 5.8 + 0.25) : uv.x * 4.2 + 0.25), 0.25, 0.75));       // (an official's stripes)
    if (kPolo > 0.5) o.c = mix(o.c, kSleeve, band(fract((IS(R_SLEEVE) ? arm + 0.05 : r.y) * 4.2), 0.0, 0.17)); else if (kHow.y > 0.5 && IS(R_SLEEVE)) for (float i = 0.0; i < kHow.y; i++) o.c = mix(o.c, kSleeve, band(arm, h - 0.10 - i * 0.12 - kHow3.x, h - 0.045 - i * 0.12 - kHow3.x + 0.012 * step(kHow.y, 1.5) * 4.0));
    if (kHow2.y > 0.5 && has(8192.0)) {
      // pieces of leather sewn to the wool, after the squads' photographs: one on each side of the chest, round above, running out to
      // the flank below, and one down the forearm (1921: brown, narrower; 1923 and 1925: pale and broad); or, in 1917 and 1920, a dark
      // bib with its point at the middle over a pale belly
      float e = -1.0, wob = (L.z - 0.5) * 0.05;
      if (kHow2.y > 1.5 && kHow2.y < 2.5) { if (IS(R_JERSEY) && r.z > 0.0) e = min(0.92 + 0.62 * pow(ax, 1.25) + wob - r.y, 0.62 - ax); }
      else if (IS(R_JERSEY)) { float br = step(2.5, kHow2.y), y = r.y - 1.3; if (r.z > -0.05) e = 0.33 * (1.0 - length(vec2((ax - mix(0.47, 0.4, br) + y * mix(0.13, 0.32, br)) / mix(0.36, 0.28, br), y / mix(0.52, 0.47, br)))) + wob * 0.3; }
      else { float t = cos(6.2832 * (uv.x / 1.5 + 0.04)); e = min(0.3 * (t - mix(-0.75, 0.3, step(2.5, kHow2.y))), 0.22 * (1.0 - length(vec2(0.0, (uv.y - mix(0.96, 1.1, step(2.5, kHow2.y))) / mix(0.54, 0.4, step(2.5, kHow2.y))))) - 0.05 * (1.0 - t)); }
      float w = fwidth(e) + 1e-4; hide = smoothstep(-w, w, e);
      vec3 pale = kHow2.y > 2.5 ? vec3(0.17, 0.1, 0.052) : kHow2.y > 1.5 ? vec3(0.5, 0.43, 0.31) : vec3(0.56, 0.47, 0.33);
      o.c = mix(o.c, pale * (0.62 + 0.55 * L.z) * (0.86 + 0.28 * L.w), hide) * (1.0 - 0.5 * line(e - 0.012, 0.004)) * (1.0 - 0.35 * smoothstep(0.03, 0.0, abs(e)));      // (its edge turned in and stitched)
    }
    if (kHow4.w > 0.5) { vec2 p = vec2(ax, r.y); float t = min(min(seg(p, vec2(0.2, 2.12), vec2(0.6, 2.06)), seg(p, vec2(0.6, 2.06), vec2(0.88, 1.86))), seg(p, vec2(0.88, 1.86), vec2(0.96, 1.4))); o.c = mix(o.c, kPad, line(t, 0.026)); if (IS(R_JERSEY)) o.c = mix(o.c, kPad, band(abs(r.z + 0.02), -1.0, 0.085) * step(0.4, ax) * smoothstep(1.5, 1.49, r.y)); o.c = mix(o.c, kNum, (line(ax - 0.955, 0.009) + line(ax - 1.02, 0.009)) * smoothstep(1.98, 2.02, r.y)); }      // (the piping of 2009, over the chest to the shoulder)
    if (kHow.z > 0.5 && vWho.x >= 0.0) {
      bool front = r.z > 0.02; if (IS(R_JERSEY) && (front ? kHow.z > 1.5 : true)) { k = number(vec2(front ? r.x : -r.x, (front ? 1.4 : 1.42) - r.y), front ? kHow4.x * 0.52 : kHow4.x * 0.57, front ? kHow4.x : kHow4.x * 1.12, n); if (ax < 0.55) { o.c = mix(mix(o.c, kEdge, k.y * kHow.w), kNum, k.x); sewn = max(k.x, k.y * kHow.w); } }
      if (kHow.z > 2.5 && ax > 0.52 && r.y > 1.7) { k = number(vec2((r.z - 0.02) * -sign(r.x), (ax - 0.76) * 0.82 - (r.y - 2.1) * 0.57), 0.165, 0.33, n); o.c = mix(mix(o.c, kEdge, k.y * kHow.w), kNum, k.x); }
    }
    float top = IS(R_JERSEY) ? step(uTop - 0.055, r.y + max(0.0, 0.35 - ax) * 0.0 + uDip * pow(max(0.0, r.z - 0.03) / length(r.xz - vec2(0.0, 0.03)), 3.0)) : 0.0; o.c = mix(o.c, kCollar, min(1.0, top));
    // where it lies: taut over the pads, gathered at the waist and in the armpit, drawn by the arms
    float low = smoothstep(1.3, 0.75, r.y);
    if (IS(R_JERSEY)) { across = 0.12 + (0.35 + 0.5 * vCl.z) * low + 0.25 * smoothstep(1.35, 1.0, r.y) * vCl.z; down = 0.2 + 0.28 * smoothstep(1.7, 1.3, r.y) + 0.35 * abs(vCl.w) * smoothstep(0.15, 0.6, ax); float t = smoothstep(1.55, 1.85, r.y); across *= 1.0 - 0.75 * t; down *= 1.0 - 0.6 * t; }
    else { float t = smoothstep(0.1, 0.4, arm); across = (0.12 + 0.35 * t) * (1.0 + 0.4 * vCl.w) + 0.9 * smoothstep(0.35, 1.8, vCl.z) * exp(-pow((arm - 0.86) / 0.26, 2.0)); down = 0.12 + 0.3 * t; }
    across *= kTex.x * 1.1; down *= kTex.x * (IS(R_JERSEY) ? 0.5 : 1.3); o.rough = mix(kTex.y, 0.62, hide);
#if NEAR < 2
    if (IS(R_JERSEY)) {      // drawn from the points of the shoulders down over the chest, and gathered into the belt
      float way = r.z > 0.0 ? 1.0 : -1.0; vec2 d = vec2(r.x - sign(r.x) * (0.5 + 0.2 * uPads), r.y - mix(1.82, 1.98, uPads)); float d2 = dot(d, d) + 0.02, ph = 9.0 * atan(d.x, -d.y) + 9.0 * L.z + seed * 40.0 + step(0.0, r.x) * 2.0, am = kTex.x * 0.055 * smoothstep(0.12, 0.5, d2) * smoothstep(1.9, 0.5, d2) * smoothstep(0.32, 0.62, texture2D(uLie, at * 0.8 + 0.2).z) * (1.0 + abs(vCl.w)) * (1.0 - 0.5 * hide);
      float s1 = -sin(ph) * (0.6 + 0.4 * cos(ph)); vec2 g = am * s1 * 9.0 * vec2(-d.y, d.x) / d2; o.g += vec2(g.x * way, g.y); o.c *= 1.0 + 1.1 * am * cos(ph);
      if (uIn > 0.5) { float p2 = uv.x * 21.0 + 7.0 * L.z + 2.0 * sin(uv.x * 5.0 + seed * 9.0), a2 = kTex.x * 0.026 * smoothstep(1.12, 0.6, r.y + 0.3 * (L.x - 0.3)); o.g.x -= a2 * 21.0 * sin(p2) * (0.5 + 0.5 * cos(p2 * 0.37)); o.c *= 1.0 + 3.0 * a2 * cos(p2); }
    }
#endif
    // seams: the armhole, the sleeve's hem, the yoke
    float seam = IS(R_SLEEVE) ? line(arm - h + 0.075, 0.004) * 0.7 : 0.0; if (r.y > 1.5) seam += 0.8 * line(ax - 0.77, 0.005); o.c *= 1.0 - 0.4 * seam;
#if NEAR == 0
    if (kTex.w > 0.5) {      // the weave: open mesh, or ribbed knit
      vec2 w = uv * (kTex.w < 1.5 ? vec2(60.0, 84.0) : vec2(46.0, 60.0)); float f = clamp(1.4 - max(fwidth(w.x), fwidth(w.y)) * 1.5, 0.0, 1.0);
      if (kTex.w < 1.5) { w.x += 0.5 * mod(floor(w.y), 2.0); float hole = smoothstep(0.34, 0.2, length(fract(w) - 0.5)); o.c *= 1.0 - mix(0.55, 0.3, kTex.z) * hole * f * step(r.y, 1.98) * (1.0 - sewn); } else { float rib = sin(w.x * 6.283); o.g.x += 0.22 * rib * f * (1.0 - hide); o.c *= 1.0 - 0.18 * f * (0.5 - 0.5 * rib) * (1.0 - hide); }
    }
#endif
    soil = IS(R_SLEEVE) ? 0.75 * exp(-pow((arm - 0.86) / 0.22, 2.0)) + 0.5 * smoothstep(0.25, 0.0, arm) + 0.15 : 0.7 * smoothstep(0.5, 0.8, ax) * smoothstep(1.45, 1.8, r.y) + 0.45 * low + 0.12;
    if (kHow3.w > 1.5 && IS(R_JERSEY) && r.z > 0.0) o.c = mix(o.c, kCollar, band(ax, -1.0, 0.075) * smoothstep(1.2, 1.22, r.y));      // (the dark placket of 1944)
    // (sweat: the middle of the chest and back, and under the arms)
    float wet = kHow3.z * smoothstep(0.35, 0.75, L.z + 0.35 * smoothstep(0.55, 0.0, ax) * smoothstep(1.0, 1.7, r.y) - 0.2); o.c *= 1.0 - 0.16 * wet; o.rough -= 0.12 * wet;
  } else if (IS(R_ARM)) {
    float s = uv.y; o.c = vSkin * (0.86 + 0.26 * L.z); o.rough = 0.44; o.g = (L.zw - 0.5) * 0.12; soil = 0.25 * smoothstep(0.8, 1.2, s);
    if (has(8.0) && s < 1.5) { o.c = kNavy; o.rough = 0.7; o.g = vec2(0.0); }
    if (has(4.0) && s > 0.64 && s < 1.02) { o.c = kTex.z > 0.5 && fract(seed * 17.0) > 0.4 ? kNavy : vec3(0.62, 0.61, 0.58); o.rough = 0.8; o.g = vec2(0.0, 0.25 * sin(s * 90.0)); soil = 0.6; }
    if (has(2.0) && s > 1.35 && s < 1.57) { o.c = kHow4.y > 0.5 ? fract(seed * 13.0) > 0.45 || kTex.z < 0.5 ? vec3(0.66) : kNavy : kNavy; o.rough = 0.95; o.g = vec2(0.0, 0.3 * sin(s * 160.0)); }
    if (has(1.0) && s > 1.56) { o.c = kGlove; o.rough = 0.6; }
  } else if (IS(R_HAND)) { o.c = vSkin * (0.86 + 0.26 * L.z); o.rough = 0.48; if (has(1.0)) { o.c = kGlove * (0.85 + 0.25 * L.w) * (fract(seed * 23.0) > 0.5 ? smoothstep(-0.02, 0.03, dot(r - vec3(sign(r.x) * 1.68, 0.72, 0.86), vec3(sign(r.x) * 0.75, 0.55, -0.35))) * 0.85 + 0.15 : 1.0); o.rough = 0.55; float cuff = band(length(r - vec3(sign(r.x) * 1.5886, 0.8709, 0.6696)), 0.0, 0.05); o.c *= 1.0 - 0.3 * cuff; } soil = 0.3; }
  else if (pants) {
    float s = uv.y, w = kHow3.y; o.c = kPants; float zc = r.y > -1.012 ? mix(-0.0124, 0.0995, clamp((0.3676 - r.y) / 1.38, 0.0, 1.0)) : mix(0.0995, 0.0533, clamp((-1.012 - r.y) / 1.437, 0.0, 1.0)), xc = 0.3634 + clamp(0.3676 - r.y, 0.0, 2.8) * 0.0965, d = r.z - zc;
    if (kHow2.z > 0.5 && ax > xc) { o.c = mix(o.c, kSide, band(d, -w, w)); if (kHow2.z > 1.5) o.c = mix(o.c, kSide2, band(d, -w * 0.36, w * 0.36)); }
    float hip = smoothstep(0.4, 1.6, vCl.w), kn = smoothstep(0.3, 1.7, vCl.z), back = smoothstep(0.05, -0.12, d);
    across = kTex.x * (0.06 + 0.9 * hip * exp(-pow((s - 0.12) / 0.22, 2.0)) * (1.0 - back * 0.7) + 0.9 * kn * back * exp(-pow((s - 1.36) / 0.22, 2.0)) + 0.14 * (1.0 - hip) * exp(-pow((s - 0.55) / 0.3, 2.0)) * back + 0.3 * smoothstep(1.1, 1.3, s) * smoothstep(1.7, 1.5, s) * (1.0 - kn)); down = kTex.x * (0.1 + 0.25 * smoothstep(0.9, 0.2, s));
    if (kHow4.z > 0.01) { across = across * 0.8 + kHow4.z * (0.16 + 0.34 * smoothstep(0.7, 1.4, s)); down = down + kHow4.z * 0.12; }
    o.rough = kHow2.w; soil = 1.1 * exp(-pow((s - 1.4) / 0.17, 2.0)) * (1.0 - 0.8 * back) + 0.7 * smoothstep(xc - 0.05, xc + 0.2, ax) * exp(-pow((s - 0.25) / 0.35, 2.0)) + 0.4 * back * smoothstep(0.6, 0.1, s) + 0.1;
    if (kHow3.w < 0.5 && kHow2.x < 0.5 && kTex.w > 1.5) { float q = line(fract(uv.x * 5.2) - 0.5, 0.03) * band(s, 0.3, 1.02) * step(0.0, d + 0.1); o.c *= 1.0 - 0.35 * q; o.g.x += 0.8 * sin(uv.x * 5.2 * 6.283) * band(s, 0.3, 1.02) * step(0.0, d + 0.1); }      // (the quilting over the thigh in the prints of 1921)
    // the seat's seam, the fly, the belt with its loops and buckle
    float mid = line(r.x, 0.005) * step(-0.05, r.y); o.c *= 1.0 - 0.35 * mid;
    if (r.y > 0.505 && r.y < 0.595) { float loop = band(abs(fract(uv.x / 0.52 + 0.5) - 0.5), -0.1, 0.05); if (loop < 0.5) { o.c = kBelt; o.rough = 0.45; o.g = vec2(0.0); if (r.z > 0.0 && ax < 0.065) { bool rim = ax > 0.045 || abs(r.y - 0.55) > 0.028; o.c = rim ? vec3(0.62) : kBelt; o.rough = 0.3; o.metal = rim ? 1.0 : 0.0; } } else o.c *= 0.88; } else if (r.y > 0.49 && r.y < 0.51) o.c *= 0.72;
  } else if (IS(R_LEG)) {
    float s = uv.y, top = has(1024.0) ? 2.2 : kSockTop; o.rough = 0.92;
    if (s < top) { o.c = vSkin * (0.86 + 0.26 * L.z); o.rough = 0.44; if (has(128.0)) { o.c = kNavy; o.rough = 0.62; } if (has(64.0) && (r.x > 0.0) == (fract(seed * 41.0) > 0.5)) { o.c = vec3(0.03); o.rough = 0.6; o.g = vec2(0.0, 0.3 * sin(s * 60.0)); } }
    else { o.c = kSock; float q = s - (kHow3.w > 0.5 ? 1.98 : 1.72); for (float i = 0.0; i < kHoop; i++) o.c = mix(o.c, kSock2, band(q - i * (kHow3.w > 0.5 ? 0.13 : 0.2), 0.0, kHow3.w > 0.5 ? 0.06 : 0.1)); float f = clamp(1.3 - fwidth(uv.x) * 110.0, 0.0, 1.0); o.g.x = 0.3 * f * sin(uv.x * 340.0); o.g.y = 0.35 * (L.x - 0.35) * smoothstep(2.3, 2.7, s) + 0.12 * sin(s * 95.0) * smoothstep(2.45, 2.6, s); o.c *= 0.9 + 0.12 * L.z; if (has(256.0) && s > 2.45) { o.c = vec3(0.6); o.rough = 0.6; } soil = 0.35 + 0.5 * smoothstep(2.2, 2.7, s); }
  } else if (IS(R_SHOE)) {
    // the tongue between two rows of eyelets, the seams of the cap and the quarter, the heel's counter; scuffed
    float w = abs(uv.x), z = uv.y, high = r.y + 2.7; o.c = kShoe * (0.86 + 0.24 * L.z); o.rough = kShoe.r > 0.3 ? 0.5 : 0.36; o.g = (L.zw - 0.5) * 0.3;
    bool open = z > 0.235 && z < 0.455 - w * 0.5; float eye = 0.046 + 0.012 * step(z, 0.3);
    if (open && w < eye) { o.c = kShoe * 0.62; o.rough = 0.8; }
    else { if (z > 0.2 && z < 0.5 && w < eye + 0.042) { o.c = mix(o.c, kTrim, 0.9); o.c *= 1.0 - 0.5 * line(w - eye - 0.038, 0.003); vec2 h = vec2(w - eye - 0.016, (fract((z < 0.29 ? high * 16.0 : z * 18.0)) - 0.5) / 17.0); o.c *= 1.0 - 0.75 * smoothstep(0.009, 0.006, length(h)); }
      float cap = z - 0.545 + w * w * 3.0, back = z + 0.05 + (high - 0.1) * 0.35; if (back < 0.0 && high < 0.32) o.c = mix(o.c, kTrim, 0.85); o.c *= (1.0 - 0.42 * line(cap, 0.0035)) * (1.0 - 0.42 * line(back, 0.0035) * step(high, 0.34)); o.g += vec2(0.0, 0.5 * line(cap, 0.008)); }
    // creases where the toes bend
    o.g.y += 0.35 * sin(z * 95.0 + L.z * 6.0) * exp(-pow((z - 0.49) / 0.05, 2.0)) * step(eye, w); soil = 0.5 + 0.75 * smoothstep(0.2, 0.05, high);
    if (has(256.0) && z < 0.34 && z > -0.1) { o.c = vec3(0.6); o.rough = 0.7; o.g = vec2(0.0, 0.25 * sin(high * 70.0 + uv.x * 12.0)); }
  } else if (IS(R_SOLE)) { o.c = kSoleC * (uv.y > 0.9 ? 1.0 : 0.8); o.rough = 0.6; soil = 0.9; }
  else if (IS(R_LACE)) { o.c = kLace; o.rough = 0.85; soil = 0.4; if (has(256.0)) o.c = vec3(0.6); }
  else if (IS(R_COLLAR)) { o.c = kCollar; o.rough = 0.8; } else if (IS(R_TIE)) { o.c = kTie * (0.8 + 0.3 * step(0.5, fract((uv.x + uv.y) * 9.0))); o.rough = 0.55; } else if (IS(R_SET)) { o.c = vec3(0.018); o.rough = 0.45; }
  else if (IS(R_SKIN) || IS(R_EYE) || IS(R_HAIR)) {
    vec4 t = texture2D(uFace, uv); if (IS(R_HAIR)) { if (t.a < 0.42) discard; o.c = t.rgb * mix(vec3(0.05, 0.034, 0.022), vec3(0.2, 0.13, 0.07), step(0.55, fract(seed * 9.7)) * step(0.2, vSkin.r)); o.rough = 0.6; }
    else if (IS(R_EYE)) { o.c = t.rgb * vec3(0.5, 0.47, 0.44); o.rough = 0.15; } else {
      // cheeks and nose redder than the brow, a beard's shadow on some, sweat on the brow and cheekbones
      float lum = dot(vSkin, vec3(0.33)), front = smoothstep(0.2, 0.42, r.z), beard = smoothstep(2.5, 2.44, r.y + ax * 0.1 - 0.05 * smoothstep(0.17, 0.26, ax)) * smoothstep(2.24, 2.33, r.y) * smoothstep(0.02, 0.2, r.z), bs = smoothstep(0.35, 1.0, fract(seed * 31.7));
      o.c = t.rgb * vSkin * 2.0; o.c *= mix(vec3(1.0), vec3(1.1, 0.9, 0.86), front * smoothstep(0.1, 0.0, abs(r.y - 2.52)) * smoothstep(0.1, 0.4, lum)); o.c *= mix(vec3(1.0), vec3(0.56, 0.56, 0.6), beard * bs * (0.6 + 0.4 * L.w) * 0.75);
      o.rough = 0.5 - 0.2 * front * smoothstep(0.4, 0.7, L.z + 0.2 * fract(seed * 3.3)); o.g = (L.zw - 0.5) * 0.08; soil = 0.18 * step(2.35, r.y);
      if (has(32.0)) o.c = mix(o.c, vec3(0.012), 0.92 * smoothstep(0.075, 0.06, abs(ax - 0.125)) * smoothstep(0.03, 0.02, abs(r.y - 2.575 - 0.12 * (ax - 0.12))) * step(0.3, r.z));
    }
  } else if (IS(R_SHELL)) {
    float s = ax; o.c = kShell; o.rough = uShell.x; o.metal = uShell.y; o.coat = uShell.z;
    if (kStripe > 0.5) o.c = mix(o.c, kShell2, kStripe < 1.5 ? band(s, -1.0, 0.045) : kStripe < 2.5 ? band(s, 0.032, 0.078) : max(band(s, -1.0, 0.026), band(s, 0.05, 0.092)));
    if (uShell.w > 0.5) {
      // leather: panels sewn along the crown, across it and round it, padded between; air holes; scuffs
      float a = atan(s, r.z - 0.13), seam = line(s - 0.115, 0.006) * step(2.78, r.y) + line(r.y - 2.86 - 0.02 * sin(a * 2.0), 0.006) + line(s, 0.005) * step(2.86, r.y) + line(a - 1.15, 0.012) * step(r.y, 2.86) + line(a - 2.0, 0.012) * step(r.y, 2.86); seam = min(seam, 1.0);
      float strap = band(s, 0.075, 0.115) * step(2.86, r.y) + band(r.y, 2.86, 2.93); o.c *= (0.75 + 1.1 * fract(seed * 11.0)) * (0.55 + 0.75 * L.z) * (1.0 - 0.55 * seam) * mix(1.0, 0.72, strap) * (0.92 + 0.2 * L.w); o.rough = 0.42 + 0.35 * L.z; o.g = (L.zw - 0.5) * 0.9;
      vec2 e = vec2(r.z - 0.12, r.y - 2.6); float hole = 0.0; for (float i = 0.0; i < 6.0; i++) hole = max(hole, smoothstep(0.012, 0.008, length(e - 0.036 * vec2(cos(i * 1.047), sin(i * 1.047))))); hole = max(hole, smoothstep(0.012, 0.008, length(e))); o.c *= 1.0 - 0.85 * hole * step(0.2, s);
    } else if (uv.x < 8.0) {
      if (s > 0.2 && kDecalOn > 0.5) { vec2 e = vec2((r.z - 0.05) * -sign(r.x) / 0.41 + 0.5, (2.86 - r.y) / 0.345 + 0.5), k = sheet(e, e, 1440.0, 304.0); o.c = mix(mix(o.c, kDecal2, k.y), kDecal, k.x); o.metal *= 1.0 - k.y; }
      // the ear hole, screws, and the slots of a later shell
      if (s > 0.25) { float d = length((r.yz - vec2(2.585, 0.135)) * (kLate > 0.5 ? vec2(0.8, 1.2) : vec2(1.0))); o.c *= 1.0 - 0.96 * smoothstep(0.046, 0.042, d); o.c *= 1.0 - 0.35 * line(d - 0.05, 0.004); if (d < 0.044) { o.coat = 0.0; o.metal = 0.0; o.rough = 1.0; } float sc = min(length(r.yz - vec2(2.47, 0.2)), length(r.yz - vec2(2.47, 0.06))); if (sc < 0.011) { o.c = vec3(0.45); o.metal = 1.0; } }
      if (kLate > 0.5) { float v = band(s, 0.17, 0.215) * band(r.z, -0.12, 0.06) + band(s, 0.2, 0.24) * band(r.z, 0.3, 0.42) * step(2.9, r.y); v *= step(2.95, r.y) + step(0.3, r.z); o.c *= 1.0 - 0.93 * min(1.0, v); } else { float v = min(length(vec2(s - 0.11, r.z - 0.2)), length(vec2(s - 0.11, r.z + 0.04))); o.c *= 1.0 - 0.95 * smoothstep(0.013, 0.01, v) * step(2.9, r.y); }
      o.c *= 0.94 + 0.1 * L.z; soil = 0.12;
    }
  } else if (IS(R_LINING)) { o.c = uShell.w > 0.5 ? vec3(0.1, 0.065, 0.04) : vec3(0.05); o.rough = 0.9; }
  else if (IS(R_CAGE)) { o.c = kMask; o.rough = 0.32; o.coat = 0.6; }
  else if (IS(R_STRAP)) { o.c = uShell.w > 0.5 ? kShell * 0.7 : vec3(0.66, 0.65, 0.62); o.rough = 0.7; }
  else if (IS(R_CUP)) { o.c = r.y > 2.36 || uv.y < 0.0 ? kInner : vec3(0.55, 0.54, 0.51); o.rough = 0.6; }
  else if (IS(R_PLATE)) { o.c = kPlateC; o.rough = 0.35; if (kWord > 0.5) { vec2 e = (uv - 0.5) * vec2(1.35, 0.5) + 0.5, k = sheet(e, e, 1744.0, 304.0); o.c = mix(o.c, kDecal2, k.x); } }
  else if (IS(R_CAP)) { o.c = kShell * (0.9 + 0.15 * L.z); o.rough = 0.9; }
  else if (IS(R_TRAY)) { o.c = kShell2; o.rough = 0.5; } else if (IS(R_CUPS)) { o.c = r.y > 1.18 ? vec3(0.1, 0.03, 0.02) : vec3(0.6, 0.08, 0.05); o.rough = 0.4; if (kGlass > 0.5) { o.c = r.y > 0.98 ? vec3(0.35) : vec3(0.05, 0.07, 0.045); o.rough = 0.12; } }
  else if (IS(R_APRON)) { o.c = vec3(0.62, 0.61, 0.57); o.c = mix(o.c, vec3(0.05), smoothstep(0.155, 0.145, length(r.xy - vec2(0.0, 1.32)))); o.g = vec2(0.45 * sin(r.x * 17.0 + L.z * 4.0) * smoothstep(0.7, 0.0, r.y), 0.0); o.rough = 0.9; o.c *= 0.94 + 0.1 * L.z; }
  else if (IS(R_CRATE)) { o.c = vec3(0.24, 0.155, 0.085) * (0.6 + 0.8 * L.w); o.rough = 0.8; } else if (IS(R_BOX)) { o.c = vec3(0.6, 0.59, 0.56) * (0.9 + 0.15 * L.z); o.rough = 0.6; }
  else if (IS(R_TOWEL)) { o.c = vec3(0.62, 0.61, 0.58); o.rough = 0.95; across = 0.2; down = 0.6; soil = 0.5; }
  else if (IS(R_FTOP)) {
    // a cheerleader's top: its band across the chest and cuffs in the other colour (1990)
    float out1 = length(vec2(ax - 0.5, r.y - 1.55)); if (out1 > kHow.x && ax > 0.55) { o.c = vSkin * 0.95; o.rough = 0.46; cloth = 0.0; } else { o.c = kJersey; o.c = mix(o.c, kSleeve, band(r.y, 1.1, 1.2)); if (r.y < 0.44) o.c = kPants; across = 0.35; down = 0.2; }
  } else if (IS(R_FSKIRT)) { o.c = kPants * (0.82 + 0.25 * step(0.5, fract(atan(r.x, r.z) * 5.0))); o.c = mix(o.c, kSide, band(r.y, -0.98, -0.9)); o.g.x = 1.2 * sin(atan(r.x, r.z) * 31.4); down = 0.4; } else if (IS(R_FSHOE)) { o.c = kShoe * (r.y < -2.66 ? 0.8 : 1.0); o.rough = 0.5; }
  if (cloth > 0.5) { o.g += F.xy * across + F.zw * down; float hi = (L.x * across + L.y * down); o.c *= 0.92 + 0.2 * hi; o.c *= 0.95 + 0.09 * L.w; }
#if NEAR > 1
  // (from farther off the folds are too small to bend the light, but still darken the cloth between them)
  if (jersey || pants) o.c *= 0.8 + 0.5 * (jersey ? mix(L.y, L.x, smoothstep(1.35, 0.8, r.y)) : L.x) * (0.5 + kTex.x);
#endif
  // (white kit gives back three quarters of the light, no more, or the sun leaves it no form; and low on the leg the ground
  // takes half the sky away and gives a little green)
  o.c *= mix(1.0, 0.74, smoothstep(0.4, 0.85, min(o.c.r, min(o.c.g, o.c.b)))) * mix(vec3(0.66, 0.72, 0.60), vec3(1.0), smoothstep(-2.95, -1.3, r.y));
  // the day's dirt: earth and grass where a man goes down
  // (rubbed on in streaks and flecks, the weave showing through, never the same on two men or two knees; mud and all in the print of 1985)
  float dirt = vWho.w * soil;
  if (dirt > 0.03) {
    vec2 q = at * 0.9 + vec2(step(0.0, r.x) * 0.37, 0.31); float big = texture2D(uLie, q).z, rub = texture2D(uLie, q * vec2(4.7, 1.6) + 0.2).z, fleck = texture2D(uLie, q * 5.0).w, m = 0.5 * big + 0.34 * rub + 0.16 * fleck;
    m = smoothstep(0.66 - 0.3 * dirt, 1.0 - 0.36 * dirt, m) * (0.55 + 0.45 * fleck); float green = smoothstep(0.47, 0.6, texture2D(uLie, q * 0.7 + 0.55).z) * uGrass;
    vec3 rubbed = o.c * mix(vec3(0.6, 0.45, 0.29), vec3(0.47, 0.52, 0.24), green); o.c = mix(o.c, mix(rubbed, mix(kSoil, vec3(0.055, 0.07, 0.022), green), 0.12 + 0.3 * m), m * 0.92); o.rough = mix(o.rough, 0.95, m); o.coat *= 1.0 - m; o.metal *= 1.0 - m;
  }
  return o;
}`;
const col = (h) => new THREE.Color(h ?? '#888'), V4 = (...a) => new THREE.Vector4(...a);
const LEATHERY = (k) => k.helmet === 'leather';
function clothes(k, small) {
  const [fold, lie] = cloths(small ? 128 : 256), v = (value) => ({ value }), L = LEATHERY(k), metal = k.metal ?? 0, off = ['none', 'cap', 'tray', undefined].includes(k.helmet);
  const T = { wool: [0.72, 0.95, 0, 2], durene: [0.75, 0.62, 0, 0], mesh: [0.8, 0.8, 0, 1], stretch: [0.55, 0.66, 1, 1], shirt: [0.6, 0.85, 0, 0] }[k.cloth ?? 'shirt'];
  return { uJoints: v(null), uNum: v(numerals()), uFold: v(fold), uLie: v(lie), uFace: v(peopleData().color),
    kShell: v(col(k.shell)), kShell2: v(col(k.stripe ?? k.shell)), kMask: v(col(k.mask)), kDecal: v(col(k.decal)), kDecal2: v(col(k.decalEdge ?? k.decal)), kJersey: v(col(k.jersey)), kNum: v(col(k.num)), kEdge: v(col(k.edge ?? k.num)), kSleeve: v(col(k.bands ?? k.jersey)), kCollar: v(col(k.collar ?? k.jersey)),
    kPants: v(col(k.pants)), kSide: v(col(k.side ?? k.pants)), kSide2: v(col(k.side2 ?? k.side ?? k.pants)), kBelt: v(col(k.belt ?? '#1b1a1a')), kSock: v(col(k.socks)), kSock2: v(col(k.hoops ?? k.socks)), kShoe: v(col(k.shoes ?? '#17171a')), kLace: v(col(k.laces ?? (L ? '#6b5d48' : '#d9d8d2'))), kSoleC: v(col(k.sole ?? '#1c1712')), kTrim: v(col(k.trim ?? k.shoes ?? '#17171a')), kTie: v(col(k.tieHue ?? '#2a2d3a')), uPads: v(Math.min(1, k.pads ?? 1)), uIn: v(k.out ? 0 : 1), kPolo: v(k.hooped ? 1 : 0), kVend: v(k.vend ? 1 : 0), kGlass: v(k.vend ? 1 : 0), uHead: v(new THREE.Vector2(...(k.body ? [1, 0] : L ? [1.07, 0.055] : [1.04, 0.03]))), kGlove: v(col(k.gloves ?? '#d8d8d4')), kSoil: v(col('#4a3520')), kPad: v(col(k.under ?? k.side ?? '#d8d6d0')),
    kInner: v(col(k.helmet === 'cage' || k.helmet === 'late' ? '#c6c4bc' : '#4a382a')), kNavy: v(col(k.wrap ?? '#1c2748')), uShell: v(V4(L ? 0.6 : metal ? 0.36 : 0.3, metal, L || off ? 0 : 1, L ? 1 : 0)), kStripe: v(k.stripe ? k.stripes ?? 1 : 0), kDecalOn: v(k.decal ? 1 : 0), uTop: v(collarTop(k.pads ?? 1)), uDip: v((k.vee ?? 0.05) + 0.16 * Math.max(0, Math.min(1, 2 * (k.pads ?? 1) - 1))), kLate: v(k.helmet === 'late' ? 1 : 0), kWord: v(k.word ? 1 : 0), kHoop: v(k.hoops ? k.nHoops ?? 2 : 0), kSockTop: v((k.sock ?? 1.6) < (k.long ? 9 : k.hem ?? 1.62) ? 0 : k.sock ?? 1.6), uGrass: v(k.turf ? 0.15 : 1), kPlateC: v(col(k.plate ?? '#e6e5e0')),
    // (the sleeve's length, its bands; numbers: 1 back, 2 and front, 3 and shoulders; an edge to them)
    kHow: v(V4(k.sleeve ?? 0.62, k.bands && !k.official ? k.nBands ?? 2 : 0, k.num ? k.numbers ?? 2 : 0, k.edge ? 1 : 0)), kHow2: v(V4(k.long ? 1 : 0, k.patch ?? 0, k.side ? (k.side2 ? 2 : 1) : 0, k.satin ?? 0.75)), kHow3: v(V4(k.bandAt ?? 0, k.sideWide ?? 0.115, k.sweat ?? 0.5, k.official ? (k.official > 1 ? 2 : 1) : 0)), kHow4: v(V4(k.numTall ?? 0.78, k.whiteBands === false ? 0 : 1, Math.min(1, (k.slack ?? 0) * 8), k.yoke ? 1 : 0)), kTex: v(V4(...T)) };
}
const DECL = 'uniform vec4 uShell; uniform float uTop, uDip, uPads, uIn, kPolo, kGlass; uniform float kStripe, kDecalOn, kLate, kWord, kHoop, kSockTop, uGrass; uniform vec3 kPlateC, kNavy, kInner;\n';
// near 0: everything; 1: no weave; 2: colours and shape alone
function material(U, near, coat) {
  const uni = (sh) => Object.assign(sh.uniforms, U, { uFlood: FLOOD }), m = coat ? new THREE.MeshPhysicalMaterial({ roughness: 0.8, clearcoat: 1, clearcoatRoughness: 0.07, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
  m.defines = { ...m.defines, NEAR: near };
  m.onBeforeCompile = (sh) => {
    uni(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DEFS + SKIN).replace('#include <beginnormal_vertex>', 'vec3 hp = position, objectNormal = normal; body(hp, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = hp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFlood;\n' + DEFS + DECL + paint)
      .replace('#include <map_fragment>', 'Put put = dressed(); diffuseColor.rgb = put.c;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(put.rough, 0.05, 1.0);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = put.metal;')
      .replace('#include <normal_fragment_maps>', NEARMAP)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat = put.coat;\n#endif')
      // how open it lies, and the bloom of cloth and skin seen along its surface
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        // (floodlights stand on every side: a back turned to one is lit by the next)
        { vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; float side = sqrt(max(0.0, 1.0 - pow(dot(normal, up), 2.0))); reflectedLight.directDiffuse += uFlood * diffuseColor.rgb * vec3(0.94, 0.97, 1.0) * side * (0.35 + 0.65 * smoothstep(-0.6, 0.5, dot(normal, up))); }
        float ha = clamp(vPos.w, 0.0, 1.0); reflectedLight.indirectDiffuse *= mix(0.2, 1.08, ha); reflectedLight.directDiffuse *= mix(0.6, 1.0, ha); reflectedLight.indirectSpecular *= ha;
        if (put.coat < 0.1 && put.metal < 0.1) reflectedLight.indirectDiffuse *= 1.0 + 0.55 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);`);
  };
  m.customProgramCacheKey = () => 'gt-player-6' + near + coat; return m;
}
const NEARMAP = /* glsl */`
#if NEAR < 2
  if (dot(put.g, put.g) > 1e-6) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vCl.xy), s1 = dFdy(vCl.xy); vec3 a = cross(q1, normal), b = cross(normal, q0), T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y; float d = max(dot(T, T), dot(B, B)); if (d > 0.0) { float k = inversesqrt(d) * faceDirection; vec2 g = clamp(put.g, -1.6, 1.6); normal = normalize(normal - k * (T * g.x + B * g.y)); } }
#endif`;
const depthOf = (U) => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DEFS + SKIN).replace('#include <begin_vertex>', 'vec3 transformed = position, hn = normal; body(transformed, hn);'); }; d.customProgramCacheKey = () => 'gt-player-depth-3'; return d; };
const glassOf = (U) => { const m = new THREE.MeshStandardMaterial({ color: '#0b0d10', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38, depthWrite: false, envMapIntensity: 2.2, side: THREE.FrontSide }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DEFS + SKIN).replace('#include <beginnormal_vertex>', 'vec3 hp = position, objectNormal = normal; body(hp, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = hp;'); }; m.customProgramCacheKey = () => 'gt-player-glass-3'; return m; };

// the cut of a kit, which is all the shape depends on
function cutOf(k) {
  const pads = Math.min(1, k.pads ?? 1), early = LEATHERY(k), off = !k.pads;
  return { pads, bulk: k.bulk ?? 1, loose: k.loose ?? (off ? 0.05 : 0.01), ease: k.ease ?? (off ? 0.04 : 0.035), sleeve: Math.min(1.62, k.sleeve ?? 0.62), slack: k.slack ?? (k.long ? 0.05 : 0), long: !!k.long, thigh: off ? 0 : k.thigh ?? 0.035, knee: off ? 0 : k.knee ?? 0.03, hem: k.long ? T_ANKLE : k.hem ?? 1.62, sock: k.sock ?? 1.6, boot: k.boot ?? (early ? 0.3 : 0.08), vee: k.vee ?? 0.05, out: !!k.out, cleats: !off, towel: !!(k.gear?.TOWEL), hand: k.gloves ? 1.1 : 1.04, lace: !k.body, turned: !!k.turned, tie: !!k.tie, headset: !!(k.gear?.SET), hat: k.hat, vend: !!k.vend };
}
const T_ANKLE = 2.74;
// (0.35, which gameday.js gives the men of the segregated years, is a light one)
const SKINS = ['#8d6047', '#6d4530', '#bf9377', '#a9785b', '#4b2f22', '#5b3a2a'].map((h) => new THREE.Color(h));
const DARK = [0, 1, 0, 0, 1, 1], HEADS = [['head.m0', 'head.m5', 'head.m1'], ['head.m3', 'head.m4', 'head.m3']];
const _x = new THREE.Vector3(), E = new THREE.Euler(), rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const ACROSS = W + 5, KEYS = ['position', 'normal', 'aBone', 'aWgt', 'aBig', 'aUv'];
const REST = { up: [[0.6603, -0.7510, -0.0006], [0.4962, -0.4815, 0.7226]], leg: [[0.0987, -0.9919, 0.0804], [0.0934, -0.9951, -0.0320]] };

const COARSE = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
// a side in one dress. who: [{ num, skin 0..1, big 0..1 }]
export class Side {
  constructor(parent, kit, who, { shadow = true, tall = 6.1, small = COARSE() } = {}) {
    this.n = who.length; this.who = who; this.parent = parent; this.tall = tall; this.kit = kit; this.a = new Float32Array(ACROSS * 4 * this.n); this.shadow = shadow; this.small = small;
    this.tex = new THREE.DataTexture(this.a, ACROSS, this.n, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    this.U = clothes(kit, small); this.U.uJoints.value = this.tex; this.mats = {}; this.depth = depthOf(this.U); this.cut = cutOf(kit); this.kind = kit.helmet ?? 'none';
    this.sets = []; this.at = {}; this.hands = who.map(() => [new THREE.Vector3(), new THREE.Vector3()]); this.M = who.map(() => new THREE.Matrix4()); this.feet = who.map(() => [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()]);
    const g = kit.gear ?? {}, helm = !['none', 'cap', 'tray'].includes(this.kind);
    who.forEach((w, i) => {
      const s = rnd(i + 3.7, (w.num ?? 0) + 1.3), big = w.big ?? 0, skin = Math.floor((w.skin ?? 0.5) * 5.99), c = SKINS[skin].clone(); if (skin === 2) c.lerp(SKINS[3], rnd(i, 4.4) * 0.8); let bits = 0;
      for (const k in g) { const p = Array.isArray(g[k]) ? g[k][big > 0.5 ? 1 : 0] : g[k]; if (rnd(i * 1.7 + HAS[k] * 0.013, s * 9) < p) bits += HAS[k]; }
      w._head = w.skin >= 0.35 && w.skin <= 0.37 ? ['head.m0', 'head.m1', 'head.m6'][Math.floor(s * 2.99)] : HEADS[DARK[skin]][Math.floor(s * 2.99)]; w._glass = helm && (bits & HAS.VISOR) > 0;
      this.a.set([Math.min(1, Math.max(0, (big * 0.85 + 0.3 * (s - 0.5)) * (kit.heavy ?? 1))), w.num ?? -1, bits, s], (i * ACROSS + W + 3) * 4); this.a.set([c.r, c.g, c.b, (kit.soil ?? 0) * (rnd(i, 8.8) < 0.4 ? 0.12 : 0.3 + 1.1 * rnd(i, 8.8) ** 2)], (i * ACROSS + W + 4) * 4);
    });
  }
  // the mesh of one piece at one distance, made when first needed
  need(key, geo, mat, cast) {
    const hit = this.at[key]; if (hit) return hit;
    const s = geo(), g = new THREE.BufferGeometry(); for (const k of KEYS) g.setAttribute(k, s[k]); g.setIndex(s.index); g.setAttribute('iWho', new THREE.InstancedBufferAttribute(new Float32Array(this.n), 1));
    const q = new THREE.InstancedMesh(g, mat(), this.n); q.customDepthMaterial = this.depth; q.castShadow = cast && this.shadow; q.receiveShadow = true; q.frustumCulled = false; q.raycast = () => {}; q.matrixAutoUpdate = false; q.name = 'player'; q.count = 0; this.parent.add(q);
    const o = { q, k: 0, key, tris: s.tris }; this.sets.push(o); return (this.at[key] = o);
  }
  mat(near) { return this.mats[near] ??= material(this.U, near, near === 0 && !this.small && !['none', 'cap', 'tray', 'leather'].includes(this.kind)); }
  // one of them: his pose, where he stands (world), which way he looks (0: +z)
  set(i, v, x, y, z, yaw) {
    const a = this.a, o = i * ACROSS * 4; solve(v, a, o, this.hands[i]);
    const w = this.who[i], big = w.big ?? 0, s = FT * (w.tall ?? this.tall) / 5.85, b = 1 + 0.03 * big, m = this.M[i];
    m.makeRotationFromEuler(E.set(v[P.tp], yaw, v[P.tr], 'YXZ')).scale(_x.set(s * b, s, s * b)).setPosition(x, y + v[P.up] * s, z);
    for (const h of this.hands[i]) h.applyMatrix4(m);
    // where he bears on the ground, for the shade under him: the middle of each foot and of his trunk (w: how high it is off it, metres)
    for (const k of [0, 1, 2]) { const f = this.feet[i][k], e = k === 2, q = k ? P.fr : P.fl, t = v[k ? P.fyr : P.fyl], r = e ? 0.7 * Math.sin(v[P.cp]) : 0.28; f.set(e ? v[P.hx] + r * Math.sin(v[P.cy]) : v[q] + r * Math.sin(t), 0, e ? v[P.hz] + r : v[q + 2] + r * Math.cos(t), 1).applyMatrix4(m); f.w = Math.max(0, (e ? v[P.hy] - 0.5 : v[q + 1] - 0.3)) * s; }
    // how far he is bent at the knees, hips and elbows, his arms raised, his trunk bowed: the cloth follows
    const way = (bone, d, k) => a[o + bone * 12 + k * 4] * d[0] + a[o + bone * 12 + k * 4 + 1] * d[1] + a[o + bone * 12 + k * 4 + 2] * d[2], turn = (b1, d1, b2, d2) => { let c = 0; for (let k = 0; k < 3; k++) c += way(b1, d1, k) * way(b2, d2, k); return Math.acos(Math.max(-1, Math.min(1, c))); }, e = o + W * 4, side = (d, l) => (l ? d : [-d[0], d[1], d[2]]);
    for (const l of [1, 0]) { const n = 1 - l; a[e + n] = turn(l ? 13 : 14, side(REST.leg[0], l), l ? 15 : 16, side(REST.leg[1], l)); a[e + 2 + n] = turn(0, [0, -1, 0], l ? 13 : 14, side(REST.leg[0], l)); a[e + 4 + n] = turn(l ? 7 : 8, side(REST.up[0], l), l ? 9 : 10, side(REST.up[1], l)); a[e + 6 + n] = Math.max(0, turn(2, [0, -1, 0], l ? 7 : 8, side(REST.up[0], l)) - 0.7); }
    a[e + 8] = turn(0, [0, 1, 0], 2, [0, 1, 0]); a[e + 9] = turn(0, [0, 0, 1], 2, [0, 0, 1]);
  }
  // draw: the nearest in full, those within `near` and a little beyond in less, the rest in little
  end(eye, near) {
    for (const s of this.sets) s.k = 0;
    const put = (s, i) => { s.q.setMatrixAt(s.k, this.M[i]); s.q.geometry.attributes.iWho.setX(s.k++, i); }, { kit, kind, cut } = this, fem = kit.body, near0 = Math.min(near * 0.5, this.small ? 0 : this.shadow ? 15 : 9);
    this.who.forEach((w, i) => {
      if (w.off) return;
      const e = this.M[i].elements, d = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z), lod = d < near0 ? 0 : d < near * 1.35 ? 1 : 2, head = kit.head ?? w._head;
      if (fem) { put(this.need('b' + lod, () => woman(fem, kit.head, lod), () => this.mat(lod), true), i); return; }
      put(this.need('b' + lod, () => body(cut, kind, lod, lod ? HEADS[DARK[Math.floor((this.who[0].skin ?? 0.5) * 5.99)]][0] : null), () => this.mat(lod), true), i);
      if (lod === 0) { put(this.need('h' + head, () => headOf(head, kind), () => this.mat(0), true), i); if (w._glass) put(this.need('v', visor, () => (this.mats.v ??= glassOf(this.U)), false), i); }
    });
    for (const s of this.sets) { s.q.count = s.k; s.q.visible = s.k > 0; if (s.k) { s.q.instanceMatrix.needsUpdate = true; s.q.geometry.attributes.iWho.needsUpdate = true; } }
    this.tex.needsUpdate = true;
  }
  dispose() { for (const s of this.sets) { this.parent.remove(s.q); s.q.dispose(); for (const k of KEYS) s.q.geometry.deleteAttribute(k); s.q.geometry.setIndex(null); s.q.geometry.dispose(); } this.tex.dispose(); for (const k in this.mats) this.mats[k].dispose(); this.depth.dispose(); }
}

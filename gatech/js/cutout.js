// The stadium shown as a model: its block cut out of the ground along the streets round it, on a plinth,
// before a plain backdrop. Nothing else is drawn, so nothing else can be scrolled to. Going to a seat or onto
// the field the cut opens (the clipping planes run outwards) and the block, the streets and the
// skyline are there, as they are seen from inside. `k`: 0 the model, 1 the whole view.
//
// What lies wholly outside the cut is on the second layer, which the camera sees only while the cut is
// open: it costs the model nothing. A building the edge would slice is left out whole (main.js: applyLife).
import * as THREE from 'three';
import { LOD, CUT } from './cells.js';

// the middle of Techwood Drive's far kerb, North Avenue's, Bobby Dodd Way's, and the back of the west deck
export const EDGE = { x0: 86.4, x1: 265.6, z0: -149, z1: 156 };
const FAR = 9000, DEEP = 9;

export const insideEdge = (bb) => bb[0] >= EDGE.x0 && bb[1] <= EDGE.x1 && bb[2] >= EDGE.z0 && bb[3] <= EDGE.z1;

export class Cutout {
  constructor(app) {
    this.app = app; this.k = 0; this.to = 0; this.night = 0;
    const V = (x, z) => new THREE.Vector3(x, 0, z);
    this.planes = [new THREE.Plane(V(1, 0), 0), new THREE.Plane(V(-1, 0), 0), new THREE.Plane(V(0, 1), 0), new THREE.Plane(V(0, -1), 0), new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e6)];
    app.renderer.clippingPlanes = this.planes;      // (always five: the shaders are compiled for their number)
    this.group = new THREE.Group(); this.group.name = 'plinth';
    this.group.add(this.skirt(), this.shade());
    app.scene.add(this.group, this.backdrop());
    this.apply();
  }

  // the cut faces of the ground: a band of the soil under the turf and the paving, then plain stone
  skirt() {
    const { terrain } = this.app, { x0, x1, z0, z1 } = EDGE, i = 0.04, step = 1.5, pos = [], col = [], idx = [];
    const ring = [[x0 + i, z0 + i], [x1 - i, z0 + i], [x1 - i, z1 - i], [x0 + i, z1 - i], [x0 + i, z0 + i]], pts = [];
    let low = Infinity;
    for (let s = 0; s < 4; s++) {
      const [ax, az] = ring[s], [bx, bz] = ring[s + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / step);
      for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, y = terrain.heightAt(x, z) + 0.12; low = Math.min(low, y); pts.push([x, y, z, k === n]); }
    }
    const base = this.base = low - DEEP, soil = new THREE.Color('#6d5b49'), stone = new THREE.Color('#e4e2dc');
    for (const [x, y, z] of pts) for (const [h, c] of [[y, soil], [y - 1.1, soil], [y - 1.1, stone], [base, stone]]) { pos.push(x, h, z); col.push(c.r, c.g, c.b); }
    pts.forEach((p, k) => { if (p[3]) return; for (const o of [0, 2]) { const a = k * 4 + o, b = a + 4; idx.push(a, a + 1, b, b, a + 1, b + 1); } });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
    m.name = 'plinth-sides';
    return m;
  }
  // its shadow on the table
  shade() {
    const w = EDGE.x1 - EDGE.x0, d = EDGE.z1 - EDGE.z0, pad = 70, g = new THREE.PlaneGeometry(w + pad * 2, d + pad * 2).rotateX(-Math.PI / 2);
    const m = this.shadeMat = new THREE.ShaderMaterial({
      uniforms: { k: { value: 0.3 }, h: { value: new THREE.Vector3(w / 2, d / 2, pad) } }, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 p; uniform vec3 h; uniform float k; void main() { vec2 q = max(abs(p) - h.xy, 0.0); float a = 1.0 - clamp(length(q) / h.z, 0.0, 1.0); gl_FragColor = vec4(0.0, 0.0, 0.0, a * a * a * k); }',
    });
    const o = new THREE.Mesh(g, m);
    o.position.set((EDGE.x0 + EDGE.x1) / 2, this.base + 0.05, (EDGE.z0 + EDGE.z1) / 2); o.renderOrder = -90; o.name = 'plinth-shade';
    return o;
  }
  // behind everything, over the sky: paler where the model stands
  backdrop() {
    const m = this.backMat = new THREE.ShaderMaterial({
      uniforms: { a: { value: 1 }, mid: { value: new THREE.Color() }, rim: { value: new THREE.Color() }, aspect: { value: 1 } }, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0.99999, 1.0); }',
      fragmentShader: 'varying vec2 q; uniform vec3 mid, rim; uniform float a, aspect; void main() { vec2 d = (q - vec2(0.0, -0.05)) * vec2(max(aspect, 1.0) * 0.62, 0.8); gl_FragColor = vec4(mix(mid, rim, smoothstep(0.0, 1.25, length(d))), a); }',
    });
    const o = this.back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    o.frustumCulled = false; o.renderOrder = -100; o.name = 'backdrop'; o.raycast = () => {};
    return o;
  }

  // once the scene is built: what is wholly outside goes to the second layer, now or when it is made
  sort() {
    const box = new THREE.Box3(new THREE.Vector3(EDGE.x0, -500, EDGE.z0), new THREE.Vector3(EDGE.x1, 500, EDGE.z1)), s = new THREE.Sphere();
    const skip = new Set([this.group, this.back, this.app.sky.sky, this.app.crowd?.group, this.app.humans?.group, this.app.grass?.mesh]);
    this.out = (sphere) => !box.intersectsSphere(sphere);
    const go = (o) => {
      if (skip.has(o)) return;
      if ((o.isMesh || o.isPoints) && o.geometry?.attributes.position) {
        const b = o.isInstancedMesh ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : o.geometry.boundingSphere;
        if (b && b.radius > 0 && Number.isFinite(b.radius) && this.out(s.copy(b).applyMatrix4(o.matrixWorld))) o.layers.set(1);
      }
      for (const c of o.children) go(c);
    };
    this.app.scene.updateMatrixWorld(true);
    go(this.app.scene);
    LOD.outside = this.out;
  }

  get model() { return this.k === 0; }
  open(on, now = false) { this.to = on ? 1 : 0; if (now || this.app.STILL || this.app.reducedMotion.matches) this.k = this.to; this.apply(); }
  update() {
    // (by the clock, as the camera's flight is: on a slow device they still arrive together)
    const now = performance.now(), gone = Math.min(1, (now - (this.last ?? now)) / 1000); this.last = now;
    if (this.k !== this.to) { const d = gone / 1.5; this.k = this.to > this.k ? Math.min(1, this.k + d) : Math.max(0, this.k - d); this.apply(); }
    const n = this.night, m = this.backMat.uniforms;
    m.mid.value.copy(LIGHT[0]).lerp(DARK[0], n); m.rim.value.copy(LIGHT[1]).lerp(DARK[1], n);
    m.aspect.value = this.app.camera.aspect;
    this.shadeMat.uniforms.k.value = THREE.MathUtils.lerp(0.26, 0.5, n);
  }
  apply() {
    const { app, k } = this, e = k >= 1 ? 1e6 : FAR * k ** 4, P = this.planes;
    P[0].constant = -(EDGE.x0 - e); P[1].constant = EDGE.x1 + e; P[2].constant = -(EDGE.z0 - e); P[3].constant = EDGE.z1 + e;
    P[4].constant = k > 0 ? 1e6 : -(this.base - 0.02);      // (foundations go deeper than the plinth)
    CUT.uCut.value.set(EDGE.x0 - e, EDGE.z0 - e, EDGE.x1 + e, EDGE.z1 + e);
    const model = k === 0;
    if (model) app.camera.layers.disable(1); else app.camera.layers.enable(1);
    this.group.visible = model;
    this.back.visible = k < 0.6; this.backMat.uniforms.a.value = 1 - THREE.MathUtils.smoothstep(k, 0.05, 0.6);
    app.sky.sky.visible = !model;
    for (const m of [app.clouds?.mesh, app.stars]) if (m) m.visible = k > 0.5 && !(m !== app.stars && app.sky.grey);
    app.sky.fog.density = model ? 1e-6 : app.cfg.fogDensity * Math.min(1, k * 2);
    if (model !== this.was) { this.was = model; app.applyLife?.(); }
  }
}
// (light, not screen colours: the grade makes them a pale grey by day and a deep blue by night)
const C = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
export const LIGHT = [C(1.9, 2.0, 2.1), C(1.1, 1.3, 1.5)], DARK = [C(0.02, 0.05, 0.12), C(0.004, 0.01, 0.03)];

// The ground one can walk on round the stadium and under its stands: every wall, column, louvre and parked thing of
// the year's stadium that stands between the knee and the head closes the half metre it is in; slabs laid on the
// ground are stood on. Reckoned once a year, when somebody first stands there.
import * as THREE from 'three';
import { EDGE } from './cutout.js';

const C = 0.5, W = Math.ceil((EDGE.x1 - EDGE.x0) / C), H = Math.ceil((EDGE.z1 - EDGE.z0) / C);
export const GRID = { C, W, H };

export class Ways {
  // (own: by the ground as it lay in the very year. The visitor's own are reckoned by the ground before the field was levelled, up to 4 m
  // out in places: put right, floors drawn over the lowered ground, as North Avenue's vestibule, would count as walls and shut him out)
  constructor(app, own = false) { this.app = app; this.own = own; this.year = null; }
  // meshes: what is drawn of the stadium
  reckon(meshes, year) { while (!this.ahead(meshes, year, 50)); }
  // the same before it is asked for, `ms` thousandths of a second at a time; true when it is done
  ahead(meshes, year, ms) {
    if (this.year === year) return true;
    if (this.part?.meshes !== meshes || this.part.year !== year) this.part = { meshes, year, g: this.steps(meshes, year) };
    const end = performance.now() + ms; do if (this.part.g.next().done) { this.part = null; return true; } while (performance.now() < end);
    return false;
  }
  // the same a little at a time, for those who can wait (strollers.js)
  *steps(meshes, year) {
    this.year = null;
    // (the ground as it lay in the year, with the paving laid round the stadium since: Terrain.floorAt)
    const now = this.own || year >= 1988 ? year : 0;
    if (this.now !== now) { this.now = now; this.land = null; }
    const T = this.app.terrain, land = this.land ??= new Float32Array(W * H).fill(NaN);
    const shut = this.shut = new Uint8Array(W * H), slab = this.slab = new Float32Array(W * H);
    const landAt = (k) => (Number.isNaN(land[k]) ? land[k] = T.floorAt(EDGE.x0 + (k % W + 0.5) * C, EDGE.z0 + (Math.floor(k / W) + 0.5) * C, this.own ? year : 0) : land[k]);
    const low = T.heightAt(T.field.cx, T.field.cz) - 1, P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], M = new THREE.Matrix4();
    const mark = (x, y, z, flat) => {
      const i = Math.floor((x - EDGE.x0) / C), j = Math.floor((z - EDGE.z0) / C);
      if (i < 0 || j < 0 || i >= W || j >= H) return;
      const k = j * W + i, up = y - landAt(k);
      // (the arcade on Techwood Drive stands on the pavement, higher than the ground inside it)
      if (x > 244.5 && x < 249) { const s = y - landAt(k + 8); if (s > 0.55 && s < 1.9) shut[k] = 1; }
      // (under the east stand and the south one: no source shows what is inside, so nobody is let in)
      if (up >= 1.9 && year >= 1924 && x > 113 && x < 245.5 && z > -57 && z < 125) shut[k] = 1;
      if (up > 0.55 && up < 1.9) shut[k] = 1; else if (flat && up > 0.02 && up <= 0.55 && up > slab[k]) slab[k] = up;
    };
    const mesh = function* (o, m) {
      const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count;
      const top = low + 16; let done = 0;
      for (let t = 0; t + 2 < n; t += 3) {
        if (t % 1536 === 0) yield;
        for (let q = 0; q < 3; q++) P[q].fromBufferAttribute(p, ix ? ix.getX(t + q) : t + q).applyMatrix4(m);
        const [a, b, c] = P, ax = a.x, ay = a.y, az = a.z;
        if (Math.min(a.y, b.y, c.y) > top || Math.max(a.y, b.y, c.y) < low) continue;
        const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, flat = Math.abs(ny) > 0.8 * Math.hypot(nx, ny, nz);
        const nu = Math.ceil(Math.hypot(ux, uy, uz) / 0.4) || 1, nv = Math.ceil(Math.hypot(vx, vy, vz) / 0.4) || 1;
        // (by what is marked: one great slab is as long a step as a thousand small pieces)
        for (let i = 0; i <= nu; i++) { if ((done += nv) > 1500) { done = 0; yield; } for (let j = 0; j <= nv; j++) { const s = i / nu, r = j / nv; if (s + r > 1.0001) break; mark(ax + ux * s + vx * r, ay + uy * s + vy * r, az + uz * s + vz * r, flat); } }
      }
    };
    for (const o of meshes) {
      if (!o.geometry?.attributes.position?.array) continue;
      o.updateWorldMatrix(true, false);
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); yield* mesh(o, M.premultiply(o.matrixWorld)); }
      else yield* mesh(o, o.matrixWorld);
    }
    this.year = year;
  }
  at(x, z) { const i = Math.floor((x - EDGE.x0) / C), j = Math.floor((z - EDGE.z0) / C); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; }
  free(x, z) { const k = this.at(x, z); return k >= 0 && !this.shut[k]; }
  floor(x, z) { return this.app.terrain.floorAt(x, z, this.app.terrain.now) + (this.slab[this.at(x, z)] || 0); }
  // the free spot nearest to a point
  near(x, z, reach = 4) {
    for (let r = 0; r <= reach; r += 0.5) for (let a = 0; a < 12; a++) { const p = [x + r * Math.cos(a * Math.PI / 6), z + r * Math.sin(a * Math.PI / 6)]; if (this.free(...p) && !this.app.walk.world.blockedAt?.(...p)) return p; }
    return null;
  }
}

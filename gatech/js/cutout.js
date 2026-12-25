// The stadium stands clear in a haze that begins at the edge of its block and hides what lies beyond, but for the skyline
import * as THREE from 'three';

// the middle of Techwood Drive's far kerb, North Avenue's, Bobby Dodd Way's, and the back of the west deck
export const EDGE = { x0: 86.4, x1: 265.6, z0: -149, z1: 156 };



export class Cutout {
  constructor(app) { this.app = app; this.k = 0; this.to = 0; this.apply(); }
  open(on, now = false) { this.to = on ? 1 : 0; if (now || this.app.STILL || this.app.reducedMotion.matches) this.k = this.to; this.apply(); }
  update() {
    // (by the clock, as the camera's flight is: on a slow device they still arrive together)
    const now = performance.now(), gone = Math.min(1, (now - (this.last ?? now)) / 1000); this.last = now;
    if (this.k !== this.to) { const d = gone / 1.5; this.k = this.to > this.k ? Math.min(1, this.k + d) : Math.max(0, this.k - d); }
    this.apply();
  }
  apply() {
    const { app, k } = this, veil = Math.round(8 * (1 - THREE.MathUtils.smoothstep(k, 0, 0.8)));
    app.sky.fog.density = veil + app.cfg.fogDensity;
    for (const m of [app.clouds?.mesh, app.stars]) if (m) m.visible = !(m !== app.stars && app.sky.grey);
  }
}

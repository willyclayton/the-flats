// Models of the stadium made in Blender, one to a span of years (gatech/models/README.md).
// models/models.json lists them: [{ "file": "1925.glb", "from": 1925, "to": 1947, "field": false }].
// `from` is the first year shown, `to` the first year not shown (left out: to today). `field`: true
// when the model has its own field; else the app's painted one is kept under it. In those years the
// model stands in place of the drawn stands. Each is fetched the first time its years are near.
import * as THREE from 'three';

const NEAR = 6;      // years ahead of its own a model is fetched

export class Models {
  constructor(parent, originIn) {
    this.originIn = originIn;
    this.group = new THREE.Group(); this.group.name = 'stadium-models';
    parent.add(this.group);
    this.list = []; this.onChange = null;
  }
  async load(list, base = 'models/') {
    this.base = base;
    this.list = (list || []).filter((m) => m.file && Number.isFinite(m.from)).map((m) => ({ ...m, to: m.to ?? 99999, obj: null, state: 'idle' }));
  }
  // the model standing in for the drawn stadium in a year (once it has arrived)
  at(year) { return this.list.find((m) => m.obj && year >= m.from && year < m.to) || null; }
  show(year) {
    const on = this.at(year);
    for (const m of this.list) {
      if (m.obj) m.obj.visible = m === on;
      if (m.state === 'idle' && year >= m.from - NEAR && year < m.to + NEAR) this.fetch(m);
    }
  }
  async fetch(m) {
    m.state = 'loading';
    try {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const { scene } = await new GLTFLoader().loadAsync(this.base + m.file);
      scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } if (o.isLight || o.isCamera) o.visible = false; });
      if (m.scale) scene.scale.setScalar(m.scale);
      if (m.turn) scene.rotation.y = -m.turn * Math.PI / 180;       // (degrees clockwise from above)
      const o = m.origin ? m.origin : this.originIn(m.from), d = m.move || [0, 0, 0];     // (move: [east, up, south], metres)
      scene.position.set(o[0] + d[0], o[1] + d[1], o[2] + d[2]);
      scene.visible = false; this.group.add(scene);
      m.obj = scene; m.state = 'ready';
      this.onChange?.();
    } catch (e) { m.state = 'failed'; console.error('stadium model', m.file, e.message); }
  }
}

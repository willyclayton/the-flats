import { tileKit } from './grantFinish.js';
// Models of the stadium made in Blender, one to a span of years (gatech/models/README.md).
// models/models.json lists them: [{ "file": "1925.glb", "from": 1925, "to": 1947, "field": false }].
// `from` is the first year shown, `to` the first year not shown (left out: to today). `field`: true
// when the model has its own field; else the app's painted one is kept under it. In those years the
// model stands in place of the drawn stands. Additive kits use the native seats and field.
// Distance-gated kits load on first approach and stay available when scrubbing.
import * as THREE from 'three';
import { CROWD } from './stadium.js';
import { LOD } from './cells.js';

// The benches of a stand give way to the crowd painted on its steps, from where the bodies end (crowd.js): they stood on the
// paint and hid it, and a full stand looked empty from across the field.
function underCrowd(material) {
  if (material.userData.under) return; material.userData.under = true;
  const was = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    was?.call(material, sh, r);
    Object.assign(sh.uniforms, { uCrowdK: CROWD.uCrowd, uFanK: CROWD.uFan, uEyeK: LOD.uEye });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCrowdK; uniform vec3 uFanK, uEyeK;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nif (uCrowdK > 0.5 && distance((modelMatrix * instanceMatrix[3]).xyz, uEyeK) > uFanK.z) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);\n#endif');
  };
  material.customProgramCacheKey = () => 'kit-under-crowd';
}


// Blender linked duplicates share mesh and material. Collapse them per kit
// without touching arbitrary replacement scenes (skins, animations etc.).
// (east: what stands farther east than this is left out; without: what is made of this material)
function instanceKit(scene, seats = false, { east = Infinity, without = '' } = {}) {
  const sets = new Map();
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || o.matrixWorld.elements[12] > east || o.material.name === without) return;
    const k = o.geometry.uuid + o.material.uuid;
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push(o);
  });
  const group = new THREE.Group();
  for (const set of sets.values()) {
    const {geometry,material} = set[0];
    tileKit(material);
    if (seats) {
      underCrowd(material);
      // (the gold chairs, about #c2a15a in sun on the photographs of 2005 and 2020)
      if (material.name === 'chair') material.color.setRGB(0.82, 0.86, 1.35, THREE.LinearSRGBColorSpace);
    }
    const mesh = new THREE.InstancedMesh(geometry,material,set.length);
    set.forEach((o,i) => mesh.setMatrixAt(i,o.matrixWorld));
    mesh.name = set[0].name;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

const NEAR = 6;      // years ahead of its own a model is fetched

export class Models {
  constructor(parent, originIn, grade) {
    this.originIn = originIn;
    this.grade = grade;
    this.group = new THREE.Group(); this.group.name = 'stadium-models';
    parent.add(this.group);
    this.list = []; this.onChange = null;
  }
  async load(list, base = 'models/') {
    this.base = base;
    this.list = (list || []).filter((m) => m.file && Number.isFinite(m.from)).map((m) => ({ ...m, to: m.to ?? 99999, obj: null, state: 'idle' }));
  }
  // the model standing in for the drawn stadium in a year (once it has arrived)
  at(year) { return this.list.find((m) => m.mode !== 'add' && m.obj && year >= m.from && year < m.to) || null; }
  show(year, eye = this.eye) {
    this.eye = eye;
    const on = this.at(year);
    for (const m of this.list) {
      if (m.mode === 'add') {
        const [x,y,z] = m.origin || this.originIn(m.from);
        const [dx,dy,dz] = m.focus || [0,0,0];
        const near = eye && Math.hypot(eye.x-x-dx,eye.y-y-dy,eye.z-z-dz) <= (m.distance ?? 150);
        const active = !on && year >= m.from && year < m.to && near;
        if (m.obj) m.obj.visible = !!active;
        if (active && m.state === 'idle') m.pending = this.fetch(m);
      } else {
        if (m.obj) m.obj.visible = m === on;
        if (m.state === 'idle' && year >= m.from - NEAR && year < m.to + NEAR) this.fetch(m);
      }
    }
  }
  loadingFor(year) {
    return this.list.filter(m => m.state === 'loading' && m.pending &&
      year >= m.from && year < m.to).map(m => m.pending);
  }
  async fetch(m) {
    m.state = 'loading';
    try {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const path = this.base + m.file;
      const hash = globalThis.__dataV?.[path];
      let { scene } = await new GLTFLoader().loadAsync(hash ? path + "?v=" + hash : path);
      if (m.mode === 'add') scene = instanceKit(scene, /^seats-/.test(m.file), m);
      scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } if (o.isLight || o.isCamera) o.visible = false; });
      if (m.scale) scene.scale.setScalar(m.scale);
      if (m.turn) scene.rotation.y = -m.turn * Math.PI / 180;       // (degrees clockwise from above)
      const o = m.origin ? m.origin : this.originIn(m.from), d = m.move || [0, 0, 0];     // (move: [east, up, south], metres)
      scene.position.set(o[0] + d[0], o[1] + d[1], o[2] + d[2]);
      if (m.sill) scene.position.y = Math.min(...m.sill.map(([x,z])=>this.grade(x,z))) - .7;
      if (m.coping) scene.position.y = Math.max(...m.coping.map(([x,z])=>this.grade(x,z))) - .3;
      scene.visible = false; this.group.add(scene);
      m.obj = scene; m.state = 'ready';
      this.onChange?.();
    } catch (e) { m.state = 'failed'; console.error('stadium model', m.file, e.message); }
  }
}

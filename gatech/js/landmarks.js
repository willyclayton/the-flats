import { finish } from './grantFinish.js';
// What the footprints alone cannot draw, each on the clock:
//   - the stadium: the field and the stands as they were added round it, from the wooden stands on
//     the map of 1911 to the north upper deck of 2003;
//   - the crowns of Downtown's and Midtown's towers.
// A Blender model given for a span of years (models.js) takes the place of the drawn stadium then.
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { STADIUM } from './data/history.js';
import { GRANT_FIELD } from './data/stadium.js';
import { PENCIL, pencilOct } from './data/pencil.js';
import { CROWD, seatsMaterial, buildBowl, buildGrantField } from './stadium.js';
import { Models } from './models.js';
import { fieldPaint } from './fieldPaint.js';
export { CROWD };
import { obb } from './buildings.js';
import { NOW } from './ground.js';

const centroidOf = (r) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);

// outlines filled and laid on the ground: cut into pieces under 1.6 m so that they follow it
function drape(rings, at) {
  const pos = [];
  const cut = (a, b, c) => {
    const e = [[a, b, c], [b, c, a], [c, a, b]].map((t) => [Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), t]).sort((p, q) => q[0] - p[0])[0];
    if (e[0] > 1.6) { const [p, q, r] = e[1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; cut(p, m, r); cut(m, q, r); return; }
    pos.push(...at(...a), ...at(...b), ...at(...c));
  };
  for (const ring of rings) {
    const v = ring.map(([x, z]) => new THREE.Vector2(x, z));
    if (v.length > 1 && v[0].distanceTo(v[v.length - 1]) < 0.01) v.pop();
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v, [])) {
      const A = [v[i].x, v[i].y], B = [v[j].x, v[j].y], C = [v[k].x, v[k].y];
      const up = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0;
      if (up) cut(A, B, C); else cut(A, C, B);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

export function buildLandmarks({ terrain, osm, records, ground, lidar = null }) {
  const group = new THREE.Group(); group.name = 'landmarks';
  const timed = [];
  // (a clear screen or a net throws no shadow: the shadow map knows only whole ones)
  const add = (obj, from, to = 99999, grow = 0.85) => { obj.traverse((o) => { if (o.isMesh) { o.castShadow = !(o.material.transparent && o.material.opacity < 0.6); o.receiveShadow = true; } }); if (!obj.parent) group.add(obj); timed.push({ obj, from, to, grow, sy: obj.scale.y }); return obj; };
  const concrete = new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.9 });
  let stadiumOutlines = [], stadiumLit = [], models = null;

  // ------------------------------------------------------------ Grant Field
  const painted = [];   // (the stands' materials: crowd.js finds the seats by them)
  const F = ground.field;
  if (F) {
    const gy = terrain.heightAt(F.cx, F.cz);
    const yaw = Math.atan2(-F.ez, F.ex);            // the field's long axis
    const frame = new THREE.Group(); frame.position.set(F.cx, gy, F.cz); frame.rotation.y = yaw;
    group.add(frame);
    const seats = seatsMaterial(); painted.push(seats);
    // (the pieces from the photographs and maps are set in the world's own axes, not the pitch's)
    const world = new THREE.Group(); world.position.set(F.cx, gy, F.cz); group.add(world);
    // (a model's own origin is the middle of the field in its first year, those of 1947-2001 a point 3.7 m south of it, and 0.3 m over the grass: they were made to that)
    const fieldAt = (y) => (y >= 2002 ? [F.cx, F.cz] : (GRANT_FIELD.fields.find((f) => y < f.g) || GRANT_FIELD.fields[0]).c);
    models = new Models(group, (y) => { const c = y >= 1947 && y < 2002 ? GRANT_FIELD.centre : fieldAt(y); return [c[0], gy + 0.3, c[1]]; });
    // the field's paint, sharp at any distance, in the look of the year (fieldPaint.js)
    const tilt = Math.asin(Math.max(-1, Math.min(1, F.ex * (F.ez > 0 ? -1 : 1))));
    const paint = fieldPaint((y) => { const c = fieldAt(y); return [c[0] - F.cx, 0.08, c[1] - F.cz]; }, -tilt);
    world.add(paint); add(paint, 1910, 99999, 0.3).castShadow = false;
    // before 2003: every stand, the track, the press box and the lights from the photographs and
    // maps of their years (data/stadium.js, drawn by stadium.js), in the world's own axes
    const gf = buildGrantField({ data: GRANT_FIELD, terrain, frame: world, origin: [F.cx, gy, F.cz], add, seats });
    stadiumOutlines = gf.outlines; stadiumLit = gf.lit;
    // the paving under the upper deck's rakers (its footprint: STADIUM N2), laid over the grade in small pieces; the plaza beyond it: data/yards.js
    const slabs = [[[96.5, -92.5], [112, -103], [200, -103], [200, -111.5], [218, -111.5], [218, -73], [136, -73], [113, -60]]];
    const pavement = new THREE.Mesh(drape(slabs, (x, z) => [x - F.cx, terrain.heightAt(x, z, 0, NOW) - gy + 0.13, z - F.cz]), finish(concrete.clone(), true));
    Object.assign(pavement.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    pavement.receiveShadow = true;
    world.add(pavement);
    add(pavement, 2003, 99999, 0.01).castShadow = false;
    buildBowl(STADIUM.stands, frame, add, seats, F, stadiumOutlines, GRANT_FIELD.pieces.find((p) => p.id === 'track71'));
  }

  const builtIn = timed.length;   // (all of the above is the stadium's: models.js stands in for it)

  // ------------------------------- Bank of America Plaza: the pencil's crown
  // as the lidar survey measured it (data/pencil.js, guidebook 4.28): above the roof an open
  // eight-sided pyramid of steel, gilded and lit yellow-orange at night, closed levels inside its
  // foot, and on it the obelisk covered in gold leaf. The girders' own pattern is not measured:
  // the hips, a ring at each measured level and the braces between them are drawn.
  let crownMat = null;
  for (const r of records) {
    if (r.crown !== 'pencil') continue;
    const gold = new THREE.MeshStandardMaterial({ color: 0x6e4c40, roughness: 0.65, metalness: 0.2, emissive: 0xff9a2a, emissiveIntensity: 0.0 });
    crownMat = gold;
    const parts = [];
    const beam = (a, b, t = 0.45) => {
      const d = new THREE.Vector3().subVectors(b, a), len = d.length();
      if (len < 0.05) return;
      const g = new THREE.CylinderGeometry(t, t, len, 4, 1);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      parts.push(g.toNonIndexed());
    };
    // (between the measured levels, a ring every 2.7 m and four uprights a side: how close the steel stands on a photograph of 2009-12, fits/cm-o1-2010.json, not each bar)
    const L = PENCIL.crown.map(([y, a, d]) => pencilOct(a, d).map(([u, v]) => new THREE.Vector3(u, y, v)));
    for (let i = 0; i < L.length; i++) for (let k = 0; k < 8; k++) {
      beam(L[i][k], L[i][(k + 1) % 8], i === 0 ? 0.5 : 0.32);               // a ring at each level
      if (i === L.length - 1) continue;
      beam(L[i][k], L[i + 1][k], 0.55);                                    // the hips
      beam(L[i][k], L[i + 1][(k + 1) % 8], 0.24); beam(L[i][(k + 1) % 8], L[i + 1][k], 0.24);   // braces
      const m = (a, b, f) => new THREE.Vector3().lerpVectors(a, b, f), j = (k + 1) % 8;
      for (const f of [1 / 3, 2 / 3]) beam(m(L[i][k], L[i + 1][k], f), m(L[i][j], L[i + 1][j], f), 0.2);
      for (const f of [0.2, 0.4, 0.6, 0.8]) beam(m(L[i][k], L[i][j], f), m(L[i + 1][k], L[i + 1][j], f), 0.18);
    }
    const pyramid = new THREE.Mesh(BufferGeometryUtils.mergeGeometries(parts), gold);
    // the closed levels inside its foot
    const dark = new THREE.MeshStandardMaterial({ color: 0x4a3630, roughness: 0.8 });
    const decks = PENCIL.decks.map(([y0, y1, a, d]) => {
      const sh = new THREE.Shape(pencilOct(a, d).map(([u, v]) => new THREE.Vector2(u, -v)));
      return new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    });
    const O = PENCIL.obelisk, hOb = O.y1 - O.y0;
    // (a four-sided cylinder's "radius" is to its corners; its faces are turned to the tower's)
    const ob = new THREE.CylinderGeometry(O.a1 * Math.SQRT2, O.a0 * Math.SQRT2, hOb, 4, 1).rotateY(Math.PI / 4).translate(0, O.y0 + hOb / 2, 0);
    const tip = new THREE.ConeGeometry(O.a1 * Math.SQRT2, O.tip - O.y1, 4).rotateY(Math.PI / 4).translate(0, (O.y1 + O.tip) / 2, 0);
    const leaf = new THREE.MeshStandardMaterial({ color: 0xc9b58e, roughness: 0.5, metalness: 0.4, emissive: 0xffa640, emissiveIntensity: 0.05 });
    const crown = new THREE.Group();
    crown.add(pyramid, new THREE.Mesh(BufferGeometryUtils.mergeGeometries(decks), dark), new THREE.Mesh(ob, leaf), new THREE.Mesh(tip, leaf));
    for (const m of crown.children) m.castShadow = true;
    crown.position.set(PENCIL.c[0], 0, PENCIL.c[1]);
    crown.rotation.y = -(PENCIL.deg * Math.PI) / 180;
    add(crown, r.built, r.gone, 0.3);
  }

  // ------------------------------------- crowns the sources describe on other towers
  const partsOf = new Map();
  for (const r of records) if (r.partOf) { if (!partsOf.has(r.partOf)) partsOf.set(r.partOf, []); partsOf.get(r.partOf).push(r); }
  const topOf = (r) => r.base + r.h + (r.rise || 0);
  const lit = new THREE.MeshStandardMaterial({ color: 0xe9e2d2, roughness: 0.55, metalness: 0.0, emissive: 0xffd9a0, emissiveIntensity: 0.0 });
  const goldPeak = new THREE.MeshStandardMaterial({ color: 0xe8b84a, roughness: 0.25, metalness: 1.0 });
  const finGlass = new THREE.MeshStandardMaterial({ color: 0x8fb3c8, roughness: 0.06, metalness: 0.7, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const litMats = [lit];
  for (const r of records) {
    if (!r.crown || r.crown === 'pencil' || r.partOf) continue;
    const ps = [r, ...(partsOf.get(r.id) || [])].filter((q) => !q.hidden);
    const top = ps.reduce((a, q) => (topOf(q) > topOf(a) ? q : a), ps[0]);
    if (r.crown === 'finial') {
      // One Atlantic Center: the gold peak on its copper pyramid
      const [cx, cz] = centroidOf(top.polys[0][0]);
      const g = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 10), goldPeak); ball.position.y = 1.2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.55, 6.5, 10), goldPeak); spike.position.y = 5.2;
      g.add(ball, spike); g.position.set(cx, topOf(top) - 0.6, cz);
      add(g, r.built, r.gone, 0.3);
    } else if (r.crown === 'twin') {
      // 191 Peachtree: each of its two towers carries a crown, lit at night: on the photograph,
      // an open octagonal lantern in the middle and a round domed turret at each corner
      const towers = ps.filter((q) => q.crownBase);
      for (const t of towers) {
        const O = obb(t.polys[0][0]);
        const g = new THREE.Group();
        const H = 8.5, rad = Math.min(O.L, O.W) * 0.42;
        const cols = 16;
        for (let i = 0; i < cols; i++) {
          const a = (i / cols) * Math.PI * 2;
          const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, H, 8), lit);
          c.position.set(Math.cos(a) * rad, H / 2, Math.sin(a) * rad); g.add(c);
        }
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.9, rad + 0.9, 1.6, 8, 1, true), lit); ring.position.y = H + 0.8; g.add(ring);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(rad + 0.9, rad * 0.45, 8), lit); cap.position.y = H + 1.6 + rad * 0.225; g.add(cap);
        for (const [su, sv] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const u = su * (O.L - 2.6), v = sv * (O.W - 2.6);
          const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 6, 12), lit); tur.position.set(u, 3, v); g.add(tur);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), lit); dome.position.set(u, 6, v); g.add(dome);
        }
        g.position.set(O.cx, topOf(t), O.cz);
        g.rotation.y = -Math.atan2(O.ez, O.ex);
        add(g, r.built, r.gone, 0.3);
      }
    } else if (r.crown === 'fins') {
      // 1180 Peachtree: two sweeping glass fins rising from its north and south walls
      const O = obb(top.polys[0][0]);
      // the long sides, the ones facing most nearly north and south
      const ns = Math.abs(O.ez) < Math.abs(O.ex);     // long axis runs east-west
      const y0 = topOf(top) - 24;
      for (const sgn of [-1, 1]) {
        const half = ns ? O.L : O.W, off = (ns ? O.W : O.L) + 0.6;
        const shape = new THREE.Shape();
        // a sail: rising along the wall from one end to the other above the roof
        shape.moveTo(-half, 0); shape.lineTo(half, 0); shape.lineTo(half, 24 + 15); shape.quadraticCurveTo(-half * 0.2, 24 + 7, -half, 24 + 1); shape.lineTo(-half, 0);
        const geo = new THREE.ShapeGeometry(shape, 12);
        const m = new THREE.Mesh(geo, finGlass);
        // the plane: along the long side, offset outward
        const ax = ns ? [O.ex, O.ez] : [-O.ez, O.ex], nx = ns ? [-O.ez, O.ex] : [O.ex, O.ez];
        m.position.set(O.cx + nx[0] * off * sgn, y0, O.cz + nx[1] * off * sgn);
        m.rotation.y = -Math.atan2(ax[1], ax[0]);
        m.castShadow = false;
        add(m, r.built, r.gone, 0.3);
      }
    }
  }

  function update(year) {
    const m = models?.at(year);
    timed.forEach((t, i) => {
      // (the drawn stadium stands aside for a model of these years; its field stays unless the
      // model brings its own)
      if (m && i < builtIn && !(t.obj.userData.field && !m.field)) { t.obj.visible = false; return; }
      const k = THREE.MathUtils.clamp((year - (t.from - t.grow)) / t.grow, 0, 1) * (year < t.to ? 1 : 0);
      t.obj.visible = k > 0.001;
      if (t.obj.visible && t.obj.userData.wake) { t.obj.userData.wake(); t.obj.userData.wake = null; }   // (stadium.js)
      if (t.obj.visible) t.obj.userData.year?.(year);
      t.obj.scale.y = Math.max(0.001, k) * t.sy;
    });
    models?.show(year);
  }
  return { group, update, painted, models, crownMat, litMats: [...litMats, ...stadiumLit], stadiumOutlines };
}

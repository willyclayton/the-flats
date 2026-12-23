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
import { CROWD, seatsMaterial, stand, buildGrantField } from './stadium.js';
import { Models } from './models.js';
export { CROWD };
import { obb } from './buildings.js';

const centroidOf = (r) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);

export function buildLandmarks({ terrain, osm, records, ground, lidar = null }) {
  const group = new THREE.Group(); group.name = 'landmarks';
  const timed = [];
  const add = (obj, from, to = 99999, grow = 0.85) => { obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); if (!obj.parent) group.add(obj); timed.push({ obj, from, to, grow, sy: obj.scale.y }); return obj; };
  const concrete = new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.9 });
  let stadiumOutlines = [], stadiumLit = [], models = null;

  // ------------------------------------------------------------ Grant Field
  const painted = [];   // (the stands' materials: crowd.js finds the seats by them)
  const F = ground.field;
  if (F) {
    const gy = terrain.heightAt(F.cx, F.cz) - 0.3;
    const yaw = Math.atan2(-F.ez, F.ex);            // the field's long axis
    const frame = new THREE.Group(); frame.position.set(F.cx, gy, F.cz); frame.rotation.y = yaw;
    group.add(frame);
    const seats = seatsMaterial(); painted.push(seats);
    // (the pieces from the photographs and maps are set in the world's own axes, not the pitch's)
    const world = new THREE.Group(); world.position.set(F.cx, gy, F.cz); group.add(world);
    // (a model's own origin is the middle of the field in its first year: it has moved twice)
    models = new Models(group, (y) => { const c = y >= 2003 ? [F.cx, F.cz] : (GRANT_FIELD.fields.find((f) => y < f.g) || GRANT_FIELD.fields[0]).c; return [c[0], gy + 0.3, c[1]]; });
    // the field's paint, sharp at any distance: lines and numbers from 1913 (with the mower's
    // stripes), and from the rebuilding of 2003 GT at midfield and GEORGIA TECH in the end zones
    // (gold edged in navy)
    const fieldPaint = (draw, from, to, order, at = null) => {
      const W = 2048, H = Math.round(2048 * 48.8 / 109.7);
      const mat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 - order, polygonOffsetUnits: -4 - order });
      const draft = () => {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        draw(cv.getContext('2d'), W, H, W / 109.7);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        mat.map = tex; mat.needsUpdate = true;
        return cv;
      };
      const paint = new THREE.Mesh(new THREE.PlaneGeometry(109.7, 48.8).rotateX(-Math.PI / 2), mat);
      paint.position.y = 0.37 + order * 0.01; paint.renderOrder = 2 + order; paint.receiveShadow = true;
      // (at: the middle of a field of an earlier era, its long axis north-south. Its paint is
      // drawn the first time its years are shown and the canvas let go once the picture is on the
      // graphics card: three more of these canvases cost a phone 13 MB of its memory)
      if (at) {
        paint.rotation.y = Math.PI / 2; paint.position.set(at[0] - F.cx, 0.37 + order * 0.01, at[1] - F.cz); world.add(paint);
        mat.opacity = 0;                             // (drawn, so that the renderer asks for it)
        paint.onBeforeRender = () => {
          paint.onBeforeRender = () => {};
          const cv = draft(); mat.opacity = 1; mat.map.onUpdate = () => { mat.map.onUpdate = null; cv.width = cv.height = 1; };
        };
      } else { draft(); frame.add(paint); }
      add(paint, from, to, 0.3); paint.userData.field = true;
      paint.castShadow = false;
    };
    const gridiron = ({ numbers = true } = {}) => (c, W, H, m) => {
      const X = (u) => W / 2 + u * m, Y = (v) => H / 2 + v * m, yd = 0.9144;
      // the mower's stripes, five yards wide
      for (let k = -10; k < 12; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,30,0,0.06)'; c.fillRect(X((k * 5 - 0) * yd), 0, 5 * yd * m, H); }
      c.fillStyle = 'rgba(250,250,245,0.95)';
      const lw = 0.13 * m;
      const line = (u0, v0, u1, v1, w = lw) => { if (u0 === u1) c.fillRect(X(u0) - w / 2, Y(v0), w, Y(v1) - Y(v0)); else c.fillRect(X(u0), Y(v0) - w / 2, X(u1) - X(u0), w); };
      const hw = 24.38, hl = 54.86;
      line(-hl, -hw, hl, -hw, 0.2 * m); line(-hl, hw, hl, hw, 0.2 * m);           // sidelines
      line(-hl, -hw, -hl, hw, 0.2 * m); line(hl, -hw, hl, hw, 0.2 * m);           // end lines
      for (let k = -10; k <= 10; k++) line(k * 5 * yd, -hw, k * 5 * yd, hw);         // goal and yard lines
      // hash marks every yard: by the sidelines and 60 ft in from them
      for (let k = -49; k <= 49; k++) {
        if (k % 5 === 0) continue;
        const u = k * yd;
        for (const v of [-hw + 0.3, hw - 0.9 - 0.3, -hw + 18.29 - 0.3, hw - 18.29 - 0.3]) line(u, v, u, v + 0.6);
      }
      // the numbers, every ten yards, upright to each sideline
      if (!numbers) return;
      c.font = `bold ${Math.round(1.83 * m)}px Georgia, "Times New Roman", serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 1; k <= 9; k++) {
        const n = String(k <= 5 ? k * 10 : (10 - k) * 10), u = (k * 10 - 50) * yd;
        for (const [v, rot] of [[-hw + 8.2, Math.PI], [hw - 8.2, 0]]) { c.save(); c.translate(X(u), Y(v)); c.rotate(rot); c.fillText(n, 0, 0); c.restore(); }
      }
    };
    fieldPaint(gridiron(), 2003, 99999, 0);
    // the fields before 2003, where the photographs of their years show them (data/stadium.js):
    // yard lines and hash marks, no numbers; the end zones hatched in diamonds where a picture
    // shows it (The Blue Print 1952)
    for (const f of GRANT_FIELD.fields) {
      fieldPaint(gridiron({ numbers: false }), f.y, f.g, 0, f.c);
      if (f.hatch) fieldPaint((c, W, H, m) => {
        c.strokeStyle = 'rgba(250,250,245,0.9)'; c.lineWidth = 0.14 * m;
        const ez = 9.144 * m, x0 = W / 2 - 54.86 * m, y0 = H / 2 - 24.38 * m, hh = 48.76 * m, d = hh / 8;
        for (const xs of [x0, W / 2 + 54.86 * m - ez]) {
          c.save(); c.beginPath(); c.rect(xs, y0, ez, hh); c.clip();
          for (let k = -2; k < 10; k++) { c.beginPath(); c.moveTo(xs, y0 + k * d); c.lineTo(xs + ez, y0 + k * d + ez); c.moveTo(xs, y0 + k * d + ez); c.lineTo(xs + ez, y0 + k * d); c.stroke(); }
          c.restore();
        }
      }, f.hatch[0], f.hatch[1], 1, f.c);
    }
    fieldPaint((c, W, H) => {
      const gold = '#c4a85a', navy = '#0b2a4a';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.font = `bold ${Math.round(H * 0.36)}px Georgia, "Times New Roman", serif`;
      c.lineWidth = H * 0.035; c.strokeStyle = navy; c.strokeText('GT', W / 2, H / 2);
      c.fillStyle = gold; c.fillText('GT', W / 2, H / 2);
      const ez = W * (9.14 / 109.7);
      for (const [x, rot] of [[ez / 2, -Math.PI / 2], [W - ez / 2, Math.PI / 2]]) {
        c.save(); c.translate(x, H / 2); c.rotate(rot);
        c.font = `bold ${Math.round(ez * 0.5)}px Georgia, "Times New Roman", serif`;
        c.lineWidth = ez * 0.06; c.strokeStyle = navy; c.strokeText('GEORGIA TECH', 0, 0);
        c.fillStyle = gold; c.fillText('GEORGIA TECH', 0, 0);
        c.restore();
      }
    }, 2003, 99999, 1);
    const halfL = 60, halfW = 24.4 + 5.5;          // touchline to the front row
    // the four sides: holder angle, outward direction in the world, end or side
    const cand = [
      { a: 0, d: [F.ex, F.ez], end: true }, { a: Math.PI, d: [-F.ex, -F.ez], end: true },
      { a: -Math.PI / 2, d: [-F.ez, F.ex], end: false }, { a: Math.PI / 2, d: [F.ez, -F.ex], end: false },
    ];
    const ends = cand.filter((c) => c.end).sort((p, q) => p.d[1] - q.d[1]);     // north first
    const sides = cand.filter((c) => !c.end).sort((p, q) => p.d[0] - q.d[0]);   // west first
    const spec = {
      N: { ...ends[0], len: 64, out: halfL + 8 }, S: { ...ends[1], len: 64, out: halfL + 8 },
      W: { ...sides[0], len: 118, out: halfW }, E: { ...sides[1], len: 118, out: halfW },
    };
    const lower = {};
    // the stands before 2003 from their recorded rows; from the rebuilding of 2003, as the 2018
    // lidar survey measured them (each side's front, depth and height: see STADIUM)
    // before 2003: every stand, the track, the press box and the lights from the photographs and
    // maps of their years (data/stadium.js, drawn by stadium.js), in the world's own axes
    const gf = buildGrantField({ data: GRANT_FIELD, terrain, frame: world, origin: [F.cx, gy, F.cz], add, seats });
    stadiumOutlines = gf.outlines; stadiumLit = gf.lit;
    for (const s of STADIUM.stands) {
      if (s.y >= (s.g ?? 99999) || s.y < 2002) continue;
      const upper = s.side.length > 1, side = s.side[0];
      const sp = spec[side];
      const lw = lower[s.lower || side];
      const o = s.out !== undefined ? { y0: s.y0 ?? 0, out0: s.out, riser: s.riser, tread: s.tread, mitre: s.mitre ?? 0 }
        : upper && lw ? { y0: lw.top + 4.5, out0: sp.out + lw.depth * 0.55, riser: 0.55, tread: 0.82 } : { y0: 0, out0: sp.out };
      // (the back wall down into the ground whatever its height behind: the ground falls 5 m north of the field)
      o.foot = o.y0 + 9;
      const st = stand(s.len ?? sp.len, s.rows, o);
      if (!upper) { lower[s.key || side] = st; if (!lower[side]) lower[side] = st; }
      const m = new THREE.Mesh(st.geo, seats);
      m.rotation.y = Math.PI / 2;                 // the stand's outward axis to the holder's +x
      if (s.shift) m.position.z = -s.shift;       // along the stand, toward the north end (+) or the south
      const holder = new THREE.Group(); holder.rotation.y = sp.a; holder.add(m);
      const pivot = new THREE.Group(); pivot.add(holder);
      frame.add(pivot);
      // its plan, for the blueprint and to keep walkers out from under it
      holder.updateWorldMatrix(true, false);
      const half = (s.len ?? sp.len) / 2, sh = s.shift || 0, w = o.mitre ? st.depth : 0;
      const ring = [[o.out0, -half], [o.out0, half], [o.out0 + st.depth, half + w], [o.out0 + st.depth, -half - w]]
        .map(([u, v]) => { const q = holder.localToWorld(new THREE.Vector3(u, 0, v - sh)); return [q.x, q.z]; });
      stadiumOutlines.push({ ring, from: s.y, to: s.g ?? 99999, kind: upper ? 'deck' : 'stand', id: (s.key || s.side) + s.y });
      add(pivot, s.y, s.g ?? 99999);
      // a press box on top of the west upper deck
      if (s.side === 'W2') {
        const pb = new THREE.Mesh(new THREE.BoxGeometry(9, 8, s.y >= 2003 ? 96 : 72), new THREE.MeshStandardMaterial({ color: 0x8f949a, roughness: 0.35, metalness: 0.3 }));
        pb.position.set(o.out0 + st.depth - 5, st.top + 4, s.shift ? -s.shift : 0);
        const ph = new THREE.Group(); ph.rotation.y = sp.a; ph.add(pb);
        const pg = new THREE.Group(); pg.add(ph); frame.add(pg); add(pg, s.y, s.g ?? 99999);
      }
    }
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
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9a843, roughness: 0.32, metalness: 0.9, emissive: 0xff9a2a, emissiveIntensity: 0.1 });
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
    const L = PENCIL.crown.map(([y, a, d]) => pencilOct(a, d).map(([u, v]) => new THREE.Vector3(u, y, v)));
    for (let i = 0; i < L.length; i++) for (let k = 0; k < 8; k++) {
      beam(L[i][k], L[i][(k + 1) % 8], i === 0 ? 0.5 : 0.32);               // a ring at each level
      if (i === L.length - 1) continue;
      beam(L[i][k], L[i + 1][k], 0.55);                                    // the hips
      beam(L[i][k], L[i + 1][(k + 1) % 8], 0.24); beam(L[i][(k + 1) % 8], L[i + 1][k], 0.24);   // braces
    }
    const pyramid = new THREE.Mesh(BufferGeometryUtils.mergeGeometries(parts), gold);
    // the closed levels inside its foot
    const dark = new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 0.8 });
    const decks = PENCIL.decks.map(([y0, y1, a, d]) => {
      const sh = new THREE.Shape(pencilOct(a, d).map(([u, v]) => new THREE.Vector2(u, -v)));
      return new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    });
    const O = PENCIL.obelisk, hOb = O.y1 - O.y0;
    // (a four-sided cylinder's "radius" is to its corners; its faces are turned to the tower's)
    const ob = new THREE.CylinderGeometry(O.a1 * Math.SQRT2, O.a0 * Math.SQRT2, hOb, 4, 1).rotateY(Math.PI / 4).translate(0, O.y0 + hOb / 2, 0);
    const tip = new THREE.ConeGeometry(O.a1 * Math.SQRT2, O.tip - O.y1, 4).rotateY(Math.PI / 4).translate(0, (O.y1 + O.tip) / 2, 0);
    const leaf = new THREE.MeshStandardMaterial({ color: 0xf0c45a, roughness: 0.22, metalness: 1.0, emissive: 0xffa640, emissiveIntensity: 0.05 });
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
      t.obj.scale.y = Math.max(0.001, k) * t.sy;
    });
    models?.show(year);
  }
  return { group, update, painted, models, crownMat, litMats: [...litMats, ...stadiumLit], stadiumOutlines };
}

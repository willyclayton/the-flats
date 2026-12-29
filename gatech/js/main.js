// The Flats: Georgia Tech's football stadium, year by year, from 1905 to today.
// The scene and the site hooks for the app shell (shared/app/shell.js). What the visitor sees and
// presses is explore.js; the haze round the stadium is cutout.js.
import * as THREE from 'three';
import { SpotApp } from '../../shared/app/shell.js';
import { loadTextures, stamped } from '../../shared/engine/materials.js';
import { SITE, HEIGHTMAP, FIELD, YEAR1 } from './data/site.js';
import { STREET_FROM, OLD_STREETS, STREET_FIX, GROUND_FROM, OLD_GROUND, WALK_FROM, AREA_FROM, BALLPARKS } from './data/history.js';
import { buildCatalog, inPolys, inRing, standing } from './catalog.js';
import { Terrain, LAND, inCore, TODAY, SOUTH } from './ground.js';
import { Grass } from './grass.js';
import { buildFurniture } from './furniture.js';
import { buildClouds } from './clouds.js';
import { HDR, SKYVIS } from '../../shared/engine/light.js';
import { Humans, loadHumans } from './humans.js';
import { Crowd } from './crowd.js';
import { GameDay } from './gameday.js';
import { Strollers } from './strollers.js';
import { nearField } from './data/scope.js';
import { GRANT_FIELD } from './data/stadium.js';
import { YARDS } from './data/yards.js';
import { SkyVis } from '../../shared/engine/skyvis.js';
import { buildStars } from './stars.js';
import { FloodGlow } from './floodglow.js';
import { FLOOD } from './players.js';
import { setFlood } from './floodlight.js';
import { buildBuildings, buildSkirts, buildingDetail, quickRays, freeAfterUpload, BUILD, obb } from './buildings.js';
import { buildRoads, streetIndex } from './roads.js';
import { buildPeople, buildTraffic, MOVE, advanceTraffic } from './people.js';
import { buildCars, buildLamps } from './cars.js';
import { buildLandmarks, CROWD } from './landmarks.js';
import { buildTrees } from './trees.js';
import { updateCells, LOD, splitMesh } from './cells.js';
import { YearClock } from './clock.js';
import { Cutout, EDGE } from './cutout.js';
import { Explore, HOURS } from './explore.js';

const NEAR8 = [[1, 0], [0.707, 0.707], [0, 1], [-0.707, 0.707], [-1, 0], [-0.707, -0.707], [0, -1], [0.707, -0.707]];

const CONFIG = {
  site: { lat: SITE.lat, lon: SITE.lon, utcOffset: SITE.utcOffset, timeZone: SITE.timeZone },
  atmosphere: { groundY: -40, scaleHeight: 260, sunGlow: 0.45, veil: { ...EDGE, y: -10, h: 120, soft: 250, k: 0.0009, fade: 6000, tint: [0.2, 0.27, 0.4], own: 1 } },
  date: new Date(2026, 8, 26), hour: HOURS.day,        // (a Saturday in September: the light of a game)
  fogDensity: 0.00023,
  // the views ?bench measures (shared/app/fps.js), a game on in each: what a visitor sees. `at`: explore.js, go()
  bench: [
    { name: 'Opening view', at: 'outside' },
    { name: 'On the field', at: 'field', walk: true },
    { name: 'A seat', at: 'stands', walk: true },
    { name: 'Techwood Drive', at: 'round', from: { x: 262, z: 60 }, walk: true },
    { name: 'Opening view, 1955', at: 'outside', year: 1955 },
    { name: 'On the field, night', at: 'field', night: true, walk: true },
  ],
};

class TheFlats extends SpotApp {
  constructor() {
    super(CONFIG);
    // sharp on high-density screens (a phone a little less: pixels are what it spends its time on, and what heats it)
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.quality === 'low' ? 1.25 : this.quality === 'medium' ? (this.coarse ? 1.75 : 2) : 2.5));
  }

  async build(progress) {
    const { scene, renderer, quality } = this;
    progress(0.05, 'Laying the brick');
    const mgr = new THREE.LoadingManager();
    // the leaf cards' atlas: its colour, and its alpha as a second texture (tools/gen_textures.py)
    const leafLoader = new THREE.TextureLoader(mgr);
    const leafTex = Promise.all([leafLoader.loadAsync(stamped('textures/leaves.jpg')), leafLoader.loadAsync(stamped('textures/leaves_alpha.png'))])
      .then(([t, a]) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = a.anisotropy = 8; return { map: t, alpha: a }; });
    // (each data file with its content hash, from tools/stamp.py: a changed one is fetched afresh)
    const ver = stamped;
    const opt = (u) => fetch(ver(u)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [osm, topo, survey, aerial, lidar, roofs, wiki, canopy, inventory, factbook, sanborn, pitched, streetMaps, cut, signals, structures, airread, ghosts, models, today] = await Promise.all([
      fetch(ver('data/osm.json')).then((r) => r.json()),
      opt('data/topo.json'), opt('data/atlsurvey.json'), opt('data/aerial.json'), opt('data/lidar.json'), opt('data/roofs.json'), opt('data/wiki.json'), opt('data/canopy.json'), opt('data/inventory.json'), opt('data/factbook.json'), opt('data/sanborn.json'),
      opt('data/pitched.json'), opt('data/streets.json'), opt('data/cut.json'), opt('data/signals.json'), opt('data/structures.json'), opt('data/airread.json'), opt('data/ghosts.json'), opt('models/models.json'), opt('data/today.json'),
      loadTextures({ grass: ['grass_albedo.jpg', 'grass_normal.jpg'], soil: ['soil_albedo.jpg', 'soil_normal.jpg'], cobble: ['cobble_albedo.jpg', 'cobble_normal.jpg'], asphalt: ['asphalt_albedo.jpg', null], brick: ['oldbrick_albedo.jpg', 'oldbrick_normal.jpg'] }, mgr, renderer, 'textures/', quality === 'high' ? [] : ['grass', 'soil', 'cobble']),
    ]);
    // Georgia Tech's own: American brick, Southern lawn, road asphalt, sidewalk concrete
    await loadTextures({ gtbrick: ['brick_albedo.jpg', 'brick_normal.jpg'], lawn: ['lawn_albedo.jpg', 'lawn_normal.jpg'], road: ['road_albedo.jpg', null], concrete: ['concrete_albedo.jpg', null] }, mgr, renderer, 'textures/');
    progress(0.2, 'Levelling the Flats'); await this.nextFrame();
    const terrain = new Terrain();
    await terrain.load(HEIGHTMAP.url);
    this.terrain = terrain;

    this.ghosts = ghosts || [];
    progress(0.3, 'Dating the stands'); await this.nextFrame();
    // Grant Field lies level in a bowl cut into the slope (the ground here falls ~8 m west to east):
    // level the pitch and the stands' footprint before anything is placed on the ground
    // the Downtown Connector's banks and bridges as the lidar measured them (tools/gen_cut.py)
    terrain.setCut(cut);
    terrain.bedRoads(osm.roads, osm.scale);
    const pitch = osm.areas.find((ar) => ar.name && /Grant Field/.test(ar.name));
    // (from 1913, the students' first stand: before it the hillside, and the houses there stood on it)
    // (the cut stops at the foot of the first concrete stand on the west, which was set into the
    // hill: Fowler Street behind it stays on the hill; and it reaches the south curve's front row)
    if (pitch) terrain.addFlat({ ...obb(pitch.p[0].map(([x, z]) => [x / osm.scale, z / osm.scale])), h: FIELD }, 34, 42, 26, 1913, { w: 19, s: -10 });
    // (the stands bend round the south end: beyond their rim the ground is the streets', as surveyed; square, the level reached under the lawn at both corners)
    if (pitch) terrain.flats.at(-1).cuts = [[0.754, 0.657, 240], [-0.851, 0.525, -64]];
    // (and the smaller level of 1905 before it, at the same height: data/stadium.js)
    if (pitch) { const { box: [x0, z0, x1, z1], blend, y, g } = GRANT_FIELD.first; terrain.addFlat({ cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, ex: 0, ez: 1, L: (z1 - z0) / 2, W: (x1 - x0) / 2, h: terrain.flats[0].h }, 0, 0, blend, y, {}, g); terrain.bare = [x0, z0, x1, z1, GRANT_FIELD.first.bare]; }
    // the ballparks' fields lie level where the lidar measured them (the elevation model under the
    // softball field is older: the car park's slope, 3 m across it)
    for (const P of BALLPARKS) if (P.level) {
      const [x0, z0, x1, z1] = P.level.box;
      terrain.addFlat({ cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, ex: 0, ez: 1, L: (z1 - z0) / 2, W: (x1 - x0) / 2, h: P.level.y }, 0, 0, P.level.blend ?? 10);
    }
    terrain.keepStreets(osm.roads, osm.scale);
    terrain.setToday(today);
    const records = buildCatalog(osm, terrain, topo, { survey: survey || {}, aerial, lidar, roofs, wiki: wiki || {}, inventory, factbook, sanborn, pitched, structures, airread });
    this.records = records;
    this.index = this.makeIndex(records);
    // (where a picture shows that today's paving was not there yet (GROUND_FROM), today's walks,
    // their lamps, benches, parked cars and passers-by wait for its year too)
    // (and the walks along a street that a map proves was not there yet come with the street)
    // (and where paving of another year lay (OLD_GROUND: a car park since built over), today's
    // walks and what stands along them wait until it went)
    const oldGround = OLD_GROUND.map((G) => ({ ...G, bb: G.ring.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [1e9, 1e9, -1e9, -1e9]) }));
    // (and along a street that came later by name (STREET_FROM with `name`): what lies within
    // 22 m of its line, its own pavements and cycle tracks, waits with it)
    const S0 = osm.scale;
    // (and today's walks that a picture dates (WALK_FROM): each whole from its picture's year,
    // `from` on the way itself, which the walks, their lamps and passers-by read; what stands in
    // the entry's box waits as well)
    const midOf = (p) => {
      let T = 0; for (let i = 1; i < p.length; i++) T += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      let acc = 0;
      for (let i = 1; i < p.length; i++) {
        const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        if (acc + l >= T / 2) { const t = l ? (T / 2 - acc) / l : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; }
        acc += l;
      }
      return p[p.length - 1];
    };
    for (const r of osm.roads) {
      if (!['footway', 'path', 'steps', 'pedestrian'].includes(r.c) || r.p.length < 2) continue;
      const m = midOf(r.p.map(([x, z]) => [x / S0, z / S0]));
      for (const f of WALK_FROM) if (f.walks.some(([x, z]) => Math.hypot(x - m[0], z - m[1]) < 1)) r.from = f.y;
    }
    const walkBox = (x, z) => { let g = 0; for (const f of WALK_FROM) if (f.box && x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3]) g = Math.max(g, f.y); return g; };
    const lateStreets = STREET_FROM.filter((f) => f.name).map((f) => ({ ...f, lines: osm.roads.filter((r) => (r.name || '').startsWith(f.name)).map((r) => r.p.map(([x, z]) => [x / S0, z / S0])) }));
    const nearLine = (L, x, z, d) => {
      for (let i = 1; i < L.length; i++) {
        const [ax, az] = L[i - 1], bx = L[i][0] - ax, bz = L[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)));
        if (Math.hypot(x - ax - bx * t, z - az - bz * t) < d) return true;
      }
      return false;
    };
    // (and today's streets as the USGS maps date them (data/streets.json, tools/gen_streets.py):
    // a stretch first drawn on a later edition waits for that edition's year; one drawn on none
    // of them, for the first county photograph that shows it (late, with that year: guidebook
    // 4.20.1), or where the photographs were read two ways, for the first dated building beside
    // it after the last edition. What lies within 14 m of such a stretch waits with it)
    const mapLate = [];
    if (streetMaps) {
      const after = streetMaps.editions[streetMaps.editions.length - 1] + 1;
      for (const [y, name, c] of [...streetMaps.late, ...streetMaps.none.map((n) => [0, ...n])]) {
        const p = [], bb = [1e9, 1e9, -1e9, -1e9];
        for (let i = 0; i < c.length; i += 2) {
          const x = c[i] / 10, z = c[i + 1] / 10; p.push([x, z]);
          bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], z); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], z);
        }
        mapLate.push({ y, name, p, bb, after });
      }
    }
    const mapYear = (f, x, z) => f.y || Math.max(f.after, this.nearYear(x, z, 40));
    const mapLateAt = (x, z, d, name) => {
      let g = 0;
      for (const f of mapLate) {
        if (x < f.bb[0] - d || x > f.bb[2] + d || z < f.bb[1] - d || z > f.bb[3] + d || (name != null && f.name !== name)) continue;
        if (nearLine(f.p, x, z, d)) g = Math.max(g, mapYear(f, x, z));
      }
      return g;
    };
    const lateNear = (x, z) => {
      let g = 0;
      for (const f of lateStreets) if (x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3] && f.lines.some((L) => nearLine(L, x, z, 22))) { g = f.y; break; }
      return Math.max(g, mapLateAt(x, z, 14));
    };
    const groundFrom = (x, z) => {
      for (const f of [...GROUND_FROM, ...STREET_FROM]) if (!f.name && x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3]) return f.y;
      if (lateNear(x, z)) return lateNear(x, z);
      for (const G of oldGround) if (x > G.bb[0] && x < G.bb[2] && z > G.bb[1] && z < G.bb[3] && inRing(G.ring, x, z)) return G.g || 0;
      // (on a park deck, from its year: before it the freeway was open below)
      return terrain.coverFrom(x, z);
    };
    const nearYear = (x, z, r = 30) => Math.max(this.nearYear(x, z, r), groundFrom(x, z));
    this.groundFrom = groundFrom;   // (for the tests)

    progress(0.38, 'Seeding the field'); await this.nextFrame();
    terrain.paint(osm, quality, nearYear, { streets: STREET_FROM, ground: GROUND_FROM, areas: AREA_FROM, late: mapLate.map((f) => ({ p: f.p, yAt: (x, z) => mapYear(f, x, z) })) });
    const t = terrain.build(quality);
    const gmat = terrain.material();
    const ground = new THREE.Mesh(t.geometry, gmat); ground.receiveShadow = true; ground.name = 'terrain'; quickRays(ground);
    const skirt = new THREE.Mesh(t.skirt, gmat); skirt.name = 'terrain-skirt';
    // (drawn by cell, 8.10: `ground` itself is not in the scene, it answers the rays with its
    // positions alone; the cells' arrays are given up once on the graphics card)
    const freeCell = (cg) => { for (const k in cg.attributes) freeAfterUpload(cg.attributes[k]); freeAfterUpload(cg.index); };
    const groundShown = splitMesh(ground, 600, 4, freeCell);
    for (const k of Object.keys(t.geometry.attributes)) if (k !== 'position') t.geometry.deleteAttribute(k);
    scene.add(groundShown, skirt);
    const pit = terrain.pitPatch();
    if (pit) { const m = new THREE.Mesh(pit, terrain.material(true)); m.receiveShadow = true; m.name = 'terrain-hillside'; scene.add(m); }
    for (const which of ['now', 'before']) {
      const g = terrain.cutPatch(which === 'before');
      if (g) { const one = new THREE.Mesh(g, terrain.material(which)); one.receiveShadow = true; one.name = 'terrain-cut-' + which; const m = splitMesh(one, 400, 4, freeCell); scene.add(m); (this.cutMeshes ||= {})[which] = m; }
    }
    for (const which of ['today', 'south']) { const g = terrain.todayPatch(which === 'south'); if (g) { const m = new THREE.Mesh(g, terrain.material(which)); m.receiveShadow = true; m.name = 'terrain-' + which; scene.add(m); (this.laterMeshes ||= {})[which] = m; } }
    // Fifth Street's park deck: its lawn on the bridge (guidebook 4.27.1)
    const deckTop = terrain.deckPatch();
    if (deckTop) { const m = new THREE.Mesh(deckTop, terrain.material('deck')); m.receiveShadow = true; m.name = 'terrain-deck'; scene.add(m); }

    progress(0.45, 'Raising the buildings'); await this.nextFrame();
    // (how near a building's fine parts are drawn. Two thirds of the geometry was the trim of the far city, never near enough:
    // 51 MB of a phone's graphics memory)
    this.fineFar = { low: 250, medium: 400 }[quality] ?? 800;
    const { mesh, triRec, shown } = buildBuildings(records, terrain, (r) => !r.sky || nearField(r.cx, r.cz, this.fineFar + 250));
    scene.add(shown);   // (a mesh a cell; `mesh` answers the rays)
    this.bshown = shown;
    this.bmesh = mesh; this.triRec = triRec;
    // (a strip 2.6 m wide that fades outward: a pixel and a half from 600 m, not drawn beyond; 8.13)
    scene.add(splitMesh(buildSkirts(records.filter((r) => nearField(r.cx, r.cz, 900)), terrain), 250, 2, freeCell, 600));

    progress(0.58, 'Paving North Avenue'); await this.nextFrame();
    // the streets of the Sanborn maps since gone, and today's streets kept back where they cross a
    // house of those maps until it was gone
    // (and today's streets where a map proves they were not there yet: STREET_FROM)
    // (a STREET_FROM with a name is for the street of that name only: name, the street asking)
    const sbUntil = (x, z, name) => {
      let g = 0;
      for (const q of this.recordsAt(x, z)) if (q.sanborn && q.gone > g) g = q.gone;
      // (its pavements and crossings, which have no name, lie on either side of the street's box)
      const e = name ? 0 : 4.5;
      for (const f of STREET_FROM) if ((!f.name || (name || '').startsWith(f.name)) && x > f.box[0] - e && x < f.box[2] + e && z > f.box[1] - e && z < f.box[3] + e && f.y > g) g = f.y;
      // (its pavements have no name: they wait with it by lying along it)
      if (!name) g = Math.max(g, lateNear(x, z));
      // (a stretch the USGS maps date: the street of that name on its line)
      else g = Math.max(g, mapLateAt(x, z, 2.5, name));
      return g;
    };
    // the old streets: the Sanborn maps' (with corrections), and those from other registered sources
    // (a correction with a box is for the stretch inside it: the line is cut at the box's edge)
    const cutStreet = (o, fix) => {
      const inB = ([x, z]) => x > fix.box[0] && x < fix.box[2] && z > fix.box[1] && z < fix.box[3];
      const runs = []; let cur = null;
      for (let i = 0; i < o.p.length; i++) {
        const a = o.p[i], ia = inB(a);
        if (!cur || cur.in !== ia) {
          const p = [];
          if (cur) {
            let lo = o.p[i - 1], hi = a;
            for (let k = 0; k < 16; k++) { const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]; if (inB(m) === cur.in) lo = m; else hi = m; }
            cur.p.push(lo); p.push(lo);
          }
          runs.push(cur = { in: ia, p });
        }
        cur.p.push(a);
      }
      return runs.filter((r) => r.p.length > 1).map((r) => (r.in ? { ...o, p: r.p, gone: fix.gone, why: fix.why, fixed: true } : { ...o, p: r.p }));
    };
    // (every correction of a street's name near its line applies, in order: one with a box to the
    // stretch inside it, one without to what no earlier one took)
    const oldStreets = (sanborn?.streets || []).flatMap((o) => {
      let parts = [o];
      for (const fix of STREET_FIX) {
        if (fix.name !== o.name || !o.p.some(([x, z]) => Math.hypot(x - fix.near[0], z - fix.near[1]) < 30)) continue;
        parts = parts.flatMap((q) => (q.fixed ? [q] : fix.box ? cutStreet(q, fix) : [{ ...q, gone: fix.gone, why: fix.why, fixed: true }]));
      }
      return parts;
    }).concat(OLD_STREETS);
    this.roads = buildRoads(osm, terrain, nearYear, { streets: oldStreets, until: sbUntil, ground: oldGround, yards: YARDS });
    this.oldStreets = oldStreets; this.streetUntil = sbUntil; this.oldGround = oldGround;
    scene.add(this.roads);
    delete this.roads.userData.names;

    progress(0.65, 'Building Grant Field'); await this.nextFrame();
    const lm = buildLandmarks({ terrain, osm, records, ground: terrain, lidar });
    scene.add(lm.group);
    this.landmarks = lm;
    // models made in Blender, for the years they are given (models.js)
    if (lm.models) {
      lm.models.onChange = () => { if (this.clock) { lm.update(this.clock.year); this.renderer.shadowMap.needsUpdate = true; this._modelN = (this._modelN || 0) + 1; } };
      lm.models.load(models);
    }
    // Grant Field under its floodlights: one light over the pitch, on only on a game day after
    // dark, in the years the stadium has lights (the first documented trial was in 1929)
    this.floods = new THREE.PointLight(0xf1f5ff, 0, 205, 1.5)   /* (its reach ends about at the stands' backs: no shadow stops it there) */;
    this.scene.add(this.floods);

    progress(0.78, 'Planting the oaks'); await this.nextFrame();
    // the streets as drawn, old ones too: no trunk or lamp post stands in one
    const streets = streetIndex(osm, { streets: oldStreets, ground: oldGround });
    this.trees = buildTrees({ breeze: CROWD.uSway, osm, terrain, quality, renderer: this.renderer, canopy, streets, blocked: (x, z) => this.anyFootprint(x, z), leaves: await leafTex });
    terrain.far = null;   // (the far land's samples: the ring is built and the trees past the rim stand)
    scene.add(this.trees);
    // (a stall of an old car park is free until a building goes up on it)
    const freeUntil = (x, z, y) => { let u = 99999; for (const q of this.recordsAt(x, z)) { if (q.built <= y && q.gone > y) return 0; if (q.built > y && q.built < u) u = q.built; } return u; };
    this.cars = buildCars({ osm, terrain, quality, blocked: (x, z) => this.anyFootprint(x, z), nearYear, oldLots: oldGround, oldStreets, freeUntil });
    scene.add(this.cars);
    this.lampPosts = buildLamps({ osm, terrain, streets, quality, blocked: (x, z) => this.anyFootprint(x, z), nearYear });
    scene.add(this.lampPosts);
    // people on the walks, dressed for their years, and traffic on the main streets (moved on the GPU)
    // benches, bins, bicycle racks, fountains where they are mapped
    const furniture = buildFurniture({ osm, terrain, nearYear: (x, z, r) => Math.max(nearYear(x, z, r), walkBox(x, z)), signals, streetYear: (x, z) => sbUntil(x, z) });
    scene.add(furniture);
    this.people = buildPeople({ osm, terrain, quality, nearYear, records, benches: furniture.userData.benches.filter((b) => inCore(b.x, b.z)), stands: (lm.stadiumOutlines || []).filter((o) => o.kind === 'stand' || o.kind === 'deck') });
    this.traffic = buildTraffic({ osm, terrain, quality, until: sbUntil, signals });
    scene.add(this.people, this.traffic);
    for (const g of [this.people, this.traffic]) if (g.userData.routes) this.renderer.initTexture(g.userData.routes);
    // the people near the camera, with real bodies (humans.js): how far, how many, the full form's reach
    if (this.params.get('humans') !== '0' && this.people.userData.folk) {
      const h = this.fine ? [45, 110, 12] : this.coarse ? [16, 24, 8] : quality === 'low' ? [16, 24, 8] : [28, 48, 8];
      this.humans = new Humans(this.people.userData.folk, { radius: h[0], cap: h[1], close: h[2], shadow: !this.coarse, small: this.coarse });
      scene.add(this.humans.group);
      if (!this.coarse) setTimeout(() => loadHumans(), 5000);   // (a phone asks for them when someone is near)
    }
    // the stands' crowd on game day (crowd.js)
    this.crowd = new Crowd(this.landmarks.group, this.landmarks.painted, { ...(this.fine ? { reach: [18, 42, 300], cap: 240 } : this.coarse || quality === 'low' ? { reach: [9, 20, 70], cap: 40 } : { reach: [13, 30, 160], cap: 100 }), shadow: this.fine, small: this.coarse });
    scene.add(this.crowd.group);
    // grass blades round the viewer at street level
    this.grass = new Grass({ breeze: CROWD.uBreeze, terrain, land: terrain.land1, walks: terrain.land3, landFrame: new THREE.Vector3(LAND.x0, LAND.z0, LAND.size), quality });
    scene.add(this.grass.mesh);
    // fair-weather clouds
    this.clouds = buildClouds(this.renderer, this.sky, this.quality === 'high' && !this.STILL ? 1024 : 512);
    scene.add(this.clouds.mesh);
    // how much of the sky each place sees (shared/engine/skyvis.js)
    if (HDR && this.params.get('skyvis') !== '0') this.skyvis = new SkyVis(this.renderer, scene, { small: !this.fine || !!this.STILL, casters: () => this.skyCasters(), ground: (x, z) => terrain.heightAt(x, z, false, terrain.now) });
    scene.add(this.stars = buildStars());
    this.floodGlow = new FloodGlow(this);

    this.osm = osm;
    Object.assign(this, { ground, groundShown, skirt });

    // the clock
    this.time = 0;
    this.clock = new YearClock((y) => this.onYear(y));
    this.BUILD = BUILD;   // (the buildings' uniforms, for tests)
    const y = parseFloat(this.params.get('year') ?? window.__arrive);
    this.cut = new Cutout(this);
    this.clock.set(Number.isFinite(y) ? y : YEAR1);
    progress(0.95, 'Sounding the whistle'); await this.nextFrame();
  }

  // ------------------------------------------------- footprints by place --
  makeIndex(records) {
    const cell = 30, map = new Map();
    records.forEach((r, i) => {
      if (r.hidden && !r.partOf) { /* the outline of a building drawn by its parts still blocks */ }
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const p of r.polys) for (const [x, z] of p[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      r.bb = [x0, x1, z0, z1];
      for (let cx = Math.floor(x0 / cell); cx <= Math.floor(x1 / cell); cx++) for (let cz = Math.floor(z0 / cell); cz <= Math.floor(z1 / cell); cz++) {
        const k = cx * 65536 + cz;
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(i);
      }
    });
    return { cell, map };
  }
  recordsAt(x, z) {
    const { cell, map } = this.index;
    const list = map.get(Math.floor(x / cell) * 65536 + Math.floor(z / cell));
    if (!list) return [];
    const out = [];
    for (const i of list) { const r = this.records[i]; if (x > r.bb[0] && x < r.bb[1] && z > r.bb[2] && z < r.bb[3] && inPolys(r.polys, x, z)) out.push(r); }
    return out;
  }
  // (the Sanborn maps' houses of 1899-1955 do not keep today's cars and lamps off the streets)
  anyFootprint(x, z) { return this.recordsAt(x, z).some((r) => !r.sanborn); }
  // the first year a dated building stands within r metres (today if none):
  // walks and car parks, whose own dates are unknown, come with the buildings they serve
  nearYear(x, z, r = 30) {
    const { cell, map } = this.index;
    let best = YEAR1;
    for (let cx = Math.floor((x - r) / cell); cx <= Math.floor((x + r) / cell); cx++) for (let cz = Math.floor((z - r) / cell); cz <= Math.floor((z + r) / cell); cz++) {
      const list = map.get(cx * 65536 + cz);
      if (!list) continue;
      for (const i of list) {
        const q = this.records[i];
        // (a lost building known only from a photograph says nothing about today's walks)
        // (nor does a neighbour's house of the Sanborn maps, since gone: today's walks, drives
        // and car parks on its ground came with what was built there afterwards)
        if ((q.undated && (!q.seenBy || q.from === 'traced')) || q.built >= best || q.techwood || q.clarkhowell || (q.sanborn && !q.campus)) continue;
        const dx = Math.max(q.bb[0] - x, 0, x - q.bb[1]), dz = Math.max(q.bb[2] - z, 0, z - q.bb[3]);
        if (dx * dx + dz * dz <= r * r) best = q.built;
      }
    }
    // (the buildings cut from the map still date the walks and car parks beside them)
    for (const [x0, x1, z0, z1, y] of this.ghosts) {
      if (y >= best) continue;
      const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1);
      if (dx * dx + dz * dz <= r * r) best = y;
    }
    return best;
  }
  // the building standing at (x, z) now (the tallest, if parts overlap)
  standingAt(x, z, y = this.clock?.year ?? YEAR1) {
    let best = null;
    for (const r of this.recordsAt(x, z)) if (this.shown(r, y) && (!best || r.h + (r.rise || 0) > best.h + (best.rise || 0))) best = r;
    return best;
  }

  // the building that stands on the ground at (x, z) now, the tallest of the parts stacked there
  // (standingAt alone gave the upper part of a stack, which starts above head height: one walked
  // in under it, through the lower part; found 9 December 2026); null under an overhang
  groundedAt(x, z, y = this.clock?.year ?? YEAR1) {
    let low = false, best = null;
    for (const r of this.recordsAt(x, z)) if (this.shown(r, y)) { if (r.minH < 2.2) low = true; if (!best || r.h + (r.rise || 0) > best.h + (best.rise || 0)) best = r; }
    return low ? best : null;
  }

  onYear(year) {
    this.terrain.now = year;   // (the ground one stands on is that of the year shown)
    // the city's glow in the night sky, by the year (by rule: its brightness is not recorded)
    { const c = Math.round(THREE.MathUtils.smoothstep(year, 1895, 1995) * 20) / 20; if (this.sky && c !== this.sky.city) { this.sky.city = c; this.sky.apply(); } }
    // (the Connector's ground before and after: the shader shows one of the two; the other is
    // not sent to be drawn at all, 270 thousand triangles; a year's margin for the change itself)
    if (this.laterMeshes) { this.laterMeshes.today.visible = year > TODAY - 1; this.laterMeshes.south.visible = year > SOUTH - 1 && year < TODAY; }
    if (this.cutMeshes) { const cy = this.terrain.cut?.year ?? -1e9; if (this.cutMeshes.now) this.cutMeshes.now.visible = year >= cy - 1; if (this.cutMeshes.before) this.cutMeshes.before.visible = year < cy + 1; }
    this.landmarks?.update(year);
    // the cars and lamp posts of other eras are not drawn at all (cars.js: userData.era)
    for (const g of [this.cars, this.lampPosts, this.traffic, this.people]) for (const m of g?.children || []) if (m.userData.era) m.visible = year >= m.userData.era[0] && year < m.userData.era[1];
    this.explore?.onYear(year);
  }

  // ------------------------------------------------------------ walking --
  configureWorld(world) {
    // (a body is 0.6 m from a wall at the nearest: with the eye on the wall itself the view was one
    // blurred brick, or the fog through a wall's back; 9 December 2026)
    const wall = (x, z) => this.groundedAt(x, z) !== null;
    world.blockedAt = (x, z) => {
      if (wall(x, z)) return true;
      for (const [dx, dz] of NEAR8) if (wall(x + dx * 0.6, z + dz * 0.6)) return true;
      return false;
    };
    world.maxDrop = Infinity;
  }
  keepOutOfStone(p, margin = 1.5) {
    const r = this.standingAt(p.x, p.z);
    if (r && p.y < r.base + r.h + (r.rise || 0) + margin) { p.y = r.base + r.h + (r.rise || 0) + margin; return; }   // (over the ridge, not in the roof)
    // beside a wall: step back from it, so the near plane does not cut the wall open
    const m = THREE.MathUtils.clamp(this.camera.near * 1.6, 1.2, 2.5);
    for (let pass = 0; pass < 2; pass++) {
      let px = 0, pz = 0;
      for (const [dx, dz] of NEAR8) {
        const q = this.standingAt(p.x + dx * m, p.z + dz * m);
        if (q && p.y < q.base + q.h && (p.y > q.base + q.minH || this.groundedAt(p.x + dx * m, p.z + dz * m))) { px -= dx; pz -= dz; }
      }
      const l = Math.hypot(px, pz);
      if (l < 1e-6) return;
      p.x += (px / l) * m * 0.5; p.z += (pz / l) * m * 0.5;
      // (pushed into the next building, in a gap narrower than the margin: over the roofs)
      const in2 = this.standingAt(p.x, p.z);
      if (in2 && p.y < in2.base + in2.h + (in2.rise || 0) + margin) { p.y = in2.base + in2.h + (in2.rise || 0) + margin; return; }
    }
  }
  // ---------------------------------------------------------- the visitor --
  ready(params) { this.explore = new Explore(this, params); }
  layers() { return this.explore.layers(); }
  clampTarget() { this.explore.clampTarget(); }
  viewLift() { return this.explore.lift; }
  viewShift() { return this.explore.shift; }
  busy() { return !!this.clock.anim || this.cut.k !== this.cut.to; }
  note(text) { this.explore?.note(text); }
  onResize() { this.explore?.resize(); }

  applyToggle(name, on) { if (name === 'gameday') { CROWD.uCrowd.value = on ? 1 : 0; if (on) (this.game ??= new GameDay(this)).start(); else this.game?.stop(); if (on && !this.strollers) this.scene.add((this.strollers = new Strollers(this)).group); } }
  // is this building drawn in this year
  shown(r, y) { return standing(r, y); }
  // what casts shadows changes with the year, and with the Wreck or the scooter where it is near
  // enough for its shadow to be seen (the shell's shadowDue; guidebook 8.7)
  shadowKey() {
    let k = this.clock?.year ?? 0;
    k += (this._modelN || 0) * 1e4;
    // (the people near by walk, and their shadows with them: a computer's only)
    if (this.game?.group.visible && this.game.cast) k += this.game.now * 1e-2;
    if (this.fine && (this.humans?.count || this.strollers?.close)) k += MOVE.uTime.value * 1e-3;
    return k;
  }
  // what stands, for the light of the sky and the wide shadows: the year alone
  // (on a phone once the years have stopped running, not four times in each)
  skyKey() { return this.coarse && this.clock?.anim ? this._skyKey ?? 0 : (this._skyKey = Math.round((this.clock?.year ?? 0) * 4) + (this._modelN || 0) * 1e6); }
  // what keeps the sky from a point: the buildings, the stands, the bridges. Not trees, cars,
  // people or the small instanced things
  skyCasters() {
    const out = [], no = new Set([this.trees, this.people, this.traffic, this.cars, this.lampPosts]);
    const go = (o) => {
      if (no.has(o) || /tree|car|crowd|fan|wreck|scooter|buzz|grass|^game$/i.test(o.name)) return;
      if (o.isMesh && o.castShadow && !o.isInstancedMesh) {
        const m = Array.isArray(o.material) ? null : o.material;
        if (m && !m.transparent && !(m.alphaTest > 0)) out.push(o);
      }
      for (const c of o.children) go(c);
    };
    go(this.scene);
    return out;
  }
  syncLighting() {
    this.landmarks.models?.show(this.clock.year, this.camera.position);
    // (the crowd sits in the drawn stands: a Blender model of the year has none of its seats)
    if (this.crowd) this.crowd.group.visible = !this.landmarks.models?.at(this.clock.year);
    if (this.crowd) this.crowd.view = this.camera;
    this.crowd?.update(LOD.uEye.value, this.clock.year);
    // lights come on in the windows at dusk
    const sunY = this.sky.sunDir?.y ?? 0.5;
    if (sunY > 0.06) CROWD.uSunAt.value.copy(this.sky.sunDir); else CROWD.uSunAt.value.set(0, -1, 0);   // (the benches' shade)
    BUILD.uNight.value = THREE.MathUtils.clamp((0.1 - sunY) / 0.16, 0, 1);
    // (late at night: from half past nine to half past midnight the lit rooms thin out; back from five)
    { const h = this.sky.hours ?? 15.5; BUILD.uLate.value = h >= 12 ? THREE.MathUtils.clamp((h - 21.5) / 3, 0, 1) : h < 5 ? 1 : THREE.MathUtils.clamp((6.5 - h) / 1.5, 0, 1); }
    // the pencil building's crown is lit yellow-orange at night
    if (this.landmarks.crownMat) this.landmarks.crownMat.emissiveIntensity = 1.5 * BUILD.uNight.value;
    // the crowns lit at night
    for (const m of this.landmarks.litMats || []) m.emissiveIntensity = 0.9 * BUILD.uNight.value;
    // (the grass sends green light up on whoever stands on it, and less of it than concrete does: light.js)
    { const F = this.terrain.field, at = this.explore?.middle(this.clock.year) ?? (F && [F.cx, F.cz]); if (at) { Object.assign(SKYVIS.uFloor.value, { x: at[0], y: at[1], z: 27, w: 60 }); Object.assign(SKYVIS.uFloorC.value, { x: 0.36, y: 0.62, z: 0.30, w: this.terrain.heightAt(F.cx, F.cz) }); } }
    if (this.floods) {
      const y = this.clock.year;
      const strength = y >= 2020 ? 1 : y >= 1947 ? 0.82 : y >= 1929 && y < 1932 ? 0.38 : 0;
      const on = BUILD.uNight.value * strength;
      const F = this.terrain.field;
      if (F) this.floods.position.set(F.cx, this.terrain.heightAt(F.cx, F.cz) + 90, F.cz);
      this.floods.intensity = 9200 * on; this.floods.color.setHex(y >= 2020 ? 0xfdf9ee : 0xffeed0);   // (metal halide lamps to 2019, a grass more yellow than mint: photograph of 2008)
      FLOOD.value = 0.42 * on; setFlood(12 * on);
      this.floodGlow?.update(on);
    }
  }
  // Refresh only the year-dependent parts of the scene. No animation ticks,
  // camera collisions or URL changes when comparing two historical views.
  syncYear(year) {
    this.clock.set(year);
    updateCells(this.camera, year);
    advanceTraffic(0, year, this.sky.hours);
    this.syncLighting();
  }
  renderYear(year, camera) {
    this.syncYear(year);
    this.renderer.shadowMap.needsUpdate = true;
    this.skyvis?.update(this.controls.target, camera.position.y - this.terrain.heightAt(this.controls.target.x, this.controls.target.z, false, this.terrain.now), this.skyKey(), { now: true });
    this.sky.fitWide(this.controls.target, this.skyKey());
    this.draw(camera);
  }
  onFrame(dt) {
    this.lod = LOD; LOD.inside = this.explore?.where === 'stands' || this.explore?.where === 'field';
    updateCells(this.camera, this.clock?.year ?? 2026);
    // (the buildings' fine parts only near the camera: buildings.js, guidebook 8.11)
    if (this.bshown) buildingDetail(this.bshown, this.camera, this.fineFar);
    MOVE.uTime.value += dt;
    // (uSway: the breeze of what is kept while the picture stands still, keepStill: it waits with it)
    if (!this.reducedMotion.matches) { CROWD.uBreeze.value += dt; if (!this.keeping) CROWD.uSway.value += dt; }
    if (this.people?.visible) this.humans?.update(MOVE.uTime.value, this.clock?.year ?? 2026, LOD.uEye.value);
    advanceTraffic(dt, this.clock?.year ?? 2026, this.sky?.hours ?? 15.5);
    this.govern();
    this.cut.update();
    // (from a seat neither the grass blades nor, low down, the people in the streets behind the stands can be seen)
    { const w = this.explore?.where, sit = w === 'stands', low = w === 'field' || sit && this.camera.position.y < this.explore.gy + 16; if (this.grass) this.grass.mesh.visible = !sit; if (this.people && (this.govLevel || 0) < 3) this.people.visible = !low; }
    if (this.grass?.mesh.visible) this.grass.update(this.camera, true);
    this.clouds?.update(!!this.STILL);
    this.clock.update(dt);
    this.syncLighting();
    this.explore?.update(dt);
    this.game?.update(dt);
    this.strollers?.update(dt);
  }

  // On a phone a picture that stands still is kept, and only what moves is drawn over it (post.js, layers): the owner's iPhone
  // slows itself to a third some 15 s into any drawing, however little, and all of the picture then took 83 ms. While it is
  // turned on a phone so slowed, it is drawn smaller; sharp again as soon as it stands. ?stills=0 turns both off
  // (from the field and the stands the walkers on the streets are behind the stands: kept with what stands still; the cars too, but
  // from high in the stands. So are the people in the seats more than 22 m off: crowd.js, stay)
  // A computer whose graphics cannot keep up (15 of 20 pictures at over 50 ms: an Intel MacBook drew four a second) does the same, with the
  // contact shading and the moving shadows kept, at 1.5 pixels to a point, and fewer only while the view moves. `slow`: for the visit; ?stills=1 says so at once
  feelSlow(gap) {
    if (this.coarse || this.slow || this.STILL || !this.post?.stills) return;
    const set = () => { const R = this.renderer; if (this.slow && R.getPixelRatio() > 1.5) R.setPixelRatio(1.5); };
    if (this.slow === undefined) { this.slow = this.params.get('stills') === '1'; try { this.slow ||= sessionStorage.getItem('flats-slow') === '1'; } catch (e) { /* ignore */ } this._gaps = []; return set(); }
    if (gap > 1500 || document.hidden || this.rest || this.busy()) return;
    const G = this._gaps; G.push(gap > 50); if (G.length > 20) G.shift();
    if (G.length === 20 && G.filter(Boolean).length >= 15) { this.slow = true; set(); try { sessionStorage.setItem('flats-slow', '1'); } catch (e) { /* ignore */ } }
  }
  movers() {
    const w = this.explore?.where, inside = w === 'field' || w === 'stands', eye = this.camera.position;
    this.crowd?.stay(eye, this.coarse ? 22 : Infinity);
    // (by day the sun's shadows of what moves are drawn with it: post.js, layersFine)
    const sun = this.sky.sun; this.post.caster = !this.coarse && sun.castShadow && sun.intensity > 0.01 ? sun : null;
    return [inside ? null : this.people, inside && eye.y < this.explore.gy + 16 ? null : this.traffic, this.humans?.group, this.crowd?.group, w === 'stands' ? null : this.grass?.mesh, this.floodGlow?.mesh, this.game?.group, this.game?.sideline?.group, this.strollers?.group].filter(Boolean);
  }
  keepStill() {
    if (!this.post?.stills || (this.STILL && !this.params.has('stills')) || ['parts', 'foot'].includes(this.params.get('bench'))) return null;
    const K = this._keep ??= { cam: new Float64Array(32), key: '', same: 0, last: 0, taken: 0, n: 0, sum: 0, slow: 0 }, now = performance.now(), gap = now - K.last, c = this.camera;
    K.last = now; this.feelSlow(gap);
    if (!this.coarse && !this.slow) return null;
    c.updateMatrixWorld();
    const far = this.state.mode === 'orbit' ? c.position.distanceTo(this.controls.target) : 1, was = K.cam, S = this.sky, h = S.horizon;
    const key = [this.clock.year, S.hours, S.grey, S.fog.density, BUILD.uNight.value, SKYVIS.uSkyK.value.w, CROWD.uCrowd.value, this._modelN, this.clouds?.mesh.visible, innerWidth, innerHeight, this.renderer.getPixelRatio()].join();
    let calm = !this.fly;
    for (let i = 0; i < 16 && calm; i++) calm = Math.abs(c.matrixWorld.elements[i] - was[i]) < (i > 11 ? 1e-4 * far : 1e-4) && Math.abs(c.projectionMatrix.elements[i] - was[16 + i]) < 1e-4;
    const same = calm && key === K.key && !this.busy();
    K.calm = calm ? (K.calm || 0) + 1 : 0;
    if (same) K.same++; else { K.same = 0; K.key = key; was.set(c.matrixWorld.elements); was.set(c.projectionMatrix.elements, 16); }
    // (a replay's head goes after the ball: one sharpness to the end of it, not a jump at every pause)
    const live = !!this.explore?.replay?.live;
    if (K.same < 6 || live) {
      if (this.post.scale > 0.7 && gap < 400) { K.sum += gap; if (++K.n >= 8) { if (K.sum / K.n > 50) K.slow = now + 45000; K.n = K.sum = 0; } }
      this.post.scale = K.calm >= (live ? Infinity : 3) ? 1 : !this.coarse ? Math.max(0.5, Math.min(0.75, 1 / this.renderer.getPixelRatio())) : now < K.slow ? 0.62 : 0.75;
      return null;
    }
    this.post.scale = 1; K.n = K.sum = 0;
    // (the crowd painted on the far stands rises and sits: once each, not six pictures)
    const joy = this.coarse ? Math.round(CROWD.uJoy.value * 3) : 0;
    // (the sky's light, worked out anew over some forty frames, and the horizon's colour come all at once: one picture each)
    const light = `${this.skyvis?.made},${h?.r}`;
    if (K.same === 6 || light !== K.light || now - K.taken > (joy !== K.joy ? 500 : this.coarse ? 8000 : 60000)) { K.taken = now; K.joy = joy; K.light = light; return 'take'; }
    return 'use';
  }

  // the address says where one is, before the page loads again (shell.js, onLost)
  keepPlace() { if (this.explore) { this.explore.addrT = 0; this.explore.keepAddress(1); } }

  // a view of ?bench (shared/app/fps.js): the clock stopped in the view's year, today's unless it names one
  async benchView(v) {
    const E = this.explore;
    E.hold(); this.clock.set(v.year ?? YEAR1); E.setCrowd(true); E.setNight(!!v.night, true);
    await E.go('outside', null, true);
    if (v.at !== 'outside') await E.go(v.at, v.from, true);
    return true;
  }

  // the parts ?bench=parts leaves out one at a time (shared/app/fps.js), to see what each costs
  benchParts() {
    const R = this.renderer, sun = this.sky.sun, base = R.getPixelRatio();
    const hide = (name, ...objs) => ({ name, set: (off) => { for (const o of objs) if (o) o.visible = !off; } });
    return [
      { name: 'shadows', set: (off) => { sun.castShadow = !off; } },
      { name: 'two thirds of the pixels', set: (off) => R.setPixelRatio(off ? base * 0.58 : base) },
      { name: 'smooth edges', set: (off) => { const P = this.post; if (P) { P.samples = off ? 0 : this.coarse ? 2 : 4; P.w = 0; } } },
      hide('stadium', this.landmarks?.group), { name: 'crowd', set: (off) => { CROWD.uCrowd.value = off ? 0 : 1; } },
      hide('trees', this.trees), hide('parked cars', this.cars), hide('lamp posts', this.lampPosts),
      hide('traffic', this.traffic), hide('players and people', this.people, this.humans?.group), hide('grass', this.grass?.mesh),
      hide('buildings', this.scene.getObjectByName('buildings')), hide('streets', this.roads),
      hide('ground', this.groundShown, this.skirt),
    ];
  }

  // A slow machine (a few frames a second at the chosen quality) gets a lighter picture by
  // itself, a step at a time until it moves: fewer pixels first, then no shadows, then no
  // distant pedestrians, traffic or grass. Measured on the wall clock over three seconds of frames; never
  // stepped back up (it would swing to and fro); ?auto=0 turns it off. The steps taken are kept
  // for the visit, so a reload starts where this one ended.
  govern() {
    if (this.STILL || this.params.get('auto') === '0' || this.params.has('bench')) return;   // (a measurement must not change what it measures)
    const G = this._gov || (this._gov = { t: 0, n: 0, last: 0, level: 0, wait: 6, base: this.renderer.getPixelRatio() });
    if (G.level === 0 && !G.read) {
      G.read = true;
      let kept = 0;
      try { kept = parseInt(sessionStorage.getItem('flats-gov2') || '0', 10) || 0; } catch (e) { /* ignore */ }
      for (let k = 0; k < kept; k++) this.lighten(G, true);
    }
    const now = performance.now();
    const gap = G.last ? (now - G.last) / 1000 : 0;
    G.last = now;
    if (!gap || gap > 1.5 || document.hidden || this.rest || (this.slow && !this.keeping)) { G.t = 0; G.n = 0; return; }
    if (G.wait > 0) { G.wait -= gap; return; }
    G.t += gap; G.n++;
    if (G.t < 3) return;
    const fps = G.n / G.t;
    G.t = 0; G.n = 0;
    if (fps < (this.coarse ? 12 : this.slow ? 5 : 18) && G.level < 4) {
      this.lighten(G);
      try { sessionStorage.setItem('flats-gov2', String(G.level)); } catch (e) { /* ignore */ }
    }
  }
  lighten(G, quiet = false) {
    // (a scene without shadows is other shaders, made ready beside the picture: it stood still for 27 s on an Intel MacBook)
    const bare = () => { this.sky.sun.castShadow = false; if (this.sky.sunWide) this.sky.sunWide.castShadow = false; this.skyvis = null; SKYVIS.uSkyK.value.z = 0; };
    G.level++; G.wait = quiet ? 0 : 2.5;
    const R = this.renderer;
    if (G.level === 1) { this.sky.soft = false; if (this.post) this.post.ao = false; }   // (the contact shading and the soft edges of the shadows go with the first pixels)
    if (G.level === 1) R.setPixelRatio(Math.max(1, G.base * 0.7));
    else if (G.level === 2) { R.setPixelRatio(Math.min(1, G.base)); if (quiet || !R.compileAsync) bare(); else { const S = [this.sky.sun, this.sky.sunWide].filter((l) => l?.castShadow); for (const l of S) l.castShadow = false; const made = R.compileAsync(this.scene, this.camera); for (const l of S) l.castShadow = true; G.wait = 1e9; const on = () => { bare(); G.wait = 2.5; }; made.then(on, on); } }
    else if (G.level === 3) {
      // Preserve pedestrians within walking distance, including cells created later.
      for (const c of LOD.meshes) if (c.parent === this.people) c.far = Math.min(c.far, 75);
      for (const m of [this.traffic, this.grass?.mesh]) if (m) m.visible = false;
      this.grass = null;
      if (this.humans) { this.humans.radius = 14; this.humans.cap = 16; this.humans.close = 0; }
    }
    else if (G.level === 4) R.setPixelRatio(0.7);
    this.govLevel = G.level; if (G.level === 2 || G.level === 4) this.crowd?.lighten(G.level === 4);
  }
}

new TheFlats().start();

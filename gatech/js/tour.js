// The guided tour: the stadium in the order it was built. At each stop the camera goes to the part
// that changes, then the clock runs to its year.
import * as THREE from 'three';

// The camera that shows a box of the model (x0..x1, z0..z1, y0..y1) as large as the screen allows:
// its eight corners fitted into the part of the screen that the top bar and the tour's card leave
// free, and its middle in the middle of that part. `az` is where the camera stands (0 south of the subject, +
// to the east): one direction, or a list to choose from, or none: then it stays south of the
// subject, looking between north-west and north-east (the map does not spin from stop to stop).
// Of several it takes the one that brings it closest with the least turning: an upright phone
// looks along a long subject, a wide screen across it.
export function fitBox(app, B, { az = null, elev = 0.6, margin = 0.07, minD = 60 } = {}) {
  const cam = app.camera, W = app.container.clientWidth, H = app.container.clientHeight;
  const card = document.getElementById('tour');
  const bottom = card && !card.classList.contains('hidden') ? card.getBoundingClientRect().top : H * 0.82;
  const top = Math.min(84, H * 0.1);                 // (the title, the menu and the compass)
  const lift = app.ui.bottomLift?.() || 0;           // (applyViewOffset raises the picture by this)
  const m = margin * Math.min(W, bottom - top), aw = W - 2 * m, ah = bottom - top - 2 * m, my = (top + bottom) / 2;
  const c = fitBox.cam || (fitBox.cam = new THREE.PerspectiveCamera());
  c.fov = cam.fov; c.aspect = W / H; c.near = 1; c.far = 1e5; c.updateProjectionMatrix();
  const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2), v = new THREE.Vector3();
  const solve = (a) => {
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(elev), Math.sin(elev), Math.cos(a) * Math.cos(elev));
    const right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), fwd = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
    const target = new THREE.Vector3((B.x0 + B.x1) / 2, B.y0 + (B.y1 - B.y0) * 0.3, (B.z0 + B.z1) / 2);
    let d = Math.max(minD, Math.hypot(B.x1 - B.x0, B.z1 - B.z0, B.y1 - B.y0));
    for (let it = 0; it < 10; it++) {
      c.position.copy(target).addScaledVector(dir, d); c.lookAt(target); c.updateMatrixWorld();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const x of [B.x0, B.x1]) for (const y of [B.y0, B.y1]) for (const z of [B.z0, B.z1]) {
        v.set(x, y, z).project(c);
        const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H - lift;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      const mpp = 2 * d * tan / H;                     // metres to the pixel, at the target
      target.addScaledVector(right, ((x0 + x1) / 2 - W / 2) * mpp).addScaledVector(fwd, -(((y0 + y1) / 2 - my) * mpp) / Math.sin(elev));
      d = Math.max(minD, d * Math.max((x1 - x0) / aw, (y1 - y0) / ah));
    }
    return { pos: target.clone().addScaledVector(dir, d), target, d, az: a };
  };
  app.tourSubject = B;                               // (what the view is of: the tests measure it on the screen)
  if (typeof az === 'number') return solve(az);
  const t = app.controls.target, p = cam.position, now = Math.atan2(p.x - t.x, p.z - t.z);
  let best = null;
  for (const a of az || [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2]) {
    const f = solve(a), turn = Math.abs(Math.atan2(Math.sin(a - now), Math.cos(a - now)));
    f.cost = f.d * (1 + 0.12 * Math.min(turn, 1.6));
    if (!best || f.cost < best.cost) best = f;
  }
  return best;
}
// A tour's move from stop to stop: straight there (no rise on the way: a climb shows the whole
// town and a phone slows under it), and short: half a second for a turn on the spot, 1.3 s at
// most across the campus. (flyTo's own time runs to 3.6 s.) A tap on the map ends it at once at
// the place it was going to (shell `finishFly`), and so does Next, which goes on from there.
export function glide(app, f) {
  if (!f) return Promise.resolve();
  const t0 = app.controls.target, p0 = app.camera.position;
  const r0 = Math.max(1, p0.distanceTo(t0)), r1 = Math.max(1, f.pos.distanceTo(f.target));
  const a0 = Math.atan2(p0.x - t0.x, p0.z - t0.z), a1 = Math.atan2(f.pos.x - f.target.x, f.pos.z - f.target.z);
  const turn = Math.abs(Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)));
  const ms = THREE.MathUtils.clamp(400 + 230 * Math.log2(1 + t0.distanceTo(f.target) / 200) + 180 * Math.abs(Math.log(r1 / r0)) + 170 * turn, 500, 1300);
  return app.flyTo(f.pos, f.target, ms, { free: true });
}
// how long a stop waits before the next: the time to read its card (26 letters a second and a
// second to look up), between 4 and 8 s
const read = (text) => Math.round(THREE.MathUtils.clamp(1 + text.length / 26, 4, 8) * 2) / 2;

// Grant Field / Bobby Dodd Stadium, stand by stand (see STADIUM in data/history.js)
export function stadiumTour(app) {
  const g = app.terrain.field || { cx: 177, cz: 14 };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const y0 = app.terrain.heightAt(g.cx, g.cz);
  // A stop is one or more views, each `[year, box, az]`: the part of the stadium that changes then
  // (a box in the frame: west, east, north, south, and its height over the field; the stands' own
  // lines are in data/stadium.js), seen from a side its seats face (az: where the camera may
  // stand, 0 south of it, + to the east), as close as the screen above the card allows (fitBox),
  // and the clock run to the year. A stop of several views shows them one after another.
  const step = (views, { secs = 3, set = null } = {}) => async () => {
    if (app.state.mode !== 'orbit') app.setMode('orbit');
    app.ui.hideInfo(); app.tourOrbit = null;
    if (set !== null) { app.clock.pause(); app.clock.set(set); }
    const T = app.tour, me = T.index, list = T.stops;
    const gone = () => !T.active || T.index !== me || T.stops !== list;
    for (let k = 0; k < views.length; k++) {
      const [year, [x0, x1, z0, z1, h], az] = views[k];
      app.tourOrbit = null;
      await glide(app, fitBox(app, { x0, x1, z0, z1, y0, y1: y0 + h }, { az, elev: 0.55 }));
      if (gone()) return;
      app.tourOrbit = { rate: 0.02 };
      if (set === null) app.clock.animateTo(year, secs);
      if (k === views.length - 1) return;
      await new Promise((res) => { const t = setInterval(() => { if (!app.clock.anim || gone()) { clearInterval(t); res(); } }, 80); });
      if (gone()) return;
      await new Promise((r) => setTimeout(r, 400));
      if (gone()) return;
    }
  };
  const stop = (title, text, run, dur = read(text)) => ({ title, text, run, dur });
  const SOUTH = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], EAST = [0.3, 0.6, 0.9, 1.2, 1.5], WEST = [-0.3, -0.6, -0.9, -1.2, -1.5], NORTH = [2.5, 2.8, 3.1, -2.8, -2.5];
  const ALL = [94, 258, -76, 140, 28];
  return [
    stop('Before the stands, 1912', '“The Flats”, a field on the slope east of the Hill, with the wooden stands the students built from 1905, as the map of 1911 draws them.',
      step([[1912, [125, 252, 12, 94, 8], SOUTH]], { set: 1912 })),
    stop('The west stands, 1913–1915', 'In 1913 John W. Grant pays for concrete stands on the west side; students help build them. Half is ready for 1914, the whole by 1915. The field is named for his son, Hugh Inman Grant.',
      step([[1915.5, [98, 152, -50, 66, 10], EAST]])),
    stop('East and south, 1924–1925', 'East stands finished in 1924, south stands in 1925: a horseshoe holding 30,000.',
      step([[1925.2, [150, 256, -52, 140, 14], WEST]])),
    stop('Steel north stands, 1958', 'Steel stands close the north end in 1958.',
      step([[1958.3, [144, 217, -66, -10, 14], SOUTH]])),
    stop('Upper decks, 1962 and 1967', 'An upper deck on the east side in 1962, and on the west side in 1967 (some sources say 1968), with a press box.',
      step([[1962.9, [200, 260, -56, 80, 30], WEST], [1967.5, [88, 150, -62, 82, 32], EAST]], { secs: 2.5 }), 4),
    stop('The south end opens, 1985–1988', 'The south stands come down in 1985; the Wardlaw Center is finished at the south end in 1988.',
      step([[1988.5, [118, 242, 40, 142, 16], SOUTH]])),
    stop('West and north, 1992–1996', 'Knowles Dormitory (1897) is demolished in 1992; the Bill Moore Student Success Center (1996) is built on its site on the west side. The Heisman Gymnasium behind the north stand is cleared in 1995. The steel north stand of 1958 stays until 2001.',
      step([[1993, [50, 112, -14, 62, 16], WEST], [1995.5, [146, 218, -130, -36, 16], SOUTH], [1996.6, [50, 112, -14, 62, 16], WEST]], { secs: 2 }), 4),
    stop('The rebuilding, 2001–2003', 'Ground is broken in November 2001. For 2002 the lower east stand is rebuilt under its deck, a new stand closes the north end and seats return at the south end; the free-standing north upper deck follows in 2003.',
      step([[2003.6, ALL, SOUTH]], { secs: 4 })),
    stop('Bobby Dodd Stadium today', 'The stadium as the 2018 lidar survey measured it: Bobby Dodd Stadium at Hyundai Field, the oldest stadium in the top division of college football.',
      step([[2026, ALL, NORTH]], { secs: 2 })),
    stop('From the stands', 'The view from a seat in the west stands. Drag to look round; move the year to see the stands change round you.', async () => {
      app.tourOrbit = null; app.clock.pause();
      // a seat in the west stands, about twenty rows up (on the rake the 2018 survey measured:
      // 50 m from the middle of the field, 10 m above it), looking across
      await glide(app, { pos: V(g.cx - 50, y0 + 10.8, g.cz + 4), target: V(g.cx + 10, y0 + 1, g.cz) });
    }, 0),
  ];
}

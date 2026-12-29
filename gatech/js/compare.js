// Two years from the same place: one scene, two stills (both by the same camera, even where a later stand
// would be in its way), the line between them dragged across. Only changing a year needs another picture.
import { YEAR0, YEAR1, MILESTONES } from './data/site.js';

const $ = (id) => document.getElementById(id);

export function bindCompare(app, explore) {
  const box = $('compareBox'), split = $('split'), years = [$('yearA'), $('yearB')], stills = [$('stillA'), $('stillB')];
  const names = new Map(MILESTONES.map((m) => [m.y, m.label]));
  let camera = null, rest;
  const divide = () => { box.style.setProperty('--split', split.value + '%'); split.setAttribute('aria-valuetext', `${split.value}% of the first year`); };
  split.addEventListener('input', divide);
  function draw(i) {
    const year = Number(years[i].value), c = stills[i], from = app.renderer.domElement, k = Math.min(1, 2048 / Math.max(from.width, from.height));
    c.width = Math.round(k * from.width); c.height = Math.round(k * from.height);
    app.renderYear(year, camera);
    c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
    // (a year not seen before may still be loading its detail: drawn again with it)
    const waits = app.landmarks.models?.loadingFor(year), shot = camera;
    if (waits?.length) Promise.all(waits).then(() => { if (box.open && camera === shot && Number(years[i].value) === year) refresh([i]); });
  }
  function refresh(list) {
    const was = app.clock.year;
    try { for (const i of list) draw(i); } finally { app.syncYear(was); app.renderer.shadowMap.needsUpdate = true; }
  }
  years.forEach((s, i) => {
    for (let y = YEAR0; y <= YEAR1; y++) s.add(new Option(names.has(y) ? `${y}, ${names.get(y)}` : y, y));
    s.addEventListener('change', () => { $(i ? 'numB' : 'numA').textContent = s.value; refresh([i]); });
  });
  // (a phone turned: both again, in the window's new shape)
  let turned = 0;
  addEventListener('resize', () => { clearTimeout(turned); turned = setTimeout(() => { if (!box.open) return; camera.aspect = app.camera.aspect; camera.fov = app.camera.fov; camera.updateProjectionMatrix(); refresh([0, 1]); }, 250); });
  box.addEventListener('close', () => { app.rest = rest; for (const c of stills) c.width = c.height = 0; });
  $('compareClose').addEventListener('click', () => box.close());
  $('compare').addEventListener('click', () => {
    explore.hold(); app.finishFly();
    if (app.clock.anim) app.clock.set(app.clock.anim.to);
    const y = app.clock.whole;
    years[0].value = y >= 2003 ? 1925 : y; years[1].value = YEAR1;
    $('numA').textContent = years[0].value; $('numB').textContent = years[1].value;
    camera = app.camera.clone();
    rest = app.rest; app.rest = true;
    split.value = 50; divide();
    box.showModal(); split.focus();
    refresh([0, 1]);
  });
}

// Real photographs of the stadium (data/stadium.json), one at a time, opening on the one nearest to the year shown.
import { stamped } from '../../shared/engine/materials.js';

const $ = (id) => document.getElementById(id);
// (the list is of everything at the stadium; these show people or pages, not the place)
const NOT = /collage|reunion|meeting with|laughing|stack of cups|push-ups|cheerleaders?:|recognized|banner|Spread of|displays their colors|Lindbergh|handshake|Julius Brown Dorm/i;

export function bindPhotos(app, explore) {
  const box = $('photoBox'), img = $('photo');
  let list = null, k = 0;
  function show(i) {
    k = (i + list.length) % list.length;
    const [src, page, credit, licence, year, cap] = list[k];
    img.src = src; img.alt = cap; $('photoYear').textContent = year; $('photoCap').textContent = cap;
    $('photoCredit').textContent = `${credit}. ${licence}`; $('photoCredit').href = page;
    $('photoGo').textContent = `Show ${year} in the model`; $('photoGo').hidden = app.clock.whole === year;
    new Image().src = list[(k + 1) % list.length][0];
  }
  $('photos').addEventListener('click', async () => {
    explore.hold();
    list ??= await fetch(stamped('data/stadium.json')).then((r) => r.json()).then((d) => d.stadium.filter((p) => p[4] && !NOT.test(p[5])).sort((a, b) => a[4] - b[4])).catch(() => null);
    if (!list) { explore.note('The photographs could not be loaded.'); return; }
    const y = app.clock.whole;
    let at = 0;
    list.forEach((p, i) => { if (Math.abs(p[4] - y) < Math.abs(list[at][4] - y)) at = i; });
    show(at); app.rest = true; box.showModal();
  });
  box.addEventListener('close', () => { app.rest = false; });
  $('photoClose').addEventListener('click', () => box.close());
  $('photoPrev').addEventListener('click', () => show(k - 1));
  $('photoNext').addEventListener('click', () => show(k + 1));
  $('photoGo').addEventListener('click', () => { const y = list[k][4]; box.close(); explore.goYear(y); });
  addEventListener('keydown', (e) => { if (!box.open) return; if (e.key === 'ArrowLeft') show(k - 1); if (e.key === 'ArrowRight') show(k + 1); });
  let x = null;
  img.addEventListener('pointerdown', (e) => { x = e.isPrimary ? e.clientX : null; });      // (two fingers turn no page)
  img.addEventListener('pointerup', (e) => { if (x !== null && Math.abs(e.clientX - x) > 40) show(k + (e.clientX < x ? 1 : -1)); x = null; });
}

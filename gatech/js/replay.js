// A year's noted play (data/plays.js, its rounds with a `note`), seen from a seat: one is taken to a good one, the ball is held until one sits, and the
// head goes after it. A touch, a key or another year gives the head back; left alone, the last round leads out to the model.
import { GAMES } from './data/plays.js';

const YD = 0.9144, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), near = (a) => Math.atan2(Math.sin(a), Math.cos(a)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const NOTED = Object.keys(GAMES).map(Number).filter((y) => GAMES[y][0].note).sort((a, b) => a - b);

export class Replay {
  constructor(app, explore, say) { this.app = app; this.explore = explore; this.say = say; this.token = 0; this.on = false; }
  // `after`: what follows when nobody has touched anything
  async start(year, after = null) {
    const { app, explore } = this, me = ++this.token, off = () => me !== this.token; this.on = true; this.after = after; this.live = false;
    explore.hold(); explore.setCrowd(true); explore.hint(false); explore.weather();
    if (app.clock.whole !== year || app.clock.anim) { explore.goYear(year, { move: false }); while (app.clock.anim) { await wait(60); if (off()) return; } }
    for (let i = 0; app.game?.key !== String(year); i++) { if (i > 250) return this.stop(); await wait(60); if (off()) return; }
    const g = app.game; g.replay(); this.year = year;
    // (where no stand is drawn, from the side line past the last of those by the benches, where the run comes by: plays.js, bench)
    const seat = this.seat(year), [mx, mz] = explore.middle(year), at = seat ? 'stands' : 'field';
    await explore.go(at, seat ?? { x: mx + 27, z: mz - 34 * (GAMES[year][0].dir ?? 1) }); if (off() || explore.where !== at) return this.stop(); this.from = at;
    this.live = true; g.held = false; this.say?.(year);
  }
  // the seat: the west stand's, some way up, as far along the field as the play is
  seat(year) { const pl = GAMES[year][0], [x, z] = this.explore.middle(year), e = this.explore; return e.nearestSeat(e.app.camera.position.clone().set(x - 47, e.gy + 9, z + clamp((pl.dir ?? 1) * pl.los * YD * 0.7, -26, 26))); }
  // is the play of this day's game here (its note begins with the day)
  tells(date) { const [y, m, d] = date.split('-').map(Number), n = GAMES[y]?.[0].note; return !!n && n.startsWith(`${d} ${new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })} ${y}`); }
  stop() { if (!this.on) return; this.on = this.live = false; this.token++; const g = this.app.game; if (g) g.held = false; this.explore.zoomTo = 1; this.after = null; this.say?.(null); }
  update(dt) {
    if (!this.live) return; const { app, explore } = this, w = app.walk, g = app.game;
    if (app.clock.whole !== this.year || explore.where !== this.from || (!w.seated && this.from === 'stands')) return this.stop();
    // (the rounds of the story: the noted one, and those after it that are told with it)
    const L = g.plays; if (g.over() && !(L[g.i + 1]?.big)) { const a = this.after; this.stop(); return a?.(); }
    // (a head turns after the ball late and evenly, not with every bounce of it)
    const p = g.ball.position, e = w.seated ?? app.camera.position, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), k = 1 - Math.exp(-dt * 2.6);
    w.yaw += near(Math.atan2(-dx, -dz) - w.yaw) * k; w.pitch += (Math.atan2(g.ground + 2.5 - e.y, d) - w.pitch) * k; explore.zoomTo = clamp(d / 34, 1, 2.1);
  }
}

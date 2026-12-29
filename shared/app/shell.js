// The app shell: renderer, camera, flights of the camera, the walker, and the frame loop.
//
// The site subclasses SpotApp, passes its config, builds its scene in build() and fills in the hooks.
// Two modes: 'orbit' (the model seen from outside, OrbitControls) and 'walk' (inside it, at eye level:
// standing on the ground, or seated: walk.sit).
//
// Config: id, site { lat, lon, utcOffset, timeZone }, atmosphere (installAtmosphere), hour, date,
//   maxDistance, minDistance, walkBounds { x0, x1, z0, z1 } or a function giving one, fogDensity.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SkySystem } from '../engine/sky.js';
import { WalkController } from '../engine/walk.js';
import { WalkWorld } from '../engine/walkworld.js';
import { installAtmosphere } from '../engine/atmosphere.js';
import { HDR } from '../engine/light.js';
import { Post } from '../engine/post.js';
import { Back, watchLayers } from './back.js';
import { startMeter } from './fps.js';

const $ = (id) => document.getElementById(id);

export class SpotApp {
  constructor(cfg) {
    this.cfg = cfg;
    const params = this.params = new URLSearchParams(location.search);
    this.coarse = matchMedia('(pointer: coarse)').matches;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const quality = this.quality = params.get('q') || (this.coarse || innerWidth < 900 ? 'medium' : 'high');
    // (the sun's wide shadow map and the contact shading: a computer's, guidebook 5.35)
    this.fine = quality === 'high' && !this.coarse;
    installAtmosphere({ ...cfg.atmosphere, wide: this.fine });
    this.STILL = parseInt(params.get('still') || '0', 10);

    const container = this.container = $('app');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !HDR, powerPreference: 'high-performance' });
    } catch (e) {
      $('loadMsg').textContent = 'This model needs WebGL, which this browser does not have or has switched off.';
      throw e;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.CustomToneMapping;   // ACES + film grade (atmosphere.js)
    renderer.toneMappingExposure = 0.62;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;   // (drawn when they have changed: shadowDue)
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;
    renderer.domElement.addEventListener('webglcontextlost', () => this.onLost());
    this.post = HDR ? new Post({ ao: this.fine, samples: this.coarse ? 2 : 4, mips: this.fine ? 6 : 5, stills: params.get('stills') !== '0' }) : null;

    const scene = this.scene = new THREE.Scene();
    const camera = this.camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.5, 40000);
    scene.add(camera);
    // drag (or one finger) turns the model, the wheel or a pinch zooms where it points, a right-drag
    // or two fingers move it a little; clampTarget keeps it in the middle of the screen
    const controls = this.controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.62;
    controls.zoomSpeed = 1.15;
    controls.minPolarAngle = THREE.MathUtils.degToRad(6);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(84);
    controls.minDistance = cfg.minDistance ?? 40;
    controls.maxDistance = cfg.maxDistance ?? 900;
    controls.zoomToCursor = true;
    controls.screenSpacePanning = false;

    const { lat, lon, utcOffset, timeZone } = cfg.site;
    this.sky = new SkySystem(renderer, scene, { lat, lon, utcOffset, timeZone, shadowSize: quality === 'high' ? 4096 : 2048, wide: this.fine });
    this.sky.lazy = !this.STILL;
    if (cfg.fogDensity) this.sky.fog.density = cfg.fogDensity;
    if (cfg.date) this.sky.setDate(cfg.date);

    this.state = { mode: 'orbit' };
    this.fly = null;
    this.lastErr = 0;
    window.__app = this;

    addEventListener('error', (ev) => this.reportError(ev.error || ev.message));
    addEventListener('unhandledrejection', (ev) => this.reportError(ev.reason));
    renderer.debug.onShaderError = (gl, program, vs, fs) => {
      const log = (gl.getProgramInfoLog(program) || '') + ' ' + (gl.getShaderInfoLog(fs) || '') + ' ' + (gl.getShaderInfoLog(vs) || '');
      this.reportError(log.trim() || 'shader failed to compile');
    };
    addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      this.lastOffset = -1;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      this.onResize?.();
    });
  }

  // ---------------------------------------------------------- site hooks --
  // Build the scene. Must set this.terrain (heightAt(x, z, detail, year)); where the ground differs from year to year, terrain.now is the year shown.
  async build(progress) { throw new Error('build() not implemented'); }   // eslint-disable-line no-unused-vars
  // everything is built and the walker is there; the page's controls, the opening view
  ready() {}
  configureWorld(world) {}                                         // eslint-disable-line no-unused-vars
  // keep the point looked at on the model
  clampTarget() {}
  // push an orbiting camera out of a building
  keepOutOfStone(p) {}                                             // eslint-disable-line no-unused-vars
  onFrame(dt) {}                                                   // eslint-disable-line no-unused-vars
  // the layers the phone's back gesture closes (back.js: watchLayers)
  layers() { return []; }
  // pixels the picture is raised by, to stand in the middle of what the controls leave free
  viewLift() { return 0; }
  // and moved to the right by
  viewShift() { return 0; }
  // a number that changes when what casts shadows has changed (the year, a moving car): shadowDue
  shadowKey() { return 0; }
  // what stands (the year): the sky's light is worked out again when it changes (skyvis.js)
  skyKey() { return 0; }
  // changes to how a picture is finished (post.js: render's options)
  drawOptions() { return null; }

  // The sun's shadows are drawn again only when they have changed: the shadow pass draws every
  // caster a second time (a quarter of a phone's frame), and with the camera at rest, or turning
  // round one place, nothing in it has moved. Drawn again when the sun, the place looked at, its
  // size or the site's own key has changed; on a phone at most every third frame then; and every half
  // second whatever happens (three on a phone), for what this cannot see (a mesh that has just been made). A test's
  // frames (?still) always draw them.
  shadowDue(focus, radius, dt) {
    const S = this._shadow || (this._shadow = { f: new THREE.Vector3(), sun: new THREE.Vector3(), r: 0, key: NaN, n: 99, t: 9, cast: null });
    S.n++; S.t += dt;
    const sky = this.sky, cast = sky.sun.castShadow, key = this.shadowKey();
    const changed = cast !== S.cast || key !== S.key || sky.sunDir.dot(S.sun) < 1 - 1e-7
      || Math.abs(radius - S.r) > 0.02 * S.r || focus.distanceToSquared(S.f) > (0.02 * radius) ** 2;
    const every = this.coarse || this.quality !== 'high' ? (this.clock?.anim ? 8 : 3) : this.slow ? 3 : 1;
    if (!(this.STILL || (changed && S.n >= every) || S.t > (this.coarse ? 3 : 0.5))) return false;
    S.f.copy(focus); S.sun.copy(sky.sunDir); S.r = radius; S.key = key; S.cast = cast; S.n = 0; S.t = 0;
    return true;
  }

  // the picture: through the post pipeline (shared/engine/post.js), or straight to the screen
  draw(camera = this.camera, opt = {}) {
    if (!this.post) { this.renderer.render(this.scene, camera); return; }
    const site = this.drawOptions();
    // (shafts of sunlight, on the better screens: strongest with the sun low)
    if (this.fine) { const S = this.sky.sunDir, up = THREE.MathUtils.smoothstep(S.y, 0.0, 0.08); (this.post.sun ??= new THREE.Vector4()).set(S.x, S.y, S.z, site?.shafts === 0 ? 0 : up * THREE.MathUtils.lerp(1.1, 0.25, THREE.MathUtils.smoothstep(S.y, 0.1, 0.6))); }
    this.post.night = 1 - THREE.MathUtils.smoothstep(this.sky.sunDir.y, -0.1, 0.12);
    { const y = this.sky.sunDir.y, s = THREE.MathUtils.smoothstep; this.post.warm = s(y, -0.06, 0.03) * (1 - s(y, 0.16, 0.56)); }
    this.post.render(this.renderer, this.scene, camera, { ...site, ...opt });
  }

  // --------------------------------------------------------------- start --
  progress(p, msg) { window.__setProgress?.(p, msg); }
  nextFrame() { return new Promise((r) => requestAnimationFrame(() => r())); }

  async start() {
    try { await this.init(); } catch (e) {
      console.error(e);
      window.__error = String(e.stack || e);
      const m = $('loadMsg');
      if (m) m.textContent = 'The model could not be built: ' + e.message;
    }
  }

  async init() {
    const { cfg, camera, renderer, params } = this;
    await this.build((p, msg) => this.progress(p, msg));
    this.world = new WalkWorld(this.terrain);
    this.configureWorld(this.world);
    this.walk = new WalkController(camera, renderer.domElement, this.world);
    this.walk.lockOnClick = false;
    this.setTime(params.has('t') ? parseFloat(params.get('t')) : cfg.hour ?? 15.5);
    this.ready(params);
    this.back = new Back();
    this.backWatch = watchLayers(this.back, this.layers());
    this.sky.updateEnvironment();
    // compile the shaders behind the loading screen: the first frame otherwise stalls on them
    this.progress(0.97, 'Opening the gates');
    try { await Promise.race([renderer.compileAsync?.(this.scene, camera), new Promise((r) => setTimeout(r, 20000))]); } catch (e) { /* the first frame compiles them */ }
    this.progress(1);
    setTimeout(() => $('loading').classList.add('done'), 150);
    window.__ready = true;
    this.startLoop();
    // (how smoothly it runs, on the device itself: ?fps=1 a read-out, ?bench the fixed views; fps.js)
    if (params.has('fps') || params.has('bench')) startMeter(this, params);
  }

  // The browser took the graphics back (a phone short of memory, or another app's turn): what was on the card is gone, and the
  // page keeps no copy of most of it. So it loads again, in the year and place it was in (`keepPlace`), with fewer pixels; twice within a
  // minute it asks first, so that it cannot go round and round.
  onLost() {
    this.lost = true;
    this.renderer.setAnimationLoop(null);
    if (this.STILL || this.params.has('bench')) return;     // (?bench says so in its table)
    this.keepPlace?.();
    let last = 0;
    try { last = +sessionStorage.getItem('flats-lost') || 0; sessionStorage.setItem('flats-lost', String(Date.now())); sessionStorage.setItem('flats-gov2', String(Math.max(1, +sessionStorage.getItem('flats-gov2') || 0))); } catch (e) { last = Date.now(); }
    const again = Date.now() - last < 60000;
    $('loadMsg').textContent = again ? 'The picture was lost. Tap to load it again.' : 'Loading the picture again';
    $('loading').classList.remove('done');
    if (again) return void $('loading').addEventListener('click', () => location.reload(), { once: true });
    const go = () => { if (!document.hidden) location.reload(); };
    if (document.hidden) document.addEventListener('visibilitychange', go); else setTimeout(go, 400);
  }

  // ------------------------------------------------------------- modes --
  setMode(mode) {
    const { state, walk, controls, camera } = this;
    if (mode === state.mode) return;
    this.cancelFly();
    state.mode = mode;
    if (mode === 'walk') {
      controls.enabled = false;
      if (!walk.enabled) walk.enable(controls.target.clone(), 0, 0);
      camera.near = 0.05; camera.updateProjectionMatrix();
    } else {
      walk.disable();
      controls.target.copy(camera.position).addScaledVector(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), 30);
      controls.enabled = true;
    }
  }
  // stand on the ground at a world position, facing yawDeg (0 = north, 90 = west...)
  walkFrom(pos, yawDeg, pitch = 0) {
    this.cancelFly();
    pos.y = this.terrain.floorAt ? this.terrain.floorAt(pos.x, pos.z, this.terrain.now) : this.terrain.heightAt(pos.x, pos.z, 0, this.terrain.now);
    this.walk.enable(pos, THREE.MathUtils.degToRad(yawDeg), pitch);
    this.setMode('walk');
  }
  // sit with the eye at a world position
  sitAt(eye, yaw, pitch) {
    this.cancelFly();
    this.walk.sit(eye, yaw, pitch);
    this.setMode('walk');
  }
  setTime(h) { this.sky.setLocalTime(h); }

  // -------------------------------------------------------- camera moves --
  // `free`: no rise on the way
  flyTo(pos, target, ms = 1600, { free = false } = {}) {
    const { camera, controls } = this;
    if (this.fly) this.fly.done();
    const t0 = controls.target.clone(), t1 = target.clone();
    const o0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(t0));
    const o1 = new THREE.Spherical().setFromVector3(pos.clone().sub(t1));
    o0.radius = Math.max(o0.radius, 0.5); o1.radius = Math.max(o1.radius, 0.5);
    let dTheta = o1.theta - o0.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));        // the short way round
    const bump = free ? 0 : Math.min(0.5, (t0.distanceTo(t1) / Math.max(o0.radius, o1.radius, 40)) * 0.16);
    return new Promise((resolve) => {
      this.fly = { t0, t1, o0, o1, dTheta, bump, ms, start: performance.now(), done: resolve };
      if (this.STILL || this.reducedMotion.matches) this.finishFly();
    });
  }
  stepFly(now) {
    const { camera, controls } = this, f = this.fly;
    const t = Math.min(1, (now - f.start) / f.ms);
    const e = t * t * t * (t * (t * 6 - 15) + 10);                    // smootherstep
    controls.target.lerpVectors(f.t0, f.t1, e);
    const r = Math.exp(THREE.MathUtils.lerp(Math.log(f.o0.radius), Math.log(f.o1.radius), e)) * (1 + f.bump * Math.sin(Math.PI * e));
    const phi = THREE.MathUtils.clamp(THREE.MathUtils.lerp(f.o0.phi, f.o1.phi, e) - Math.min(0.35, f.bump * 0.4) * Math.sin(Math.PI * e), 0.02, Math.PI - 0.02);
    camera.position.setFromSpherical((this._sph ??= new THREE.Spherical()).set(r, phi, f.o0.theta + f.dTheta * e)).add(controls.target);
    camera.lookAt(controls.target);
    if (t >= 1) { this.fly = null; f.done(true); }
  }
  cancelFly() { if (this.fly) { const f = this.fly; this.fly = null; f.done(false); } }
  // the move ends at once where it was going
  finishFly() { if (this.fly) { this.fly.start = -1e12; this.stepFly(performance.now()); } }

  // an error is a short note on the screen (most visitors use phones, where there is no console)
  reportError(e) {
    console.error(e);
    const now = performance.now();
    if (now - this.lastErr < 4000) return;
    this.lastErr = now;
    this.note?.('Something went wrong: ' + String(e?.message || e?.reason || e || 'unknown').slice(0, 120));
  }

  // ---------------------------------------------------------------- loop --
  startLoop() {
    const { renderer, camera, controls, state } = this;
    const clock = new THREE.Clock();
    let envTimer = 0, frames = 0;
    const loop = () => {
      const dt = Math.min(0.1, clock.getDelta());
      if (this.fly && state.mode === 'orbit') this.stepFly(performance.now());
      let focus, radius;
      if (state.mode === 'walk') {
        this.walk.update(dt);
        const B = typeof this.cfg.walkBounds === 'function' ? this.cfg.walkBounds() : this.cfg.walkBounds;
        if (B && !this.walk.seated) {      // (the walker stops at the edge)
          const f = this.walk.feet, x = THREE.MathUtils.clamp(f.x, B.x0, B.x1), z = THREE.MathUtils.clamp(f.z, B.z0, B.z1);
          if (x !== f.x || z !== f.z) { camera.position.x += x - f.x; camera.position.z += z - f.z; f.x = x; f.z = z; }
        }
        focus = this.walk.feet; radius = 90;
      } else {
        if (!this.fly) { this.clampTarget(); controls.update(); }
        const minY = this.terrain.heightAt(camera.position.x, camera.position.z, false, this.terrain.now) + 1.2;
        if (!this.fly && camera.position.y < minY) camera.position.y = minY;
        if (!this.fly) this.keepOutOfStone(camera.position);
        const dist = camera.position.distanceTo(controls.target);
        camera.near = THREE.MathUtils.clamp(dist * 0.0015, 0.08, 3);
        camera.updateProjectionMatrix();
        focus = controls.target; radius = Math.max(40, dist * 0.85);
      }
      // (what stands still is kept from the picture before: keepStill, in the site's main.js)
      const keep = this.keepStill?.() ?? null; this.keeping = !!keep;
      if (keep !== 'use' && this.shadowDue(focus, radius, dt)) { this.sky.fitShadow(focus, radius); this.sky.fitWide(focus, this.skyKey()); renderer.shadowMap.needsUpdate = true; }
      this.onFrame(dt);
      this.applyViewOffset(this.STILL ? 1 : dt);
      envTimer += dt;
      if (envTimer > 0.25) { envTimer = 0; this.sky.updateEnvironment(); }
      this.skyvis?.update(focus, camera.position.y - this.terrain.heightAt(focus.x, focus.z, false, this.terrain.now), this.skyKey(), { busy: this.coarse && !!this.touching, now: !!this.STILL });
      this.draw(camera, { dt: this.STILL ? 0 : dt, keep, live: keep ? this.movers() : [] });
      frames++;
      if (this.STILL && frames >= this.STILL) { renderer.setAnimationLoop(null); window.__stillDone = true; }
    };
    // A phone left alone draws thirty frames a second, not all it can (guidebook 8.9, 8.12): nobody
    // misses the frames between while only the traffic moves. Seated and on the field too (25 December 2026): at full speed the
    // owner's phone fell from 37 frames a second to 10 within a minute and stayed there
    let lastDraw = 0, lastInput = performance.now();
    const calmCap = !this.STILL && (!this.params.has('bench') || ['soak', 'hold'].includes(this.params.get('bench'))) && this.coarse;
    this.capMs = 29; this.drawn = 0;     // (the least time between two pictures at rest; how many were drawn: fps.js)
    if (calmCap) for (const ev of ['pointerdown', 'pointermove', 'keydown']) addEventListener(ev, () => { lastInput = performance.now(); }, { capture: true, passive: true });
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', () => { this.touching = true; });
    for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { this.touching = false; });
    renderer.setAnimationLoop(() => {
      if (this.rest) return;   // (a dialog covers the model; ?bench=soak lets the device rest)
      const t0 = performance.now();
      if (calmCap && !this.fly && !this.busy?.() && t0 - lastInput > 1500 && t0 - lastDraw < this.capMs) return;
      lastDraw = t0; this.drawn++;
      try { loop(); } catch (e) { this.reportError(e); }   // (one bad picture must not stop those after it: three.js ends its loop on a throw)
      this.loopMs = performance.now() - t0;   // (the page's own work in this frame, for fps.js)
    });
    this.step = loop;   // one frame on demand (used by the tests)
  }

  // keep the model in the middle of what the controls leave free
  applyViewOffset(dt = 1) {
    const { camera, container, state } = this;
    const k = state.mode === 'orbit' ? this.viewLift() : 0;
    this.offCur = this.offCur ?? k;
    this.offCur += (k - this.offCur) * Math.min(1, dt * 5);
    if (Math.abs(this.offCur - k) < 0.5) this.offCur = k;
    const w = container.clientWidth, h = container.clientHeight, o = Math.round(this.offCur);
    const x = o ? Math.round(this.viewShift() * Math.min(1, k ? this.offCur / k : 1)) : 0, key = o + ',' + x;
    if (key === (this.lastOffset ?? '0,0')) return;
    this.lastOffset = key;
    if (o) camera.setViewOffset(w, h, -x, o, w, h); else camera.clearViewOffset();
  }
}

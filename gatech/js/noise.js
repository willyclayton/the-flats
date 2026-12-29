// The noise of a full stadium, made here and not played from a recording. A crowd is many voices, so it is built of voices: each has a
// pitch, a mouth (two resonances) and its own times of speaking, and some dozens of them laid over one another and over themselves are a
// murmur in which no word can be made out. The roar is the same throats held open. One hears it as one does in a big
// open bowl: the high notes lost on the way (`muffle`) and the far side coming back late (`room`). No whistle: a clean high tone
// was the one thing in it that sounded like a machine.
const RATE = 16000;
const random = (s) => () => ((s = Math.imul(s ^ (s >>> 15), s | 1), s ^= s + Math.imul(s ^ (s >>> 7), s | 61)), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
const VOWELS = [[730, 1090], [570, 840], [660, 1720], [440, 1020], [530, 1840], [640, 1190]];

// one voice added to a stretch of sound that runs round: `open`, held on a vowel; else talk, syllables in bursts with silences
function voice(out, seed, open) {
  const R = random(seed * 7919 + 17), n = out.length, high = R() < 0.35, f0 = (high ? 175 + 75 * R() : 95 + 60 * R()) * (open ? 1.45 : 1), loud = 0.35 + 0.65 * R() * R();
  let ph = R(), a1 = 0, a2 = 0, b1 = 0, b2 = 0, air = 0, env = 0, to = 0, left = 0, f = f0, fTo = f0, talk = R() < 0.6, more = 2 + Math.floor(R() * 8), V = VOWELS[Math.floor(R() * 6)], c1 = 0, c2 = 0, d1 = 0, d2 = 0;
  const res = (hz, w) => { const r = Math.exp(-Math.PI * w / RATE); return [2 * r * Math.cos(2 * Math.PI * hz / RATE), -r * r]; }, at = Math.floor(R() * n), lead = Math.floor(RATE * 0.4);
  for (let i = -lead; i < n; i++) {
    if (left-- <= 0) {
      if (open) { left = RATE * (0.8 + 1.6 * R()); to = R() < 0.16 ? 0.1 : 0.6 + 0.4 * R(); fTo = f0 * (0.88 + 0.3 * R()); V = VOWELS[Math.floor(R() * 2)]; }
      else if (more-- > 0 && talk) { left = RATE * (0.07 + 0.16 * R()); to = R() < 0.3 ? 0.08 : 0.4 + 0.6 * R(); fTo = f0 * (0.86 + 0.34 * R()); V = VOWELS[Math.floor(R() * 6)]; }
      else { talk = !talk; more = talk ? 5 + Math.floor(R() * 14) : 0; left = talk ? 0 : RATE * (0.3 + 1.8 * R()); to = 0; }
      const k = (high ? 1.16 : 1) * (0.94 + 0.12 * R()); [c1, c2] = res(V[0] * k, open ? 170 : 120); [d1, d2] = res(V[1] * k, open ? 230 : 170);
    }
    env += (to - env) * (open ? 0.0004 : 0.0035); f += (fTo - f) * 0.0006;
    ph += f / RATE * (1 + 0.02 * (R() - 0.5)); if (ph >= 1) ph -= 1;
    // (the cords: a buzz that falls off, with breath in it; more breath in a shout)
    air = air * 0.5 + (R() - 0.5); const x = ((1 - ph) * (1 - ph) - 0.333 + air * (open ? 0.55 : 0.3)) * env;
    const p = x + c1 * a1 + c2 * a2; a2 = a1; a1 = p; const q = x + d1 * b1 + d2 * b2; b2 = b1; b1 = q;
    // (the sound runs round: its first moments are laid again under its last, so there is no seam)
    if (i < 0) { const k = (i + lead) / lead; out[(at + i + n) % n] += (p * 0.05 + q * 0.028) * loud * k; } else out[(at + i) % n] += (p * 0.05 + q * 0.028) * loud * (i > n - lead ? (n - i) / lead : 1);
  }
}
// level a stretch to a given loudness, so that no year or seed is louder than another
const level = (d, to) => { let s = 0; for (const v of d) s += v * v; const k = to / Math.sqrt(s / d.length || 1); for (let i = 0; i < d.length; i++) d[i] *= k; };

// many voices laid over one another, in two ears
const choir = (secs, count, open, to) => {
  const L = new Float32Array(RATE * secs), R = new Float32Array(RATE * secs), mid = new Float32Array(RATE * secs);
  for (let i = 0; i < count; i++) voice(i % 3 === 0 ? L : i % 3 === 1 ? R : mid, i + (open ? 500 : 1), open);
  for (let i = 0; i < mid.length; i++) { L[i] += mid[i] * 0.7; R[i] += mid[i] * 0.7; } level(L, to); level(R, to); return [L, R];
};
// (reckoned beside the page, in a worker made of the functions above: a voice takes a tenth of a second, which would be seen as a jerk)
const apart = (jobs, got) => {
  const src = `const RATE = ${RATE}, random = ${random}, VOWELS = ${JSON.stringify(VOWELS)}; ${voice}; const level = ${level}, choir = ${choir}; onmessage = (e) => { const r = choir(...e.data.job); postMessage({ k: e.data.k, r }, r.map((d) => d.buffer)); };`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(url); let left = jobs.length;
  w.onmessage = (e) => { got(e.data.k, e.data.r); if (!--left) { w.terminate(); URL.revokeObjectURL(url); } }; jobs.forEach((job, k) => w.postMessage({ k, job }));
};

export class Noise {
  // `where`: how one hears it (explore.js): outside, in a seat, on the field, under the stands
  constructor(where) { this.where = where; }
  on(yes) {
    this.live = yes;
    if (yes && !this.c) { try { this.c = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); this.build(); } catch (e) { this.c = null; } }
    if (!this.c) return;
    if (yes) this.wake(); else { this.out?.gain.setTargetAtTime(0, this.c.currentTime, 0.4); setTimeout(() => { if (!this.live) this.c.suspend(); }, 1800); }
  }
  wake() { if (this.live && !document.hidden) this.c.resume().catch(() => {}); }
  build() {
    const c = this.c;
    // (a browser keeps a page silent until it is first touched)
    for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => { if (c.state !== 'running') this.wake(); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else this.wake(); });
    const node = (type, hz, q) => { const f = c.createBiquadFilter(); f.type = type; f.frequency.value = hz; if (q) f.Q.value = q; return f; }, gain = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    const out = this.out = gain(0), press = c.createDynamicsCompressor(); press.threshold.value = -20; press.ratio.value = 3; press.attack.value = 0.05; press.release.value = 0.6; out.connect(press).connect(c.destination);
    const far = this.muffle = node('lowpass', 700, 0.4), far2 = this.muffle2 = node('lowpass', 1100, 0.3), low = node('highpass', 70, 0.5); far.connect(far2).connect(low); low.connect(gain(0.75)).connect(out);
    // the bowl: the far stands' answer, a second and a half of it, dull
    const room = c.createConvolver(), n = Math.floor(c.sampleRate * 1.7), ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let p = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; p += (Math.random() * 2 - 1 - p) * 0.12; d[i] = t < 0.06 ? 0 : p * Math.exp(-t * 3.1) * (1 + 0.8 * Math.exp(-(((t - 0.31) / 0.05) ** 2))); } }
    room.buffer = ir; low.connect(room).connect(gain(0.9)).connect(out);
    const play = (secs, chans, rate, g) => { const b = c.createBuffer(2, RATE * secs, RATE); chans.forEach((d, ch) => b.copyToChannel(d, ch)); const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(g); s.start(0, Math.random() * secs); return b; };
    this.g = { rumble: gain(0), talk: gain(0), roar: gain(0) }; for (const k in this.g) this.g[k].connect(far);
    { const secs = 7, ch = [0, 1].map(() => { const d = new Float32Array(RATE * secs), m = RATE; let p = 0; const w = new Float32Array(d.length + m); for (let i = 0; i < w.length; i++) w[i] = p += (Math.random() * 2 - 1 - p * 0.035) * 0.1; for (let i = 0; i < d.length; i++) { const k = Math.min(1, i / m); d[i] = w[i] * Math.sqrt(k) + (i < m ? w[d.length + i] * Math.sqrt(1 - k) : 0); } level(d, 0.1); return d; }); play(secs, ch, 1, this.g.rumble); }
    // (each stretch is played twice over, at two speeds, and never falls in step)
    const parts = [[11, this.g.talk, [0.94, 1.03]], [7, this.g.roar, [0.97, 1.08]]];
    apart([[11, 48, false, 0.1], [7, 36, true, 0.1]], (k, [L, R]) => { const [secs, g, v] = parts[k]; play(secs, [L, R], v[0], g); play(secs, [R, L], v[1], g); });
  }
  // how glad they are (0 to 1), whether a play is on, and how full the house is
  set(joy, playing, full = 0.9) {
    if (!this.g || !this.live) return;
    const n = this.c.currentTime, w = this.where?.() ?? 'outside', [k, open] = { outside: [0.42, 0.75], stands: [1, 1.25], field: [0.85, 1], round: [0.6, 0.55] }[w] ?? [0.6, 1], many = 0.35 + 0.65 * Math.min(1, full);
    // (a slow swell of its own: a crowd is never quite level)
    const swell = 1 + 0.12 * Math.sin(n * 0.37) + 0.08 * Math.sin(n * 0.91 + 2), to = (p, v, t) => p.setTargetAtTime(v, n, t);
    // (it breaks out quickly and dies away slowly)
    const t = joy > (this.was ?? 0) ? 0.22 : 0.9; this.was = joy;
    to(this.out.gain, k * many * 1.1, 0.6); to(this.g.rumble.gain, 0.34 + 0.25 * joy, 0.5); to(this.g.talk.gain, (0.62 + 0.14 * playing) * swell, 0.5); to(this.g.roar.gain, 0.05 + 0.1 * playing + 1.9 * joy, t);
    to(this.muffle.frequency, (520 + 160 * playing + 650 * joy) * open, 0.4); to(this.muffle2.frequency, (900 + 900 * joy) * open, 0.4);
  }
}

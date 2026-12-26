// All the sound is made here with the browser's own synth, so there are no audio files to download.
// Nothing plays until you press Start, because browsers only allow sound after a click.

const saved = (() => { try { return JSON.parse(localStorage.getItem('lorong-8-bit')) || {}; } catch { return {}; } })();
let ownLook = null;     // your own look, while you walk around in one the game picked for you
function remember(changes) { Object.assign(saved, changes); try { localStorage.setItem('lorong-8-bit', JSON.stringify(ownLook ? { ...saved, look: ownLook } : saved)); } catch { /* private window: it just won't be remembered */ } }

const audio = { music: saved.music !== false, sound: saved.sound !== false, ctx: null };

function wakeAudio(ctx) {
  if (audio.ctx) { if (audio.ctx.state === 'suspended' && !document.hidden) audio.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && !AC) return;
  const c = audio.ctx = ctx || new AC(), out = c.createDynamicsCompressor(); out.connect(c.destination);
  const bus = v => { const n = c.createGain(); n.gain.value = v; n.connect(out); return n; };
  audio.songs = bus(audio.music ? 1 : 0); audio.fx = bus(audio.sound ? 1 : 0);
  // two seconds of hiss, used for rain, waves, paper and footsteps
  const hiss = audio.hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const loop = (type, freq) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = hiss; s.loop = true; f.type = type; f.frequency.value = freq; v.gain.value = 0; s.connect(f).connect(v).connect(audio.fx); s.start(); return { f, v }; };
  audio.rain = loop('lowpass', 2600); audio.sea = loop('lowpass', 420);
  audio.next = c.currentTime + .3; audio.beat = 0;
}
function setAudio(which, on) {
  audio[which] = on; remember({ [which]: on }); wakeAudio();
  if (audio.ctx) audio[which === 'music' ? 'songs' : 'fx'].gain.setTargetAtTime(on ? 1 : 0, audio.ctx.currentTime, .06);
}

/* ---------- Sound effects ---------- */

function tone(freq, at, len, { type = 'triangle', vol = .1, to, bus = audio.fx, soft = .004 } = {}) {
  const c = audio.ctx, o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
  v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + soft); v.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(v).connect(bus); o.start(at); o.stop(at + len + .02);
}
function puff(at, len, freq, vol, type = 'bandpass', to) {
  const c = audio.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = audio.hiss; f.type = type; f.frequency.setValueAtTime(freq, at); if (to) f.frequency.exponentialRampToValueAtTime(to, at + len);
  v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + .008); v.gain.exponentialRampToValueAtTime(.0008, at + len); s.connect(f).connect(v).connect(audio.fx); s.start(at, Math.random()); s.stop(at + len + .02);
}
const SOUNDS = {
  click: t => { tone(620, t, .05, { type: 'square', vol: .035 }); tone(880, t + .03, .06, { type: 'square', vol: .03 }); },
  switch: (t, on) => { tone(on ? 520 : 660, t, .06, { type: 'square', vol: .035 }); tone(on ? 780 : 440, t + .06, .09, { type: 'square', vol: .035 }); },
  step: (t, wet) => puff(t, .05, wet ? 1500 : 480 + Math.random() * 160, wet ? .05 : .1),
  talk: (t, pitch) => tone(pitch * (1 + Math.random() * .12), t, .045, { type: 'square', vol: .04 }),
  // "me-ow": a buzzy note pushed through a filter that opens and closes like a mouth
  meow: t => { const c = audio.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain(), p = .94 + Math.random() * .14; o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.4; const F = (q, list) => list.forEach(([at, x], i) => i ? q.linearRampToValueAtTime(x, t + at) : q.setValueAtTime(x, t + at)); F(o.frequency, [[0, 420 * p], [.12, 640 * p], [.34, 600 * p], [.62, 380 * p]]); F(f.frequency, [[0, 700], [.16, 1900], [.36, 1500], [.62, 600]]); F(v.gain, [[0, 0], [.05, .2], [.32, .26], [.64, 0]]); o.connect(f).connect(v).connect(audio.fx); o.start(t); o.stop(t + .68); },
  // Two short barks: the pitch jumps up and drops, with a little breath in it
  bark: t => { const c = audio.ctx; for (const at of [0, .2]) { const T = t + at, o = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 1.3; o.frequency.setValueAtTime(210, T); o.frequency.linearRampToValueAtTime(430, T + .035); o.frequency.linearRampToValueAtTime(190, T + .13); f.frequency.setValueAtTime(650, T); f.frequency.linearRampToValueAtTime(1250, T + .04); f.frequency.linearRampToValueAtTime(500, T + .13); v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(.3, T + .015); v.gain.linearRampToValueAtTime(0, T + .15); o.connect(f).connect(v).connect(audio.fx); o.start(T); o.stop(T + .16); } },
  // A purr is a low rumble that shakes about 25 times a second, louder on the way in than on the way out
  purr: t => { const c = audio.ctx, out = c.createGain(), shake = c.createGain(), lfo = c.createOscillator(), deep = c.createGain(), s = c.createBufferSource(), f = c.createBiquadFilter(), o = c.createOscillator(), ov = c.createGain(); lfo.type = 'sawtooth'; lfo.frequency.value = 25; deep.gain.value = .5; shake.gain.value = .5; lfo.connect(deep).connect(shake.gain); s.buffer = audio.hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = 330; f.Q.value = .8; o.type = 'triangle'; o.frequency.value = 74; ov.gain.value = .5; s.connect(f).connect(shake); o.connect(ov).connect(shake); shake.connect(out).connect(audio.fx); out.gain.setValueAtTime(0, t); for (let i = 0; i < 5; i++) { const a = t + i * .8, h = i % 2 ? .34 : .5; out.gain.linearRampToValueAtTime(h, a + .14); out.gain.setValueAtTime(h, a + .6); out.gain.linearRampToValueAtTime(.05, a + .78); } out.gain.linearRampToValueAtTime(0, t + 4.1); for (const x of [lfo, s, o]) { x.start(t); x.stop(t + 4.2); } },
  cheer: t => { puff(t, 1.6, 900, .16, 'bandpass', 1500); puff(t + .15, 1.4, 2200, .07); [523, 659, 784].forEach((n, i) => tone(n, t + i * .09, .3, { type: 'square', vol: .025 })); },
  door: t => { puff(t, .12, 260, .16, 'lowpass'); tone(660, t + .1, .3, { vol: .07 }); tone(988, t + .22, .45, { vol: .06 }); },
  stairs: t => { for (let i = 0; i < 4; i++) { puff(t + i * .13, .07, 320 + i * 40, .16); tone(196 + i * 30, t + i * .13, .07, { vol: .04 }); } },
  paper: (t, open) => { puff(t, .42, open ? 1500 : 3200, .09, 'bandpass', open ? 3400 : 1300); puff(t + .3, .16, 900, .07); },
  shutter: t => { puff(t, .05, 3600, .2); puff(t + .09, .08, 1400, .18); },
  pick: t => { tone(523, t, .09, { vol: .08 }); tone(784, t + .07, .16, { vol: .08 }); },
  bite: t => { for (let i = 0; i < 3; i++) puff(t + i * .09, .06, 1300 - i * 200, .13); },
  sip: t => puff(t, .34, 700, .1, 'bandpass', 2300),
  drop: t => { puff(t, .08, 240, .2, 'lowpass'); tone(392, t + .02, .1, { vol: .06 }); tone(587, t + .09, .14, { vol: .06 }); },
  beep: t => tone(1320, t, .06, { type: 'square', vol: .03 }),
  till: t => { puff(t, .1, 1800, .1); tone(1568, t + .06, .5, { type: 'sine', vol: .08 }); tone(2093, t + .14, .7, { type: 'sine', vol: .07 }); },
  order: t => { tone(1175, t, .5, { type: 'sine', vol: .09 }); tone(1568, t + .1, .6, { type: 'sine', vol: .07 }); },
  hello: t => { tone(480, t, .06, { vol: .05 }); tone(640, t + .06, .08, { vol: .05 }); },
  done: t => [523, 659, 784, 1047].forEach((n, i) => tone(n, t + i * .1, .3, { type: 'square', vol: .035 })),
  // the arcade: short square beeps, like the old machines
  token: t => { tone(988, t, .07, { type: 'square', vol: .04 }); tone(1319, t + .07, .3, { type: 'square', vol: .04 }); },
  shoot: t => tone(1100, t, .07, { type: 'square', vol: .014, to: 420 }), spit: t => tone(260, t, .14, { type: 'square', vol: .02, to: 140 }),
  boom: t => { puff(t, .22, 900, .13, 'lowpass', 120); tone(180, t, .16, { type: 'square', vol: .03, to: 60 }); }, hit: t => tone(320, t, .05, { type: 'square', vol: .025 }),
  wave: t => [440, 554, 659].forEach((n, i) => tone(n, t + i * .08, .1, { type: 'square', vol: .03 })), beam: t => { for (let i = 0; i < 5; i++) tone(300 + i * 60, t + i * .06, .06, { type: 'sine', vol: .05 }); },
  lost: t => [494, 415, 330].forEach((n, i) => tone(n, t + i * .11, .16, { type: 'square', vol: .035 })), coin: t => { tone(784, t, .05, { type: 'square', vol: .03 }); tone(1175, t + .05, .14, { type: 'square', vol: .03 }); },
  tick: t => tone(420, t, .03, { type: 'square', vol: .018 }), turn: t => tone(620, t, .05, { type: 'square', vol: .022, to: 820 }), land: t => { puff(t, .06, 300, .14, 'lowpass'); tone(160, t, .06, { type: 'square', vol: .02 }); },
  clear: t => [659, 784, 988].forEach((n, i) => tone(n, t + i * .06, .12, { type: 'square', vol: .03 })), chain: t => [659, 784, 988, 1319, 1568].forEach((n, i) => tone(n, t + i * .055, .14, { type: 'square', vol: .032 })),
  motor: t => tone(110, t, .08, { type: 'sawtooth', vol: .02 }), win: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((n, i) => tone(n, t + i * .09, .18, { type: 'square', vol: .035 })),
  tock: t => { puff(t, .03, 2400, .12); tone(720, t, .05, { type: 'square', vol: .03, to: 480 }); }, plop: t => { puff(t + .02, .16, 700, .12, 'lowpass', 200); tone(520, t, .14, { type: 'sine', vol: .07, to: 140 }); }, pour: t => puff(t, .13, 1500, .03, 'bandpass', 2100),
  meow: t => { tone(620, t, .12, { type: 'triangle', vol: .07, to: 880 }); tone(880, t + .11, .2, { type: 'triangle', vol: .07, to: 520 }); },
  sleep: t => [784, 659, 523, 392].forEach((n, i) => tone(n, t + i * .22, .5, { type: 'sine', vol: .08 })),
};
function play(name, x) { if (audio.ctx && audio.sound && audio.ctx.state === 'running') SOUNDS[name](audio.ctx.currentTime + .005, x); }

/* ---------- Music ---------- */

// Sixteen bars, eight notes to a bar. A dot holds the silence.
const TUNE = `E5 . G5 . E5 D5 C5 . | A4 . C5 . E5 . D5 . | F5 . E5 C5 . A4 C5 . | D5 . . B4 G4 . . .
| E5 . G5 . A5 G5 E5 . | G5 . E5 . B4 . D5 . | C5 . A4 C5 F5 . E5 D5 | D5 . . . . . G4 .
| A5 . F5 . C5 . F5 . | G5 . D5 . B4 . D5 . | E5 . B4 . G4 . B4 . | C5 . E5 . A4 . . .
| D5 . F5 . A5 . F5 . | G5 . F5 . D5 . B4 . | C5 . E5 . G5 . E5 . | C5 . . . . . . .`.replace(/\|/g, ' ').trim().split(/\s+/);
const CHORDS = 'C Am F G C Em F G F G Em Am Dm G C C'.split(' ');
const VOICES = { C: [48, 64, 67, 71], Am: [45, 60, 64, 67], F: [41, 60, 64, 69], G: [43, 59, 62, 69], Em: [40, 59, 62, 67], Dm: [38, 60, 65, 69] };
const hz = m => 440 * 2 ** ((m - 69) / 12), named = n => hz({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + 12 * (+n[1] + 1));
// Writes the next few notes ahead of time. After dark it slows down and softens.
function playMusic(night, until, dusk) {
  const c = audio.ctx, bus = audio.songs, quick = audio.quick, len = quick ? .19 : night ? .39 : dusk ? .355 : .32;
  while (audio.next < until) {
    const i = audio.beat % 128, round = audio.beat / 128 | 0, bar = i >> 3, q = i % 8, t = audio.next + (q % 2 ? len * .12 : 0), [bass, ...notes] = VOICES[CHORDS[bar]];
    if (q === 0 || q === 5) tone(hz(bass), t, len * 2.6, { vol: .13, bus, soft: .01 });
    if (q % 2) tone(hz(notes[(q >> 1) % 3]), t, len * 1.7, { type: 'sine', vol: .045, bus, soft: .008 });
    // the tune rests every third time round, so it never nags
    if (round % 3 !== 2 && TUNE[i] !== '.') { const f = named(TUNE[i]); if (quick) tone(f, t, len * 1.2, { type: 'square', vol: .018, bus }); else tone(night ? f / 2 : f, t, len * 2.2, { vol: night ? .06 : .07, bus, soft: .006 }); if (!night) tone(f * 2, t, len * .7, { type: 'sine', vol: .012, bus }); }
    if (!night && q % 4 === 2 && audio.music) { const s = c.createBufferSource(), h = c.createBiquadFilter(), v = c.createGain(); s.buffer = audio.hiss; h.type = 'highpass'; h.frequency.value = 6500; v.gain.setValueAtTime(.022, t); v.gain.exponentialRampToValueAtTime(.0005, t + .06); s.connect(h).connect(v).connect(bus); s.start(t, .2); s.stop(t + .08); }
    audio.next += len; audio.beat++;
  }
}
// Called every frame: keeps the tune going, and turns the rain and the sea up and down
function mixSound({ rain, inside, sea, night, dusk }) {
  const c = audio.ctx; if (!c || c.state !== 'running') return;
  if (audio.music) { if (audio.next < c.currentTime) audio.next = c.currentTime + .1; playMusic(night, c.currentTime + .4, dusk); }
  const ease = (p, v) => p.setTargetAtTime(v, c.currentTime, .35);
  ease(audio.rain.v.gain, rain ? inside ? .05 : .05 : 0); ease(audio.rain.f.frequency, inside ? 600 : 2600);
  ease(audio.sea.v.gain, inside ? 0 : sea * (.1 + .07 * Math.sin(c.currentTime * .9)));
}
document.addEventListener('visibilitychange', () => { const c = audio.ctx; if (c) document.hidden ? c.suspend() : c.resume(); });

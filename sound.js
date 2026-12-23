// All the sound is made here with the browser's own synth, so there are no audio files to download.
// Nothing plays until you press Start, because browsers only allow sound after a click.

const saved = (() => { try { return JSON.parse(localStorage.getItem('lorong-8-bit')) || {}; } catch { return {}; } })();
function remember(changes) { Object.assign(saved, changes); try { localStorage.setItem('lorong-8-bit', JSON.stringify(saved)); } catch { /* private window: it just won't be remembered */ } }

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
  meow: t => { tone(560, t, .13, { to: 860, vol: .1 }); tone(860, t + .12, .26, { to: 470, vol: .1 }); },
  door: t => { puff(t, .12, 260, .16, 'lowpass'); tone(660, t + .1, .3, { vol: .07 }); tone(988, t + .22, .45, { vol: .06 }); },
  stairs: t => { for (let i = 0; i < 4; i++) { puff(t + i * .13, .07, 320 + i * 40, .16); tone(196 + i * 30, t + i * .13, .07, { vol: .04 }); } },
  paper: (t, open) => { puff(t, .42, open ? 1500 : 3200, .09, 'bandpass', open ? 3400 : 1300); puff(t + .3, .16, 900, .07); },
  pick: t => { tone(523, t, .09, { vol: .08 }); tone(784, t + .07, .16, { vol: .08 }); },
  bite: t => { for (let i = 0; i < 3; i++) puff(t + i * .09, .06, 1300 - i * 200, .13); },
  sip: t => puff(t, .34, 700, .1, 'bandpass', 2300),
  drop: t => { puff(t, .08, 240, .2, 'lowpass'); tone(392, t + .02, .1, { vol: .06 }); tone(587, t + .09, .14, { vol: .06 }); },
  beep: t => tone(1320, t, .06, { type: 'square', vol: .03 }),
  till: t => { puff(t, .1, 1800, .1); tone(1568, t + .06, .5, { type: 'sine', vol: .08 }); tone(2093, t + .14, .7, { type: 'sine', vol: .07 }); },
  order: t => { tone(1175, t, .5, { type: 'sine', vol: .09 }); tone(1568, t + .1, .6, { type: 'sine', vol: .07 }); },
  hello: t => { tone(480, t, .06, { vol: .05 }); tone(640, t + .06, .08, { vol: .05 }); },
  done: t => [523, 659, 784, 1047].forEach((n, i) => tone(n, t + i * .1, .3, { type: 'square', vol: .035 })),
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
function playMusic(night, until) {
  const c = audio.ctx, bus = audio.songs, len = night ? .39 : .32;
  while (audio.next < until) {
    const i = audio.beat % 128, round = audio.beat / 128 | 0, bar = i >> 3, q = i % 8, t = audio.next + (q % 2 ? len * .12 : 0), [bass, ...notes] = VOICES[CHORDS[bar]];
    if (q === 0 || q === 5) tone(hz(bass), t, len * 2.6, { vol: .13, bus, soft: .01 });
    if (q % 2) tone(hz(notes[(q >> 1) % 3]), t, len * 1.7, { type: 'sine', vol: .045, bus, soft: .008 });
    // the tune rests every third time round, so it never nags
    if (round % 3 !== 2 && TUNE[i] !== '.') { const f = named(TUNE[i]); tone(night ? f / 2 : f, t, len * 2.2, { vol: night ? .06 : .07, bus, soft: .006 }); if (!night) tone(f * 2, t, len * .7, { type: 'sine', vol: .012, bus }); }
    if (!night && q % 4 === 2 && audio.music) { const s = c.createBufferSource(), h = c.createBiquadFilter(), v = c.createGain(); s.buffer = audio.hiss; h.type = 'highpass'; h.frequency.value = 6500; v.gain.setValueAtTime(.022, t); v.gain.exponentialRampToValueAtTime(.0005, t + .06); s.connect(h).connect(v).connect(bus); s.start(t, .2); s.stop(t + .08); }
    audio.next += len; audio.beat++;
  }
}
// Called every frame: keeps the tune going, and turns the rain and the sea up and down
function mixSound({ rain, inside, sea, night }) {
  const c = audio.ctx; if (!c || c.state !== 'running') return;
  if (audio.music) { if (audio.next < c.currentTime) audio.next = c.currentTime + .1; playMusic(night, c.currentTime + .4); }
  const ease = (p, v) => p.setTargetAtTime(v, c.currentTime, .35);
  ease(audio.rain.v.gain, rain ? inside ? .05 : .05 : 0); ease(audio.rain.f.frequency, inside ? 600 : 2600);
  ease(audio.sea.v.gain, inside ? 0 : sea * (.1 + .07 * Math.sin(c.currentTime * .9)));
}
document.addEventListener('visibilitychange', () => { const c = audio.ctx; if (c) document.hidden ? c.suspend() : c.resume(); });

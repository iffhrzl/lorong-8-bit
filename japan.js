// The trip to Japan: the map and its four landmarks, painted again for each season, the flight, and the passport.
// Nothing here is drawn until you actually fly, so the lorong loads no slower.

const SEASONS = {
  spring: { name: 'Spring', note: 'cherry blossoms', grass: '#93cc6a', blade: '#7ab856', trees: ['#f5a6c4', '#f7bcd2'], path: '#ead8ae', sky: ['#8fcbf2', '#e8f7ff'], water: '#5fb4d8', bits: ['#ffc4d8', '#f48aac'] },
  summer: { name: 'Summer', note: 'festival nights and fireworks', grass: '#56a24c', blade: '#46903f', trees: ['#3f8c42', '#55a44c'], path: '#d8c08e', sky: ['#34488c', '#f4a878'], water: '#3f8cc0', bits: ['#fff6a0', '#ffd860'] },
  autumn: { name: 'Autumn', note: 'red and orange leaves', grass: '#bcae5c', blade: '#a49448', trees: ['#e06a30', '#c8383c', '#eca636'], path: '#e0c696', sky: ['#9cc4e4', '#ffe6c4'], water: '#5c9cc0', bits: ['#e8762c', '#c8383c'] },
  winter: { name: 'Winter', note: 'snow and warm coats', grass: '#e8eef8', blade: '#cbd8ea', trees: ['#c4d4e4', '#dbe6f2'], path: '#c6cede', sky: ['#a8bcd6', '#eef2f8'], water: '#7aa8c8', bits: ['#ffffff', '#e4eefa'] },
};
const LANDMARKS = [['fuji', 'Mount Fuji'], ['torii', 'Torii path'], ['temple', 'Temple gate'], ['city', 'City crossing']];
const SOUVENIRS = [['Daruma', 'A round red doll. Colour in one eye when you make a wish.'], ['Maneki neko', 'A lucky cat with one paw up. Oyen is a little jealous.'], ['Furin', 'A glass wind chime that rings in the breeze.']];
let tripSeason = 'spring';

const JW = 720, JH = 520, LAKE = [28, 128, 340, 66];
// Mount Fuji with its snowy top. Winter snow comes further down.
function fuji(g, cx, base, half, high, season) {
  for (let y = 0; y < high; y++) {
    const t = y / high, w = Math.round(14 + (half - 14) * t ** 1.35), snow = t < (season === 'winter' ? .62 : season === 'summer' ? .2 : .34);
    box(g, cx - w, base - high + y, w * 2, 1, snow ? '#f8fbff' : mix('#5a6aa8', '#7c8cc0', t)); box(g, cx + (w >> 2), base - high + y, w - (w >> 2), 1, snow ? '#d8e2f4' : mix('#4c5a94', '#6a7ab0', t));
  }
  const edge = season === 'winter' ? .62 : season === 'summer' ? .2 : .34;
  for (let i = -4; i <= 4; i++) { const y = base - high + Math.round(high * edge), w = 14 + (half - 14) * edge ** 1.35, x = cx + Math.round(i * w / 4.6); for (let k = 0; k < 9 - (i & 1) * 4; k++) box(g, x - (4 - (k >> 1)), y + k, Math.max(1, 8 - k), 1, '#f8fbff'); }
}
function jSky(g, w, h, S) { for (let y = 0; y < h; y++) box(g, 0, y, w, 1, mix(S.sky[0], S.sky[1], y / h)); }
// Snow settles on the top edge of whatever is already drawn on a sprite
function snowcap(c) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) if (a[(y * c.width + x) * 4 + 3] > 200) { for (let k = 1; k < 4 && y + k < c.height; k++) { const i = ((y + k) * c.width + x) * 4; if (a[i + 3]) a.set([248, 251, 255, 255], i); } break; }
  // and the grass tufts under the trees turn white
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] && a[i + 1] > a[i] + 10 && a[i + 1] > a[i + 2] + 10) a.set([222, 232, 244], i);
  g.putImageData(d, 0, 0); return c;
}

function toriiArt() {
  const g = sheet(92, 78), b = (...a) => box(g, ...a), red = '#d8423a', d = '#a82c2c';
  for (const x of [14, 70]) { b(x, 14, 9, 60, red); b(x + 6, 14, 3, 60, d); b(x - 2, 68, 13, 8, '#3a3244'); }
  b(2, 6, 88, 8, red); b(2, 4, 88, 4, '#3a3244'); b(0, 2, 8, 4, '#3a3244'); b(84, 2, 8, 4, '#3a3244'); b(8, 22, 76, 6, red); b(8, 26, 76, 2, d); b(42, 14, 8, 8, d);
  return finish(g, .06);
}
function shrineArt() {
  const g = sheet(160, 104), b = (...a) => box(g, ...a);
  b(24, 46, 112, 50, '#f2e6cc'); for (const x of [24, 52, 104, 132]) b(x, 46, 5, 50, '#c8403a'); b(60, 56, 40, 40, '#5a3a30'); b(79, 56, 2, 40, '#c89a5a'); for (let x = 64; x < 100; x += 8) b(x, 60, 1, 34, '#8a6448');
  for (let i = 0; i < 34; i++) { const w = 92 + i * 2; b(80 - w / 2, 16 + i, w, 1, i % 5 === 4 ? '#2f4a48' : '#48706a'); } b(32, 12, 96, 6, '#2f4a48'); b(28, 6, 6, 12, '#c8a24a'); b(126, 6, 6, 12, '#c8a24a');
  b(20, 94, 120, 8, '#8a8494'); b(66, 66, 28, 4, '#f6d860'); return finish(g, .08);
}
function templeArt() {
  const g = sheet(184, 132), b = (...a) => box(g, ...a), red = '#c8383c';
  for (const x of [14, 46, 128, 160]) { b(x, 52, 11, 76, red); b(x + 8, 52, 3, 76, '#94282e'); b(x - 2, 122, 15, 8, '#4a4458'); }
  b(10, 46, 164, 16, red); b(10, 58, 164, 4, '#94282e');
  for (let i = 0; i < 30; i++) { const w = 130 + i * 1.8 | 0; b(92 - w / 2, 16 + i, w, 1, i % 4 === 3 ? '#3a3648' : '#5a5670'); } b(30, 10, 124, 7, '#3a3648'); b(24, 6, 10, 8, '#c8a24a'); b(150, 6, 10, 8, '#c8a24a');
  b(76, 58, 32, 6, '#2a2434'); oval(g, 92, 86, 25, 27, '#e0383a'); for (let y = 68; y < 108; y += 7) b(70, y, 44, 1, '#a82830'); b(76, 112, 32, 6, '#2a2434'); b(88, 76, 8, 22, '#2a2434'); b(84, 82, 16, 3, '#2a2434'); b(84, 90, 16, 3, '#2a2434');
  return finish(g, .08);
}
function stallArt(a, goods) {
  const g = sheet(72, 66), b = (...q) => box(g, ...q);
  for (const x of [6, 63]) b(x, 16, 3, 46, '#6a4a34'); b(4, 38, 64, 24, '#a5764e'); b(4, 38, 64, 3, '#d8a870');
  for (let i = 0; i < 8; i++) { b(2 + i * 8.5 | 0, 6, 9, 16, i % 2 ? '#fff4dc' : a); b(3 + i * 8.5 | 0, 22, 7, 3, i % 2 ? '#fff4dc' : a); }
  for (let i = 0; i < 5; i++) { oval(g, 14 + i * 11, 34, 4, 4, goods[i % goods.length]); b(13 + i * 11, 31, 2, 1, '#ffffff'); }
  return finish(g, .06);
}
function towerArt(w, h, col, word, neon) {
  const g = sheet(w + 4, h + 4), b = (...q) => box(g, ...q);
  b(2, 2, w, h, col); b(2, 2, w, 4, lt(col, .3)); b(w - 4, 2, 6, h, dk(col, .2));
  for (let y = 24; y < h - 24; y += 13) for (let x = 8; x < w - 8; x += 12) b(x, y, 8, 8, (x * 7 + y * 3) % 5 ? '#a8d8f0' : '#ffe890');
  b(6, 8, w - 12, 12, '#1c1438'); sign(g, word, w / 2 + 2, 11, neon); b(w / 2 - 8, h - 18, 18, 20, '#3a3048');
  return finish(g, .05);
}
function ramenArt() {
  const g = sheet(100, 76), b = (...q) => box(g, ...q);
  b(6, 22, 88, 52, '#8a5a3a'); b(6, 22, 88, 3, '#b07c50'); b(2, 8, 96, 16, '#3a3048'); sign(g, 'RAMEN', 50, 12, '#ffe45a');
  b(16, 36, 68, 36, '#2a1c28'); b(16, 62, 68, 10, '#c89a66'); for (let i = 0; i < 4; i++) { b(16 + i * 17, 34, 16, 14, '#c8383c'); b(23 + i * 17, 38, 2, 6, '#fff4dc'); }
  oval(g, 34, 61, 8, 4, '#f2f0e8'); b(30, 57, 8, 2, '#f2c14a'); oval(g, 66, 61, 8, 4, '#f2f0e8'); b(62, 57, 8, 2, '#f2c14a'); return finish(g, .06);
}
function vendingArt() {
  const g = sheet(52, 68), b = (...q) => box(g, ...q);
  for (const [x, c] of [[2, '#d8434a'], [27, '#3f78c8']]) { b(x, 4, 23, 62, c); b(x, 4, 23, 3, lt(c, .4)); b(x + 3, 10, 17, 30, '#dff4fc'); for (let y = 13; y < 38; y += 9) for (let i = 0; i < 3; i++) b(x + 5 + i * 5, y, 3, 6, ['#e0583e', '#f2bd3e', '#5fae6c', '#4a86c8'][(i + y) % 4]); b(x + 4, 44, 9, 4, '#2a2434'); b(x + 5, 53, 13, 7, '#2a2434'); }
  return finish(g, .06);
}
function busStopArt() {
  const g = sheet(56, 66), b = (...q) => box(g, ...q);
  b(8, 20, 3, 44, '#6a7488'); b(45, 20, 3, 44, '#6a7488'); b(2, 4, 52, 18, '#2f7a9a'); b(2, 4, 52, 3, '#6fc0dc'); sign(g, 'AIRPORT', 28, 10, '#ffffff'); b(14, 46, 28, 5, '#c98a4e'); b(16, 51, 3, 12, '#8a5a34'); b(37, 51, 3, 12, '#8a5a34');
  return finish(g, .06);
}

// The place itself. Walls, doors and people never change; only the paint does.
function japanPlace() {
  const r = { id: 'japan', name: 'Japan', w: JW, h: JH, exit: null, props: [], smoke: [], windows: [], steam: [], things: [], folk: [] };
  r.solid = [[0, 0, JW, 122], LAKE, [480, 120, 160, 46], [549 - 40, 236, 12, 10], [549 + 28, 236, 12, 10], [549 - 40, 292, 12, 10], [549 + 28, 292, 12, 10],
    [96, 372, 58, 16], [210, 372, 58, 16], [46, 452, 68, 20], [248, 452, 68, 20], [424, 366, 96, 24], [536, 366, 66, 24], [630, 366, 52, 24], [336, 268, 48, 10]];
  r.mw = JW >> 1; r.mh = JH >> 1; r.walls = new Uint8Array(r.mw * r.mh);
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) r.walls[j * r.mw + i] = i < 6 || i >= r.mw - 6 || j >= r.mh - 5 ? 1 : 0;
  for (const [x, y, w, h] of r.solid) for (let j = Math.max(0, y - 2 >> 1); j <= Math.min(r.mh - 1, y + h + 2 >> 1); j++) for (let i = Math.max(0, x - 6 >> 1); i <= Math.min(r.mw - 1, x + w + 6 >> 1); i++) r.walls[j * r.mw + i] = 1;
  r.things.push({ id: 'fuji', x: 200, y: 200, h: 30, label: 'Take a photo of Mount Fuji', hit: [60, 20, 340, 196], spot: { x: 200, y: 212 } },
    { id: 'shrine', x: 560, y: 166, h: 80, label: 'Draw a fortune', hit: [482, 70, 640, 170], spot: { x: 560, y: 186 } },
    { id: 'souvenir', x: 282, y: 472, h: 62, label: 'Buy a souvenir', hit: [246, 410, 318, 476], spot: { x: 282, y: 492 } },
    { id: 'ramen', x: 472, y: 390, h: 72, label: 'Order ramen', hit: [422, 318, 522, 392], spot: { x: 472, y: 408 } },
    { id: 'vending', x: 656, y: 390, h: 66, label: 'Get a drink', hit: [630, 324, 682, 392], spot: { x: 656, y: 408 } },
    { id: 'busstop', x: 360, y: 278, h: 62, label: 'Fly home', hit: [332, 214, 388, 282], spot: { x: 360, y: 298 } });
  r.folk.push({ id: 'yuki', name: 'Yuki', extra: 1, x: 316, y: 226, h: 37 }, { id: 'kenji', name: 'Kenji', extra: 1, x: 172, y: 488, h: 37 }, { id: 'sora', name: 'Sora', extra: 1, x: 562, y: 466, h: 31 });
  return r;
}
const JCHATS = {
  yuki: ['Konnichiwa! Stand by the lake. Fuji-san is shy, but today you can see the whole top.', 'Every season looks different here. You should come four times.'],
  kenji: ['The big lantern is heavier than it looks. Please do not try to hug it.', 'My stall friend sells the best lucky charms. She says so herself.'],
  sora: ['When the light turns green, everybody walks at once. It is my favourite part.', 'You came from Malaysia? Is it true you eat rice for breakfast? Lucky!'],
};

function paintJapan(place, id) {
  tripSeason = id; const S = SEASONS[id], g = sheet(JW, JH), b = (...a) => box(g, ...a);
  b(0, 0, JW, JH, S.grass); for (let i = 0; i < 1500; i++) b(hash(i, 31) * JW | 0, 120 + hash(i, 32) * 400 | 0, 2, 1 + (i & 1), S.blade);
  jSky(g, JW, 112, S); fuji(g, 200, 120, 178, 104, id);
  for (let x = 0; x < JW; x += 2) { const h = 12 + Math.round(Math.sin(x * .03) * 5 + Math.sin(x * .011 + 2) * 7); b(x, 122 - h, 2, h, mix(S.trees[0], '#2c3a5a', .45)); }
  // the lake, with Fuji upside down in it
  const [lx, ly, lw, lh] = LAKE; pill(g, lx - 3, ly - 3, lw + 6, lh + 6, 20, S.path); pill(g, lx, ly, lw, lh, 18, S.water);
  for (let y = 0; y < 34; y++) { const w = Math.round(110 - y * 2.8); b(200 - w, ly + 6 + y, w * 2, 1, y > 20 ? mix(S.water, '#ffffff', .5) : mix(S.water, '#4c5a94', .45)); }
  for (let i = 0; i < 46; i++) b(lx + 10 + hash(i, 33) * (lw - 34) | 0, ly + 6 + hash(i, 34) * (lh - 12) | 0, 12, 1, mix(S.water, '#ffffff', .55));
  // paths
  const path = (x, y, w, h) => { b(x, y, w, h, S.path); for (let i = 0; i < w * h / 90; i++) b(x + hash(i, x + y) * (w - 3) | 0, y + hash(i, x * 3 + 1) * (h - 2) | 0, 3, 1, dk(S.path, .12)); };
  path(40, 202, 660, 30); path(336, 200, 48, 300); path(526, 166, 68, 170); path(40, 392, 320, 34); path(160, 392, 44, 110); path(40, 478, 320, 24);
  // the city: tarmac, pavements and a scramble crossing
  b(400, 338, 308, 172, '#6a6678'); b(400, 338, 308, 58, '#c4c0cc'); for (let x = 400; x < 708; x += 16) b(x, 338, 1, 58, '#a8a4b4'); b(400, 394, 308, 4, '#e8e4ee');
  for (let i = 0; i < 10; i++) { b(424 + i * 24, 416, 12, 20, '#f4f2f8'); b(424 + i * 24, 482, 12, 20, '#f4f2f8'); } for (let i = 0; i < 46; i += 7) { b(430 + i * 2, 440 + i, 22, 4, '#f4f2f8'); b(640 - i * 2, 440 + i, 22, 4, '#f4f2f8'); }
  if (id === 'winter') for (let i = 0; i < 220; i++) b(400 + hash(i, 41) * 300 | 0, 400 + hash(i, 42) * 106 | 0, 4, 2, '#e8eef8');
  // flowers or fallen leaves on the grass
  if (id !== 'winter') for (let i = 0; i < 150; i++) { const x = 16 + hash(i, 51) * 370 | 0, y = 236 + hash(i, 52) * 270 | 0; b(x, y, 3, 2, id === 'summer' ? (i % 2 ? '#fff0a0' : '#ffffff') : S.bits[i & 1]); }
  place.floor = g.canvas;
  place.props = [];
  const put = (img, x, y, cap) => place.props.push({ img: cap && id === 'winter' ? snowcap(img) : img, x, y, frames: 0 });
  put(shrineArt(), 560, 166, 1); for (const y of [302, 246]) put(toriiArt(), 560 - 11, y, 1);
  put(templeArt(), 182, 390, 1); put(stallArt('#d8434a', ['#f2bd3e', '#e0583e']), 80, 474, 1); put(stallArt('#3f78c8', ['#e0383a', '#fffaf0', '#c8a24a']), 282, 474, 1);
  put(ramenArt(), 472, 390, 1); put(towerArt(62, 86, '#7a6a98', 'KARAOKE', '#ff8ac0'), 570, 390, 1); put(vendingArt(), 656, 390, 1); put(towerArt(34, 118, '#5a8a9a', 'CAFE', '#6fe0f0'), 694, 386, 1);
  put(busStopArt(), 360, 280, 1);
  [[40, 262], [96, 318], [52, 368], [282, 300], [236, 346], [300, 384], [432, 176], [684, 180], [690, 262], [444, 260], [470, 316], [650, 312], [400, 160]].forEach(([x, y], i) => put(smallTree(S.trees[i % S.trees.length], i), x, y, 1));
  return place;
}
// Petals, fireflies and fireworks, leaves or snow, drawn over everything
function japanAir(g, cx, cy, vw, vh, t) {
  const S = SEASONS[tripSeason], wrap = (v, m) => ((v % m) + m) % m;
  if (tripSeason === 'summer') {
    for (let i = 0; i < 3; i++) { const q = t * .45 + i * .37, n = Math.floor(q), p = q - n, x = 60 + hash(i, n) * 620 - cx | 0, y = 20 + hash(n, i + 7) * 60 - cy | 0, c = ['#ffd23e', '#ff6a8a', '#6fe0f0', '#a0f080'][(n + i) % 4];
      if (p < .2) box(g, x, y + Math.round((.2 - p) * 260), 2, 5, '#fff4c0'); else { g.globalAlpha = 1 - (p - .2) / .8; for (let k = 0; k < 18; k++) { const a = k * .349, r = (p - .2) * (k % 2 ? 62 : 44); box(g, Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r + p * p * 14), 2, 2, c); } g.globalAlpha = 1; } }
    for (let i = 0; i < 24; i++) if (Math.sin(t * 2 + i * 1.7) > 0) box(g, hash(i, 61) * JW - cx + Math.sin(t + i) * 9 | 0, 220 + hash(i, 62) * 280 - cy + Math.cos(t * .7 + i) * 7 | 0, 2, 2, S.bits[i & 1]);
    return;
  }
  const n = tripSeason === 'winter' ? 130 : 60, v = tripSeason === 'winter' ? 22 : 16;
  for (let i = 0; i < n; i++) { const x = wrap(hash(i, 71) * 900 + Math.sin(t * 1.3 + i) * 12 - t * (tripSeason === 'winter' ? 3 : 14) - cx, vw + 20) - 10 | 0, y = wrap(hash(i, 72) * 700 + t * (v + i % 5 * 4) - cy, vh + 20) - 10 | 0; box(g, x, y, tripSeason === 'winter' ? 2 : 3, 1 + (Math.floor(t * 3 + i) & 1), S.bits[i & 1]); }
}

// The backdrop for a Fuji photo, in the booth or by the lake
function fujiBackdrop(g) {
  const S = SEASONS[tripSeason]; jSky(g, 240, 190, S); fuji(g, 120, 134, 130, 88, tripSeason);
  box(g, 0, 126, 240, 24, S.water); for (let i = 0; i < 24; i++) box(g, hash(i, 81) * 220 | 0, 128 + hash(i, 82) * 20 | 0, 12, 1, mix(S.water, '#ffffff', .55)); box(g, 0, 150, 240, 40, S.grass); for (let i = 0; i < 70; i++) box(g, hash(i, 83) * 236 | 0, 152 + hash(i, 84) * 36 | 0, 2, 2, S.blade);
  for (const [x, s] of [[14, 0], [228, 1]]) { box(g, x - 3, 84, 7, 70, '#7a4a34'); for (const [a, b, r] of [[0, 62, 24], [s ? -16 : 16, 80, 16], [s ? 6 : -6, 90, 15]]) { oval(g, x + a, b, r, r - 4, S.trees[s % S.trees.length]); for (let i = 0; i < 26; i++) box(g, x + a + (hash(i, a + b) * 2 - 1) * r * .8 | 0, b + (hash(b, i) * 2 - 1) * (r - 6) * .8 | 0, 3, 2, S.bits[i & 1]); } }
}

// A short flight between the two. Tap or press Enter to skip it.
function flight(words, then) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void then();
  const veil = document.createElement('button'), pic = document.createElement('canvas'), name = document.createElement('p');
  veil.id = 'flight'; veil.setAttribute('aria-label', words + ' Press to skip.'); pic.width = 200; pic.height = 112; name.textContent = words; veil.append(pic, name); document.body.append(veil); veil.focus({ preventScroll: true });
  const g = pic.getContext('2d'), start = performance.now(); let done = false;
  const land = () => { if (done) return; done = true; clearInterval(timer); veil.remove(); then(); };
  const paint = () => {
    const t = (performance.now() - start) / 1000; for (let y = 0; y < 112; y++) box(g, 0, y, 200, 1, mix('#4a90d8', '#cdeafc', y / 112));
    for (let i = 0; i < 9; i++) { const x = ((hash(i, 91) * 260 - t * (30 + i * 9)) % 260 + 260) % 260 - 30 | 0, y = 8 + hash(i, 92) * 96 | 0; pill(g, x, y, 30, 8, 4, '#ffffffdd'); pill(g, x + 6, y - 4, 16, 9, 4, '#ffffffdd'); }
    const x = Math.round(-50 + t / 2.6 * 260), y = Math.round(56 + Math.sin(t * 5) * 2);
    pill(g, x, y, 52, 14, 7, '#f8fafc'); box(g, x + 4, y + 9, 44, 3, '#d8434a'); box(g, x + 2, y - 9, 9, 11, '#d8434a'); box(g, x + 20, y + 10, 14, 12, '#c4ccd8'); box(g, x + 24, y - 6, 10, 7, '#c4ccd8'); for (let i = 0; i < 6; i++) box(g, x + 16 + i * 5, y + 4, 3, 3, '#4a7ec0'); box(g, x + 46, y + 3, 4, 4, '#2a3a5a');
    if (t >= 2.6) land();
  };
  const timer = setInterval(paint, 40); paint(); veil.onclick = () => { if (performance.now() - start > 500) land(); };
}

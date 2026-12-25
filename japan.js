// The trip to Japan: the map and its four landmarks, painted again for each season, the flight, and the passport.
// Nothing here is drawn until you actually fly, so the lorong loads no slower.

// leaf: tones from the lightest petal to the deepest shade. fuji: rock, foot and snow, each from the lit side to the dark side; snow is how far down it lies.
const SEASONS = {
  spring: { name: 'Spring', note: 'cherry blossoms', grass: '#93cc6a', blade: '#7ab856', path: '#ead8ae', stone: '#b4aeb4', sky: ['#4a9ce4', '#c8f0fa'], cloud: ['#ffffff', '#eaf5ff', '#b4dcf4'], water: ['#2f7ab8', '#4a9cd0', '#7cc8e8', '#d4f4fc'], hills: ['#8cc4c0', '#5a9e8c'], shrub: ['#86c878', '#3f8a5e'], bits: ['#ffc4d8', '#f48aac'], under: '#6aa84e', bloom: '#ffe8f0',
    leaf: [['#ffeef4', '#fdc6d8', '#f49abc', '#d0689c', '#94467c'], ['#fff6f8', '#ffd8e4', '#f8b0ca', '#dc82ac', '#a4548a'], ['#ffdce8', '#f8a4c2', '#e8749e', '#bc4c82', '#7e3468']],
    fuji: { snow: .5, white: ['#ffffff', '#eaf2ff', '#b8cdee', '#86a2d4'], rock: ['#8c9cd0', '#6c80bc', '#5268a6', '#3e5290'], foot: ['#6a94b8', '#5480aa', '#456e9a', '#3a5e88'] } },
  summer: { name: 'Summer', note: 'festival nights and fireworks', grass: '#56a24c', blade: '#46903f', path: '#d8c08e', stone: '#a49ca4', sky: ['#2f86dc', '#b4e4f4'], cloud: ['#ffffff', '#ecf8ff', '#a8d4f0'], water: ['#1f74b4', '#38a0cc', '#70cce0', '#dcf8fa'], hills: ['#7cbcb4', '#4a9484'], shrub: ['#6cb85c', '#2f7a4e'], bits: ['#fff6a0', '#ffd860'], under: '#3f8a3c', bloom: '',
    leaf: [['#a8dc70', '#6cbc58', '#459a50', '#2c7450', '#1e5048'], ['#c0e47c', '#86c85c', '#58a452', '#387e50', '#245a4a']],
    fuji: { snow: .06, white: ['#f4f8ff', '#d8e4f6', '#a8bce0', '#7c94c8'], rock: ['#9c94c0', '#7c78ac', '#605e96', '#484a80'], foot: ['#5c9484', '#4a807c', '#3e6c74', '#345a6c'] } },
  autumn: { name: 'Autumn', note: 'red and orange leaves', grass: '#bcae5c', blade: '#a49448', path: '#e0c696', stone: '#b0a498', sky: ['#6ca8dc', '#ffeccc'], cloud: ['#ffffff', '#fff0dc', '#e0ccc8'], water: ['#2f6a9c', '#4a8cb8', '#80b8d0', '#fff0cc'], hills: ['#c8a48c', '#a07c68'], shrub: ['#dc9c4c', '#94603a'], bits: ['#e8762c', '#c8383c'], under: '#a08a3c', bloom: '',
    leaf: [['#ffc060', '#f48a3c', '#dc5c30', '#a83c34', '#6c2838'], ['#ff9c70', '#e8543c', '#c83438', '#90283c', '#5c2038'], ['#ffec8c', '#f8c048', '#e09430', '#ac642c', '#6e4030']],
    fuji: { snow: .3, white: ['#ffffff', '#f4eef4', '#c4c4e0', '#949cc8'], rock: ['#a8a0c4', '#8480b0', '#686898', '#505480'], foot: ['#a88c94', '#8a7888', '#706680', '#585474'] } },
  winter: { name: 'Winter', note: 'snow and warm coats', grass: '#e8eef8', blade: '#cbd8ea', path: '#c6cede', stone: '#a4acbc', sky: ['#7c9cc8', '#eef4fa'], cloud: ['#ffffff', '#eef4fa', '#c4d4e6'], water: ['#4c80ac', '#6ca0c4', '#a0cce0', '#f4fcff'], hills: ['#bccce2', '#98aeca'], shrub: ['#f4f8fd', '#7f98b6'], bits: ['#ffffff', '#e4eefa'], under: '#d4dfee', bloom: '', bare: 1,
    leaf: [['#ffffff', '#eef4fc', '#ccdcee', '#a0b8d4', '#7890b4']],
    fuji: { snow: .95, white: ['#ffffff', '#ecf2fc', '#bccde6', '#8ca4cc'], rock: ['#90a0c8', '#7486b4', '#5c6e9e', '#4a5a88'], foot: ['#a8bcd8', '#8ca4c8', '#748eb4', '#607aa0'] } },
};
const LANDMARKS = [['fuji', 'Mount Fuji', 'Take a photo from the lake'], ['torii', 'Torii path', 'Walk through the red gate'], ['temple', 'Temple gate', 'Look up at the big lantern'], ['city', 'City crossing', 'Cross the road with everybody']];   // [id, name, how to get its stamp]
const SOUVENIRS = [['Daruma', 'A round red doll. Colour in one eye when you make a wish.'], ['Maneki neko', 'A lucky cat with one paw up. Oyen is a little jealous.'], ['Furin', 'A glass wind chime that rings in the breeze.']];
let tripSeason = 'spring', skyHour = '';   // skyHour is 'dusk' or 'night', or nothing by day

const JW = 720, JY = 96, JH = 520 + JY, LAKE = [12, 86, 436, 112], PIER = [268, 168, 28, 36];   // everything on the ground sits JY lower, to leave room for the mountain
// Soft random shapes, the same every time
function haze(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), a = hash(i + s * 57, j), b = hash(i + 1 + s * 57, j), c = hash(i + s * 57, j + 1), d = hash(i + 1 + s * 57, j + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }

// Passport stamps: one colour of ink each, with the paper showing through. cut() takes ink away again.
const STAMP_INK = { fuji: '#d0342c', torii: '#2c5aa8', temple: '#e07818', city: '#2f8a4e' };
const stampPics = {};
const stampArt = id => stampPics[id] ||= (() => {
  const g = sheet(72, 72), ink = STAMP_INK[id], b = (x, y, w, h) => box(g, x, y, w, h, ink), cut = (x, y, w, h) => g.clearRect(x, y, w, h), disc = (cx, cy, r, f) => { for (let y = Math.ceil(-r); y <= r; y++) { const l = Math.round(Math.sqrt(r * r - y * y)); f(cx - l, cy + y, l * 2, 1); } };
  const card = (x, y, w, h, r, f) => { for (let j = 0; j < h; j++) { const k = Math.min(j, h - 1 - j), i = k < r ? Math.round(r - Math.sqrt(r * r - (r - k - .5) ** 2)) : 0; f(x + i, y + j, w - i * 2, 1); } };
  // the name in its own ink on a cut-out strip
  const word = (t, y) => { cut(36 - t.length * 3 - 3, y - 2, t.length * 6 + 5, 11); sign(g, t, 36, y, ink); };
  ({
    // round: the mountain, the rising sun and the lake
    fuji() {
      disc(36, 36, 35, b); disc(36, 36, 33, cut); disc(36, 36, 31, b); disc(36, 36, 30, cut);
      disc(50, 20, 7, b);
      for (let y = 0; y < 30; y++) { const w = Math.round(3 + y * .55 + y * y * .012); b(35 - w, 17 + y, w * 2, 1); } for (let y = 0; y < 13; y++) { const w = Math.round(1.6 + y * .52); for (let x = -w; x < w; x++) if (y < 7 + Math.abs(((x + 40) % 6) - 3) * 2) cut(35 + x, 18 + y, 1, 1); }
      for (const [x, y] of [[24, 37], [30, 34], [38, 36], [44, 39], [34, 41], [20, 42], [49, 43]]) cut(x, y, 1, 4);
      for (const [x, y, w] of [[8, 25, 12], [11, 28, 13], [54, 32, 10], [50, 35, 11]]) b(x, y, w, 1);
      for (let r = 0; r < 2; r++) for (let x = 8; x < 64; x++) { const y = 49 + r * 4 + Math.round(Math.sin(x * .7 + r * 2) * 1); if ((x - 36) ** 2 + (y - 36) ** 2 < 860) b(x, y, 1, 2); } word('FUJI', 58);
    },
    // a rounded square: the gate, the path and falling petals
    torii() {
      card(1, 1, 70, 70, 9, b); card(3, 3, 66, 66, 8, cut); card(5, 5, 62, 62, 6, b); card(6, 6, 60, 60, 6, cut);
      for (let i = -26; i <= 26; i++) { const u = Math.abs(i) / 26, y = 15 - Math.round(u ** 2.4 * 5); b(36 + i, y, 1, 4); if (u < .93) b(36 + i, y + 5, 1, 3); }
      b(14, 28, 44, 4); for (const s of [-1, 1]) for (let y = 22; y < 54; y++) b(Math.round(36 + s * (15 + (y - 22) * .07)) - 3, y, 6, 1); for (const x of [16, 50]) b(x - 1, 50, 9, 4); b(33, 22, 6, 7); cut(35, 23, 2, 4);
      for (let y = 0; y < 14; y++) { const w = 4 + y * .55 | 0; if (y % 4 !== 3) b(36 - w, 40 + y, w * 2, 1); if (y % 4 !== 3) cut(36 + (y >> 2 & 1 ? 2 : -3), 40 + y, 1, 1); }
      for (const [x, y] of [[10, 34], [60, 22], [62, 38], [9, 46], [25, 36], [45, 35]]) { b(x, y, 2, 1); b(x + 1, y + 1, 2, 1); } word('TORII', 57);
    },
    // a square with cut corners: the temple gate and its lantern
    temple() {
      const oct = (o, f) => { const c = 12 - o * .6; for (let y = o; y < 72 - o; y++) { const k = Math.min(y - o, 71 - o - y), i = Math.max(0, Math.round(c - k)); f(o + i, y, 72 - o * 2 - i * 2, 1); } };
      oct(1, b); oct(3, cut); oct(5, b); oct(6, cut);
      const roof = (y, top, wide, h) => { for (let j = 0; j < h; j++) { const t = j / (h - 1), w = Math.round(top + (wide - top) * t ** 1.5); b(36 - w, y + j, w * 2, 1); } b(36 - wide - 2, y + h - 2, 3, 1); b(36 + wide - 1, y + h - 2, 3, 1); for (let x = -wide + 3; x < wide - 2; x += 4) cut(36 + x, y + 3, 1, h - 5); };
      b(35, 7, 2, 4); roof(10, 9, 19, 8); b(20, 19, 32, 5); for (let x = 23; x < 50; x += 5) cut(x, 20, 3, 3); roof(25, 17, 27, 9);
      for (const x of [13, 25, 43, 55]) b(x, 35, 4, 19); b(12, 35, 48, 2); for (const x of [18, 48]) for (let i = 0; i < 6; i += 2) b(x + i, 40, 1, 14); disc(36, 44, 6, b); for (const y of [40, 43, 46]) cut(31, y, 10, 1); b(33, 37, 6, 1); b(33, 50, 6, 2); b(10, 54, 52, 2); word('TEMPLE', 58);
    },
    // a soft tall badge: towers at night over the crossing
    city() {
      card(4, 1, 64, 70, 22, b); card(6, 3, 60, 66, 20, cut); card(8, 5, 56, 62, 18, b); disc(51, 16, 4, cut); disc(49, 15, 3, b);
      for (const [x, y] of [[20, 14], [14, 24], [57, 26], [44, 10]]) cut(x, y, 1, 1);
      for (const [x, y, w, h] of [[12, 30, 9, 26], [22, 22, 10, 34], [42, 26, 8, 30], [51, 34, 9, 22]]) { cut(x, y, w, h); for (let r = y + 2; r < y + h - 2; r += 4) for (let c = x + 1; c < x + w - 1; c += 3) b(c, r, 2, 2); }
      // the tall tower
      cut(36, 8, 1, 12); cut(35, 14, 3, 6); cut(33, 20, 7, 3); for (let y = 0; y < 33; y++) { const w = 2 + (y * .09 | 0); cut(36 - w, 23 + y, 1, 1); cut(36 + w, 23 + y, 1, 1); if (y % 5 === 0) cut(36 - w, 23 + y, w * 2, 1); }
      word('CITY', 58);
    },
  })[id]();
  // tiny gaps, like a stamp that was a little dry
  for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) if (haze(x * .14, y * .14, 40) > .72 && hash(x + 7, y + STAMP_INK[id].charCodeAt(2)) > .74) cut(x, y, 1, 1);
  return g.canvas;
})();

// Mount Fuji: ridges run down from the crater, lit from one side, with snow lying longest in the gullies.
function fuji(g, cx, base, half, high, S) {
  const F = S.fuji, tip = Math.max(3, half * .03);
  for (let y = 0; y < high; y++) {
    const t = y / high, w = tip * Math.min(1, .35 + y * .22) + (half - tip) * (t * .8 + t ** 2.2 * .2), rough = (haze(y * .3, 5, 8) - .5) * 3, left = w + rough, right = w + (haze(y * .3, 9, 8) - .5) * 3 + half * .035 * Math.min(1, Math.max(0, t - .07) * 14);
    for (let x = Math.floor(-left); x <= right; x++) {
      const u = x / (x < 0 ? left : right);
      // each ridge wanders a little on its way down, and splits in two near the bottom
      const k = u * (5 + t * 6) + (haze(u * 5 + 20, t * 7, 1) - .5) * 2.4, r = haze(k + 40, t * 2.2, 2), slope = haze(k + 40.22, t * 2.2, 2) - r, grain = haze(x * .35 + y * .1 * Math.sign(x) + 90, y * .16, 3);
      // the snow ends in long teeth
      const tooth = Math.abs((u * 4.2 + haze(u * 6 + 30, 2, 4) * 1.3 + 50) % 1 - .5) * 2, lit = slope * 2.6 + u * .5 + (grain - .5) * .55 + .08, snow = t < F.snow * (.62 + tooth * .5 + r * .4 + (grain - .5) * .16);
      const tones = snow ? F.white : t > .72 + grain * .22 ? F.foot : F.rock, q = lit > .26 ? 0 : lit > 0 ? 1 : lit > -.3 ? 2 : 3;
      box(g, Math.round(cx + x), base - high + y, 1, 1, tones[q]);
    }
  }
}
// Low, rolling hills in one flat colour. Each bump is [x, height, width].
function hills(g, w, base, bumps, col, seed) {
  for (let x = 0; x < w; x += 2) { let h = 5; for (const [bx, bh, bw] of bumps) { const d = Math.abs(x - bx) / bw; if (d < 1) h = Math.max(h, bh * (.5 + .5 * Math.cos(d * Math.PI))); } h = Math.round((h + (haze(x * .07, 1, seed) - .5) * 5) / 2) * 2; box(g, x, base - h, 2, h, col); }
}
// The bushes along the shore: one flat shape with a lighter top
function shoreBush(g, w, base, tall, [lip, body], seed) {
  for (let x = 0; x < w; x += 2) { const h = Math.round((tall * (.5 + haze(x * .035, 1, seed) * .6) + haze(x * .16, 2, seed) * 3) / 2) * 2, l = Math.max(0, Math.round(haze(x * .06, 3, seed) * 9 - 2)); box(g, x, base - h, 2, h, body); box(g, x, base - h, 2, Math.min(h, l), lip); if (haze(x * .05, 6, seed) > .62) box(g, x, base - Math.round(h * .45), 2, 2, lip); }
}
function jSky(g, w, h, S) { for (let y = 0; y < h; y++) for (let x = 0, t = y / h * 9, i = Math.floor(t), f = t - i; x < (f > .5 ? 2 : 1); x++) { const a = mix(S.sky[0], S.sky[1], Math.min(1, (i + x) / 9)); if (!x) box(g, 0, y, w, 1, a); else for (let k = (y & 1) * 2; k < w; k += 4) box(g, k, y, f > .8 ? 3 : 1, 1, a); } }
// A heap of cloud: billows piled up, bright on top, blue-grey underneath, flat at the bottom
// Clouds. x is the middle, y the flat bottom, w how wide. Each kind is a pile of soft lumps, or thin strokes for the high ones:
// puff (a tall heap), bank (long and low), flock (a field of little ones), torn (a heap with gaps), streak (flat bands), wisp (curls swept by the wind)
function cloud(g, x, y, w, seed, C, kind = 'puff') {
  const H = (i, k) => hash(i, seed * 7 + k), lumps = [], add = (a, b, r) => lumps.push([x + a * w, y - b * w, Math.max(1.6, r * w)]);
  if (kind === 'streak') { const n = 3 + (w / 34 | 0); for (let i = 0; i < n; i++) { const len = w * (.42 + H(i, 1) * .5), X = x + (H(i, 2) - .5) * (w - len), Y = y - (i + .5) / n * w * .2, t = 1.2 + w / 60 * (1 - Math.abs(i / n - .4)); for (let q = 0; q < len; q++) { const u = q / len, h = Math.max(1, Math.round(Math.sin(u * Math.PI) ** .8 * t * (1 + Math.sin(u * 9 + i) * .25))), yy = Math.round(Y - h * .5 + Math.sin(u * 5 + i * 2) * 1.4), xx = Math.round(X - len / 2 + q); box(g, xx, yy, 1, h, C[0]); if (h > 1) box(g, xx, yy + h - 1, 1, 1, C[1]); if (h > 2) box(g, xx, yy + h, 1, 1, C[2]); } } return; }
  if (kind === 'wisp') { const n = 3 + (w / 32 | 0); for (let i = 0; i < n; i++) { const k = (i + 1) / n, R = w * (.05 + k * k * .15 + H(i, 1) * .025), end = x + w * .1 + k * w * .36 + H(i, 2) * w * .03, foot = y - 2 - (n - i) * .7, from = x - w * .5 + (1 - k) * w * .12, run = Math.max(1, end - R - from), all = run + R * 2.1; for (let q = 0; q < all * 2; q++) { const d = q / 2, bend = Math.max(0, d - run) / R, u = d / all, X = d < run ? from + d : end - R + Math.sin(bend) * R, Y = d < run ? foot : foot - R + Math.cos(bend) * R, h = Math.max(1, Math.round(Math.sin(u ** 1.5 * Math.PI) * (1.6 + w / 26))); box(g, Math.round(X - (bend > .8 ? h / 2 : 0)), Math.round(Y - h / 2), bend > .8 ? h : 1, bend > .8 ? 1 : h, u > .5 && u < .8 || i & 1 ? C[0] : C[1]); if (h > 1) bend > .8 ? box(g, Math.round(X - h / 2) - 1, Math.round(Y - h / 2), 1, 1, C[2]) : box(g, Math.round(X), Math.round(Y - h / 2) + h, 1, 1, C[2]); } } return; }
  if (kind === 'flock') { const n = 9 + (w / 9 | 0); for (let i = 0; i < n; i++) { const a = H(i, 1) * 6.28, d = Math.sqrt(H(i, 2)) * .44, cx = Math.cos(a) * d, cy = .17 + Math.sin(a) * d * .36, r = .018 + H(i, 3) * .022; for (let k = -1; k < 2 + (i & 1); k++) add(cx + k * r * 1.3, cy + (k === 0 ? r * .6 : 0), r * (k === 0 ? 1.15 : .85)); } }
  else {
    const n = Math.max(7, w / 10 | 0), tall = { puff: .3, bank: .13, torn: .22 }[kind], big = { puff: 1, bank: .8, torn: .8 }[kind];
    for (let i = 0; i < n; i++) { const u = (i + .5) / n, hump = Math.sin(u * Math.PI) ** (kind === 'puff' ? 1.25 : .8) * (.74 + H(i, 1) * .32), gap = kind === 'torn' && H(i, 8) > .62; add(u - .5, .02, .035 + .04 * hump); if (gap) continue; for (let k = 1; k <= 4; k++) { const up = hump * tall * k / 4; add((u - .5) * (1 - k * .07) + (H(i, k + 20) - .5) * .08, up, (.046 + H(i, k + 30) * .03) * big * (.45 + hump * .6)); if (H(i, k + 24) > .5) add((u - .5) * (1 - k * .07) + (H(i, k + 28) - .5) * .16, up + .02, .022 + H(i, k + 34) * .014); } }
    for (let i = 0; i < 4; i++) add((i & 1 ? .5 : -.5) * (.92 + H(i, 40) * .14), .02 + H(i, 41) * .07, .014 + H(i, 42) * .012);
  }
  // from the bottom up, so every lump shows its blue rim against the one below. The light comes from the upper left.
  lumps.sort((a, b) => b[1] - a[1]); const flat = kind === 'flock' ? 1e9 : y;
  for (const [a, b, r] of lumps) for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r * 1.2); i <= r * 1.2; i++) { const d = Math.hypot(i / 1.2, j), Y = Math.round(b + j); if (d > r || Y > flat) continue; const v = Math.hypot(i / 1.2 + r * .3, j + r * .34) / r + (kind === 'flock' ? 0 : Math.max(0, 1 - (y - Y) / (w * .06)) * .3); box(g, Math.round(a + i), Y, 1, 1, v < .88 ? C[0] : v < 1.16 ? C[1] : C[2]); }
}

// Snow settles on the top edge of whatever is already drawn on a sprite
function snowcap(c) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) if (a[(y * c.width + x) * 4 + 3] > 200) { for (let k = 1; k < 4 && y + k < c.height; k++) { const i = ((y + k) * c.width + x) * 4; if (a[i + 3]) a.set([248, 251, 255, 255], i); } break; }
  // and the grass tufts under things turn white
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] && a[i + 1] > a[i] + 10 && a[i + 1] > a[i + 2] + 10) a.set([222, 232, 244], i);
  g.putImageData(d, 0, 0); return c;
}

// A spreading old cherry tree. Clouds of blossom sit in layers on dark, bending branches: pale where the light lands, plum underneath.
// The same tree is green in summer, turns red and gold in autumn, and holds snow in winter.
function sakura(W, H, seed, S, k = 0) {
  const g = sheet(W, H), T = S.leaf[k % S.leaf.length], cx = W / 2, foot = H - 7, u = W / 128, side = seed & 1 ? -1 : 1, wood = ['#5a4658', '#3a2a44', '#241a33'];
  oval(g, cx, foot - 1, 30 * u, 6 * u, S.under); for (let i = 0; i < 40 * u; i++) box(g, Math.round(cx + (hash(i, seed) * 2 - 1) * 34 * u), Math.round(foot - 1 + (hash(i, seed + 1) * 2 - 1) * 5 * u), 2, 1, T[1 + i % 3]);
  const limb = (x0, y0, x1, y1, a, b, bend) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const t = i / n, q = Math.max(1, Math.round((a + (b - a) * t) * u)), x = Math.round(cx + side * (x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * bend) * u - q / 2), y = Math.round(foot + (y0 + (y1 - y0) * t) * u); box(g, x, y, q, 2, wood[1]); box(g, x, y, Math.max(1, q >> 2), 2, wood[0]); if (q > 3) box(g, x + q - (q >> 2), y, q >> 2, 2, wood[2]); } };
  const pads = [[-2, -88, 32, 15], [26, -76, 30, 14], [-30, -72, 28, 14], [44, -56, 19, 11], [-46, -52, 17, 10], [4, -70, 32, 15], [-20, -54, 24, 11], [26, -52, 23, 10]];
  const paint = ([px, py, rx, ry], n) => {
    const X = cx + side * px * u, Y = foot + py * u, RX = rx * u, RY = ry * u;
    for (let y = Math.floor(-RY - 2); y <= RY + 2; y++) for (let x = Math.floor(-RX - 3); x <= RX + 3; x++) {
      const e = (x / RX) ** 2 + (y / RY) ** 2, wx = Math.floor((x + (y >> 1)) / 3), wy = y >> 1, rag = hash(wx + n * 31, wy + seed * 17), soft = haze(x * .13 + n * 9, y * .24, seed);
      if (e > .72 + rag * .42) continue;
      const v = y / RY * .52 + (X + x - cx) / W * .75 + (soft - .5) * .95 + (rag - .5) * .42 + e * .1, q = v < -.38 ? 0 : v < -.08 ? 1 : v < .2 ? 2 : v < .46 ? 3 : 4;
      if (S.bare && soft < .36) continue; box(g, Math.round(X + x), Math.round(Y + y), 1, 1, T[q]);
    }
  };
  pads.slice(0, 5).forEach(paint);
  // trunk and roots, then branches reaching into the blossom
  for (const [x, w] of [[-13, 3], [12, 3], [-7, 5], [7, 5]]) limb(x * .3, -9, x, -1, 6, w * .6, 0);
  limb(0, -2, -3, -30, 12, 9, 5); limb(-3, -29, 5, -56, 8, 4, -4); limb(-3, -32, -30, -52, 6, 2, -5); limb(-1, -36, 30, -54, 6, 2, 5); limb(4, -52, -8, -74, 3, 1, -3); limb(5, -54, 22, -74, 3, 1, 3); limb(-22, -46, -44, -52, 2, 1, 0); limb(22, -50, 44, -58, 2, 1, 0);
  pads.slice(5).forEach((p, i) => paint(p, i + 5));
  for (const [a, b, c, d] of [[-14, -57, -24, -61], [12, -58, 24, -63], [-2, -78, 6, -83], [30, -73, 38, -77], [-34, -67, -26, -71]]) limb(a, b, c, d, 1.6, 1, 0);
  if (S.bloom) for (let i = 0; i < 46 * u; i++) { const p = pads[i % pads.length], x = Math.round(cx + side * (p[0] + (hash(i, seed + 3) * 2 - 1) * p[2] * .75) * u), y = Math.round(foot + (p[1] + (hash(i, seed + 4) * 2 - 1.3) * p[3] * .6) * u); box(g, x, y, 2, 2, S.bloom); box(g, x, y, 1, 1, '#ffffff'); }
  return finish(g, .03, .06, .62);
}

// In winter most of a roof is under snow, with the tiles showing through here and there
const snowy = (col, x, y) => { if (tripSeason !== 'winter') return col; const n = haze(x * .11, y * .17, 12) + (hash(x, y) - .5) * .1; return n > .7 ? col : n > .62 ? '#b8c8de' : n < .3 ? '#ffffff' : '#eaf0f9'; };
// A Japanese hip roof seen from above: the far slope, the ridge, and a long near slope whose corners curl up
function eaveRoof(g, cx, y, w, h, c, o = {}) {
  const { ridge = w * .45, at = .34, curl = h * .15, taper = w * .12, shade = 0, rim = '#d8a850', seed = 0 } = o, ry = Math.round(h * at), hx = (w - ridge) / 2, x0 = Math.round(cx - w / 2);
  const eave = i => h - Math.round((Math.abs(i + .5 - w / 2) / (w / 2)) ** 4 * curl), edge = v => taper * (1 - v / h) ** .75;
  // an upper roof throws its shadow on the one below
  if (shade) { g.globalCompositeOperation = 'source-atop'; for (let i = -3; i < w + 3; i++) { const H = eave(Math.max(0, Math.min(w - 1, i))); g.fillStyle = '#1a143466'; for (let j = 6; j < H + shade; j++) { const q = edge(Math.min(h, j / H * h)); if (i >= q - 3 && i < w - q + 3) g.fillRect(x0 + i, y + j, 1, 1); } } g.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < w; i++) {
    const H = eave(i);
    for (let j = 0; j < H; j++) {
      const v = j / H * h, inset = edge(v); if (i < inset || i >= w - inset) continue;
      const front = v >= ry, f = front ? (v - ry) / (h - ry) : (ry - v) / ry, xb = front ? hx * (1 - f ** .85) : hx - (hx - taper) * f, e = Math.min(i - xb, w - 1 - i - xb), left = i < w / 2;
      let col = e > 0 ? front ? roofPixel(c, 0, v - ry, i, seed) : roofPixel(lt(c, .16), 0, (ry - v) * 1.5, i, seed + 5) : left ? roofPixel(lt(c, .22), 0, (xb - i) * .8, v, seed + 2) : roofPixel(dk(c, .26), 0, (i - (w - xb)) * .8, v, seed + 3);
      col = snowy(col, x0 + i, y + j); if (Math.abs(e) < 1.7) col = left ? lt(c, .5) : lt(c, .24);
      if (H - j <= 4) col = H - j > 2 ? rim : dk(rim, .45); if (i < inset + 1 || i >= w - inset - 1 || !j) col = OUT; box(g, x0 + i, y + j, 1, 1, col);
    }
  }
  const rx = Math.round(cx - ridge / 2) - 2, rw = Math.round(ridge) + 4; pill(g, rx, y + ry - 3, rw, 6, 1, dk(c, .35)); box(g, rx + 1, y + ry - 3, rw - 2, 2, lt(c, .5)); box(g, rx + 1, y + ry - 1, rw - 2, 1, c); for (const q of [rx - 1, rx + rw - 3]) { box(g, q, y + ry - 5, 4, 8, rim); box(g, q, y + ry - 5, 4, 2, lt(rim, .5)); }
}
const NAVY = '#40548a', JADE = '#4c8e8a';

// The great gate from a little above: you see the top of the curved beam, leaning pillars on black feet, and a gold-framed plaque
function toriiArt(W = 128, H = 118) {
  const g = sheet(W, H), b = (...a) => box(g, ...a), R = ['#f07a5a', '#d8453c', '#ae2f36', '#7a2036'], N = ['#4a6090', '#2c3c66', '#1c2646'], cx = W / 2, half = W / 2 - 2;
  for (const s of [-1, 1]) for (let y = 32; y < H - 6; y++) {
    const x = Math.round(cx + s * (W * .285 + (y - 32) * .055)), foot = y > H - 24, w = foot ? 17 : 12; b(x - (w >> 1), y, w, 1, foot ? N[1] : R[1]);
    b(x - (w >> 1), y, 3, 1, foot ? N[0] : R[0]); b(x + (w >> 1) - 3, y, 4, 1, foot ? N[2] : R[2]); if (!foot && (y & 1)) b(x + (w >> 1) - 5, y, 1, 1, R[2]); if (!foot && hash(y >> 2, s) > .7) b(x - 1, y, 1, 3, R[2]); if (y === H - 24) b(x - 9, y - 2, 18, 4, '#6a82b4');
  }
  b(cx - half * .82, 44, half * 1.64, 5, R[0]); b(cx - half * .82, 44, half * 1.64, 1, '#ffb08a'); b(cx - half * .82, 49, half * 1.64, 6, R[1]); b(cx - half * .82, 53, half * 1.64, 3, R[3]);
  b(cx - 8, 31, 16, 19, '#d8a23c'); b(cx - 8, 31, 16, 1, '#ffe08a'); b(cx - 6, 33, 12, 15, '#2a1c30'); b(cx - 2, 35, 4, 11, '#e8bc58'); b(cx - 4, 38, 8, 2, '#e8bc58');
  // the top beam bends up at both ends, with its tiled top showing
  for (let i = -half; i <= half; i++) {
    const u = Math.abs(i) / half, y = 12 - Math.round(u ** 2.4 * 9); if (u < .95) { b(cx + i, y + 14, 1, 3, R[0]); b(cx + i, y + 17, 1, 5, R[1]); b(cx + i, y + 21, 1, u < .9 ? 4 : 2, R[3]); }
    for (let k = 0; k < 11; k++) b(cx + i, y + k, 1, 1, snowy(k === 4 ? '#8aa2d0' : k < 4 ? ((i + 200) % 6 === 0 ? N[1] : '#6078ac') : (i + 200) % 6 === 0 ? N[2] : N[0], cx + i, y + k)); b(cx + i, y + 11, 1, 3, N[2]);
  }
  return finish(g, .03, .1);
}
function shrineArt() {
  const g = sheet(188, 160), b = (...a) => box(g, ...a), red = '#c83c3a', wall = '#f2e2c0';
  // the stone platform, its top and its front, with wooden steps
  b(14, 112, 160, 26, '#a4b2b8'); for (let y = 116; y < 138; y += 7) b(14, y, 160, 1, '#8a9aa2'); for (let x = 20; x < 174; x += 14) b(x, 112, 1, 26, '#94a4ac'); b(14, 137, 160, 1, '#d4e0e0');
  for (let r = 0; r < 3; r++) for (let x = 14 - (r & 1) * 6; x < 174; x += 13) { const X = Math.max(14, x), w = Math.min(174, x + 12) - X; if (w > 0) { b(X, 138 + r * 6, w, 5, ['#7c8c98', '#6c7c88', '#84969e'][(x + r * 5 & 15) % 3]); b(X, 143 + r * 6, w, 1, '#56646e'); } }
  // the hall
  b(32, 88, 124, 40, wall); b(32, 88, 124, 9, dk(wall, .34)); for (const x of [32, 55, 78, 104, 127, 150]) { b(x, 86, 6, 44, red); b(x, 86, 2, 44, '#f0705a'); b(x + 5, 86, 1, 44, '#7a2036'); }
  for (const x of [39, 62, 111, 134]) { b(x, 100, 15, 18, '#7a3a34'); b(x + 1, 101, 13, 16, '#ffd98a'); for (let i = 3; i < 13; i += 4) b(x + i, 101, 1, 16, '#7a3a34'); b(x + 1, 108, 13, 1, '#7a3a34'); } b(28, 121, 132, 4, red); b(28, 121, 132, 1, '#f0705a'); for (let x = 30; x < 160; x += 6) if (x < 74 || x > 110) b(x, 125, 2, 5, '#a02c34');
  b(84, 98, 20, 32, '#4a2430'); b(93, 98, 2, 32, '#c89a4a'); for (let x = 86; x < 103; x += 4) b(x, 99, 1, 30, '#7a4440');
  for (let i = 0; i < 6; i++) { b(74 - i, 127 + i * 5, 40 + i * 2, 5, '#f0b45c'); b(74 - i, 127 + i * 5, 40 + i * 2, 1, '#ffd890'); b(74 - i, 130 + i * 5, 40 + i * 2, 2, '#a86a3c'); }
  // the two roofs, with the upper floor between them
  eaveRoof(g, 94, 26, 180, 66, NAVY, { ridge: 96, seed: 2 }); b(52, 47, 84, 14, wall); b(52, 47, 84, 6, dk(wall, .34)); for (let x = 52; x < 138; x += 13) { b(x, 46, 4, 15, red); b(x, 46, 1, 15, '#f0705a'); } b(48, 58, 92, 4, red); b(48, 58, 92, 1, '#f0705a'); b(46, 62, 96, 3, dk(NAVY, .5));
  eaveRoof(g, 94, 4, 124, 48, NAVY, { ridge: 56, seed: 6, shade: 7 });
  for (let i = 0; i < 40; i++) { const y = 95 + Math.round(Math.sin(i / 39 * Math.PI) * 5); b(74 + i, y, 1, 4, i % 4 < 2 ? '#f6dc90' : '#d0a850'); } for (const x of [81, 93, 105]) { b(x, 101, 3, 4, '#ffffff'); b(x + 2, 104, 3, 4, '#ffffff'); }
  return finish(g, .03, .1);
}
function lanternArt() {
  const g = sheet(26, 46), b = (...a) => box(g, ...a), c = '#8a8c9c', h = '#b4b8c4', d = '#5c5c74';
  b(5, 39, 16, 5, c); b(5, 39, 16, 1, h); b(9, 26, 8, 13, c); b(9, 26, 2, 13, h); b(15, 26, 2, 13, d); b(5, 23, 16, 4, c); b(5, 23, 16, 1, h); b(7, 14, 12, 9, d); b(9, 15, 8, 7, '#ffe08a'); b(12, 15, 1, 7, d);
  for (let i = 0; i < 6; i++) b(9 - i * 1.4 | 0, 8 + i, 9 + i * 2.8 | 0, 1, i < 2 ? h : i === 5 ? d : c); b(1, 12, 3, 2, c); b(22, 12, 3, 2, c); pill(g, 10, 3, 6, 6, 2, c); b(11, 3, 2, 2, h); return finish(g, .04, .1);
}
// Words that are painted, not typed: every # is one dot of the brush
const KANJI = {
  kaminari: ['..###################..', '..###################..', '.........#####.........', '#######################', '#######################', '##........###........##', '##.######.###.######.##', '...######.###.######...', '..........###..........', '...######.###.######...', '...######.###.######...', '.......................', '..###################..', '..###################..', '..###.....###.....###..', '..###################..', '..###.....###.....###..', '..###################..', '..###################..'],
  mon: ['##########...##########', '##########...##########', '###....###...###....###', '##########...##########', '###....###...###....###', '##########...##########', '##########...##########', '###.................###', '###.................###', '###.................###', '###.................###', '###.................###', '###.................###', '###..............######', '###...............####.', '###................##..'],
  yama: ['....#....', '....#....', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#########'],
  ryu: ['..#...#....', '#####.####.', '.#.#..#....', '#####.####.', '......#....', '####..####.', '#..#..#....', '####..####.', '#..#..#####'],
  kin: ['....#....', '...#.#...', '..#...#..', '.#.###.#.', '#...#...#', '.#######.', '.#..#..#.', '..#.#.#..', '#########'],
};
function brush(g, rows, x, y, col, rim) {
  const dots = rows.flatMap((r, j) => [...r].flatMap((c, i) => c === '#' ? [[x + i, y + j]] : []));
  if (rim) for (const [i, j] of dots) box(g, i - 1, j - 1, 3, 3, rim); for (const [i, j] of dots) box(g, i, j, 1, 1, col);
}
// The temple gate: two tiled roofs with a gable in front, a guard room on each side and a great red lantern between them
function templeArt() {
  const g = sheet(200, 176), b = (...a) => box(g, ...a), red = '#cc4038', hi = '#f0745a', lo = '#7e2430', wall = '#d8d0c4';
  b(16, 148, 168, 18, '#b4b0c0'); for (let x = 30; x < 184; x += 16) b(x, 148, 1, 18, '#9c98ac'); b(16, 157, 168, 1, '#9c98ac'); b(16, 165, 168, 1, '#d8d4e0'); b(16, 166, 168, 6, '#7c7890');
  for (const x of [24, 134]) {
    b(x, 96, 42, 62, wall); b(x, 96, 42, 12, dk(wall, .34)); b(x, 134, 42, 24, dk(wall, .12)); b(x + 11, 114, 20, 12, '#33283f'); for (let i = 0; i < 5; i++) b(x + 13 + i * 4, 114, 2, 12, '#8a8494'); b(x + 9, 112, 24, 2, lo); b(x + 9, 126, 24, 2, lo);
    b(x, 132, 42, 4, red); b(x, 132, 42, 1, hi); b(x, 146, 42, 3, red); for (let i = 4; i < 42; i += 6) b(x + i, 136, 2, 22, red);
  }
  for (const x of [20, 62, 130, 172]) { b(x, 92, 8, 68, red); b(x, 92, 2, 68, hi); b(x + 6, 92, 2, 68, lo); b(x - 1, 156, 10, 7, '#4a4458'); }
  b(16, 98, 168, 8, red); b(16, 98, 168, 2, hi); b(16, 104, 168, 2, lo); for (let x = 20; x < 180; x += 10) b(x, 101, 4, 3, '#f0c060');
  eaveRoof(g, 100, 32, 194, 70, JADE, { ridge: 110, seed: 3 });
  b(46, 54, 108, 15, wall); b(46, 54, 108, 6, dk(wall, .34)); for (const x of [46, 72, 122, 148]) { b(x, 53, 6, 16, red); b(x, 53, 2, 16, hi); } b(84, 60, 32, 7, '#33283f'); for (let i = 0; i < 7; i++) b(86 + i * 4, 60, 2, 7, '#8a8494'); b(42, 66, 116, 4, red); b(42, 66, 116, 1, hi); b(40, 70, 120, 3, dk(JADE, .5));
  eaveRoof(g, 100, 6, 148, 54, JADE, { ridge: 74, seed: 7, shade: 7 });
  // the gable leans out of the near slope, filled with red lattice
  for (let i = 0; i < 20; i++) { b(100 - i, 36 + i, i * 2 + 1, 1, '#a8343a'); if (i > 4) for (let x = -i + 2; x < i - 1; x++) if (i % 5 === 0 || (x + 60) % 6 === 0) b(100 + x, 36 + i, 1, 1, '#e8c890'); } gableRoof(g, 100, 18, 48, 18, 22, JADE, { seed: 9, trim: '#d8a850' });
  for (const x of [8, 185]) { b(x + 3, 90, 1, 5, OUT); b(x, 95, 7, 9, '#ffe08a'); b(x, 95, 7, 1, '#7a4a38'); b(x, 103, 7, 2, '#7a4a38'); b(x + 3, 96, 1, 7, '#c88a4a'); }
  // the great lantern: paper ribs, a black and gold cap at both ends, and its name down the front. It says Kaminarimon, the Thunder Gate
  b(84, 107, 32, 5, '#2a2434'); b(84, 109, 32, 1, '#d8a83a'); for (let y = -22; y <= 22; y++) { const l = Math.round(26 * Math.sqrt(1 - (y / 25) ** 2)); for (let x = -l; x < l; x++) { const u = x / l, c = u < -.78 ? '#f47a5a' : u < -.3 ? '#ec4a40' : u < .55 ? '#e0383a' : u < .82 ? '#c42e36' : '#a2262e'; b(100 + x, 133 + y, 1, 1, (y + 22) % 5 === 4 ? dk(c, .2) : c); } }
  b(82, 154, 36, 7, '#2a2434'); b(82, 155, 36, 2, '#f2c14a'); b(84, 158, 32, 1, '#b8842c'); for (let x = 86; x < 114; x += 5) b(x, 157, 3, 2, '#d8a83a'); brush(g, KANJI.kaminari, 89, 114, '#1e1a28', '#fbf4e8'); brush(g, KANJI.mon, 89, 135, '#1e1a28', '#fbf4e8');
  // the green name board above it, with gold letters
  b(79, 92, 42, 15, OUT); b(80, 93, 40, 13, '#e0ae3c'); b(80, 93, 40, 1, '#ffe08a'); b(82, 95, 36, 9, '#1f5a44'); b(81, 94, 38, 11, '#1f5a44'); brush(g, KANJI.yama, 84, 96, '#ffd65a'); brush(g, KANJI.ryu, 95, 95, '#ffd65a'); brush(g, KANJI.kin, 108, 95, '#ffd65a');
  return finish(g, .03, .1);
}
// A stall from above: a striped cloth roof over a counter with things laid out on it
function stallArt(a, goods) {
  const g = sheet(76, 72), b = (...q) => box(g, ...q);
  for (const x of [7, 66]) b(x, 26, 3, 42, '#6a4a34'); slab(g, 5, 44, 66, 13, 12, '#8a5a3c', '#d8a870'); for (let i = 0; i < 10; i++) { const x = 11 + i % 5 * 12, y = 47 + (i / 5 | 0) * 6; oval(g, x, y, 4, 3, goods[i % goods.length]); b(x - 1, y - 2, 2, 1, '#ffffff'); }
  for (let i = 0; i < 9; i++) for (let y = 0; y < 34; y++) { const c = i % 2 ? '#fff4dc' : a, X = 2 + i * 8; for (let k = 0; k < 8; k++) b(X + k, 3 + y, 1, 1, snowy(y < 11 ? lt(c, .25) : y < 13 ? lt(c, .6) : y > 28 ? dk(c, .2) : c, X + k, y)); } b(2, 37, 72, 1, '#3a2438'); for (let i = 0; i < 9; i++) b(3 + i * 8, 38, 6, 3, i % 2 ? '#e4d4bc' : dk(a, .25));
  return finish(g, .06);
}
// An apartment block over a karaoke place. From up here you see the whole flat roof: water tank, washing lines, air conditioners
function flatsArt(dusk) {
  const g = sheet(84, 168), b = (...a) => box(g, ...a), N = ['#46548c', '#343f70', '#252c54'], cream = '#e4dcc8', glass = ['#4a7cd0', '#7cb4ec', '#a8d8f8'], top = 58;
  for (let y = 0; y < 52; y++) for (let x = 0; x < 62; x++) b(18 + x, 6 + y, 1, 1, snowy((x % 12 === 0 || y % 12 === 0) ? '#8c94ac' : hash(x >> 1, y >> 1) > .9 ? '#a4acc0' : '#9aa2b8', x, y));
  b(16, 3, 66, 4, '#c8cede'); b(16, 3, 4, 58, '#c8cede'); b(78, 3, 4, 58, '#aab2c8'); b(16, 56, 66, 4, '#d8deea'); b(20, 7, 58, 4, '#6a7290'); b(20, 7, 3, 49, '#6a7290');
  oval(g, 62, 30, 11, 5, '#5f6a80'); b(51, 20, 22, 10, '#a4b0c4'); b(51, 20, 5, 10, '#c8d2e0'); b(68, 20, 5, 10, '#7c88a0'); oval(g, 62, 20, 11, 5, '#d8e0ec'); oval(g, 62, 20, 7, 3, '#b4c0d2'); b(61, 18, 3, 2, '#5f6a80');
  for (const [x, y] of [[54, 42], [66, 42]]) { slab(g, x, y, 10, 7, 4, '#a8b0c0', '#e0e6ee'); oval(g, x + 5, y + 3, 3, 2, '#5f6a80'); } slab(g, 26, 13, 18, 12, 9, '#7a5a5c', '#b88a7c'); b(32, 26, 6, 8, '#3a2438');
  b(26, 38, 1, 13, '#5a4a4c'); b(48, 38, 1, 13, '#5a4a4c'); b(26, 40, 23, 1, '#f4f2f8'); for (const [x, c] of [[28, '#e86a6a'], [34, '#ffffff'], [40, '#7cc4a0']]) b(x, 41, 5, 7, c);
  b(18, 60, 62, 104, N[1]); b(18, 60, 14, 104, N[0]); b(74, 60, 6, 104, N[2]); b(18, 60, 62, 3, dk(N[1], .5));
  for (let r = 0; r < 3; r++) {
    const y = top + 9 + r * 23; b(36, y, 36, 13, N[2]); for (let i = 0; i < 4; i++) { const lit = dusk ? hash(i, r) > .35 : hash(i, r + 5) > .86, X = 37 + i * 9 - (i >> 1), c = lit ? '#ffd878' : glass[hash(i, r) * 2 | 0]; b(X, y + 1, 7, 11, c); if (!lit) { b(X, y + 1, 3, 4, glass[2]); b(X + 3, y + 5, 2, 3, glass[1]); } else b(X, y + 9, 7, 3, '#e8a848'); } b(35, y + 13, 38, 2, '#5c6ca4');
    // balconies: the floor shows, with plants and washing on it
    b(20, y - 3, 10, 14, '#1c2244'); b(21, y - 2, 8, 12, lt(glass[0], .1)); b(5, y + 5, 28, 8, '#b8b0a4'); b(5, y + 5, 28, 1, cream); b(5, y + 13, 28, 4, cream); b(5, y + 16, 28, 1, dk(cream, .4)); for (let x = 5; x < 33; x += 4) b(x, y + 7, 1, 6, cream); if (r === 1) { oval(g, 12, y + 6, 4, 3, '#4f9a5a'); oval(g, 11, y + 5, 2, 1, '#7cc46a'); oval(g, 20, y + 7, 3, 2, '#e86a8a'); } else { b(8, y + 2, 6, 7, r ? '#f2c84a' : '#e86a6a'); b(16, y + 2, 5, 6, '#ffffff'); }
  }
  // the karaoke place downstairs
  b(18, 138, 62, 26, '#5a3a4c'); slab(g, 14, 130, 68, 6, 11, '#241844', '#5a3a80'); b(14, 136, 68, 1, '#ff8ac0'); b(14, 146, 68, 1, '#6fe0f0'); sign(g, 'KARAOKE', 48, 138, '#ff9ad0', '#c02a7a'); b(24, 149, 14, 15, '#1c1428'); b(25, 150, 12, 14, '#8a4a8c'); b(31, 150, 1, 14, '#1c1428'); b(35, 156, 1, 3, '#ffe45a'); b(46, 149, 28, 11, '#1c1428'); b(47, 150, 26, 9, '#ffd878'); for (const [x, c] of [[51, '#e0486a'], [60, '#3f78c8'], [67, '#3f9a5a']]) { b(x, 153, 3, 6, c); b(x, 151, 3, 2, '#5a3a4c'); } b(18, 162, 62, 2, '#3a2438');
  return finish(g, .03, .08);
}
// A wooden noodle shop: a big tiled roof, rooms upstairs, a painted board on the lower roof, curtains and red lanterns
function ramenArt(S) {
  const g = sheet(112, 142), b = (...a) => box(g, ...a), W = ['#a86c48', '#7a4838', '#4e2c30'], P = '#f0cc94', tile = '#4a5678';
  b(16, 58, 80, 80, P); b(10, 134, 92, 5, '#9c98ac'); b(10, 138, 92, 2, '#6c6880');
  // upstairs: paper windows behind a railing
  b(16, 54, 80, 22, W[1]); b(16, 54, 80, 5, W[2]); for (let i = 0; i < 4; i++) { b(19 + i * 19, 59, 17, 13, '#fff0c4'); for (const k of [4, 8, 12]) b(19 + i * 19 + k, 59, 1, 13, W[0]); b(19 + i * 19, 65, 17, 1, W[0]); } b(12, 67, 88, 2, W[0]); b(12, 67, 88, 1, lt(W[0], .3)); for (let x = 13; x < 100; x += 5) b(x, 68, 2, 7, W[0]);
  // the lower roof, then the upper one with both slopes showing
  const roof = (y, h, w, at, seed) => { for (let j = 0; j < h; j++) { const grow = Math.round(j / h * 4), X = 56 - (w >> 1) - grow, L = w + grow * 2, ry = Math.round(h * at); for (let i = 0; i < L; i++) b(X + i, y + j, 1, 1, snowy(j < ry ? roofPixel(lt(tile, .18), 0, (ry - j) * 1.5, i, seed + 5) : roofPixel(tile, 0, j - ry, i - grow, seed), X + i, y + j)); } b(56 - (w >> 1) - 4, y + h - 1, w + 8, 3, '#23263c'); if (at) { const ry = y + Math.round(h * at); b(56 - (w >> 1) - 3, ry - 3, w + 6, 6, dk(tile, .4)); b(56 - (w >> 1) - 2, ry - 3, w + 4, 2, lt(tile, .5)); for (const x of [56 - (w >> 1) - 5, 56 + (w >> 1) + 1]) { b(x, ry - 6, 5, 10, '#2e3350'); b(x, ry - 6, 5, 2, '#7c86a8'); } } };
  roof(74, 20, 90, 0, 4); roof(4, 50, 88, .32, 2);
  // the board stands on the lower roof: a bowl of noodles and the name
  b(25, 68, 62, 4, lt(W[0], .3)); b(25, 71, 62, 19, W[2]); b(26, 72, 60, 17, W[0]); b(28, 73, 56, 14, '#fff4dc'); sign(g, 'RAMEN', 64, 77, '#c8383c'); b(32, 79, 12, 2, '#c8383c'); b(33, 81, 10, 2, '#c8383c'); b(35, 83, 6, 1, '#c8383c'); b(34, 77, 8, 2, '#f2c14a'); b(39, 74, 1, 4, W[2]); b(42, 74, 1, 4, W[2]);
  // downstairs: an open counter, its top laid with bowls, and a sliding door
  b(16, 96, 80, 38, P); b(16, 96, 80, 6, dk(P, .4)); b(16, 124, 80, 10, W[1]); for (let x = 18; x < 96; x += 4) b(x, 125, 1, 9, W[2]); b(20, 100, 44, 17, '#2e1c2c'); b(17, 113, 50, 9, '#d09a62'); b(17, 113, 50, 1, '#f4cc94'); b(17, 121, 50, 3, W[1]);
  for (const x of [27, 42, 57]) { oval(g, x, 117, 6, 3, '#f8f4ec'); oval(g, x, 116, 4, 2, '#f2c14a'); b(x + 1, 115, 3, 1, '#5fae6c'); b(x - 3, 116, 2, 1, '#e86a5a'); }
  b(69, 99, 23, 35, W[2]); b(71, 101, 19, 33, '#2e1c2c'); b(81, 101, 9, 33, '#b87850'); for (let y = 103; y < 122; y += 6) b(82, y, 7, 5, '#ffe4a4');
  for (let i = 0; i < 4; i++) { b(20 + i * 11, 98, 10, 11, '#c8383c'); b(20 + i * 11, 98, 10, 1, '#f0745a'); b(24 + i * 11, 102, 2, 4, '#fff4dc'); } for (let i = 0; i < 2; i++) { b(71 + i * 10, 99, 9, 12, '#2f4a8a'); b(75 + i * 10, 103, 2, 5, '#fff4dc'); }
  for (const x of [15, 65, 93]) { b(x, 96, 4, 39, W[1]); b(x, 96, 1, 39, lt(W[0], .2)); }
  for (const x of [6, 98]) { b(x + 3, 96, 1, 4, OUT); pill(g, x, 100, 8, 12, 2, '#e0383a'); b(x + 1, 101, 1, 9, '#ff8a6a'); b(x + 2, 99, 4, 1, OUT); b(x + 2, 112, 4, 1, OUT); for (const y of [103, 106, 109]) b(x, y, 8, 1, '#a82830'); }
  b(98, 126, 9, 10, '#a85a3c'); b(98, 126, 9, 2, '#d08a5c'); oval(g, 102, 121, 6, 6, '#3f8a4a'); oval(g, 100, 119, 3, 3, '#7cc46a');
  // blossom, leaves or snow spilling over the roof
  const T = S.leaf[0]; for (const [x, y, r] of [[88, 14, 10], [97, 24, 9], [78, 7, 6], [95, 84, 7], [102, 91, 5]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if ((i * i + j * j * 1.5) / r / r < .55 + hash(i + x, j + y) * .5) b(x + i, y + j, 1, 1, T[Math.max(0, Math.min(4, Math.round(1.6 + (i + j * 1.5) / r + (hash(i + 9, j + x) - .5) * 1.8)))]);
  return finish(g, .03, .08);
}
function vendingArt() {
  const g = sheet(52, 74), b = (...q) => box(g, ...q);
  for (const [x, c] of [[2, '#d8434a'], [27, '#3f78c8']]) { slab(g, x, 3, 23, 13, 56, c, lt(c, .35)); b(x + 4, 6, 15, 6, lt(c, .12)); for (let i = 0; i < 5; i++) b(x + 6 + i * 3, 7, 1, 4, dk(c, .2)); b(x + 3, 20, 17, 27, '#dff4fc'); for (let y = 22; y < 44; y += 8) { for (let i = 0; i < 3; i++) b(x + 5 + i * 5, y, 3, 6, ['#e0583e', '#f2bd3e', '#5fae6c', '#4a86c8'][(i + y) % 4]); b(x + 3, y + 6, 17, 1, '#a8c4d4'); } b(x + 4, 50, 9, 4, '#2a2434'); b(x + 5, 58, 13, 7, '#2a2434'); }
  return finish(g, .06);
}
function busStopArt() {
  const g = sheet(60, 74), b = (...q) => box(g, ...q);
  b(8, 30, 3, 42, '#6a7488'); b(49, 30, 3, 42, '#6a7488'); slab(g, 13, 51, 34, 8, 4, '#a5683c', '#dca062'); b(13, 55, 34, 1, '#b87c48'); b(15, 63, 3, 8, '#6a4028'); b(42, 63, 3, 8, '#6a4028');
  for (let y = 0; y < 22; y++) for (let x = 0; x < 56; x++) b(2 + x, 3 + y, 1, 1, snowy(x % 8 === 0 ? '#4a9cbc' : y < 2 ? '#c4ecf8' : (x + y) % 23 < 4 ? '#a4dcf0' : '#74bcd8', x, y)); b(2, 25, 56, 13, '#2f7a9a'); b(2, 25, 56, 1, '#8fd4ea'); b(2, 36, 56, 2, '#1f5470'); sign(g, 'AIRPORT', 30, 28, '#ffffff');
  return finish(g, .06);
}

// The place itself. Walls, doors and people never change; only the paint does.
function japanPlace() {
  const r = { id: 'japan', name: 'Japan', w: JW, h: JH, exit: null, props: [], smoke: [], windows: [], steam: [], things: [], folk: [] };
  r.solid = [[0, 0, JW, 122], [376, 116, 58, 14], [470, 120, 180, 44], [505, 292, 28, 12], [587, 292, 28, 12],
    [96, 372, 58, 16], [210, 372, 58, 16], [46, 452, 68, 20], [248, 452, 68, 20], [408, 366, 96, 24], [588, 366, 52, 24], [640, 366, 72, 24], [336, 268, 48, 10],
    ...JTREES.map(([x, y, w]) => [x - w * .05, y - 8, w * .1, 5]), ...JLAMPS.map(([x, y]) => [x - 6, y - 5, 12, 4])];
  r.mw = JW >> 1; r.mh = JH >> 1; r.walls = new Uint8Array(r.mw * r.mh);
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) r.walls[j * r.mw + i] = i < 6 || i >= r.mw - 6 || j >= r.mh - 5 ? 1 : 0;
  const mark = (x, y, w, h, pad, v) => { y += JY; for (let j = Math.max(0, y - (pad && 2) >> 1); j <= Math.min(r.mh - 1, y + h + (pad && 2) >> 1); j++) for (let i = Math.max(0, x - pad >> 1); i <= Math.min(r.mw - 1, x + w + pad >> 1); i++) r.walls[j * r.mw + i] = v; };
  mark(0, -JY, JW, JY, 0, 1); for (const s of r.solid) mark(...s, 6, 1); for (let y = 0; y < LAKE[3]; y += 2) for (const [a, b] of lakeRow(y)) mark(a, LAKE[1] + y, b - a, 2, 5, 1);
  mark(PIER[0] + 6, PIER[1] + 6, PIER[2] - 12, PIER[3], 0, 0);   // you can walk out on the little pier
  r.things.push({ id: 'fuji', x: 282, y: 172, h: 34, label: 'Take a photo of Mount Fuji', hit: [60, -76, 340, 194], spot: { x: 282, y: 182 } },
    { id: 'hut', x: 406, y: 128, h: 46, label: 'Knock on the hut', hit: [370, 64, 444, 132], spot: { x: 404, y: 142 } },
    { id: 'shrine', x: 560, y: 166, h: 80, label: 'Draw a fortune', hit: [474, 14, 646, 170], spot: { x: 560, y: 186 } },
    { id: 'souvenir', x: 282, y: 472, h: 62, label: 'Buy a souvenir', hit: [246, 410, 318, 476], spot: { x: 282, y: 492 } },
    { id: 'stall', x: 80, y: 472, h: 62, label: 'Buy a souvenir', hit: [44, 410, 116, 476], spot: { x: 80, y: 492 } },
    { id: 'gate', x: 182, y: 390, h: 74, label: 'Look up at the lantern', hit: [82, 262, 282, 394], spot: { x: 182, y: 406 } },
    { id: 'torii', x: 560, y: 306, h: 84, label: 'Walk through the torii', hit: [470, 204, 650, 310], spot: { x: 560, y: 320 } },
    { id: 'crossing', x: 500, y: 456, h: 30, label: 'Cross with everybody', hit: [486, 440, 514, 460], spot: { x: 500, y: 458 } },
    { id: 'ramen', x: 456, y: 390, h: 72, label: 'Order ramen', hit: [402, 252, 512, 392], spot: { x: 456, y: 408 } },
    { id: 'vending', x: 614, y: 390, h: 66, label: 'Get a drink', hit: [588, 318, 640, 392], spot: { x: 614, y: 408 } },
    { id: 'busstop', x: 360, y: 278, h: 62, label: 'Fly home', hit: [330, 206, 390, 282], spot: { x: 360, y: 298 } });
  r.folk.push({ id: 'yuki', name: 'Yuki', extra: 1, x: 206, y: 222, h: 37 }, { id: 'kenji', name: 'Kenji', extra: 1, x: 172, y: 488, h: 37 }, { id: 'sora', name: 'Sora', extra: 1, x: 562, y: 466, h: 31 });
  for (const t of r.things) { t.y += JY; t.spot.y += JY; t.hit[1] += JY; t.hit[3] += JY; } for (const f of r.folk) f.y += JY;
  return r;
}
const JCHATS = {
  yuki: ['Konnichiwa! Stand by the lake. Fuji-san is shy, but today you can see the whole top.', 'Every season looks different here. You should come four times.'],
  kenji: ['The big lantern is heavier than it looks. Please do not try to hug it.', 'My stall friend sells the best lucky charms. She says so herself.'],
  sora: ['When the light turns green, everybody walks at once. It is my favourite part.', 'You came from Malaysia? Is it true you eat rice for breakfast? Lucky!'],
};

// What lies on the moving water: the mountain upside down, broken up by the ripples, and a paler tone towards you. Twelve frames, in step with the ripples.
const mirrors = {};
function lakeMirror(place, hour, f) {
  const [lx, , w, h] = LAKE; return mirrors[[tripSeason, hour, f]] ||= (() => {
    const g = sheet(w, h), hill = sheet(600, 156), peak = 300 - lx, near = g.createLinearGradient(0, h * .25, 0, h), W = hour === 'dusk' ? PINK_WATER : place.S.water; fuji(hill, 300, 156, 262, 156, place.S); const pic = hour === 'day' ? hill.canvas : shade(hill.canvas, hour);
    near.addColorStop(0, W[2] + '00'); near.addColorStop(1, W[2] + (hour === 'night' ? '18' : '70')); g.fillStyle = near; g.fillRect(0, 0, w, h);
    g.globalAlpha = .5; for (let y = 0; y < h - 10; y++) { const from = Math.round(154 - y * 1.75); if (from >= 0) g.drawImage(pic, 0, from, 600, 1, peak - 300 + Math.round(Math.sin(y * 1.3 - f / 12 * 6.283) * (1 + y * .05)), y, 600, 1); } return g.canvas;
  })();
}
// The shoreline, going round: a bay on the left with a finger of land in it, and a tail that runs below the hut
const SHORE = [[343, 84], [315, 104], [309, 124], [322, 145], [354, 153], [398, 155], [432, 158], [436, 169], [410, 181], [318, 193], [239, 197], [184, 195], [155, 185], [146, 171], [152, 157], [124, 150], [58, 152], [31, 146], [21, 134], [40, 127], [70, 124], [78, 116], [62, 109], [31, 108], [22, 97], [26, 84]];
const shoreline = SHORE.flatMap((p, i) => { const n = SHORE.length, [a, b, c, d] = [SHORE[(i + n - 1) % n], p, SHORE[(i + 1) % n], SHORE[(i + 2) % n]]; return Array.from({ length: 8 }, (_, k) => { const t = k / 8, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); return [f(0), f(1)]; }); });
// Where there is water on one row of the lake, as pairs of from and to
const lakeRows = [];
function lakeRow(y) {
  return lakeRows[y] ||= (() => { const Y = LAKE[1] + y + .5, cuts = []; shoreline.forEach(([x0, y0], i) => { const [x1, y1] = shoreline[(i + 1) % shoreline.length]; if (y0 <= Y !== y1 <= Y) cuts.push(Math.round(x0 + (Y - y0) / (y1 - y0) * (x1 - x0))); }); cuts.sort((a, b) => a - b); return Array.from({ length: cuts.length >> 1 }, (_, i) => [cuts[i * 2], cuts[i * 2 + 1]]); })();
}
const isWater = (x, y) => y >= LAKE[1] && y < LAKE[1] + LAKE[3] && lakeRow(y - LAKE[1]).some(([a, b]) => x >= a && x < b);
// Glints that come and go on the lake, brightest below the peak
function lakeGlints(S, f) {
  const [, , w, h] = LAKE, g = sheet(w, h), b = (...a) => box(g, ...a);
  for (let i = 0; i < 130; i++) { const near = i < 62, y = 5 + hash(i, 34) * (h - 12) | 0, x = near ? 300 - LAKE[0] + (hash(i, 33) + hash(i, 35) - 1) * (30 + y * .8) | 0 : hash(i, 33) * w | 0, n = 3 + (hash(i, 36) * 11 | 0) - Math.abs((i + f) % 4 - 2) * 2, X = x + LAKE[0], Y = y + LAKE[1]; if (n > 0 && [-6, 0, n, n + 6].every(k => isWater(X + k, Y)) && isWater(X, Y - 9) | (Y < 104)) b(x, y, n, 1, near ? S.water[3] : S.water[2]); }
  return g.canvas;
}
function pierArt() {
  const g = sheet(36, 46), b = (...a) => box(g, ...a);
  for (const x of [3, 30]) for (const y of [4, 24]) { b(x, y, 4, 18, '#4a3040'); b(x, y, 1, 18, '#7a5648'); }
  for (let y = 5; y < 42; y += 5) { b(4, y, 28, 4, ['#b98256', '#a8724c', '#c48e60'][y % 3]); b(4, y, 28, 1, '#e0b484'); b(4, y + 4, 28, 1, '#5a3a40'); b(6, y + 2, 1, 1, '#5a3a40'); b(29, y + 2, 1, 1, '#5a3a40'); } return finish(g, .02, .08);
}
function rowboat() { const g = sheet(46, 20), b = (...a) => box(g, ...a); for (let i = 0; i < 40; i++) { const u = Math.abs(i - 20) / 20, y = 6 - Math.round(u ** 3 * 4), h = 9 - Math.round(u ** 2 * 5); b(3 + i, y, 1, h, '#a8563c'); b(3 + i, y, 1, 2, '#e89a5c'); b(3 + i, y + h - 2, 1, 2, '#6a2c34'); } b(10, 7, 26, 3, '#5a3038'); b(16, 6, 3, 4, '#d8a060'); b(27, 6, 3, 4, '#d8a060'); return finish(g, .03, .1); }
function lakeHut() {
  // seen like the other houses: the front wall straight on, and the whole tiled roof from above
  const g = sheet(82, 74), b = (...a) => box(g, ...a), W = '#ecd8b0', T = '#7a4a38';
  b(9, 38, 64, 30, W); b(9, 38, 64, 8, dk(W, .34)); for (let y = 50; y < 66; y += 5) b(9, y, 64, 1, dk(W, .12)); for (const x of [8, 71]) { b(x, 38, 3, 30, T); b(x, 38, 1, 30, lt(T, .3)); } b(6, 66, 70, 4, '#8a8494'); b(6, 66, 70, 1, '#b8b4c2');
  for (const x of [15, 52]) { b(x, 48, 15, 12, T); b(x + 1, 49, 13, 10, '#ffe08a'); b(x + 7, 49, 1, 10, T); b(x + 1, 53, 13, 1, T); b(x - 1, 60, 17, 2, lt(T, .3)); b(x + 1, 58, 3, 2, '#5fae6c'); b(x + 6, 58, 3, 2, '#e86a8a'); b(x + 11, 58, 3, 2, '#5fae6c'); }
  b(35, 47, 12, 19, T); b(36, 48, 10, 18, '#a8643c'); b(37, 50, 8, 5, '#c07c4c'); b(37, 57, 8, 7, '#c07c4c'); b(44, 56, 1, 2, '#ffd23e'); b(33, 66, 16, 3, '#b4b0bc');
  eaveRoof(g, 41, 5, 78, 38, '#c84a40', { ridge: 44, at: .36, curl: 1, taper: 6, rim: '#8a4a38', seed: 3 });
  slab(g, 53, 2, 9, 6, 9, '#8a7a84', '#c4b8bc'); b(55, 3, 5, 4, '#33283f'); return finish(g, .04, .1);
}
function shoreRock(seed) { const g = sheet(24, 18); oval(g, 12, 11, 9, 6, '#6c7488'); oval(g, 11, 9, 8, 5, '#8c94a4'); oval(g, 9, 7, 5, 3, '#b4bcc4'); box(g, 12 + seed % 3, 11, 4, 1, '#5a6278'); return finish(g, .05, .14); }

// [x, foot, width, height] of each big tree, and the stone lanterns
const JTREES = [[66, 350, 132, 120], [290, 334, 104, 96], [440, 326, 128, 118], [454, 110, 66, 60], [676, 184, 92, 84], [668, 300, 116, 106], [22, 262, 84, 78]];
const JLAMPS = [[484, 194], [636, 194], [244, 208]];

function paintJapan(place, id) {
  tripSeason = id; const S = SEASONS[id], g = sheet(JW, JH), b = (...a) => box(g, ...a);
  // the mountain and the far hills. The sky behind them stays see-through: it changes with the time of day, and the clouds drift across it
  Object.assign(place, { sky: {}, land: {}, S, high: 182, sun: [118, 104], moon: [560, 50], pools: [[0, LAKE[1] + JY, LAKE[0] + LAKE[2] + 12, LAKE[3] + 2]], mirror: lakeMirror }); place.clouds = [[420, 44, 130, 9, 'wisp'], [120, 40, 120, 7, 'streak'], [620, 60, 110, 10, 'flock'], [40, 104, 130, 1], [230, 74, 90, 2, 'torn'], [480, 96, 140, 3, 'bank'], [660, 122, 130, 4], [-60, 130, 100, 6, 'bank']].map(([x, y, w, k, kind]) => ({ x, y, w, kind, pace: ({ streak: 1.4, wisp: 1.6, flock: 2 })[kind] || 2.6 + (k % 3) * 1.1, pics: {}, k }));
  hills(g, JW, 182, [[118, 42, 110], [470, 40, 90], [610, 58, 130]], S.hills[0], 3); hills(g, JW, 182, [[20, 50, 120], [540, 34, 100], [720, 52, 130]], S.hills[1], 5);
  fuji(g, 300, 180, 262, 156, S); shoreBush(g, JW, 183, 20, S.shrub, 21);
  g.save(); g.translate(0, JY);
  // grass in soft patches, with tufts
  b(0, 86, JW, 440, S.grass); for (let y = 86; y < JH - JY; y += 2) for (let x = 0; x < JW; x += 4) { const v = haze(x * .024, y * .05, 11) + (hash(x, y) - .5) * .16; if (v > .62) b(x, y, 4, 2, mix(S.grass, S.blade, .55)); else if (v < .3) b(x, y, 4, 2, lt(S.grass, .16)); }
  for (let i = 0; i < 620; i++) { const x = hash(i, 31) * JW | 0, y = 92 + hash(i, 32) * 424 | 0; b(x, y, 1, 3, S.blade); b(x + 2, y - 1, 1, 4, S.blade); b(x + 4, y + 1, 1, 2, S.blade); }
  // the lake: raised earth banks where the land looks down on it, sand and long grass on the near side
  const [lx, ly, lw, lh] = LAKE, earth = id === 'winter' ? '#8c8ca4' : '#a87850';
  for (let y = 0; y < lh; y++) for (const [a, c] of lakeRow(y)) if (y > 3) for (const [dx, dy] of [[-4, 0], [-3, 1], [0, 3], [3, 1], [4, 0]]) b(a + dx, ly + y + dy, c - a, 1, S.path);
  for (let y = 0; y < lh; y++) for (const [a, c] of lakeRow(y)) g.clearRect(a, ly + y, c - a, 1);   // a hole, for the moving water to show through
  b(24, ly, 320, 1, lt(S.water[2], .3)); b(22, ly + 1, 322, 1, dk(S.water[0], .2));
  for (let x = lx; x < lx + lw; x++) for (let y = ly + 2; y < ly + lh; y++) {
    if (isWater(x, y) && !isWater(x, y - 1)) { // land above, water below: a lip of grass, then the bank
      const n = 7 + (hash(x >> 2, 3) * 2 | 0); for (let k = 0; k < n && isWater(x, y + k); k++) b(x, y + k, 1, 1, k < 2 ? lt(S.grass, .2) : k === 2 ? dk(S.blade, .3) : (x + (k >> 1)) % 6 === 0 ? dk(earth, .4) : k > n - 3 ? dk(earth, .22) : x % 6 === 1 ? lt(earth, .22) : earth); if (isWater(x, y + n + 1)) b(x, y + n, 1, 2, dk(S.water[0], .25)); b(x, y - 1, 1, 1, S.blade); b(x, y - 2, 1, 1, S.grass); b(x, y - 3, 1, 1, S.grass);
    } else if (!isWater(x, y) && isWater(x, y - 1)) { b(x, y - 1, 1, 1, S.water[2]); const at = hash(x, 37); if (at > .52 && !(x > PIER[0] - 8 && x < PIER[0] + PIER[2] + 6)) { const h = 3 + hash(x, 38) * 7 | 0; b(x, y + 4 - h, 1, h, at > .8 ? lt(S.grass, .3) : S.blade); } }
  }
  // paths, worn at the edges, and big paving stones up to the shrine
  const path = (x, y, w, h) => { for (let i = 0; i < w; i += 3) { const a = hash(i + x, y) * 3 | 0, c = hash(i + x, y + 9) * 3 | 0; b(x + i, y + a, 3, h - a - c, S.path); } for (let i = 0; i < w * h / 110; i++) { const X = x + 2 + hash(i, x + y) * (w - 7) | 0, Y = y + 3 + hash(i, x * 3 + 1) * (h - 7) | 0; b(X, Y, 3, 1, dk(S.path, .13)); if (i % 3 === 0) b(X + 6 < x + w - 3 ? X + 4 : X, Y - 1, 2, 1, lt(S.path, .4)); } };
  path(40, 202, 660, 30); path(336, 200, 48, 300); path(40, 392, 320, 34); path(160, 392, 44, 110); path(40, 478, 320, 24);
  b(524, 164, 72, 176, dk(S.stone, .42)); for (let r = 0; r < 22; r++) for (let c = -1, x = 526 - (r & 1) * 9; x < 594; c++, x += 18) { const X = Math.max(526, x), w = Math.min(594, x + 17) - X, y = 165 + r * 8; if (w < 2) continue; const q = mix(S.stone, ['#ffffff', '#5a5470', '#ffffff'][(r * 5 + c * 3 + 9) % 3], .1 + hash(r, c) * .12); b(X, y, w, 7, q); b(X, y, w, 1, lt(q, .4)); if (hash(c, r) > .7) b(X + 4, y + 3, 4, 1, dk(q, .2)); }
  // the city: tarmac, pavements and a scramble crossing
  b(400, 338, 308, 172, '#5f5c72'); for (let i = 0; i < 260; i++) b(402 + hash(i, 45) * 300 | 0, 400 + hash(i, 46) * 106 | 0, 3, 1, i % 2 ? '#6e6a80' : '#545068');
  b(400, 338, 308, 58, '#c4c0cc'); for (let y = 338, r = 0; y < 394; y += 14, r++) { b(400, y, 308, 1, '#a8a4b4'); for (let x = 400 + (r & 1) * 10; x < 708; x += 20) b(x, y, 1, 14, '#a8a4b4'); } for (let x = 400; x < 708; x += 8) b(x, 388, 6, 4, '#f2c84a'); b(400, 394, 308, 4, '#e8e4ee');
  for (let i = 0; i < 10; i++) { b(436 + i * 24, 414, 13, 18, '#f4f2f8'); b(436 + i * 24, 486, 13, 18, '#f4f2f8'); } for (const d of [-1, 1]) for (let i = -4; i <= 4; i++) b(554 + d * i * 24 - 6, 455 + i * 5, 13, 7, '#f4f2f8');
  if (id === 'winter') for (let i = 0; i < 170; i++) b(402 + hash(i, 41) * 298 | 0, 400 + hash(i, 42) * 106 | 0, 3 + i % 3, 2, '#dce4f0');
  // petals, flowers or fallen leaves on the ground, thickest under the trees
  if (id !== 'winter') { for (const [x, y, w] of JTREES) for (let i = 0; i < w * .9; i++) { const a = hash(i, x) * 6.28, d = Math.sqrt(hash(i, y)) * w * .52, X = x + Math.cos(a) * d | 0, Y = y + 2 + Math.sin(a) * d * .3 | 0; b(X, Y, 2, 1, id === 'summer' ? S.leaf[0][3] : S.leaf[x % S.leaf.length][i % 3]); } for (let i = 0; i < 130; i++) { const x = 16 + hash(i, 51) * 370 | 0, y = 236 + hash(i, 52) * 270 | 0; b(x, y, 3, 2, id === 'summer' ? (i % 2 ? '#fff0a0' : '#ffffff') : S.bits[i & 1]); } }
  g.restore(); place.floor = g.canvas;
  place.props = [];
  const put = (img, x, y, cap, o) => place.props.push({ img: cap && id === 'winter' ? snowcap(img) : img, x, y: y + JY, frames: 0, ...o });
  const row = (n, x, y, w, h, step) => Array.from({ length: n }, (_, i) => [x + i * step, y, w, h]), goods = { glow: [[6, 44, 64, 13], [3, 37, 70, 4]], halo: [[20, 44], [56, 44]] };
  const glints = [0, 1, 2, 3].map(f => lakeGlints(S, f)); put(glints[0], lx + lw / 2, ly + lh - 2, 0, { frames: glints, fps: 2, z: -500 });
  put(pierArt(), PIER[0] + 14, PIER[1] + 38, 0, { z: -400 }); put(rowboat(), 222, 176, 0, { z: -300, bob: 1.7 }); put(lakeHut(), 406, 130, 0, { glow: [[16, 49, 13, 10], [53, 49, 13, 10]], halo: [[22, 54], [59, 54]] }); for (const [x, y] of [[166, 197], [190, 202], [384, 192]]) put(shoreRock(x), x, y, 1, { z: -300 });
  put(shrineArt(), 560, 170, 0, { z: -4, glow: [39, 62, 111, 134].map(x => [x + 1, 101, 13, 16]), halo: [[58, 110], [128, 110]] }); put(toriiArt(), 560, 306, 0);
  put(templeArt(), 182, 390, 0, { glow: [[8, 95, 7, 10], [185, 95, 7, 10], [75, 111, 51, 44]], halo: [[11, 100], [188, 100], [100, 133]] }); put(stallArt('#d8434a', ['#f2bd3e', '#e0583e']), 80, 474, 0, goods); put(stallArt('#3f78c8', ['#e0383a', '#fffaf0', '#c8a24a']), 282, 474, 0, goods);
  put(ramenArt(S), 456, 391, 0, { glow: [...row(4, 19, 59, 17, 9, 19), [28, 73, 56, 14], [20, 100, 44, 13], [82, 103, 7, 17], [6, 100, 8, 12], [98, 100, 8, 12]], halo: [[10, 106], [102, 106], [42, 108]] }); put(vendingArt(), 614, 390, 1, { glow: [[5, 6, 17, 41], [30, 6, 17, 41]], halo: [[14, 36], [38, 36]] });
  const flats = flatsArt(false); put(flats, 673, 391, 0, { lit: flatsArt(true), glow: [...[0, 1, 2].flatMap(r => [0, 1, 2, 3].filter(i => hash(i, r) > .35).map(i => [37 + i * 9 - (i >> 1), 68 + r * 23, 7, 11])), [14, 136, 68, 11], [47, 150, 26, 9]], halo: [[30, 142], [64, 142]] }); put(busStopArt(), 360, 280, 0, { glow: [[2, 25, 56, 13]], halo: [[30, 32]] });
  JLAMPS.forEach(([x, y]) => put(lanternArt(), x, y, 1, { glow: [[9, 15, 8, 7]], halo: [[13, 19]] })); JTREES.forEach(([x, y, w, h], i) => put(sakura(w, h, i + 3, S, i), x, y, 0, { sway: 1 }));
  return place;
}
// Sunset and night. Each picture is painted once, the first time it is needed, and then faded in over the daytime one.
const PINK_WATER = ['#7a5c9c', '#b87ca4', '#f4a898', '#ffe4b4'];
const HOURS = {
  dusk: { sky: ['#54489c', '#ffb47c'], cloud: ['#ffe2c0', '#fca48c', '#b06c9c'], tint: ['#f4b0c4', '#ffccac'], glow: .5 },
  night: { sky: ['#10163e', '#45589c'], cloud: ['#7480b4', '#56639c', '#3a4880'], tint: ['#5c64ac', '#5a5aa0'], glow: 1 },
};
// Shade a picture for that hour, and leave its lamps and windows lit
function shade(img, hour, lit, glow = [], top = 0) {
  const H = HOURS[hour], g = sheet(img.width, img.height), all = [0, 0, img.width, img.height]; g.drawImage(img, 0, 0);
  const t = g.createLinearGradient(0, top, 0, top ? top + 120 : 1); t.addColorStop(0, top ? H.tint[0] : H.tint[1]); t.addColorStop(1, H.tint[1]);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = t; g.fillRect(...all); g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-over';
  for (const [x, y, w, h] of glow) { g.globalAlpha = H.glow; g.drawImage(lit || img, x, y, w, h, x, y, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = H.glow * .2; box(g, x, y, w, h, '#ffc25a'); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = 1; return g.canvas;
}
const shaded = new WeakMap();
function hourPic(p, img, hour) { let s = shaded.get(img); if (!s) shaded.set(img, s = {}); return s[hour] ||= shade(img, hour, p.lit, p.glow); }
// The sky for one hour, w wide and h high. sun is where the sun or the moon stands.
function skyPic(S, hour, w, h, sun) {
  const g = sheet(w, h), H = HOURS[hour]; jSky(g, w, h, H || S); if (!H) return g.canvas; const [x, y] = sun;
  if (hour === 'dusk') { g.globalAlpha = .22; oval(g, x, y, 34, 34, '#ffe9a0'); g.globalAlpha = .3; oval(g, x, y, 25, 25, '#ffe9a0'); g.globalAlpha = 1; oval(g, x, y, 17, 17, '#fff0b8'); return g.canvas; }
  for (let i = 0; i < w * h / 900; i++) { const X = hash(i, 201) * w | 0, Y = hash(i, 202) ** 1.4 * h * .9 | 0; if (i % 9) box(g, X, Y, 1, 1, i % 3 ? '#aab8e8' : '#fff6dc'); else { box(g, X - 1, Y, 3, 1, '#c8d4fa'); box(g, X, Y - 1, 1, 3, '#c8d4fa'); box(g, X, Y, 1, 1, '#ffffff'); } }
  g.globalAlpha = .1; oval(g, x, y, 24, 24, '#dce6ff'); g.globalAlpha = .14; oval(g, x, y, 18, 18, '#dce6ff'); g.globalAlpha = 1; oval(g, x, y, 12, 12, '#fff8e0'); oval(g, x - 4, y - 3, 3, 3, '#e4dcc4'); oval(g, x + 4, y + 3, 2, 2, '#e4dcc4'); oval(g, x + 2, y - 6, 1, 1, '#e4dcc4'); return g.canvas;
}
// The land after hours
function hourLand(place, hour) {
  return shade(place.floor, hour, null, [], 24);
}
// Water that moves, the same ripples as the sea at home but in this country's own colours. It lies under the land and shows through wherever the land leaves a hole.
const rippleTiles = {};
function ripples(W, hour, f) {
  const key = [W[0], hour, f].join(); if (rippleTiles[key]) return rippleTiles[key];
  const tint = W => [mix(W[0], W[1], .45), W[0], mix(W[1], W[2], .3), mix(W[1], W[2], .75), W[3]]; let c = waterTile(f, tint(W));
  if (hour !== 'day') c = shade(c, hour); if (hour === 'dusk') { const g = c.getContext('2d'); g.globalAlpha = .78; g.drawImage(waterTile(f, tint(PINK_WATER)), 0, 0); }
  return rippleTiles[key] = c;
}
function runWater(g, place, cx, cy, hours, t) {
  const f = Math.floor(t * 7) % 12; g.save(); g.beginPath(); for (const [x, y, w, h] of place.pools) g.rect(x - cx, y - cy, w, h); g.clip();
  for (const [hour, a] of hours) { g.globalAlpha = a; const c = ripples(place.S.water, hour, f); for (const [x, y, w, h] of place.pools) for (let Y = y - y % 96; Y < y + h; Y += 96) for (let X = x - x % 96; X < x + w; X += 96) if (X + 96 > cx && Y + 96 > cy) g.drawImage(c, X - cx, Y - cy); if (place.mirror) g.drawImage(place.mirror(place, hour, f), LAKE[0] - cx, LAKE[1] + JY - cy); }
  g.globalAlpha = 1; place.swim?.(g, cx, cy, t, hours); g.restore();
}
// How birds get about, here and at home: a short trip to somewhere near, then a rest
function amble(c, dt) {
  const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); c.moving = false;
  if (d < 1) { if ((c.rest -= dt) < 0) { const rnd = r => (Math.random() * 2 - 1) * r, x = c.hx + rnd(c.r), y = c.hy + rnd(c.r) * .4; if (c.ok(x, y)) { c.tx = x; c.ty = y; c.rest = 1 + Math.random() * 3; } } return; }
  c.x += dx / d * c.v * dt; c.y += dy / d * c.v * dt; c.moving = true; if (c.kind !== 'crab') c.flip = dx < 0;
}
function outdoors(g, place, cx, cy, du, ni, t) {
  const { S, w: W, h: H, high: SH } = place, hours = [['day', 1], ['dusk', du], ['night', ni]].filter(h => h[1] > 0); g.save(); g.beginPath(); g.rect(-cx, Math.min(0, -cy), W, H + Math.max(0, -cy)); g.clip();
  // on a tall screen the sky goes on above the top of the map
  for (const [hour, a] of hours) { g.globalAlpha = a; const sky = place.sky[hour] ||= skyPic(S, hour, W, SH, hour === 'dusk' ? place.sun : place.moon); if (cy < 0) box(g, -cx, 0, W, -cy, (HOURS[hour] || S).sky[0]); g.drawImage(sky, -cx, -cy); }
  for (const c of place.clouds) {
    const wide = c.w * 1.5 | 0, high = c.w * .6 | 0, x = Math.round((c.x + wide / 2 + t * c.pace) % (W + wide) - wide);
    for (const [hour, a] of hours) { g.globalAlpha = a; c.pics[hour] ||= (() => { const s = sheet(wide, high + 8); cloud(s, wide >> 1, high, c.w, c.k, (HOURS[hour] || S).cloud, c.kind); return s.canvas; })(); g.drawImage(c.pics[hour], x - cx, c.y - high - cy); }
  }
  if (place.pools) runWater(g, place, cx, cy, hours, t);
  for (const [hour, a] of hours) { g.globalAlpha = a; g.drawImage(hour === 'day' ? place.floor : place.land[hour] ||= hourLand(place, hour), -cx, -cy); }
  g.restore();
}

// A dry summer evening: fireworks over the hills and fireflies in the grass, once the sun is going down
function japanNight(g, cx, cy, t) {
  if (tripSeason !== 'summer') return; const S = SEASONS.summer;
  for (let i = 0; i < 3; i++) { const q = t * .45 + i * .37, n = Math.floor(q), p = q - n, x = 60 + hash(i, n) * 620 - cx | 0, y = 24 + hash(n, i + 7) * 70 - cy | 0, c = ['#ffd23e', '#ff6a8a', '#6fe0f0', '#a0f080'][(n + i) % 4];
    if (p < .2) box(g, x, y + Math.round((.2 - p) * 260), 2, 5, '#fff4c0'); else { g.globalAlpha = 1 - (p - .2) / .8; for (let k = 0; k < 18; k++) { const a = k * .349, r = (p - .2) * (k % 2 ? 62 : 44); box(g, Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r + p * p * 14), 2, 2, c); } g.globalAlpha = 1; } }
  for (let i = 0; i < 24; i++) if (Math.sin(t * 2 + i * 1.7) > 0) box(g, hash(i, 61) * JW - cx + Math.sin(t + i) * 9 | 0, 310 + hash(i, 62) * 290 - cy + Math.cos(t * .7 + i) * 7 | 0, 2, 2, S.bits[i & 1]);
}
// What comes down instead of rain: petals in spring, leaves in autumn, snow in winter
function japanAir(g, cx, cy, vw, vh, t) {
  const S = SEASONS[tripSeason], snow = tripSeason === 'winter', leaf = tripSeason === 'autumn', wrap = (v, m) => ((v % m) + m) % m, tones = leaf ? [...S.bits, '#eca636'] : S.bits;
  for (let i = 0; i < (snow ? 170 : leaf ? 90 : 110); i++) {
    const x = wrap(hash(i, 71) * 900 + Math.sin(t * 1.3 + i) * 12 - t * (snow ? 3 : 14) - cx, vw + 20) - 10 | 0, y = wrap(hash(i, 72) * 700 + t * (snow ? 22 + i % 5 * 4 : leaf ? 20 + i % 5 * 5 : 14 + i % 5 * 4) - cy, vh + 20) - 10 | 0, turn = Math.floor(t * 3 + i) & 1, c = tones[i % tones.length];
    if (snow) { const q = i % 4 ? 2 : 3; box(g, x + 1, y + 1, q, q, '#8aa8d088'); box(g, x, y, q, q, c); } else if (leaf) { box(g, x, y, turn ? 5 : 3, turn ? 2 : 4, c); box(g, x + (turn ? 5 : 1), y + (turn ? 1 : 4), 1, 1, dk(c, .4)); } else { box(g, x, y, turn ? 4 : 3, turn ? 2 : 3, c); box(g, x, y, 1, 1, '#fff0f6'); }
  }
}

// The backdrop for a Fuji photo, in the booth or by the lake. It is painted once for each season.
const fujiViews = {};
function fujiBackdrop(g) { g.drawImage(fujiViews[tripSeason + skyHour] ||= fujiView(SEASONS[tripSeason], skyHour), 0, 0); }
function fujiView(S, hour) {
  const back = sheet(240, 190), g = sheet(240, 190), W = S.water, C = (HOURS[hour] || S).cloud; back.drawImage(skyPic(S, hour || 'day', 240, 132, hour === 'dusk' ? [40, 62] : [206, 26]), 0, 0); cloud(back, 52, 74, 80, 2, C); cloud(back, 196, 62, 90, 4, C); hills(g, 240, 131, [[60, 30, 60], [190, 34, 60]], S.hills[0], 3); hills(g, 240, 131, [[10, 34, 70], [236, 36, 70]], S.hills[1], 5); fuji(g, 124, 130, 142, 90, S); shoreBush(g, 240, 131, 14, S.shrub, 21);
  for (let y = 130; y < 154; y++) for (let x = 0; x < 240; x += 2) { const v = (y - 130) / 24 * 1.5 + (haze(x * .05, y * .32, 5) - .5) * 1.1; box(g, x, y, 2, 1, v < .45 ? W[0] : v < 1.05 ? W[1] : mix(W[1], W[2], .55)); } for (let i = 0; i < 34; i++) box(g, 124 + (hash(i, 81) + hash(i, 84) - 1) * 70 | 0, 132 + hash(i, 82) * 19 | 0, 4 + i % 9, 1, W[3]);
  box(g, 0, 153, 240, 37, S.grass); for (let i = 0; i < 110; i++) { const x = hash(i, 83) * 238 | 0, h = i < 60 ? 4 : 2; box(g, x, i < 60 ? 154 - h + i % 3 : 158 + hash(i, 84) * 28 | 0, 1, h, i % 3 ? S.blade : lt(S.grass, .3)); }
  g.drawImage(sakura(150, 138, 4, S, 0), -78, 26); g.drawImage(sakura(140, 128, 3, S, 1), 170, 36); for (let i = 0; i < 26; i++) box(g, hash(i, 86) * 236 | 0, 40 + hash(i, 87) * 146 | 0, 2, 1 + (i & 1), S.bits[i & 1]);
  back.drawImage(hour ? shade(g.canvas, hour) : g.canvas, 0, 0); return back.canvas;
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

/* ---------- Places you can fly to ---------- */

// Everything the passport, the map and the missions need to know about each country. More are added in files of their own.
// signs: the red signs on its map, as [sign, x, y, where it walks you, how to say it]. stops: where to go for each stamp.
const LANDS = {
  japan: {
    name: 'Japan', short: 'Japan', marks: LANDMARKS, inks: STAMP_INK, art: stampArt, keepsakes: SOUVENIRS, hint: 'Look for the stalls by the temple gate.', home: 'busstop', gaze: 520, k: .77,
    signs: [['MT FUJI', 300, 82, 'fuji', 'Mount Fuji'], ['HUT', 406, 168, 'hut', 'the hut'], ['TORII', 560, 300, 'shrine', 'the torii path and its shrine'], ['TEMPLE', 182, 400, 'gate', 'the temple gate and its stalls'],
      ['RAMEN', 456, 420, 'ramen', 'the ramen shop'], ['DRINKS', 612, 470, 'vending', 'the vending machines'], ['AIRPORT', 356, 322, 'busstop', 'the bus stop, to fly home']],
    labels: [['LAKE', 150, 226], ['CITY', 554, 552]], stops: { fuji: 'fuji', torii: 'torii', temple: 'gate', city: 'crossing' }, chats: JCHATS,
    look: () => tripSeason, wet: (x, y) => isWater(x, y - JY), rainy: () => tripSeason === 'summer', falls: () => ({ spring: 'Falling petals', autumn: 'Falling leaves', winter: 'Snow' })[tripSeason] || 'Rain',
    air(g, cx, cy, vw, vh, t, { raining, late }) { if (!raining) { if (t && late) japanNight(g, cx, cy, t); } else if (tripSeason !== 'summer') japanAir(g, cx, cy, vw, vh, t || 9); },
  },
};

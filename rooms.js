// The places you can walk into. Each room has its own floor, walls, furniture and people.
// Room sizes are in art pixels, and 0,0 is the top left corner of the room.

const WALL_H = 64;                 // how much of the back wall you see

/* ---------- Furniture ---------- */

// A solid block with a top you can see (d deep) and a front (h tall)
function slab(g, x, y, w, d, h, c, top) {
  const t = top || lt(c, .22);
  box(g, x, y, w, d, t); box(g, x, y, w, 1, lt(t, .5)); box(g, x + w - 1, y, 1, d, dk(t, .2)); box(g, x, y + d, w, h, c); box(g, x, y + d, w, 1, dk(c, .3)); box(g, x, y + d + h - 2, w, 2, dk(c, .4));
}
const cup = (g, x, y, c = '#5a2f1c') => { box(g, x, y, 6, 4, '#ffffff'); box(g, x + 1, y, 4, 2, c); box(g, x + 6, y + 1, 1, 2, '#ffffff'); box(g, x - 1, y + 4, 8, 1, '#d5ccd0'); };

// k: 0 two cups, 1 a newspaper, 2 toast, 3 a game of dam, 4 a laptop, 5 free for you
function kopiTable(k) {
  const g = sheet(84, 62), w = '#8a5236', b = (...a) => box(g, ...a);
  // bentwood chairs: one behind, one each side
  const chair = (x, y) => { b(x, y - 14, 3, 20, w); b(x + 13, y - 14, 3, 20, w); pill(g, x, y - 16, 16, 5, 2, lt(w, .12)); b(x + 7, y - 12, 2, 12, dk(w, .1)); oval(g, x + 8, y + 3, 9, 4, dk(w, .2)); oval(g, x + 8, y + 1, 9, 4, lt(w, .26)); b(x + 1, y + 5, 2, 10, dk(w, .2)); b(x + 13, y + 5, 2, 10, dk(w, .3)); };
  if (k !== 1) chair(34, 19); chair(3, 36); chair(65, 36);
  oval(g, 42, 57, 9, 3, '#3a3048'); b(40, 38, 5, 18, '#4a4058'); b(40, 38, 1, 18, '#7a7090');
  oval(g, 42, 38, 21, 9, '#a5683c'); oval(g, 42, 35, 21, 9, '#fbf8f6'); for (let i = 0; i < 9; i++) b(28 + i * 3, 31 + (i * 5) % 8, 5, 1, '#d8d2dc');
  if (k < 5) cup(g, 30, 32); if (k === 0 || k === 2) cup(g, 49, 35, '#c08a5a'); if (k === 3) { b(35, 29, 17, 11, OUT); for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) b(36 + i * 2, 30 + j * 2, 2, 2, (i + j) & 1 ? '#8a5230' : '#f3dcb0'); for (const [x, y, c] of [[38, 31, '#d8433f'], [42, 33, '#d8433f'], [46, 37, '#33283f'], [40, 37, '#33283f']]) b(x, y, 2, 2, c); cup(g, 55, 32); } if (k === 4) { b(42, 26, 15, 10, '#4a4a66'); b(43, 27, 13, 8, '#a9b2c0'); pill(g, 39, 36, 17, 5, 1, '#c4ccd4'); b(41, 37, 13, 1, '#8a93a0'); } if (k === 5) { b(34, 32, 8, 5, '#8fd0c0'); b(36, 30, 4, 3, '#fff'); b(46, 33, 4, 5, '#d8433f'); b(47, 31, 2, 2, '#fff'); } if (k === 1) { b(38, 30, 20, 11, '#f3f0ea'); b(38, 30, 20, 1, '#fff'); b(48, 30, 1, 11, '#c9c4cc'); for (const r of [32, 34, 36, 38]) { b(40, r, 7, 1, '#8a8498'); b(50, r, 6, 1, '#8a8498'); } } if (k === 2) { oval(g, 42, 33, 6, 3, '#cfe6ea'); b(38, 30, 8, 4, '#d99a52'); b(38, 30, 8, 1, '#f6d08a'); b(39, 32, 6, 1, '#7fbc62'); }
  return finish(g, .08, .16);
}
function kopiCounter() {
  const g = sheet(164, 38), b = (...a) => box(g, ...a);
  slab(g, 2, 8, 160, 9, 19, '#a5483e', '#f6f0ea'); for (let i = 6; i < 158; i += 14) { b(i, 20, 11, 11, '#8f3a36'); b(i, 20, 11, 1, '#cf6a5c'); b(i + 1, 22, 9, 8, '#b5554a'); }
  for (const [x, c] of [[10, '#d99a52'], [25, '#f0d08a'], [40, '#c47a4a']]) { pill(g, x, 1, 11, 13, 1, '#d5ecf0'); b(x + 1, 5, 9, 8, c); for (let i = 0; i < 5; i++) b(x + 1 + i * 2, 5 + i % 2 * 3, 1, 2, dk(c, .25)); b(x, 0, 11, 2, '#d8433f'); b(x + 1, 3, 1, 9, '#fff'); }
  b(116, 2, 24, 12, '#4a4a66'); b(116, 2, 24, 1, '#7a7a98'); b(118, 4, 12, 4, '#a9d8a0'); for (let i = 0; i < 6; i++) b(131 + i % 3 * 3, 4 + (i / 3 | 0) * 4, 2, 2, '#f3f0ea'); cup(g, 66, 9); cup(g, 78, 9, '#c08a5a'); oval(g, 100, 11, 7, 3, '#fff'); b(95, 7, 10, 4, '#d99a52'); b(95, 7, 10, 1, '#f6d08a');
  return finish(g, .05, .16);
}
// Shelves of tins, packets and jars for the kedai runcit
function goods(g, x, y, w, h, seed) { for (let i = 0, k = 0; i < w - 5; k++) { const n = hash(k, seed), c = GOODS[(n * 97 | 0) % 7], t = (hash(k, seed + 2) * 3) | 0, gw = 6 + t, gh = Math.min(h, 7 + (hash(k, seed + 1) * (h - 6) | 0)), px = x + i, py = y + h - gh; box(g, px, py, gw, gh, c); box(g, px, py, 1, gh, lt(c, .5)); box(g, px + gw - 1, py, 1, gh, dk(c, .3)); if (t === 0) { box(g, px, py, gw, 1, '#e4eaf0'); box(g, px + 1, py + 3, gw - 2, Math.max(2, gh - 6), '#fff6e4'); } else if (t === 1) { box(g, px + 1, py + 2, gw - 2, 2, lt(c, .7)); box(g, px + 2, py + 5, 3, 2, '#fff0b0'); } else { box(g, px, py, gw, 2, '#d8433f'); box(g, px + 1, py + 3, gw - 2, gh - 4, lt(c, .3)); } i += gw + 1; } }
function goodsShelf(g, x, y, w, h, seed) { const c = '#5a8fa0'; slab(g, x, y, w, 6, h - 6, c); box(g, x + 3, y + 8, w - 6, h - 12, '#3a5468'); const rh = (h - 12) / 3; for (let r = 0; r < 3; r++) { const ry = Math.round(y + 8 + r * rh); goods(g, x + 5, ry + 2, w - 10, Math.round(rh - 5), seed + r * 11); box(g, x + 3, Math.round(ry + rh - 3), w - 6, 3, '#fbf3e4'); for (let i = 8; i < w - 12; i += 18) box(g, x + i, Math.round(ry + rh - 3), 8, 3, '#f6c94e'); } }
function gondola(seed) { const g = sheet(104, 56); slab(g, 2, 6, 100, 11, 36, '#5a8fa0'); box(g, 5, 20, 94, 30, '#3a5468'); for (const r of [0, 1]) { goods(g, 7, 21 + r * 15, 90, 12, seed + r * 5); box(g, 5, 33 + r * 15, 94, 2, '#fbf3e4'); } for (let i = 0; i < 7; i++) { const c = GOODS[(i + seed) % 7]; box(g, 8 + i * 13, 4, 10, 11, dk(c, .25)); box(g, 8 + i * 13, 3, 10, 9, c); box(g, 8 + i * 13, 3, 10, 1, lt(c, .5)); box(g, 10 + i * 13, 6, 6, 3, lt(c, .7)); } return finish(g, .05, .14); }
function shopCounter() {
  const g = sheet(164, 42), b = (...a) => box(g, ...a); slab(g, 2, 12, 160, 9, 19, '#3f8a96', '#fbf3e4'); for (let i = 6; i < 158; i += 19) { b(i, 24, 16, 11, '#337682'); b(i, 24, 16, 1, '#7fc4cc'); }
  [['#f2c14a', 1], ['#f090b0', 2], ['#9a4a5a', 3], ['#8fd0a0', 4]].forEach(([c], i) => { const x = 84 + i * 18; pill(g, x, 3, 14, 15, 2, '#d8eef2'); for (let k = 0; k < 9; k++) b(x + 2 + k % 3 * 3, 8 + (k / 3 | 0) * 3, 2, 2, k % 2 ? c : lt(c, .4)); b(x + 1, 1, 12, 4, '#d8433f'); b(x + 1, 1, 12, 1, '#f49a8a'); });
  oval(g, 24, 14, 12, 3, '#c4ccd4'); b(14, 15, 20, 5, '#5fae7a'); b(18, 16, 12, 3, '#e8f6d8'); for (const [x, c] of [[19, '#e0504a'], [25, '#f2b632'], [29, '#e0504a']]) oval(g, x, 11, 3, 3, c); b(48, 5, 24, 12, '#4a4a66'); b(48, 5, 24, 1, '#7a7a98'); b(50, 7, 12, 4, '#a9d8a0'); for (let i = 0; i < 6; i++) b(63 + i % 3 * 3, 7 + (i / 3 | 0) * 4, 2, 2, '#f3f0ea');
  return finish(g, .05, .16);
}
function freezer() { const g = sheet(88, 48), b = (...a) => box(g, ...a); slab(g, 2, 3, 84, 19, 23, '#eef4f8', '#d8e6ee'); b(6, 5, 76, 15, '#5fa8c4'); b(7, 6, 36, 13, '#bfe8f4'); b(45, 6, 36, 13, '#bfe8f4'); for (let i = 0; i < 10; i++) { const c = ['#f08aa8', '#8a5a3a', '#9ad48a', '#f6c94e', '#e0504a'][i % 5]; b(9 + i * 7 + (i > 4 ? 3 : 0), 8 + i % 2 * 4, 6, 5, c); b(9 + i * 7 + (i > 4 ? 3 : 0), 8 + i % 2 * 4, 6, 1, lt(c, .5)); } for (let i = 0; i < 12; i++) { b(28 - i, 6 + i, 2, 1, '#ffffff'); b(68 - i, 6 + i, 2, 1, '#ffffff'); } b(12, 27, 64, 13, '#f08aa8'); b(12, 27, 64, 1, '#fbd0dc'); sign(g, 'AIS KRIM', 44, 30, '#ffffff', '#b8506e'); return finish(g, .06, .16); }
function riceSacks() { const g = sheet(62, 48), b = (...a) => box(g, ...a); for (const [x, y, c] of [[3, 17, '#e0504a'], [31, 17, '#3e8fb0'], [17, 3, '#5ba05a']]) { pill(g, x, y, 27, 27, 3, '#efe2c4'); b(x + 2, y + 1, 23, 3, '#fff6e0'); b(x + 1, y + 9, 25, 11, c); b(x + 1, y + 9, 25, 1, lt(c, .5)); sign(g, 'RICE', x + 14, y + 11, '#fff'); b(x + 24, y + 3, 2, 22, '#c8b48c'); } return finish(g, .06, .16); }
function vegCrates() { const g = sheet(84, 44); [['#e0504a', 'round'], ['#5fa84a', 'leaf'], ['#f0903a', 'long']].forEach(([c, k], i) => { const x = 3 + i * 27; slab(g, x, 10, 25, 16, 13, '#c08a4c', '#8a5a30'); box(g, x, 31, 25, 1, '#8a5a30'); for (let n = 0; n < 11; n++) { const px = x + 4 + n % 4 * 6, py = 12 + (n / 4 | 0) * 5; if (k === 'round') { oval(g, px, py, 3, 3, c); box(g, px - 1, py - 2, 2, 1, lt(c, .6)); } else if (k === 'leaf') { oval(g, px, py - 1, 4, 3, n % 2 ? c : lt(c, .25)); box(g, px - 1, py + 1, 2, 3, '#e4f4c8'); } else { box(g, px - 2, py - 2, 3, 7, c); box(g, px - 2, py - 2, 1, 7, lt(c, .4)); box(g, px - 2, py - 5, 3, 3, '#6fb050'); } } }); return finish(g, .06, .16); }
function chiller() {
  const g = sheet(52, 86), b = (...a) => box(g, ...a); slab(g, 3, 3, 46, 9, 70, '#d8393c'); b(6, 15, 40, 9, '#fbf3e4'); sign(g, 'SEJUK', 26, 16, '#d8393c'); b(6, 26, 40, 50, '#33405e'); b(8, 28, 36, 46, '#c4ecf4');
  for (let r = 0; r < 3; r++) { for (let i = 0; i < 6; i++) { const c = GOODS[(i + r * 2) % 7]; b(10 + i * 6, 31 + r * 15, 4, 10, c); b(10 + i * 6, 31 + r * 15, 1, 10, lt(c, .5)); b(11 + i * 6, 29 + r * 15, 2, 2, '#fff'); b(10 + i * 6, 34 + r * 15, 4, 3, '#fff'); } b(8, 41 + r * 15, 36, 2, '#8ab8c8'); } for (let i = 0; i < 40; i++) b(38 - (i >> 1), 30 + i, 2, 1, '#ffffff66'); b(42, 46, 2, 12, '#f3f0ea');
  return finish(g, .06, .16);
}
function plantPot(k) { return pot(k); }

// A shelf of books. Every spine is a little different.
function spines(g, x, y, w, h, seed) { for (let i = 0, k = 0; i < w - 2; k++) { const n = hash(k, seed), sw = 3 + (n * 3 | 0), bh = Math.round(h * (.72 + hash(k, seed + 3) * .28)), c = GOODS[(n * 97 | 0) % 7]; if (n > .93) { i += 4; continue; } const r = Math.min(sw, w - i); box(g, x + i, y + h - bh, r, bh, c); box(g, x + i, y + h - bh, 1, bh, lt(c, .4)); box(g, x + i + r - 1, y + h - bh, 1, bh, dk(c, .3)); box(g, x + i, y + h - bh + 2, r, 1, lt(c, .7)); if (bh > 8) box(g, x + i + 1, y + h - 4, Math.max(1, r - 2), 1, lt(c, .6)); i += sw; } }
function tallShelf(g, x, y, w, h, seed) {
  const c = '#8a5a3c'; slab(g, x, y, w, 6, h - 6, c); box(g, x + 3, y + 8, w - 6, h - 12, '#4a2f28');
  const rows = 4, rh = (h - 12) / rows; for (let r = 0; r < rows; r++) { const ry = Math.round(y + 8 + r * rh); for (let s = 0, sw = (w - 6) / 2; s < 2; s++) spines(g, Math.round(x + 4 + s * sw), ry + 2, Math.round(sw - 3), Math.round(rh - 4), seed + r * 7 + s); box(g, x + 3, Math.round(ry + rh - 2), w - 6, 2, lt(c, .16)); } box(g, x + (w >> 1) - 1, y + 8, 3, h - 12, c);
}
function lowShelf(seed) { const g = sheet(104, 52); slab(g, 2, 4, 100, 12, 34, '#9a6644'); box(g, 5, 19, 94, 28, '#4a2f28'); for (const r of [0, 1]) { spines(g, 6, 20 + r * 14, 44, 11, seed + r); spines(g, 54, 20 + r * 14, 44, 11, seed + r + 5); box(g, 5, 31 + r * 14, 94, 2, '#b57e58'); } box(g, 51, 19, 2, 28, '#9a6644'); for (const [x, c] of [[12, '#e0503f'], [34, '#3e8fb0'], [70, '#f2b632']]) { box(g, x, 5, 13, 9, dk(c, .3)); box(g, x, 4, 13, 8, c); box(g, x + 2, 6, 9, 1, lt(c, .7)); box(g, x + 4, 8, 5, 2, lt(c, .5)); } return finish(g, .05, .14); }
function bookTable() { const g = sheet(68, 44), b = (...a) => box(g, ...a); slab(g, 3, 8, 62, 17, 5, '#b57e58'); for (const x of [5, 59]) { b(x, 30, 4, 11, '#8a5a3c'); } b(3, 28, 62, 3, dk('#b57e58', .2)); [[8, '#e0503f', 3], [24, '#5ba05a', 2], [40, '#a34d8f', 4]].forEach(([x, c, n]) => { for (let i = 0; i < n; i++) { b(x + i % 2, 18 - i * 3, 14, 3, i % 2 ? '#f3f0ea' : dk(c, .2)); } b(x, 10 - n * 3 + 3, 14, 9, dk(c, .3)); b(x, 9 - n * 3 + 3, 14, 9, c); b(x + 2, 11 - n * 3 + 3, 10, 1, lt(c, .7)); b(x + 4, 13 - n * 3 + 3, 6, 3, lt(c, .5)); }); b(56, 12, 6, 9, '#fbf3e4'); return finish(g, .06, .16); }
function desk(w, c) { const g = sheet(w + 4, 38), b = (...a) => box(g, ...a); slab(g, 2, 8, w, 9, 19, c); for (let i = 5; i < w - 10; i += 20) { b(i, 20, 17, 11, dk(c, .16)); b(i, 20, 17, 1, lt(c, .2)); } b(w - 32, 1, 22, 13, '#4a4a66'); b(w - 32, 1, 22, 1, '#7a7a98'); b(w - 30, 3, 11, 5, '#a9d8a0'); for (let i = 0; i < 6; i++) b(w - 17 + i % 3 * 2, 4 + (i / 3 | 0) * 3, 1, 2, '#f3f0ea'); b(10, 9, 14, 6, '#3e8fb0'); b(10, 6, 14, 7, '#5ab0d0'); b(12, 8, 9, 1, '#e4f6fa'); b(32, 6, 6, 8, '#e0a040'); b(33, 2, 1, 5, '#d8433f'); b(35, 1, 1, 6, '#3e8fb0'); return finish(g, .05, .16); }
function armchair(c) { const g = sheet(50, 52), b = (...a) => box(g, ...a); pill(g, 6, 3, 38, 28, 5, dk(c, .1)); pill(g, 8, 4, 34, 20, 4, lt(c, .12)); pill(g, 10, 22, 30, 16, 3, lt(c, .3)); b(12, 24, 26, 1, lt(c, .6)); for (const x of [3, 37]) { pill(g, x, 17, 10, 26, 3, c); pill(g, x + 1, 17, 8, 13, 3, lt(c, .24)); } b(12, 37, 26, 8, dk(c, .18)); for (const x of [6, 40]) b(x, 44, 4, 5, '#5a3a2c'); pill(g, 17, 14, 16, 12, 2, '#f6d06a'); b(19, 17, 12, 1, '#e8953a'); b(19, 21, 12, 1, '#e8953a'); return finish(g, .08, .16); }
function beanbag(c) { const g = sheet(40, 32); oval(g, 20, 19, 17, 10, dk(c, .16)); oval(g, 20, 16, 16, 9, c); oval(g, 18, 13, 11, 6, lt(c, .28)); box(g, 18, 6, 4, 3, dk(c, .2)); return finish(g, .1, .2); }
function floorLamp() { const g = sheet(30, 72), b = (...a) => box(g, ...a); oval(g, 15, 66, 8, 3, '#4a4a66'); b(14, 20, 2, 45, '#6a6a88'); for (let i = 0; i < 16; i++) { const h = 7 + (i * .4 | 0); b(15 - h, 5 + i, h * 2, 1, i < 2 ? '#fff6d0' : '#ffe09a'); } oval(g, 15, 5, 7, 2, '#fffbe8'); b(3, 20, 25, 1, '#e0a850'); return finish(g, .05, .1); }
function globe() { const g = sheet(30, 44), b = (...a) => box(g, ...a); b(13, 26, 4, 10, '#8a5a3c'); oval(g, 15, 38, 9, 3, '#8a5a3c'); oval(g, 15, 15, 11, 11, '#4a98c0'); for (const [x, y, w, h] of [[8, 9, 7, 5], [10, 14, 4, 6], [18, 12, 6, 7], [16, 7, 4, 3]]) pill(g, x, y, w, h, 1, '#7fb95a'); b(9, 8, 4, 2, '#c4ecf6'); return finish(g, .1, .24); }

function sofaBack(c) { const g = sheet(104, 48), b = (...a) => box(g, ...a); pill(g, 8, 3, 88, 18, 4, lt(c, .3)); for (const x of [12, 40, 68]) { pill(g, x, 2, 25, 12, 3, lt(c, .45)); } pill(g, 4, 10, 96, 32, 4, c); b(8, 12, 88, 2, lt(c, .5)); for (let x = 10; x < 94; x += 6) b(x, 18, 1, 21, dk(c, .14)); for (const x of [2, 90]) { pill(g, x, 5, 12, 34, 4, lt(c, .12)); } for (const x of [8, 90]) b(x, 41, 5, 4, '#5a3a2c'); return finish(g, .08, .18); }
function coffeeTable() { const g = sheet(66, 38), b = (...a) => box(g, ...a); for (const x of [6, 56]) b(x, 20, 4, 14, '#7a4a30'); pill(g, 2, 6, 62, 18, 2, '#a5683c'); pill(g, 3, 6, 60, 15, 2, '#c98a5a'); b(5, 7, 54, 1, '#f0c090'); pill(g, 24, 9, 20, 8, 1, '#fff6ea'); b(26, 10, 16, 1, '#f08aa4'); cup(g, 11, 10, '#c08a5a'); b(48, 9, 11, 7, '#3e8fb0'); b(48, 9, 11, 1, '#8fd0e4'); return finish(g, .06, .16); }
function tv(f) {
  const g = sheet(92, 66), b = (...a) => box(g, ...a); slab(g, 2, 36, 88, 9, 18, '#8a5a3c'); for (const x of [6, 49]) { b(x, 48, 37, 13, '#6f4630'); b(x, 48, 37, 1, '#b57e58'); b(x + 17, 53, 3, 2, '#f2c14a'); }
  b(20, 3, 52, 36, '#33283f'); b(23, 6, 46, 29, '#7fc4e0'); b(23, 24, 46, 11, '#7fb95a'); b(26 + f * 4, 10, 12, 4, '#fff'); b(52 - f * 3, 8, 9, 3, '#fff'); b(40 + f * 3, 18, 8, 10, '#e0504a'); b(41 + f * 3, 14, 6, 5, '#e8b78a'); b(40 + f * 3, 28, 3, 4, '#33283f'); b(45 + f * 3 - f % 2, 28, 3, 4, '#33283f'); b(24, 7, 14, 1, '#d8f4fc'); b(42, 39, 8, 3, '#33283f');
  b(6, 28, 9, 10, '#f3ead8'); b(7, 29, 7, 7, '#9ac4a8'); oval(g, 81, 34, 5, 4, '#c0603e'); b(78, 24, 2, 8, '#5f9f50'); b(82, 22, 2, 10, '#7cbc6c'); return finish(g, .05, .14);
}
function fishTank(f) { const g = sheet(56, 62), b = (...a) => box(g, ...a); slab(g, 3, 32, 50, 7, 20, '#7a4a34'); b(5, 8, 46, 28, '#33405e'); b(7, 10, 42, 24, '#5fc0dc'); b(7, 10, 42, 3, '#a9e8f4'); b(7, 30, 42, 4, '#e8cf9a'); for (const [x, h] of [[11, 12], [15, 8], [41, 13], [37, 7]]) b(x + (f & 1), 30 - h, 2, h, '#4f9a50'); [['#f4803a', 14, 16, 1], ['#ffd75a', 30, 22, -1], ['#f08ab0', 22, 26, 1]].forEach(([c, x, y, d], i) => { const p = x + Math.round(Math.sin(f / 8 * 6.28 + i * 2) * 7); b(p, y, 6, 3, c); b(d > 0 ? p - 2 : p + 6, y - 1 + f % 2, 2, 4, lt(c, .3)); b(d > 0 ? p + 4 : p + 1, y, 1, 1, OUT); }); for (let i = 0; i < 3; i++) b(33, 28 - (f * 2 + i * 6) % 17, 2, 2, '#e4fafe'); for (let i = 0; i < 16; i++) b(20 - (i >> 1), 12 + i, 1, 1, '#ffffff88'); b(4, 5, 48, 4, '#33283f'); return finish(g, .05, .12); }
function standFan(f) { const g = sheet(38, 66), b = (...a) => box(g, ...a); oval(g, 19, 59, 10, 4, '#4a86a8'); b(17, 30, 4, 28, '#dfe3ea'); oval(g, 19, 18, 15, 15, '#8a93a8'); oval(g, 19, 18, 13, 13, '#e8eef4'); for (let k = 0; k < 3; k++) for (let i = 2; i < 12; i++) { const a = k * 2.094 + f * .7; oval(g, Math.round(19 + Math.cos(a) * i), Math.round(18 + Math.sin(a) * i), 2, 2, '#7fc0dc'); } oval(g, 19, 18, 3, 3, '#4a86a8'); return finish(g, .06, .16); }
function dining() {
  const g = sheet(112, 74), b = (...a) => box(g, ...a), w = '#9a6040', chair = (x, y) => { pill(g, x, y, 20, 12, 2, lt(w, .1)); b(x + 3, y + 3, 14, 6, dk(w, .3)); b(x + 9, y + 2, 2, 9, lt(w, .1)); b(x + 1, y + 10, 3, 14, w); b(x + 16, y + 10, 3, 14, dk(w, .2)); };
  chair(26, 3); chair(66, 3); for (const x of [14, 94]) b(x, 38, 5, 26, dk(w, .2)); pill(g, 8, 16, 96, 32, 3, dk(w, .1)); pill(g, 9, 15, 94, 27, 3, '#c98a5a'); for (let i = 20; i < 41; i += 5) b(12, i, 88, 1, '#b57848'); for (let i = 0; i < 90; i += 6) b(11 + i, 24 + (i / 6 % 2) * 2, 5, 6, i / 6 % 2 ? '#fbf3e4' : '#e88aa0');
  // tudung saji: a woven cover keeping the food safe
  for (let y = -13; y <= 11; y++) for (let x = -23; x <= 23; x++) { const e = Math.hypot(x / 23, y / (y < 0 ? 13 : 11)); if (e > 1) continue; const a = Math.floor((Math.atan2(y + 5, x * .5) / 6.283 + .5) * 14), k = Math.floor(e * 4), c = [['#e0504a', '#f6c94e'], ['#3f9a7a', '#f6c94e'], ['#e0504a', '#fbf3e4'], ['#3f9a7a', '#e0504a']][k % 4][(a + k) & 1]; b(56 + x, 25 + y, 1, 1, x < -8 && y < 0 ? lt(c, .2) : x > 9 || y > 7 ? dk(c, .2) : c); } b(54, 11, 4, 4, '#f6c94e');
  cup(g, 18, 30, '#c08a5a'); oval(g, 90, 32, 6, 3, '#fff'); chair(26, 48); chair(66, 48); return finish(g, .06, .16);
}
function fridge() { const g = sheet(44, 84), b = (...a) => box(g, ...a); slab(g, 3, 3, 38, 9, 68, '#a9d0cc'); b(5, 14, 34, 20, '#bfe2de'); b(5, 36, 34, 40, '#bfe2de'); b(5, 34, 34, 2, '#6f9a98'); b(34, 20, 2, 11, '#f3f6f8'); b(34, 40, 2, 16, '#f3f6f8'); b(6, 15, 1, 18, '#eafaf8'); b(6, 37, 1, 38, '#eafaf8'); for (const [x, y, c] of [[10, 42, '#e0504a'], [17, 40, '#f6c94e'], [12, 50, '#5a9ad0'], [22, 47, '#7fbc62']]) b(x, y, 4, 4, c); b(12, 57, 13, 11, '#fff'); b(14, 59, 9, 1, '#e88aa0'); b(14, 62, 7, 1, '#7fb4d8'); b(14, 64, 9, 1, '#f6c94e'); return finish(g, .06, .16); }
function bed() { const g = sheet(72, 104), b = (...a) => box(g, ...a), C = ['#e88aa0', '#f6d06a', '#7fbcc8', '#fbf3e4', '#9ac47a', '#b89ae0']; pill(g, 3, 3, 66, 20, 3, '#8a5236'); b(6, 5, 60, 2, '#c48a60'); pill(g, 5, 14, 62, 82, 3, '#fbf6ee'); for (const x of [9, 38]) { pill(g, x, 18, 25, 16, 3, '#ffffff'); b(x + 3, 30, 19, 2, '#dcd6e2'); } for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const c = C[(i * 2 + r * 3) % 6]; b(5 + i * 10.4 | 0, 40 + r * 10, 11, 10, c); b(5 + i * 10.4 | 0, 40 + r * 10, 11, 1, lt(c, .4)); b((5 + i * 10.4 | 0) + 3, 43 + r * 10, 4, 4, lt(c, .5)); } b(5, 38, 62, 4, '#ffffff'); b(5, 90, 62, 7, dk('#e88aa0', .25)); b(5, 97, 5, 4, '#6b4028'); b(62, 97, 5, 4, '#6b4028'); return finish(g, .06, .16); }
function wardrobe() { const g = sheet(64, 80), b = (...a) => box(g, ...a); slab(g, 3, 3, 58, 9, 64, '#9a6444'); for (const x of [6, 33]) { b(x, 15, 25, 54, dk('#9a6444', .18)); b(x + 2, 17, 21, 24, '#b57e58'); b(x + 2, 44, 21, 22, '#b57e58'); b(x + 2, 17, 21, 1, '#dca880'); b(x + 2, 44, 21, 1, '#dca880'); } b(29, 40, 2, 7, '#f2c14a'); b(34, 40, 2, 7, '#f2c14a'); return finish(g, .06, .16); }
function sewing() { const g = sheet(54, 54), b = (...a) => box(g, ...a); slab(g, 3, 20, 48, 9, 4, '#a56a44'); for (const x of [6, 44]) b(x, 33, 3, 17, '#33283f'); b(6, 44, 41, 2, '#33283f'); b(16, 10, 24, 5, '#33283f'); b(16, 10, 6, 14, '#33283f'); b(35, 10, 5, 10, '#33283f'); b(37, 20, 1, 4, '#c4ccd4'); b(18, 11, 14, 1, '#f2c14a'); b(12, 23, 34, 4, '#33283f'); b(26, 24, 20, 8, '#e88aa0'); b(26, 24, 20, 1, '#fbd0dc'); b(28, 7, 3, 3, '#e0504a'); return finish(g, .06, .16); }
function shoeRack() { const g = sheet(46, 30), b = (...a) => box(g, ...a); slab(g, 2, 3, 42, 6, 18, '#b57e58'); b(5, 11, 36, 7, '#5a3a30'); b(5, 20, 36, 6, '#5a3a30'); [['#e0504a', 7, 13], ['#fff', 19, 13], ['#3e8fb0', 30, 13], ['#33283f', 9, 21], ['#f2b632', 25, 21]].forEach(([c, x, y]) => { b(x, y, 4, 4, c); b(x + 5, y, 4, 4, c); }); return finish(g, .06, .16); }
/* ---------- Building a room ---------- */

function floorTiles(g, x, y, w, h, kind) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (kind === 'parquet') { for (let j = 0; j * 7 < h; j++) for (let i = -1; i * 34 < w + 34; i++) { const n = hash(i + 40, j), c = mix('#c98f5e', n > .5 ? '#b57848' : '#dca874', Math.abs(n - .5) * 1.4), px = x + i * 34 + j * 13 % 34, py = y + j * 7; box(g, px, py, 34, 7, dk(c, .3)); box(g, px, py, 33, 6, c); box(g, px, py, 33, 1, lt(c, .25)); box(g, px + 6 + n * 12 | 0, py + 3, 9, 1, dk(c, .12)); } }
  else {
    const [a, b2, d] = { mosaic: ['#f3e0c0', '#b8584a', '#4f8a7c'], cream: ['#f3e6d2', '#e4d2ba', '#d8c0a4'], mint: ['#e6f0e6', '#a9ccc0', '#8ab4aa'] }[kind], s = 18;
    for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { const px = x + i * s, py = y + j * s;
      if (kind === 'mosaic') { box(g, px, py, s, s, dk(a, .25)); box(g, px, py, s - 1, s - 1, a); for (let k = 0; k < 9; k++) { const q = k < 5 ? k : 8 - k; box(g, px + 8 - q, py + 4 + k, q * 2 + 1, 1, (i + j) % 2 ? b2 : d); } box(g, px + 7, py + 7, 3, 3, '#f6c96a'); for (const [cx, cy] of [[0, 0], [s - 4, 0], [0, s - 4], [s - 4, s - 4]]) box(g, px + cx, py + cy, 3, 3, (i + j) % 2 ? d : b2); }
      else { const c = kind === 'mint' ? ((i + j) % 2 ? a : b2) : hash(i, j) > .6 ? lt(a, .3) : a; box(g, px, py, s, s, d); box(g, px, py, s - 1, s - 1, c); box(g, px, py, s - 1, 1, lt(c, .4)); } }
  }
  g.restore();
}
function backWall(g, x, y, w, h, c, dado, kind) {
  plaster(g, x, y, w, h, c, 3); box(g, x, y, w, 5, dk(c, .3)); box(g, x, y + 5, w, 2, dk(c, .14));
  const dy = y + h - 22;
  if (kind === 'tiles') for (let r = 0; r < 4; r++) for (let i = 0; i < w; i += 7) { box(g, x + i, dy + r * 5, Math.min(6, w - i), 4, r === 0 ? '#fbf3e4' : dado); box(g, x + i, dy + r * 5, Math.min(6, w - i), 1, lt(dado, .5)); }
  else { box(g, x, dy, w, 20, dado); for (let i = 4; i < w - 8; i += 18) { box(g, x + i, dy + 4, Math.min(14, w - i), 12, dk(dado, .14)); box(g, x + i + 1, dy + 5, Math.min(12, w - i - 1), 10, lt(dado, .1)); } box(g, x, dy, w, 2, lt(dado, .5)); }
  box(g, x, y + h - 3, w, 3, dk(dado, .45));
}
function roomWindow(r, g, x, y, w, h, cloth) {
  box(g, x - 3, y - 3, w + 6, h + 6, '#8a5a3c'); box(g, x - 2, y - 2, w + 4, h + 4, '#fbf3e4'); box(g, x, y, w, h, '#a9e0f0'); box(g, x, y + h * .6 | 0, w, h - (h * .6 | 0), '#8fca7a'); oval(g, x + (w * .3 | 0), y + (h * .6 | 0), 7, 5, '#6fb060'); oval(g, x + (w * .75 | 0), y + (h * .6 | 0), 9, 6, '#7fbc68'); box(g, x + 4, y + 4, 10, 3, '#fff'); r.windows.push([x, y, w, h]);
  box(g, x + (w >> 1) - 1, y, 2, h, '#fbf3e4'); box(g, x, y + (h >> 1), w, 1, '#fbf3e4');
  if (cloth) for (const s of [0, 1]) for (let i = 0; i < 11; i++) box(g, s ? x + w + 3 - i : x - 4 + i, y - 4, 1, h + 10 - (i > 7 ? 3 : 0), i % 4 < 2 ? cloth : dk(cloth, .16)); if (cloth) { box(g, x - 7, y - 6, w + 14, 2, '#8a5a3c'); }
  box(g, x - 5, y + h + 3, w + 10, 3, '#fbf3e4'); box(g, x - 5, y + h + 6, w + 10, 1, '#a58a7a');
}

function makeRoom(id, name, w, h, exitX, look, build) {
  const r = { id, name, w, h, exit: { x: exitX, y: h - 8 }, props: [], solid: [], smoke: [], windows: [], steam: [], things: [], folk: [] }, g = sheet(w, h), top = 10 + WALL_H;
  // wall tops, back wall, floor, and the gap for the front door
  box(g, 0, 0, w, h, OUT); box(g, 1, 1, w - 2, h - 2, '#6a5472'); box(g, 1, 1, w - 2, 1, '#9a82a0'); box(g, 1, 1, 1, h - 2, '#9a82a0');
  floorTiles(g, 10, top, w - 20, h - top - 14, look.floor); backWall(g, 10, 10, w - 20, WALL_H, look.wall, look.dado, look.kind);
  g.fillStyle = '#2a1c4838'; g.fillRect(10, top, w - 20, 7); g.fillRect(10, top, 6, h - top - 14); g.fillStyle = '#2a1c4820'; g.fillRect(10, top + 7, w - 20, 5); g.fillRect(16, top, 4, h - top - 14);
  box(g, 9, h - 14, w - 18, 1, OUT); box(g, 9, 9, 1, h - 22, OUT); box(g, w - 10, 9, 1, h - 22, OUT);
  floorTiles(g, exitX - 17, h - 16, 34, 16, look.floor); box(g, exitX - 19, h - 14, 2, 14, '#fbf3e4'); box(g, exitX + 17, h - 14, 2, 14, '#fbf3e4');
  r.put = (img, x, y, o = {}) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, x, y, ...o }; r.props.push(p); if (o.solid) r.solid.push([x - o.solid[0], y - o.solid[1], o.solid[0] * 2, o.solid[1] + 1]); return p; };
  build(g, r);
  for (const p of r.props) if (p.solid) { g.fillStyle = '#2a1c4830'; g.fillRect(p.x - p.solid[0] + 3, p.y - (p.solid[1] >> 1), p.solid[0] * 2 + 2, (p.solid[1] >> 1) + 4); }
  // light falling in through the open door, and the mat
  g.fillStyle = '#fff3cf40'; for (let i = 0; i < 34; i++) g.fillRect(exitX - 14 - (i >> 1), h - i - 1, 28 + i, 1);
  box(g, exitX - 15, h - 27, 30, 13, OUT); box(g, exitX - 14, h - 26, 28, 11, look.mat); for (let i = 0; i < 28; i += 4) box(g, exitX - 14 + i, h - 26, 2, 11, dk(look.mat, .14)); box(g, exitX - 12, h - 24, 24, 1, lt(look.mat, .5)); box(g, exitX - 12, h - 18, 24, 1, lt(look.mat, .5));
  r.floor = g.canvas;
  r.mw = w >> 1; r.mh = h >> 1; r.walls = new Uint8Array(r.mw * r.mh);
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) { const x = i * 2 + 1, y = j * 2 + 1; r.walls[j * r.mw + i] = x < 18 || x > w - 18 || y < top + 6 || (y > h - 18 && Math.abs(x - exitX) > 12) ? 1 : 0; }
  for (const [x, y, sw, sh] of r.solid) for (let j = Math.max(0, y - 2 >> 1); j <= Math.min(r.mh - 1, y + sh + 2 >> 1); j++) for (let i = Math.max(0, x - 6 >> 1); i <= Math.min(r.mw - 1, x + sw + 6 >> 1); i++) r.walls[j * r.mw + i] = 1;
  return r;
}

/* ---------- The three rooms ---------- */

function makeRooms() {
  const kopi = makeRoom('kopi', 'Kedai Kopi', 440, 300, 222, { wall: '#f6dc9c', dado: '#6fb098', kind: 'tiles', floor: 'mosaic', mat: '#b8584a' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // menu board
    b(76, 14, 118, 36, '#6b4028'); b(78, 16, 114, 32, '#2f4a45'); [['KOPI', 0, 0], ['TEH', 0, 1], ['CENDOL', 0, 2], ['ROTI', 1, 0], ['KAYA', 1, 1], ['TELUR', 1, 2]].forEach(([t, c, q]) => { const x = 82 + c * 57, y = 18 + q * 10; sign(g, t, x + t.length * 3, y, '#f7e2b0'); b(x + 42, y + 2, 7, 3, '#ffc65c'); });
    b(206, 14, 22, 28, '#fff'); b(206, 14, 22, 8, '#d8433f'); sign(g, '23', 217, 26, '#d8433f'); b(208, 37, 18, 1, '#c9c0c8');
    oval(g, 246, 28, 11, 11, '#6b4028'); oval(g, 246, 28, 9, 9, '#fff'); b(246, 21, 1, 8, OUT); b(246, 28, 6, 1, OUT);
    // tins and jars above the stove
    for (const sy of [30, 48]) { for (let i = 0; i < 15; i++) { const c = GOODS[(i * 3 + sy) % 7], th = 8 + i * 5 % 5; b(272 + i * 10, sy - th, 8, th, c); b(272 + i * 10, sy - th, 1, th, lt(c, .5)); b(272 + i * 10, sy - th, 8, 1, '#d5dbe4'); b(273 + i * 10, sy - th + 3, 6, 3, lt(c, .7)); } b(268, sy, 156, 3, '#8a5a3c'); b(268, sy, 156, 1, '#c48a60'); }
    // stove and kopi pots along the wall
    slab(g, 266, 64, 162, 16, 14, '#8a93a0', '#d5dbe4'); r.solid.push([266, 64, 162, 32]);
    for (const x of [286, 316]) { oval(g, x + 7, 73, 11, 5, '#4a4a66'); b(x - 1, 73, 17, 2, '#5ab4e8'); b(x, 52, 14, 20, '#c4ccd4'); b(x, 52, 3, 20, '#f6f9fb'); b(x + 11, 52, 3, 20, '#8a93a0'); oval(g, x + 7, 52, 7, 3, '#e8eef2'); b(x + 14, 56, 5, 2, '#c4ccd4'); b(x - 3, 56, 3, 9, '#8a93a0'); r.smoke.push([x + 7, 50, 1]); }
    b(346, 60, 26, 14, '#b9402f'); b(346, 60, 26, 2, '#e88a6a'); b(350, 57, 7, 4, '#e8b878'); b(361, 57, 7, 4, '#e8b878'); for (const x of [384, 396, 408]) { b(x, 62, 9, 12, '#d5ecf0'); b(x + 1, 66, 7, 7, ['#8a5a30', '#f0c98a', '#5a3020'][x / 12 % 3 | 0]); b(x, 61, 9, 2, '#8a5a3c'); }
    r.put(kopiCounter(), 346, 148, { solid: [80, 24] }); r.solid.push([264, 80, 164, 60]);
    r.put(chiller(), 42, 110, { solid: [22, 14], box: 'chiller' }); r.put(pot(1), 252, 104, { solid: [7, 5] }); r.put(pot(0), 28, 280, { solid: [7, 5] }); r.put(pot(2), 270, 284, { solid: [7, 5] });
    const t = [0, 1, 2, 3, 4, 5].map(kopiTable), steamy = (x, y, k) => { if (k < 5) r.steam.push([x - 9, y - 30]); if (k === 0 || k === 2) r.steam.push([x + 10, y - 27]); if (k === 3) r.steam.push([x + 16, y - 30]); };
    [[64, 176, 1], [153, 176, 3], [64, 252, 5], [153, 252, 2], [316, 212, 4], [382, 270, 5]].forEach(([x, y, k]) => { r.put(t[k], x, y, { solid: [32, 20] }); steamy(x, y, k); if (k === 5) r.things.push({ id: 'table', x, y, h: 34, label: 'Sit down', hit: [x - 40, y - 56, x + 40, y + 2], spot: { x, y: y + 14 }, seat: { x: x + 31, y: y - 10, z: y + 1 } }); });
    // customers: s is the chair they sit on, -1 left and 1 right of the table
    for (const [id, name, x, y, s] of [['lim', 'Uncle Lim', 153, 176, -1], ['muthu', 'Uncle Muthu', 153, 176, 1], ['hana', 'Hana', 153, 252, -1], ['sofea', 'Sofea', 153, 252, 1], ['razak', 'Encik Razak', 316, 212, 1]]) r.folk.push({ id, name, extra: 1, x: x + s * 31, y: y - 10, z: y + 1, h: 42, sit: s, spot: { x: x + s * 18, y: y + 14 } });
    r.folk.push({ id: 'faiz', name: 'Faiz', extra: 1, x: 240, y: 176, h: 46, tray: 1, path: [[240, 172], [218, 206], [108, 210], [218, 206], [240, 172], [250, 210], [262, 246], [250, 210]] });
    r.folk.push({ id: 'uncle', name: 'Uncle', x: 330, y: 122, h: 44, spot: { x: 330, y: 160 } }, { id: 'pakabu', name: 'Pak Abu', x: 64, y: 157, h: 44, spot: { x: 64, y: 190 } });
    r.things.push({ id: 'menu', x: 134, y: 78, h: 8, hit: [76, 12, 194, 52], label: 'Read the menu', spot: { x: 134, y: 96 } }, { id: 'chiller', x: 42, y: 108, h: 80, label: 'Open the chiller', hit: [18, 24, 68, 112], spot: { x: 42, y: 122 } });
  });

  const buku = makeRoom('buku', 'Kedai Buku', 400, 290, 200, { wall: '#c4dcd0', dado: '#7fa898', floor: 'parquet', mat: '#3f8a7a' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    tallShelf(g, 16, 14, 138, 74, 1); tallShelf(g, 250, 14, 134, 74, 40); r.solid.push([14, 60, 142, 30], [248, 60, 138, 30]);
    roomWindow(r, g, 176, 20, 52, 28, '#f0b85a'); b(168, 62, 68, 14, '#a56a44'); b(168, 62, 68, 2, '#dca874'); pill(g, 172, 57, 28, 8, 2, '#e88a7a'); pill(g, 204, 57, 28, 8, 2, '#f6d06a'); r.solid.push([166, 60, 72, 18]);
    // a ladder leaning on the shelf
    for (let i = 0; i < 74; i++) { b(100 + (i >> 3), 18 + i, 2, 1, '#e8bc84'); b(118 + (i >> 3), 18 + i, 2, 1, '#c98f5e'); if (i % 10 === 5) b(102 + (i >> 3), 18 + i, 16, 2, '#e8bc84'); }
    // reading corner
    oval(g, 312, 216, 62, 36, '#a5483e'); oval(g, 312, 216, 58, 33, '#e8a07a'); oval(g, 312, 216, 48, 26, '#fbe4c4'); oval(g, 312, 216, 36, 18, '#6fa8a0'); oval(g, 312, 216, 22, 10, '#fbe4c4');
    r.put(desk(92, '#8a5a3c'), 314, 138, { solid: [46, 22] }); r.solid.push([268, 88, 116, 40]);
    const s = [lowShelf(11), lowShelf(23)]; r.put(s[0], 78, 156, { solid: [50, 18] }); r.put(s[1], 78, 216, { solid: [50, 18] }); r.put(bookTable(), 200, 162, { solid: [31, 16] });
    r.put(armchair('#5a9a8a'), 350, 212, { solid: [20, 16] }); r.put(beanbag('#e8705a'), 276, 238, { solid: [15, 9] }); r.put(floorLamp(), 380, 200, { solid: [5, 4], glow: 1 }); r.put(globe(), 32, 262, { solid: [8, 5] }); r.put(pot(1), 372, 266, { solid: [7, 5] }); r.put(pot(0), 152, 268, { solid: [7, 5] });
    b(302, 218, 14, 9, '#3e8fb0'); b(303, 219, 6, 7, '#fff'); b(309, 219, 6, 7, '#fff'); b(304, 221, 4, 1, '#8a8498'); b(310, 221, 4, 1, '#8a8498');
    r.folk.push({ id: 'aina', name: 'Kak Aina', x: 306, y: 112, h: 44, spot: { x: 306, y: 150 } });
    r.things.push({ id: 'shelf', x: 84, y: 88, h: 34, label: 'Browse the shelf', hit: [16, 12, 154, 92], spot: { x: 84, y: 102 } }, { id: 'shelf', x: 78, y: 156, h: 34, label: 'Browse the shelf', hit: [26, 104, 130, 158], spot: { x: 78, y: 170 } }, { id: 'shelf', x: 78, y: 216, h: 34, label: 'Browse the shelf', hit: [26, 172, 130, 218], spot: { x: 78, y: 230 } }, { id: 'newbooks', x: 200, y: 160, h: 36, hit: [166, 118, 234, 164], label: 'Look at the new books', spot: { x: 200, y: 176 } });
    r.folk.push({ id: 'irfan', name: 'Irfan', extra: 1, x: 276, y: 236, h: 30, spot: { x: 246, y: 240 } });
  });

  const rumah = makeRoom('rumah', "Nek Som's house", 484, 330, 176, { wall: '#bfe0d6', dado: '#fbf3e4', floor: 'cream', mat: '#e8a03a' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // kitchen and bedroom on the right
    floorTiles(g, 300, 74, 174, 86, 'mint'); floorTiles(g, 300, 208, 174, 108, 'parquet'); backWall(g, 300, 10, 174, 64, '#fbe6b8', '#7fbcc8', 'tiles');
    b(296, 158, 178, 7, '#6a5472'); b(296, 158, 178, 1, '#9a82a0'); backWall(g, 300, 165, 174, 43, '#f4cfd6', '#fbf3e4'); g.fillStyle = '#2a1c4834'; g.fillRect(300, 74, 174, 6); g.fillRect(300, 208, 174, 6); r.solid.push([296, 160, 182, 52]);
    // the wall between, with two doorways
    for (const [y0, y1] of [[1, 100], [146, 236], [282, 318]]) { b(290, y0, 10, y1 - y0, OUT); b(291, y0, 8, y1 - y0 - 1, '#6a5472'); b(291, y0, 1, y1 - y0 - 1, '#9a82a0'); r.solid.push([292, y0, 6, y1 - y0 - 2]); }
    for (const y of [100, 236]) { b(291, y - 1, 8, 18, '#e4d2ba'); b(291, y - 1, 8, 1, '#fff'); }
    // living room
    roomWindow(r, g, 34, 20, 54, 28, '#f0a07a'); for (const [x, y, w, h, c] of [[108, 18, 18, 22, '#e8c48a'], [226, 16, 24, 18, '#9ac4a8'], [256, 20, 16, 20, '#e8a0a8']]) { b(x, y, w, h, '#8a5a3c'); b(x + 2, y + 2, w - 4, h - 4, c); oval(g, x + (w >> 1), y + (h >> 1) + 1, 4, 4, '#c98a5e'); b(x + (w >> 1) - 4, y + h - 7, 9, 4, '#4a86a8'); }
    pill(g, 102, 124, 152, 82, 4, '#8a3a4a'); pill(g, 105, 127, 146, 76, 3, '#c85a5a'); pill(g, 112, 134, 132, 62, 3, '#f3d8a4'); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = 120 + i * 14, y = 140 + j * 14; b(x + 2, y, 2, 6, i + j & 1 ? '#c85a5a' : '#4f8a8a'); b(x, y + 2, 6, 2, i + j & 1 ? '#c85a5a' : '#4f8a8a'); } for (let i = 0; i < 150; i += 4) { b(103 + i, 122, 2, 3, '#f3d8a4'); b(103 + i, 205, 2, 3, '#f3d8a4'); }
    r.put(Array.from({ length: 4 }, (_, f) => tv(f)), 176, 108, { solid: [44, 20], fps: 3 }); r.put(coffeeTable(), 176, 160, { solid: [30, 14] }); r.put(sofaBack('#5a9aa8'), 176, 212, { solid: [48, 20] });
    r.put(Array.from({ length: 8 }, (_, f) => fishTank(f)), 42, 110, { solid: [25, 16], fps: 5 }); r.put([0, 1, 2].map(standFan), 262, 112, { solid: [9, 6], fps: 14 }); r.put(pot(1), 100, 100, { solid: [7, 5] });
    r.put(dining(), 72, 296, { solid: [50, 44] }); r.put(shoeRack(), 244, 312, { solid: [20, 9] }); r.put(pot(2), 276, 232, { solid: [7, 5] });
    // kitchen
    slab(g, 302, 62, 128, 16, 16, '#5a9aa8', '#fbf3e4'); for (let i = 306; i < 426; i += 24) { b(i, 80, 20, 12, '#4a8494'); b(i, 80, 20, 1, '#8fcad4'); b(i + 9, 85, 3, 2, '#f2c14a'); } r.solid.push([300, 62, 132, 34]);
    roomWindow(r, g, 340, 18, 44, 22, '#fbf3e4'); b(312, 66, 30, 9, '#4a4a66'); for (const x of [319, 334]) { oval(g, x, 70, 5, 3, '#7a7a98'); oval(g, x, 70, 2, 1, '#33283f'); } b(329, 56, 11, 13, '#e0504a'); oval(g, 334, 56, 5, 2, '#f08a7a'); b(340, 59, 4, 2, '#e0504a'); r.smoke.push([342, 58, 1]); b(360, 66, 26, 9, '#a9b8c4'); b(362, 67, 22, 6, '#7f94a4'); b(372, 58, 2, 9, '#d5dbe4'); b(372, 58, 6, 2, '#d5dbe4'); for (const [x, c] of [[398, '#e8a03a'], [408, '#7fbc62'], [418, '#e0504a']]) { b(x, 60, 7, 11, '#f3f0ea'); b(x + 1, 63, 5, 7, c); }
    r.put(fridge(), 452, 106, { solid: [19, 14], box: 'fridge' });
    // bedroom
    oval(g, 372, 278, 32, 17, '#b8789a'); oval(g, 372, 278, 28, 14, '#f0b8cc'); oval(g, 372, 278, 16, 7, '#fbe4ec');
    r.put(wardrobe(), 336, 224, { solid: [29, 12] }); r.put(sewing(), 396, 226, { solid: [24, 12] }); r.put(bed(), 436, 312, { solid: [32, 78] });
    r.folk.push({ id: 'neksom', name: 'Nek Som', x: 226, y: 236, h: 44 });
    r.things.push({ id: 'tv', x: 176, y: 106, h: 66, hit: [130, 42, 222, 110], label: 'Watch TV', spot: { x: 122, y: 122 } }, { id: 'kuih', x: 72, y: 262, h: 38, hit: [24, 230, 122, 298], label: 'Peek under the cover', spot: { x: 72, y: 240 } }, { id: 'fridge', x: 452, y: 104, h: 78, hit: [430, 22, 476, 108], label: 'Open the fridge', spot: { x: 446, y: 118 } }, { id: 'quilt', x: 420, y: 262, h: 24, hit: [402, 212, 470, 312], label: 'Look at the quilt', spot: { x: 392, y: 272 } }, { id: 'comel', x: 122, y: 162, h: 22, label: 'Pat Comel', cat: 1, spot: { x: 122, y: 178 } });
    r.solid.push([114, 156, 18, 7]);
  });
  const runcit = makeRoom('runcit', 'Kedai Runcit', 440, 300, 220, { wall: '#fbe6b4', dado: '#6fb4c4', kind: 'tiles', floor: 'cream', mat: '#3f8a96' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    goodsShelf(g, 78, 14, 84, 76, 3); goodsShelf(g, 164, 14, 84, 76, 31); r.solid.push([76, 60, 174, 32]);
    // Mak Cik's corner: packets on strings, a shelf of jars, a small fan and a calendar
    for (let i = 0; i < 9; i++) { const x = 270 + i * 12; b(x + 3, 10, 1, 40, '#8a5a3c'); for (let k = 0; k < 4; k++) { const c = GOODS[(i + k * 2) % 7]; b(x, 16 + k * 9, 8, 7, c); b(x, 16 + k * 9, 8, 1, lt(c, .5)); b(x + 2, 19 + k * 9, 4, 2, lt(c, .7)); } }
    b(388, 14, 24, 30, '#fff'); b(388, 14, 24, 8, '#3f8a96'); sign(g, '23', 400, 27, '#3f8a96'); slab(g, 266, 64, 162, 14, 16, '#5a8fa0', '#e8f0f2'); goods(g, 270, 52, 100, 16, 71); goods(g, 270, 80, 154, 12, 90); r.solid.push([266, 64, 162, 32], [264, 80, 164, 60]);
    r.put(shopCounter(), 346, 148, { solid: [80, 24] }); r.put(chiller(), 42, 110, { solid: [22, 14], box: 'chiller' });
    const s = [gondola(2), gondola(6)]; r.put(s[0], 92, 172, { solid: [50, 20] }); r.put(s[1], 92, 240, { solid: [50, 20] });
    r.put(freezer(), 344, 214, { solid: [42, 24] }); r.put(vegCrates(), 344, 274, { solid: [40, 20] }); r.put(riceSacks(), 176, 168, { solid: [28, 18] }); r.put(pot(1), 412, 246, { solid: [7, 5] }); r.put(crates(), 170, 280, { solid: [17, 6] });
    r.folk.push({ id: 'makcik', name: 'Mak Cik', x: 312, y: 122, h: 44, spot: { x: 312, y: 160 } }, { id: 'zati', name: 'Zati', extra: 1, x: 120, y: 118, h: 44, up: 1 }, { id: 'johan', name: 'Johan', extra: 1, x: 402, y: 162, h: 32, up: 1, spot: { x: 404, y: 178 } });
    r.things.push({ id: 'snacks', x: 368, y: 146, h: 34, label: 'Pick a snack', hit: [342, 104, 424, 150], spot: { x: 368, y: 160 } }, { id: 'chiller', x: 42, y: 108, h: 80, label: 'Open the chiller', hit: [18, 24, 68, 112], spot: { x: 42, y: 122 } }, { id: 'freezer', x: 344, y: 212, h: 38, label: 'Look in the freezer', hit: [300, 168, 388, 216], spot: { x: 344, y: 228 } }, { id: 'goods', x: 92, y: 172, h: 48, label: 'Look at the shelf', hit: [40, 118, 144, 174], spot: { x: 92, y: 186 } });
  });
  return { kopi, buku, rumah, runcit };
}

// Where each front door is out in the town, and which room is behind it
const DOORS = [
  { room: 'kopi', x: 288, y: 668, h: 36, label: 'Go inside Kedai Kopi' },
  { room: 'buku', x: 744, y: 200, h: 36, label: 'Go inside Kedai Buku' },
  { room: 'runcit', x: 412, y: 200, h: 36, label: 'Go inside Kedai Runcit' },
  { room: 'rumah', x: 1675, y: 180, h: 40, label: 'Knock on the door' },
];

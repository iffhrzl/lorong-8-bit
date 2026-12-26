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
// One row of a shelf. Shops line up two or three of the same thing, so this does too.
function goods(g, x, y, w, h, seed) {
  for (let i = 0, k = 0; ; k++) {
    const n = hash(k, seed), c = GOODS[(n * 97 | 0) % 7], kind = hash(k, seed + 2) * 6 | 0, gw = [6, 5, 8, 7, 6, 9][kind], gh = Math.min(h, [9, 13, 10, 12, 8, 7][kind] - (hash(k, seed + 3) * 2 | 0)), many = 2 + (hash(k, seed + 1) * 2 | 0);
    for (let m = 0; m < many; m++) {
      if (i + gw > w) return; const px = x + i, py = y + h - gh, b = (dx, dy, bw, bh, q) => box(g, px + dx, py + dy, bw, bh, q); i += gw + (m === many - 1 ? 2 : kind === 3 ? 0 : 1);
      if (kind === 0) { b(0, 0, 6, gh, c); b(0, 0, 6, 1, '#eef3f8'); b(0, gh - 1, 6, 1, '#9aa6b6'); b(1, 1, 1, gh - 2, lt(c, .55)); b(4, 1, 2, gh - 2, dk(c, .22)); b(1, 3, 4, 2, '#fff6e4'); }          // tin
      else if (kind === 1) { b(1, 3, 3, 2, c); b(0, 5, 5, gh - 5, c); b(1, 1, 3, 2, k % 2 ? '#fbf3e4' : '#d8433f'); b(0, 5, 1, gh - 5, lt(c, .6)); b(4, 5, 1, gh - 5, dk(c, .34)); b(0, 7, 5, 3, '#fff6e4'); b(1, 8, 3, 1, dk(c, .1)); }                  // bottle
      else if (kind === 2) { b(0, 0, 8, gh, c); b(0, 0, 8, 1, lt(c, .6)); b(6, 1, 2, gh - 1, dk(c, .24)); b(1, 2, 4, 2, '#fff6e4'); b(1, 5, 4, 3, lt(c, .7)); b(2, 6, 2, 1, dk(c, .3)); }                       // box
      else if (kind === 3) { b(0, 1, 7, gh - 1, c); for (let q = 0; q < 7; q += 2) b(q, 0, 1, 1, lt(c, .3)); b(0, 1, 1, gh - 1, lt(c, .5)); b(5, 1, 2, gh - 1, dk(c, .18)); b(1, 3, 5, 3, '#ffe9a0'); b(2, 7, 3, 3, lt(c, .75)); }              // packet
      else if (kind === 4) { b(0, 2, 6, gh - 2, '#d8eef2'); b(1, 3, 5, gh - 4, c); b(0, 0, 6, 2, '#e0a040'); b(0, 0, 6, 1, '#fbe0a0'); b(1, 3, 1, gh - 4, '#ffffff'); }                                    // jar
      else { b(0, 1, 9, gh - 1, c); b(0, 1, 9, 1, lt(c, .5)); b(1, 0, 7, 1, lt(c, .7)); b(1, 3, 7, 2, '#fff6e4'); b(7, 2, 2, gh - 2, dk(c, .2)); }                                           // tub
    }
  }
}
function goodsShelf(g, x, y, w, h, seed) { const c = '#5a8fa0'; slab(g, x, y, w, 6, h - 6, c); box(g, x + 3, y + 8, w - 6, h - 12, '#3a5468'); const rh = (h - 12) / 3; for (let r = 0; r < 3; r++) { const ry = Math.round(y + 8 + r * rh); goods(g, x + 5, ry + 2, w - 10, Math.round(rh - 5), seed + r * 11); box(g, x + 3, Math.round(ry + rh - 3), w - 6, 3, '#fbf3e4'); for (let i = 8; i < w - 12; i += 18) box(g, x + i, Math.round(ry + rh - 3), 8, 3, '#f6c94e'); } }
// The shelves in the middle of the shop. kind 0 has bread on top, kind 1 has bottles and jars.
function gondola(seed, kind) {
  const g = sheet(104, 64), b = (...a) => box(g, ...a), c = '#5a8fa0'; slab(g, 2, 14, 100, 11, 36, c); b(5, 28, 94, 30, '#3a5468'); for (const r of [0, 1]) { goods(g, 7, 29 + r * 15, 90, 12, seed + r * 5); b(5, 41 + r * 15, 94, 2, '#fbf3e4'); for (let i = 9; i < 90; i += 17) b(i, 41 + r * 15, 8, 2, '#f6c94e'); }
  if (!kind) for (const [x, k] of [[5, 0], [37, 1], [69, 0]]) part(g, (s, q) => {   // baskets of bread and buns
    if (k) for (let i = 0; i < 7; i++) { orb(s, x + 5 + i * 3 + i % 2, 10 + i % 2 * 4, 4, 3, '#e8963c'); q(x + 3 + i * 3, 8 + i % 2 * 4, 3, 1, '#fbe0a4'); } else for (const [a, d] of [[4, 2], [2, 6], [5, 10]]) part(s, (t, p) => { pill(t, x + a, d, 23, 7, 3, '#dc8a34'); p(x + a + 3, d + 1, 17, 1, '#f8c47a'); for (let i = 0; i < 4; i++) { p(x + a + 4 + i * 5, d + 1, 2, 2, '#fbe4b0'); p(x + a + 3 + i * 5, d + 3, 2, 1, '#fbe4b0'); } }, .6);
    for (let y = 0; y < 9; y++) for (let i = 0; i < 29; i++) q(x + i, 14 + y, 1, 1, y === 0 ? '#d8a868' : (i >> 1) + (y >> 1) & 1 ? '#a9743c' : '#c08a4c');
  });
  else for (let i = 0; i < 15; i++) part(g, (s, q) => { const x = 5 + i * 6.3 | 0, k = i / 5 | 0; if (k === 1) { q(x, 13, 6, 8, '#d8eef2'); q(x + 1, 15, 5, 5, ['#8fae3e', '#e8a03a', '#d8433f', '#8fae3e', '#e8a03a'][i % 5]); q(x, 10, 6, 3, '#c08a4c'); q(x + 1, 14, 1, 6, '#ffffff'); } else { const h = k ? '#5a2a1c' : '#b8283a'; q(x + 1, 3, 3, 6, h); q(x + 1, 2, 3, 2, '#f2c14a'); q(x, 8, 5, 13, h); q(x, 8, 1, 13, lt(h, .5)); q(x, 12, 5, 5, '#fff6e4'); q(x + 1, 14, 3, 1, h); } }, .7);
  return finish(g, .05, .14);
}
function shopCounter() {
  const g = sheet(164, 42), b = (...a) => box(g, ...a); slab(g, 2, 12, 160, 9, 19, '#3f8a96', '#fbf3e4'); for (let i = 6; i < 158; i += 19) { b(i, 24, 16, 11, '#337682'); b(i, 24, 16, 1, '#7fc4cc'); }
  [['#f2c14a', 1], ['#f090b0', 2], ['#9a4a5a', 3], ['#8fd0a0', 4]].forEach(([c], i) => { const x = 84 + i * 18; pill(g, x, 3, 14, 15, 2, '#d8eef2'); for (let k = 0; k < 9; k++) b(x + 2 + k % 3 * 3, 8 + (k / 3 | 0) * 3, 2, 2, k % 2 ? c : lt(c, .4)); b(x + 1, 1, 12, 4, '#d8433f'); b(x + 1, 1, 12, 1, '#f49a8a'); });
  oval(g, 24, 14, 12, 3, '#c4ccd4'); b(14, 15, 20, 5, '#5fae7a'); b(18, 16, 12, 3, '#e8f6d8'); for (const [x, c] of [[19, '#e0504a'], [25, '#f2b632'], [29, '#e0504a']]) oval(g, x, 11, 3, 3, c); b(48, 5, 24, 12, '#4a4a66'); b(48, 5, 24, 1, '#7a7a98'); b(50, 7, 12, 4, '#a9d8a0'); for (let i = 0; i < 6; i++) b(63 + i % 3 * 3, 7 + (i / 3 | 0) * 4, 2, 2, '#f3f0ea');
  return finish(g, .05, .16);
}
function freezer() { const g = sheet(88, 48), b = (...a) => box(g, ...a); slab(g, 2, 3, 84, 19, 23, '#eef4f8', '#d8e6ee'); b(6, 5, 76, 15, '#5fa8c4'); b(7, 6, 36, 13, '#bfe8f4'); b(45, 6, 36, 13, '#bfe8f4'); for (let i = 0; i < 10; i++) { const c = ['#f08aa8', '#8a5a3a', '#9ad48a', '#f6c94e', '#e0504a'][i % 5]; b(9 + i * 7 + (i > 4 ? 3 : 0), 8 + i % 2 * 4, 6, 5, c); b(9 + i * 7 + (i > 4 ? 3 : 0), 8 + i % 2 * 4, 6, 1, lt(c, .5)); } for (let i = 0; i < 12; i++) { b(28 - i, 6 + i, 2, 1, '#ffffff'); b(68 - i, 6 + i, 2, 1, '#ffffff'); } b(12, 27, 64, 13, '#f08aa8'); b(12, 27, 64, 1, '#fbd0dc'); sign(g, 'AIS KRIM', 44, 30, '#ffffff', '#b8506e'); return finish(g, .06, .16); }
// Two open sacks and one still tied
function riceSacks() {
  const g = sheet(74, 56), sack = (x, y, col, dots, name) => part(g, (s, q) => { const c = '#c4945a'; for (let j = 0; j < 28; j++) { const h = 14 + Math.sin(j / 28 * 2.8) * 2.4; for (let i = -h; i < h; i++) q(Math.round(x + i), y + j, 1, 1, (i + j | 0) % 3 === 0 && j % 2 ? dk(c, .14) : shadeOf(c, glow(i / h * .9, (j - 10) / 24) + Math.sin(i * .6) * .1, i | 0, j)); } oval(s, x, y + 1, 14, 6, lt(c, .3)); oval(s, x, y + 1, 11, 4, dk(col, .35)); oval(s, x, y, 11, 4, col); specks(s, 34, x, y, 9, 3, dots, name.length, 2); q(x - 11, y + 13, 22, 9, '#fbf3e0'); q(x - 11, y + 21, 22, 1, '#d8c8a8'); tiny(s, name, x, y + 15, '#6b3a22'); });
  part(g, (s, q) => { const c = '#d8b07a'; for (let j = 0; j < 26; j++) { const h = j < 5 ? 5 : 13 + Math.sin(j / 26 * 3) * 2; for (let i = -h; i < h; i++) q(Math.round(37 + i), 2 + j, 1, 1, shadeOf(c, glow(i / h * .9, (j - 10) / 24) + Math.sin(i * .7) * .12, i | 0, j)); } q(31, 6, 12, 2, '#a83a3a'); });
  sack(18, 22, '#f4ecd8', ['#ffffff', '#d8c8a4'], 'BERAS'); sack(55, 22, '#6b3a20', ['#a5683c', '#3a1c10'], 'KOPI'); return g.canvas;
}
// The market stand: three crates at the back, three in front, each piled with one thing
function vegCrates() {
  const g = sheet(96, 66), w = '#c98f4c', b = (...a) => box(g, ...a);
  const pile = { tomato: (s, x, y) => { orb(s, x, y, 4, 4, '#e0381f'); box(s, x - 1, y - 4, 3, 1, '#4f9a3e'); box(s, x - 2, y - 2, 1, 1, '#ffffff'); }, corn: (s, x, y) => { for (let i = 0; i < 9; i++) { box(s, x - 3 + (i >> 1), y + 4 - i, 4, 1, i % 2 ? '#f8c832' : '#e0981c'); } box(s, x - 4, y + 1, 3, 4, '#4f9a3e'); box(s, x + 1, y + 2, 2, 3, '#6fb84a'); }, terung: (s, x, y) => { orb(s, x, y + 1, 3, 5, '#5a2a72'); box(s, x - 2, y - 1, 1, 3, '#b48ad8'); box(s, x - 2, y - 5, 4, 2, '#5f9f42'); }, kubis: (s, x, y) => { orb(s, x, y, 5, 5, '#8fcc68'); box(s, x, y - 4, 1, 8, '#dff4b8'); box(s, x - 3, y - 2, 2, 1, '#dff4b8'); box(s, x + 2, y - 1, 2, 1, '#dff4b8'); }, lobak: (s, x, y) => { for (let i = 0; i < 9; i++) box(s, x - (4 - i / 2.4 | 0) + 2, y - 3 + i, Math.max(1, 6 - i * .6 | 0), 1, i % 3 === 2 ? '#c8601c' : '#f08426'); box(s, x - 2, y - 6, 5, 3, '#5fae48'); }, limau: (s, x, y) => { orb(s, x, y, 4, 3, '#5fb438'); box(s, x - 2, y - 2, 2, 1, '#e4f8b4'); } };
  [['kubis', 'corn', 'terung'], ['tomato', 'limau', 'lobak']].forEach((L, r) => L.forEach((k, i) => {
    const x = 3 + i * 30, y = 14 + r * 23; b(x, y - 4, 29, 14, '#4a2a1c'); b(x, y - 5, 29, 2, lt(w, .2));
    for (const [a, d] of [[4, 0], [11, -2], [18, 0], [24, -1], [7, 5], [14, 4], [22, 5]]) part(g, s => pile[k](s, x + a, y + d), .66);
    b(x, y + 9, 29, 12 + r * 5, w); for (const q of [9, 14, 19]) if (q < 21 + r * 5) { b(x, y + q, 29, 1, lt(w, .5)); b(x, y + q + 4, 29, 1, dk(w, .4)); } for (const q of [2, 23]) { b(x + q, y + 9, 4, 12 + r * 5, lt(w, .2)); b(x + q, y + 9, 1, 12 + r * 5, lt(w, .6)); b(x + q + 3, y + 9, 1, 12 + r * 5, dk(w, .3)); } b(x + 10, y + 11, 10, 6, '#fff6d0'); b(x + 12, y + 13, 6, 1, '#b8323a'); b(x + 28, y - 4, 1, 25 + r * 5, dk(w, .5));
  })); return finish(g, .05, .14);
}
function chiller() {
  const g = sheet(52, 86), b = (...a) => box(g, ...a); slab(g, 3, 3, 46, 9, 70, '#d8393c'); b(6, 15, 40, 9, '#fbf3e4'); sign(g, 'SEJUK', 26, 16, '#d8393c'); b(6, 26, 40, 50, '#33405e'); b(8, 28, 36, 46, '#c4ecf4');
  for (let r = 0; r < 3; r++) { for (let i = 0; i < 6; i++) farDrink(g, 9 + i * 6, 41 + r * 15, i + r * 4); b(8, 41 + r * 15, 36, 2, '#8ab8c8'); b(8, 41 + r * 15, 36, 1, '#eafafe'); } for (let i = 0; i < 40; i++) b(38 - (i >> 1), 30 + i, 2, 1, '#ffffff66'); b(42, 46, 2, 12, '#f3f0ea');
  return finish(g, .06, .16);
}
const INKS = ['#c8402e', '#e8963a', '#f0c850', '#5fa84a', '#2f7a5a', '#3a8fc0', '#2f4f8f', '#7a4a9a', '#d86a8a', '#8a5236', '#a9b4c8', '#e8dcc0'];
// One shelf of books: thick ones, thin ones, matching sets, ones that lean, little piles, and things people keep between books
function spines(g, x, y, w, h, seed) {
  const b = (...a) => box(g, ...a), end = x + w, base = y + h, ink = k => INKS[hash(k, seed + 3) * INKS.length | 0];
  const book = (X, W, H, c, k) => { b(X, base - H, W, H, c); b(X, base - H, 1, H, lt(c, .4)); if (W > 2) b(X + W - 1, base - H, 1, H, dk(c, .35)); if (H > 7) { b(X, base - H + 2, W, 1, k % 3 ? lt(c, .6) : '#f2c14a'); b(X, base - 3, W, 1, k % 3 ? lt(c, .6) : '#f2c14a'); } if (W > 4 && k % 2) b(X + 2, base - H + 5, W - 3, 2, lt(c, .7)); };
  for (let k = 0; x < end - 2; k++) {
    const n = hash(k, seed), left = end - x, H = h - 1 - (hash(k, seed + 1) * h * .34 | 0), c = ink(k);
    if (n < .56 || left < 9) { const W = Math.min(left, 3 + (hash(k, seed + 2) * 3 | 0)); book(x, W, H, c, k); x += W + (hash(k, seed + 4) > .8 ? 1 : 0); }
    else if (n < .7) { for (let i = 0; i < 3 && x < end - 3; i++) { book(x, 3, h - 3, c, 0); x += 3; } x++; }
    else if (n < .84) { const s = Math.min(5, left - 4); for (let j = 0; j < H; j++) { const o = Math.round(s * j / H); b(x + o, base - H + j, 3, 1, j === 2 || j === H - 3 ? lt(c, .6) : c); b(x + o, base - H + j, 1, 1, lt(c, .35)); } x += s + 3; }
    else if (n < .94) { for (let i = 0; i < 3; i++) { const C = ink(k + i * 7); b(x + i % 2, base - 3 - i * 3, 9, 3, C); b(x + i % 2, base - 3 - i * 3, 9, 1, lt(C, .4)); b(x + 7 + i % 2, base - 2 - i * 3, 2, 1, '#fbf3e4'); } x += 11; }
    else { b(x + 2, base - 4, 5, 4, '#c8683a'); b(x + 1, base - 5, 7, 2, '#e08a50'); for (const [a, q] of [[1, 8], [4, 10], [7, 8], [3, 7], [6, 7]]) b(x + a, base - q, 2, 3, a % 2 ? '#5fae4a' : '#3f8a3e'); x += 10; }
  }
}
// A row of two bookcases, with drawers along the bottom
function tallShelf(g, x, y, w, h, seed) {
  const W = '#c98550', half = w >> 1;
  for (const [n, X] of [[0, x], [1, x + half]]) {
    const b = (a, c, ...r) => box(g, X + a, y + c, ...r), S = half;
    b(0, 0, S, h, OUT); b(1, 1, S - 2, h - 5, W); b(1, 1, S - 2, 1, lt(W, .6)); b(1, 2, S - 2, 2, lt(W, .22)); b(1, 4, S - 2, 1, dk(W, .3)); b(1, 5, 1, h - 10, lt(W, .4)); b(S - 3, 5, 2, h - 10, dk(W, .22));
    for (let r = 0; r < 3; r++) { const Y = 6 + r * 18; b(4, Y, S - 9, 16, '#2e1a1e'); b(4, Y, S - 9, 2, '#1c1016'); spines(g, X + 5, y + Y + 1, S - 11, 15, seed + n * 17 + r * 5); b(3, Y + 16, S - 7, 2, lt(W, .25)); b(3, Y + 17, S - 7, 1, dk(W, .3)); }
    for (const a of [4, 4 + (S - 9 >> 1) + 1]) { const L = (S - 9 >> 1) - 1; b(a, 60, L, 8, dk(W, .42)); b(a + 1, 61, L - 2, 6, lt(W, .1)); b(a + 1, 61, L - 2, 1, lt(W, .5)); b(a + 3, 64, 8, 1, dk(W, .14)); b(a + (L >> 1) - 3, 62, 6, 2, '#fbe8c0'); }
    b(2, h - 4, S - 4, 2, dk(W, .5)); for (const a of [1, S - 7]) b(a, h - 4, 6, 4, '#5a2f24');
  }
}
function lowShelf(seed) {
  const g = sheet(104, 56), W = '#c98550', b = (...a) => box(g, ...a); slab(g, 2, 8, 100, 12, 32, W, lt(W, .2)); b(4, 10, 96, 1, lt(W, .55)); for (let i = 0; i < 7; i++) b(8 + i * 14, 13 + i % 3 * 2, 9, 1, dk(W, .06));
  b(2, 20, 100, 1, dk(W, .4)); for (const x of [5, 53]) for (const r of [0, 1]) { b(x, 22 + r * 14, 46, 12, '#2e1a1e'); spines(g, x + 1, 22 + r * 14, 44, 12, seed + r + x); b(x - 1, 34 + r * 14, 48, 2, lt(W, .25)); b(x - 1, 35 + r * 14, 48, 1, dk(W, .3)); } b(2, 50, 100, 2, dk(W, .5));
  // books standing on top, cover out
  for (const [x, c, k] of [[10, '#e0503f', 0], [30, '#3e8fb0', 1], [72, '#f2b632', 2]]) { b(x, 3, 13, 15, dk(c, .4)); b(x, 2, 12, 15, c); b(x, 2, 2, 15, dk(c, .22)); b(x + 3, 4, 8, 2, '#fff3d8'); if (k === 0) oval(g, x + 7, 11, 3, 3, '#ffd88a'); else if (k === 1) { b(x + 4, 11, 7, 2, '#fff'); b(x + 7, 7, 1, 4, '#fff'); } else { b(x + 5, 8, 4, 6, '#5a8a3e'); b(x + 4, 9, 6, 3, '#7fbc5a'); } }
  b(52, 12, 13, 4, '#c8402e'); b(52, 12, 13, 1, '#f08a70'); b(53, 9, 11, 3, '#2f7a5a'); b(53, 9, 11, 1, '#6fba8a'); return finish(g, .05, .14, .8);
}
// A small round table for two in the cake shop
function cafeSet(k) { const g = sheet(76, 52), w = '#b87a90', b = (...a) => box(g, ...a); for (const x of [4, 56]) { b(x, 12, 3, 24, w); b(x + 13, 12, 3, 24, w); pill(g, x, 9, 16, 6, 2, lt(w, .2)); oval(g, x + 8, 32, 9, 4, dk(w, .2)); oval(g, x + 8, 30, 9, 4, '#fbd4de'); b(x + 1, 35, 2, 12, dk(w, .2)); b(x + 13, 35, 2, 12, dk(w, .3)); } oval(g, 38, 48, 9, 3, '#5a4a5a'); b(36, 32, 5, 15, '#7a6474'); oval(g, 38, 32, 19, 8, dk(w, .2)); oval(g, 38, 29, 19, 8, '#fffaf6'); if (k) { cup(g, 26, 26); dotCake(g, 38, 31, 3); } else { b(34, 24, 8, 6, '#8fd0c4'); b(36, 20, 1, 5, '#5fae50'); b(39, 21, 1, 4, '#5fae50'); dotBloom(g, 36, 20, 'daisi'); dotBloom(g, 41, 21, 'mawar'); } return finish(g, .06, .16); }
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
// The fan in the living room: a small round head on a tall pole
function standFan(f) {
  const g = sheet(30, 62), b = (...a) => box(g, ...a), c = '#3f8f98', cx = 15, cy = 13, R = 11;
  b(13, 24, 4, 31, '#c4ccd8'); b(13, 24, 1, 31, '#ffffff'); b(16, 24, 1, 31, '#7f8a9c'); b(12, 38, 6, 3, c); b(12, 38, 6, 1, lt(c, .5)); b(11, 23, 8, 5, dk(c, .16)); b(11, 23, 8, 1, lt(c, .3)); b(13, 25, 1, 1, '#ffd75a'); b(16, 25, 1, 1, '#ffffff');
  oval(g, 15, 57, 10, 3, dk(c, .34)); oval(g, 15, 56, 10, 2, c); b(8, 55, 10, 1, lt(c, .4)); b(12, 52, 6, 3, dk(c, .1));
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x, y); if (d > R + .3) continue; let col;
    if (d > R - 1.6) col = -x - y > 5 ? lt(c, .4) : x + y > 7 ? dk(c, .25) : c;
    else {
      const a = ((Math.atan2(y, x) - f * TAU / 18 - d * .05) % (TAU / 3) + TAU) % (TAU / 3), on = d > 2 && d < R - 2.2 && a < 1.32, wire = Math.round(d) % 4 === 3 || Math.abs(x) < .6 || Math.abs(y) < .6;
      col = on ? (a < .5 ? '#c4f2f0' : a < .95 ? '#86d8da' : '#56b0b8') : wire ? '#3f7380' : '#1f3a46';
    }
    b(cx + x, cy + y, 1, 1, col);
  }
  lump(g, cx, cy, 3, 3, '#7accd0'); b(cx - 2, cy - 2, 2, 1, '#e8fffc'); return finish(g, .05, .1, .84);
}
// The coffee machine: two cups warming on top, a handle, two steam wands, and coffee dripping out
function espresso(f) {
  const g = sheet(46, 40), b = (...a) => box(g, ...a), c = '#e8963a', k = '#6b3420', s = '#c4ccd8';
  b(35, 10, 7, 26, k); b(41, 11, 1, 25, dk(k, .3)); b(7, 18, 29, 13, '#e4e9f0'); b(7, 18, 29, 2, '#98a2b4'); b(22, 21, 13, 10, '#c4ccd8'); b(6, 18, 2, 14, c); b(34, 18, 2, 14, dk(c, .2));
  pill(g, 3, 9, 34, 10, 1, c); b(4, 9, 32, 1, lt(c, .7)); b(3, 17, 34, 2, dk(c, .22)); b(13, 12, 14, 4, '#2a2a3c'); for (let i = 0; i < 4; i++) b(15 + i * 3, 13, 2, 2, '#eef2f6'); b(25, 13, 1, 2, f % 2 ? '#ff5a48' : '#8a2a2a'); for (const x of [8, 32]) { oval(g, x, 14, 3, 3, '#2a2a3c'); b(x - 1, 13, 2, 2, '#f4f0ea'); }
  b(14, 19, 14, 2, '#8a94a6'); b(14, 19, 14, 1, '#eef2f6'); b(16, 21, 10, 2, s); b(5, 22, 11, 2, '#241c2a'); b(5, 22, 11, 1, '#5a5268'); b(19, 23, 1, 2, '#7a8496'); b(22, 23, 1, 2, '#7a8496');
  for (const x of [31]) for (let i = 0; i < 8; i++) b(x + (i >> 2), 20 + i, 1, 1, i > 2 && i < 5 ? '#33283f' : s);
  b(17, 27, 7, 4, '#ffffff'); b(24, 28, 1, 2, '#d8dce4'); b(18, 27, 5, 1, '#5a2f1c'); for (const x of [19, 22]) b(x, 24 + f % 3, 1, 2, '#7a4020');
  b(2, 31, 36, 2, '#d5dbe4'); b(2, 31, 36, 1, '#ffffff'); for (let i = 4; i < 36; i += 4) b(i, 32, 2, 1, '#8a94a6'); b(2, 33, 36, 3, c); b(2, 33, 36, 1, lt(c, .4)); b(38, 31, 4, 5, k); for (const x of [5, 30]) b(x, 36, 6, 1, '#241c2a');
  for (const x of [11, 23]) { b(x, 2, 7, 7, '#e8eef4'); b(x + 1, 4, 5, 4, '#8a4a26'); b(x + 1, 4, 2, 4, '#b8703c'); b(x - 2, 4, 2, 1, s); b(x - 2, 4, 1, 3, s); b(x - 2, 6, 2, 1, s); }
  return finish(g, .05, .14, .84);
}
// A drip coffee maker with a glass jug
function dripper(f) {
  const g = sheet(26, 30), b = (...a) => box(g, ...a), c = '#7d84a4'; pill(g, 2, 2, 22, 4, 1, c); b(3, 2, 19, 1, lt(c, .6)); for (let y = 6; y < 11; y++) { const o = (y - 6) >> 1; b(3 + o, y, 11 - o * 2, 1, c); b(4 + o, y, 3, 1, lt(c, .45)); } b(8, 11, 2, 2, dk(c, .3));
  b(16, 6, 7, 20, c); b(21, 6, 2, 20, dk(c, .3)); b(16, 6, 1, 20, dk(c, .4)); b(18, 8, 2, 7, '#dfe5ee'); b(18, 18, 2, 2, f % 4 < 2 ? '#ff5a48' : '#8a2a2a');
  b(5, 13, 8, 2, '#a9b0c8'); b(5, 13, 8, 1, '#f3f6fa'); pill(g, 4, 15, 10, 9, 2, '#c98a72'); b(5, 17, 8, 6, '#4a2024'); b(5, 17, 2, 6, '#a5603c'); b(2, 15, 1, 6, '#33283f'); b(2, 15, 2, 1, '#33283f'); b(2, 20, 2, 1, '#33283f'); b(8, 12 + f % 3, 1, 2, '#6b3020'); b(2, 24, 21, 3, c); b(2, 24, 21, 1, lt(c, .4)); return finish(g, .06, .16, .84);
}
function bed() { const g = sheet(72, 104), b = (...a) => box(g, ...a), C = ['#e88aa0', '#f6d06a', '#7fbcc8', '#fbf3e4', '#9ac47a', '#b89ae0']; pill(g, 3, 3, 66, 20, 3, '#8a5236'); b(6, 5, 60, 2, '#c48a60'); pill(g, 5, 14, 62, 82, 3, '#fbf6ee'); for (const x of [9, 38]) { pill(g, x, 18, 25, 16, 3, '#ffffff'); b(x + 3, 30, 19, 2, '#dcd6e2'); } for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const c = C[(i * 2 + r * 3) % 6]; b(5 + i * 10.4 | 0, 40 + r * 10, 11, 10, c); b(5 + i * 10.4 | 0, 40 + r * 10, 11, 1, lt(c, .4)); b((5 + i * 10.4 | 0) + 3, 43 + r * 10, 4, 4, lt(c, .5)); } b(5, 38, 62, 4, '#ffffff'); b(5, 90, 62, 7, dk('#e88aa0', .25)); b(5, 97, 5, 4, '#6b4028'); b(62, 97, 5, 4, '#6b4028'); return finish(g, .06, .16); }
function wardrobe() { const g = sheet(64, 80), b = (...a) => box(g, ...a); slab(g, 3, 3, 58, 9, 64, '#9a6444'); for (const x of [6, 33]) { b(x, 15, 25, 54, dk('#9a6444', .18)); b(x + 2, 17, 21, 24, '#b57e58'); b(x + 2, 44, 21, 22, '#b57e58'); b(x + 2, 17, 21, 1, '#dca880'); b(x + 2, 44, 21, 1, '#dca880'); } b(29, 40, 2, 7, '#f2c14a'); b(34, 40, 2, 7, '#f2c14a'); return finish(g, .06, .16); }
function sewing() { const g = sheet(54, 54), b = (...a) => box(g, ...a); slab(g, 3, 20, 48, 9, 4, '#a56a44'); for (const x of [6, 44]) b(x, 33, 3, 17, '#33283f'); b(6, 44, 41, 2, '#33283f'); b(16, 10, 24, 5, '#33283f'); b(16, 10, 6, 14, '#33283f'); b(35, 10, 5, 10, '#33283f'); b(37, 20, 1, 4, '#c4ccd4'); b(18, 11, 14, 1, '#f2c14a'); b(12, 23, 34, 4, '#33283f'); b(26, 24, 20, 8, '#e88aa0'); b(26, 24, 20, 1, '#fbd0dc'); b(28, 7, 3, 3, '#e0504a'); return finish(g, .06, .16); }
function shoeRack() { const g = sheet(46, 30), b = (...a) => box(g, ...a); slab(g, 2, 3, 42, 6, 18, '#b57e58'); b(5, 11, 36, 7, '#5a3a30'); b(5, 20, 36, 6, '#5a3a30'); [['#e0504a', 7, 13], ['#fff', 19, 13], ['#3e8fb0', 30, 13], ['#33283f', 9, 21], ['#f2b632', 25, 21]].forEach(([c, x, y]) => { b(x, y, 4, 4, c); b(x + 5, y, 4, 4, c); }); return finish(g, .06, .16); }
/* ---------- Nek Som's furniture ---------- */

// Steps going up to the left, with a runner of carpet and a cupboard underneath
function staircase(carpet) {
  const g = sheet(122, 112), b = (...a) => box(g, ...a), w = '#a8724c', n = 9;
  for (let i = 0; i < n; i++) { const x = 106 - i * 12, y = 94 - i * 9; b(x + 5, y - 20, 2, 22, dk(w, .35)); }
  for (let k = 0; k < 100; k++) b(14 + k, 7 + Math.round((k) * .75), 1, 4, k % 2 ? lt(w, .2) : lt(w, .28)); for (let k = 0; k < 100; k++) b(14 + k, 11 + Math.round(k * .75), 1, 1, dk(w, .4));
  for (let i = n - 1; i >= 0; i--) {
    const x = 106 - i * 12, y = 94 - i * 9, h = 108 - y; b(x - 1, y - 1, 14, h + 1, OUT); b(x, y, 12, 9, lt(w, .3)); b(x, y, 12, 1, lt(w, .6)); b(x, y + 1, 12, 6, carpet); b(x, y + 1, 12, 1, lt(carpet, .4)); b(x + 11, y + 1, 1, 6, dk(carpet, .3));
    b(x, y + 9, 12, h - 10, w); b(x, y + 9, 12, 2, dk(w, .3)); b(x, y + 11, 1, h - 12, dk(w, .22)); b(x + 1, y + 11, 1, h - 12, lt(w, .16)); if (h > 24) for (let k = 0; k < (h - 16) / 9; k++) b(x + 3, y + 15 + k * 9, 6, 1, dk(w, .1));
  }
  b(14, 62, 34, 45, dk(w, .45)); b(16, 64, 30, 42, dk(w, .12)); b(16, 64, 30, 1, lt(w, .3)); b(19, 68, 24, 15, lt(w, .06)); b(19, 87, 24, 15, lt(w, .06)); b(41, 84, 3, 3, '#f2c14a'); b(8, 106, 112, 3, dk(w, .45));
  return finish(g, .05, .12);
}
function banister(w) { const g = sheet(w + 6, 36), c = '#a8724c', b = (...a) => box(g, ...a); b(2, 6, w, 4, lt(c, .25)); b(2, 6, w, 1, lt(c, .6)); b(2, 28, w, 3, c); for (let x = 6; x < w; x += 8) { b(x, 10, 3, 18, lt(c, .1)); b(x, 10, 1, 18, lt(c, .4)); } for (const x of [2, w - 4]) { b(x, 2, 6, 30, c); b(x, 2, 2, 30, lt(c, .35)); pill(g, x - 1, 1, 8, 5, 1, lt(c, .35)); } return finish(g, .05, .14); }
function rug(g, x, y, w, h, c1, c2, stripes) { for (let i = 0; i < h; i += 4) { box(g, x - 3, y + i, 3, 2, c2); box(g, x + w, y + i, 3, 2, c2); } pill(g, x, y, w, h, 1, dk(c1, .3)); box(g, x + 1, y + 1, w - 2, h - 2, c1); if (stripes) for (let i = 4; i < w - 4; i += 6) { box(g, x + i, y + 2, 2, h - 4, c2); for (let k = 0; k < h - 6; k += 5) box(g, x + i + 3, y + 3 + k, 1, 2, dk(c1, .1)); } else { box(g, x + 6, y + 6, w - 12, h - 12, c2); box(g, x + 9, y + 9, w - 18, h - 18, lt(c1, .12)); for (let j = 0; j < (h - 26) / 14; j++) for (let i = 0; i < (w - 26) / 14; i++) { const X = x + 14 + i * 14, Y = y + 14 + j * 14; box(g, X + 3, Y, 2, 8, c2); box(g, X, Y + 3, 8, 2, c2); box(g, X + 3, Y + 3, 2, 2, '#e8953a'); } } }
function fridgeTan() { const g = sheet(46, 98), b = (...a) => box(g, ...a), c = '#e4c49a'; slab(g, 3, 16, 40, 11, 68, c, lt(c, .3)); for (const [y, h] of [[29, 22], [53, 39]]) { pill(g, 5, y, 36, h, 1, dk(c, .16)); pill(g, 6, y, 34, h - 1, 1, c); b(7, y + 1, 32, 1, lt(c, .6)); b(7, y + 1, 1, h - 3, lt(c, .4)); b(27, y + 4, 11, 2, '#8a94a4'); b(27, y + 4, 11, 1, '#eef2f6'); } for (const [x, y, k] of [[11, 60, '#e0504a'], [17, 63, '#5a9ad0'], [10, 68, '#7fbc62']]) b(x, y, 4, 4, k); b(12, 76, 12, 11, '#fff'); b(14, 78, 8, 1, '#e88aa0'); b(14, 81, 6, 1, '#7fb4d8'); pill(g, 11, 4, 24, 15, 2, '#a9b4c4'); b(13, 5, 20, 2, '#eef2f6'); b(14, 9, 18, 2, '#4a5264'); b(16, 3, 6, 4, '#e0a050'); b(24, 3, 6, 4, '#e0a050'); b(33, 11, 3, 3, '#d8433f'); return finish(g, .06, .16); }
function island() { const g = sheet(170, 52), b = (...a) => box(g, ...a), c = '#4a8a62', s = '#d5d8de'; b(3, 6, 164, 20, s); b(3, 6, 164, 1, '#ffffff'); for (let i = 0; i < 50; i++) b(5 + hash(i, 63) * 158 | 0, 8 + hash(i, 64) * 16 | 0, 2, 1, dk(s, .1)); b(3, 26, 164, 2, dk(s, .34)); b(3, 28, 164, 20, dk(c, .3)); for (let i = 0; i < 6; i++) { const x = 5 + i * 27; b(x, 29, 25, 17, c); b(x, 29, 25, 1, lt(c, .35)); if (i % 2) for (const y of [31, 38]) { b(x + 2, y, 21, 6, dk(c, .12)); b(x + 10, y + 2, 5, 1, '#f2c14a'); } else { b(x + 2, 31, 10, 13, dk(c, .12)); b(x + 13, 31, 10, 13, dk(c, .12)); b(x + 10, 36, 1, 3, '#f2c14a'); b(x + 14, 36, 1, 3, '#f2c14a'); } }
  b(78, 6, 7, 14, '#e0403c'); b(80, 2, 3, 5, '#e0403c'); b(79, 10, 5, 5, '#fff'); pill(g, 98, 12, 30, 12, 1, '#a5683c'); pill(g, 98, 11, 30, 11, 1, '#dca874'); oval(g, 108, 15, 4, 4, '#e0403c'); oval(g, 117, 17, 4, 3, '#e0403c'); b(107, 11, 2, 1, '#5fa84a'); b(122, 12, 2, 9, '#c4ccd6'); b(138, 4, 7, 17, '#4f9a5a'); b(140, 0, 3, 5, '#4f9a5a'); b(139, 9, 5, 6, '#fff3d8'); return finish(g, .05, .14); }
// Six chairs with green cushions, and Nek Som's tudung saji in the middle
function diningSet(cu) {
  const g = sheet(148, 122), b = (...a) => box(g, ...a), w = '#9a6040', seat = (x, y) => { pill(g, x, y, 24, 15, 3, dk(w, .1)); pill(g, x + 2, y, 20, 12, 3, cu); pill(g, x + 4, y + 1, 14, 7, 2, lt(cu, .22)); oval(g, x + 12, y + 6, 2, 1, dk(cu, .3)); };
  for (const x of [36, 86]) { b(x, 2, 3, 30, w); b(x + 21, 2, 3, 30, w); for (const y of [4, 10]) { b(x, y, 24, 4, lt(w, .14)); b(x, y, 24, 1, lt(w, .4)); } seat(x, 20); }
  for (const [x, s] of [[6, 0], [118, 1]]) { b(s ? x + 21 : x, 34, 4, 40, w); b(s ? x + 21 : x, 34, 1, 40, lt(w, .3)); seat(x, 52); for (const q of [2, 19]) b(x + q, 66, 3, 14, dk(w, .2)); }
  for (const x of [32, 110]) b(x, 80, 6, 26, dk(w, .25)); pill(g, 26, 36, 96, 52, 3, dk(w, .2)); pill(g, 27, 35, 94, 47, 3, '#c98f5e'); for (let y = 42; y < 80; y += 7) b(30, y, 88, 1, '#b57c4c'); b(30, 36, 88, 1, '#f0c898'); b(48, 35, 52, 47, '#f6efe0'); for (let i = 0; i < 52; i += 6) { b(48 + i, 35, 3, 2, cu); b(48 + i, 80, 3, 2, cu); }
  for (let y = -14; y <= 12; y++) for (let x = -25; x <= 25; x++) { const e = Math.hypot(x / 25, y / (y < 0 ? 14 : 12)); if (e > 1) continue; const a = Math.floor((Math.atan2(y + 5, x * .5) / 6.283 + .5) * 14), k = Math.floor(e * 4), c = [['#e0504a', '#f6c94e'], ['#3f9a7a', '#f6c94e'], ['#e0504a', '#fbf3e4'], ['#3f9a7a', '#e0504a']][k % 4][(a + k) & 1]; b(74 + x, 58 + y, 1, 1, x < -8 && y < 0 ? lt(c, .2) : x > 10 || y > 8 ? dk(c, .2) : c); } b(72, 42, 4, 5, '#f6c94e');
  cup(g, 35, 50, '#c08a5a'); cup(g, 106, 64); b(108, 44, 4, 8, '#8a5a3c'); b(113, 44, 4, 8, '#33283f');
  for (const x of [36, 86]) { seat(x, 86); b(x, 92, 3, 26, w); b(x + 21, 92, 3, 26, w); for (const y of [96, 104]) { b(x, y, 24, 5, lt(w, .14)); b(x, y, 24, 1, lt(w, .45)); } }
  return finish(g, .06, .16);
}
function study() { const g = sheet(80, 58), b = (...a) => box(g, ...a), w = '#a8724c'; slab(g, 3, 20, 74, 13, 5, w); for (const x of [6, 68]) b(x, 36, 5, 19, dk(w, .2)); b(46, 38, 22, 15, w); for (const y of [39, 46]) { b(48, y, 18, 6, dk(w, .14)); b(55, y + 2, 4, 1, '#f2c14a'); } pill(g, 24, 18, 30, 13, 1, '#8a3a44'); b(26, 19, 12, 10, '#fbf3e4'); b(40, 19, 12, 10, '#fbf3e4'); for (const [x, y, c] of [[27, 20, '#7fb4d8'], [33, 24, '#e8a0a8'], [41, 20, '#9ac47a'], [47, 24, '#f6c94e']]) b(x, y, 4, 4, c); b(62, 10, 3, 14, '#4a4a66'); b(56, 5, 14, 7, '#f6b83a'); b(56, 5, 14, 1, '#fff0a0'); b(58, 23, 11, 2, '#4a4a66'); for (const [x, h, c] of [[8, 14, '#e0504a'], [12, 12, '#3e8fb0'], [16, 15, '#5ba05a']]) { b(x, 26 - h, 4, h, c); b(x, 26 - h, 1, h, lt(c, .4)); } return finish(g, .06, .16); }
function basin() { const g = sheet(38, 44), b = (...a) => box(g, ...a); slab(g, 3, 12, 32, 13, 16, '#7fbcc8', '#ffffff'); oval(g, 19, 19, 11, 5, '#c4dce6'); oval(g, 19, 20, 8, 3, '#9cc4d4'); b(18, 8, 3, 8, '#c4ccd6'); b(18, 8, 3, 1, '#fff'); b(6, 8, 4, 8, '#f090b0'); b(28, 9, 5, 7, '#fff3d8'); return finish(g, .06, .16); }
function bathtub() { const g = sheet(90, 44), b = (...a) => box(g, ...a); pill(g, 3, 6, 84, 34, 8, '#dfe6ee'); pill(g, 3, 5, 84, 26, 8, '#ffffff'); pill(g, 9, 9, 72, 18, 6, '#a9d8e8'); pill(g, 10, 11, 70, 15, 6, '#c9ecf6'); for (const [x, y, q] of [[22, 15, 6], [34, 19, 5], [46, 14, 6], [28, 21, 4], [56, 20, 5]]) { oval(g, x, y, q, q - 2, '#ffffff'); } b(66, 12, 9, 6, '#ffd75a'); b(72, 9, 6, 6, '#ffd75a'); b(78, 11, 2, 2, '#e8772e'); b(75, 11, 1, 1, OUT); return finish(g, .05, .14); }
function toilet() { const g = sheet(28, 44), b = (...a) => box(g, ...a); slab(g, 4, 3, 20, 6, 11, '#eef2f6', '#ffffff'); pill(g, 4, 17, 20, 19, 5, '#e4eaf0'); pill(g, 4, 16, 20, 16, 5, '#ffffff'); pill(g, 7, 19, 14, 10, 4, '#b8dce8'); b(9, 34, 10, 7, '#dfe6ee'); return finish(g, .05, .16); }
function nightstand() { const g = sheet(32, 54), b = (...a) => box(g, ...a), w = '#a8724c'; slab(g, 3, 28, 26, 8, 15, w); b(6, 38, 20, 10, dk(w, .14)); b(14, 42, 4, 1, '#f2c14a'); b(15, 20, 3, 12, '#8a5a3c'); for (let i = 0; i < 13; i++) { const h = 5 + (i * .45 | 0); b(16 - h, 7 + i, h * 2, 1, i < 2 ? '#fff6d0' : '#ffe09a'); } b(22, 27, 5, 6, '#d8433f'); return finish(g, .05, .14); }
function dresser() { const g = sheet(68, 78), b = (...a) => box(g, ...a), w = '#b5805a'; pill(g, 16, 2, 36, 44, 8, dk(w, .2)); pill(g, 19, 5, 30, 38, 7, '#bfe0ea'); for (let i = 0; i < 18; i++) b(40 - i, 9 + i, 4, 1, '#eafaff'); slab(g, 3, 42, 62, 10, 22, w); for (const x of [6, 36]) for (const y of [55, 64]) { b(x, y, 26, 8, dk(w, .14)); b(x + 11, y + 3, 4, 1, '#f2c14a'); } for (const [x, c, h] of [[9, '#f090b0', 8], [15, '#8fc4e0', 6], [52, '#f6c94e', 9], [58, '#b48ae0', 6]]) { b(x, 48 - h, 5, h, c); b(x, 48 - h, 1, h, lt(c, .5)); } return finish(g, .06, .16); }
// The bedroom window looks out over the jetty
function seaWindow(r, g, x, y, w, h) {
  box(g, x - 3, y - 3, w + 6, h + 6, '#7a4a2e'); box(g, x - 2, y - 2, w + 4, h + 4, '#fbf3e4'); box(g, x, y, w, h, '#a9e0f0'); box(g, x, y + 16, w, h - 16, '#4a9ec4'); box(g, x, y + 16, w, 1, '#d8f4fa'); for (let i = 0; i < 16; i++) box(g, x + hash(i, 65) * (w - 8) | 0, y + 19 + hash(i, 66) * (h - 21) | 0, 5, 1, '#8fd4e8'); box(g, x + 8, y + 4, 14, 4, '#fff'); box(g, x + 50, y + 7, 11, 3, '#fff');
  box(g, x + 14, y + 20, 5, h - 20, '#b88a5e'); box(g, x + 6, y + 28, 22, 5, '#c89a6a'); box(g, x + 46, y + 23, 16, 4, '#e0504a'); box(g, x + 48, y + 27, 12, 2, '#fbf3e4'); box(g, x + 53, y + 12, 1, 11, '#7a4a2e'); for (let i = 0; i < 8; i++) box(g, x + 54, y + 13 + i, i, 1, '#fff6ea');
  r.windows.push([x, y, w, h]); for (const i of [1, 2]) box(g, x + (w * i / 3 | 0) - 1, y, 2, h, '#fbf3e4');
  for (const s of [0, 1]) for (let i = 0; i < 12; i++) box(g, s ? x + w + 4 - i : x - 5 + i, y - 4, 1, h + 14 - (i > 8 ? 4 : 0), i % 4 < 2 ? '#f0a8b8' : '#d88a9c'); box(g, x - 8, y - 6, w + 16, 2, '#7a4a2e'); box(g, x - 5, y + h + 3, w + 10, 3, '#fbf3e4'); box(g, x - 5, y + h + 6, w + 10, 1, '#a58a7a');
}

/* ---------- Building a room ---------- */

// Peranakan tiles, 24 dots wide. Each design gives a colour for every dot: X and Y count from the middle of the tile, so all four corners match and the pattern runs on into the next one.
const PERANAKAN = {
  // the airport: an eight-pointed star in blues, with a thin maroon line and a small flower where four tiles meet
  star(X, Y) {
    const a = Math.abs(X), b = Math.abs(Y), s = Math.min(Math.max(a, b), (a + b) * .7072), c = Math.hypot(12 - a, 12 - b), t = Math.atan2(b, a), flower = c < 5.6 + Math.cos(Math.atan2(12 - b, 12 - a) * 4) * 1.2;
    if (s < 1.6) return '#d8a24a'; if (s < 3) return '#f4f1e6'; if (s < 4.9) return Math.abs(Math.sin(t * 4)) < .45 ? '#f4f1e6' : '#4b74a6'; if (s < 5.9) return '#f4f1e6'; if (s < 6.9) return '#b06464'; if (s < 9.1) return '#7ba3c8'; if (s < 9.9) return '#f4f1e6';
    if (c < 1.7) return '#d8a24a'; if (flower) return c < 4.2 ? '#4b74a6' : '#7ba3c8'; return '#dfe8ec';
  },
  // the flower shop: a pink rose with four leaves, and blue buds in the corners
  rose(X, Y) {
    const a = Math.abs(X), b = Math.abs(Y), r = Math.hypot(X, Y), t = Math.atan2(Y, X), u = (a + b) * .7072, v = Math.abs(a - b) * .7072, c = Math.hypot(12 - a, 12 - b), side = Math.min(a, b), out = Math.max(a, b);
    if (r < 1.7) return '#eec45c'; if (r < 3.2) return '#f6d3d6'; if (r < 5.5 + Math.cos(t * 8) * .8) return Math.cos(t * 8) < -.5 ? '#c9647e' : '#e595a6';
    if (u > 5.6 && u < 11.4 && v < Math.sin((u - 5.6) / 5.8 * Math.PI) * 2.6) return v < .5 ? '#4f8f70' : '#8cc09c';
    if (c < 1.6) return '#eec45c'; if (c < 3.4) return '#8fb4cc'; if (out > 8.4 && side < (out - 8.4) * .8 + .6) return out > 10.4 ? '#c9647e' : '#8cc09c'; return '#f7f3e6';
  },
  // the cake shop: petals like piped icing inside a mint ring, with quarter rings that join up into circles
  petal(X, Y) {
    const a = Math.abs(X), b = Math.abs(Y), r = Math.hypot(X, Y), t = Math.atan2(Y, X), c = Math.hypot(12 - a, 12 - b), w = Math.cos(t * 8);
    if (r < 1.7) return '#e8b04e'; if (r < 7 && r < 5.4 + w * 1.7) return r < 3 ? '#fbe0e2' : w > .75 && r < 5.6 ? '#d87890' : '#efa4b4'; if (r < 8) return '#fdf6ee'; if (r < 9.1) return '#84c4b8'; if (r < 9.9) return '#fdf6ee';
    if (c < 1.7) return '#e8b04e'; if (c < 3.3) return '#fdf6ee'; if (c < 4.9) return '#d87890'; if (c < 5.8) return '#fdf6ee'; return '#cfe6de';
  },
};
const potted = {}, peranakan = kind => potted[kind] ||= (() => { const g = sheet(24, 24), grout = { star: '#aebdc8', rose: '#cfc8b4', petal: '#d8ccc4' }[kind]; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) box(g, x, y, 1, 1, x === 23 || y === 23 ? grout : mix(PERANAKAN[kind](x - 11, y - 11), '#f6f0e6', .16)); return g.canvas; })();
function floorTiles(g, x, y, w, h, kind) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (kind === 'boards') { for (let i = 0; i * 15 < w; i++) { const n = hash(i, 77), c = mix('#c9935f', '#dcae7a', n), px = x + i * 15; box(g, px, y, 15, h, c); box(g, px, y, 1, h, dk(c, .22)); box(g, px + 1, y, 1, h, lt(c, .2)); for (let k = 0; k < h / 26; k++) { const ky = y + (hash(i, k + 80) * h | 0); box(g, px + 1, ky, 14, 1, dk(c, .24)); box(g, px + 1, ky + 1, 14, 1, lt(c, .18)); } for (let k = 0; k < h / 12; k++) box(g, px + 3 + (hash(k, i + 90) * 9 | 0), y + (hash(k, i + 91) * h | 0), 1, 6, dk(c, .1)); } }
  else if (kind === 'carpet') {
    // the kind of carpet only an arcade would buy
    box(g, x, y, w, h, '#3c3272'); for (let i = 0; i < w * h / 34; i++) box(g, x + (hash(i, 61) * w | 0), y + (hash(i, 62) * h | 0), 1, 1, i % 2 ? '#463b84' : '#342a64');
    for (let j = 0; j * 30 < h + 30; j++) for (let i = 0; i * 34 < w + 34; i++) { const n = hash(i, j + 70), px = x + i * 34 + (j & 1) * 17 + (n * 9 | 0) - 8, py = y + j * 30 + (hash(j, i + 71) * 9 | 0) - 6, k = (i + j * 2) % 4; if (k === 0) for (let q = 0; q < 15; q++) box(g, px + q, py + 5 + Math.round(Math.sin(q * .85) * 2.4), 2, 2, '#4a9ab0'); else if (k === 1) for (let q = 0; q < 6; q++) box(g, px + 6 - q, py + q, q * 2 + 1, 1, '#b04a86'); else if (k === 2) { oval(g, px + 5, py + 5, 4, 4, '#c08a3a'); oval(g, px + 5, py + 5, 2, 2, '#3c3272'); } else for (const [a, b] of [[0, 0], [5, 3], [1, 7]]) box(g, px + a, py + b, 3, 3, '#6a5ac0'); }
  } else if (PERANAKAN[kind]) { // now and then a tile is a little more worn than the ones around it
    for (let j = 0; j * 24 < h; j++) for (let i = 0; i * 24 < w; i++) { g.drawImage(peranakan(kind), x + i * 24, y + j * 24); const n = hash(i + 7, j + 31); if (n > .7) { g.globalAlpha = .1; box(g, x + i * 24, y + j * 24, 23, 23, n > .85 ? '#6a4a5c' : '#ffffff'); g.globalAlpha = 1; } }
  } else if (kind === 'check') { for (let j = 0; j * 14 < h; j++) for (let i = 0; i * 14 < w; i++) { const c = (i + j) % 2 ? '#d4d8de' : '#f6f6f2', px = x + i * 14, py = y + j * 14; box(g, px, py, 14, 14, dk(c, .12)); box(g, px, py, 13, 13, c); box(g, px, py, 13, 1, '#ffffff'); if (hash(i, j) > .7) box(g, px + 3, py + 5, 5, 1, dk(c, .06)); } }
  else if (kind === 'parquet') { for (let j = 0; j * 7 < h; j++) for (let i = -1; i * 34 < w + 34; i++) { const n = hash(i + 40, j), c = mix('#c98f5e', n > .5 ? '#b57848' : '#dca874', Math.abs(n - .5) * 1.4), px = x + i * 34 + j * 13 % 34, py = y + j * 7; box(g, px, py, 34, 7, dk(c, .3)); box(g, px, py, 33, 6, c); box(g, px, py, 33, 1, lt(c, .25)); box(g, px + 6 + n * 12 | 0, py + 3, 9, 1, dk(c, .12)); } }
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
  const r = { id, name, w, h, exit: exitX && { x: exitX, y: h - 8 }, props: [], solid: [], smoke: [], windows: [], steam: [], things: [], folk: [] }, g = sheet(w, h), top = 10 + WALL_H;
  // wall tops, back wall, floor, and the gap for the front door
  const cap = look.cap || '#6a5472'; box(g, 0, 0, w, h, OUT); box(g, 1, 1, w - 2, h - 2, cap); box(g, 1, 1, w - 2, 1, lt(cap, .35)); box(g, 1, 1, 1, h - 2, lt(cap, .35)); if (look.cap) { box(g, 4, 4, w - 8, 1, dk(cap, .25)); box(g, 4, h - 5, w - 8, 1, dk(cap, .25)); box(g, 4, 4, 1, h - 8, dk(cap, .25)); box(g, w - 5, 4, 1, h - 8, dk(cap, .25)); }
  floorTiles(g, 10, top, w - 20, h - top - 14, look.floor); backWall(g, 10, 10, w - 20, WALL_H, look.wall, look.dado, look.kind);
  g.fillStyle = '#2a1c4838'; g.fillRect(10, top, w - 20, 7); g.fillRect(10, top, 6, h - top - 14); g.fillStyle = '#2a1c4820'; g.fillRect(10, top + 7, w - 20, 5); g.fillRect(16, top, 4, h - top - 14);
  box(g, 9, h - 14, w - 18, 1, OUT); box(g, 9, 9, 1, h - 22, OUT); box(g, w - 10, 9, 1, h - 22, OUT);
  if (exitX) { floorTiles(g, exitX - 17, h - 16, 34, 16, look.floor); box(g, exitX - 19, h - 14, 2, 14, '#fbf3e4'); box(g, exitX + 17, h - 14, 2, 14, '#fbf3e4'); }
  r.put = (img, x, y, o = {}) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, x, y, ...o }; r.props.push(p); if (o.solid) r.solid.push([x - o.solid[0], y - o.solid[1], o.solid[0] * 2, o.solid[1] + 1]); return p; };
  build(g, r);
  for (const p of r.props) if (p.solid) { g.fillStyle = '#2a1c4830'; g.fillRect(p.x - p.solid[0] + 3, p.y - (p.solid[1] >> 1), p.solid[0] * 2 + 2, (p.solid[1] >> 1) + 4); }
  // light falling in through the open door, and the mat
  if (exitX) {
  g.fillStyle = '#fff3cf40'; for (let i = 0; i < 34; i++) g.fillRect(exitX - 14 - (i >> 1), h - i - 1, 28 + i, 1);
  box(g, exitX - 15, h - 27, 30, 13, OUT); box(g, exitX - 14, h - 26, 28, 11, look.mat); for (let i = 0; i < 28; i += 4) box(g, exitX - 14 + i, h - 26, 2, 11, dk(look.mat, .14)); box(g, exitX - 12, h - 24, 24, 1, lt(look.mat, .5)); box(g, exitX - 12, h - 18, 24, 1, lt(look.mat, .5));
  }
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
    for (const sy of [30, 48]) { for (let i = 7; i < 15; i++) { const c = GOODS[(i * 3 + sy) % 7], th = 8 + i * 5 % 5; b(272 + i * 10, sy - th, 8, th, c); b(272 + i * 10, sy - th, 1, th, lt(c, .5)); b(272 + i * 10, sy - th, 8, 1, '#d5dbe4'); b(273 + i * 10, sy - th + 3, 6, 3, lt(c, .7)); } b(338, sy, 88, 3, '#8a5a3c'); b(338, sy, 88, 1, '#c48a60'); }
    // stove and kopi pots along the wall
    slab(g, 266, 64, 162, 16, 14, '#8a93a0', '#d5dbe4'); r.solid.push([266, 64, 162, 32]);
    r.put([0, 1, 2, 3, 4, 5].map(espresso), 296, 78, { fps: 5 }); r.put([0, 1, 2, 3, 4, 5].map(dripper), 340, 78, { fps: 4 }); r.steam.push([287, 40], [299, 40], [334, 62]);
    b(376, 60, 24, 14, '#b9402f'); b(376, 60, 24, 2, '#e88a6a'); b(376, 73, 24, 1, '#6b2018'); b(397, 65, 2, 3, '#f3f0ea'); b(379, 56, 7, 4, '#e8b878'); b(379, 56, 7, 1, '#b87434'); b(389, 56, 7, 4, '#e8b878'); b(389, 56, 7, 1, '#b87434'); for (const x of [404, 415]) { b(x, 62, 9, 12, '#d5ecf0'); b(x + 1, 66, 7, 7, x > 410 ? '#f0c98a' : '#5a3020'); b(x + 1, 63, 1, 10, '#ffffff'); b(x, 61, 9, 2, '#8a5a3c'); }
    r.put(kopiCounter(), 346, 148, { solid: [80, 24] }); r.solid.push([264, 80, 164, 60]);
    r.put(chiller(), 42, 110, { solid: [22, 14], box: 'chiller' }); r.put(pot(1), 252, 104, { solid: [7, 5] }); r.put(pot(0), 28, 280, { solid: [7, 5] }); r.put(pot(2), 270, 284, { solid: [7, 5] });
    const t = [0, 1, 2, 3, 4, 5].map(kopiTable), steamy = (x, y, k) => { if (k < 5) r.steam.push([x - 9, y - 30]); if (k === 0 || k === 2) r.steam.push([x + 10, y - 27]); if (k === 3) r.steam.push([x + 16, y - 30]); };
    [[64, 176, 1], [153, 176, 3], [64, 252, 5], [153, 252, 2], [316, 212, 4], [382, 270, 5]].forEach(([x, y, k]) => { r.put(t[k], x, y, { solid: [32, 20] }); steamy(x, y, k); if (k === 5) r.things.push({ id: 'table', x, y, h: 34, label: 'Sit down', hit: [x - 40, y - 56, x + 40, y + 2], spot: { x, y: y + 14 }, seat: { x: x + 31, y: y - 10, z: y + 1 } }); });
    // customers: s is the chair they sit on, -1 left and 1 right of the table
    for (const [id, name, x, y, s] of [['lim', 'Uncle Lim', 153, 176, -1], ['muthu', 'Uncle Muthu', 153, 176, 1], ['hana', 'Hana', 153, 252, -1], ['sofea', 'Sofea', 153, 252, 1], ['razak', 'Encik Razak', 316, 212, 1]]) r.folk.push({ id, name, extra: 1, x: x + s * 31, y: y - 10, z: y + 1, h: 37, sit: s, spot: { x: x + s * 18, y: y + 14 } });
    r.folk.push({ id: 'faiz', name: 'Faiz', extra: 1, x: 240, y: 176, h: 40, tray: 1, path: [[240, 172], [218, 206], [108, 210], [218, 206], [240, 172], [250, 210], [262, 246], [250, 210]] });
    r.folk.push({ id: 'uncle', name: 'Uncle', x: 330, y: 122, h: 37, spot: { x: 330, y: 160 } }, { id: 'pakabu', name: 'Pak Abu', x: 64, y: 157, h: 37, spot: { x: 64, y: 190 } });
    r.things.push({ id: 'menu', x: 134, y: 78, h: 8, hit: [76, 12, 194, 52], label: 'Read the menu', spot: { x: 134, y: 96 } }, { id: 'chiller', x: 42, y: 108, h: 80, label: 'Open the chiller', hit: [18, 24, 68, 112], spot: { x: 42, y: 122 } }, { id: 'machine', x: 296, y: 80, h: 38, label: 'Look at the coffee machine', hit: [270, 38, 356, 82], spot: { x: 284, y: 160 } });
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
    r.folk.push({ id: 'aina', name: 'Kak Aina', x: 306, y: 112, h: 37, spot: { x: 306, y: 150 } });
    r.things.push({ id: 'shelf', x: 84, y: 88, h: 34, label: 'Browse the shelf', hit: [16, 12, 154, 92], spot: { x: 84, y: 102 } }, { id: 'shelf', x: 78, y: 156, h: 34, label: 'Browse the shelf', hit: [26, 104, 130, 158], spot: { x: 78, y: 170 } }, { id: 'shelf', x: 78, y: 216, h: 34, label: 'Browse the shelf', hit: [26, 172, 130, 218], spot: { x: 78, y: 230 } }, { id: 'newbooks', x: 200, y: 160, h: 36, hit: [166, 118, 234, 164], label: 'Look at the new books', spot: { x: 200, y: 176 } });
    r.folk.push({ id: 'irfan', name: 'Irfan', extra: 1, x: 276, y: 236, h: 30, spot: { x: 246, y: 240 } });
  });

  // Nek Som's house, downstairs: a living room on the left, a green kitchen and the dining table on the right
  const wood = '#7a4a2e', green = '#4a8a62';
  const rumah = makeRoom('rumah', "Nek Som's house", 500, 372, 126, { wall: '#f1e4c6', dado: '#b98a5e', floor: 'boards', mat: '#e8a03a', cap: wood }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // kitchen walls and floor
    floorTiles(g, 270, 74, 220, 134, 'check'); plaster(g, 270, 10, 220, 64, green, 5); b(270, 10, 220, 5, dk(green, .3)); b(270, 15, 220, 2, dk(green, .15)); for (let i = 0; i < 212; i += 9) for (let k = 0; k < 2; k++) { b(270 + i, 50 + k * 8, 8, 7, '#f3f3ec'); b(270 + i, 50 + k * 8, 8, 1, '#ffffff'); b(270 + i, 56 + k * 8, 8, 1, '#d4dcd4'); } b(270, 207, 220, 2, '#a5764e');
    g.fillStyle = '#2a1c4834'; g.fillRect(270, 74, 220, 6);
    // the short wall between the living room and the kitchen
    b(260, 1, 11, 117, OUT); b(261, 1, 9, 116, wood); b(261, 1, 1, 116, lt(wood, .35)); b(261, 117, 9, 26, '#e4d2ae'); b(261, 117, 9, 1, '#ffffff'); b(260, 143, 11, 1, OUT); r.solid.push([262, 1, 7, 140]);
    // back counter with sink, stove and oven, then the counter down the right side
    const stone = '#d5d8de', cab = green, front = (x, y, w, h) => { b(x, y, w, h, dk(cab, .24)); b(x + 1, y + 1, w - 2, h - 2, cab); b(x + 1, y + 1, w - 2, 1, lt(cab, .35)); b(x + 3, y + 4, w - 6, h - 7, dk(cab, .12)); b(x + 4, y + 5, w - 8, h - 9, lt(cab, .06)); };
    b(316, 64, 140, 20, stone); b(316, 64, 140, 1, '#ffffff'); b(316, 84, 140, 2, dk(stone, .3)); for (const [x, w] of [[317, 22], [340, 22], [363, 22], [418, 20]]) { front(x, 86, w, 22); b(x + (w >> 1) - 1, 90, 3, 2, '#f2c14a'); } b(316, 108, 140, 3, dk(cab, .5));
    b(386, 86, 31, 22, '#3a4050'); b(387, 87, 29, 5, '#c4ccd6'); for (let i = 0; i < 4; i++) b(390 + i * 7, 88, 3, 3, '#4a5264'); b(389, 94, 25, 12, '#1e2430'); b(390, 95, 23, 5, '#5a4a4a'); b(389, 93, 25, 1, '#e8eef4'); b(396, 94, 11, 11, '#fbf3e4'); b(396, 94, 11, 1, '#d8433f'); b(396, 101, 11, 1, '#d8433f');
    b(388, 67, 28, 14, '#33283f'); for (const [x, y] of [[395, 71], [408, 71], [395, 77], [408, 77]]) { oval(g, x, y, 4, 2, '#5a5570'); oval(g, x, y, 2, 1, '#8a8aa4'); } b(402, 56, 13, 14, '#e0504a'); oval(g, 408, 56, 6, 2, '#f08a7a'); b(400, 60, 3, 2, '#e0504a'); b(406, 52, 5, 2, '#33283f'); r.steam.push([408, 52]);
    // hood
    b(396, 10, 12, 18, '#a9b2c0'); b(396, 10, 3, 18, '#d5dce6'); for (let i = 0; i < 14; i++) { const w = 7 + i * 1.1; b(402 - w | 0, 28 + i, w * 2 | 0, 1, i > 10 ? '#8a94a4' : mix('#c4ccd8', '#a4aebc', i / 14)); b(402 - w | 0, 28 + i, 2, 1, '#eef2f6'); } b(380, 41, 44, 3, '#7a8494');
    roomWindow(r, g, 326, 18, 44, 24, '#f3e6c8'); b(338, 67, 26, 13, '#9aa8b6'); b(340, 69, 22, 9, '#76889a'); b(341, 70, 20, 2, '#5f7082'); b(350, 58, 2, 10, '#dfe5ec'); b(350, 58, 7, 2, '#dfe5ec'); b(366, 58, 5, 11, '#4a98d0'); b(367, 55, 3, 3, '#fff'); b(319, 60, 14, 13, '#e8c08a'); b(319, 60, 14, 2, '#fbe0b4'); b(321, 64, 7, 6, '#33283f'); b(330, 64, 2, 2, '#d8433f');
    b(456, 64, 34, 146, stone); b(456, 64, 1, 146, '#ffffff'); b(455, 86, 1, 122, dk(stone, .4)); for (let i = 0; i < 40; i++) b(458 + hash(i, 61) * 30 | 0, 66 + hash(i, 62) * 138 | 0, 2, 1, dk(stone, .1)); for (const [y, c] of [[92, '#c08a5a'], [110, '#c08a5a']]) { oval(g, 474, y + 12, 9, 4, dk(c, .3)); b(465, y, 18, 12, c); oval(g, 474, y, 9, 4, lt(c, .35)); oval(g, 474, y, 3, 1, dk(c, .3)); } b(464, 136, 16, 22, '#f3f0ea'); b(466, 138, 12, 3, '#d8433f'); b(466, 143, 12, 12, '#e8e2ee'); b(462, 70, 20, 12, '#8a94a4'); oval(g, 472, 70, 10, 3, '#c4ccd8'); oval(g, 472, 70, 7, 2, '#5f6a7a');
    r.solid.push([314, 62, 142, 48], [456, 62, 36, 146]);
    r.put(fridgeTan(), 293, 116, { solid: [20, 14], box: 'fridge' }); r.put(island(), 408, 210, { solid: [82, 24] });
    // living room
    r.put(staircase('#5f9a72'), 72, 116, { solid: [58, 42] }); b(14, 10, 18, 34, OUT); b(15, 11, 16, 33, '#3a2830'); b(15, 11, 16, 8, '#241822');
    roomWindow(r, g, 148, 18, 22, 24); for (const [x, y, w, h, c] of [[226, 16, 22, 18, '#9ac4a8'], [230, 38, 16, 14, '#e8c48a'], [104, 14, 18, 22, '#e8a0a8']]) { b(x, y, w, h, wood); b(x + 2, y + 2, w - 4, h - 4, c); oval(g, x + (w >> 1), y + (h >> 1) + 1, 4, 4, '#c98a5e'); b(x + (w >> 1) - 4, y + h - 7, 9, 4, '#4a86a8'); }
    rug(g, 122, 136, 132, 92, '#4f8a72', '#f3e6c8');
    r.put(tv(0), 196, 112, { solid: [44, 20], screen: 1 }); r.put(coffeeTable(), 190, 180, { solid: [30, 14] }); r.put(sofaBack('#6fa07c'), 190, 236, { solid: [48, 20] }); r.put(armchair('#d08a5a'), 96, 206, { solid: [20, 16] });
    r.put(Array.from({ length: 8 }, (_, f) => fishTank(f)), 42, 184, { solid: [25, 16], fps: 5 }); r.put(floorLamp(), 32, 236, { solid: [5, 4] }); r.put(pot(1), 248, 162, { solid: [7, 5] }); r.put([0, 1, 2, 3, 4, 5].map(standFan), 250, 268, { solid: [10, 6], fps: 14 });
    r.put(shoeRack(), 56, 350, { solid: [20, 9] }); r.put(pot(0), 88, 350, { solid: [7, 5] }); r.put(pandanPot(), 174, 352, { solid: [9, 6] });
    // dining table on its striped rug
    rug(g, 290, 232, 184, 116, '#f3ecdc', '#d8b488', 1); r.put(diningSet(green), 382, 336, { solid: [62, 72] });
    r.folk.push({ id: 'neksom', name: 'Nek Som', x: 274, y: 226, h: 37 });
    r.things.push({ id: 'tv', x: 196, y: 110, h: 66, label: 'Watch TV', hit: [150, 46, 242, 114], spot: { x: 146, y: 128 } }, { id: 'kuih', x: 382, y: 300, h: 40, label: 'Peek under the cover', hit: [342, 262, 424, 318], spot: { x: 382, y: 252 } }, { id: 'fridge', x: 293, y: 114, h: 90, label: 'Open the fridge', hit: [270, 22, 316, 118], spot: { x: 292, y: 130 } }, { id: 'pandan', x: 174, y: 350, h: 48, label: 'Smell the pandan', hit: [152, 302, 196, 354], spot: { x: 154, y: 342 } }, { id: 'jars', x: 472, y: 122, h: 38, label: 'Open the big jars', hit: [460, 84, 490, 126], spot: { x: 444, y: 130 } }, { id: 'stove', x: 402, y: 106, h: 54, label: 'Look at the stove', hit: [384, 46, 420, 110], spot: { x: 402, y: 126 } }, { id: 'comel', x: 356, y: 182, h: 20, z: 212, label: 'Pat Comel', cat: 1, hit: [336, 156, 378, 186], spot: { x: 356, y: 224 } });
    r.stairs = { x: 130, y: 112, h: 40, label: 'Go upstairs', hit: [14, 20, 132, 118], spot: { x: 142, y: 114 }, leads: 'atas', climb: [30, 42], arrive: [136, 122] };
  });
  // Upstairs: a landing with a desk, a bathroom, and the bedroom with a view of the sea
  const atas = makeRoom('atas', 'Upstairs', 450, 320, 0, { wall: '#f1e4c6', dado: '#b98a5e', floor: 'boards', mat: '#000000', cap: wood }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // bedroom and bathroom walls
    backWall(g, 252, 10, 188, 64, '#bcd8dc', '#f6efe0'); floorTiles(g, 10, 240, 232, 66, 'mint'); b(8, 190, 236, 8, OUT); b(9, 191, 235, 6, wood); b(9, 191, 235, 1, lt(wood, .35)); backWall(g, 10, 198, 232, 44, '#d8ece6', '#7fbcc8', 'tiles');
    floorTiles(g, 176, 189, 38, 54, 'boards'); for (const x of [174, 214]) { b(x, 190, 3, 52, '#fbf3e4'); } r.solid.push([10, 192, 166, 48], [216, 192, 30, 48]);
    for (const [y0, y1] of [[1, 112], [160, 318]]) { b(242, y0, 10, y1 - y0, OUT); b(243, y0, 8, y1 - y0 - 1, wood); b(243, y0, 1, y1 - y0 - 1, lt(wood, .35)); r.solid.push([244, y0, 6, y1 - y0 - 2]); } b(243, 111, 8, 22, '#e4d2ae'); b(243, 111, 8, 1, '#fff'); r.solid.push([244, 100, 6, 30]);
    // the stairwell, with the steps going down into the dark
    b(14, 82, 106, 46, OUT); for (let i = 0; i < 8; i++) { const c = mix('#a8724c', '#241822', i / 8.5), x = 107 - i * 13; b(x, 83, 12, 44, c); b(x, 83, 12, 1, lt(c, .3)); b(x + 11, 83, 1, 44, dk(c, .35)); b(x, 90, 12, 30, mix('#5f9a72', '#1c2a24', i / 8.5)); } r.solid.push([12, 74, 104, 58]);
    r.put(banister(108), 66, 136, { solid: [54, 3] });
    // landing
    roomWindow(r, g, 150, 18, 48, 28, '#f0a07a'); r.put(study(), 188, 114, { solid: [36, 16] }); r.put(pot(1), 24, 182, { solid: [7, 5] }); oval(g, 168, 160, 40, 18, '#8a4a5a'); oval(g, 168, 160, 37, 16, '#d87a7a'); oval(g, 168, 160, 28, 11, '#f8dcc0'); oval(g, 168, 160, 14, 5, '#d87a7a'); for (const [x, c] of [[214, '#9ac4a8'], [128, '#e8c48a']]) { b(x, 20, 16, 20, wood); b(x + 2, 22, 12, 16, c); }
    // bathroom
    b(24, 206, 30, 26, '#8a9aac'); b(26, 208, 26, 22, '#bfe4f0'); for (let i = 0; i < 12; i++) b(44 - i, 210 + i, 3, 1, '#f0fbff'); r.put(basin(), 40, 256, { solid: [16, 10] }); r.put(bathtub(), 104, 292, { solid: [40, 18] }); r.put(toilet(), 154, 262, { solid: [11, 10] }); r.put(pot(1), 226, 298, { solid: [7, 5] }); b(188, 270, 32, 18, '#7fc4c0'); b(189, 271, 30, 16, '#a9e0d8'); for (let i = 0; i < 30; i += 3) b(189 + i, 271, 1, 16, '#c9f0ea');
    // bedroom
    seaWindow(r, g, 296, 16, 74, 38); r.put(wardrobe(), 284, 112, { solid: [29, 12] }); r.put(bed(), 400, 186, { solid: [32, 78] }); r.put(nightstand(), 350, 110, { solid: [13, 9] }); oval(g, 322, 210, 46, 24, '#a86a8a'); oval(g, 322, 210, 43, 22, '#f0b8cc'); oval(g, 322, 210, 30, 14, '#fbe4ec'); oval(g, 322, 210, 13, 6, '#f0b8cc');
    r.put(sewing(), 286, 296, { solid: [24, 12] }); r.put(dresser(), 394, 298, { solid: [30, 12] }); r.put(armchair('#7aa8c0'), 416, 250, { solid: [20, 16] }); r.put(pot(0), 336, 298, { solid: [7, 5] });
    r.things.push({ id: 'album', x: 188, y: 112, h: 44, label: 'Look at the photo album', hit: [150, 60, 226, 116], spot: { x: 188, y: 128 } }, { id: 'sea', x: 330, y: 80, h: 24, label: 'Look at the sea', hit: [290, 10, 376, 62], spot: { x: 328, y: 126 } }, { id: 'wardrobe', x: 284, y: 110, h: 84, label: 'Change clothes', hit: [254, 22, 314, 114], spot: { x: 284, y: 126 } }, { id: 'nap', x: 368, y: 160, h: 30, label: 'Take a nap', hit: [366, 84, 434, 188], spot: { x: 358, y: 164 } }, { id: 'sewing', x: 286, y: 294, h: 44, label: 'Look at the sewing machine', hit: [260, 246, 312, 298], spot: { x: 300, y: 276 } });
    r.stairs = { x: 122, y: 108, h: 34, label: 'Go downstairs', hit: [12, 80, 122, 138], spot: { x: 134, y: 110 }, leads: 'rumah', climb: [62, 112], arrive: [160, 122] };
  });
  const runcit = makeRoom('runcit', 'Kedai Runcit', 440, 300, 220, { wall: '#fbe6b4', dado: '#6fb4c4', kind: 'tiles', floor: 'cream', mat: '#3f8a96' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    goodsShelf(g, 78, 14, 84, 76, 3); goodsShelf(g, 164, 14, 84, 76, 31); r.solid.push([76, 60, 174, 32]);
    // Mak Cik's corner: packets on strings, a shelf of jars, a small fan and a calendar
    for (let i = 0; i < 9; i++) { const x = 270 + i * 12; b(x + 3, 10, 1, 40, '#8a5a3c'); for (let k = 0; k < 4; k++) { const c = GOODS[(i + k * 2) % 7]; b(x, 16 + k * 9, 8, 7, c); b(x, 16 + k * 9, 8, 1, lt(c, .5)); b(x + 2, 19 + k * 9, 4, 2, lt(c, .7)); } }
    b(388, 14, 24, 30, '#fff'); b(388, 14, 24, 8, '#3f8a96'); sign(g, '23', 400, 27, '#3f8a96'); slab(g, 266, 64, 162, 14, 16, '#5a8fa0', '#e8f0f2'); goods(g, 270, 52, 100, 16, 71); goods(g, 270, 80, 154, 12, 90); r.solid.push([266, 64, 162, 32], [264, 80, 164, 60]);
    r.put(shopCounter(), 346, 148, { solid: [80, 24] }); r.put(chiller(), 42, 110, { solid: [22, 14], box: 'chiller' });
    const s = [gondola(2, 0), gondola(6, 1)]; r.put(s[0], 92, 172, { solid: [50, 20] }); r.put(s[1], 92, 240, { solid: [50, 20] });
    r.put(freezer(), 344, 214, { solid: [42, 24] }); r.put(vegCrates(), 344, 276, { solid: [44, 22] }); r.put(riceSacks(), 184, 170, { solid: [32, 16] }); r.put(pot(1), 412, 246, { solid: [7, 5] }); r.put(crates(), 162, 282, { solid: [17, 6] }); r.put(basketStack(), 272, 282, { solid: [14, 8] });
    r.folk.push({ id: 'makcik', name: 'Mak Cik', x: 312, y: 122, h: 37, spot: { x: 312, y: 160 } }, { id: 'zati', name: 'Zati', extra: 1, x: 120, y: 118, h: 37, up: 1 }, { id: 'johan', name: 'Johan', extra: 1, x: 402, y: 162, h: 32, up: 1, spot: { x: 404, y: 178 } });
    r.things.push({ id: 'snacks', x: 368, y: 146, h: 34, label: 'Pick a snack', hit: [342, 104, 424, 150], spot: { x: 368, y: 160 } }, { id: 'chiller', x: 42, y: 108, h: 80, label: 'Open the chiller', hit: [18, 24, 68, 112], spot: { x: 42, y: 122 } }, { id: 'freezer', x: 344, y: 212, h: 38, label: 'Open the freezer', hit: [300, 168, 388, 216], spot: { x: 344, y: 228 } }, { id: 'dry', x: 206, y: 88, h: 60, label: 'Look at the dry goods', hit: [76, 12, 250, 92], spot: { x: 206, y: 104 } }, { id: 'pantry', x: 92, y: 172, h: 48, label: 'Bread, eggs and more', hit: [40, 118, 144, 174], spot: { x: 92, y: 186 } }, { id: 'pantry', x: 92, y: 240, h: 48, label: 'Bread, eggs and more', hit: [40, 186, 144, 242], spot: { x: 92, y: 254 } }, { id: 'veg', x: 344, y: 272, h: 36, label: 'Fruit and vegetables', hit: [296, 214, 392, 278], spot: { x: 288, y: 266 } }, { id: 'basket', x: 272, y: 280, h: 30, label: 'Take a basket', hit: [254, 248, 291, 284], spot: { x: 250, y: 272 } });
  });
  const bunga = makeRoom('bunga', 'Kedai Bunga', 440, 300, 222, { wall: '#fbe2dc', dado: '#9ac8a0', kind: 'tiles', floor: 'rose', mat: '#c85a7c' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // rolls of wrapping paper and ribbon behind the counter
    for (let k = 0; k < 3; k++) { const y = 18 + k * 13; b(272, y + 9, 108, 2, '#8a5a3c'); for (let i = 0; i < 3; i++) { const c = [['#f4b4c6', '#f6e4b0', '#a4d6c2'], ['#c6b2e6', '#f0a08a', '#8fc4e0'], ['#c99a66', '#ffffff', '#f4b4c6']][k][i], x = 274 + i * 35; b(x, y, 32, 9, dk(c, .2)); b(x, y, 32, 7, c); b(x, y, 32, 2, lt(c, .55)); b(x, y, 3, 9, '#fbf3e4'); b(x + 1, y + 3, 1, 3, '#8a5a3c'); for (let q = 7; q < 30; q += 5) b(x + q, y + 3 + q % 2, 2, 2, lt(c, .5)); } }
    for (let i = 0; i < 6; i++) { const c = ['#cf2e3c', '#e0a83a', '#3f9a62', '#7a62b4', '#e0668c', '#4a86c8'][i], x = 392 + i % 2 * 18, y = 24 + (i >> 1) * 15; b(x - 1, y - 8, 1, 4, '#8a5a3c'); oval(g, x, y, 6, 6, dk(c, .2)); oval(g, x, y - 1, 6, 5, c); oval(g, x, y - 1, 2, 2, '#fbf3e4'); b(x + 4, y, 2, 8, c); }
    slab(g, 266, 64, 162, 14, 16, '#9a6a48', '#f0d8b8'); for (const [x, k] of [[272, 'mawar'], [296, 'daisi'], [320, 'merah'], [380, 'lili'], [404, 'orkid']]) bucket(g, x, 42, k, x % 3, x); r.solid.push([266, 64, 162, 32], [264, 80, 164, 60]);
    r.put(flowerWall(), 134, 114, { solid: [116, 34] }); r.put(flowerCounter(), 346, 148, { solid: [80, 24] });
    r.put(bunchTable(), 74, 214, { solid: [40, 18] }); r.put(plantStand(), 178, 222, { solid: [42, 12] }); r.put(flowerCooler(), 394, 268, { solid: [28, 14] });
    r.put(flowerCart(['raya', 'melur']), 316, 282, { solid: [23, 8] }); r.put(pot(0), 30, 280, { solid: [7, 5] }); r.put(pot(1), 56, 284, { solid: [7, 5] }); r.put(pot(2), 264, 112, { solid: [7, 5] });
    r.folk.push({ id: 'melur', name: 'Kak Melur', x: 318, y: 122, h: 37, spot: { x: 318, y: 160 } }, { id: 'syafiq', name: 'Syafiq', extra: 1, x: 336, y: 214, h: 38 }, { id: 'alya', name: 'Alya', extra: 1, x: 60, y: 142, h: 31, up: 1 });
    r.things.push({ id: 'stems', x: 134, y: 112, h: 70, label: 'Make a bouquet', hit: [16, 18, 252, 114], spot: { x: 142, y: 128 } }, { id: 'ready', x: 74, y: 212, h: 52, label: 'Look at the bouquets', hit: [28, 150, 120, 216], spot: { x: 74, y: 230 } }, { id: 'cactus', x: 178, y: 220, h: 56, label: 'Look at the plants', hit: [134, 160, 224, 224], spot: { x: 178, y: 238 } }, { id: 'cooler', x: 394, y: 266, h: 84, label: 'Look in the flower fridge', hit: [364, 178, 424, 270], spot: { x: 394, y: 280 } });
  });
  const kek = makeRoom('kek', 'Kedai Kek', 440, 300, 220, { wall: '#fdeee0', dado: '#f0a8bc', kind: 'tiles', floor: 'petal', mat: '#c8607c' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // bunting, a shelf of cake stands, and a pink neon sign
    for (let i = 0; i < 27; i++) { const x = 14 + i * 9, y = 13 + Math.round(Math.abs(Math.sin(i / 27 * 9.4)) * 7); b(x, y, 9, 1, '#a5748a'); for (let k = 0; k < 5; k++) b(x + 1 + (k >> 1), y + 1 + k, 7 - (k >> 1) * 2, 1, ['#f0607a', '#8fd0c4', '#f6cf7a', '#c4b0e8'][i % 4]); }
    b(96, 46, 150, 3, '#c98a5e'); b(96, 46, 150, 1, '#f0c090'); for (let i = 0; i < 6; i++) { const x = 104 + i * 24; b(x + 5, 42, 5, 4, '#dfe5ee'); b(x - 1, 41, 17, 2, '#ffffff'); dotCake(g, x, 41, i * 2 + 1); }
    pill(g, 268, 14, 66, 16, 3, '#6b3048'); sign(g, 'KEK KEK!', 301, 18, '#ff9ac0', '#c8385e');
    slab(g, 266, 64, 162, 14, 16, '#c98a5e', '#fbf3e4'); r.put([0, 1, 2, 3].map(ovenPic), 392, 88, { fps: 2 }); r.put(trayRack(), 352, 88); for (const [x, c] of [[272, '#fbf3e4'], [290, '#e8c890'], [308, '#8a5236']]) { pill(g, x, 50, 14, 18, 2, '#d5ecf0'); b(x + 1, 55, 12, 12, c); b(x, 48, 14, 4, '#c8385e'); b(x, 48, 14, 1, '#f0a0b8'); } r.solid.push([266, 64, 162, 32], [264, 80, 164, 60]);
    r.steam.push([382, 24], [400, 24]);
    r.put(kekCounter(), 346, 148, { solid: [80, 24] }); r.put(cakeCase(), 148, 132, { solid: [92, 26] }); r.put(towerCake(), 36, 118, { solid: [22, 14] }); r.put(decorTable(), 86, 232, { solid: [52, 18] });
    const t = [cafeSet(0), cafeSet(1)]; r.put(t[0], 330, 232, { solid: [32, 14] }); r.put(t[1], 392, 274, { solid: [32, 14] }); r.put(pot(1), 416, 204, { solid: [7, 5] }); r.put(pot(0), 28, 280, { solid: [7, 5] }); r.put(pot(2), 268, 284, { solid: [7, 5] });
    r.folk.push({ id: 'zul', name: 'Abang Zul', x: 330, y: 122, h: 40, spot: { x: 330, y: 160 } }, { id: 'jia', name: 'Jia', extra: 1, x: 208, y: 214, h: 37 }, { id: 'haikal', name: 'Haikal', extra: 1, x: 104, y: 146, h: 31, up: 1 });
    r.things.push({ id: 'keks', x: 158, y: 130, h: 54, label: 'Look at the cakes', hit: [56, 64, 242, 134], spot: { x: 168, y: 148 } }, { id: 'decor', x: 86, y: 230, h: 46, label: 'Decorate a cake', hit: [32, 172, 140, 234], spot: { x: 86, y: 250 } }, { id: 'tower', x: 36, y: 116, h: 78, label: 'Look at the big cake', hit: [10, 28, 60, 120], spot: { x: 38, y: 134 } }, { id: 'oven', x: 392, y: 90, h: 60, label: 'Smell the oven', hit: [366, 26, 420, 92], spot: { x: 392, y: 164 } });
  });
  const arked = makeRoom('arked', 'Arked Lorong 8', 580, 300, 222, { wall: '#5a4a9c', dado: '#3a2e74', floor: 'carpet', mat: '#e0407a', cap: '#2c2352' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // a neon sign, a strip of lights and the prize shelf
    pill(g, 150, 13, 104, 20, 4, '#1c1438'); sign(g, 'ARKED LORONG 8', 202, 19, '#ff8ac0', '#c02a7a'); for (let i = 0; i < 25; i++) { b(152 + i * 4, 11, 2, 2, ['#ffe45a', '#6fe0f0', '#ff8ac0'][i % 3]); b(152 + i * 4, 33, 2, 2, ['#6fe0f0', '#ff8ac0', '#ffe45a'][i % 3]); }
    b(20, 46, 116, 3, '#c98a5e'); b(20, 46, 116, 1, '#f0c090'); ARKED.PLUSH.slice(0, 5).forEach((p, i) => g.drawImage(ARKED.plushPic(p), 21 + i * 23, 21));
    for (const [x, c, t] of [[264, '#e0404a', 'BARU'], [304, '#3f9a7c', 'JAGUH']]) { b(x, 13, 30, 22, OUT); b(x + 1, 14, 28, 20, '#fff4dc'); b(x + 1, 14, 28, 8, c); tiny(g, t, x + 15, 16, '#ffffff'); for (let i = 0; i < 3; i++) b(x + 5, 24 + i * 3, 20 - i * 4, 1, '#a58a7a'); }
    r.put([0, 1].map(tokenCounter), 78, 148, { solid: [57, 24], fps: 1.5 }); r.solid.push([14, 80, 122, 60]);
    const F = [0, 1, 2, 3, 4, 5, 6, 7]; for (const [id, x] of [['kapcai', 166], ['kuih', 213], ['tarik', 260], ['lompat', 307]]) { r.put(F.map(f => cabinetArt(id, f)), x, 118, { solid: [21, 20], fps: 4 }); r.things.push({ id, x, y: 118, h: 80, label: 'Play ' + CABINETS[id].name, hit: [x - 22, 36, x + 22, 122], spot: { x, y: 134 } }); } r.put(F.map(clawArt), 374, 122, { solid: [27, 22], fps: 3 });
    // the light from the screens falls on the carpet
    for (const [x, c] of [[166, '#6f8af0'], [213, '#7fe0c0'], [260, '#ffc080'], [307, '#7fd0ff'], [374, '#ffb0dc']]) for (let y = 0; y < 22; y++) { g.fillStyle = c + '16'; const w = 20 + y * .5 | 0; g.fillRect(x - w, 116 + y, w * 2, 1); }
    r.put(Array.from({ length: 12 }, (_, f) => hockeyTable(f)), 118, 236, { solid: [50, 24], fps: 9 }); r.put([0, 1, 2, 3].map(rideArt), 290, 236, { solid: [22, 12], fps: 2.5 }); r.put(pot(2), 552, 284, { solid: [7, 5] });
    // the stairs up to the photo booths, and somewhere to wait for your turn
    r.put(flipArt(staircase('#c0407a')), 508, 116, { solid: [58, 42] }); b(548, 10, 18, 34, OUT); b(549, 11, 16, 33, '#241838'); pill(g, 424, 14, 108, 20, 4, '#1c1438'); sign(g, 'PHOTO BOOTHS', 472, 20, '#8fe8f8', '#2a6a9a'); for (let i = 0; i < 5; i++) { b(520 + (i < 3 ? i : 4 - i) - 1, 19 + i * 2, 3, 2, '#ffe45a'); }
    rug(g, 402, 186, 134, 84, '#3f6aa8', '#ffd98a'); r.put(armchair('#e0708a'), 430, 236, { solid: [20, 16] }); r.put(armchair('#4aa8a0'), 508, 236, { solid: [20, 16] }); r.put(coffeeTable(), 469, 232, { solid: [18, 12] }); r.put(pot(0), 28, 284, { solid: [7, 5] });
    r.folk.push({ id: 'amir', name: 'Abang Amir', x: 92, y: 122, h: 40, spot: { x: 92, y: 160 } }, { id: 'kavin', name: 'Kavin', extra: 1, x: 56, y: 226, h: 31, look: 'r' }, { id: 'xinyi', name: 'Xin Yi', extra: 1, x: 181, y: 226, h: 31, look: 'l' });
    r.things.push({ id: 'hoki', x: 118, y: 236, h: 46, label: 'Play Hoki Angin', hit: [64, 186, 172, 240], spot: { x: 118, y: 254 } }, { id: 'capit', x: 374, y: 122, h: 90, label: 'Play the claw machine', hit: [346, 30, 402, 126], spot: { x: 374, y: 138 } }, { id: 'ride', x: 290, y: 236, h: 48, label: 'Look at the little boat', hit: [260, 184, 320, 240], spot: { x: 290, y: 252 } });
    r.stairs = { x: 450, y: 112, h: 40, label: 'Go upstairs', hit: [448, 20, 566, 118], spot: { x: 438, y: 114 }, leads: 'arkedatas', climb: [550, 42], arrive: [444, 122], right: 1 };
  });
  // Upstairs: five photo booths in the wall, and machines still under their dust sheets
  const arkedatas = makeRoom('arkedatas', 'Arked upstairs', 580, 340, 0, { wall: '#4a4a9c', dado: '#2e2c6e', floor: 'carpet', mat: '#000000', cap: '#2c2352' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    BACKDROPS.forEach((k, i) => { const x = 56 + i * 86; r.things.push({ id: 'booth', theme: i, x, y: 80, h: 62, label: `Step into ${k.name}`, hit: [x - 40, 8, x + 40, 84], spot: { x, y: 94 } }); });
    // the curtains are only painted once somebody comes up here
    r.lazy = () => BACKDROPS.forEach((k, i) => { const f = boothDoor(i); r.props.push({ img: f[0], frames: f, fps: 2, x: 56 + i * 86, y: 79, z: -60 }); });
    b(460, 82, 106, 46, OUT); for (let i = 0; i < 8; i++) { const c = mix('#8a5a9c', '#1c1428', i / 8.5), x = 461 + i * 13; b(x, 83, 12, 44, c); b(x, 83, 12, 1, lt(c, .3)); b(x, 83, 1, 44, dk(c, .35)); b(x, 90, 12, 30, mix('#c0407a', '#2a1428', i / 8.5)); }
    r.solid.push([464, 74, 104, 58]); r.put(banister(108), 514, 136, { solid: [54, 3] }); pill(g, 468, 16, 92, 20, 4, '#1c1438'); sign(g, 'GAMES BELOW', 514, 22, '#ff8ac0', '#c02a7a');
    const at = (x, y, wide, c, k) => { r.put(coveredArt(c, wide, k), x, y, { solid: [wide ? 48 : 22, 20] }); r.things.push({ id: 'covered', x, y, h: wide ? 50 : 78, label: 'Peek under the sheet', hit: [x - (wide ? 54 : 26), y - (wide ? 56 : 82), x + (wide ? 54 : 26), y + 4], spot: { x, y: y + 16 } }); };
    [[52, '#b8a8d8'], [108, '#a8c0dc'], [164, '#d8b0c4'], [220, '#b4c8b8']].forEach(([x, c], k) => at(x, 202, 0, c, k)); at(316, 202, 1, '#c8b8a4', 5);
    at(86, 304, 1, '#a8b8dc', 6); [[176, '#d8c4a0'], [232, '#b8a8d8'], [288, '#a8d0cc']].forEach(([x, c], k) => at(x, 304, 0, c, k + 7));
    // Abang Zaki's corner: a toolbox, a ladder and too many cables
    const box2 = sheet(34, 24), q = (...a) => box(box2, ...a); q(3, 9, 28, 13, '#d8434a'); q(3, 9, 28, 3, '#f47a6a'); q(11, 4, 12, 2, '#33283f'); q(11, 4, 2, 5, '#33283f'); q(21, 4, 2, 5, '#33283f'); q(15, 12, 4, 3, '#ffd23e'); r.put(finish(box2, .05), 424, 222, { solid: [14, 7] });
    for (let i = 0; i < 90; i++) b(386 + i, 236 + Math.round(Math.sin(i * .16) * 6), 2, 2, '#241838'); r.put(pot(2), 552, 318, { solid: [7, 5] }); r.put(pot(0), 350, 318, { solid: [7, 5] }); r.put(sofaBack('#5a7ac0'), 474, 308, { solid: [48, 20] });
    r.folk.push({ id: 'zaki', name: 'Abang Zaki', extra: 1, x: 456, y: 218, h: 40 });
    r.stairs = { x: 458, y: 108, h: 34, label: 'Go downstairs', hit: [458, 80, 568, 138], spot: { x: 446, y: 110 }, leads: 'arked', climb: [518, 112], arrive: [424, 134], right: 1 };
  });
  const airport = makeRoom('airport', 'KLIA', 440, 300, 222, { wall: '#dfeaf4', dado: '#8fb4d4', floor: 'star', mat: '#e0b83e' }, (g, r) => {
    const b = (...a) => box(g, ...a);
    // a big window onto the runway, and the departures board
    b(22, 12, 176, 40, OUT); b(24, 14, 172, 36, '#9fd4f4'); b(24, 40, 172, 10, '#8a8a9a'); for (let x = 30; x < 190; x += 22) b(x, 45, 12, 1, '#f4f2f8');
    pill(g, 70, 26, 62, 13, 6, '#f8fafc'); b(74, 34, 52, 2, '#d8434a'); b(72, 17, 9, 11, '#d8434a'); b(94, 36, 18, 8, '#c4ccd8'); for (let i = 0; i < 6; i++) b(90 + i * 6, 29, 3, 3, '#4a7ec0'); for (const x of [68, 112]) b(x, 14, 1, 36, '#ffffff66');
    b(292, 8, 126, 53, OUT); b(294, 10, 122, 49, '#1c1438'); sign(g, 'DEPARTURES', 355, 14, '#ffe45a'); sign(g, 'JAPAN  GATE 8', 355, 24, '#8ff0a0'); sign(g, 'UK     GATE 9', 355, 33, '#8ff0a0'); sign(g, 'EGYPT  GATE 10', 355, 42, '#8ff0a0'); sign(g, 'KENYA  GATE 11', 355, 51, '#8ff0a0');
    pill(g, 206, 16, 78, 18, 4, '#2f4a7a'); sign(g, 'CHECK-IN', 245, 22, '#ffffff');
    const desk = sheet(108, 40), d = (...a) => box(desk, ...a); d(2, 8, 104, 30, '#3f6ab8'); d(2, 8, 104, 5, '#f4f2f8'); d(16, 1, 18, 10, '#33283f'); d(18, 3, 14, 6, '#8fe0f8'); sign(desk, 'TICKETS', 66, 20, '#ffffff'); r.put(finish(desk, .06), 245, 120, { solid: [54, 24] });
    const seat = sheet(84, 34), s = (...a) => box(seat, ...a); for (let i = 0; i < 4; i++) { s(2 + i * 20, 4, 18, 16, '#d8584a'); s(2 + i * 20, 20, 18, 7, '#b83c34'); s(9 + i * 20, 27, 3, 6, '#4a4458'); } for (const x of [70, 356]) r.put(finish(seat, .06), x, 220, { solid: [42, 12] });
    const bags = sheet(34, 30), c = (...a) => box(bags, ...a); c(2, 10, 17, 18, '#3f9a7c'); c(7, 5, 7, 6, '#33283f'); c(21, 16, 11, 12, '#e8a03c'); r.put(finish(bags, .06), 150, 222, { solid: [16, 8] });
    r.put(pot(2), 416, 280, { solid: [7, 5] }); r.put(pot(0), 28, 284, { solid: [7, 5] });
    r.folk.push({ id: 'farah', name: 'Kak Farah', extra: 1, x: 245, y: 94, h: 40, spot: { x: 245, y: 140 } });
    r.things.push({ id: 'departures', x: 355, y: 70, h: 50, label: 'Read the departures board', hit: [292, 10, 418, 56], spot: { x: 355, y: 100 } });
  });
  return { kopi, buku, rumah, atas, runcit, bunga, kek, arked, arkedatas, airport, japan: japanPlace(), uk: ukPlace(), egypt: egyptPlace(), kenya: kenyaPlace() };
}

// Where each front door is out in the town, and which room is behind it
const DOORS = [
  { room: 'airport', x: 560, y: 712, h: 48, label: 'Take the teksi to the airport' },
  { room: 'kopi', x: 288, y: 668, h: 36, label: 'Go inside Kedai Kopi' },
  { room: 'arked', x: 164, y: 668, h: 36, label: 'Go inside Arked Lorong 8' },
  { room: 'buku', x: 744, y: 200, h: 36, label: 'Go inside Kedai Buku' },
  { room: 'runcit', x: 412, y: 200, h: 36, label: 'Go inside Kedai Runcit' },
  { room: 'kek', x: 992, y: 200, h: 36, label: 'Go inside Kedai Kek' },
  { room: 'bunga', x: 288, y: 434, h: 36, label: 'Go inside Kedai Bunga' },
  { room: 'rumah', x: 1675, y: 180, h: 40, label: 'Knock on the door' },
];

// Buildings with more than one floor, from the ground up, and the building that each other room belongs to
const FLOORS = { rumah: ['rumah', 'atas'], arked: ['arked', 'arkedatas'] };
const doorFor = room => ({ atas: 'rumah', arkedatas: 'arked', japan: 'airport', uk: 'airport', egypt: 'airport', kenya: 'airport', away: 'airport' })[room] || room;
// What you can do in each room, for the map
const ABOUT = {
  kopi: ['Order kopi and kuih from Uncle', 'Sit down with your drink', 'Open the chiller'], buku: ['Pick a book and read it', 'Pat Comel the cat'], runcit: ['Take a basket and do your shopping', 'Pay Mak Cik at the counter'],
  bunga: ['Make your own bouquet', 'Look at the flower fridge'], kek: ['Buy cakes and donuts', 'Decorate a cake'], rumah: ['Watch TV with Nek Som', 'Cook in the kitchen'], atas: ['Change your clothes', 'Take a nap to change the time of day', 'Look at the sea'],
  arked: ['Four arcade games, for one or two players', 'Hoki Angin and the claw machine', 'Get tokens from Abang Amir'], arkedatas: ['Five photo booths', 'New games, coming soon'], airport: ['Check in with Kak Farah and fly to Japan, the United Kingdom, Egypt or Kenya'],
};

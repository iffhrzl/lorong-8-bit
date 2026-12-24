// The neighbourhood: where everything stands, and how the ground, shops, houses and sea are drawn.
// All sizes are in art pixels. x runs left to right, y runs top to bottom.

const WORLD_W = 1860, WORLD_H = 1420;
const LANES = [60, 640, 1220, 1800];               // middle of each road running up and down
const ROWS = [196, 430, 664, 898];                 // front line of each row of buildings
const BLOCKS = [102, 682, 1262], BLOCK_W = 496;    // the three blocks between the lanes
const ROAD = 50;                                   // middle of the road, measured from a front line
const NAMES = ['Lorong 6', 'Lorong 7', 'Lorong 8', 'Jalan Jeti'];
const SHOP_W = 124, SHOP_H = 136;

// [block, row, shops from left to right]. An empty name is a closed shop, 'home' has people upstairs only.
const SHOPS = [
  [0, 0, ['dobi', 'home', 'runcit', 'jahit']],
  [1, 0, ['buku', '', 'kek', 'home']],
  [0, 1, ['gunting', 'bunga', '', 'roti']],
  [0, 2, ['arked', 'kopi', 'home', 'bakar']],
  [1, 2, ['cendol', '', 'home', 'ikan']],
  [2, 3, ['ikan', 'bakar', '', 'cendol']],
];
const SIGNS = {
  kopi: ['KEDAI KOPI', '#c0343c', '#ffe9a8'], runcit: ['KEDAI RUNCIT', '#f6c94e', '#2a3f86'], dobi: ['DOBI', '#3f95b8', '#ffffff'],
  buku: ['KEDAI BUKU', '#35564e', '#f7e2b0'], gunting: ['GUNTING RAMBUT', '#fbf3e4', '#c0343c'], bunga: ['KEDAI BUNGA', '#5a9a62', '#fff0f4'],
  roti: ['ROTI CANAI', '#ec8034', '#fff8e0'], jahit: ['TUKANG JAHIT', '#8656a0', '#ffeaf4'], kek: ['KEDAI KEK', '#f4b0c0', '#7a2a4a'],
  arked: ['ARKED 8', '#4a3a94', '#ffe45a'], cendol: ['CENDOL', '#5aa886', '#fffbe0'], ikan: ['IKAN SEGAR', '#3a78b0', '#ffffff'], bakar: ['IKAN BAKAR', '#d85a34', '#ffeeb0'],
};
const PAINT = [
  { wall: '#d98a92', trim: '#fbeae0', shut: '#4f9a92' }, { wall: '#eec06a', trim: '#fff4d8', shut: '#4f8a64' }, { wall: '#7dbcb4', trim: '#f3faec', shut: '#a85a44' },
  { wall: '#a3aee0', trim: '#f6f3ff', shut: '#dca94e' }, { wall: '#e8a888', trim: '#fff0de', shut: '#4a7ea8' }, { wall: '#f3e4c8', trim: '#ffffff', shut: '#3f8a8a' }, { wall: '#b8cf8e', trim: '#fbf9e4', shut: '#8a5a7a' },
];

const SOLID = [], PROPS = [], SMOKE = [], POOLS = [];   // things to bump into, things to draw, smoke, light on the ground
const block = (x, y, w, h) => SOLID.push([x, y, w, h]);

/* ---------- Shops ---------- */

const GOODS = ['#e0503f', '#f4bd3e', '#4a98ba', '#67b062', '#ee8238', '#fbf3e4', '#b05a9c'];

const TILE = ['#c86a48', '#b85a4a', '#d07c50', '#a8564c', '#5f86a0', '#c4784a', '#6a9a80'];
// The roof takes up the back half of every shop: 124 wide, 68 deep
function shopRoof(g, x, y, n, p) {
  const w = SHOP_W, c = TILE[n * 2 % 7], b = (dx, dy, bw, bh, col) => box(g, x + dx, y + dy, bw, bh, col);
  const aircon = (dx, dy) => { b(dx, dy, 22, 20, OUT); b(dx + 1, dy + 1, 20, 12, '#eef1f5'); b(dx + 1, dy + 13, 20, 6, '#a9b2c0'); oval(g, x + dx + 11, y + dy + 7, 6, 4, '#7b8498'); oval(g, x + dx + 11, y + dy + 7, 3, 2, '#4a4a66'); for (let i = 3; i < 19; i += 3) b(dx + i, dy + 15, 1, 3, '#7b8498'); };
  const tank = (dx, dy) => { for (const l of [3, 21]) b(dx + l, dy + 24, 3, 9, '#6a6480'); b(dx, dy + 8, 27, 18, '#2f86a4'); oval(g, x + dx + 13, y + dy + 26, 13, 5, '#256f8c'); b(dx + 1, dy + 8, 4, 17, '#7fd0e4'); b(dx + 21, dy + 8, 5, 18, '#1f6480'); for (const l of [13, 19]) b(dx, dy + l, 27, 1, '#256f8c'); oval(g, x + dx + 13, y + dy + 8, 14, 6, '#5ab4cc'); oval(g, x + dx + 13, y + dy + 7, 11, 4, '#8fdcea'); oval(g, x + dx + 13, y + dy + 7, 4, 2, '#2f86a4'); };
  const skylight = (dx, dy) => { b(dx, dy, 24, 19, OUT); b(dx + 1, dy + 1, 22, 17, '#f6ead2'); b(dx + 3, dy + 3, 18, 12, '#3f78a0'); for (let i = 0; i < 11; i++) { b(dx + 14 - i, dy + 3 + i, 3, 1, '#a9d6e6'); } b(dx + 11, dy + 3, 2, 12, '#f6ead2'); b(dx + 1, dy + 16, 22, 2, '#c9b8a0'); GLOWS.push([x + dx + 3, y + dy + 3, 18, 12]); };
  const kind = [0, 1, 2, 3, 1][n % 5];
  if (kind === 2) {
    // flat roof: walls all round, with the floor sunk below them
    b(0, 0, w, 68, OUT); plaster(g, x + 1, y + 1, w - 2, 66, lt(p.trim, .1), n); plaster(g, x + 6, y + 6, w - 12, 55, '#b4b0c2', n + 1);
    b(6, 6, w - 12, 9, dk(p.wall, .22)); b(6, 6, w - 12, 1, dk(p.wall, .5)); b(6, 15, w - 12, 5, '#8a86a0'); b(6, 6, 5, 55, '#8a86a0'); for (let i = 12; i < 114; i += 17) b(i, 20, 1, 41, '#a29eb2'); for (let j = 28; j < 60; j += 14) b(11, j, w - 17, 1, '#a29eb2');
    b(1, 61, w - 2, 6, lt(p.trim, .3)); b(1, 66, w - 2, 1, dk(p.trim, .3)); b(1, 1, w - 2, 1, '#ffffff');
    b(18, 50, 32, 5, '#8a86a0'); tank(17, 18); aircon(56, 40);
    // washing on a line
    b(66, 18, 2, 18, '#6a6480'); b(112, 18, 2, 18, '#6a6480'); b(66, 19, 48, 1, '#fff'); [['#e0605a', 9], ['#fbf6ea', 12], ['#7fb4d8', 8], ['#f4d06a', 11], ['#9ad0a8', 9]].forEach(([k, h], i) => { b(69 + i * 9, 20, 7, h, k); b(69 + i * 9, 20, 1, h, lt(k, .5)); b(69 + i * 9, 19 + h, 7, 1, dk(k, .3)); }); b(70, 37, 42, 3, '#8a86a0');
  } else if (kind === 1) {
    // pointed roof with its ridge running away from the street
    b(0, 0, w, 68, '#6f6a84'); b(0, 0, w, 1, OUT); for (let i = 0; i < 20; i++) { b(0, 0 + i, 30 - (i * 1.6 | 0), 1, i % 5 === 4 ? '#5f5a74' : '#7d7890'); b(w - 30 + (i * 1.6 | 0), i, 30 - (i * 1.6 | 0), 1, i % 5 === 4 ? '#4f4a64' : '#67627c'); }
    // the wall that fills the point
    for (let j = 0; j < 34; j++) { const h = Math.min(62, Math.round(j / 32 * 62)); b(62 - h, 34 + j, h * 2, 1, j % 9 === 8 ? dk(p.wall, .07) : lt(p.wall, .1)); }
    oval(g, x + 62, y + 54, 9, 9, p.trim); oval(g, x + 62, y + 54, 7, 7, '#34597c'); b(61, 47, 2, 15, p.trim); b(55, 53, 14, 2, p.trim); b(57, 50, 3, 1, '#8fc3d8'); GLOWS.push([x + 56, y + 48, 13, 13]);
    for (const s of [-1, 1]) { oval(g, x + 62 + s * 26, y + 61, 3, 3, p.trim); }
    gableRoof(g, x + 62, y, w, 35, 32, c, { seed: n, trim: p.trim });
    for (let i = 8; i < 60; i++) { const o = Math.round((62 - i) / 62 * 32) + 36; b(i, o, 1, 3, dk(p.wall, .42)); b(w - i, o, 1, 3, dk(p.wall, .42)); }
  } else {
    longRoof(g, x, y, w, 68, c, { seed: n, at: .28 }); b(0, 0, w, 1, OUT);
    if (kind === 0) {
      // raised middle roof that lets the hot air out
      b(28, 40, 74, 6, dk(c, .5)); b(30, 32, 66, 10, OUT); b(31, 32, 64, 9, p.trim); for (let i = 34; i < 92; i += 10) { b(i, 34, 7, 6, dk(p.shut, .3)); for (let k = 35; k < 40; k += 2) b(i, k, 7, 1, lt(p.shut, .2)); }
      b(24, 5, 78, 30, OUT); longRoof(g, x + 25, y + 6, 76, 28, lt(c, .06), { seed: n + 4, at: .36 });
    } else {
      skylight(20, 32); skylight(80, 32); b(54, 5, 16, 27, OUT); bricks(g, x + 55, y + 14, 14, 17, '#c4745a', n); b(53, 4, 18, 11, OUT); b(54, 5, 16, 9, '#f0e4d4'); b(57, 7, 10, 4, '#4a3a48'); b(70, 24, 4, 9, dk(c, .45));
    }
  }
  // the thick walls between neighbours, with a top and a shaded side
  if (kind !== 2) for (const [dx, s] of [[0, 1], [w - 5, 0]]) { b(dx, kind === 1 ? 30 : 0, 5, kind === 1 ? 38 : 68, p.trim); b(dx, kind === 1 ? 30 : 0, 1, kind === 1 ? 38 : 68, '#ffffff'); b(dx + 4, kind === 1 ? 30 : 0, 1, kind === 1 ? 38 : 68, dk(p.trim, .3)); if (s && kind !== 1) b(5, 2, 4, 66, dk(c, .5)); }
}

function shophouse(g, x, front, n, kind) {
  const w = SHOP_W, y = front - SHOP_H, p = PAINT[n * 3 % 7], up = y + 68, s = SIGNS[kind], bg = s ? s[1] : dk(p.wall, .16), fy = up + 26, gy = fy + 13;
  shopRoof(g, x, y, n, p);
  // upstairs, in the shade of the eaves
  plaster(g, x, up, w, 26, p.wall, n); box(g, x, up, w, 2, OUT); box(g, x, up + 2, w, 4, dk(p.wall, .4));
  for (let i = 0; i < 3; i++) win(g, x + 21 + i * 34, up + 12, 14, 9, { f: p.trim, s: p.shut, arch: n % 2 === 0, lit: (n * 5 + i * 3) % 7 < 4, curtain: i === n % 3 ? '#fbf3e4' : 0, box: (n + i) % 5 === 1 });
  for (const px of [x, x + w - 7]) { box(g, px, up + 2, 7, 66, p.trim); box(g, px, up + 2, 1, 66, lt(p.trim, .5)); box(g, px + 6, up + 2, 1, 66, dk(p.trim, .3)); box(g, px, up + 2, 7, 4, dk(p.trim, .3)); box(g, px, front - 7, 7, 7, dk(p.trim, .28)); box(g, px, front - 7, 7, 1, lt(p.trim, .3)); }
  // ground floor
  box(g, x + 7, gy, w - 14, 29, OUT);
  if (s) { g.save(); g.beginPath(); g.rect(x + 9, gy, 106, 29); g.clip(); inside(g, kind, x + 9, front - 34); g.restore(); GLOWS.push([x + 9, gy + 9, 106, 19]); POOLS.push([x + w / 2, front + 8]); }
  else if (kind === 'home') {
    plaster(g, x + 7, gy, w - 14, 29, lt(p.wall, .12), n + 2); box(g, x + 7, gy, w - 14, 3, dk(p.wall, .4)); box(g, x + 7, front - 7, w - 14, 7, dk(p.wall, .22));
    door(g, x + 53, gy + 6, 18, 22, p.shut, { f: p.trim }); win(g, x + 20, gy + 7, 20, 11, { f: p.trim, curtain: '#fbf3e4', box: true }); win(g, x + 84, gy + 7, 20, 11, { f: p.trim, curtain: '#f4d0c0', box: true });
  } else {
    const c = ['#8f9aac', '#a88a6a', '#7fa394'][n % 3];
    for (let r = 0; r < 28; r += 4) { box(g, x + 8, gy + r, 108, 3, c); box(g, x + 8, gy + r, 108, 1, lt(c, .3)); box(g, x + 8, gy + r + 3, 108, 1, dk(c, .4)); }
    box(g, x + 58, gy + 20, 8, 6, '#c9a24a'); box(g, x + 61, gy + 22, 2, 3, OUT); box(g, x + 22, gy + 5, 13, 16, '#fbf3e4'); box(g, x + 24, gy + 7, 9, 5, GOODS[n % 7]); for (const r of [14, 16, 18]) box(g, x + 24, gy + r, 9 - r % 3, 1, '#8a8090');
  }
  // sign board and awning
  box(g, x + 7, fy, w - 14, 13, dk(bg, .55)); box(g, x + 8, fy + 1, w - 16, 11, bg); box(g, x + 8, fy + 1, w - 16, 1, lt(bg, .4)); box(g, x + 8, fy + 11, w - 16, 1, dk(bg, .25));
  if (!s) return;
  GLOWS.push([x + 8, fy + 1, w - 16, 11]); sign(g, s[0], x + w / 2, fy + 3, s[2], dk(bg, .35));
  awning(g, x + 5, gy, w - 10, kind === 'gunting' ? '#4a7ec0' : kind === 'kek' ? '#ee8aa4' : kind === 'arked' ? '#e0508a' : bg, '#fbf3e0', 6);
  if (kind === 'kopi' || kind === 'buku' || kind === 'runcit' || kind === 'bunga' || kind === 'kek' || kind === 'arked') { door(g, x + 53, gy + 9, 18, 20, { kopi: '#8a3a34', buku: '#3f7a6a', runcit: '#2f7f8f', bunga: '#c85a7c', kek: '#a83a5a', arked: '#c02a7a' }[kind], { f: p.trim, glass: 1 }); }
  if (kind === 'bakar') SMOKE.push([x + 84, front - 20]);
  if (kind === 'kopi') SMOKE.push([x + 86, front - 22, 1]);
}

// What you see through each shop front: 106 by 34 pixels, the top 12 hidden by the awning.
function inside(g, kind, x, y) {
  const b = (dx, dy, w, h, c) => box(g, x + dx, y + dy, w, h, c), wall = (c, f) => { b(0, 0, 106, 34, c); b(0, 26, 106, 8, f); for (let i = 0; i < 106; i += 9) b(i, 26, 1, 8, dk(f, .16)); b(0, 25, 106, 1, dk(f, .4)); };
  const shelf = (x0, x1, sy, books) => {
    for (let i = x0, k = 0; i < x1 - 3; k++) { const sw = books ? 2 + k % 2 : 5, h = 6 + (k * 7 + sy) % 4, c = GOODS[(k * 3 + sy) % 7]; b(i, sy - h, sw, h, c); b(i, sy - h, 1, h, lt(c, .35)); if (books) b(i, sy - h + 2, sw, 1, lt(c, .6)); else { b(i, sy - h + 2, 5, 2, lt(c, .65)); b(i + 4, sy - h, 1, h, dk(c, .25)); } i += sw + (books ? 0 : 1); }
    b(x0 - 1, sy, x1 - x0, 2, '#9a6242'); b(x0 - 1, sy, x1 - x0, 1, '#c48a60');
  };
  if (kind === 'kopi') {
    wall('#f6d798', '#a8684e'); for (let i = 0; i < 106; i += 5) for (const r of [17, 21]) { b(i, r, 4, 3, '#6fb098'); b(i, r, 4, 1, '#9ad0b8'); }
    b(4, 12, 22, 5, '#2f4a45'); for (let i = 0; i < 3; i++) b(6 + i * 7, 14, 5, 1, '#f7e2b0'); b(34, 12, 9, 6, '#fff'); b(34, 12, 9, 2, '#d8433f');
    for (const t of [10, 40]) { b(t + 7, 24, 3, 8, '#5a4a4a'); b(t + 4, 31, 9, 1, '#5a4a4a'); b(t, 21, 18, 3, '#ffffff'); b(t, 23, 18, 1, '#c9c0c8'); b(t + 3, 18, 4, 3, '#fff'); b(t + 4, 18, 2, 1, '#6b3a20'); b(t + 11, 18, 4, 3, '#fff'); b(t + 12, 18, 2, 1, '#6b3a20'); for (const s of [-7, 19]) { b(t + s, 25, 6, 2, '#a5683c'); b(t + s, 25, 6, 1, '#d0945c'); b(t + s, 27, 1, 5, '#6b4028'); b(t + s + 5, 27, 1, 5, '#6b4028'); } }
    b(70, 20, 36, 14, '#b04a40'); b(70, 20, 36, 3, '#fbf3e4'); b(70, 22, 36, 1, '#c9b8a8'); for (let i = 72; i < 104; i += 8) { b(i, 25, 6, 7, '#8f3a36'); b(i, 25, 6, 1, '#cf6a5c'); }
    for (const q of [73, 83]) { b(q, 12, 7, 8, '#c9d0da'); b(q, 12, 2, 8, '#f3f6f8'); b(q + 6, 12, 1, 8, '#8a93a0'); b(q + 7, 14, 2, 1, '#c9d0da'); } b(94, 13, 7, 7, '#dff0f0'); b(95, 15, 5, 5, '#d99a52'); b(94, 12, 7, 1, '#d8433f');
  } else if (kind === 'runcit') {
    wall('#f7e0ae', '#b59a7a'); shelf(2, 78, 20); shelf(2, 78, 30);
    b(82, 12, 22, 22, '#3a4a6a'); b(83, 13, 20, 20, '#c9ecf2'); for (const r of [14, 24]) { for (let i = 0; i < 5; i++) { b(84 + i * 4, r, 3, 7, GOODS[(i + r) % 5]); b(84 + i * 4, r + 2, 3, 2, '#fff'); } b(83, r + 8, 20, 1, '#7fb0c4'); }
    for (const [q, c] of [[6, '#d8433f'], [24, '#3e8fb0'], [42, '#5ba05a']]) { b(q, 24, 15, 10, '#efe0c0'); b(q + 1, 23, 13, 1, '#fff6de'); b(q + 4, 27, 7, 4, c); b(q + 14, 24, 1, 10, '#c4b08a'); }
  } else if (kind === 'dobi') {
    wall('#dff0f4', '#a9c4d0'); for (let i = 3; i < 100; i += 17) { b(i, 13, 15, 19, '#8a9ab0'); b(i + 1, 14, 13, 17, '#ffffff'); b(i + 1, 14, 13, 3, '#d5e0ea'); b(i + 10, 15, 2, 1, '#e0503f'); b(i + 3, 15, 4, 1, '#4a98ba'); oval(g, x + i + 7, y + 24, 6, 5, '#7b8ca8'); oval(g, x + i + 7, y + 24, 4, 4, '#2f5a80'); oval(g, x + i + 7, y + 25, 3, 2, GOODS[i % 7]); b(i + 5, 21, 2, 1, '#c4e6f2'); }
  } else if (kind === 'buku') {
    wall('#d8b48a', '#8a6248'); shelf(2, 104, 21, 1); shelf(2, 104, 31, 1); b(38, 25, 32, 9, '#6b4632'); b(38, 25, 32, 2, '#a5764e'); for (let i = 0; i < 6; i++) { b(40 + i * 5, 22 + i % 2, 4, 3 - i % 2, GOODS[i]); }
  } else if (kind === 'gunting') {
    wall('#e6f0ea', '#a9988a'); for (let i = 0; i < 106; i += 6) b(i, 25 + i / 6 % 2 * 0, 3, 1, '#4a7ec0');
    for (const c of [12, 46]) { b(c, 12, 22, 10, '#8a5a3c'); b(c + 1, 12, 20, 9, '#a9d8e8'); for (let i = 0; i < 7; i++) b(c + 13 - i, 13 + i, 3, 1, '#e8f8fc'); b(c + 5, 18, 13, 9, '#d8433f'); b(c + 5, 18, 13, 1, '#f08a7a'); b(c + 3, 23, 17, 4, '#b8323a'); b(c + 9, 27, 4, 5, '#9aa4b4'); b(c + 6, 32, 10, 1, '#6a7488'); }
    b(84, 12, 9, 20, '#fff'); for (let i = 0; i < 20; i++) b(84 + (i * 2) % 9, 12 + i, 3, 1, i % 6 < 3 ? '#d8433f' : '#4a7ec0'); b(83, 32, 11, 2, '#8a93a0');
  } else if (kind === 'bunga') {
    wall('#e4f0d4', '#a98a6e'); for (const [r, n0] of [[19, 0], [30, 4]]) for (let i = 0; i < 9; i++) { const q = 2 + i * 11.5 | 0, c = ['#f08a9a', '#ffd75a', '#ffffff', '#e0503f', '#c49ae8', '#f8a8c8'][(i + n0) % 6]; b(q, r - 1, 9, 5, i % 2 ? '#9aa8b8' : '#c4704a'); b(q, r - 1, 9, 1, i % 2 ? '#d5dee8' : '#e89a74'); b(q, r - 5, 9, 4, '#5a9a50'); for (const [a, d] of [[0, 6], [3, 7], [6, 6], [1, 4], [5, 4]]) { b(q + a, r - d, 3, 2, c); b(q + a, r - d, 1, 1, lt(c, .6)); } }
  } else if (kind === 'roti') {
    wall('#fbe0a4', '#a5704e'); b(4, 12, 28, 7, '#2f4a45'); for (const r of [13, 15, 17]) b(6, r, 20 - r % 4 * 2, 1, '#f7e2b0');
    b(44, 20, 62, 14, '#a9b4c2'); b(44, 20, 62, 2, '#eef3f6'); b(44, 32, 62, 2, '#6a7488'); b(50, 18, 24, 2, '#3a3448'); oval(g, x + 57, y + 18, 5, 2, '#f7d68a'); oval(g, x + 68, y + 18, 5, 2, '#f0c06a'); for (let i = 0; i < 3; i++) b(80, 18 - i * 2, 10, 2, i % 2 ? '#f0c06a' : '#fbe2a0'); b(95, 12, 7, 8, '#d5dbe4'); b(95, 12, 2, 8, '#fff'); for (let i = 46; i < 104; i += 10) b(i, 25, 7, 5, '#c4ced8');
    b(8, 23, 20, 3, '#f3f3f0'); b(17, 26, 2, 7, '#5a5570'); b(11, 21, 6, 2, '#f7d68a'); b(20, 20, 4, 3, '#e89a5a');
  } else if (kind === 'jahit') {
    wall('#f4dce8', '#a9849a'); for (let i = 0; i < 9; i++) { const c = GOODS[i % 7]; b(2 + i * 6, 12, 5, 20, c); b(2 + i * 6, 12, 1, 20, lt(c, .5)); b(6 + i * 6, 12, 1, 20, dk(c, .25)); b(2 + i * 6, 16 + i % 3 * 4, 5, 1, lt(c, .7)); }
    for (const [m, c] of [[62, '#3f9a92'], [78, '#e0503f']]) { b(m + 4, 11, 4, 3, '#efd0ac'); b(m, 14, 12, 8, c); b(m + 1, 21, 10, 10, c); b(m, 14, 1, 16, lt(c, .4)); b(m, 21, 12, 1, '#ffd75a'); b(m + 1, 29, 10, 1, '#ffd75a'); b(m + 5, 31, 2, 3, OUT); }
    b(93, 24, 12, 2, '#a5683c'); b(94, 26, 1, 8, '#5a4a4a'); b(103, 26, 1, 8, '#5a4a4a'); b(95, 19, 8, 3, '#33283f'); b(95, 19, 2, 5, '#33283f');
  } else if (kind === 'kek') {
    wall('#fde4e4', '#d8a0a8'); b(4, 16, 98, 18, '#a8606c'); b(5, 17, 96, 10, '#eafafc'); b(5, 27, 96, 6, '#e08a9c'); b(5, 27, 96, 1, '#f8c0cc'); b(5, 17, 96, 1, '#ffffff');
    for (let i = 0; i < 8; i++) { const q = 8 + i * 12, c = ['#fff3dc', '#8a5236', '#f49ab0', '#9ad0a0'][i % 4]; b(q, 21, 9, 6, c); b(q, 21, 9, 2, i % 4 === 1 ? '#fbe8d0' : '#ffffff'); b(q + 4, 19, 1, 2, '#e0503f'); b(q + 8, 23, 1, 4, dk(c, .2)); }
  } else if (kind === 'arked') {
    wall('#3a2e6e', '#4a3f88'); for (let i = 0; i < 26; i++) b(1 + i * 4, 13, 2, 1, ['#ffe45a', '#6fe0f0', '#ff8ac0'][i % 3]);
    for (const [q, c, s] of [[4, '#d8343c', '#6f8af0'], [24, '#3f9a7c', '#8fe8c8'], [74, '#e0a02a', '#ffb0dc'], [92, '#5a7ae0', '#fff0a0']]) { b(q, 15, 12, 17, c); b(q, 15, 1, 17, lt(c, .4)); b(q + 11, 15, 1, 17, dk(c, .3)); b(q + 2, 17, 8, 6, '#1a1238'); b(q + 3, 18, 6, 4, s); b(q + 5, 19, 2, 2, '#ffffff'); b(q, 25, 12, 2, lt(c, .3)); b(q + 2, 24, 1, 2, '#e0404a'); b(q + 7, 25, 2, 1, '#ffe45a'); }
  } else if (kind === 'cendol') {
    wall('#dff3e2', '#9a8a6a'); b(4, 20, 98, 14, '#4f9a7a'); b(4, 20, 98, 2, '#f3fbf0'); for (let i = 6; i < 100; i += 12) { b(i, 24, 9, 8, '#5fae8c'); b(i, 24, 9, 1, '#8fd0b0'); }
    for (const [q, c] of [[10, '#7fc45a'], [24, '#c4703c'], [38, '#e8604a'], [52, '#f6e8c0']]) { b(q, 12, 9, 8, '#e4f4f6'); b(q + 1, 14, 7, 6, c); b(q, 12, 9, 1, '#9ab4bc'); b(q + 1, 14, 1, 5, '#ffffff'); } b(70, 13, 16, 7, '#c9d4de'); b(72, 12, 12, 3, '#ffffff'); b(90, 16, 7, 4, '#fff'); b(91, 14, 5, 2, '#7fc45a');
  } else if (kind === 'ikan') {
    wall('#dcecf4', '#8a9ab0'); for (let i = 0; i < 106; i += 6) for (const r of [13, 17]) b(i, r, 5, 3, (i + r) % 4 ? '#c4dfec' : '#a9cfe2');
    for (const t of [3, 38, 73]) { b(t, 20, 31, 12, '#f3f3f0'); b(t, 30, 31, 2, '#a9b2c0'); b(t + 1, 20, 29, 7, '#d4eef6'); for (let i = 0; i < 4; i++) { const c = ['#8fb0c8', '#f08a5a', '#a9b8c8'][(t + i) % 3]; b(t + 2 + i * 7, 21 + i % 2 * 3, 6, 3, c); b(t + 2 + i * 7, 21 + i % 2 * 3, 6, 1, lt(c, .5)); b(t + 8 + i * 7, 20 + i % 2 * 3, 1, 4, dk(c, .2)); } }
  } else if (kind === 'bakar') {
    wall('#f0c08a', '#8a5a44'); b(56, 20, 46, 6, '#4a4058'); for (let i = 58; i < 100; i += 3) b(i, 21, 2, 3, i % 2 ? '#ff8a3a' : '#ffc24a'); b(56, 19, 46, 1, '#c4ccd4'); for (const q of [60, 74, 88]) { b(q, 16, 10, 3, '#c07a44'); b(q, 16, 10, 1, '#eab070'); b(q + 10, 15, 2, 5, '#a5603a'); } b(58, 26, 3, 7, '#33283f'); b(97, 26, 3, 7, '#33283f');
    for (const t of [6, 32]) { b(t, 21, 18, 3, '#e0503f'); b(t, 21, 18, 1, '#f49a7a'); b(t + 8, 24, 2, 8, '#5a4a4a'); b(t + 4, 18, 8, 3, '#7fbc62'); b(t + 5, 18, 6, 2, '#e8a05a'); }
  }
}

/* ---------- Houses ---------- */

// cx is the middle, base is the ground line. Every style can be repainted with p.
function house(g, cx, base, style, p, n) {
  const mat = p.zinc ? 'zinc' : 0, t = p.trim || '#fdf3e0';
  if (style === 'kampung') {
    // timber house on stilts, with a stair and a veranda
    const w = 116, x = cx - 58, fl = base - 13;
    box(g, x + 6, fl, w - 12, 13, '#3a2c3c'); for (let i = 0; i < 6; i++) { const px = x + 6 + i * 20; box(g, px, fl, 6, 14, '#c9b8a8'); box(g, px, fl, 2, 14, '#efe2d2'); box(g, px + 5, fl, 1, 14, '#8a7a78'); }
    planks(g, x + 4, base - 50, w - 8, 36, p.wall, n); box(g, x + 4, base - 50, w - 8, 7, dk(p.wall, .5));
    win(g, x + 22, base - 40, 16, 15, { f: t, s: p.shut, curtain: '#fbf3e4', box: n % 2 }); win(g, x + 78, base - 40, 16, 15, { f: t, s: p.shut, curtain: '#fbf3e4', box: n % 2 }); door(g, cx - 8, base - 40, 16, 25, p.door, { f: t });
    box(g, x, fl - 3, w, 5, '#8a5a3a'); box(g, x, fl - 3, w, 1, '#c48e60');
    for (const [a, l] of [[x + 2, 42], [x + 72, 42]]) { box(g, a, fl - 13, l, 2, t); for (let i = 0; i < l; i += 5) box(g, a + i, fl - 11, 2, 8, i % 10 ? t : dk(t, .12)); }
    for (let i = 0; i < 5; i++) { box(g, cx - 13, fl - 2 + i * 4, 26, 4, '#d8c4ae'); box(g, cx - 13, fl - 2 + i * 4, 26, 1, '#fbeedc'); box(g, cx - 13, fl + 1 + i * 4, 26, 1, '#a08c84'); }
    hipRoof(g, cx - 68, base - 116, 136, 66, p.roof, { mat, seed: n, ridge: 58, at: .36, taper: 9 });
    // carved wooden edge, and a small gable over the stair
    for (let i = 0; i < 134; i += 6) { box(g, cx - 67 + i, base - 49, 5, 2, t); box(g, cx - 66 + i, base - 47, 3, 2, dk(t, .12)); }
    for (let i = 0; i < 15; i++) box(g, cx - Math.round(i * 1.3), base - 64 + i, Math.round(i * 1.3) * 2, 1, i % 3 === 2 ? dk(p.wall, .1) : lt(p.wall, .16)); gableRoof(g, cx, base - 88, 44, 24, 17, p.roof, { mat, seed: n + 3, trim: t });
    return [x, base - 112, w, 115];
  }
  if (style === 'bungalow') {
    const w = 128, x = cx - 64;
    plaster(g, x + 3, base - 44, w - 6, 44, p.wall, n); box(g, x + 3, base - 44, w - 6, 8, dk(p.wall, .42)); box(g, x + 3, base - 9, w - 6, 9, '#a99a98'); box(g, x + 3, base - 9, w - 6, 1, '#d8ccc6');
    win(g, x + 12, base - 32, 26, 17, { f: t, curtain: '#f7d9c4', box: true }); win(g, x + 92, base - 32, 24, 17, { f: t, curtain: '#dcecf4', box: true });
    hipRoof(g, cx - 72, base - 114, 144, 72, p.roof, { mat, seed: n, ridge: 64, at: .38, taper: 10 });
    box(g, cx + 30, base - 112, 14, 26, OUT); bricks(g, cx + 31, base - 103, 12, 16, '#c4745a', n); box(g, cx + 29, base - 113, 16, 10, OUT); box(g, cx + 30, base - 112, 14, 8, '#f0e4d4'); box(g, cx + 33, base - 110, 8, 4, '#4a3a48');
    // front porch with its own pointed roof
    box(g, cx - 21, base - 38, 42, 38, dk(p.wall, .3)); door(g, cx - 8, base - 30, 16, 28, p.door, { f: t });
    for (let i = 0; i < 20; i++) box(g, cx - Math.round(i * 1.3), base - 58 + i, Math.round(i * 1.3) * 2, 1, lt(p.wall, .16)); oval(g, cx, base - 45, 3, 3, OUT); oval(g, cx, base - 45, 2, 2, '#8fc3d8');
    gableRoof(g, cx, base - 90, 58, 32, 22, p.roof, { mat, seed: n + 3, trim: t });
    for (const px of [cx - 25, cx + 20]) { box(g, px, base - 35, 5, 35, t); box(g, px, base - 35, 1, 35, '#ffffff'); box(g, px + 4, base - 35, 1, 35, dk(t, .3)); } box(g, cx - 24, base - 2, 48, 5, '#d8ccc6'); box(g, cx - 24, base - 2, 48, 1, '#fff');
    return [x, base - 108, w, 112];
  }
  if (style === 'terrace') {
    const w = 112, x = cx - 56;
    plaster(g, x, base - 74, w, 74, p.wall, n); bricks(g, x, base - 36, w, 36, p.brick || '#c4745a', n);
    box(g, x, base - 74, w, 8, dk(p.wall, .4)); box(g, x, base - 74, 2, 74, lt(p.wall, .4)); box(g, x + w - 2, base - 74, 2, 74, dk(p.wall, .3));
    win(g, x + 16, base - 64, 18, 15, { f: t, s: p.shut }); win(g, x + 78, base - 64, 18, 15, { f: t, s: p.shut });
    door(g, cx - 7, base - 64, 14, 20, p.shut, { f: t, glass: 1 });
    // balcony seen from above, with its floor showing
    box(g, x + 6, base - 46, w - 12, 9, '#c9b4a0'); for (let i = 8; i < w - 8; i += 7) box(g, x + i, base - 46, 1, 8, '#b09a88'); box(g, x + 6, base - 38, w - 12, 4, t); box(g, x + 6, base - 34, w - 12, 2, dk(t, .4)); box(g, x + 6, base - 50, w - 12, 2, '#4a4a66'); for (let i = 7; i < w - 6; i += 4) box(g, x + i, base - 49, 1, 11, '#4a4a66');
    win(g, x + 12, base - 26, 30, 14, { f: t, curtain: '#fbf3e4', box: true }); door(g, x + 58, base - 26, 16, 24, p.door, { f: t }); win(g, x + 87, base - 26, 14, 13, { f: t }); box(g, x + 53, base - 1, 26, 4, '#d8ccc6');
    hipRoof(g, cx - 62, base - 122, 124, 50, p.roof, { mat, seed: n, ridge: 66, at: .36, taper: 7 });
    for (const [dx, k] of [[-40, 1], [28, 2]]) { box(g, cx + dx, base - 128, 13, 22, OUT); bricks(g, cx + dx + 1, base - 120, 11, 13, '#c4745a', k); box(g, cx + dx - 1, base - 129, 15, 9, OUT); box(g, cx + dx, base - 128, 13, 7, '#f0e4d4'); box(g, cx + dx + 3, base - 126, 7, 3, '#4a3a48'); }
    return [x, base - 116, w, 119];
  }
  // cottage: a pointed roof running away from you, and a railed porch
  const w = 104, x = cx - 52;
  planks(g, x + 2, base - 40, w - 4, 40, p.wall, n);
  for (let i = 0; i < 40; i++) { const h = Math.min(54, Math.round(i * 1.42)); box(g, cx - h, base - 78 + i, h * 2, 1, i % 4 === 3 ? dk(p.wall, .16) : lt(p.wall, .1)); }
  win(g, cx - 8, base - 60, 16, 13, { f: t, curtain: '#fbf3e4', box: true });
  gableRoof(g, cx, base - 118, 124, 42, 42, p.roof, { mat, seed: n, trim: t });
  longRoof(g, x - 6, base - 42, w + 12, 13, p.roof, { mat, seed: n + 2, at: .01 }); box(g, x - 6, base - 43, w + 12, 1, OUT); box(g, x - 6, base - 29, w + 12, 1, OUT); box(g, x + 2, base - 28, w - 4, 4, dk(p.wall, .5));
  win(g, x + 14, base - 25, 18, 13, { f: t, s: p.shut, half: 1, curtain: '#f7d9c4' }); win(g, x + 72, base - 25, 18, 13, { f: t, s: p.shut, half: 1, curtain: '#f7d9c4' }); door(g, cx - 8, base - 25, 16, 24, p.door, { f: t });
  for (const px of [x, x + 32, x + 68, x + w - 4]) { box(g, px, base - 28, 4, 28, t); box(g, px + 3, base - 28, 1, 28, dk(t, .3)); }
  for (const [a, l] of [[x + 4, 28], [x + 72, 28]]) { box(g, a, base - 11, l, 2, t); for (let i = 1; i < l; i += 4) box(g, a + i, base - 9, 2, 7, t); }
  box(g, x - 2, base - 2, w + 4, 4, '#b9a298'); box(g, x - 2, base - 2, w + 4, 1, '#e8d8cc'); box(g, cx - 13, base, 26, 5, '#d8c8bc'); box(g, cx - 13, base, 26, 1, '#fff6ea');
  return [x - 2, base - 104, w + 4, 109];
}

function surau(g, cx, base) {
  const w = 124, x = cx - 62, t = '#fffdf4', gr = '#4fa08a';
  plaster(g, x, base - 42, w, 42, '#fbf6e8', 5); box(g, x, base - 42, w, 7, '#b8b4c4'); box(g, x, base - 8, w, 8, gr); box(g, x, base - 8, w, 1, lt(gr, .4));
  for (const px of [x + 8, x + 28, x + 82, x + 102]) win(g, px, base - 26, 13, 14, { f: gr, arch: true });
  box(g, cx - 15, base - 36, 30, 36, gr); box(g, cx - 13, base - 34, 26, 34, t); pill(g, cx - 10, base - 31, 20, 31, 4, '#5a3a2c'); pill(g, cx - 8, base - 29, 7, 29, 2, '#a5683c'); pill(g, cx + 1, base - 29, 7, 29, 2, '#a5683c'); box(g, cx - 3, base - 16, 1, 3, '#f2c14a'); box(g, cx + 2, base - 16, 1, 3, '#f2c14a');
  // two pyramid roofs, one above the other
  hipRoof(g, cx - 70, base - 108, 140, 68, gr, { seed: 3, ridge: 30, at: .4, taper: 10 });
  box(g, cx - 26, base - 72, 52, 7, OUT); box(g, cx - 25, base - 72, 50, 6, t); for (let i = -22; i < 22; i += 8) box(g, cx + i, base - 71, 5, 4, '#34597c');
  hipRoof(g, cx - 32, base - 116, 64, 45, lt(gr, .1), { seed: 8, ridge: 0, at: .42, taper: 6 });
  oval(g, cx, base - 100, 7, 6, '#d89a2a'); oval(g, cx, base - 101, 6, 5, '#f2c14a'); oval(g, cx - 2, base - 103, 2, 2, '#fff0b0'); box(g, cx, base - 114, 1, 9, '#f2c14a'); box(g, cx - 2, base - 117, 1, 3, '#f2c14a'); box(g, cx - 1, base - 115, 3, 1, '#f2c14a'); box(g, cx + 1, base - 118, 1, 2, '#f2c14a');
  box(g, cx - 20, base - 1, 40, 5, '#d8d0cc'); box(g, cx - 20, base - 1, 40, 1, '#fff');
  return [x, base - 104, w, 107];
}
// The fisherman's hut on the jetty
function hut(g, cx, base) {
  const wall = '#a86444', t = '#e8d0a8';
  planks(g, cx - 40, base - 40, 80, 40, wall, 4); for (let i = 0; i < 38; i++) { const h = Math.min(42, Math.round(i * 1.25)); box(g, cx - h, base - 72 + i, h * 2, 1, i % 4 === 3 ? dk(wall, .22) : wall); }
  win(g, cx - 31, base - 27, 13, 12, { f: t, curtain: '#dcecf4' }); win(g, cx + 18, base - 27, 13, 12, { f: t, curtain: '#dcecf4' }); door(g, cx - 8, base - 28, 16, 26, '#7a4a34', { f: t });
  gableRoof(g, cx, base - 110, 100, 40, 38, '#d8b468', { seed: 6, trim: t });
  pill(g, cx - 15, base - 53, 30, 14, 3, OUT); pill(g, cx - 14, base - 52, 28, 12, 3, '#f3dfb4'); for (let i = 0; i < 15; i++) { const h = Math.max(1, Math.round(Math.sin((i + 1) / 16 * 3.14) * 4)); box(g, cx - 6 + i, base - 46 - h, 1, h * 2, i % 5 === 2 ? '#7fc0d8' : '#4f94c0'); } box(g, cx - 10, base - 50, 3, 3, '#4f94c0'); box(g, cx - 10, base - 45, 3, 3, '#4f94c0'); box(g, cx - 8, base - 47, 3, 3, '#4f94c0'); box(g, cx + 5, base - 48, 1, 1, OUT);
  return [cx - 42, base - 100, 84, 102];
}

/* ---------- The ground ---------- */

const shoreY = x => 1062 + Math.round(Math.sin(x / 92) * 9 + Math.sin(x / 37 + 1) * 4 + Math.sin(x / 210 + 2) * 8);
const JETTY = [[902, 990, 40, 240], [752, 1212, 346, 100], [1512, 990, 48, 176]];          // boards you can walk on
const onJetty = (x, y, m = 0) => JETTY.some(([a, b, w, h]) => x > a + m && x < a + w - m && y > b && y < b + h - m);
// The park pond: two round pools joined by a narrow stretch that the bridge crosses
const POND = [[1322, 400, 46, 40], [1432, 392, 44, 36]], BRIDGE = [1361, 352, 30, 86];
const inPond = (x, y, m = 0) => POND.some(([a, b, r, q]) => ((x - a) / (r + m)) ** 2 + ((y - b) / (q + m)) ** 2 < 1) || (x > 1340 && x < 1410 && Math.abs(y - 396 - Math.sin(x / 9) * 2) < 15 + m);
const PLAZA = [1510, 480];

function pattern(g, w, h, paint) { const s = sheet(w, h); paint(s); return g.createPattern(s.canvas, 'repeat'); }
// A patch with a ragged, natural edge
function patch(g, cx, cy, rx, ry, fill, rough = 5) {
  g.fillStyle = fill;
  for (let y = -ry; y <= ry; y++) { const w = rx * Math.sqrt(1 - (y / ry) ** 2), a = Math.round(w + (hash(y >> 1, cx) - .5) * rough * 2), b = Math.round(w + (hash(y >> 1, cx + 9) - .5) * rough * 2); if (a + b > 0) g.fillRect(cx - a, cy + y, a + b, 1); }
}

function groundArt() {
  const g = sheet(WORLD_W, WORLD_H), W = WORLD_W;
  const grass = c => pattern(g, 96, 96, s => {
    box(s, 0, 0, 96, 96, c);
    for (let i = 0; i < 300; i++) { const x = hash(i, 1) * 96 | 0, y = hash(i, 2) * 95 | 0; box(s, x, y, 1 + i % 2, 1, i % 3 ? dk(c, .1) : lt(c, .16)); }
    for (let i = 0; i < 26; i++) { const x = hash(i, 3) * 90 | 0, y = 3 + hash(i, 4) * 88 | 0, k = i % 2 ? dk(c, .2) : lt(c, .28); box(s, x, y, 1, 2, k); box(s, x + 2, y - 2, 1, 4, k); box(s, x + 4, y, 1, 2, k); }
  });
  const lawn = grass('#8fb84f'), sun = grass('#a5c95e'), deep = grass('#76a348');
  const slabs = (c, sx, sy) => pattern(g, sx * 8, sy * 8, s => {
    for (let r = 0; r < 8; r++) for (let i = 0; i < 8; i++) { const n = hash(i, r + sx), k = n < .16 ? dk(c, .07) : n > .82 ? lt(c, .22) : c, x = i * sx, y = r * sy; box(s, x, y, sx, sy, dk(c, .2)); box(s, x, y, sx - 1, sy - 1, k); box(s, x, y, sx - 1, 1, lt(k, .26)); if (n > .92) for (let j = 0; j < 6; j++) box(s, x + 2 + j, y + 3 + (j * 7 % 3), 1, 1, dk(c, .26)); if (n < .3) box(s, x + 3 + n * 9 | 0, y + 5, 1, 1, dk(c, .16)); }
  });
  const pave = slabs('#dccdbd', 12, 10), warm = slabs('#d8a88c', 10, 10), stone = slabs('#cfc6cf', 14, 9);
  const tar = pattern(g, 128, 128, s => { const c = '#62637c'; box(s, 0, 0, 128, 128, c); for (let i = 0; i < 700; i++) box(s, hash(i, 5) * 128 | 0, hash(i, 6) * 128 | 0, 1 + i % 2, 1, i % 3 ? dk(c, .16) : lt(c, .14)); for (let i = 0; i < 3; i++) box(s, hash(i, 7) * 90 | 0, hash(i, 8) * 110 | 0, 26, 12, '#5b5b74'); });
  const sand = pattern(g, 96, 96, s => { const c = '#f6e2b4'; box(s, 0, 0, 96, 96, c); for (let i = 0; i < 240; i++) box(s, hash(i, 9) * 96 | 0, hash(i, 10) * 96 | 0, 1 + i % 2, 1, i % 3 ? dk(c, .1) : '#fff6dc'); for (let i = 0; i < 9; i++) { const x = hash(i, 11) * 76 | 0, y = hash(i, 12) * 92 | 0; for (let j = 0; j < 16; j++) box(s, x + j, y + Math.round(Math.sin(j / 3)), 1, 1, dk(c, .12)); } });
  const path = pattern(g, 64, 64, s => { const c = '#ecd0a0'; box(s, 0, 0, 64, 64, c); for (let i = 0; i < 160; i++) box(s, hash(i, 13) * 64 | 0, hash(i, 14) * 64 | 0, 1 + i % 2, 1, i % 3 ? dk(c, .13) : lt(c, .5)); });
  const fill = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };

  // grass, with sunny and shady patches
  fill(lawn, 0, 0, W, 1100);
  for (let i = 0; i < 80; i++) patch(g, hash(i, 20) * W | 0, hash(i, 21) * 900 | 0, 30 + hash(i, 22) * 60 | 0, 14 + hash(i, 23) * 26 | 0, i % 2 ? sun : deep, 7);

  // pavements and roads
  fill(pave, 18, 196, W - 36, 800);
  for (const x of LANES) { fill(tar, x - 28, 216, 56, 762); for (const [a, c] of [[-30, '#f3eadc'], [28, '#f3eadc']]) box(g, x + a, 216, 2, 762, c); box(g, x - 28, 216, 2, 762, '#4a4860'); }
  for (let r = 0; r < 4; r++) {
    const f = ROWS[r], x1 = r === 1 ? LANES[2] + 28 : LANES[3] + 28;
    fill(tar, 32, f + 20, x1 - 32, 60);
    for (let i = 0; i < 3; i++) { const a = BLOCKS[i] - 14, w = BLOCK_W + 28; if (r === 1 && i === 2) continue; box(g, a, f + 17, w, 3, '#f3eadc'); box(g, a, f + 20, w, 2, '#4a4860'); box(g, a, f + 80, w, 1, '#a99a98'); box(g, a, f + 81, w, 2, '#f3eadc');
      for (let x = a + 26; x < a + w - 30; x += 30) { box(g, x, f + 49, 16, 2, '#f0e4c0'); }
      for (const cx of [a + 4, a + w - 18]) for (let k = 0; k < 7; k++) { box(g, cx, f + 23 + k * 8, 14, 4, '#f6f0e4'); if (k % 3 === 1) box(g, cx + 5, f + 24 + k * 8, 3, 1, '#a9a4b8'); }
      const mx = a + 150 + r * 40; oval(g, mx, f + 62, 6, 5, '#3f3f58'); oval(g, mx, f + 61, 5, 4, '#7a7a94'); box(g, mx - 3, f + 60, 6, 1, '#4a4a64'); box(g, mx - 3, f + 62, 6, 1, '#4a4a64');
      box(g, a + 300, f + 20, 12, 3, '#33324a'); for (let k = 0; k < 5; k++) box(g, a + 301 + k * 2, f + 20, 1, 3, '#8a8aa4'); }
    for (const bx of BLOCKS) if (!(r === 1 && bx === BLOCKS[2])) fill(warm, bx, f, BLOCK_W, 13);
  }
  // little squares between the shops on Lorong 6
  for (const x of LANES) fill(stone, x - 42, 60, 84, 136); fill(stone, 18, 60, 42, 136); fill(stone, 1800, 60, 42, 136);
  // green yards and the park sit on top of the pavement
  fill(lawn, BLOCKS[2], 60, BLOCK_W, 136); fill(lawn, BLOCKS[2], 294, BLOCK_W, 370); fill(lawn, BLOCKS[1], 294, BLOCK_W, 136); fill(lawn, BLOCKS[0], 762, BLOCK_W, 136); fill(lawn, BLOCKS[1], 762, BLOCK_W, 136);
  for (let i = 0; i < 46; i++) { const [x, y, w, h] = [[1262, 294, 496, 370], [682, 294, 496, 136], [102, 762, 496, 136], [682, 762, 496, 136], [1262, 60, 496, 136], [1262, 294, 496, 370]][i % 6]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); patch(g, x + hash(i, 30) * w | 0, y + hash(i, 31) * h | 0, 24 + hash(i, 32) * 34 | 0, 10 + hash(i, 33) * 16 | 0, i % 2 ? sun : deep, 6); g.restore(); }

  parkGround(g, path, stone); padang(g); jettyGround(g, sand, stone);
  // soft shadows the sun throws from tall things, painted before the buildings
  const cast = (x, y, w, h) => { g.fillStyle = '#2a1c4838'; for (let i = 0; i < 13; i++) g.fillRect(x + w + i, y + 10 + i, 1, h - 8 - i); g.fillRect(x + 4, y + h, w + 6, 4); };

  let n = 0;
  for (const [b, r, list] of SHOPS) list.forEach((kind, i) => { shophouse(g, BLOCKS[b] + i * SHOP_W, ROWS[r], ++n, kind); });
  for (const [b, r] of SHOPS) { const x = BLOCKS[b], f = ROWS[r]; block(x, f - SHOP_H, BLOCK_W, SHOP_H + 1); g.fillStyle = '#2a1c4833'; g.fillRect(x, f, BLOCK_W, 3); g.fillRect(x, f + 3, BLOCK_W, 2); }
  for (const [cx, base, style, paint] of HOMES) {
    fill(path, cx - 11, base, 22, (base < 300 ? 196 : 898) - base);
    const wide = { kampung: 116, bungalow: 128, terrace: 112, cottage: 104 }[style]; cast(cx - wide / 2, base - 70, wide, 70);
    block(...house(g, cx, base, style, paint, ++n));
  }
  // a mat outside every door you can go through
  for (const d of DOORS) { box(g, d.x - 14, d.y + 3, 28, 9, OUT); box(g, d.x - 13, d.y + 4, 26, 7, '#e0a040'); for (let i = 0; i < 26; i += 4) box(g, d.x - 13 + i, d.y + 4, 2, 7, '#c4822e'); }
  cast(1020, 376, 124, 46); block(...surau(g, 1082, 422));
  box(g, 858, 1262, 9, 24, '#2a1c4838'); block(...hut(g, 814, 1284));
  for (const p of PROPS) if (p.shade !== 0 && !p.wet) { const w = p.shade || p.img.width * .42; g.fillStyle = '#2a1c4836'; const q = Math.max(3, Math.round(w * .3)); for (let i = -q; i <= q; i++) { const k = Math.round(w * Math.sqrt(1 - (i / (q + 1)) ** 2)); g.fillRect(p.x - k + 5, p.y + i, k * 2, 1); } }
  return g.canvas;
}

function parkGround(g, path, stone) {
  const [px, py] = PLAZA, road = (x, y, w, h) => { box(g, x - 2, y - 2, w + 4, h + 4, '#c4a474'); g.fillStyle = path; g.fillRect(x, y, w, h); };
  road(px - 19, 280, 38, 398); road(1248, py - 19, 524, 38); road(1361, 330, 30, 140); road(1361, 326, 140, 20);
  oval(g, px, py, 74, 62, '#c4a474'); oval(g, px, py, 72, 60, stone); oval(g, px, py, 54, 44, '#b8a8b4'); oval(g, px, py, 52, 42, stone);
  for (let a = 0; a < 40; a++) { const t = a / 40 * 6.283; box(g, Math.round(px + Math.cos(t) * 63) - 2, Math.round(py + Math.sin(t) * 52) - 1, 5, 3, a % 2 ? '#e8a088' : '#b0c4d4'); }
  // pond: cut a hole so the moving water shows through, then line it with stones
  for (let y = 350; y < 450; y++) for (let x = 1268; x < 1486; x++) if (inPond(x, y)) g.clearRect(x, y, 1, 1); else if (inPond(x, y, 5)) { const c = ['#d5ccd4', '#b3a9b8', '#c4b8bc'][hash(x / 6 | 0, y / 4 | 0) * 3 | 0]; box(g, x, y, 1, 1, x % 6 === 0 || y % 4 === 0 ? dk(c, .24) : y % 4 === 1 ? lt(c, .4) : c); }
  for (let y = 350; y < 450; y++) for (let x = 1268; x < 1486; x++) if (inPond(x, y) && !inPond(x, y - 5)) box(g, x, y, 1, 1, '#1f4a6a66'); else if (inPond(x, y) && !inPond(x, y + 3)) box(g, x, y, 1, 1, '#d8f4f488');
  bridge(g);
  // playground
  box(g, 1590, 318, 150, 108, '#c4a474'); box(g, 1592, 320, 146, 104, '#e08a68'); box(g, 1592, 320, 73, 104, '#5fa8a0'); for (let i = 0; i < 420; i++) { const x = 1592 + hash(i, 40) * 145 | 0; box(g, x, 320 + hash(i, 41) * 103 | 0, 1, 1, x < 1665 ? i % 2 ? '#7fc4bc' : '#4f9088' : i % 2 ? '#f0a888' : '#c87454'); }
  oval(g, 1665, 372, 20, 16, '#f6d680'); oval(g, 1665, 372, 14, 11, '#5fa8a0');
  // picnic blanket and flower beds
  for (let y = 0; y < 26; y++) for (let x = 0; x < 42; x++) box(g, 1300 + x, 600 + y, 1, 1, x < 2 || y < 2 || x > 39 || y > 23 ? '#fbf3e4' : ((x >> 2) + (y >> 2)) % 2 ? '#e0504a' : '#fbe4dc');
  box(g, 1312, 606, 11, 7, '#b5764a'); box(g, 1312, 606, 11, 2, '#dba06c'); oval(g, 1331, 613, 4, 3, '#fff'); box(g, 1329, 612, 4, 2, '#7fbc62');
}
function bridge(g) {
  const [x, y, w, h] = BRIDGE;
  box(g, x + 3, y + 8, w + 7, h - 12, '#1f3a5a55');
  for (let i = 0; i < h; i += 5) { const arch = Math.round(Math.sin((i + 2) / h * Math.PI) * 5), c = hash(i, 50) > .5 ? '#c48a5a' : '#b87c50'; box(g, x - 1, y + i - (arch >> 2), w + 2, 5, dk(c, .45)); box(g, x, y + i - (arch >> 2), w, 4, lt(c, arch / 18)); box(g, x, y + i - (arch >> 2), w, 1, lt(c, .38)); box(g, x + 4, y + i + 2 - (arch >> 2), 1, 1, OUT); box(g, x + w - 5, y + i + 2 - (arch >> 2), 1, 1, OUT); }
  for (const rx of [x - 5, x + w]) { box(g, rx, y - 6, 5, h + 4, OUT); box(g, rx + 1, y - 5, 3, h + 2, '#d8393c'); box(g, rx + 1, y - 5, 1, h + 2, '#f48a78'); for (let i = 0; i <= 4; i++) { const py = y - 8 + i * (h - 2) / 4 | 0; box(g, rx - 1, py, 7, 9, OUT); box(g, rx, py + 1, 5, 7, '#e8504a'); box(g, rx, py + 1, 5, 2, '#f2c14a'); } }
}
function padang(g) {
  // stripes mown into the football field
  for (let i = 0; i < 10; i++) box(g, 700 + i * 30, 306, 30, 112, i % 2 ? '#9cc65a' : '#8ab84e');
  for (let i = 0; i < 900; i++) box(g, 700 + hash(i, 60) * 299 | 0, 306 + hash(i, 61) * 111 | 0, 1, 2, i % 2 ? '#7fae48' : '#b0d46c');
  const L = '#f6faea', f = (x, y, w, h) => { box(g, x, y, w, 2, L); box(g, x, y + h, w, 2, L); box(g, x, y, 2, h, L); box(g, x + w, y, 2, h + 2, L); };
  f(706, 312, 286, 98); box(g, 849, 312, 2, 98, L); f(706, 338, 32, 46); f(960, 338, 32, 46);
  for (let a = 0; a < 90; a++) box(g, Math.round(850 + Math.cos(a / 90 * 6.283) * 20), Math.round(361 + Math.sin(a / 90 * 6.283) * 17), 2, 2, L);
}
function jettyGround(g, sand, stone) {
  g.fillStyle = stone; g.fillRect(18, 978, WORLD_W - 36, 18); box(g, 18, 994, WORLD_W - 36, 2, '#f6eef0'); box(g, 18, 996, WORLD_W - 36, 4, '#a99cac'); box(g, 18, 1000, WORLD_W - 36, 2, '#c8a878');
  g.fillStyle = sand; g.fillRect(0, 1001, WORLD_W, 120);
  // beach, wet sand, then open water that fades from turquoise to deep blue
  for (let x = 0; x < WORLD_W; x++) {
    const s = shoreY(x); g.clearRect(x, s, 1, WORLD_H - s);
    box(g, x, s - 9 - (x >> 2) % 2, 1, 10, '#dfc088'); box(g, x, s - 3, 1, 3, '#cfae7c');
  }
  for (let y = 1030; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x += 2) {
    const d = y - shoreY(x); if (d < 0) continue;
    const v = d / 300 * 16 + BAYER[(y & 3) * 4 + (x >> 1 & 3)] / 7 - 1;
    if (d < 34 && 34 - d > BAYER[(y & 3) * 4 + (x >> 1 & 3)] * 2.1) box(g, x, y, 2, 1, '#a9f0dc66');
    if (v > 4) box(g, x, y, 2, 1, v > 10 ? '#1c407c74' : v > 7 ? '#1f4f8c4c' : '#24609a2a');
  }
  // boardwalks with their shadow on the water
  for (const [x, y, w, h] of JETTY) box(g, x + 6, y + 12, w + 4, h + 2, '#16335a55');
  JETTY.forEach(([x, y, w, h], k) => {
    const c = '#c49468'; box(g, x - 1, y - 1, w + 2, h + 9, OUT);
    if (w > h) for (let i = 0; i < w; i += 7) { const n = hash(i, k + 70), q = n < .2 ? dk(c, .14) : n > .8 ? lt(c, .2) : c, s = Math.min(6, w - i); box(g, x + i, y, s, h, q); box(g, x + i, y, 1, h, lt(q, .35)); for (const r of [5, h - 7]) box(g, x + i + 3, y + r, 1, 1, OUT); if (n > .6) box(g, x + i + 2, y + (n * 30 | 0), 1, 9, dk(q, .22)); }
    else for (let i = 0; i < h; i += 7) { const n = hash(i, k + 70), q = n < .2 ? dk(c, .14) : n > .8 ? lt(c, .2) : c, s = Math.min(6, h - i); box(g, x, y + i, w, s, q); box(g, x, y + i, w, 1, lt(q, .35)); for (const r of [4, w - 6]) box(g, x + r, y + i + 3, 1, 1, OUT); if (n > .6) box(g, x + (n * 16 | 0), y + i + 3, 9, 1, dk(q, .22)); }
    box(g, x, y + h, w, 7, dk(c, .42)); box(g, x, y + h, w, 2, lt(c, .1)); for (let i = 6; i < w; i += 14) box(g, x + i, y + h + 2, 1, 5, OUT);
  });
  box(g, 903, 1210, 38, 4, '#c49468');
}

/* ---------- Where everything stands ---------- */

const HOMES = [
  [1345, 176, 'bungalow', { wall: '#f3d58a', roof: '#c0584a', door: '#3f8a8a', shut: '#3f8a8a' }],
  [1510, 180, 'terrace', { wall: '#f0e4d4', roof: '#6a6f94', door: '#d8433f', shut: '#4a7ea8' }],
  [1675, 176, 'bungalow', { wall: '#a8d0c4', roof: '#8a5f58', door: '#e8a03a', shut: '#8a5a7a' }],
  [185, 872, 'kampung', { wall: '#c48a5c', roof: '#b85a48', door: '#4a7ea8', shut: '#4f9a92' }],
  [350, 870, 'cottage', { wall: '#5aa8b8', roof: '#c8684a', door: '#f0b84a', shut: '#b5764a' }],
  [515, 872, 'kampung', { wall: '#7fae9a', roof: '#a9b4c4', zinc: 1, door: '#8a5230', shut: '#e0a84a' }],
  [765, 872, 'kampung', { wall: '#e0a05c', roof: '#8a93a8', zinc: 1, door: '#a5483c', shut: '#3f8a6a' }],
  [930, 870, 'cottage', { wall: '#e8c45a', roof: '#a85048', door: '#3f8a8a', shut: '#8a5230' }],
  [1095, 872, 'kampung', { wall: '#a8785c', roof: '#c8684a', door: '#f0c04a', shut: '#d8705a' }],
];

// img, x (middle), y (where it touches the ground), then: solid [half width, depth], sway, frames and so on
const put = (img, x, y, o = {}) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, x, y, ...o }; PROPS.push(p); if (o.solid) block(x - o.solid[0], y - o.solid[1], o.solid[0] * 2, o.solid[1] + 1); return p; };

function furnish() {
  const big = [bigTree('#58a84e', 1, 'round'), bigTree('#3f9458', 4, 'open'), bigTree('#4fae5a', 7, 'spiky')], leafy = bigTree('#6cb04a', 3, 'fluffy'), pink = bigTree('#f090b4', 5, 'fluffy', '#ffe0ea', .8), gold = bigTree('#f0b83c', 9, 'round', '#fff0a0', .84);
  const small = [smallTree('#5fae50', 2), smallTree('#3f9a5a', 7)], street = [smallTree('#5fae50', 2, 1), smallTree('#3f9a5a', 7, 1)], palms = [palm(0), palm(1)], bushes = [bush('#4fa454', 3), bush('#5fac54', 6, '#f08aa4'), bush('#46a05c', 8, '#fff6ee')];
  const beds = [flowers(['#e85a7a', '#ffd75a', '#ffffff'], 3), flowers(['#b48ae0', '#e8d0ff', '#f08aa8'], 5), flowers(['#ff9a4a', '#ffd75a', '#e0504a'], 8)], pots = [pot(0), pot(1), pot(2)];
  const lampImg = lamp(), benchImg = bench(), tree = (img, x, y) => put(img, x, y, { sway: 1, solid: [7, 5], shade: 34 }), bed = (k, x, y) => put(beds[k], x, y, { shade: 0 }), shrub = (k, x, y) => put(bushes[k], x, y, { solid: [15, 7], shade: 14 }), light = (x, y) => { put(lampImg, x, y, { solid: [3, 3], shade: 5, lamp: 1 }); POOLS.push([x, y]); };
  const potted = (k, x, y) => put(pots[k % 3], x, y, { solid: [7, 5], shade: 8 });

  // the green edge behind Lorong 6 and down both sides
  for (let i = 0; i < 26; i++) { const x = 20 + i * 74 + (hash(i, 80) * 20 | 0); if (x < 1840) put([big[0], big[1], pink, big[2], leafy, gold][i * 5 % 6], x, 49 + (i % 3) * 4, { sway: 1, shade: 0 }); }
  for (let y = 250; y < 980; y += 58) for (const x of [-4, 1864]) put(small[y / 58 & 1], x, y, { sway: 1, shade: 0 });

  // Lorong 6, 7 and 8
  for (const [x, y] of [[96, 210], [350, 210], [590, 210], [860, 210], [1170, 210], [1420, 210], [1760, 210], [112, 444], [470, 444], [690, 444], [1010, 444], [1186, 444], [96, 678], [440, 678], [720, 678], [980, 678], [1180, 678], [1290, 678], [1640, 678], [110, 912], [420, 912], [700, 912], [1010, 912], [1262, 912], [1500, 912], [1750, 912], [300, 992], [600, 992], [840, 992], [1180, 992], [1420, 992], [1700, 992]]) light(x, y);
  [[238, 0, 0], [366, 0, 1], [486, 0, 2], [812, 0, 0], [932, 0, 1], [1064, 0, 0], [484, 1, 1], [216, 2, 0], [348, 2, 1], [474, 2, 2], [812, 2, 1], [936, 2, 0], [1052, 2, 2], [1386, 3, 1], [1516, 3, 0], [1636, 3, 2]].forEach(([x, r, k]) => potted(k, x, ROWS[r] + 7));
  put(flowerCart(['mawar', 'matahari']), 240, 446, { solid: [22, 7], shade: 20 }); put(flowerCart(['lavender', 'tulip']), 336, 446, { solid: [22, 7], shade: 20 });
  LANES.forEach((x, i) => { tree(street[i & 1], x, 150); potted(i, x - 32, 184); potted(i + 1, x + 32, 184); });
  put(benchImg, 640, 104, { solid: [19, 6] }); put(benchImg, 1220, 104, { solid: [19, 6] });
  const signs = NAMES.map(roadSign); put(signs[0], 712, 290, { solid: [28, 3], shade: 0 }); put(signs[1], 560, 522, { solid: [28, 3], shade: 0 }); put(signs[2], 98, 752, { solid: [28, 3], shade: 0 }); put(signs[2], 678, 752, { solid: [28, 3], shade: 0 }); put(signs[3], 1240, 992, { solid: [36, 3], shade: 0 });
  put(roadSign('Airport'), 622, 686, { solid: [28, 3], shade: 0 });
  const bikes = ['#e0404a', '#3e8fb0', '#f0b83a'].map(motorbike), cars = ['#f0bc40', '#e8ecf0', '#6fb0c8', '#e0604f'].map(car), cycle = [bicycle('#3e8fb0'), bicycle('#e0604f')];
  for (const [k, x, r] of [[0, 440, 0], [1, 1112, 0], [2, 210, 1], [0, 336, 2], [2, 880, 2], [1, 1480, 3], [0, 1480, 0]]) put(bikes[k], x, ROWS[r] + 33, { solid: [22, 7], shade: 20 });
  for (const [k, x, r] of [[1, 170, 0], [0, 780, 0], [2, 1600, 0], [3, 420, 1], [0, 560, 2], [1, 1030, 2], [2, 1590, 2], [3, 250, 3], [1, 860, 3]]) put(cars[k], x, ROWS[r] + 38, { solid: [36, 10], shade: 34 });
  put(cycle[0], 786, 208, { solid: [18, 5], shade: 16 }); put(cycle[1], 1150, 292, { solid: [18, 5], shade: 16 }); put(cycle[0], 760, 990, { solid: [18, 5], shade: 16 });
  put(postbox(), 620, 440, { solid: [6, 4], shade: 6 }); put(postbox(), 1246, 206, { solid: [6, 4], shade: 6 });
  const bins = [bin('#4f9a62'), bin('#4a86b0'), bin('#e0a040')]; [[1090, 990], [560, 990], [1500, 990]].forEach(([x, y]) => bins.forEach((b, i) => put(b, x + i * 15 - 15, y, { solid: [6, 4], shade: 6 })));
  const boxes = crates(); put(boxes, 454, 212, { solid: [17, 6] }); put(boxes, 1062, 680, { solid: [17, 6] }); put(boxes, 1282, 914, { solid: [17, 6] });
  const tables = [cafeTable('#d8433f'), cafeTable('#4f9a7a'), cafeTable('#f0a83a')];
  put(tables[0], 185, 754, { solid: [18, 8], shade: 18 }); put(tables[0], 515, 754, { solid: [18, 8], shade: 18 }); put(tables[1], 765, 754, { solid: [18, 8], shade: 18 }); put(tables[1], 1095, 754, { solid: [18, 8], shade: 18 }); put(tables[2], 1430, 992, { solid: [18, 8], shade: 18 }); put(tables[2], 1590, 992, { solid: [18, 8], shade: 18 });
  [[250, 290], [420, 290], [860, 290], [1000, 290]].forEach(([x, y], i) => tree(street[i & 1], x, y)); [[200, 523], [330, 522], [460, 523], [820, 522], [960, 523], [1100, 522]].forEach(([x, y], i) => i % 2 ? put(benchImg, x, y, { solid: [19, 6] }) : tree(street[i >> 1 & 1], x, y));

  // gardens: picket fences with a gap for each front path
  const picket = fence(56), pick2 = fence(44);
  for (const [cx, base] of HOMES) { const y = base < 300 ? 194 : 896; for (const s of [-1, 1]) { put(picket, cx + s * 43, y, { solid: [28, 3], shade: 0 }); bed((cx + s) % 3, cx + s * 40, base + 9); } }
  for (const [x, y, k] of [[1428, 176, 1], [1592, 178, 2], [268, 874, 1], [434, 872, 0], [848, 874, 2], [1014, 872, 1]]) shrub(k, x, y);
  tree(pink, 1428, 140); tree(big[2], 1592, 136); tree(palms[0], 268, 838); tree(small[0], 434, 832); tree(palms[1], 848, 838); tree(small[1], 1014, 832); tree(palms[0], 117, 846); tree(small[0], 1284, 164); tree(small[1], 1736, 164);
  shrub(1, 578, 884); shrub(2, 706, 884); shrub(0, 1156, 884);

  // the padang
  for (const x of [702, 990]) put(goalPost(), x, 384, { solid: [5, 40], shade: 0 });
  shrub(1, 1012, 424); shrub(2, 1158, 424); tree(palms[1], 1162, 372); bed(1, 1036, 428); bed(0, 1128, 428);

  // the park
  const rail = railing(56), hedges = hedge(74, 2);
  for (const x of [1291, 1349, 1407, 1465, 1555, 1613, 1671, 1729]) { put(rail, x, 300, { solid: [29, 3], shade: 0 }); put(rail, x, 662, { solid: [29, 3], shade: 0 }); }
  for (const y of [320, 350, 380, 410, 440, 528, 558, 588, 618, 648]) for (const x of [1268, 1752]) put(hedge2, x, y, { solid: [11, 12], shade: 0 });
  put([0, 1, 2, 3].map(fountain), PLAZA[0], PLAZA[1] + 14, { fps: 7, solid: [34, 24], shade: 0 });
  put([0, 1, 2, 3].map(swing), 1636, 372, { fps: 2.6, solid: [33, 8], shade: 0 }); put(slide(), 1704, 378, { solid: [28, 8], shade: 24 }); put([springDuck(0), springDuck(1), springDuck(0), springDuck(-1)], 1620, 412, { fps: 3, solid: [9, 6], shade: 9 }); put([springDuck(0), springDuck(-1), springDuck(0), springDuck(1)], 1704, 416, { fps: 3.4, solid: [9, 6], shade: 9 });
  put(gazebo(), 1350, 578, { solid: [50, 18], shade: 0 }); put(iceCart(), 1600, 534, { solid: [26, 9], shade: 24 });
  for (const [x, y] of [[1462, 556], [1560, 556], [1578, 438]]) put(benchImg, x, y, { solid: [19, 6] });
  for (const [x, y] of [[1478, 322], [1542, 322], [1300, 456], [1720, 456], [1300, 506], [1720, 506], [1478, 640], [1542, 640]]) light(x, y);
  tree(pink, 1694, 634); tree(pink, 1446, 624); tree(big[0], 1292, 556); tree(big[2], 1724, 566); tree(big[1], 1564, 352); tree(gold, 1604, 636); tree(leafy, 1300, 350); tree(small[1], 1640, 652); tree(big[2], 1398, 642);
  for (const [k, x, y] of [[0, 1330, 460], [1, 1410, 462], [2, 1580, 462], [0, 1650, 460], [1, 1340, 512], [2, 1410, 512], [0, 1660, 514], [1, 1636, 580], [2, 1666, 588], [0, 1694, 610], [1, 1630, 610], [2, 1470, 590], [0, 1446, 342], [1, 1330, 342]]) bed(k, x, y);
  shrub(1, 1574, 588); shrub(2, 1690, 554); shrub(0, 1284, 640);

  // the beach and the jetty
  [[60, 1040], [150, 1052], [372, 1046], [640, 1050], [740, 1040], [1090, 1048], [1300, 1046], [1640, 1040], [1790, 1050]].forEach(([x, y], i) => tree(palms[i & 1], x, y));
  put(beachBrolly('#e85a5a'), 230, 1042, { solid: [3, 3], shade: 26 }); put(beachBrolly('#3f9ab8'), 480, 1046, { solid: [3, 3], shade: 26 }); put(beachBrolly('#f0b23a'), 1180, 1044, { solid: [3, 3], shade: 26 });
  put(deckChair('#3e8fb0'), 262, 1050, { solid: [14, 6], shade: 14 }); put(deckChair('#e0604f'), 512, 1052, { solid: [14, 6], shade: 14 }); put(deckChair('#4f9a7a'), 1212, 1050, { solid: [14, 6], shade: 14 });
  const nets = net(), ice = fishBox(), cask = [barrel(0), barrel(1)], bags = sacks(), deck = { shade: 0 };
  put(nets, 700, 1022, { solid: [18, 7] }); put(nets, 1420, 1030, { solid: [18, 7] }); put(ice, 1470, 1020, { solid: [13, 6] }); put(cask[1], 1300, 1016, { solid: [10, 6] }); put(bags, 1700, 1016, { solid: [18, 7] });
  // the fishing deck
  put(fishRack(), 1006, 1256, { solid: [32, 5], ...deck }); put(netRack(), 1062, 1244, { solid: [32, 5], ...deck });
  put(cask[1], 884, 1244, { solid: [10, 6], ...deck }); put(bags, 1074, 1276, { solid: [18, 7], ...deck }); put(cask[0], 1040, 1300, { solid: [10, 6], ...deck }); put(cask[1], 1062, 1302, { solid: [10, 6], ...deck }); put(ice, 1012, 1302, { solid: [13, 6], ...deck }); put(boxes, 780, 1300, { solid: [17, 6], ...deck });
  const post = pierPost();
  for (let y = 1090; y < 1210; y += 40) for (const x of [902, 942]) put(post, x, y, { solid: [4, 3], shade: 0 });
  for (const x of [754, 1096]) for (const y of [1226, 1318]) put(post, x, y, { solid: [4, 3], shade: 0 }); for (const y of [1080, 1124, 1172]) for (const x of [1512, 1560]) put(post, x, y, { solid: [4, 3], shade: 0 });
  for (const [x, y] of [[870, 1226], [972, 1226]]) { put(lampImg, x, y, { solid: [3, 3], shade: 0, lamp: 1 }); POOLS.push([x, y]); }
  // boats: big ones at anchor, rowing boats tied up along the deck
  const float = (img, x, y, d) => put(img, x, y, { bob: d + .1, wet: 1, shade: 0 });
  float(cabinBoat('#3f8fb8', '#d8604a'), 804, 1158, 0); float(netBoat('#d8a03a'), 1034, 1166, 1.4); float(trawler(), 1336, 1236, 2.2); float(cabinBoat('#c8503f', '#5f9a8a'), 1652, 1206, 3.1);
  float(oarBoat(), 1184, 1280, .7); float(skiff('nets', '#a8704a'), 330, 1146, 2.8); float(skiff('barrels', TIMBER2, '#4f8a5a'), 1226, 1124, 4); float(skiff('rod'), 1424, 1122, 1.9); float(netBoat('#7a5a9a'), 520, 1262, 5); float(skiff('motor', '#b8a684', '#e8e0d0'), 178, 1250, 3.6); float(oarBoat('#a87a4a'), 1740, 1300, 2.6);
  const rows = ['#b87a4c', '#9a7a4a', '#8a5a48', '#c0824e'].map(tiedBoat);
  [[800, 0], [856, 1], [922, 3], [990, 2], [1050, 0]].forEach(([x, k], i) => { put(rows[k], x, 1412 - i % 2 * 5, { bob: i * 1.7 + .5, wet: 1, shade: 0, tied: 1319, small: 1 }); });
  [[1536, 3]].forEach(([x, k]) => put(rows[k], x, 1268, { bob: 2.4, wet: 1, shade: 0, tied: 1173, small: 1 }));
  for (const [x, y] of [[96, 1070], [120, 1084], [70, 1090], [560, 1078], [1770, 1080], [1742, 1092]]) put(rock((x + y) % 3), x, y, { solid: [14, 7], shade: 0 });
}
const hedge2 = (() => { const g = sheet(28, 44); leaves(g, [[13, 12, 10, 9], [13, 22, 11, 10], [13, 32, 11, 9]], '#5f9a4c', { seed: 6 }); return finish(g, .08, .18); })();
function goalPost() { const g = sheet(20, 62), c = '#ffffff'; for (let y = 6; y < 56; y += 4) for (let x = 5; x < 16; x += 4) box(g, x, y, 1, 4, '#dfe8f0cc'); for (let y = 8; y < 56; y += 5) box(g, 5, y, 11, 1, '#dfe8f0cc'); box(g, 3, 3, 3, 56, c); box(g, 14, 9, 2, 50, '#d5dbe4'); box(g, 3, 3, 13, 3, c); return finish(g, .05, .1); }
function rock(k) { const g = sheet(40, 32), c = ['#a9a4b8', '#b8aca8', '#9aa4b0'][k]; for (const [x, y, rx, ry] of [[14, 18, 11, 10], [27, 21, 10, 8]]) { oval(g, x, y, rx, ry, dk(c, .25)); oval(g, x - 1, y - 2, rx - 1, ry - 2, c); oval(g, x - 3, y - 4, rx - 5, ry - 5, lt(c, .4)); box(g, x + 1, y - 1, 1, 6, dk(c, .3)); } box(g, 6, 26, 28, 2, '#6f9a6a'); return finish(g, .1, .2); }

/* ---------- Where you can walk ---------- */

// One yes or no for every 2x2 pixels, worked out once so walking stays quick
const MW = WORLD_W >> 1, MH = WORLD_H >> 1, WALLS = new Uint8Array(MW * MH);
function buildWalls() {
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x = i * 2 + 1, y = j * 2 + 1, dry = onJetty(x, y, 5);
    let no = x < 24 || x > WORLD_W - 24 || y < 70 || y > WORLD_H - 20;
    if (y > shoreY(x) - 1 && !dry) no = true;
    const [bx, by, bw, bh] = BRIDGE; if (inPond(x, y, 5) && !(x > bx + 3 && x < bx + bw - 3 && y > by - 9 && y < by + bh + 9)) no = true;
    if (y > by - 4 && y < by + bh + 2 && (Math.abs(x - bx + 1) < 5 || Math.abs(x - bx - bw - 1) < 5)) no = true;
    WALLS[j * MW + i] = no ? 1 : 0;
  }
  for (const [x, y, w, h] of SOLID) for (let j = Math.max(0, y - 2 >> 1); j <= Math.min(MH - 1, y + h + 2 >> 1); j++) for (let i = Math.max(0, x - 6 >> 1); i <= Math.min(MW - 1, x + w + 6 >> 1); i++) WALLS[j * MW + i] = 1;
}

// Paths the neighbours stroll along: named points, and which points connect
const NODES = { north: [1510, 246], pTop: [1510, 420], pLeft: [1444, 484], pRight: [1586, 484], pBottom: [1510, 546], south: [1510, 714], pier: [922, 948], pierEnd: [922, 1226] };
for (let l = 0; l < 4; l++) for (let r = 0; r < 4; r++) NODES[`${l}${r}`] = [LANES[l], ROWS[r] + ROAD];
const LINKS = [['00', '10'], ['10', '20'], ['20', 'north'], ['north', '30'], ['01', '11'], ['11', '21'], ['02', '12'], ['12', '22'], ['22', 'south'], ['south', '32'], ['03', '13'], ['13', 'pier'], ['pier', '23'], ['23', '33'], ['pier', 'pierEnd'],
  ['00', '01'], ['01', '02'], ['02', '03'], ['10', '11'], ['11', '12'], ['12', '13'], ['20', '21'], ['21', '22'], ['22', '23'], ['30', '31'], ['31', '32'], ['32', '33'],
  ['north', 'pTop'], ['21', 'pLeft'], ['31', 'pRight'], ['south', 'pBottom'], ['pTop', 'pLeft'], ['pTop', 'pRight'], ['pBottom', 'pLeft'], ['pBottom', 'pRight']];
const NEXT = {};
for (const [a, b] of LINKS) { (NEXT[a] ||= []).push(b); (NEXT[b] ||= []).push(a); }

function placeName(x, y) {
  if (onJetty(x, y) && y > 1040) return 'Jetty';
  if (y > 1000) return 'Beach';
  if (x > 1256 && x < 1764 && y > 294 && y < 664) return 'Park';
  if (x > 682 && x < 1178 && y > 294 && y < 430) return 'Padang';
  if (y > 762 && y < 900 && x < 1178) return 'Kampung';
  if (y < 196 && x > 1262 && x < 1758) return 'Taman';
  const r = ROWS.findIndex(f => y > f - 4 && y < f + 100);
  return r < 0 ? 'Back lane' : NAMES[r];
}

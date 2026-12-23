// All the art is drawn here in code, so the game downloads no images.
// Every function paints small rectangles onto a canvas, one art pixel at a time.
// To restyle something, change its colours or its rectangles.

const OUT = '#1a1020';            // outline colour used everywhere

function sheet(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return g;
}
function box(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }

// Adds a dark 1px outline around whatever has been drawn. Makes simple shapes read as sprites.
function outline(g) {
  const { width: w, height: h } = g.canvas;
  const a = g.getImageData(0, 0, w, h).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) box(g, x, y, 1, 1, OUT);
  return g.canvas;
}

// 5x7 letters for shop signs. Each number is one row, read as 5 bits.
const FONT = {
  A:[14,17,17,31,17,17,17], C:[14,17,16,16,16,17,14], D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31],
  G:[14,17,16,23,17,17,14], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31], K:[17,18,20,24,20,18,17],
  L:[16,16,16,16,16,16,31], M:[17,27,21,21,17,17,17], N:[17,25,21,19,17,17,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14], 6:[14,16,16,30,17,17,14], 7:[31,1,2,4,4,8,8], 8:[14,17,17,14,17,17,14],
  B:[30,17,17,30,17,17,30], J:[7,2,2,2,2,18,12], ' ':[0,0,0,0,0,0,0],
};
function sign(g, text, cx, y, col) {
  let x = Math.round(cx - (text.length * 6 - 1) / 2);
  for (const ch of text) {
    FONT[ch].forEach((row, r) => { for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) box(g, x + b, y + r, 1, 1, col); });
    x += 6;
  }
}

// Soft light, done the 8-bit way: a dither pattern that thins out towards the edge.
const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
function glow(g, cx, cy, rx, ry, col, strength) {
  g.fillStyle = col;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const v = (1 - Math.hypot(x / rx, y / ry)) * strength;
    if (v * 16 > BAYER[((cy + y) & 3) * 4 + ((cx + x) & 3)] + .5) g.fillRect(cx + x, cy + y, 1, 1);
  }
}

/* ---------- The map ---------- */

// Three lorong run left to right, joined by three back lanes. All sizes are in art pixels.
const WORLD_W = 640, WORLD_H = 548;
const SHOP_W = 80, ROOF_H = 34, SHOP_H = 90;      // roof plus the front you can see below it
const ROWS = [100, 254, 408];                      // y of each row's shop fronts
const LANES = [36, 320, 604];                      // x of the middle of each back lane
const BLOCKS = [56, 344];                          // x where each block of three shops starts
const NAMES = ['Lorong 6', 'Lorong 7', 'Lorong 8'];

// Every shop, left to right. An empty entry is a closed shop. Move or rename them here.
const SHOPS = [
  [{ sell: 'dobi', text: 'DOBI' }, {}, { sell: 'runcit', text: 'RUNCIT' }, {}, { sell: 'buku', text: 'BUKU' }, {}],
  [{}, { sell: 'gunting', text: 'GUNTING' }, { sell: 'bunga', text: 'BUNGA' }, { sell: 'roti', text: 'ROTI' }, {}, { sell: 'jahit', text: 'JAHIT' }],
  [{}, { sell: 'kopi', text: 'KEDAI KOPI' }, {}, { sell: 'kek', text: 'KEK' }, {}, {}],
];
const shopX = i => BLOCKS[i / 3 | 0] + i % 3 * SHOP_W;

/* ---------- Shophouses ---------- */

const PAINT = [
  { wall: '#b8637a', trim: '#e6b3b3', shade: '#8a4562', shut: '#4f8a84', shutD: '#33625f' },
  { wall: '#d8a24e', trim: '#f3dca6', shade: '#a87338', shut: '#3f7a5c', shutD: '#28543f' },
  { wall: '#5a9a96', trim: '#c5e3d3', shade: '#3b6c74', shut: '#8a4a3a', shutD: '#63312c' },
  { wall: '#7f86c0', trim: '#d5d6f0', shade: '#575b96', shut: '#d8a24e', shutD: '#a87338' },
  { wall: '#c98a6a', trim: '#f0cfb0', shade: '#94584c', shut: '#3e6f94', shutD: '#294d6b' },
];
const SIGNS = {
  kopi: ['#b8323a', '#ffe39a'], runcit: ['#f2c14a', '#233a7a'], dobi: ['#3e8fb0', '#ffffff'], buku: ['#2f4a45', '#f3dca6'],
  gunting: ['#f3ead2', '#b8323a'], bunga: ['#4f8a5a', '#ffe3ee'], roti: ['#e8772e', '#fff6dc'], jahit: ['#7a4a90', '#ffe3ee'], kek: ['#f0a8b8', '#6d2440'],
};
const GOODS = ['#d8433f', '#f2b632', '#3e8fb0', '#5ba05a', '#e8772e', '#f6efe0', '#a34d8f'];

function roof(g, x, y, n) {
  const w = SHOP_W;
  box(g, x, y, w, ROOF_H, OUT);
  if (n % 4 === 3) {
    // flat concrete roof with a water tank and an aircon box
    box(g, x + 1, y + 1, w - 2, ROOF_H - 2, '#6d6880'); box(g, x + 4, y + 4, w - 8, ROOF_H - 8, '#7d7890');
    for (let i = 0; i < 14; i++) box(g, x + 6 + i * 37 % (w - 14), y + 6 + i * 11 % (ROOF_H - 13), 3, 1, '#6d6880');
    box(g, x + 12, y + 8, 14, 14, OUT); box(g, x + 13, y + 9, 12, 12, '#2f7f8f'); box(g, x + 15, y + 11, 8, 8, '#4fa3b0'); box(g, x + 17, y + 13, 3, 3, '#bfe6ee');
    box(g, x + 50, y + 13, 16, 11, OUT); box(g, x + 51, y + 14, 14, 9, '#c4ccd4'); box(g, x + 53, y + 16, 5, 5, '#8a93a0');
    return;
  }
  const t = [['#a5483c', '#8f3b35', '#6d2a30'], ['#b5603c', '#9a4c34', '#74362c'], ['#8a4650', '#743a48', '#54283a']][n % 3];
  // tiled roof seen from above: two slopes meeting at a ridge
  for (let r = 0; r < 10; r++) for (let i = 1; i < w - 1; i += 4) {
    const ty = y + 1 + r * 3 + (r > 3 ? 2 : 0);
    box(g, x + i, ty, 3, 3, r < 4 ? t[1] : t[0]); box(g, x + i, ty + 2, 3, 1, t[2]);
  }
  box(g, x, y + 13, w, 3, '#d98a6a'); box(g, x, y + 15, w, 1, OUT);
  if (n % 3 === 1) { box(g, x + 54, y + 18, 13, 10, OUT); box(g, x + 55, y + 19, 11, 8, '#bfe6ee'); box(g, x + 57, y + 21, 7, 4, '#ffd57a'); } // skylight
  if (n % 5 === 2) { box(g, x + 14, y + 4, 9, 7, OUT); box(g, x + 15, y + 5, 7, 5, '#d5d6e0'); box(g, x + 18, y + 7, 1, 6, OUT); } // satellite dish
}

function shophouse(g, x, front, n, shop) {
  const w = SHOP_W, y = front - SHOP_H, p = PAINT[n * 3 % 5], up = y + ROOF_H;
  roof(g, x, y, n);
  // upstairs: three shuttered windows
  box(g, x, up, w, 18, p.wall); box(g, x, up, w, 2, p.trim); box(g, x, up + 16, w, 2, p.trim);
  for (let i = 0; i < 3; i++) {
    const wx = x + 11 + i * 22, lit = (n * 5 + i * 3) % 7 < 2;
    box(g, wx - 1, up + 3, 16, 12, p.trim); box(g, wx, up + 4, 14, 11, lit ? '#ffd57a' : '#33294d');
    for (const sx of [wx, wx + 9]) { box(g, sx, up + 4, 5, 11, p.shut); for (let l = 5; l < 14; l += 3) box(g, sx + 1, up + l + 1, 3, 1, p.shutD); }
  }
  box(g, x, up, 4, 56, p.trim); box(g, x + w - 4, up, 4, 56, p.trim); box(g, x + 3, up, 1, 56, p.shade); box(g, x + w - 1, up, 1, 56, p.shade);
  // sign, awning and shop front
  const s = SIGNS[shop.sell] || [p.shade];
  box(g, x + 4, up + 18, w - 8, 12, OUT); box(g, x + 5, up + 19, w - 10, 10, s[0]);
  box(g, x + 4, up + 30, w - 8, 26, OUT);
  if (!shop.sell) {
    for (let i = 0; i < 70; i += 3) { box(g, x + 5 + i, up + 31, 2, 24, p.shut); box(g, x + 7 + i, up + 31, 1, 24, p.shutD); }
    box(g, x + 5, up + 43, 70, 1, p.shutD); box(g, x + 37, up + 44, 6, 4, '#c9a24a'); box(g, x + 39, up + 45, 2, 2, OUT);
    return;
  }
  sign(g, shop.text, x + w / 2, up + 21, s[1]);
  inside(g, shop.sell, x + 5, up + 31);
  for (let i = 0; i < 72; i += 8) {
    const c = i / 8 % 2 ? '#f3ead2' : shop.sell === 'gunting' ? '#3e6f94' : s[0];
    box(g, x + 4 + i, up + 30, 8, 5, c); box(g, x + 5 + i, up + 35, 6, 1, c);
  }
}

// What you see through each open shop front: 70 by 24 pixels.
function inside(g, kind, x, y) {
  const b = (dx, dy, w, h, c) => box(g, x + dx, y + dy, w, h, c);
  b(0, 0, 70, 24, '#efc27e');
  const shelves = (from, to, books) => {
    for (const sy of [13, 22]) {
      for (let i = from; i < to - 3; i += books ? 3 : 5) { const h = 5 + (i * 7 + sy) % 3; b(i, sy - h, books ? 2 : 4, h, GOODS[(i * 3 + sy) % 7]); if (!books) b(i, sy - h + 2, 4, 1, '#ffffffaa'); }
      b(from - 1, sy, to - from, 2, '#7a4630');
    }
  };
  if (kind === 'kopi') {
    for (let i = 0; i < 70; i += 4) b(i, 14, 3, 3, '#5f9c86');
    b(0, 18, 70, 6, '#8d5a4a');
    b(3, 7, 15, 8, '#2f4a45'); for (const r of [9, 11, 13]) { b(5, r, 7, 1, '#f3ead2'); b(14, r, 2, 1, '#ffc65c'); }
    for (const t of [6, 25]) { b(t, 16, 13, 2, '#fff'); b(t + 6, 18, 1, 5, OUT); b(t + 4, 13, 3, 3, '#fff'); b(t - 3, 19, 4, 2, '#6b3a2a'); b(t + 12, 19, 4, 2, '#6b3a2a'); }
    b(46, 14, 24, 10, '#9b3f3a'); b(46, 14, 24, 2, '#f0e6d2');
    for (const p of [49, 56]) { b(p, 7, 4, 7, '#c4ccd4'); b(p, 6, 3, 1, '#7b8794'); b(p + 4, 8, 1, 1, '#c4ccd4'); } b(63, 9, 4, 5, '#d8ecec'); b(63, 11, 4, 3, '#c98f4c');
  } else if (kind === 'runcit') {
    shelves(2, 52); b(54, 6, 15, 18, OUT); b(55, 7, 13, 16, '#bfe6ee'); for (let i = 0; i < 4; i++) { b(56 + i * 3, 9, 2, 5, GOODS[i]); b(56 + i * 3, 16, 2, 5, GOODS[i + 2]); }
    b(4, 16, 11, 8, '#efe3c8'); b(7, 18, 5, 4, '#c8323c'); b(17, 16, 11, 8, '#efe3c8'); b(20, 18, 5, 4, '#3e8fb0');
  } else if (kind === 'dobi') {
    b(0, 0, 70, 24, '#cfe6ea');
    for (let i = 3; i < 60; i += 13) { b(i, 9, 11, 14, '#8a93a0'); b(i + 1, 10, 9, 12, '#fff'); b(i + 2, 13, 7, 7, '#3e6f94'); b(i + 3, 14, 5, 5, GOODS[i % 5]); b(i + 7, 11, 2, 1, '#d8433f'); }
  } else if (kind === 'buku') {
    shelves(2, 70, true);
  } else if (kind === 'gunting') {
    b(0, 0, 70, 24, '#cfe0d8'); b(0, 19, 70, 5, '#8a6a6c');
    for (const c of [10, 40]) { b(c, 7, 14, 9, '#7a4630'); b(c + 1, 8, 12, 7, '#bfe6ee'); b(c + 3, 9, 2, 4, '#fff'); b(c + 3, 15, 9, 5, '#b8323a'); b(c + 6, 20, 3, 3, '#6a6480'); }
    for (let i = 0; i < 5; i++) b(63, 7 + i * 3, 5, 3, ['#d8433f', '#fff', '#3e6f94'][i % 3]);
  } else if (kind === 'bunga') {
    for (let i = 0; i < 7; i++) {
      const fx = 2 + i * 10; b(fx, 16, 8, 8, i % 2 ? '#8a93a0' : '#a5483c'); b(fx, 11, 8, 5, '#4f9458');
      for (const [dx, dy] of [[0, 9], [3, 8], [6, 10], [2, 12], [5, 12]]) b(fx + dx, dy, 2, 2, ['#f08a9a', '#ffe39a', '#fff', '#d8433f', '#c49ae0'][(i + dx) % 5]);
    }
  } else if (kind === 'roti') {
    b(4, 7, 18, 7, '#2f4a45'); b(6, 9, 11, 1, '#f3ead2'); b(6, 11, 8, 1, '#f3ead2');
    b(26, 13, 44, 11, '#8a93a0'); b(26, 13, 44, 2, '#d5dbe0'); b(30, 11, 16, 2, '#33294d'); b(33, 10, 9, 1, '#f0c980'); b(50, 10, 8, 3, '#f0c980'); b(50, 8, 8, 1, '#d99a4e'); b(61, 7, 5, 6, '#c4ccd4');
    b(6, 17, 13, 2, '#fff'); b(12, 19, 1, 4, OUT);
  } else if (kind === 'jahit') {
    for (let i = 0; i < 6; i++) { b(2 + i * 5, 8, 4, 14, GOODS[i]); b(3 + i * 5, 8, 1, 14, '#ffffff66'); }
    for (const [m, c] of [[38, '#3f8f8a'], [52, '#c8323c']]) { b(m + 3, 7, 3, 2, '#e8c8a0'); b(m, 9, 9, 7, c); b(m + 1, 16, 7, 6, c); b(m, 15, 9, 1, '#f2c14a'); b(m + 4, 22, 1, 2, OUT); }
  } else if (kind === 'kek') {
    b(0, 0, 70, 24, '#fbdcd8'); b(4, 9, 62, 15, OUT); b(5, 10, 60, 8, '#dff0f2'); b(5, 18, 60, 5, '#c97f8f');
    for (let i = 0; i < 6; i++) { b(7 + i * 10, 14, 7, 4, ['#f6efe0', '#7a4630', '#f08a9a'][i % 3]); b(7 + i * 10, 13, 7, 1, '#fff'); b(10 + i * 10, 11, 1, 2, '#d8433f'); }
  }
  box(g, x, y, 70, 1, '#fff6dc');
}

function townArt() {
  const H = WORLD_H + 90, g = sheet(WORLD_W, H);
  // grass everywhere, then roads on top
  box(g, 0, 0, WORLD_W, H, '#2f4a44');
  for (let i = 0; i < 2600; i++) box(g, i * 71 % WORLD_W, i * 137 % H, 1, 2, i % 3 ? '#3b5c50' : '#28403d');
  const paved = (x, y, w, h) => { for (let ty = 0; ty < h; ty += 6) for (let tx = 0; tx < w; tx += 6) box(g, x + tx, y + ty, Math.min(6, w - tx), Math.min(6, h - ty), (tx + ty) / 6 % 2 ? '#7d5a63' : '#8f6a6c'); };
  const tar = (x, y, w, h) => {
    box(g, x, y, w, h, '#38304f');
    for (let i = 0; i < w * h / 26; i++) box(g, x + i * 97 % w, y + i * 61 % h, 1 + i % 2, 1, i % 3 ? '#423a5c' : '#2f2843');
  };
  paved(8, 0, WORLD_W - 16, 476);
  for (const l of LANES) { tar(l - 16, 0, 32, 472); }
  for (const f of ROWS) {
    // kerbs, then the road between them
    for (const [bx, bw] of [[52, 250], [338, 250]]) { box(g, bx, f + 12, bw, 40, OUT); box(g, bx, f + 11, bw, 1, '#c0a59a'); box(g, bx, f + 52, bw, 1, '#c0a59a'); }
    tar(20, f + 13, WORLD_W - 40, 38);
    for (let x = 64; x < 580; x += 26) if (Math.abs(x - 320) > 36) box(g, x, f + 31, 13, 2, '#b3a582');
    // zebra crossings beside the middle lane
    for (const cx of [288, 342]) for (let i = 0; i < 6; i++) box(g, cx, f + 15 + i * 6, 10, 3, '#d5cbc0');
  }
  // shop fronts reflect on the wet road, and light spills out of the open ones
  SHOPS.forEach((row, r) => row.forEach((shop, i) => {
    const x = shopX(i), f = ROWS[r];
    shophouse(g, x, f, r * 7 + i, shop);
    g.save(); g.beginPath(); g.rect(x, f + 13, SHOP_W, 38); g.clip(); g.globalAlpha = .17; g.translate(0, f + 13); g.scale(1, -1);
    g.drawImage(g.canvas, x, f - 38, SHOP_W, 38, x, -38, SHOP_W, 38); g.restore();
    box(g, x, f, SHOP_W, 2, '#54384c');
    if (shop.sell) { g.globalAlpha = .55; glow2(g, x + 40, f + 2, 52, 27, '#ffc878', .8); g.globalAlpha = 1; }
  }));
  for (const [lx, ly] of LAMPS) { g.globalAlpha = .6; glow(g, lx + 12, ly + 6, 30, 17, '#ffd998', .75); g.globalAlpha = 1; }
  // the padang: a football pitch in the grass
  g.fillStyle = '#8fae98';
  g.strokeStyle = '#7d9c88'; g.lineWidth = 1;
  g.strokeRect(215.5, 484.5, 210, 60); g.beginPath(); g.moveTo(320.5, 484); g.lineTo(320.5, 545); g.stroke();
  g.strokeRect(304.5, 502.5, 32, 24); g.strokeRect(215.5, 498.5, 20, 32); g.strokeRect(405.5, 498.5, 20, 32);
  return g.canvas;
}
// light that only falls in front of a shop, never on its wall
function glow2(g, cx, cy, rx, ry, col, k) { g.save(); g.beginPath(); g.rect(cx - rx, cy, rx * 2, ry); g.clip(); glow(g, cx, cy, rx, ry, col, k); g.restore(); }

const LAMPS = [[60, 118], [290, 118], [500, 118], [140, 272], [350, 272], [570, 272], [60, 426], [262, 426], [430, 426], [200, 492], [440, 492]];

/* ---------- People, cat and props ---------- */

// dir: 'd' front, 'u' back, 'r' side (flip it for left). step: 0 to 3 walk cycle.
// p is one entry from LOOKS below, so a new neighbour is mostly a new set of colours.
function person(dir, step, p) {
  const g = sheet(20, 30), bob = step % 2, X = 2, o = 2 + bob + (p.small ? 4 : 0);
  const b = (x, y, w, h, c) => box(g, X + x, o + y, w, h, c);
  const side = dir === 'r', back = dir === 'u', legY = p.small ? 23 : p.short ? 20 : 21;
  // legs stay on the ground while the body bobs
  const leg = (x, lift, dx = 0) => {
    box(g, X + x + dx, legY, 3, 26 - legY - lift, p.long || p.legs);
    box(g, X + x + dx, 26 - lift, side ? 4 : 3, 2, p.shoe);
  };
  const L = step === 1 ? 1 : 0, R = step === 3 ? 1 : 0;
  if (side) { leg(6, 0, L ? -2 : R ? 2 : 0); leg(7, 0, L ? 2 : R ? -2 : 0); } else { leg(4, L); leg(9, R); }
  // body
  if (p.long) { b(3, 12, 10, 12, p.long); b(3, 12, 10, p.kurta || 0, p.top); b(3, 21, 10, 1, p.trim); }
  else b(4, 12, 8, p.small ? 6 : p.short ? 7 : 9, p.top);
  if (p.stripe) for (const y of [13, 16]) b(4, y, 8, 1, p.stripe);
  if (p.vest) { b(4, 12, 2, 1, p.skin); b(10, 12, 2, 1, p.skin); b(7, 12, 2, 1, back ? p.top : p.skin); }
  const sleeve = p.vest ? p.skin : p.top, arm = p.small ? 2 : 4;
  if (side) { const s = L - R; b(6 + s, 13, 3, arm, p.vest ? p.skin : p.trim); b(6 + s, 13 + arm, 3, 2, p.skin); }
  else for (const [ax, s] of [[2, R], [12, L]]) { b(ax, 13, 2, arm, sleeve); b(ax, 13 + arm - s, 2, 2, p.skin); }
  if (p.towel) { b(9, 11, 3, 7, '#fff'); b(9, 16, 3, 1, '#d8433f'); }
  if (p.saree) for (let i = 0; i < 8; i++) b(back ? 4 + i : 11 - i, 12 + i, 2, 3, p.saree);
  if (p.bag) { if (!side) b(back ? 4 : 5, 12, 1, 6, p.bag); if (back || side) b(back ? 5 : 2, 13, back ? 6 : 3, 6, p.bag); }
  // head
  if (p.scarf) {
    b(3, 1, 10, 11, p.scarf); b(4, 0, 8, 1, p.scarf); b(2, 9, 12, 4, p.scarf); b(3, 13, 10, 1, p.scarf); b(5, 14, 6, 1, p.scarf);
    if (dir === 'd') { b(4, 4, 8, 6, p.skin); b(4, 3, 8, 1, p.fold); b(5, 11, 6, 1, p.fold); b(9, 12, 1, 3, p.fold); }
    if (side) { b(8, 4, 5, 6, p.skin); b(8, 3, 5, 1, p.fold); b(6, 11, 6, 1, p.fold); }
    if (back) { b(5, 11, 6, 1, p.fold); b(7, 12, 2, 3, p.fold); }
  } else {
    b(3, 2, 10, 9, p.skin);
    if (p.bald) { b(3, 5, side ? 3 : 1, 4, p.hair); if (!side) b(12, 5, 1, 4, p.hair); if (back) b(3, 6, 10, 4, p.hair); b(6, 2, 2, 1, '#ffffff66'); }
    else {
      b(5, 0, 7, 1, p.hair); b(3, 1, 10, back ? 9 : 3, p.hair);
      if (!back) { b(3, 4, 1, 3, p.hair); if (side) b(3, 3, 5, 6, p.hair); else { b(12, 4, 1, 3, p.hair); b(5, 4, 3, 1, p.hair); } }
    }
    if (p.bun) { if (side) b(0, 4, 4, 5, p.hair); else b(5, -2 + (back ? 4 : 0), 6, back ? 5 : 3, p.hair); }
    if (p.tails) { if (side) b(1, 6, 3, 6, p.hair); else { b(1, 6, 2, 6, p.hair); b(13, 6, 2, 6, p.hair); } }
    if (p.songkok) { b(3, -1, 10, 5, p.songkok); b(3, 3, 10, 1, '#4a4460'); }
    if (p.helmet) { b(2, 0, 12, back ? 9 : 4, p.helmet); b(4, -1, 8, 1, p.helmet); b(2, 4, 2, 5, p.helmet); if (!side) b(12, 4, 2, 5, p.helmet); b(7, -1, 2, 4, '#ffffff'); }
  }
  // face
  if (dir === 'd') {
    if (p.specs) { for (const e of [4, 9]) { b(e, 5, 3, 4, p.specs); b(e, 6, 3, 2, '#fff8ee'); b(e + 1, 6, 1, 2, OUT); } b(7, 6, 2, 1, p.specs); }
    else { b(5, 6, 1, 2, OUT); b(10, 6, 1, 2, OUT); }
    b(7, 9, 2, 1, '#a0483f'); if (p.bald) b(6, 8, 4, 1, p.hair); if (p.saree) b(7, 4, 2, 1, '#c8323c');
  }
  if (side) { if (p.specs) { b(10, 5, 3, 4, p.specs); b(10, 6, 3, 2, '#fff8ee'); b(11, 6, 1, 2, OUT); b(8, 6, 2, 1, p.specs); } else b(10, 6, 1, 2, OUT); }
  return outline(g);
}

const LOOKS = {
  you:    { skin: '#e0a67c', scarf: '#7f8a3e', fold: '#626b2c', specs: '#8a3f2c', short: 1, top: '#d6313a', trim: '#a8242f', legs: '#f6f2ea', shoe: '#5a3a30' },
  uncle:  { skin: '#e8b78a', hair: '#b9b4bd', top: '#f6f1e6', trim: '#d8d0c4', legs: '#4a6a8a', shoe: '#3e8fb0', bald: 1, vest: 1, towel: 1 },
  makcik: { skin: '#c98a5e', scarf: '#d86a8a', fold: '#b04e70', top: '#3f8f8a', long: '#3f8f8a', trim: '#f2c14a', shoe: '#7a4630' },
  pakmat: { skin: '#b87a50', hair: '#6a6470', songkok: '#231c30', top: '#8ac0b0', long: '#4a5a90', kurta: 8, trim: '#8a9ad0', shoe: '#7a4630' },
  ahma:   { skin: '#efc49a', hair: '#d5d0da', bun: 1, top: '#b48ad0', trim: '#9470b4', legs: '#4a4460', shoe: '#d8433f' },
  devi:   { skin: '#8a5638', hair: '#231820', bun: 1, top: '#e8772e', long: '#e8772e', trim: '#ffd57a', saree: '#f2c14a', shoe: '#c9a24a' },
  arif:   { skin: '#c98a5e', hair: '#231820', helmet: '#3f9a5c', top: '#3f9a5c', trim: '#2c7446', legs: '#33405e', shoe: '#231820', bag: '#231c30' },
  mei:    { skin: '#f0c49a', hair: '#3a2030', tails: 1, top: '#6fb0e0', trim: '#4a8abc', legs: '#4a4a80', shoe: '#ffffff', bag: '#f08a9a' },
  danial: { skin: '#b87a50', hair: '#231820', small: 1, top: '#f2c14a', stripe: '#231c30', trim: '#231c30', legs: '#231c30', shoe: '#ffffff' },
};

function cat(awake) {
  const g = sheet(20, 14), c = '#e8923e', d = '#b8642a';
  box(g, 4, 7, 11, 5, c); box(g, 3, 9, 13, 3, c); box(g, 7, 7, 1, 3, d); box(g, 10, 7, 1, 3, d);
  const hy = awake ? 3 : 6;
  box(g, 12, hy, 6, 5, c); box(g, 12, hy - 1, 1, 1, c); box(g, 17, hy - 1, 1, 1, c);
  if (awake) { box(g, 13, hy + 1, 1, 2, OUT); box(g, 16, hy + 1, 1, 2, OUT); box(g, 2, 4, 1, 6, c); }
  else { box(g, 13, hy + 2, 1, 1, OUT); box(g, 16, hy + 2, 1, 1, OUT); box(g, 1, 11, 6, 1, d); }
  box(g, 14, hy + 3, 2, 1, '#fff');
  return outline(g);
}

function motorbike() {
  const g = sheet(36, 24);
  for (const x of [2, 24]) { box(g, x + 2, 13, 5, 9, '#4a4460'); box(g, x, 15, 9, 5, '#4a4460'); box(g, x + 3, 16, 3, 3, '#c4ccd4'); }
  box(g, 6, 8, 13, 3, '#2a2030');                       // seat
  box(g, 5, 11, 12, 4, '#c8323c'); box(g, 15, 13, 9, 3, '#c8323c'); box(g, 22, 6, 4, 10, '#c8323c');
  box(g, 23, 8, 2, 4, '#f3ead2'); box(g, 26, 12, 2, 4, '#c4ccd4'); box(g, 11, 15, 7, 4, '#8a93a0'); box(g, 2, 18, 11, 2, '#c4ccd4');
  box(g, 21, 4, 5, 2, '#2a2030'); box(g, 19, 3, 3, 1, '#2a2030'); box(g, 26, 5, 2, 3, '#ffe39a'); box(g, 21, 1, 2, 2, '#c4ccd4');
  box(g, 3, 9, 2, 2, '#ff6a4a');
  return outline(g);
}

function lamp() {
  const g = sheet(26, 52);
  box(g, 5, 8, 2, 42, '#6a6480'); box(g, 4, 43, 4, 7, '#565070'); box(g, 5, 6, 14, 2, '#6a6480'); box(g, 15, 8, 8, 3, '#8a84a0'); box(g, 16, 11, 6, 2, '#fff1b8');
  return outline(g);
}

function plant(k) {
  const g = sheet(18, 24), pot = ['#a5483c', '#3e6f94'][k];
  box(g, 4, 15, 10, 7, pot); box(g, 3, 14, 12, 2, pot);
  for (const [x, y, w, h] of k ? [[8, 3, 2, 12], [4, 5, 3, 8], [11, 5, 3, 8], [6, 2, 2, 4], [2, 9, 3, 3], [13, 9, 3, 3]] : [[3, 7, 12, 7], [5, 4, 8, 4], [2, 9, 2, 3]]) box(g, x, y, w, h, '#4f9458');
  for (const [x, y] of [[5, 7], [9, 5], [11, 9], [7, 11]]) box(g, x, y, 2, 1, k ? '#7cc074' : '#f08a9a');
  return outline(g);
}

function roadSign(name) {
  const g = sheet(58, 28);
  box(g, 8, 14, 2, 13, '#8a84a0'); box(g, 48, 14, 2, 13, '#8a84a0');
  box(g, 1, 2, 56, 13, '#24588a'); box(g, 2, 3, 54, 11, '#2f6fa8'); sign(g, name.toUpperCase(), 29, 5, '#ffffff');
  return outline(g);
}

function tree(k) {
  const g = sheet(38, 44), [a, b, c] = k ? ['#3f7a50', '#56985e', '#7cb86e'] : ['#35684e', '#4a8858', '#6ca868'];
  box(g, 16, 28, 6, 14, '#6b4636'); box(g, 16, 28, 2, 14, '#8a5c44');
  for (const [x, y, w, h] of [[6, 8, 26, 20], [10, 3, 18, 28], [2, 13, 34, 11]]) box(g, x, y, w, h, a);
  for (const [x, y, w, h] of [[7, 9, 18, 11], [11, 4, 12, 8]]) box(g, x, y, w, h, b);
  for (const [x, y] of [[10, 8], [15, 5], [9, 14], [18, 11], [24, 17], [14, 21], [28, 22]]) box(g, x, y, 3, 2, c);
  return outline(g);
}

function car(col, dark) {
  const g = sheet(48, 27);
  for (const x of [7, 32]) { box(g, x, 17, 9, 8, '#231c30'); box(g, x + 3, 20, 3, 3, '#c4ccd4'); }
  box(g, 2, 11, 44, 9, col); box(g, 9, 2, 26, 10, col); box(g, 35, 7, 4, 5, col); box(g, 10, 2, 24, 4, '#ffffff33');
  box(g, 11, 7, 10, 5, '#7fb0c4'); box(g, 23, 7, 11, 5, '#7fb0c4'); box(g, 12, 7, 3, 2, '#d8f0f4');
  box(g, 2, 17, 44, 3, dark); box(g, 44, 12, 2, 3, '#ffe39a'); box(g, 2, 12, 2, 3, '#ff6a4a'); box(g, 22, 13, 4, 1, dark);
  return outline(g);
}

function bench() {
  const g = sheet(28, 14);
  box(g, 1, 2, 26, 3, '#a5683c'); box(g, 1, 7, 26, 3, '#8a5230'); box(g, 3, 5, 2, 8, '#565070'); box(g, 23, 5, 2, 8, '#565070');
  return outline(g);
}

function ball() {
  const g = sheet(9, 9);
  box(g, 2, 1, 5, 7, '#fff'); box(g, 1, 2, 7, 5, '#fff'); box(g, 3, 3, 3, 3, OUT);
  return outline(g);
}

// open: 0 is half open, 1 is fully open. It sits above the head so faces stay visible.
function umbrella(col, dark, open) {
  const g = sheet(30, 28), w = open ? 26 : 14, x = 15 - w / 2, y = open ? 3 : 1;
  box(g, 22 - (open ? 0 : 3), y + 8, 1, 16, '#c4ccd4'); box(g, 21 - (open ? 0 : 3), 25, 2, 1, '#7a4630');
  for (const [i, inset] of (open ? [9, 6, 4, 2, 1, 0, 0] : [5, 4, 2, 1, 0, 0, 0]).entries()) box(g, x + inset, y + i, w - inset * 2, 1, col);
  const rib = w / 4 | 0;
  for (let i = 0; i < 4; i += 2) box(g, x + rib * i + 1, y + 3, rib, 4, dark);
  for (let i = 0; i < 4; i++) box(g, x + rib * i + 2, y + 7, rib - 1, 1, i % 2 ? col : dark);
  box(g, 14, 1, 2, 2, '#c4ccd4'); box(g, x + 7, y + 1, 4, 1, '#ffffff77');
  return outline(g);
}

function tin() {
  const g = sheet(11, 12);
  box(g, 1, 1, 9, 10, '#f6efe0'); box(g, 1, 1, 9, 1, '#c4ccd4'); box(g, 1, 10, 9, 1, '#c4ccd4'); box(g, 1, 4, 9, 4, '#3e8fb0'); box(g, 4, 5, 3, 2, '#fff');
  return outline(g);
}

function bungkus(col) {
  const g = sheet(12, 18);
  box(g, 5, 1, 1, 6, '#d8433f'); box(g, 7, 1, 1, 5, '#d8433f'); box(g, 8, 2, 1, 9, '#f3ead2');
  box(g, 4, 6, 5, 2, '#dfeef0'); box(g, 2, 8, 9, 8, '#dfeef0'); box(g, 3, 10, 7, 6, col); box(g, 3, 10, 1, 5, '#ffffff88');
  return outline(g);
}

function makeArt() {
  const people = {};
  for (const who in LOOKS) { people[who] = {}; for (const d of 'dur') people[who][d] = [0, 1, 2, 3].map(s => person(d, s, LOOKS[who])); }
  const brolly = {};
  for (const [who, c, d] of [['you', '#f2c14a', '#d99a2e'], ['pakmat', '#33405e', '#4a5a80'], ['ahma', '#f08a9a', '#d86a8a'], ['devi', '#3f8f8a', '#2f7470'], ['mei', '#c49ae0', '#a07ac4']])
    brolly[who] = [umbrella(c, d, 0), umbrella(c, d, 1)];
  return {
    brolly, town: townArt(), people, cat: [cat(false), cat(true)], bike: motorbike(), lamp: lamp(), plants: [plant(0), plant(1)],
    signs: NAMES.map(roadSign), trees: [tree(0), tree(1)], cars: [car('#e8b83a', '#b8862a'), car('#d5dbe0', '#98a2b0')], bench: bench(), ball: ball(), tin: tin(),
  };
}

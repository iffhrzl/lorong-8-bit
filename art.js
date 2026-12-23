// All the art is drawn here in code, so the game downloads no images.
// Every function paints small rectangles onto a canvas, one art pixel at a time.
// To restyle something, change its colours or its rectangles.

const OUT = '#1a1020';            // outline colour used everywhere
const WORLD_W = 600;              // street length in art pixels
const SHOP_H = 124;               // shophouse height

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
  U:[17,17,17,17,17,17,14], 8:[14,17,17,14,17,17,14], ' ':[0,0,0,0,0,0,0],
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

/* ---------- Shophouses ---------- */

function shophouse(g, x, w, c) {
  // roof tiles
  box(g, x - 1, 0, w + 2, 15, OUT);
  for (let r = 0; r < 4; r++) for (let i = 0; i < w; i += 4) {
    box(g, x + i, 1 + r * 3, 3, 3, r % 2 ? '#8f3b35' : '#a5483c');
    box(g, x + i, 3 + r * 3, 3, 1, '#6d2a30');
  }
  // upper floor
  box(g, x, 14, w, 56, c.wall);
  box(g, x, 14, w, 3, c.trim); box(g, x, 17, w, 1, c.shade);
  box(g, x, 60, w, 2, c.trim); box(g, x, 62, w, 1, c.shade);
  const n = 3, step = (w - 12) / n;
  for (let i = 0; i < n; i++) {
    const wx = Math.round(x + 6 + step * i + (step - 20) / 2), lit = c.lit === i;
    // arched fanlight above louvred shutters
    box(g, wx - 1, 25, 22, 32, c.trim); box(g, wx + 1, 23, 18, 2, c.trim); box(g, wx + 4, 21, 12, 2, c.trim);
    box(g, wx + 2, 25, 16, 5, lit ? '#ffd57a' : '#33294d'); box(g, wx + 5, 23, 10, 2, lit ? '#ffd57a' : '#33294d');
    box(g, wx + 9, 23, 2, 7, c.trim);
    for (const sx of [wx + 1, wx + 11]) {
      box(g, sx, 32, 8, 22, c.shut);
      for (let ly = 34; ly < 53; ly += 3) box(g, sx + 1, ly, 6, 1, c.shutD);
    }
    if (lit) box(g, wx + 9, 32, 2, 22, '#ffd57a');
    box(g, wx - 2, 56, 24, 2, c.shade);
  }
  // pillars run the full height
  for (const px of [x, x + w - 5]) {
    box(g, px, 17, 5, SHOP_H - 17, c.trim); box(g, px + 4, 17, 1, SHOP_H - 17, c.shade);
    box(g, px, 114, 5, 10, c.shade);
  }
  // sign band
  box(g, x + 5, 64, w - 10, 14, OUT);
  box(g, x + 6, 65, w - 12, 12, c.sign || c.shade);
  if (c.text) sign(g, c.text, x + w / 2, 67, c.ink);
  box(g, x + 5, 78, w - 10, 46, OUT);
}

function shutters(g, x, w, col, dark) {
  for (let i = 0; i < w - 12; i += 3) { box(g, x + 6 + i, 80, 2, 43, col); box(g, x + 8 + i, 80, 1, 43, dark); }
  box(g, x + 6, 100, w - 12, 1, dark);
  box(g, x + w / 2 - 3, 101, 6, 4, '#c9a24a'); box(g, x + w / 2 - 1, 102, 2, 2, OUT);
}

function awning(g, x, w, a, b) {
  for (let i = 0; i < w; i += 8) {
    const col = i / 8 % 2 ? a : b;
    box(g, x + i, 78, Math.min(8, w - i), 7, col); box(g, x + i + 1, 85, Math.min(6, w - i - 2), 2, col);
  }
  box(g, x, 78, w, 1, '#ffffff55');
}

function kopitiamInside(g, x, w) {
  box(g, x + 6, 80, w - 12, 43, '#e9b872');
  // green wall tiles
  for (let ty = 104; ty < 116; ty += 4) for (let tx = 0; tx < w - 12; tx += 4) box(g, x + 6 + tx, ty, 3, 3, '#5f9c86');
  box(g, x + 6, 116, w - 12, 7, '#8d5a4a');
  for (let i = 0; i < w - 12; i += 8) box(g, x + 6 + i, 116, 4, 7, '#a56f58');
  // drinks board
  box(g, x + 12, 89, 26, 14, OUT); box(g, x + 13, 90, 24, 12, '#2f4a45');
  for (let r = 0; r < 4; r++) { box(g, x + 15, 92 + r * 2.5 | 0, 9 + r * 3 % 5, 1, '#f3ead2'); box(g, x + 31, 92 + r * 2.5 | 0, 3, 1, '#ffc65c'); }
  // calendar and wall clock
  box(g, x + 45, 90, 9, 11, '#fff'); box(g, x + 45, 90, 9, 3, '#c8323c'); box(g, x + 48, 95, 3, 4, '#c8323c');
  box(g, x + 62, 90, 8, 8, OUT); box(g, x + 63, 91, 6, 6, '#fff'); box(g, x + 66, 92, 1, 3, OUT); box(g, x + 66, 94, 2, 1, OUT);
  // counter with kopi pots and a glass biscuit jar
  box(g, x + 74, 106, 32, 17, OUT); box(g, x + 75, 107, 30, 3, '#f0e6d2'); box(g, x + 75, 110, 30, 13, '#9b3f3a');
  for (let i = 0; i < 30; i += 6) box(g, x + 75 + i, 110, 1, 13, '#7a2d30');
  for (const px of [78, 87]) { box(g, x + px, 97, 6, 10, '#c4ccd4'); box(g, x + px + 6, 98, 2, 1, '#c4ccd4'); box(g, x + px, 97, 1, 10, '#f2f6f8'); box(g, x + px + 1, 95, 4, 2, '#7b8794'); }
  box(g, x + 97, 100, 6, 7, '#d8ecec'); box(g, x + 98, 103, 4, 4, '#c98f4c'); box(g, x + 97, 99, 6, 1, '#c8323c');
  // marble tables and wooden stools
  for (const tx of [14, 44]) {
    box(g, x + tx, 111, 20, 1, '#fff'); box(g, x + tx, 112, 20, 2, '#cfc6c8'); box(g, x + tx + 9, 114, 2, 8, OUT); box(g, x + tx + 6, 122, 8, 1, OUT);
    box(g, x + tx + 5, 107, 4, 4, '#fff'); box(g, x + tx + 6, 107, 2, 1, '#4a2418');
    for (const s of [-5, 20]) { box(g, x + tx + s, 115, 6, 2, '#6b3a2a'); box(g, x + tx + s + 1, 117, 1, 6, '#6b3a2a'); box(g, x + tx + s + 4, 117, 1, 6, '#6b3a2a'); }
  }
  // tube light
  box(g, x + 30, 87, 40, 1, '#ffffff');
}

function runcitInside(g, x, w) {
  box(g, x + 6, 80, w - 12, 43, '#f0c987');
  const goods = ['#d8433f', '#f2b632', '#3e8fb0', '#5ba05a', '#e8772e', '#f6efe0', '#a34d8f'];
  // shelves of tins and packets
  for (let s = 0; s < 3; s++) {
    const sy = 96 + s * 10;
    for (let i = 0; i < 15; i++) {
      const h = 5 + (i * 7 + s * 3) % 3, col = goods[(i * 3 + s * 2) % 7];
      box(g, x + 9 + i * 5, sy - h, 4, h, col); box(g, x + 9 + i * 5, sy - h + 2, 4, 1, '#ffffffaa');
    }
    box(g, x + 7, sy, 77, 2, '#7a4630');
  }
  // packets hanging from the ceiling
  for (let i = 0; i < 9; i++) { const px = x + 10 + i * 11; box(g, px + 2, 80, 1, 8, '#7a4630'); for (let k = 0; k < 2; k++) box(g, px, 86 + k * 3, 5, 2, goods[(i + k) % 7]); }
  // fridge
  box(g, x + 87, 90, 18, 33, OUT); box(g, x + 88, 91, 16, 5, '#d8433f'); box(g, x + 88, 96, 16, 26, '#bfe6ee');
  for (let r = 0; r < 3; r++) { for (let i = 0; i < 4; i++) box(g, x + 89 + i * 4, 98 + r * 8, 2, 6, goods[(i + r) % 5]); box(g, x + 88, 104 + r * 8, 16, 1, '#6fa3b5'); }
  // sacks of rice and a stack of eggs out front
  for (const [sx, c1, c2] of [[9, '#efe3c8', '#c8323c'], [27, '#efe3c8', '#3e8fb0']]) {
    box(g, x + sx - 1, 111, 17, 13, OUT); box(g, x + sx, 112, 15, 12, c1); box(g, x + sx + 1, 110, 13, 2, c1); box(g, x + sx + 4, 115, 7, 5, c2);
  }
  for (let r = 0; r < 4; r++) { box(g, x + 48, 113 + r * 3, 22, 1, '#8a8175'); for (let i = 0; i < 7; i++) box(g, x + 49 + i * 3, 111 + r * 3, 2, 2, '#f0c49a'); }
}

function streetArt() {
  const g = sheet(WORLD_W, SHOP_H);
  const A = 26;
  shophouse(g, A, 90, { wall: '#b8637a', trim: '#e6b3b3', shade: '#8a4562', shut: '#4f8a84', shutD: '#33625f', lit: 2 });
  shutters(g, A, 90, '#7d8a99', '#566273');
  shophouse(g, 118, 112, { wall: '#d8a24e', trim: '#f3dca6', shade: '#a87338', shut: '#3f7a5c', shutD: '#28543f', sign: '#b8323a', text: 'KEDAI KOPI', ink: '#ffe39a', lit: 0 });
  kopitiamInside(g, 118, 112); awning(g, 122, 104, '#f3ead2', '#c8323c');
  // the lorong: a dark back lane between the shops
  box(g, 230, 30, 34, 94, '#120d22');
  box(g, 233, 60, 28, 64, '#1d1634'); box(g, 238, 78, 18, 46, '#2a2146');
  for (let y = 66; y < 120; y += 6) for (let i = 0; i < 28; i += 8) box(g, 233 + i + (y % 12 ? 4 : 0), y, 6, 1, '#2a2146');
  box(g, 243, 90, 8, 5, '#ffd57a'); glow(g, 247, 96, 13, 22, '#e59a4a', .7);
  box(g, 253, 112, 10, 12, OUT); box(g, 254, 113, 8, 11, '#3f7a5c'); box(g, 253, 111, 10, 2, '#5ba05a');
  shophouse(g, 264, 80, { wall: '#5a9a96', trim: '#c5e3d3', shade: '#3b6c74', shut: '#8a4a3a', shutD: '#63312c' });
  shutters(g, 264, 80, '#a4664c', '#744032');
  shophouse(g, 346, 112, { wall: '#7f86c0', trim: '#d5d6f0', shade: '#575b96', shut: '#d8a24e', shutD: '#a87338', sign: '#f2c14a', text: 'KEDAI RUNCIT', ink: '#233a7a', lit: 1 });
  runcitInside(g, 346, 112); awning(g, 350, 104, '#f3ead2', '#2f7f8f');
  shophouse(g, 460, 96, { wall: '#c98a6a', trim: '#f0cfb0', shade: '#94584c', shut: '#3e6f94', shutD: '#294d6b', lit: 0 });
  shutters(g, 460, 96, '#6f9a8a', '#4a7065');
  return g.canvas;
}

function groundArt(h) {
  const g = sheet(WORLD_W, h);
  // five-foot way tiles, kerb, road
  box(g, 0, 0, WORLD_W, 16, '#7d5a63');
  for (let x = 0; x < WORLD_W; x += 8) { box(g, x, (x / 8 % 2) * 8, 8, 8, '#8f6a6c'); }
  box(g, 0, 0, WORLD_W, 2, '#54384c');
  box(g, 0, 16, WORLD_W, 2, '#c0a59a'); box(g, 0, 18, WORLD_W, 3, '#5b4a5e'); box(g, 0, 21, WORLD_W, 1, OUT);
  box(g, 0, 22, WORLD_W, h - 22, '#38304f');
  for (let i = 0; i < 1500; i++) { const x = i * 97 % WORLD_W, y = 23 + i * 61 % (h - 24); box(g, x, y, 1 + i % 2, 1, i % 3 ? '#423a5c' : '#2f2843'); }
  for (let x = 6; x < WORLD_W; x += 34) box(g, x, 66, 18, 2, '#c9b98f');
  // the shops reflect on the wet road
  g.save(); g.globalAlpha = .16; g.translate(0, 22); g.scale(1, -1);
  g.drawImage(streetCache, 0, SHOP_H - 62, WORLD_W, 62, 0, -44, WORLD_W, 44); g.restore();
  // light spilling out of the two open shops
  g.globalAlpha = .55;
  glow(g, 174, 4, 70, 30, '#ffc878', .75); glow(g, 402, 4, 70, 30, '#ffd998', .75);
  glow(g, 248, 6, 24, 14, '#e59a4a', .6); glow(g, 52, 24, 34, 13, '#ffd998', .7); glow(g, 520, 24, 34, 13, '#ffd998', .7);
  g.globalAlpha = 1;
  // far kerb, seen on tall screens
  box(g, 0, 112, WORLD_W, 2, '#c0a59a'); box(g, 0, 114, WORLD_W, 3, '#5b4a5e'); box(g, 0, 117, WORLD_W, h - 117, '#2b3a40');
  for (let i = 0; i < 700; i++) box(g, i * 71 % WORLD_W, 118 + i * 37 % (h - 120), 1, 2, '#37504c');
  return g.canvas;
}

/* ---------- Sky ---------- */

function skyArt(w, h) {
  const g = sheet(w, h), bands = ['#15102b', '#1f1840', '#2f2154', '#4a2c63', '#6e3b68'];
  box(g, 0, 0, w, h, bands[0]);
  for (let i = 1; i < 5; i++) {
    const y = Math.round(h - (5 - i) * 34);
    box(g, 0, y, w, h - y, bands[i]);
    for (let d = 0; d < 8; d++) for (let x = 0; x < w; x++) if (8 - d > BAYER[(d & 3) * 4 + (x & 3)] / 2 + 1) box(g, x, y - 1 - d + 0, 1, 1, d < 7 - BAYER[(d & 3) * 4 + (x & 3)] / 2 ? bands[i] : bands[i - 1]);
  }
  for (let i = 0; i < 70; i++) box(g, i * 131 % w, i * 53 % Math.max(1, h - 90), 1, 1, i % 4 ? '#8d7fb8' : '#fff1d6');
  return g.canvas;
}

function skylineArt() {
  const w = 480, g = sheet(w, 110), far = '#33244f', near = '#281c42', win = '#d99a5e';
  // twin towers and a telecom tower
  for (const x of [250, 276]) {
    for (let i = 0; i < 6; i++) box(g, x + i, 40 - i * 5, 14 - i * 2, 70 + i * 5, far);
    box(g, x + 6, 2, 2, 14, far);
    for (let y = 30; y < 100; y += 4) box(g, x + 3, y, 8, 1, '#8f6a86');
  }
  box(g, 262, 66, 16, 2, '#8f6a86');
  box(g, 122, 34, 4, 80, far); box(g, 116, 26, 16, 9, far); box(g, 118, 22, 12, 4, far); box(g, 123, 6, 2, 16, far); box(g, 117, 30, 14, 1, win);
  // flats
  for (let i = 0; i < 17; i++) {
    const x = i * 30 - 6, bw = 20 + i * 7 % 12, bh = 30 + i * 23 % 34;
    box(g, x, 110 - bh, bw, bh, near);
    for (let y = 113 - bh; y < 110; y += 5) for (let k = 2; k < bw - 2; k += 4) if ((i * 5 + y * 3 + k * 7) % 11 < 3) box(g, x + k, y, 2, 2, win);
  }
  return g.canvas;
}

/* ---------- People, cat and props ---------- */

// dir: 'd' front, 'u' back, 'r' side (flip it for left). step: 0 to 3 walk cycle.
function person(dir, step, p) {
  const g = sheet(20, 30), bob = step % 2, o = 2 + bob, X = 2;
  const b = (x, y, w, h, c) => box(g, X + x, o + y, w, h, c);
  const side = dir === 'r', back = dir === 'u';
  // legs stay on the ground while the body bobs
  const leg = (x, lift, dx = 0) => {
    box(g, X + x + dx, 21, 3, 5 - lift, p.long ? p.top : p.legs);
    box(g, X + x + dx, 26 - lift, 3 + (side ? 1 : 0), 2, p.shoe);
  };
  const L = step === 1 ? 1 : 0, R = step === 3 ? 1 : 0;
  if (side) { leg(6, 0, step === 1 ? -2 : step === 3 ? 2 : 0); leg(7, 0, step === 1 ? 2 : step === 3 ? -2 : 0); }
  else { leg(4, L); leg(9, R); }
  // body
  if (p.long) { b(3, 12, 10, 12, p.top); b(3, 20, 10, 1, p.trim); }
  else b(4, 12, 8, 9, p.top);
  if (p.vest) { b(4, 12, 2, 1, p.skin); b(10, 12, 2, 1, p.skin); b(7, 12, 2, 1, back ? p.top : p.skin); }
  if (side) { const s = step === 1 ? 1 : step === 3 ? -1 : 0; b(6 + s, 13, 3, 4, p.vest ? p.skin : p.trim); b(6 + s, 17, 3, 2, p.skin); }
  else for (const [ax, s] of [[2, R], [12, L]]) { b(ax, 13, 2, 4, p.vest ? p.skin : p.top); b(ax, 17 - s, 2, 2, p.skin); }
  if (p.towel) { b(9, 11, 3, 7, '#fff'); b(9, 16, 3, 1, '#d8433f'); }
  if (p.bag && !side) b(back ? 4 : 5, 12, 1, 6, p.bag);
  if (p.bag && (back || side)) b(back ? 5 : 2, 13, back ? 6 : 3, 6, p.bag);
  // head
  if (p.scarf) {
    b(3, 1, 10, 11, p.scarf); b(4, 0, 8, 1, p.scarf); b(2, 9, 12, 5, p.scarf); b(4, 14, 8, 1, p.scarf);
    if (dir === 'd') b(5, 4, 6, 6, p.skin);
    if (side) b(8, 4, 5, 6, p.skin);
  } else {
    b(3, 2, 10, 9, p.skin);
    if (back) b(3, 1, 10, p.bald ? 0 : 9, p.hair);
    else if (!p.bald) { b(3, 1, 10, 3, p.hair); b(3, 4, 1, 3, p.hair); b(12, 4, 1, side ? 0 : 3, p.hair); b(5, 4, 3, 1, p.hair); if (side) b(3, 3, 5, 6, p.hair); }
    if (!p.bald) b(5, 0, 7, 1, p.hair);
    if (p.bald) { b(3, 5, side ? 3 : 1, 4, p.hair); if (!side) b(12, 5, 1, 4, p.hair); if (back) b(3, 6, 10, 4, p.hair); b(6, 2, 2, 1, '#ffffff66'); }
  }
  // face
  if (dir === 'd') { b(5, 6, 1, 2, OUT); b(10, 6, 1, 2, OUT); b(7, 9, 2, 1, '#a0483f'); if (p.bald) { b(6, 8, 4, 1, p.hair); } }
  if (side) { b(10, 6, 1, 2, OUT); }
  return outline(g);
}

const LOOKS = {
  you:   { skin: '#d99a6c', hair: '#33202b', top: '#f2c14a', trim: '#d99a2e', legs: '#3e5a8a', shoe: '#f3ead2', bag: '#c8323c' },
  uncle: { skin: '#e8b78a', hair: '#b9b4bd', top: '#f6f1e6', trim: '#d8d0c4', legs: '#4a6a8a', shoe: '#3e8fb0', bald: 1, vest: 1, towel: 1 },
  makcik:{ skin: '#c98a5e', scarf: '#d86a8a', top: '#3f8f8a', trim: '#f2c14a', legs: '#3f8f8a', shoe: '#7a4630', long: 1 },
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
  const g = sheet(26, 92);
  box(g, 5, 8, 2, 82, '#6a6480'); box(g, 4, 82, 4, 8, '#565070'); box(g, 5, 6, 14, 2, '#6a6480'); box(g, 15, 8, 8, 3, '#8a84a0'); box(g, 16, 11, 6, 2, '#fff1b8');
  return outline(g);
}

function plant(k) {
  const g = sheet(18, 24), pot = ['#a5483c', '#3e6f94'][k];
  box(g, 4, 15, 10, 7, pot); box(g, 3, 14, 12, 2, pot);
  for (const [x, y, w, h] of k ? [[8, 3, 2, 12], [4, 5, 3, 8], [11, 5, 3, 8], [6, 2, 2, 4], [2, 9, 3, 3], [13, 9, 3, 3]] : [[3, 7, 12, 7], [5, 4, 8, 4], [2, 9, 2, 3]]) box(g, x, y, w, h, '#4f9458');
  for (const [x, y] of [[5, 7], [9, 5], [11, 9], [7, 11]]) box(g, x, y, 2, 1, k ? '#7cc074' : '#f08a9a');
  return outline(g);
}

function roadSign() {
  const g = sheet(58, 34);
  box(g, 8, 14, 2, 18, '#8a84a0'); box(g, 48, 14, 2, 18, '#8a84a0');
  box(g, 1, 2, 56, 13, '#24588a'); box(g, 2, 3, 54, 11, '#2f6fa8'); sign(g, 'LORONG 8', 29, 5, '#ffffff');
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

let streetCache;
function makeArt() {
  streetCache = streetArt();
  const people = {};
  for (const who in LOOKS) { people[who] = {}; for (const d of 'dur') people[who][d] = [0, 1, 2, 3].map(s => person(d, s, LOOKS[who])); }
  return {
    street: streetCache, ground: groundArt(300), skyline: skylineArt(), people,
    cat: [cat(false), cat(true)], bike: motorbike(), lamp: lamp(), plants: [plant(0), plant(1)], roadSign: roadSign(), tin: tin(),
  };
}

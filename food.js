// Everything you can eat and drink. Each ingredient is drawn, shaded and outlined on its own, then stacked on the plate.

const toneOf = (c, v) => v > .62 ? lt(c, .5) : v > .25 ? lt(c, .24) : v > -.2 ? c : v > -.55 ? dk(c, .15) : dk(c, .3);
// Draws one ingredient on its own sheet, outlines it, and puts it on the plate
function part(g, draw, edge = .8) { const s = sheet(g.canvas.width, g.canvas.height); draw(s, (...a) => box(s, ...a)); g.drawImage(finish(s, .12, .16, edge), 0, 0); }
// A rounded lump, lit from the top left
function lump(g, cx, cy, rx, ry, c, rough = 0, seed = 1) { for (let y = -ry; y <= ry; y++) { const w = rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .3)) ** 2)); for (let x = -Math.round(w); x < w; x++) box(g, Math.round(cx + x), Math.round(cy + y), 1, 1, toneOf(c, -(x / rx) * .55 - y / ry * .75 + (hash(cx + x, cy + y + seed) - .5) * rough)); } }
const specks = (g, n, cx, cy, rx, ry, cols, seed, w = 1, h = 1) => { for (let i = 0; i < n; i++) { const a = hash(i, seed) * 6.283, r = Math.sqrt(hash(i, seed + 1)); box(g, Math.round(cx + Math.cos(a) * r * rx), Math.round(cy + Math.sin(a) * r * ry), w, h, cols[i % cols.length]); } };

/* ---------- Plates and bowls ---------- */

function plate(g, c, rx = 38, rim) { oval(g, 42, 43, rx, 14, dk(c, .3)); oval(g, 42, 40, rx, 14, c); oval(g, 42, 39, rx - 1, 13, lt(c, .4)); if (rim) oval(g, 42, 39, rx - 2, 12, rim); oval(g, 42, 39, rx - 4, 11, lt(c, .55)); oval(g, 42, 40, rx - 7, 10, c); oval(g, 42, 40, rx - 9, 8, lt(c, .3)); }
// A deep bowl. Food goes in between the back (inside) and the front (outside) of it.
function bowlBack(g, c, inside, rx = 38) { oval(g, 42, 28, rx, 12, lt(c, .35)); oval(g, 42, 28, rx - 2, 10, dk(c, .3)); oval(g, 42, 29, rx - 4, 9, inside); }
function bowlFront(g, c, rx = 38, o = {}) {
  const s = sheet(84, 60); for (let y = 0; y < 27; y++) { const w = y < 23 ? rx * Math.sqrt(1 - (y / 26) ** 2.2) : rx * .42; for (let x = -Math.round(w); x < w; x++) { const v = -x / rx * .9 - .1 + (x < -rx * .5 && x > -rx * .72 ? .35 : 0); box(s, 42 + x, 29 + y, 1, 1, o.rings && y % 4 === 3 ? dk(c, .14) : toneOf(c, v - (y > 22 ? .3 : 0))); } }
  s.globalCompositeOperation = 'destination-out'; oval(s, 42, 28, rx - 2, 10, '#000'); s.globalCompositeOperation = 'source-over';
  for (let i = -rx; i < rx; i++) { const y = 28 + 11.4 * Math.sqrt(Math.max(0, 1 - (i / rx) ** 2)); box(s, 42 + i, Math.round(y), 1, 2, lt(c, i < 0 ? .6 : .38)); }
  if (o.mark) for (const x of [24, 42, 60]) { oval(s, x, 45 - Math.abs(x - 42) / 9, 3, 3, o.mark); box(s, x - 1, 44 - Math.abs(x - 42) / 9 | 0, 2, 2, lt(c, .6)); }
  g.drawImage(s.canvas, 0, 0);
}
const leaf = (g, pts, c) => part(g, s => { for (let i = 0; i < 76; i++) { const t = i / 75, h = Math.pow(Math.sin(t * Math.PI), .55) * 14, y = 42 - Math.sin(t * 3) * 3 + t * 2; for (let d = -h; d < h; d++) box(s, 4 + i, Math.round(y + d), 1, 1, Math.abs(d) < 1 ? lt(c, .5) : (i + Math.abs(d) * .8 | 0) % 7 === 0 ? dk(c, .22) : d < 0 ? lt(c, .14) : c); } });
const prawn = (g, x, y, flip) => part(g, s => { for (let i = 0; i < 26; i++) { const a = -2.6 + i / 25 * 4.3, r = 6.4, px = x + Math.cos(a) * r * (flip ? -1 : 1), py = y + Math.sin(a) * r * .8, h = 3.4 - i * .07; for (let q = -h; q <= h; q += .5) { box(s, Math.round(px + Math.cos(a) * q * .7 * (flip ? -1 : 1)), Math.round(py + Math.sin(a) * q * .7), 1, 1, i % 5 === 0 ? '#c8421e' : q > 0 ? '#f07a34' : '#ffb27a'); } } const tx = x + Math.cos(1.75) * 6.4 * (flip ? -1 : 1); for (const d of [-2, 0, 2]) box(s, Math.round(tx + d - 1), Math.round(y + 7), 2, 2, '#e0502a'); });
const friedEgg = (g, x, y) => part(g, s => { for (const [a, c, r] of [[-5, 0, 6], [4, -1, 7], [0, 2, 8]]) oval(s, x + a, y + c, r, Math.round(r * .62), '#fffdf6'); specks(s, 14, x, y + 2, 10, 4, ['#efe4d0', '#f0c890'], 31); lump(s, x, y - 1, 5, 4, '#ffb21e'); box(s, x - 3, y - 4, 3, 1, '#fff2a8'); });
const halfEgg = (g, x, y) => part(g, s => { lump(s, x, y, 7, 5, '#fffaf0'); oval(s, x, y, 4, 3, '#f59a1c'); oval(s, x - 1, y - 1, 3, 2, '#ffc23c'); });

/* ---------- Dishes ---------- */

// Each one draws the food for a full plate. under and over are the dish itself.
const DISHES = {
  kopi: { drink: 1, draw(g, n) {
    const c = '#f8f4f0'; oval(g, 42, 48, 34, 9, dk(c, .32)); oval(g, 42, 46, 34, 9, c); oval(g, 42, 45, 32, 7, dk(c, .1)); oval(g, 42, 45, 27, 6, lt(c, .4)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; box(g, Math.round(41 + Math.cos(a) * 30), Math.round(45 + Math.sin(a) * 7), 2, 1, '#3f8a7a'); }
    part(g, (s, b) => { for (let i = 0; i < 18; i++) { const x = 61 + Math.round(Math.sin((i + 1) / 18 * 3.14) * 9); b(x, 19 + i, 4, 1, i < 4 ? '#ffffff' : '#ddd2d6'); } s.clearRect(60, 23, 5, 9); });
    part(g, (s, b) => {
      for (let y = 0; y < 30; y++) { const w = y < 8 ? 21 : 21 - Math.pow((y - 7) / 22, 2.4) * 11; for (let x = -Math.round(w); x < w; x++) b(42 + x, 16 + y, 1, 1, toneOf(c, -x / 21 * .85 - .05 + (x > -17 && x < -12 ? .4 : 0))); }
      // green flowers, like every old kopitiam cup
      for (const x of [29, 42, 55]) { for (const [a, q] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) b(x + a - 1, 30 + q, 2, 2, '#3f8a7a'); b(x - 1, 30, 2, 2, '#e8a03a'); b(x - 5, 34, 3, 1, '#6fae8a'); b(x + 3, 33, 3, 1, '#6fae8a'); } b(24, 24, 36, 1, '#3f8a7a');
      oval(s, 42, 16, 21, 7, '#ffffff'); oval(s, 42, 16, 19, 6, n > 2 ? '#e9dfda' : '#cfc0b8');
      if (n < 3) { const q = n * 2, r = 18 - n * 2; oval(s, 42, 17 + q, r, 5 - (n >> 1), '#3a1c12'); oval(s, 42, 16 + q, r, 4, '#7a4424'); oval(s, 41, 16 + q, r - 3, 3, '#a5683a'); for (const [x, y, w] of [[30, 15, 7], [46, 14, 8], [38, 18, 9], [50, 17, 4]]) b(x, y + q, w, 1, '#e0b07a'); specks(s, 9, 42, 16 + q, r - 4, 2, ['#f6dcae'], 5); } else { oval(s, 42, 18, 9, 2, '#9a6a50'); b(38, 17, 6, 1, '#6b3a24'); }
    });
    part(g, (s, b) => { b(60, 45, 16, 2, '#d5dbe4'); b(60, 45, 16, 1, '#ffffff'); oval(s, 60, 45, 4, 2, '#c4ccd8'); });
  } },
  teh: { drink: 1, draw(g, n) {
    oval(g, 42, 52, 20, 4, '#2a1c4822');
    part(g, (s, b) => { for (let i = 0; i < 24; i++) { const x = 58 + Math.round(Math.sin((i + 1) / 24 * 3.14) * 10); b(x, 17 + i, 4, 1, i < 6 ? '#ffffff' : '#a9ccd8'); } s.clearRect(57, 22, 6, 14); });
    part(g, (s, b) => {
      const top = 13 + n * 10; for (let y = 6; y < 52; y++) for (let x = -17; x < 17; x++) { const e = Math.abs(x) > 14, full = n < 3 && y >= top && y < 48, foam = y < top + 8; b(42 + x, y, 1, 1, e || y > 48 ? toneOf('#c4e0ea', -x / 17) : full ? foam ? toneOf('#f3dcb6', -x / 17 + (hash(x >> 1, y >> 1) - .5) * .9) : toneOf(mix('#d08a4c', '#a8602c', (y - top) / 36), -x / 17 * .7) : n > 2 && y > 45 ? '#d8a878' : toneOf('#e4f4f8', -x / 17)); }
      if (n < 3) { for (let i = 0; i < 9; i++) lump(s, 29 + i * 3.2, top - (i % 2), 3, 2, '#fff0d4'); } b(29, 9, 2, 36, '#ffffffcc'); b(33, 9, 1, 26, '#ffffff88'); oval(s, 42, 6, 17, 3, '#f0fafc'); if (n) oval(s, 42, 6, 14, 2, '#c9e4ec');
      for (const x of [34, 42, 50]) b(x, 42, 1, 6, '#ffffff66');
    });
  } },
  roti: { under: g => plate(g, '#a9cfd4', 39, '#5f9aa4'), draw(f) {
    // two kaya sandwiches: toasted top, a thick slab of butter, green kaya
    for (const [x, y] of [[30, 25], [50, 33]]) part(f, s => {
      const inside = (i, j, k) => Math.abs(i) < 17 - k && Math.abs(j) < 8 - k * .6 && !(Math.abs(i) > 14 - k && Math.abs(j) > 5 - k * .5), at = (i, j) => [x + i + j * .5, y + j];
      for (const [lift, a, b2] of [[9, '#8a4f24', '#c4803c'], [6, '#e0a452', '#f0c070'], [4, '#6f9a3a', '#93bc50'], [2, '#f4d860', '#fff0a0'], [0, '#8a4f24', '#c4803c']]) for (let j = -8; j < 8; j++) for (let i = -17; i < 17; i++) if (inside(i, j, 0)) { const [a0, b0] = at(i, j); for (let q = 0; q < 2; q++) box(s, Math.round(a0), b0 + lift - q, 1, 1, i + j > 6 ? a : b2); }
      for (let j = -8; j < 8; j++) for (let i = -17; i < 17; i++) if (inside(i, j, 0)) { const [a0, b0] = at(i, j), edge = !inside(i, j, 1.4), n = hash((i + 40) >> 1, (j + 20) >> 1); box(s, Math.round(a0), b0 - 2, 1, 1, edge ? '#a8642c' : (i + j * 2 + 60) % 9 < 2 ? '#b87434' : n > .72 ? '#f8d48c' : n < .2 ? '#d8984a' : '#ecb864'); }
    });
  } },
  telur: { under: g => plate(g, '#e8a08a', 36, '#c86a5a'), draw(f) {
    part(f, s => { for (const [x, y, r] of [[30, 38, 15], [52, 38, 16], [42, 41, 18], [42, 35, 16]]) oval(s, x, y, r, 7, '#fffaf4'); specks(s, 24, 42, 38, 24, 7, ['#efe6e0', '#f6efe8'], 12, 3); });
    for (const [x, y] of [[31, 35], [53, 36]]) part(f, s => { lump(s, x, y, 9, 6, '#ffa51e'); box(s, x - 5, y - 4, 5, 1, '#fff4b8'); box(s, x - 6, y - 3, 2, 1, '#fff4b8'); });
    part(f, s => { for (let i = 0; i < 26; i++) box(s, 30 + i, 43 + Math.round(Math.sin(i / 4)), 2, 2, i % 4 ? '#5a2f1c' : '#8a5230'); }, .4); specks(f, 26, 42, 37, 24, 8, ['#4a3228', '#7a5a48'], 7);
  } },
  nasi: { under: g => leaf(g, 0, '#4f9a44'), draw(f) {
    for (const [x, y] of [[62, 27], [68, 31], [60, 32]]) part(f, s => { lump(s, x, y, 6, 4, '#8fcf6a'); oval(s, x, y, 4, 2, '#e4f8c0'); box(s, x - 1, y, 1, 1, '#a9d880'); });
    part(f, s => { lump(s, 36, 28, 19, 15, '#fbf6ea'); box(s, 17, 40, 38, 4, '#e8e0d0'); for (let i = 0; i < 90; i++) { const a = hash(i, 1) * 6.28, r = Math.sqrt(hash(i, 2)); box(s, Math.round(36 + Math.cos(a) * r * 17), Math.round(28 + Math.sin(a) * r * 13), 2, 1, i % 3 ? '#e6dccb' : '#ffffff'); } });
    part(f, s => { lump(s, 58, 41, 12, 6, '#b8301c', .7); specks(s, 16, 58, 40, 9, 4, ['#e8603a', '#ff9468', '#7a1c14'], 14, 2); });
    halfEgg(f, 43, 46);
    part(f, (s, b) => { for (let i = 0; i < 5; i++) { const x = 13 + i * 4, y = 43 + i % 3; b(x, y, 6, 1, '#d8dce4'); b(x, y + 1, 5, 1, '#8a93a0'); b(x + 5, y, 1, 1, '#3a3040'); } }, .55);
    part(f, s => { for (const [x, y] of [[13, 38], [18, 40], [22, 38], [27, 47], [33, 48]]) lump(s, x, y, 2, 2, '#c4743a'); }, .6);
  } },
  mee: { bowl: ['#2f8a70', '#a8521c'], draw(f) {
    part(f, s => { oval(s, 42, 27, 31, 9, '#d88428'); for (let i = 0; i < 74; i++) { const x = 12 + hash(i, 3) * 48, y = 19 + hash(i, 4) * 15, l = 8 + hash(i, 5) * 9, c = ['#f6b43e', '#ffd676', '#e0942c'][i % 3]; for (let k = 0; k < l; k++) { const X = x + k, Y = y + Math.sin(k / 2.6 + i) * 1.8; if (((X - 42) / 32) ** 2 + ((Y - 27) / 10) ** 2 < 1) box(s, X | 0, Y | 0, 1, 1, c); } } });
    for (const [x, y, r] of [[16, 26, 0], [22, 21, 1], [66, 30, 2]]) part(f, s => { for (let i = 0; i < 9; i++) box(s, x + i - 4, y + Math.round(Math.sin(i + r) * 1.5), 3, 3, i % 3 ? '#4f9a3e' : '#8fc85a'); });
    prawn(f, 60, 22); prawn(f, 34, 31, 1); friedEgg(f, 45, 22);
    part(f, s => { for (const [x, y] of [[26, 30], [54, 32], [30, 19]]) { oval(s, x, y, 2, 1, '#d8301e'); box(s, x, y, 1, 1, '#ffe08a'); } }, .6);
  }, over: g => part(g, s => { for (const o of [0, 5]) for (let i = 0; i < 25; i++) box(s, 53 + i + o * .4 | 0, 21 - (i * .72 | 0) + o, 3, 2, i % 7 ? '#d8a05c' : '#b87a3c'); }) },
  karipap: { under: g => plate(g, '#a9cfd4', 39, '#5f9aa4'), draw(f) {
    for (const [x, y] of [[12, 40], [40, 45]]) part(f, s => {
      for (let i = 0; i < 34; i++) { const h = Math.pow(Math.sin((i + .5) / 34 * Math.PI), .7) * 18; for (let j = 0; j < h; j++) { const v = -(i - 17) / 17 * .55 + (j / 18 - .45) * 1.2 + (hash(i >> 1, (j >> 1) + x) - .5) * .5; box(s, x + i, y - Math.round(j), 1, 1, toneOf('#dc9a44', v)); } }
      for (let i = 0; i < 12; i++) { const a = Math.PI - i / 11 * Math.PI, X = x + 17 + Math.cos(a) * 17, Y = y - Math.pow(Math.max(0, Math.sin(a)), .75) * 17; oval(s, Math.round(X), Math.round(Y), 2, 2, i % 2 ? '#f6cc80' : '#c4803a'); box(s, Math.round(X) - 1, Math.round(Y) - 1, 1, 1, '#ffe8b0'); }
      for (const [a, q] of [[10, 6], [18, 9], [23, 5], [14, 11]]) { oval(s, x + a, y - q, 2, 1, '#f8d890'); box(s, x + a, y - q + 1, 2, 1, '#b87434'); }
    });
  } },
  cendol: { cold: 1, bowl: ['#a9d4e0', '#d8bc94'], draw(f) {
    part(f, s => { lump(s, 42, 19, 21, 14, '#e4f2f8', .5); for (let i = 0; i < 70; i++) { const a = hash(i, 51) * 6.28, r = Math.sqrt(hash(i, 52)); box(s, Math.round(42 + Math.cos(a) * r * 19), Math.round(19 + Math.sin(a) * r * 12), 2, 1, i % 2 ? '#ffffff' : '#c4dfea'); } });
    part(f, (s, b) => { for (let i = 0; i < 26; i++) { const x = 15 + hash(i, 5) * 50, y = 25 + hash(i, 6) * 10, l = 5 + hash(i, 8) * 4; for (let k = 0; k < l; k++) b(x + k | 0, y + Math.sin(k / 2 + i) * 1.3 | 0, 1, 2, k < 2 ? '#a5dc5a' : i % 2 ? '#6fb83a' : '#4f9a2e'); } }, .6);
    part(f, (s, b) => { for (const [x0, y0, n] of [[34, 8, 14], [42, 6, 20], [50, 9, 13]]) for (let i = 0; i < n; i++) b(x0 + Math.round(Math.sin(i / 3 + x0) * 2), y0 + i, 4 - (i > n - 4 ? 1 : 0), 1, i < 3 ? '#b8703a' : '#7a3c1c'); oval(s, 42, 8, 11, 3, '#8a4a24'); oval(s, 41, 7, 8, 2, '#a8602c'); b(36, 6, 7, 1, '#e0a868'); }, .5);
    part(f, s => { for (const [x, y] of [[22, 31], [28, 33], [60, 31], [54, 34], [40, 35], [64, 28]]) lump(s, x, y, 3, 2, '#9a2f34'); }, .7);
  } },
  laksa: { bowl: ['#e9e0dc', '#d8642a'], rings: 1, draw(f) {
    part(f, s => { oval(s, 42, 28, 32, 9, '#e87a32'); for (let i = 0; i < 30; i++) oval(s, 16 + hash(i, 61) * 52 | 0, 22 + hash(i, 62) * 12 | 0, 2, 1, i % 2 ? '#f8a04a' : '#c8501e'); for (let i = 0; i < 34; i++) { const x = 20 + hash(i, 63) * 36, y = 22 + hash(i, 64) * 12; for (let k = 0; k < 11; k++) { const X = x + k, Y = y + Math.sin(k / 2.4 + i) * 1.7; if (((X - 42) / 31) ** 2 + ((Y - 28) / 8) ** 2 < 1) box(s, X | 0, Y | 0, 1, 1, i % 2 ? '#fff4dc' : '#f0d8ac'); } } });
    for (const [x, y] of [[20, 24], [62, 32]]) part(f, s => { pill(s, x - 6, y - 5, 12, 10, 2, '#e8b45a'); box(s, x - 5, y - 4, 10, 2, '#f8d890'); specks(s, 8, x, y + 1, 4, 3, ['#b87830', '#fbe4a8'], x); });
    prawn(f, 34, 23); prawn(f, 60, 21, 1); halfEgg(f, 44, 33);
    part(f, (s, b) => { for (let i = 0; i < 12; i++) { b(48 + i, 25 - (i >> 1), 3, 2, '#5fae4a'); } for (const [x, y] of [[44, 17], [51, 15]]) { for (let i = 0; i < 8; i++) { const h = Math.sin((i + .5) / 8 * 3.14) * 3; b(x + i, y - h | 0, 1, h * 2 | 0, i % 2 ? '#3f8a3e' : '#6fbc5a'); } } });
    part(f, s => { for (const [x, y] of [[28, 33], [52, 28], [27, 18]]) oval(s, x, y, 2, 1, '#c8281e'); }, .5);
  } },
  pau: { under: g => {   // a bamboo steamer
    for (let y = 0; y < 10; y++) for (let x = -38; x < 38; x++) box(g, 42 + x, 37 + y + Math.round(11 * Math.sqrt(1 - (x / 38.5) ** 2)), 1, 1, y === 5 || y === 6 ? '#8a5a30' : toneOf('#d8a45e', -x / 38 * .8 + ((x + 60) % 11 === 0 ? -.4 : 0))); oval(g, 42, 38, 38, 13, '#c08a48'); oval(g, 42, 37, 38, 12, '#e8bc7a'); oval(g, 42, 38, 35, 10, '#8a5a30'); oval(g, 42, 39, 34, 9, '#d8b078'); for (let i = -30; i < 32; i += 6) box(g, 42 + i, 32, 1, 14, '#b08850'); oval(g, 42, 39, 28, 7, '#fbf6ea');
  }, draw(f) {
    for (const [x, y, dot] of [[42, 23, '#d8433f'], [26, 32, '#8a5230'], [57, 33, '#5fae4a']]) part(f, s => { lump(s, x, y, 15, 12, '#f8f0e2'); for (let k = 0; k < 7; k++) { const a = -2.8 + k * .42; for (let q = 3; q < 9; q++) box(s, Math.round(x + Math.cos(a) * q * 1.3), Math.round(y - 5 + Math.sin(a) * -q * .7 * (k % 2 ? .8 : 1)), 1, 1, q < 6 ? '#c9b89c' : '#e0d2b8'); } oval(s, x, y - 7, 3, 2, '#e8dcc6'); box(s, x - 1, y - 8, 3, 2, dot); box(s, x - 9, y - 5, 4, 2, '#ffffff'); });
  } },
  sate: { under: g => { plate(g, '#d8b48a', 39, '#a5704a'); leaf(g, 0, '#5aa04a'); }, draw(f) {
    part(f, s => { for (const [x, y] of [[62, 24], [70, 29], [64, 31]]) { box(s, x - 4, y - 3, 8, 7, '#f0ead8'); box(s, x - 4, y - 3, 8, 1, '#ffffff'); box(s, x - 4, y, 8, 1, '#c9d8a0'); box(s, x, y - 3, 1, 7, '#c9d8a0'); } });
    [0, 1, 2].forEach(k => { const y = 25 + k * 8; part(f, s => { for (let i = 0; i < 58; i++) box(s, 6 + i, y + 6 - (i * .16 | 0), 1, 2, '#d8b070'); }, .6); for (let q = 0; q < 4; q++) part(f, s => { const x = 24 + q * 10, Y = y + 2 - q * 1.6 | 0; pill(s, x - 5, Y - 3, 10, 8, 2, '#b8642c'); lump(s, x, Y, 5, 3, '#d88a40', .8, k * 9 + q); for (const d of [-2, 2]) box(s, x + d, Y - 2, 1, 5, '#6b3018'); box(s, x - 3, Y - 3, 4, 1, '#f8c880'); }); });
    part(f, s => { oval(s, 67, 45, 13, 7, '#f3f0ea'); oval(s, 67, 43, 13, 6, '#ffffff'); oval(s, 67, 43, 11, 5, '#b8662a'); specks(s, 26, 67, 43, 9, 4, ['#e0a060', '#8a4218', '#f0c080'], 77, 2); });
  } },
};
// n is how much has been eaten: 0 is untouched, 3 is finished
function dish(kind, n) {
  const g = sheet(84, 60), D = DISHES[kind];
  if (D.drink) { D.draw(g, n); return finish(g, .05, .12, .84); }
  const f = sheet(84, 60); if (D.bowl) { bowlBack(g, D.bowl[0], n > 2 ? lt(D.bowl[0], .3) : D.bowl[1]); if (n > 2) oval(g, 42, 32, 22, 4, D.bowl[1]); } else D.under(g); D.draw(f);
  // bites taken out of the food
  [[66, 26, 20, 19], [16, 32, 21, 19], [42, 32, 42, 32]].slice(0, n).forEach(([x, y, rx, ry]) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2) + (hash(j, x) - .5) * 3); f.clearRect(x - w, y + j, w * 2, 1); } });
  g.drawImage(f.canvas, 0, 0); if (n > 2) specks(g, 12, 42, D.bowl ? 30 : 39, 20, 5, ['#b8804a', '#e0b070'], 9, 2);
  if (D.bowl) bowlFront(g, D.bowl[0], 38, D); if (D.over && n < 3) D.over(g);
  return finish(g, .04, .12, .84);
}
const MENU = [
  { id: 'kopi', name: 'Kopi', note: 'thick and sweet', say: ['The first sip is always the best one.', 'Half gone already. Uncle is watching your face.', 'Finished. You feel like you could run to the jetty and back.'] },
  { id: 'teh', name: 'Teh tarik', note: 'extra foam', say: ['You have a foam moustache now.', 'So smooth. Pulled at least a metre high.', 'Last drop. You tip the glass, just in case.'] },
  { id: 'roti', name: 'Roti bakar kaya', note: 'charcoal toast', say: ['Crunch. The butter is still cold. Perfect.', 'Kaya on your thumb. Nobody saw.', 'Only crumbs left, and no regrets.'] },
  { id: 'telur', name: 'Telur separuh masak', note: 'pepper and soy sauce', say: ['You stir it like everybody\'s grandfather does.', 'Drinking straight from the plate is allowed here.', 'Gone. Breakfast at any hour.'] },
  { id: 'nasi', name: 'Nasi lemak', note: 'sambal on the side', say: ['Rice, sambal, egg, one bite. Wah.', 'The sambal is fighting back.', 'Nothing left but banana leaf. Pak Abu nods with respect.'] },
  { id: 'mee', name: 'Mee goreng', note: 'with a fried egg', say: ['You break the yolk first. Always.', 'A prawn! There were only two. Lucky.', 'You chase the last noodle around the bowl.'] },
  { id: 'laksa', name: 'Laksa', note: 'prawns, extra kuah', say: ['The soup has splashed your shirt. That is the rule.', 'The tofu puff was holding all the soup. Hot!', 'You lift the bowl with both hands and finish it.'] },
  { id: 'sate', name: 'Sate', note: 'peanut sauce', say: ['Smoky, sweet, straight off the stick.', 'You dip it twice. Nobody is counting.', 'Three empty sticks, and one very clean sauce bowl.'] },
  { id: 'pau', name: 'Pau', note: 'three in a basket', say: ['So soft. The red dot one is kacang merah.', 'This one is kaya. It gets everywhere.', 'Only the paper is left. You check under it anyway.'] },
  { id: 'karipap', name: 'Karipap', note: 'two pieces', say: ['Hot! Too hot! Worth it.', 'There is a bit of egg inside. The best kind.', 'You were going to save one. You did not.'] },
  { id: 'cendol', name: 'Cendol', note: 'gula melaka', say: ['Brain freeze. Beautiful.', 'The green ones slip off the spoon, as usual.', 'You drink the last bit from the bowl.'] },
];

/* ---------- Cold drinks ---------- */

// Tiny letters for labels, three dots wide
const TINY = { A: '757550', B: '656560', C: '344430', D: '655560', E: '746470', F: '746440', G: '345530', H: '557550', I: '722270', J: '111520', K: '556550', L: '444470', M: '577550', N: '655550', O: '255520', P: '656440', R: '656550', S: '342160', T: '722220', U: '555570', W: '557750', Y: '552220', '?': '712020' };
function tiny(g, t, cx, y, c) { let x = Math.round(cx - (t.length * 4 - 1) / 2); for (const ch of t) { const r = TINY[ch] || '000000'; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (+r[j] >> 2 - i & 1) box(g, x + i, y + j, 1, 1, c); x += 4; } }
// Something round standing up: width(y) is half its width on that row, colour(y, x) is what it is made of
function turned(g, cx, y0, y1, width, colour) { for (let y = y0; y <= y1; y++) { const w = width(y); for (let x = -w; x < w; x++) { const u = (x + .5) / w, v = u < -.72 ? -.1 : u < -.38 ? .7 : u < -.1 ? .3 : u < .4 ? 0 : u < .75 ? -.35 : -.7; box(g, cx + x, y, 1, 1, toneOf(colour(y, u), v)); } } }

function can(col, o) {
  const g = sheet(26, 44), b = (...a) => box(g, ...a);
  turned(g, 13, 7, 41, y => y < 10 ? 9 + (y - 7) : y > 38 ? 11 - (y - 38) : 11, (y, u) => y > 40 ? '#a9b4c4' : o.half && u > 0 ? o.half : y === 11 ? lt(col, .4) : col);
  oval(g, 13, 6, 9, 3, '#7a869a'); oval(g, 13, 5, 9, 3, '#d8e0ea'); oval(g, 13, 5, 7, 2, '#a4b0c0'); b(12, 4, 5, 2, '#eef3f8'); b(13, 5, 2, 1, '#6a7688'); b(5, 41, 16, 2, '#8a96a8');
  oval(g, 13, 24, 8, 7, '#ffffff'); oval(g, 13, 24, 7, 6, o.dot); if (o.art) o.art(g, b); tiny(g, o.text, 13, 34, o.ink || '#ffffff');
  for (const [x, y] of [[6, 14], [19, 32], [18, 15], [7, 32]]) b(x, y, 1, 1, '#ffffffcc');
  return finish(g, .06, .16, .84);
}
// Bottles: glass ones have a crown cap, plastic ones a screw cap and a waist to hold
function flask(col, o) {
  const g = sheet(26, 50), b = (...a) => box(g, ...a), pet = o.pet;
  const w = y => y < 12 ? 3 : y < 20 ? Math.round(3 + (y - 11) * (pet ? .8 : .62)) : pet ? (y > 34 && y < 39 ? 9 : 10) : 8 + (y > 23 ? 1 : 0), level = o.level || 12;
  turned(g, 13, 7, 47, w, (y, u) => y < level ? '#e4eef2' : Math.abs(u) > .86 ? lt(col, .3) : y > 45 ? dk(col, .2) : pet && y > 40 && (y & 1) ? dk(col, .1) : col);
  turned(g, 13, 2, 7, y => y < 4 ? 4 : 4, () => o.cap); if (!pet) for (let i = 9; i < 17; i += 2) b(i, 6, 1, 1, dk(o.cap, .35)); else for (let i = 9; i < 17; i += 2) b(i, 3, 1, 4, dk(o.cap, .2));
  const L = o.label || '#fffaf0', y0 = 23, y1 = 34; turned(g, 13, y0, y1, w, () => L); b(13 - w(y0), y0, w(y0) * 2, 1, lt(L, .6)); b(13 - w(y1), y1, w(y1) * 2, 1, dk(L, .2)); if (o.art) o.art(g, b); tiny(g, o.text, 13, 28, o.ink || dk(col, .4));
  b(8, 20, 1, 2, '#ffffff'); b(7, 38, 1, 6, '#ffffffaa'); if (o.fizz) specks(g, 8, 13, 41, 6, 4, [lt(col, .5)], 3); b(11, 9, 1, 3, '#ffffffcc');
  return finish(g, .06, .16, .84);
}
function carton(col, o) {
  const g = sheet(26, 50), b = (...a) => box(g, ...a); for (let i = 0; i < 6; i++) { b(4 + i, 13 - i, 17 - i, 1, lt(col, .35)); } b(8, 6, 13, 3, lt(col, .55)); b(8, 6, 13, 1, '#ffffff'); b(3, 13, 14, 34, col); b(17, 13, 6, 34, dk(col, .24)); b(3, 13, 14, 1, lt(col, .6)); b(3, 14, 2, 33, lt(col, .4)); b(16, 14, 1, 33, dk(col, .1));
  b(16, 1, 2, 9, '#ffffff'); b(16, 1, 6, 2, '#ffffff'); b(17, 3, 1, 6, '#d8433f'); for (let y = 20; y < 38; y++) b(3, y, 14, 1, '#fffaf0'); for (let y = 20; y < 38; y++) b(17, y, 6, 1, '#d8cdb8'); if (o.art) o.art(g, b); tiny(g, o.text, 10, 40, o.ink || '#ffffff');
  return finish(g, .06, .16, .84);
}
function yogurt() { const g = sheet(20, 32), b = (...a) => box(g, ...a); turned(g, 10, 6, 29, y => y < 9 ? 5 : y < 15 ? 6 + (y > 11 ? 1 : 0) : y < 18 ? 6 : 8, () => '#f6d8b8'); b(5, 3, 10, 4, '#d8433f'); b(5, 3, 10, 1, '#f49a8a'); b(3, 20, 14, 7, '#fffaf0'); tiny(g, 'SIP', 10, 21, '#d8433f'); return finish(g, .06, .16, .84); }

const DRINKS_COLD = [
  { name: 'Kola botol', art: () => flask('#4a1c16', { cap: '#d8302e', label: '#d8302e', text: 'KOLA', ink: '#ffffff', fizz: 1, level: 14 }), text: 'Cola in a glass bottle. Everybody agrees it tastes better this way.' },
  { name: 'Sirap bandung', art: () => flask('#f590b0', { cap: '#ffffff', pet: 1, text: 'ROSE', ink: '#d8406a', art: (g, b) => { oval(g, 13, 25, 2, 1, '#e0507a'); } }), text: 'Rose syrup and milk. As pink as Mak Cik\'s tudung.' },
  { name: 'Oren', art: () => flask('#f8a030', { cap: '#ffffff', pet: 1, label: '#3f8a3e', text: 'OREN', ink: '#fff6d0', fizz: 1 }), text: 'Very orange. The bubbles go straight up your nose.' },
  { name: 'Air kelapa', art: () => flask('#cfeedd', { cap: '#5fa84a', pet: 1, label: '#8a5a3c', text: 'COCO', ink: '#fff6e4' }), text: 'Coconut water. Tastes like the beach, minus the sand.' },
  { name: 'Air mineral', art: () => flask('#9fdcf2', { cap: '#3e7fc0', pet: 1, label: '#3e7fc0', text: 'AIR', ink: '#ffffff' }), text: 'Water. Responsible. Your mother would be proud.' },
  { name: 'Kola tin', art: () => can('#d8302e', { dot: '#4a1c16', text: 'KOLA', art: (g, b) => { for (let i = 0; i < 12; i++) b(7 + i, 24 + Math.round(Math.sin(i / 2) * 2), 1, 2, '#ffffff'); } }), text: 'Same cola, smaller, colder. Tssk. The best sound in the shop.' },
  { name: 'Soda limau', art: () => can('#45b054', { half: '#a5d84e', dot: '#e8503a', text: 'SODA', ink: '#1f4a2a', art: (g, b) => { oval(g, 13, 23, 4, 4, '#d8f08a'); b(12, 19, 1, 8, '#8fc43e'); b(9, 23, 8, 1, '#8fc43e'); } }), text: 'Lime soda. So sour that one of your eyes closes by itself.' },
  { name: 'Laici', art: () => can('#f3d4dc', { dot: '#fff6f4', text: 'LICI', ink: '#c83a5a', art: g => { lump(g, 11, 24, 4, 4, '#e0506a', .8); lump(g, 16, 25, 3, 3, '#f0708a', .8); box(g, 13, 18, 4, 2, '#5fa84a'); } }), text: 'Lychee, with one real lychee at the bottom if you are lucky.' },
  { name: 'Root beer', art: () => can('#6b3a24', { dot: '#f0c878', text: 'ROOT', ink: '#f8dca0', art: (g, b) => { b(9, 21, 7, 8, '#a5602c'); b(9, 19, 7, 3, '#fffaf0'); b(16, 22, 2, 5, '#a5602c'); } }), text: 'Half your friends love it. The other half say it tastes like medicine.' },
  { name: 'Isotonik', art: () => can('#3a78c8', { half: '#6fb4ec', dot: '#f8d040', text: 'ISO', art: (g, b) => { for (const [x, y, w] of [[14, 19, 3], [12, 21, 4], [10, 23, 7], [13, 25, 3], [11, 27, 3]]) b(x, y, w, 2, '#ffffff'); } }), text: 'Cikgu Farid drinks one after every run. You have not run anywhere.' },
  { name: 'Air soya', art: () => carton('#c8a468', { text: 'SOYA'.slice(0, 3), art: g => { for (const [x, y] of [[8, 26], [12, 29], [7, 32]]) lump(g, x, y, 3, 2, '#e4c488'); box(g, 11, 23, 4, 2, '#5fa84a'); } }), text: 'Sweet, cold and a tiny bit beany. A classic.' },
  { name: 'Teh bunga', art: () => carton('#f0b830', { text: 'TEH', ink: '#7a4a10', art: (g, b) => { for (const [x, y] of [[8, 25], [12, 32]]) { for (let i = 0; i < 8; i++) b(Math.round(x + Math.cos(i * .785) * 3), Math.round(y + Math.sin(i * .785) * 3), 1, 1, '#f8c8d8'); oval(g, x, y, 2, 2, '#ffffff'); b(x - 1, y - 1, 2, 2, '#f2a030'); } } }), text: 'Chrysanthemum tea. Every kenduri in a box.' },
  { name: 'Kopi tin', art: () => can('#8a5a34', { half: '#b88650', dot: '#3a1c12', text: 'KOPI', ink: '#fff0d0', art: (g, b) => { b(9, 22, 7, 5, '#ffffff'); b(16, 23, 2, 3, '#ffffff'); b(10, 27, 5, 1, '#ffffff'); b(10, 22, 5, 1, '#a5683a'); b(11, 18, 1, 3, '#f0e0d0'); b(14, 18, 1, 3, '#f0e0d0'); } }), text: 'Canned kopi. Uncle pretends he has never seen it before.' },
  { name: 'Susu kultur', art: yogurt, text: 'Gone in one gulp. You are never too old for this.' },
  { name: 'Mystery bottle', art: () => flask('#6a4a90', { cap: '#33283f', label: '#6a4a90', text: '???', ink: '#ffffff', fizz: 1 }), text: 'No label. Uncle shakes his head slowly from behind the counter. You pick it anyway?' },
];
// The same drinks as seen from across the shop, six dots wide
const FARDRINKS = [['#4a1c16', '#d8302e', '#d8302e', 0], ['#f590b0', '#ffffff', '#fffaf0', 0], ['#f8a030', '#ffffff', '#3f8a3e', 0], ['#9fdcf2', '#3e7fc0', '#3e7fc0', 0], ['#d8302e', '#d8e0ea', '#ffffff', 1], ['#45b054', '#d8e0ea', '#a5d84e', 1], ['#3a78c8', '#d8e0ea', '#f8d040', 1], ['#8a5a34', '#d8e0ea', '#fff0d0', 1], ['#f3d4dc', '#d8e0ea', '#e0506a', 1], ['#f0b830', '#fff', '#fffaf0', 2]];
function farDrink(g, x, base, i) { const [c, cap, l, k] = FARDRINKS[i % FARDRINKS.length], b = (...a) => box(g, ...a), h = k ? 9 : 12; b(x, base - (k ? h : 9), 5, k ? h : 9, c); b(x, base - (k ? h : 9), 1, k ? h : 9, lt(c, .5)); b(x + 4, base - (k ? h : 9), 1, k ? h : 9, dk(c, .3)); if (!k) { b(x + 1, base - 11, 3, 2, c); b(x + 1, base - 12, 3, 1, cap); } else b(x, base - h, 5, 1, cap); b(x, base - 6, 5, 3, l); }

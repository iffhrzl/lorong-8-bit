// Kedai runcit: everything you can buy, what it costs, the basket and the shelves.

/* ---------- Groceries ---------- */

Object.assign(TINY, { 0: '755570', 1: '262270', 2: '716470', 3: '717170', 4: '557110', 5: '747170', 6: '747570', 7: '711110', 8: '757570', 9: '757170', '.': '000020' });
const rm = n => n.toFixed(2);

// A soft packet with crimped ends
function packet(col, o = {}) {
  const w = o.w || 30, h = o.h || 40, g = sheet(w + 4, h + 4), b = (...a) => box(g, ...a), cx = 2 + (w >> 1);
  for (let y = 0; y < h; y++) { const q = Math.min(y, h - 1 - y), half = (w >> 1) - (q < 3 ? 2 : q < 6 ? 1 : 0); for (let x = -half; x < half; x++) { const u = x / half, end = q < 4; b(cx + x, 2 + y, 1, 1, end ? toneOf(col, x & 1 ? .3 : -.3) : toneOf(o.half && y > h * .55 ? o.half : col, u < -.7 ? .1 : u < -.45 ? .7 : u < .4 ? 0 : u < .75 ? -.3 : -.65)); } }
  if (o.label !== 0) { const ly = 2 + (h * .3 | 0); b(5, ly, w - 6, 9, o.label || '#fffaf0'); b(5, ly, w - 6, 1, '#ffffff'); tiny(g, o.text, cx, ly + 2, o.ink || dk(col, .5)); }
  if (o.art) o.art(g, b, cx, 2 + (h * .7 | 0)); return finish(g, .05, .14, .84);
}
function carton3(col, w, h, o = {}) {
  const g = sheet(w + 12, h + 10), b = (...a) => box(g, ...a); for (let i = 0; i < 6; i++) b(2 + i, 7 - i, w, 1, lt(col, .4)); b(2, 8, w, h, col); for (let i = 0; i < 6; i++) b(2 + w + i, 7 - i, 1, h + 1, dk(col, .26)); b(2, 8, w, 1, lt(col, .6)); b(2, 9, 2, h - 1, lt(col, .3)); b(2, 8 + h - 1, w, 1, dk(col, .2));
  if (o.text) { b(2, 11, w, 9, o.label || '#fffaf0'); tiny(g, o.text, 2 + w / 2, 13, o.ink || dk(col, .45)); } if (o.art) o.art(g, b, 2 + (w >> 1), 8 + (h * .7 | 0)); return finish(g, .05, .14, .84);
}
function tinned(col, o = {}) {
  const g = sheet(28, 30), h = o.h || 22, y0 = 28 - h; turned(g, 14, y0, 27, () => 11, y => y < y0 + 2 || y > 25 ? '#c4ccd8' : y === y0 + 2 || y === 25 ? '#8a94a6' : col); oval(g, 14, y0, 11, 3, '#8a94a6'); oval(g, 14, y0 - 1, 11, 3, '#dfe5ee'); oval(g, 14, y0 - 1, 8, 2, '#b4becc');
  if (o.art) o.art(g, (...a) => box(g, ...a)); if (o.text) tiny(g, o.text, 14, 20, o.ink || '#ffffff'); return finish(g, .05, .14, .84);
}
function jarOf(col, o = {}) {
  const g = sheet(28, 36), b = (...a) => box(g, ...a); turned(g, 14, 9, 33, y => y < 12 ? 8 + (y - 9) : 11, y => y < 13 ? '#e4f0f4' : col); turned(g, 14, 3, 9, () => 9, () => o.cap || '#d8433f'); b(5, 3, 18, 1, lt(o.cap || '#d8433f', .6)); turned(g, 14, 18, 27, () => 11, () => '#fffaf0'); tiny(g, o.text, 14, 20, o.ink || dk(col, .3)); b(6, 14, 1, 3, '#ffffff'); if (o.art) o.art(g, b); return finish(g, .05, .14, .84);
}
// Chillies: a curved, tapering pod with a green cap
function pod(g, x, y, ang, len, r, col, curve = .5) {
  part(g, s => {
    let a = ang, px = x, py = y; for (let i = 0; i <= len; i++) { const t = i / len, h = i < 2 ? r - 1 + i * .5 : r * Math.pow(1 - t, .62) + .35, nx = -Math.sin(a), ny = Math.cos(a); for (let d = -h; d <= h; d += .5) { const v = (nx * d * -.6 + ny * d * -.8) / Math.max(1, h); box(s, Math.round(px + nx * d), Math.round(py + ny * d), 1, 1, v > .45 && t < .7 ? lt(col, .55) : v > .1 ? mix(col, '#ff8a30', .4) : v > -.45 ? col : dk(col, .3)); } a += curve / len; px += Math.cos(a); py += Math.sin(a); }
    for (let d = -r; d <= r; d += .5) { const nx = -Math.sin(ang), ny = Math.cos(ang); for (let k = -2; k < 1.6 - Math.abs(d) * .2; k += .5) box(s, Math.round(x + nx * d + Math.cos(ang) * k), Math.round(y + ny * d + Math.sin(ang) * k), 1, 1, d < 0 ? '#7fc84a' : '#3f8a3a'); }
  }, .86);
}
function chillies() {
  const g = sheet(50, 48), stem = (pts, w) => part(g, s => { for (let i = 0; i < pts.length - 1; i++) { const [a, c] = pts[i], [d, e] = pts[i + 1], n = Math.max(Math.abs(d - a), Math.abs(e - c)); for (let k = 0; k <= n; k++) { const X = Math.round(a + (d - a) * k / n), Y = Math.round(c + (e - c) * k / n); box(s, X, Y, w, w, (X + Y) % 3 ? '#4f8a3a' : '#a5c84a'); } } }, .86);
  stem([[36, 2], [30, 9], [25, 14]], 2); stem([[26, 13], [15, 13]], 2); stem([[26, 13], [35, 19]], 2); stem([[25, 13], [25, 19]], 2); stem([[26, 13], [17, 20]], 2);
  pod(g, 16, 12, 3.0, 13, 3.4, '#e8432a', .3); pod(g, 36, 20, 1.15, 21, 4, '#d82a22', -.2); pod(g, 17, 21, 1.95, 23, 4.2, '#e23020', .2); pod(g, 26, 20, 1.6, 24, 4.3, '#ee3a24', .45);
  return g.canvas;
}
// Two thick slices of watermelon leaning on each other
function melon() {
  const g = sheet(58, 46), wedge = (cx, cy, R, tilt, seeds) => part(g, s => {
    const c = Math.cos(tilt), n = Math.sin(tilt); for (let y = -R - 4; y <= R + 4; y++) for (let x = -R - 4; x <= R + 4; x++) {
      const u = x * c + y * n, v = -x * n + y * c, d = Math.hypot(u, v * 1.12); if (v < 0 || d > R) continue;
      box(s, cx + x, cy + y, 1, 1, d > R - 2 ? (Math.floor(u / 3) & 1 ? '#1f5a30' : '#2f7a3a') : d > R - 4 ? '#6fb850' : d > R - 5.6 ? '#eef4c4' : d > R - 7.4 ? '#f7707a' : v < 1.4 ? '#ffb0a8' : v < 3 ? '#f8626a' : hash(cx + x >> 1, y >> 1) > .84 ? '#d81e2e' : u < -R * .2 ? '#f03a48' : '#e6283a');
    }
    for (const [a, r] of seeds) { const u = Math.cos(a) * r * R, v = Math.sin(a) * r * R, X = Math.round(cx + u * c - v * n), Y = Math.round(cy + u * n + v * c); box(s, X, Y, 2, 2, '#3a1420'); box(s, X, Y, 1, 1, '#8a5a60'); }
  }, .86);
  wedge(24, 15, 21, -.42, [[2.7, .55], [2.2, .42], [1.6, .3], [.9, .5]]); wedge(33, 21, 23, -.5, [[2.75, .6], [2.3, .42], [1.9, .66], [1.4, .4], [1.1, .66], [.6, .5], [.35, .68]]); return g.canvas;
}
// Fresh things. orb, tube and blade are in bunga.js; they shade round and long shapes with a shine and a dark side.
const star = (s, x, y, c = '#4f9a3e') => { for (const [a, b, w, h] of [[-4, 0, 9, 1], [-1, -3, 2, 4], [-3, 1, 2, 2], [2, 1, 2, 2], [0, 1, 1, 3]]) box(s, x + a, y + b, w, h, c); box(s, x - 3, y, 3, 1, lt(c, .4)); box(s, x - 1, y - 3, 1, 3, lt(c, .3)); };
const shine = (s, x, y) => { box(s, x, y, 3, 2, '#ffffff'); box(s, x - 1, y + 2, 1, 2, '#ffffffcc'); };
function tomatoes() { const g = sheet(48, 42); for (const [x, y, c] of [[15, 14, '#d8301e'], [33, 13, '#e2391f'], [24, 28, '#ea4022']]) part(g, s => { orb(s, x, y, 12, 10, c, (a, b) => Math.abs(a) < 1 && b < 2 ? dk(c, .12) : 0); star(s, x + 1, y - 7); shine(s, x - 7, y - 4); }); return g.canvas; }
function greens() {
  const g = sheet(46, 46); for (const [x, y, a, l, c] of [[23, 27, -2.5, 24, '#3f8f3c'], [23, 27, -.64, 24, '#3f8f3c'], [22, 27, -2, 27, '#4f9f42'], [24, 27, -1.14, 27, '#4f9f42'], [23, 28, -1.57, 27, '#62b04c']]) blade(g, x, y, a, l, 8, c, { vein: '#d4ecac', veins: 1, round: .55 });
  part(g, (s, b) => { for (const x of [12, 18, 24, 30]) for (let i = 0; i < 20; i++) b(Math.round(x + (21 - x) * i / 26), 24 + i, 6 - (i > 16 ? 1 : 0), 1, i > 17 ? '#b8d08a' : i < 4 ? '#cfe6a4' : '#f0f6dc'); for (const x of [13, 19, 25, 31]) for (let i = 2; i < 17; i++) b(Math.round(x + (21 - x) * i / 26), 24 + i, 1, 1, '#ffffff'); b(11, 32, 24, 4, '#d8433f'); b(11, 32, 24, 1, '#f59a8a'); }); return g.canvas;
}
function carrots() {
  const g = sheet(50, 46); for (const [x, y, a] of [[33, 13, 2.45], [40, 17, 2.1], [28, 11, 2.75]]) { for (const q of [-1.1, -.55, 0]) blade(g, x, y, a + Math.PI + q + .5, 13, 2.6, q ? '#5fae48' : '#3f8f3c', { vein: '#a5dc7a' }); part(g, s => { tube(s, x, y, a, 32, t => 5.4 * Math.pow(1 - t, .55) + .5, '#f07f22', .1, (t, u) => (t * 32 | 0) % 6 === 3 && u < .3 ? '#c4581a' : 0); }); } return g.canvas;
}
function bananas() {
  const g = sheet(52, 42); for (const [y, c, l] of [[7, '#e0ac22', 40], [10, '#efc02a', 43], [14, '#fbd23c', 45]]) part(g, s => { const [x, Y] = tube(s, 42, y - 2, 1.75, l, t => t < .08 ? 2.2 : 1.6 + Math.sin(Math.min(1, t * 1.06) * 3.14) * 4.2, c, 1.72, (t, u) => t > .96 ? '#4a3020' : t < .06 ? '#a5a03a' : Math.abs(u - .25) < .1 ? dk(c, .14) : t > .3 && t < .8 && hash(t * 40 | 0, u * 6 | 0) > .95 ? '#a5742a' : 0); box(s, x - 1, Y - 1, 2, 2, '#3a2418'); });
  part(g, (s, b) => { b(38, 2, 8, 7, '#8a8a34'); b(38, 2, 8, 2, '#5a4424'); b(39, 4, 2, 4, '#c0bc58'); }); return g.canvas;
}
function onions() { const g = sheet(48, 42); for (const [x, y, c] of [[14, 17, '#a03a68'], [34, 16, '#b84a78'], [24, 29, '#ac4070']]) part(g, s => { for (let i = 0; i < 7; i++) box(s, x - 1 - (i > 4 ? 2 : 0), y - 17 + i, 3 + (i > 4 ? 4 : 0), 1, i < 3 ? '#c89a58' : '#d88aa4'); orb(s, x, y, 11, 10, c, (a, b) => { const w = Math.sqrt(Math.max(.02, 1 - (b / 10.4) ** 2)) * 11; return Math.round(Math.asin(Math.max(-1, Math.min(1, a / w))) * 5) % 3 === 0 ? dk(c, .26) : 0; }); shine(s, x - 6, y - 5); for (const d of [-2, 0, 2]) box(s, x + d, y + 10, 1, 2, '#e8d0a0'); }); return g.canvas; }
function limes() {
  const g = sheet(48, 40); for (const [x, y] of [[14, 14], [33, 13]]) part(g, s => { orb(s, x, y, 11, 9, '#58ae34', (a, b) => hash(a + x, b) > .88 ? '#3f8f2a' : 0); shine(s, x - 6, y - 4); box(s, x + 9, y - 2, 3, 3, '#7fc84a'); });
  part(g, s => { orb(s, 17, 28, 11, 9, '#4f9f30'); }); part(g, s => { oval(s, 32, 28, 12, 10, '#4a9a2e'); oval(s, 32, 28, 11, 9, '#eef8c8'); for (let y = -8; y <= 8; y++) for (let x = -10; x <= 10; x++) { const d = Math.hypot(x / 10, y / 8), a = ((Math.atan2(y, x) + TAU) % (TAU / 8)) / (TAU / 8); if (d < .92 && d > .12 && a > .14 && a < .9) box(s, 32 + x, 28 + y, 1, 1, hash(x, y) > .7 ? '#d4ee7a' : '#b4dc4e'); } }); blade(g, 24, 8, -.5, 13, 3.6, '#3f8f3c', { veins: 1 }); return g.canvas;
}
function brinjals() { const g = sheet(50, 44); for (const [x, y, a, c] of [[36, 11, 2.5, '#4a2260'], [44, 17, 2.25, '#5a2a72']]) { part(g, s => { tube(s, x, y, a, 32, t => 3.4 + Math.sin(Math.min(1, t * 1.02) * 2.75) * (3 + t * 4), c, .34, (t, u) => u < -.38 && u > -.62 && t > .14 && t < .8 ? '#c49ae0' : u < -.2 && u > -.75 && t > .1 && t < .86 ? '#7a48a0' : 0); }); part(g, s => { tube(s, x + 5, y - 7, a - .1, 7, () => 1.6, '#4f8a3a'); orb(s, x, y - 1, 5, 4, '#5f9f42'); for (const d of [-4, 0, 3]) box(s, x + d - 2, y + 2 + Math.abs(d) % 3, 2, 3, '#4f8a3a'); }); } return g.canvas; }
function corn() {
  const g = sheet(52, 46); for (const [x, y] of [[13, 34], [26, 38]]) { blade(g, x - 1, y, -1.2, 30, 6, '#4f9a3e', { veins: 1, vein: '#a5dc7a' }); part(g, s => { tube(s, x, y, -.95, 34, t => t < .8 ? 5.6 + Math.sin(t * 2.6) * 1.2 : 6.4 * Math.pow((1 - t) / .2, .55), '#f8c22a', .08, (t, u) => { const k = t * 34, r = Math.round(u * 6.5); return (k | 0) % 3 === 0 || r % 3 === 0 && k % 3 < 2 ? '#d8921a' : hash(k / 3 | 0, r / 3 | 0) > .7 ? '#ffe37a' : 0; }); }); blade(g, x - 1, y + 2, -.5, 24, 5.4, '#66b04a', { veins: 1, vein: '#b8e48a', bend: -2 }); blade(g, x - 3, y + 2, -1.5, 17, 4.6, '#7fc25a', { veins: 1, vein: '#c8ec9a' }); } return g.canvas;
}
function cucumbers() { const g = sheet(52, 40); for (const [x, y, c] of [[45, 9, '#2f7a3a'], [48, 20, '#3a8a42']]) part(g, s => { tube(s, x, y, 2.72, 42, t => 4.6 + Math.sin(t * 3.14) * 1.8, c, .28, (t, u) => (Math.round(u * 5) + 8) % 3 === 0 && t > .1 && t < .92 && (t * 60 | 0) % 7 ? '#8fcf6a' : hash(t * 70 | 0, u * 5 | 0) > .93 ? '#c4e89a' : 0); box(s, x + 1, y - 2, 3, 3, '#a5b85a'); }); part(g, s => { oval(s, 13, 31, 8, 7, '#3a8a42'); oval(s, 13, 31, 7, 6, '#e2f2b4'); oval(s, 13, 31, 4, 4, '#c4e48a'); for (let i = 0; i < 6; i++) box(s, Math.round(13 + Math.cos(i * 1.05) * 3), Math.round(31 + Math.sin(i * 1.05) * 2.4), 1, 1, '#fffbe0'); }); return g.canvas; }
function cabbage() {
  const g = sheet(48, 44); for (const [a, l] of [[2.9, 20], [.24, 20], [2.1, 17], [1.04, 17], [-2.6, 20], [-.54, 20]]) blade(g, 24, 24, a, l + 2, 10, '#4f9a48', { veins: 1, vein: '#c4e8a4', round: .5 });
  part(g, s => { orb(s, 24, 21, 17, 16, '#93cc6a', (x, y) => { const d = Math.hypot(x + 3, y - 14), a = Math.atan2(y - 14, x + 3); return Math.abs(Math.sin(a * 4.5)) < .1 + d * .002 ? '#dff4b8' : Math.abs(Math.sin(a * 4.5 + d * .32)) < .12 && d > 10 ? '#c0e494' : 0; }); });
  part(g, s => { for (let y = -13; y <= 14; y++) { const h = 9 * Math.sqrt(Math.max(0, 1 - (y / 14.4) ** 2)); for (let x = 0; x < h; x++) box(s, 27 + x - (y * y / 30 | 0), 22 + y, 1, 1, x < 1 ? '#e8f8c8' : x > h - 3 ? '#6fb050' : (y + x + 30) % 7 === 0 ? '#c4e89a' : '#84c25c'); } }, .6); return g.canvas;
}
// A rough sack, rolled open at the top. fill is what you see inside
function gunny(text, fill, o = {}) {
  const w = o.w || 44, h = o.h || 46, g = sheet(w + 4, h + 4), cx = 2 + (w >> 1), c = '#c4945a', R = w / 2;
  part(g, s => { for (let y = 10; y < h; y++) { const t = (y - 10) / (h - 10), q = R * (.84 + Math.sin(t * 2.7) * .16); for (let x = -q; x < q; x++) { const X = Math.round(cx + x), k = Math.sin(x * .32 + t * 2) * .13 + (t < .25 ? Math.sin(x * .8) * .12 : 0); box(s, X, 2 + y, 1, 1, (X + y) % 3 === 0 && y % 2 ? dk(c, .16) : shadeOf(c, glow(x / q * .92, (t - .4) * .9) + k, X, y)); } } box(s, cx + (R * .84 | 0), h - 4, 4, 5, dk(c, .1)); });
  part(g, s => { oval(s, cx, 12, Math.round(R * .92), 9, lt(c, .2)); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = i % 4; box(s, Math.round(cx + Math.cos(a) * R * .85) - 1, Math.round(12 + Math.sin(a) * 7.6) - 1, 3, 2, r ? lt(c, .3) : dk(c, .14)); } oval(s, cx, 12, Math.round(R * .75), 6, '#3a2418'); fill(s, cx, 11, Math.round(R * .72), 6); });
  if (text) { box(g, cx - 13, 27, 26, 11, '#fbf3e0'); box(g, cx - 13, 27, 26, 1, '#ffffff'); box(g, cx - 13, 37, 26, 1, '#d8c8a8'); tiny(g, text, cx, 30, o.ink || '#6b3a22'); } return g.canvas;
}
const beans = (s, cx, cy, rx, ry) => { for (let i = 0; i < 60; i++) { const a = hash(i, 7) * TAU, r = Math.sqrt(hash(i, 8)), x = Math.round(cx + Math.cos(a) * r * (rx - 2)), y = Math.round(cy + Math.sin(a) * r * (ry - 1)); box(s, x - 1, y - 1, 4, 3, i % 3 ? '#6b3a20' : '#86502c'); box(s, x - 1, y - 1, 2, 1, '#b87a48'); box(s, x, y, 2, 1, '#3a1c10'); } };
const grains = (s, cx, cy, rx, ry) => { oval(s, cx, cy, rx, ry, '#f4ecd8'); for (let i = 0; i < 90; i++) { const a = hash(i, 17) * TAU, r = Math.sqrt(hash(i, 18)); box(s, Math.round(cx + Math.cos(a) * r * (rx - 1)), Math.round(cy + Math.sin(a) * r * (ry - 1)), 2, 1, i % 3 ? '#ffffff' : '#d8c8a4'); } };
// Bread in a woven basket
function breadBasket() {
  const g = sheet(54, 44), w = '#a9743c'; part(g, s => { oval(s, 27, 21, 24, 9, dk(w, .3)); oval(s, 27, 21, 21, 7, '#3a2418'); });
  const crust = (t, u) => (t * 40 | 0) % 9 < 2 && u < .5 && u > -.7 ? '#fbdc9a' : 0; for (const [x, y, a, l, r] of [[10, 19, -.62, 30, 6], [20, 21, -.75, 30, 6]]) part(g, s => tube(s, x, y, a, l, t => r * Math.pow(Math.sin(Math.min(.97, t * .9 + .08) * 3.14), .4), '#e08a34', .2, crust));
  for (const [x, y] of [[14, 20], [38, 20], [27, 23]]) part(g, s => { orb(s, x, y, 9, 7, '#e8963c', (a, b) => Math.abs(b + 2 + Math.abs(a) * .3) < 1 ? '#fbd894' : 0); });
  part(g, s => { for (let y = 0; y < 18; y++) { const q = 24 - Math.pow(y / 18, 2) * 4; for (let x = -q; x < q; x++) { const X = Math.round(27 + x), v = (X >> 2) + (y >> 2) & 1; box(s, X, 23 + y + Math.round(3 * Math.sqrt(Math.max(0, 1 - (x / 24.5) ** 2))), 1, 1, shadeOf(v ? w : lt(w, .22), glow(x / 25, y / 18 - .3) + (y % 4 === 3 ? -.3 : 0), X, y)); } } for (let x = -24; x < 24; x++) box(s, 27 + x, 22 + Math.round(3 * Math.sqrt(1 - (x / 24.5) ** 2)), 1, 3, x % 5 ? lt(w, .35) : dk(w, .1)); }); return g.canvas;
}
function potong(col, dots) { const g = sheet(24, 44), b = (...a) => box(g, ...a); part(g, (s, q) => { q(10, 28, 4, 14, '#e8c890'); q(10, 28, 1, 14, '#fbe4b8'); }); part(g, (s, q) => { for (let y = 0; y < 27; y++) for (let x = 0; x < 16; x++) q(4 + x, 3 + y, 1, 1, toneOf(col, x < 2 ? .5 : x < 5 ? .3 : x > 13 ? -.5 : 0)); specks(s, 14, 12, 16, 6, 11, dots, 9, 2); q(6, 5, 2, 9, '#ffffffaa'); }); b(4, 28, 3, 3, lt(col, .3)); return g.canvas; }
function cone() { const g = sheet(28, 46); part(g, s => { for (let y = 0; y < 23; y++) { const h = 9 * (1 - y / 24); for (let x = -h; x < h; x++) box(s, Math.round(14 + x), 21 + y, 1, 1, (x + y + 60 | 0) % 5 === 0 || (x - y + 60 | 0) % 5 === 0 ? '#b8742c' : '#e8ac5a'); } }); part(g, s => { lump(s, 14, 16, 11, 9, '#6b3a22', .4); specks(s, 14, 14, 14, 8, 6, ['#f6c94e', '#f08aa8', '#8fd0a0', '#ffffff'], 4, 2); }); part(g, s => { lump(s, 14, 6, 3, 3, '#e0303a'); }); return g.canvas; }
const lolly = () => { const g = sheet(22, 44); part(g, (s, b) => b(9, 30, 4, 12, '#e8c890')); part(g, s => { for (let y = 0; y < 28; y++) { const h = y < 4 ? 5 + y : 8; for (let x = -h; x < h; x++) box(s, 11 + x, 3 + y, 1, 1, toneOf(y < 10 ? '#e8404a' : y < 19 ? '#f8d050' : '#5fb84e', x < -5 ? .5 : Math.abs(x) === 3 ? -.3 : x > 5 ? -.4 : .1)); } box(s, 6, 7, 2, 10, '#ffffffbb'); }); return g.canvas; };
const cup2 = () => { const g = sheet(34, 34); part(g, s => { lump(s, 17, 11, 12, 9, '#fff0cc', .3); specks(s, 5, 17, 9, 8, 4, ['#8a5a30'], 6); }); part(g, s => { turned(s, 17, 14, 31, y => 13 - ((y - 14) / 5 | 0), y => y < 17 ? '#ffffff' : '#f08aa8'); tiny(s, 'AIS', 17, 21, '#ffffff'); }); part(g, (s, b) => { for (let i = 0; i < 10; i++) b(22 + i, 10 - i, 3, 2, '#e8c890'); }); return g.canvas; };
const sandwich = () => { const g = sheet(42, 32); for (const [y, c, h] of [[18, '#6b3a22', 8], [11, '#fff4dc', 8], [5, '#6b3a22', 7]]) part(g, s => { pill(s, 3, y, 36, h, 2, c); box(s, 5, y, 32, 2, lt(c, .3)); if (c === '#6b3a22') for (let i = 8; i < 36; i += 6) box(s, i, y + 3, 1, 1, '#2a1410'); }); return g.canvas; };

const GOODS_DRY = [
  { name: 'Serbuk kopi', price: 8.5, art: () => gunny('KOPI', beans, { w: 38, h: 44 }), text: 'Dark roasted beans, ground while you wait. The whole shelf smells of it.' },
  { name: 'Gula', price: 2.85, art: () => packet('#eef2f8', { text: 'GULA', label: '#3a78c8', ink: '#ffffff', h: 36, art: (g, b, x, y) => { specks(g, 26, x, y, 9, 5, ['#ffffff', '#c4d0e0'], 8, 2); } }), text: 'One kilo of sugar. Uncle goes through one of these every three days.' },
  { name: 'Tepung', price: 3.2, art: () => packet('#f4e4c4', { text: 'TPG', label: '#d8433f', ink: '#ffffff', h: 38, art: (g, b, x, y) => { for (let i = 0; i < 4; i++) { b(x - 1, y - 6 + i * 3, 2, 2, '#d8a040'); b(x - 4, y - 5 + i * 3, 3, 2, '#e8b858'); b(x + 1, y - 5 + i * 3, 3, 2, '#e8b858'); } } }), text: 'Flour. Every kuih starts here.' },
  { name: 'Minyak masak', price: 6.9, art: () => flask('#f6c430', { cap: '#d8433f', pet: 1, text: 'OIL', ink: '#b85a10' }), text: 'Cooking oil. Heavy. Hold the basket with two hands.' },
  { name: 'Kicap manis', price: 4.5, art: () => flask('#2a1414', { cap: '#f2b632', label: '#f2b632', text: 'KCP', ink: '#2a1414' }), text: 'Sweet soy sauce. Good on eggs, rice, and honestly everything.' },
  { name: 'Sardin', price: 5.2, art: () => tinned('#d8302e', { h: 24, art: (g, b) => { b(4, 14, 20, 5, '#f6c94e'); for (let i = 0; i < 10; i++) b(8 + i, 16 - (i > 2 && i < 8 ? 1 : 0), 1, i > 2 && i < 8 ? 3 : 1, '#5f8fb0'); b(18, 15, 2, 3, '#5f8fb0'); }, text: 'IKAN' }), text: 'Sardines in tomato sauce. Dinner in five minutes.' },
  { name: 'Teh uncang', price: 4.8, art: () => carton3('#e8963a', 26, 24, { text: 'TEH', ink: '#8a3a10', art: (g, b, x, y) => { b(x - 4, y - 1, 8, 7, '#ffffff'); b(x - 3, y + 2, 6, 3, '#a5602c'); b(x, y - 6, 1, 5, '#ffffff'); } }), text: 'A box of tea bags. Uncle must never find out.' },
  { name: 'Garam', price: 1.2, art: () => packet('#7fc4dc', { text: 'GRM', w: 24, h: 32, ink: '#2f6f90', art: (g, b, x, y) => b(x - 4, y - 2, 8, 5, '#ffffff') }), text: 'Salt. You will use it for the next ten years.' },
];
const GOODS_PANTRY = [
  { name: 'Roti', price: 3.8, art: breadBasket, text: 'Bread, baked this morning. For roti bakar, of course.' },
  { name: 'Telur', price: 6.5, art: () => eggBox(), text: 'Eggs. Put them on top. On TOP.' },
  { name: 'Mee segera', price: 4.2, art: () => packet('#e8402a', { text: 'MEE', w: 34, h: 32, label: '#f8d048', art: (g, b, x, y) => { oval(g, x, y + 1, 10, 4, '#fffaf0'); for (let i = -8; i < 8; i++) b(x + i, y + Math.round(Math.sin(i) * 1.2), 1, 2, '#f0b040'); } }), text: 'Instant noodles. Every student\'s best friend.' },
  { name: 'Kaya', price: 5.5, art: () => jarOf('#8fae3e', { cap: '#e8a03a', text: 'KAYA' }), text: 'Pandan kaya. It never lasts until the date on the lid.' },
  { name: 'Biskut', price: 3.9, art: () => tinned('#4a78b8', { h: 25, art: (g, b) => { oval(g, 14, 15, 7, 4, '#f0d090'); oval(g, 14, 15, 5, 3, '#e0b060'); for (const x of [11, 14, 17]) b(x, 15, 1, 1, '#8a5a28'); }, text: 'YUM' }), text: 'A tin of biscuits. In two months it will hold sewing things.' },
  { name: 'Sos cili', price: 3.6, art: () => flask('#d82a1e', { cap: '#5fae4a', text: 'CILI', ink: '#d82a1e' }), text: 'Chilli sauce. The last drop always needs a slap.' },
  { name: 'Beras', price: 12, art: () => gunny('BERAS', grains, { w: 42, h: 46, ink: '#2f6f3e' }), text: 'Rice. Two kilos. Your arm will remember this.' },
  { name: 'Sabun', price: 4.9, art: () => carton3('#8fd0e8', 28, 18, { text: 'SBN', ink: '#2f6fa0' }), text: 'Washing powder. Smells like a very clean aunty.' },
];
const GOODS_VEG = [
  { name: 'Cili padi', price: 2.5, art: chillies, text: 'Small but dangerous. Do not touch your eyes.' },
  { name: 'Tembikai', price: 6, art: melon, text: 'Watermelon, cut and ready. Sweet all the way to the white part.' },
  { name: 'Tomato', price: 3, art: tomatoes, text: 'Tomatoes. You press one gently, like you know what you are doing.' },
  { name: 'Sawi', price: 2.2, art: greens, text: 'Fresh sawi, tied with a red band.' },
  { name: 'Lobak', price: 2.4, art: carrots, text: 'Carrots with their hair still on.' },
  { name: 'Bawang', price: 2.8, art: onions, text: 'Red onions. You feel emotional already.' },
  { name: 'Limau', price: 1.9, art: limes, text: 'Little limes. Teh O ais limau, coming up.' },
  { name: 'Pisang', price: 4, art: bananas, text: 'Bananas. One day green, one day perfect, one day kuih.' },
  { name: 'Terung', price: 3.2, art: brinjals, text: 'So shiny you can check your scarf in it.' },
  { name: 'Jagung', price: 3.5, art: corn, text: 'Sweet corn. Boil it, butter it, get it stuck in your teeth.' },
  { name: 'Timun', price: 1.8, art: cucumbers, text: 'Cucumbers. No nasi lemak is complete without three thin slices.' },
  { name: 'Kubis', price: 2.6, art: cabbage, text: 'A whole cabbage. Heavier than Comel.' },
];
const GOODS_ICE = [
  { name: 'Potong kacang', price: 1.5, art: () => potong('#c88a90', ['#7a2f3a', '#e8b4b8']), text: 'Red bean ice cream on a stick. Melts on the left side first.' },
  { name: 'Potong durian', price: 1.8, art: () => potong('#f0d878', ['#fff4c0', '#d8b848']), text: 'Durian. Half the bus will thank you. The other half will not.' },
  { name: 'Kon coklat', price: 2.5, art: cone, text: 'A chocolate cone. The last bite is the best one.' },
  { name: 'Cawan vanila', price: 2, art: cup2, text: 'Vanilla in a cup, with a tiny wooden spoon.' },
  { name: 'Ais lolly', price: 1, art: lolly, text: 'Three colours, one taste.' },
  { name: 'Roti ais krim', price: 2.2, art: sandwich, text: 'An ice cream sandwich. The biscuit sticks to your fingers.' },
];
[3.5, 2.8, 2.8, 3.2, 1.5, 2.2, 2.2, 2.4, 2.4, 2.8, 1.9, 1.9, 2.6, 1.2, 0.5].forEach((p, i) => DRINKS_COLD[i].price = p);
[2, 3, 2, 1, 1, 2].forEach((p, i) => { SNACKS[i].price = p; });
for (const [k, L] of [['chiller', DRINKS_COLD], ['snacks', SNACKS]]) ZOOMS[k].items.forEach((d, i) => { d.price = L[i].price; });
// What a plate costs in Kedai Kopi
const PLATES = { kopi: 1.8, teh: 2.2, roti: 2.5, telur: 3.2, nasi: 4.5, mee: 6.5, laksa: 7.5, sate: 8, pau: 3.6, karipap: 1.6, cendol: 3.5 };
MENU.forEach(m => { m.price = PLATES[m.id]; });
// What uncle needs, and which shelf it is on
const LIST = [['Serbuk kopi', 'dry'], ['Gula', 'dry'], ['Roti', 'pantry'], ['Telur', 'pantry'], ['Cili padi', 'veg'], ['Tembikai', 'veg']];

/* ---------- Shelves you can look at closely ---------- */

function tag(g, x, y, price) { box(g, x - 13, y, 27, 9, OUT); box(g, x - 12, y + 1, 25, 7, '#fff6d0'); box(g, x - 12, y + 1, 25, 1, '#ffffff'); tiny(g, rm(price), x + .5, y + 2, '#b8323a'); }
const inRows = (list, cols, first, gap, top = 80, row = 88) => list.map((d, i) => ({ ...d, mid: first + (i % cols) * gap, base: top + (i / cols | 0) * row }));
function shopRack(g, frame, inside, items) {
  box(g, 0, 0, ZW, ZH, frame); box(g, 0, 0, ZW, 2, lt(frame, .5)); box(g, 0, 0, 3, ZH, lt(frame, .3)); box(g, ZW - 3, 0, 3, ZH, dk(frame, .25)); box(g, 7, 7, ZW - 14, ZH - 12, OUT); box(g, 8, 8, ZW - 16, ZH - 14, inside);
  for (let y = 12; y < ZH - 8; y += 9) for (let x = 13; x < ZW - 12; x += 9) box(g, x, y, 2, 2, dk(inside, .16));
  for (const y of [80, 168]) { g.fillStyle = '#1c142844'; g.fillRect(8, y - 6, ZW - 16, 6); box(g, 6, y, ZW - 12, 11, OUT); box(g, 7, y + 1, ZW - 14, 9, '#fbf3e4'); box(g, 7, y + 1, ZW - 14, 2, '#ffffff'); box(g, 7, y + 8, ZW - 14, 2, '#d8c8b0'); } for (const d of items) tag(g, d.mid, d.base + 1, d.price);
}
Object.assign(ZOOMS, {
  dry: { title: 'Dry goods', text: 'Kopi, sugar, flour, sauces. Tap something to pick it up.', done: 'Step back', items: inRows(GOODS_DRY, 4, 35, 57), back(g) { shopRack(g, '#5a8fa0', '#a8ccd4', this.items); } },
  pantry: { title: 'Bread, eggs and more', text: 'The shelf everybody comes for.', done: 'Step back', items: inRows(GOODS_PANTRY, 4, 35, 57), back(g) { shopRack(g, '#5a8fa0', '#f0dcb0', this.items); } },
  veg: { title: 'Fruit and vegetables', text: 'Came in this morning, Mak Cik says.', done: 'Step back', items: inRows(GOODS_VEG, 4, 34, 57, 49, 63), back(g) {
    // wooden crates: slats at the back, two posts and three boards in front
    const w = '#c98f4c'; box(g, 0, 0, ZW, ZH, '#6b4428'); for (const base of [49, 112, 175]) for (let i = 0; i < 4; i++) {
      const x = 6 + i * 57, b = (dx, dy, bw, bh, c) => box(g, x + dx, base + dy, bw, bh, c); b(0, -44, 56, 58, OUT); b(1, -43, 54, 45, '#4a2a1c'); for (const y of [-41, -29, -17]) { b(3, y, 50, 9, '#7a4a2a'); b(3, y, 50, 1, '#a5683c'); b(3, y + 8, 50, 1, '#5a3420'); } for (const k of [1, 52]) { b(k, -43, 3, 45, lt(w, .1)); b(k, -43, 1, 45, lt(w, .5)); }
      for (let k = 0; k < 12; k++) b(4 + k * 4, -4 - k % 3, 5, 5, k % 2 ? '#e4c878' : '#c8a452');
      for (const [y, h] of [[1, 6], [8, 5]]) { b(1, y, 54, h, w); b(1, y, 54, 1, lt(w, .55)); b(1, y + h - 1, 54, 1, dk(w, .3)); for (let k = 0; k < 5; k++) b(4 + hash(k, x + base) * 44 | 0, y + 2, 7, 1, dk(w, .14)); } for (const k of [4, 46]) { b(k, 0, 7, 13, lt(w, .16)); b(k, 0, 1, 13, lt(w, .6)); b(k + 6, 0, 1, 13, dk(w, .35)); b(k + 3, 3, 1, 1, '#5a3420'); b(k + 3, 9, 1, 1, '#5a3420'); } } for (const d of this.items) tag(g, d.mid, d.base + 2, d.price);
  } },
  freezer: { title: 'Freezer', text: 'Ice cream in every colour. Choose fast, the lid is open.', done: 'Close the lid', cold: 1, items: inRows(GOODS_ICE, 3, 44, 76), back(g) {
    box(g, 0, 0, ZW, ZH, '#e4eef4'); box(g, 0, 0, ZW, 4, '#ffffff'); box(g, 9, 9, ZW - 18, ZH - 16, OUT); for (let y = 10; y < ZH - 8; y++) box(g, 10, y, ZW - 20, 1, mix('#4a9ac0', '#a9dcec', y / ZH)); for (let i = 0; i < 90; i++) box(g, 11 + hash(i, 41) * (ZW - 24) | 0, 11 + hash(i, 42) * (ZH - 22) | 0, 2 + i % 3, 1, '#ffffffaa'); for (const y of [80, 168]) { box(g, 10, y, ZW - 20, 11, '#d8ecf4'); box(g, 10, y, ZW - 20, 2, '#ffffff'); for (let x = 12; x < ZW - 12; x += 5) box(g, x, y + 10, 3, 1 + (hash(x, y) * 5 | 0), '#ffffff'); } for (const d of this.items) tag(g, d.mid, d.base + 1, d.price);
  } },
});
{ const c = ZOOMS.chiller, old = c.back; c.back = function (g) { old.call(this, g); for (const d of this.items) { box(g, d.mid - 9, d.base - 1, 19, 7, OUT); box(g, d.mid - 8, d.base, 17, 5, '#fff6d0'); tiny(g, rm(d.price), d.mid + .5, d.base, '#b8323a'); } }; }
Object.assign(ZOOMS.snacks, { text: 'Prices are on the shelf. Mak Cik pretends not to watch you choose.' });

/* ---------- Baskets ---------- */

const RED = '#d8403c';
// The stack of baskets by the door
function basketStack() { const g = sheet(38, 34), b = (...a) => box(g, ...a); for (let i = 0; i < 4; i++) { const y = 24 - i * 5; for (let k = 0; k < 7; k++) b(5 + (k >> 2), y + k, 28 - (k >> 2) * 2, 1, k < 2 ? lt(RED, .3) : k === 6 ? dk(RED, .35) : RED); for (let x = 8; x < 30; x += 4) b(x, y + 3, 2, 2, dk(RED, .4)); } b(8, 7, 22, 3, '#7a2024'); b(6, 8, 26, 1, lt(RED, .5)); for (let i = 0; i < 18; i++) b(10 + i, 6 - Math.round(Math.sin(i / 17 * 3.14) * 4), 1, 2, '#f4f0ea'); return finish(g, .05, .16, .84); }
// The little one you carry around
function handBasket(cols) { const g = sheet(22, 22), b = (...a) => box(g, ...a); for (let i = 0; i < 14; i++) b(4 + i, 7 - Math.round(Math.sin(i / 13 * 3.14) * 5), 1, 2, '#f4f0ea'); cols.slice(0, 5).forEach((c, i) => { b(4 + i * 3, 6 + i % 2, 3, 5, c); b(4 + i * 3, 6 + i % 2, 1, 5, lt(c, .5)); }); for (let k = 0; k < 9; k++) b(3 + (k >> 2), 10 + k, 16 - (k >> 2) * 2, 1, k < 2 ? lt(RED, .3) : RED); for (let x = 5; x < 17; x += 3) { b(x, 13, 1, 2, dk(RED, .4)); b(x, 16, 1, 1, dk(RED, .4)); } return finish(g, .05, .16, .84); }
function shopBag() { const g = sheet(20, 24), b = (...a) => box(g, ...a); b(5, 2, 2, 6, '#e8f0f4'); b(12, 2, 2, 6, '#e8f0f4'); b(6, 6, 4, 4, '#5fae4a'); b(11, 5, 3, 5, '#d8302e'); pill(g, 3, 8, 14, 14, 2, '#f4f8fa'); b(5, 12, 10, 5, '#f0a0b0'); b(4, 9, 1, 11, '#ffffff'); return finish(g, .05, .16, .84); }
// What you see on the screen: a big basket, or a tray in the kopitiam, with your things in it
const BW = 116, BH = 92;
function drawBasket(g, pics, tray, drop) {
  g.clearRect(0, 0, BW, BH); const b = (...a) => box(g, ...a);
  if (!tray) { for (let i = 0; i < 92; i++) b(12 + i, 38 - Math.round(Math.sin(i / 91 * 3.14) * 32), 1, 4, i % 91 ? '#e4dcd0' : OUT); for (let i = 0; i < 92; i++) { b(12 + i, 37 - Math.round(Math.sin(i / 91 * 3.14) * 32), 1, 1, OUT); b(12 + i, 42 - Math.round(Math.sin(i / 91 * 3.14) * 32), 1, 1, OUT); } b(5, 40, 106, 16, OUT); b(6, 41, 104, 14, dk(RED, .5)); }
  else { oval(g, 58, 74, 54, 15, OUT); oval(g, 58, 73, 53, 14, '#a9b2c0'); oval(g, 58, 71, 53, 13, '#dfe5ec'); oval(g, 58, 72, 47, 10, '#c4ccd6'); }
  const shown = pics.slice(-12), at = shown.map((im, i) => { const row = i / 4 | 0, big = im.width > 52, k = big ? .5 : 1, w = Math.round(im.width * k), h = Math.round(im.height * k); return { im, w, h, x: 17 + (i % 4) * 24 + (row % 2 ? 8 : 0) - w / 2 + 5, y: (tray ? 80 - row * 11 : 70 - row * 12) - h, last: i === shown.length - 1 }; });
  for (let i = at.length - 1; i >= 0; i--) { const p = at[i]; if (p.last && drop < 1) continue; g.drawImage(p.im, Math.round(Math.max(1, Math.min(BW - p.w - 1, p.x))), Math.round(Math.max(0, p.y)), p.w, p.h); }
  if (!tray) { for (let y = 0; y < 38; y++) { const o = y >> 3; b(4 + o, 53 + y, 108 - o * 2, 1, y === 0 || y > 36 ? OUT : y < 5 ? lt(RED, .28) : y < 7 ? dk(RED, .18) : RED); b(4 + o, 53 + y, 1, 1, OUT); b(111 - o, 53 + y, 1, 1, OUT); } for (let r = 0; r < 3; r++) for (let x = 12; x < 102; x += 8) { b(x, 62 + r * 8, 5, 5, dk(RED, .55)); b(x, 62 + r * 8, 5, 1, dk(RED, .7)); } b(8, 54, 100, 1, lt(RED, .6)); }
}

/* ---------- Kopi bungkus, ikat tepi ---------- */

// A plastic bag of iced kopi, tied at one corner with pink string, with a straw in the other
function kopiBag(col) {
  const g = sheet(92, 112), A = [30, 36], B = [74, 42], C = [58, 104], D = [8, 86], cream = lt(col, .3), sheetIn = (x, y, P) => P.every(([a, c], i) => { const [d, e] = P[(i + 1) % P.length]; return (d - a) * (y - c) - (e - c) * (x - a) >= 0; });
  part(g, (s, b) => { for (let i = 0; i < 34; i++) b(30 + Math.round(Math.sin(i / 11) * 1), i, 2, 1, '#f0609a'); }, .5);
  part(g, s => { for (let i = 0; i < 46; i++) for (let w = 0; w < 5; w++) box(s, 64 + Math.round(i * .42) + w - 6, 52 - i, 1, 1, w === 1 ? '#ffffff' : w === 4 ? '#c8485a' : (i >> 2) % 3 === 0 ? '#ffffff' : '#f07a86'); });
  part(g, s => {
    const P = [A, B, C, D], bulge = (x, y) => sheetIn(x, y, P) || Math.hypot(x - 36, y - 72) < 28 && x < 60 && y > 48 && y < 96 && x > 12 + (86 - y) * .25;
    for (let y = 30; y < 110; y++) for (let x = 0; x < 92; x++) {
      if (!bulge(x, y)) continue; const wave = 54 + Math.sin(x / 6) * 1.6, seal = ((C[0] - D[0]) * (y - D[1]) - (C[1] - D[1]) * (x - D[0])) / Math.hypot(C[0] - D[0], C[1] - D[1]), v = (40 - x) / 34 - (y - 70) / 60;
      let c; if (seal > -5) c = (x + y) % 5 ? '#f4f8fa' : '#c4d4dc'; else if (y < wave) c = v > .5 ? '#ffffff' : v > .1 ? '#eaf2f6' : '#cfdde6'; else if (y < wave + 3) c = lt(col, .5); else c = toneOf(mix(cream, col, Math.min(1, (y - wave) / 26)), v * .5 + (hash(x >> 2, y >> 2) - .5) * .35);
      box(s, x, y, 1, 1, c);
    }
    // ice, then the creases that run down from the knot
    for (const [x, y] of [[26, 62], [40, 59], [52, 66], [33, 72], [46, 78]]) { pill(s, x, y, 9, 8, 1, lt(col, .42)); box(s, x + 1, y + 1, 6, 1, lt(col, .75)); box(s, x + 1, y + 1, 1, 5, lt(col, .65)); box(s, x + 7, y + 2, 1, 5, dk(col, .12)); }
    for (const [dx, n] of [[-.42, 34], [-.12, 26], [.18, 36], [.5, 28], [.95, 22]]) for (let i = 4; i < n; i++) { const x = A[0] + 2 + dx * i, y = A[1] + i; if (y > 54) box(s, Math.round(x), Math.round(y), i < n * .7 ? 2 : 1, 1, dk(col, .28)); else box(s, Math.round(x), Math.round(y), 1, 1, '#a4b8c6'); }
    for (let i = 0; i < 20; i++) box(s, 21 - (i * .42 | 0), 58 + i, 2, 1, '#ffffffcc'); oval(s, 14, 82, 2, 2, '#ffffffbb'); for (const [x, y] of [[50, 90], [38, 88], [56, 84]]) box(s, x, y, 2, 2, lt(col, .4));
  });
  part(g, s => { for (let i = 0; i < 12; i++) { const h = 2 + i * .5; for (let d = -h; d < h; d++) { box(s, 28 - i, Math.round(30 - i * .4 + d), 1, 1, d < 0 ? '#ffffff' : '#d4e2ea'); if (i < 9) box(s, 33 + i, Math.round(29 - i * .9 + d), 1, 1, d < -1 ? '#ffffff' : '#dbe7ee'); } } });
  part(g, (s, b) => { b(27, 31, 8, 5, '#f0609a'); b(27, 31, 8, 1, '#ffb0d0'); b(27, 34, 8, 1, '#c83a74'); }); return g.canvas;
}

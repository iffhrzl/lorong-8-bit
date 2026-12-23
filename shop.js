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
// A loaf in a clear bag, with two slices showing at the front
function loaf() {
  const g = sheet(50, 38), b = (...a) => box(g, ...a);
  part(g, s => { for (let y = 0; y < 24; y++) for (let x = 0; x < 34; x++) { const top = 5 - Math.round(Math.sin((x % 9) / 9 * 3.14) * 2); if (y < top) continue; box(s, 12 + x, 6 + y, 1, 1, y < top + 3 ? '#f0a050' : toneOf('#d07a34', .5 - y / 16 - (x % 9 === 0 ? .5 : 0))); } });
  part(g, s => { for (let y = 0; y < 25; y++) for (let x = 0; x < 21; x++) { const e = y < 9 ? Math.abs(x - 10) > 10 - (y < 2 ? 3 - y : 0) : Math.abs(x - 10) > 9; if (e) continue; const crust = y < 2 || y > 22 || Math.abs(x - 10) > (y < 9 ? 8 : 7); box(s, 4 + x, 9 + y, 1, 1, crust ? '#c87834' : hash(x, y) > .82 ? '#f0cf90' : '#fbe4b4'); } });
  b(30, 13, 13, 10, '#e8503a'); b(30, 13, 13, 1, '#ffa08a'); tiny(g, 'ROT', 37, 15, '#ffffff'); for (let i = 0; i < 4; i++) b(26 + i * 6, 9, 3, 1, '#fff0d0'); part(g, (s, q) => { q(44, 17, 4, 5, '#d8eef4'); q(47, 14, 2, 11, '#c4e0ea'); q(44, 18, 2, 3, '#4a98d0'); }); return g.canvas;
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
const heap = (cols, r, green) => { const g = sheet(44, 36); for (const [x, y, k] of [[14, 16, 0], [28, 15, 1], [9, 26, 1], [21, 27, 2], [34, 26, 0]]) part(g, s => { lump(s, x, y, r, r - 1, cols[k % cols.length], .3, x); box(s, x - 4, y - 4, 3, 1, '#ffffffcc'); if (green) { box(s, x - 2, y - r + 1, 5, 1, green); box(s, x, y - r - 1, 1, 3, green); } }); return g.canvas; };
function greens() { const g = sheet(42, 44); for (const [x, y, r, c] of [[13, 15, 9, '#4f9a3e'], [28, 14, 9, '#5fae48'], [20, 11, 10, '#6fbc52']]) part(g, s => { lump(s, x, y, r, r, c, .9, x); for (let i = -r + 2; i < r; i++) box(s, x, y + i, 1, 1, '#d8f0a8'); }); part(g, (s, b) => { for (const x of [13, 18, 23]) { for (let i = 0; i < 20; i++) b(x + Math.round((x - 18) * -i * .012), 21 + i, 5, 1, i > 16 ? '#c4d898' : '#eef6d4'); b(x + 1, 22, 1, 16, '#ffffff'); } b(11, 29, 19, 3, '#d8433f'); }); return g.canvas; }
function carrots() { const g = sheet(44, 44); for (const [x, a] of [[11, 1.75], [31, 1.35], [21, 1.57]]) { part(g, (s, b) => { for (let i = 0; i < 12; i++) b(x - 4 + (i * 5 % 9), 2 + i % 7, 2, 9, i % 2 ? '#4f9a3e' : '#7fc05a'); }, .7); part(g, s => { for (let i = 0; i < 29; i++) { const h = 5 * Math.pow(1 - i / 30, .6), X = x + Math.cos(a) * i; for (let d = -h; d < h; d++) box(s, Math.round(X + d), 11 + i, 1, 1, i % 7 === 5 && d < 1 ? '#c8601c' : toneOf('#f0842c', -d / h * .8)); } }); } return g.canvas; }
function bananas() { const g = sheet(50, 38); for (let k = 0; k < 3; k++) part(g, q => { const R = 31 - k * 6; for (let i = 0; i <= 60; i++) { const a = .42 + i / 60 * 2.05, X = 24 + Math.cos(a) * R * .8, Y = -2 + Math.sin(a) * R + k * 2, h = Math.min(4.2, 1.6 + Math.sin(i / 60 * 3.14) * 4); for (let d = -h; d < h; d += .5) box(q, Math.round(X + Math.cos(a) * d), Math.round(Y + Math.sin(a) * d), 1, 1, i > 57 ? '#5a3a24' : toneOf('#f6cc3a', -d / h * .85)); } }); part(g, (q, b) => { b(39, 3, 7, 9, '#a89838'); b(39, 3, 2, 9, '#d0c060'); b(39, 3, 7, 2, '#6b5a24'); }); return g.canvas; }
function potong(col, dots) { const g = sheet(24, 44), b = (...a) => box(g, ...a); part(g, (s, q) => { q(10, 28, 4, 14, '#e8c890'); q(10, 28, 1, 14, '#fbe4b8'); }); part(g, (s, q) => { for (let y = 0; y < 27; y++) for (let x = 0; x < 16; x++) q(4 + x, 3 + y, 1, 1, toneOf(col, x < 2 ? .5 : x < 5 ? .3 : x > 13 ? -.5 : 0)); specks(s, 14, 12, 16, 6, 11, dots, 9, 2); q(6, 5, 2, 9, '#ffffffaa'); }); b(4, 28, 3, 3, lt(col, .3)); return g.canvas; }
function cone() { const g = sheet(28, 46); part(g, s => { for (let y = 0; y < 23; y++) { const h = 9 * (1 - y / 24); for (let x = -h; x < h; x++) box(s, Math.round(14 + x), 21 + y, 1, 1, (x + y + 60 | 0) % 5 === 0 || (x - y + 60 | 0) % 5 === 0 ? '#b8742c' : '#e8ac5a'); } }); part(g, s => { lump(s, 14, 16, 11, 9, '#6b3a22', .4); specks(s, 14, 14, 14, 8, 6, ['#f6c94e', '#f08aa8', '#8fd0a0', '#ffffff'], 4, 2); }); part(g, s => { lump(s, 14, 6, 3, 3, '#e0303a'); }); return g.canvas; }
const lolly = () => { const g = sheet(22, 44); part(g, (s, b) => b(9, 30, 4, 12, '#e8c890')); part(g, s => { for (let y = 0; y < 28; y++) { const h = y < 4 ? 5 + y : 8; for (let x = -h; x < h; x++) box(s, 11 + x, 3 + y, 1, 1, toneOf(y < 10 ? '#e8404a' : y < 19 ? '#f8d050' : '#5fb84e', x < -5 ? .5 : Math.abs(x) === 3 ? -.3 : x > 5 ? -.4 : .1)); } box(s, 6, 7, 2, 10, '#ffffffbb'); }); return g.canvas; };
const cup2 = () => { const g = sheet(34, 34); part(g, s => { lump(s, 17, 11, 12, 9, '#fff0cc', .3); specks(s, 5, 17, 9, 8, 4, ['#8a5a30'], 6); }); part(g, s => { turned(s, 17, 14, 31, y => 13 - ((y - 14) / 5 | 0), y => y < 17 ? '#ffffff' : '#f08aa8'); tiny(s, 'AIS', 17, 21, '#ffffff'); }); part(g, (s, b) => { for (let i = 0; i < 10; i++) b(22 + i, 10 - i, 3, 2, '#e8c890'); }); return g.canvas; };
const sandwich = () => { const g = sheet(42, 32); for (const [y, c, h] of [[18, '#6b3a22', 8], [11, '#fff4dc', 8], [5, '#6b3a22', 7]]) part(g, s => { pill(s, 3, y, 36, h, 2, c); box(s, 5, y, 32, 2, lt(c, .3)); if (c === '#6b3a22') for (let i = 8; i < 36; i += 6) box(s, i, y + 3, 1, 1, '#2a1410'); }); return g.canvas; };

const GOODS_DRY = [
  { name: 'Serbuk kopi', price: 8.5, art: () => packet('#6b3a22', { text: 'KOPI', label: '#f6c94e', ink: '#4a2414', art: (g, b, x, y) => { b(x - 6, y - 3, 10, 7, '#ffffff'); b(x + 4, y - 2, 3, 4, '#ffffff'); b(x - 5, y - 3, 8, 2, '#3a1c12'); } }), text: 'Ground kopi, the strong kind. The whole shelf smells of it.' },
  { name: 'Gula', price: 2.85, art: () => packet('#eef2f8', { text: 'GULA', label: '#3a78c8', ink: '#ffffff', h: 36, art: (g, b, x, y) => { specks(g, 26, x, y, 9, 5, ['#ffffff', '#c4d0e0'], 8, 2); } }), text: 'One kilo of sugar. Uncle goes through one of these every three days.' },
  { name: 'Tepung', price: 3.2, art: () => packet('#f4e4c4', { text: 'TPG', label: '#d8433f', ink: '#ffffff', h: 38, art: (g, b, x, y) => { for (let i = 0; i < 4; i++) { b(x - 1, y - 6 + i * 3, 2, 2, '#d8a040'); b(x - 4, y - 5 + i * 3, 3, 2, '#e8b858'); b(x + 1, y - 5 + i * 3, 3, 2, '#e8b858'); } } }), text: 'Flour. Every kuih starts here.' },
  { name: 'Minyak masak', price: 6.9, art: () => flask('#f6c430', { cap: '#d8433f', pet: 1, text: 'OIL', ink: '#b85a10' }), text: 'Cooking oil. Heavy. Hold the basket with two hands.' },
  { name: 'Kicap manis', price: 4.5, art: () => flask('#2a1414', { cap: '#f2b632', label: '#f2b632', text: 'KCP', ink: '#2a1414' }), text: 'Sweet soy sauce. Good on eggs, rice, and honestly everything.' },
  { name: 'Sardin', price: 5.2, art: () => tinned('#d8302e', { h: 24, art: (g, b) => { b(4, 14, 20, 5, '#f6c94e'); for (let i = 0; i < 10; i++) b(8 + i, 16 - (i > 2 && i < 8 ? 1 : 0), 1, i > 2 && i < 8 ? 3 : 1, '#5f8fb0'); b(18, 15, 2, 3, '#5f8fb0'); }, text: 'IKAN' }), text: 'Sardines in tomato sauce. Dinner in five minutes.' },
  { name: 'Teh uncang', price: 4.8, art: () => carton3('#e8963a', 26, 24, { text: 'TEH', ink: '#8a3a10', art: (g, b, x, y) => { b(x - 4, y - 1, 8, 7, '#ffffff'); b(x - 3, y + 2, 6, 3, '#a5602c'); b(x, y - 6, 1, 5, '#ffffff'); } }), text: 'A box of tea bags. Uncle must never find out.' },
  { name: 'Garam', price: 1.2, art: () => packet('#7fc4dc', { text: 'GRM', w: 24, h: 32, ink: '#2f6f90', art: (g, b, x, y) => b(x - 4, y - 2, 8, 5, '#ffffff') }), text: 'Salt. You will use it for the next ten years.' },
];
const GOODS_PANTRY = [
  { name: 'Roti', price: 3.8, art: loaf, text: 'White bread, still soft. For roti bakar, of course.' },
  { name: 'Telur', price: 6.5, art: () => eggBox(), text: 'Eggs. Put them on top. On TOP.' },
  { name: 'Mee segera', price: 4.2, art: () => packet('#e8402a', { text: 'MEE', w: 34, h: 32, label: '#f8d048', art: (g, b, x, y) => { oval(g, x, y + 1, 10, 4, '#fffaf0'); for (let i = -8; i < 8; i++) b(x + i, y + Math.round(Math.sin(i) * 1.2), 1, 2, '#f0b040'); } }), text: 'Instant noodles. Every student\'s best friend.' },
  { name: 'Kaya', price: 5.5, art: () => jarOf('#8fae3e', { cap: '#e8a03a', text: 'KAYA' }), text: 'Pandan kaya. It never lasts until the date on the lid.' },
  { name: 'Biskut', price: 3.9, art: () => tinned('#4a78b8', { h: 25, art: (g, b) => { oval(g, 14, 15, 7, 4, '#f0d090'); oval(g, 14, 15, 5, 3, '#e0b060'); for (const x of [11, 14, 17]) b(x, 15, 1, 1, '#8a5a28'); }, text: 'YUM' }), text: 'A tin of biscuits. In two months it will hold sewing things.' },
  { name: 'Sos cili', price: 3.6, art: () => flask('#d82a1e', { cap: '#5fae4a', text: 'CILI', ink: '#d82a1e' }), text: 'Chilli sauce. The last drop always needs a slap.' },
  { name: 'Beras', price: 12, art: () => packet('#f0e2c0', { text: 'BERAS', w: 36, h: 42, label: '#3f8a4e', ink: '#ffffff', art: (g, b, x, y) => specks(g, 30, x, y, 11, 5, ['#ffffff', '#d8c498'], 5, 2) }), text: 'Rice. Two kilos. Your arm will remember this.' },
  { name: 'Sabun', price: 4.9, art: () => carton3('#8fd0e8', 28, 18, { text: 'SBN', ink: '#2f6fa0' }), text: 'Washing powder. Smells like a very clean aunty.' },
];
const GOODS_VEG = [
  { name: 'Cili padi', price: 2.5, art: chillies, text: 'Small but dangerous. Do not touch your eyes.' },
  { name: 'Tembikai', price: 6, art: melon, text: 'Watermelon, cut and ready. Sweet all the way to the white part.' },
  { name: 'Tomato', price: 3, art: () => heap(['#e8402a', '#d8301e', '#f05a34'], 8, '#4f9a3e'), text: 'Tomatoes. You press one gently, like you know what you are doing.' },
  { name: 'Sawi', price: 2.2, art: greens, text: 'Fresh sawi, tied with a red band.' },
  { name: 'Lobak', price: 2.4, art: carrots, text: 'Carrots with their hair still on.' },
  { name: 'Bawang', price: 2.8, art: () => heap(['#a8487a', '#c8608a', '#8a3a68'], 7, '#d8b070'), text: 'Red onions. You feel emotional already.' },
  { name: 'Limau', price: 1.9, art: () => heap(['#5fae3a', '#7fc84a', '#4f9a30'], 7), text: 'Little limes. Teh O ais limau, coming up.' },
  { name: 'Pisang', price: 4, art: bananas, text: 'Bananas. One day green, one day perfect, one day kuih.' },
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
const twoRows = (list, cols, first, gap) => list.map((d, i) => ({ ...d, mid: first + (i % cols) * gap, base: 80 + (i / cols | 0) * 88 }));
function shopRack(g, frame, inside, items) {
  box(g, 0, 0, ZW, ZH, frame); box(g, 0, 0, ZW, 2, lt(frame, .5)); box(g, 0, 0, 3, ZH, lt(frame, .3)); box(g, ZW - 3, 0, 3, ZH, dk(frame, .25)); box(g, 7, 7, ZW - 14, ZH - 12, OUT); box(g, 8, 8, ZW - 16, ZH - 14, inside);
  for (let y = 12; y < ZH - 8; y += 9) for (let x = 13; x < ZW - 12; x += 9) box(g, x, y, 2, 2, dk(inside, .16));
  for (const y of [80, 168]) { g.fillStyle = '#1c142844'; g.fillRect(8, y - 6, ZW - 16, 6); box(g, 6, y, ZW - 12, 11, OUT); box(g, 7, y + 1, ZW - 14, 9, '#fbf3e4'); box(g, 7, y + 1, ZW - 14, 2, '#ffffff'); box(g, 7, y + 8, ZW - 14, 2, '#d8c8b0'); } for (const d of items) tag(g, d.mid, d.base + 1, d.price);
}
Object.assign(ZOOMS, {
  dry: { title: 'Dry goods', text: 'Kopi, sugar, flour, sauces. Tap something to pick it up.', done: 'Step back', items: twoRows(GOODS_DRY, 4, 35, 57), back(g) { shopRack(g, '#5a8fa0', '#a8ccd4', this.items); } },
  pantry: { title: 'Bread, eggs and more', text: 'The shelf everybody comes for.', done: 'Step back', items: twoRows(GOODS_PANTRY, 4, 35, 57), back(g) { shopRack(g, '#5a8fa0', '#f0dcb0', this.items); } },
  veg: { title: 'Fruit and vegetables', text: 'Came in this morning, Mak Cik says.', done: 'Step back', items: twoRows(GOODS_VEG, 4, 35, 57), back(g) {
    planks(g, 0, 0, ZW, ZH, '#8a5a34', 5); for (const y of [80, 168]) for (let i = 0; i < 4; i++) { const x = 7 + i * 57; box(g, x, y - 34, 55, 45, OUT); box(g, x + 1, y - 33, 53, 43, '#5a3820'); box(g, x + 1, y - 33, 53, 4, '#d8a468'); for (let k = 0; k < 9; k++) box(g, x + 4 + k * 5, y - 6 + k % 2, 6, 4, k % 2 ? '#e8d090' : '#d0b468'); box(g, x + 1, y, 53, 10, '#c08a4c'); box(g, x + 1, y, 53, 1, '#f0c890'); box(g, x + 1, y + 5, 53, 1, '#8a5a30'); } for (const d of this.items) tag(g, d.mid, d.base + 1, d.price);
  } },
  freezer: { title: 'Freezer', text: 'Ice cream in every colour. Choose fast, the lid is open.', done: 'Close the lid', cold: 1, items: twoRows(GOODS_ICE, 3, 44, 76), back(g) {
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

// Kedai Bunga: the flowers, the bouquets you put together, and the furniture in the shop.

/* ---------- Drawing round and long things ---------- */

// How bright a spot on a rounded surface is, with the light coming from the top left
const glow = (nx, ny) => nx * -.5 + ny * -.62 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * .55 - .28;
// A colour in seven steps from shine to shadow. The dither keeps the steps from looking like stripes.
let shineTo = '#fff3cf';            // hair shines brown, everything else shines warm white
function shadeOf(c, v, x, y) { v += (x + y & 1 ? .05 : -.05); return v > .56 ? mix(c, shineTo, .46) : v > .4 ? mix(c, shineTo, .26) : v > .18 ? mix(c, shineTo, .1) : v > -.12 ? c : v > -.36 ? dk(c, .16) : v > -.6 ? dk(c, .32) : dk(c, .46); }
// Something round: skin(x, y) can change its colour from spot to spot
function orb(g, cx, cy, rx, ry, c, skin) {
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .35)) ** 2))); for (let x = -w; x < w; x++) box(g, Math.round(cx + x), Math.round(cy + y), 1, 1, shadeOf(skin ? skin(x, y) || c : c, glow((x + .5) / rx, y / ry), Math.round(cx + x), Math.round(cy + y))); }
}
// Something long: it starts at x, y, points along ang, bends by curve, and is rad(t) thick from one end to the other
function tube(g, x, y, ang, len, rad, c, curve = 0, skin) {
  const seen = new Map(); let a = ang, px = x, py = y;
  for (let i = 0; i <= len * 2; i++) {
    const t = i / (len * 2), h = rad(t), nx = -Math.sin(a), ny = Math.cos(a), end = t < .08 ? (t - .08) * 7 : t > .92 ? (t - .92) * 7 : 0;
    for (let d = -h; d <= h; d += .5) { const u = d / (h + .01), X = Math.round(px + nx * d), Y = Math.round(py + ny * d), k = X * 999 + Y; if (seen.has(k) && Math.abs(seen.get(k)) <= Math.abs(u)) continue; seen.set(k, u); box(g, X, Y, 1, 1, shadeOf(skin ? skin(t, u) || c : c, glow(nx * u + Math.cos(a) * end, ny * u + Math.sin(a) * end), X, Y)); }
    a += curve / (len * 2); px += Math.cos(a) * .5; py += Math.sin(a) * .5;
  }
  return [px, py, a];
}
// One leaf or petal, from its base outwards
function blade(g, x, y, ang, len, w, c, o = {}) {
  part(g, s => { const C = Math.cos(ang), S = Math.sin(ang); for (let i = 0; i <= len; i += .5) { const t = i / len, h = w * Math.pow(Math.sin(Math.min(1, t * (o.tip || .96) + .04) * Math.PI), o.round || .7), b = (o.bend || 0) * Math.sin(t * 1.6); for (let d = -h; d <= h; d += .5) { const X = Math.round(x + C * i - S * (d + b)), Y = Math.round(y + S * i + C * (d + b)), v = d / (h + .1); box(s, X, Y, 1, 1, Math.abs(d) < .6 && t < .86 && o.vein !== 0 ? o.vein || dk(c, .2) : o.veins && (Math.round(i + Math.abs(d)) % 5 === 0) ? dk(c, .16) : t < .26 && o.base ? o.base : v * (C > 0 ? 1 : -1) < -.3 ? lt(c, .22) : v * (C > 0 ? 1 : -1) > .45 ? dk(c, .18) : c); } } }, o.edge || .82);
}

/* ---------- Flowers up close ---------- */

const TAU = Math.PI * 2;
const ring = (g, cx, cy, n, r, w, c, turnBy, o) => { for (let i = 0; i < n; i++) { const a = turnBy + i / n * TAU; blade(g, cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, a, r, w, c, o); } };
function rose(g, cx, cy, R, c) {
  part(g, s => { for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) {
    const d = Math.hypot(x, y * 1.06), a = Math.atan2(y, x), edge = R * (1 + .07 * Math.cos(a * 5 + .6)); if (d > edge) continue;
    // the petals wind out from the middle, with a dark line where each one tucks under the next
    const q = d / 3.9 + a / TAU + Math.sin(a * 3 + d * .5) * .16, f = q - Math.floor(q), v = glow(x / (R + 1), y / (R + 1));
    box(s, cx + x, cy + y, 1, 1, d < 1.6 ? dk(c, .5) : f < .24 ? dk(c, .42) : f > .78 ? lt(shadeOf(c, v, x, y), .2) : shadeOf(c, v - (d < 5 ? .22 : 0), x, y));
  } });
}
// Every flower in the shop. h is how far it reaches above the middle of the picture, for the tall ones.
const FLOWERS = {
  matahari: { name: 'Sunflower', price: 4.5, col: '#ffc21c', mid: '#6b3a1c', draw(g) { ring(g, 22, 22, 11, 19, 4, '#e8920c', .12, { vein: '#b8640a', tip: .98 }); ring(g, 22, 22, 11, 17.5, 3.9, '#ffc81e', .4, { vein: '#f0a010' }); part(g, s => { orb(s, 22, 22, 7, 7, '#7a4420'); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34) * 6; box(s, Math.round(22 + Math.cos(a) * r), Math.round(22 + Math.sin(a) * r), 1, 1, i > 20 ? '#c98a3a' : i > 9 ? '#3e2010' : '#a8b03c'); } }); } },
  mawar: { name: 'Pink rose', price: 5, col: '#f27a9c', mid: '#c8446c', draw(g) { rose(g, 22, 22, 14, '#f27a9c'); } },
  merah: { name: 'Red rose', price: 5, col: '#cf2338', mid: '#7a1428', draw(g) { rose(g, 22, 22, 14, '#d02a3c'); } },
  tulip: { name: 'Tulip', price: 6, col: '#f0568a', mid: '#ffd0dc', draw(g) { const c = '#ee4f84'; blade(g, 18, 34, -1.86, 27, 5.6, dk(c, .16), { vein: dk(c, .4), round: .55 }); blade(g, 26, 34, -1.28, 27, 5.6, dk(c, .1), { vein: dk(c, .4), round: .55 }); part(g, s => { for (let y = 0; y < 23; y++) { const t = y / 22, h = 8.6 * Math.pow(Math.sin(Math.min(1, .16 + t * .74) * Math.PI), .6); for (let x = -h; x < h; x++) box(s, Math.round(22 + x), 11 + y, 1, 1, Math.abs(x) < 1 && y > 4 && y < 18 ? dk(c, .2) : Math.abs(x) > h - 2 && y > 5 && x > 0 ? dk(c, .2) : shadeOf(c, glow(x / 10, (y - 11) / 13) + .05, x | 0, y)); } }); } },
  lavender: { name: 'Lavender', price: 3.5, col: '#9a72d8', mid: '#6a44a8', tall: 12, draw(g) { for (const [x0, top, lean] of [[14, 12, -.16], [31, 9, .14], [22, 1, 0]]) { part(g, (s, b) => { for (let y = top + 4; y < 50; y++) b(Math.round(x0 + lean * (50 - y) - (x0 - 22) * (y - top) / 90), y, 2, 1, y % 6 ? '#3f8a44' : '#66b058'); }, .5); for (let r = 0; r < 8; r++) for (const s of [1, -1, 0]) part(g, q => { const y = top + r * 3.7 + (s ? 1 : 0), w = Math.min(3.4, 1.2 + r * .45), x = x0 + lean * (50 - y) - (x0 - 22) * (y - top) / 90 + 1; orb(q, x + s * w, y, 2, 2, ['#a47ce0', '#8458c4', '#c4a4f4'][(r + s + 3) % 3]); }, .62); } } },
  lili: { name: 'Lily', price: 6.5, col: '#ffffff', mid: '#f0a040', draw(g) { const o = { vein: '#c4d8a4', base: '#dfecc0', tip: .985, round: .85, edge: .74 }; ring(g, 22, 22, 3, 19, 4.6, '#e9ebf2', -.52, o); ring(g, 22, 22, 3, 19, 5, '#fdfdff', .52, o); part(g, s => { for (let i = 0; i < 6; i++) { const a = -2.7 + i * .46; for (let k = 2; k < 9; k++) box(s, Math.round(22 + Math.cos(a) * k), Math.round(22 + Math.sin(a) * k), 1, 1, '#a9c46a'); box(s, Math.round(22 + Math.cos(a) * 9) - 1, Math.round(22 + Math.sin(a) * 9) - 1, 3, 2, i % 2 ? '#d8702a' : '#a8481c'); } orb(s, 22, 22, 2, 2, '#9ac45a'); }, .5); } },
  raya: { name: 'Bunga raya', price: 3, col: '#e8302e', mid: '#ffd23e', draw(g) { ring(g, 22, 23, 5, 16, 7.4, '#e63330', -1.2, { vein: '#a81428', veins: 1, base: '#7a1024', round: .5, tip: .9 }); part(g, s => { for (let i = 0; i < 17; i++) { const x = Math.round(22 + i * .62), y = Math.round(23 - i * .92); box(s, x, y, 2, 2, i < 5 ? '#c8283a' : '#ffe08a'); if (i > 8) for (const [a, b] of [[-2, 0], [2, 1], [0, -2]]) box(s, x + a, y + b, 2, 1, (i + a) % 2 ? '#ffc21c' : '#fff0b0'); } }, .6); } },
  orkid: { name: 'Orchid', price: 5.5, col: '#c850b8', mid: '#ffe27a', draw(g) { const c = '#cf62c4'; for (const a of [-1.57, .75, 2.39]) blade(g, 22, 22, a, 16, 4.2, lt(c, .3), { vein: '#a83a9c', round: .7 }); for (const a of [-.25, 3.39]) blade(g, 22, 22, a, 17, 8, c, { vein: '#9a2f90', veins: 1, round: .5 }); part(g, s => { orb(s, 22, 27, 5, 5, '#8a1f80'); box(s, 19, 24, 6, 2, '#ffe27a'); box(s, 20, 26, 1, 3, '#ffe27a'); box(s, 23, 26, 1, 3, '#ffe27a'); orb(s, 22, 21, 2, 2, '#ffffff'); }); } },
  daisi: { name: 'Daisy', price: 2.5, col: '#ffffff', mid: '#ffc21c', draw(g) { for (const [x, y, r] of [[13, 14, 9], [32, 17, 9], [20, 31, 10]]) { ring(g, x, y, 11, r, 1.9, '#ffffff', x, { vein: 0, edge: .6 }); part(g, s => { orb(s, x, y, 4, 4, '#ffbf1e'); specks(s, 7, x, y, 2, 2, ['#e08a10', '#fff0a0'], x); }); } } },
  melur: { name: 'Jasmine', price: 2, col: '#fffdf0', mid: '#cfe08a', draw(g) { for (const [x, y, a] of [[8, 32, 2.6], [36, 30, .5], [22, 8, -1.4]]) blade(g, 22, 22, a, 18, 4.4, '#4f9a48', { veins: 1 }); for (const [x, y] of [[13, 14], [31, 13], [22, 24], [12, 31], [33, 31]]) { ring(g, x, y, 5, 8, 2.9, '#fffdf4', x * .7, { vein: '#e4e4c8', round: .6, edge: .7 }); part(g, s => orb(s, x, y, 2, 2, '#d8d874'), .4); } } },
};
const KINDS = Object.keys(FLOWERS);
const bloomArt = {}, bloom = k => bloomArt[k] ||= (() => { const g = sheet(44, 52); FLOWERS[k].draw(g); return g.canvas; })();

/* ---------- Bouquets ---------- */

const PAPERS = [['Cream', '#f4e8cc'], ['Pink', '#f4b4c6'], ['Kraft', '#c99a66'], ['Mint', '#a4d6c2'], ['Lilac', '#c6b2e6']];
const RIBBONS = [['pink', '#e0668c'], ['brown', '#a5603c'], ['red', '#cf2e3c'], ['green', '#3f9a62'], ['gold', '#e0a83a']];
const WRAP_PRICE = 3, MOST = 9;
const PLACED = [[62, 60], [40, 64], [85, 63], [50, 40], [75, 38], [62, 82], [28, 44], [97, 43], [62, 22]];
// The two folds of paper in front. Together they leave a V that the flowers look out of.
const bouquetArt = (() => {
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  const fill = (s, P, col, fold) => { for (let y = 0; y < 170; y++) for (let x = 0; x < 124; x++) if (inPoly(x + .5, y + .5, P)) box(s, x, y, 1, 1, fold(x, y, col)); };
  return b => {
    const g = sheet(124, 168), [, P] = PAPERS[b.paper], [, R] = RIBBONS[b.ribbon];
    // the back sheet, with a wavy top
    part(g, s => fill(s, [[54, 128], [9, 58], [14, 42], [30, 30], [40, 34], [54, 22], [66, 28], [80, 22], [92, 33], [104, 32], [114, 46], [115, 58], [70, 128]], dk(P, .13), (x, y, c) => (x * 3 + y) % 37 < 2 ? dk(c, .16) : x + y * .3 < 50 ? lt(c, .12) : c));
    const n = b.stems.length, full = Math.min(1, n / 5);
    for (const [x, y, a, l] of [[36, 84, -2.5, 30], [88, 84, -.64, 30], [48, 72, -2.1, 40], [78, 72, -1.04, 40], [62, 60, -1.75, 44], [66, 60, -1.3, 42]].slice(0, 2 + Math.round(full * 4))) blade(g, x, y, a, l, 5, y > 80 ? '#3f8a44' : '#57a650', { veins: 1, bend: 3 });
    if (n) part(g, (s, q) => { for (let i = 0; i < Math.max(4, n); i++) { const [x, y] = PLACED[i % 9]; for (let k = 0; k < 60; k++) { const t = k / 60, X = Math.round(x + (62 - x) * t), Y = Math.round(y + 6 + (124 - y) * t); q(X, Y, 3, 2, i % 2 ? '#2f7a3e' : '#4f9a48'); } } }, .5);
    b.stems.map((k, i) => ({ k, i, x: PLACED[i][0], y: PLACED[i][1] - (FLOWERS[k].tall || 0) })).sort((p, q) => PLACED[p.i][1] - PLACED[q.i][1]).forEach(p => g.drawImage(bloom(p.k), p.x - 22, p.y - 22));
    const crease = d => (x, y, c) => { const k = (x - 62) / (y - 176) * 60 | 0; return k % 9 === d ? dk(c, .13) : x < 40 && d === 1 ? lt(c, .3) : (y > 126 ? dk(c, .06) : c); };
    part(g, s => { fill(s, [[112, 54], [122, 60], [76, 130], [84, 158], [74, 164], [58, 160], [50, 128], [58, 104]], P, crease(3)); });
    part(g, s => { fill(s, [[12, 54], [2, 60], [48, 130], [40, 156], [52, 163], [66, 160], [73, 128], [78, 114]], lt(P, .16), crease(1)); });
    part(g, (s, q) => { for (let i = 0; i < 6; i++) q(48 + i * 5, 158, 4, 8 - i % 2 * 2, i % 2 ? '#2f7a3e' : '#4f9a48'); });
    // the bow
    part(g, (s, q) => { for (let i = 0; i < 24; i++) { q(56 - (i * .5 | 0), 131 + i, 6, 1, i % 7 === 6 ? dk(R, .1) : R); q(63 + (i * .45 | 0), 131 + i, 6, 1, i < 4 ? dk(R, .25) : dk(R, .08)); } });
    for (const d of [-1, 1]) part(g, (s, q) => { for (let i = 0; i < 21; i++) { const h = 2 + Math.sin(Math.min(1, i / 17) * 2.3) * 7; for (let k = -h; k < h; k++) q(62 + d * (i + 2), Math.round(128 + k + i * .06), 1, 1, i > 7 && i < 16 && Math.abs(k) < h - 4 ? dk(R, .34) : k < -h + 3 ? lt(R, .34) : k > h - 3 ? dk(R, .2) : R); } });
    part(g, s => { pill(s, 57, 122, 11, 12, 2, R); box(s, 59, 123, 6, 2, lt(R, .5)); }); return g.canvas;
  };
})();

// A flower as small as it looks across the room, about seven dots wide
function dotBloom(g, x, y, k) {
  const { col: c, mid: m } = FLOWERS[k], b = (dx, dy, w, h, q) => box(g, Math.round(x) + dx, Math.round(y) + dy, w, h, q);
  if (k === 'lavender') { for (let i = 0; i < 4; i++) { b(-1 + i % 2, -7 + i * 2, 3, 2, i % 2 ? c : lt(c, .3)); b(1, -6 + i * 2, 1, 1, m); } return; }
  if (k === 'tulip') { b(-2, -3, 5, 5, c); b(-2, -4, 1, 1, c); b(0, -4, 1, 1, c); b(2, -4, 1, 1, c); b(-2, -3, 1, 4, lt(c, .4)); b(2, -2, 1, 4, dk(c, .3)); return; }
  if (k === 'mawar' || k === 'merah') { b(-2, -3, 5, 6, c); b(-3, -2, 7, 4, c); b(-2, -2, 3, 1, lt(c, .4)); b(-1, 0, 3, 1, m); b(1, -1, 1, 2, m); b(3, 0, 1, 2, dk(c, .3)); return; }
  if (k === 'matahari') { b(-3, -1, 7, 3, c); b(-1, -3, 3, 7, c); b(-2, -2, 5, 5, dk(c, .12)); b(-1, -1, 3, 3, m); b(-1, -1, 1, 1, lt(m, .3)); return; }
  if (k === 'melur') { for (const [a, d] of [[-3, -2], [1, -3], [-1, 1], [3, 0]]) { b(a, d, 3, 3, c); b(a + 1, d + 1, 1, 1, m); } return; }
  b(-3, -1, 3, 3, c); b(1, -1, 3, 3, dk(c, .08)); b(-1, -3, 3, 3, lt(c, .3)); b(-1, 1, 3, 3, dk(c, .14)); b(-1, -1, 3, 3, c); b(0, 0, 1, 1, m); b(0, -1, 1, 1, m);
}
// What you carry in your hand
function handBunch(b) {
  const g = sheet(24, 30), [, P] = PAPERS[b.paper], [, R] = RIBBONS[b.ribbon]; part(g, (s, q) => { for (let i = 0; i < 6; i++) q(4 + i * 3, 5 + i % 2 * 3, 3, 8, i % 2 ? '#4f9a48' : '#2f7a3e'); });
  b.stems.slice(0, 7).forEach((k, i) => part(g, s => dotBloom(s, [12, 6, 18, 9, 15, 5, 19][i], [10, 11, 11, 6, 6, 6, 7][i], k), .6));
  part(g, (s, q) => { for (let y = 0; y < 14; y++) { const h = y < 9 ? 9 - y * .8 : 2 + (y - 9) * .6; q(Math.round(12 - h), 14 + y, Math.round(h * 2), 1, y % 5 === 4 ? dk(P, .12) : P); } q(8, 22, 8, 2, R); q(6, 21, 3, 3, R); q(15, 21, 3, 3, R); }); return g.canvas;
}
// Standing in a vase on a table
function vaseOf(b) { const g = sheet(34, 46); part(g, (s, q) => { for (let i = 0; i < 8; i++) q(8 + i * 2, 12 + i % 3 * 3, 2, 18, i % 2 ? '#4f9a48' : '#2f7a3e'); for (const x of [4, 26]) q(x, 14, 5, 3, '#57a650'); }); b.stems.forEach((k, i) => part(g, s => dotBloom(s, [17, 9, 25, 12, 22, 17, 6, 28, 17][i], [15, 16, 16, 9, 9, 21, 10, 10, 5][i], k), .6)); part(g, s => { turned(s, 17, 26, 43, y => y < 29 ? 6 : Math.round(6 + Math.sin((y - 29) / 14 * 2.6) * 4), y => y === 34 || y === 38 ? '#ffffff' : '#5f9fc4'); }); return g.canvas; }
// The jasmine garland for Aunty Devi
function garland() { const g = sheet(22, 24); part(g, s => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, x = 11 + Math.cos(a) * 7, y = 10 + Math.sin(a) * 8; box(s, Math.round(x) - 1, Math.round(y) - 1, 3, 3, i % 6 === 0 ? '#f08a2a' : i % 2 ? '#ffffff' : '#f0f0d8'); } box(s, 9, 18, 5, 4, '#d8303a'); box(s, 10, 21, 3, 2, '#f6c94e'); }); return g.canvas; }
// Kak Melur's three deliveries: who gets what
const ORDERS = {
  devi: { who: 'Aunty Devi', art: garland },
  aina: { who: 'Kak Aina', art: () => handBunch({ stems: ['matahari', 'matahari', 'matahari', 'daisi', 'daisi'], paper: 3, ribbon: 1 }) },
  makcik: { who: 'Mak Cik', art: () => handBunch({ stems: ['orkid', 'mawar', 'orkid', 'melur', 'mawar'], paper: 0, ribbon: 2 }) },
};

// The three flowers Nek Som asks for. You choose the rest.
const WISH = ['matahari', 'mawar', 'lavender'];

/* ---------- Furniture for the shop ---------- */

// A zinc bucket or clay pot with one kind of flower in it. 22 wide, 34 tall.
function bucket(g, x, y, k, tin = 1, seed = 0) {
  const c = tin ? '#a9b8c8' : '#c4704a';
  for (let i = 0; i < 5; i++) box(g, x + 4 + i * 3, y + 9 + (i + seed) % 3 * 2, 2, 14, i % 2 ? '#3f8a44' : '#5fae50');
  for (const [a, d] of [[4, 11], [18, 10], [11, 6], [7, 15], [15, 15], [2, 6], [20, 5]]) dotBloom(g, x + a, y + d + (a + seed) % 2, k);
  for (let j = 0; j < 14; j++) { const o = j / 5 | 0; box(g, x + 2 + o, y + 19 + j, 18 - o * 2, 1, j < 2 ? lt(c, .5) : c); box(g, x + 3 + o, y + 19 + j, 3, 1, lt(c, .36)); box(g, x + 16 - o, y + 19 + j, 3, 1, dk(c, .24)); } box(g, x + 2, y + 21, 18, 1, dk(c, .22)); if (tin) box(g, x + 3, y + 27, 16, 1, dk(c, .14));
}
// Two wide steps full of buckets
function flowerWall() {
  const g = sheet(236, 98), w = '#b0794c', b = (...a) => box(g, ...a);
  b(3, 32, 230, 10, lt(w, .25)); b(3, 32, 230, 1, lt(w, .6)); b(3, 42, 230, 27, dk(w, .1)); b(3, 42, 230, 2, dk(w, .4)); for (let i = 0; i < 230; i += 23) b(3 + i, 44, 1, 18, dk(w, .3));
  b(3, 68, 230, 9, lt(w, .3)); b(3, 68, 230, 1, lt(w, .65)); b(3, 77, 230, 17, w); b(3, 77, 230, 2, dk(w, .35)); for (let i = 0; i < 230; i += 23) b(3 + i, 79, 1, 15, dk(w, .26)); b(3, 92, 230, 2, dk(w, .45));
  const back = ['lavender', 'lili', 'matahari', 'merah', 'tulip', 'orkid', 'lavender', 'daisi', 'mawar'], front = ['mawar', 'daisi', 'raya', 'melur', 'matahari', 'lili', 'tulip', 'raya', 'orkid'];
  back.forEach((k, i) => bucket(g, 7 + i * 25, 6, k, i % 3, i)); front.forEach((k, i) => { bucket(g, 7 + i * 25, 41, k, (i + 1) % 3, i + 2); b(11 + i * 25, 80, 14, 8, '#fff6d0'); b(11 + i * 25, 80, 14, 1, '#ffffff'); b(13 + i * 25, 82, 9, 1, '#b8323a'); b(13 + i * 25, 85, 6, 1, '#a59a8a'); });
  return finish(g, .05, .14, .82);
}
function flowerCounter() {
  const g = sheet(164, 50), b = (...a) => box(g, ...a); slab(g, 2, 20, 160, 9, 19, '#5f9a6e', '#fbf3e4'); for (let i = 6; i < 158; i += 19) { b(i, 32, 16, 11, '#4a8259'); b(i, 32, 16, 1, '#9ccfa4'); oval(g, i + 8, 38, 2, 2, '#f4b4c6'); b(i + 7, 37, 2, 1, '#ffffff'); }
  // a sheet of paper with a half made bouquet, scissors, ribbons, the till, and a vase
  b(16, 19, 34, 9, '#f4b4c6'); b(16, 19, 34, 1, '#fbdce4'); for (let i = 0; i < 9; i++) b(20 + i * 2, 21 + i % 3, 14, 1, i % 2 ? '#3f8a44' : '#5fae50'); for (const [x, y, k] of [[21, 20, 'mawar'], [22, 25, 'daisi'], [28, 18, 'matahari'], [28, 24, 'mawar']]) dotBloom(g, x, y, k);
  for (const [x, c] of [[56, '#cf2e3c'], [66, '#e0a83a'], [76, '#7a62b4']]) { oval(g, x + 4, 22, 5, 4, dk(c, .3)); oval(g, x + 4, 20, 5, 4, c); oval(g, x + 4, 20, 2, 2, '#fbf3e4'); } b(88, 23, 10, 1, '#c4ccd8'); b(88, 25, 10, 1, '#c4ccd8'); b(97, 21, 4, 3, '#d8433f'); b(97, 25, 4, 3, '#d8433f');
  b(108, 13, 24, 12, '#4a4a66'); b(108, 13, 24, 1, '#7a7a98'); b(110, 15, 12, 4, '#a9d8a0'); for (let i = 0; i < 6; i++) b(123 + i % 3 * 3, 15 + (i / 3 | 0) * 4, 2, 2, '#f3f0ea');
  for (let i = 0; i < 4; i++) b(142 + i * 3, 8, 1, 10, '#3f8a44'); for (const [x, y] of [[142, 6], [150, 7], [146, 3]]) dotBloom(g, x, y, 'orkid'); b(141, 14, 12, 12, '#7fc4dc'); b(141, 14, 12, 1, '#dff4fa'); b(142, 15, 2, 9, '#dff4fa');
  return finish(g, .05, .16);
}
// A round table with ready made bouquets
function bunchTable() {
  const g = sheet(96, 66), c = '#b0794c', b = (...a) => box(g, ...a); b(44, 42, 8, 18, dk(c, .3)); oval(g, 48, 60, 16, 4, dk(c, .4)); oval(g, 48, 45, 42, 13, dk(c, .3)); oval(g, 48, 41, 42, 13, c); oval(g, 48, 40, 40, 12, '#fbf0ee'); for (let x = 7; x < 89; x++) { const y = Math.round(41 + 12 * Math.sqrt(1 - ((x - 48) / 42) ** 2)), q = (x - 7) % 9; b(x, y, 1, 9 - Math.abs(q - 4) / 2 | 0, q < 2 ? '#eccaca' : q < 6 ? '#fbf0ee' : '#f4dcdc'); }
  [[14, 6, { stems: ['matahari', 'daisi', 'matahari', 'daisi', 'daisi'], paper: 3, ribbon: 1 }], [37, 1, { stems: ['merah', 'melur', 'merah', 'merah', 'melur'], paper: 0, ribbon: 2 }], [60, 6, { stems: ['tulip', 'lavender', 'tulip', 'lavender', 'tulip'], paper: 4, ribbon: 0 }], [26, 17, { stems: ['mawar', 'lili', 'mawar', 'daisi', 'lili'], paper: 1, ribbon: 4 }], [49, 17, { stems: ['orkid', 'raya', 'orkid', 'melur', 'raya'], paper: 2, ribbon: 3 }]].forEach(([x, y, q]) => g.drawImage(handBunch(q), x, y)); return finish(g, .05, .14);
}
// A glass fridge that keeps the roses fresh
function flowerCooler() {
  const g = sheet(64, 92), b = (...a) => box(g, ...a); slab(g, 3, 3, 58, 9, 74, '#f0a8b8'); b(7, 15, 50, 10, '#fffaf4'); sign(g, 'SEGAR', 32, 16, '#c8446c'); b(7, 27, 50, 54, '#5a6a7a'); b(9, 29, 46, 50, '#d4eef2');
  for (const [r, L] of [[0, ['merah', 'lili']], [1, ['tulip', 'orkid']]]) { L.forEach((k, i) => bucket(g, 9 + i * 22, 25 + r * 25 - (r ? 1 : 3), k, 1, i + r)); b(9, 54 + r * 24, 46, 2, '#8ab8c8'); b(9, 54 + r * 24, 46, 1, '#ffffff'); } for (let i = 0; i < 36; i++) b(48 - (i >> 1), 31 + i, 2, 1, '#ffffff77'); b(31, 29, 2, 50, '#8a9aaa'); b(28, 48, 2, 12, '#ffffff'); b(34, 48, 2, 12, '#ffffff'); return finish(g, .06, .16);
}
// Little cactus pots and leafy things on a stand
function plantStand() {
  const g = sheet(92, 66), w = '#b0794c', b = (...a) => box(g, ...a); for (const x of [6, 82]) b(x, 30, 4, 33, dk(w, .3)); slab(g, 3, 44, 86, 7, 5, w); slab(g, 8, 20, 76, 6, 4, w);
  const p = (x, y, c) => { b(x, y, 12, 8, c); b(x - 1, y, 14, 2, lt(c, .3)); b(x + 9, y + 2, 3, 6, dk(c, .2)); };
  p(12, 14, '#c4704a'); pill(g, 14, 3, 8, 12, 3, '#4f9a5a'); b(16, 5, 1, 8, '#8fd08a'); b(20, 6, 1, 7, '#2f7a4a'); dotBloom(g, 18, 3, 'mawar'); p(32, 14, '#5f9fc4'); for (let i = 0; i < 7; i++) b(32 + i * 2, 4 + Math.abs(i - 3) * 2, 2, 11 - Math.abs(i - 3) * 2, i % 2 ? '#5fae6a' : '#8fd08a'); p(52, 14, '#f2c14a'); oval(g, 58, 9, 7, 6, '#6fb070'); for (let i = 0; i < 8; i++) b(53 + i * 5 % 12, 5 + i * 3 % 8, 1, 2, '#fbf3e4'); p(70, 14, '#e88aa0'); for (const [x, y] of [[70, 9], [76, 6], [81, 10], [75, 11]]) oval(g, x, y, 4, 3, y % 2 ? '#7fc45a' : '#4f9a48');
  for (const [x, c, k] of [[10, '#7a62b4', 'orkid'], [30, '#c4704a', 'daisi'], [50, '#fbf3e4', 'raya'], [70, '#5f9fc4', 'melur']]) { p(x, 38, c); oval(g, x + 6, 35, 8, 5, '#4f9a48'); oval(g, x + 4, 33, 5, 3, '#6fb85a'); dotBloom(g, x + 2, 33, k); dotBloom(g, x + 10, 34, k); dotBloom(g, x + 6, 30, k); } return finish(g, .05, .14);
}
// Buckets on a wooden trolley, for the pavement outside
function flowerCart(ks) { const g = sheet(54, 46), w = '#b0794c', b = (...a) => box(g, ...a); slab(g, 2, 27, 50, 7, 7, w); for (const x of [10, 43]) { oval(g, x, 41, 4, 4, '#4a3a3a'); oval(g, x, 41, 2, 2, '#c4ccd4'); } ks.forEach((k, i) => bucket(g, 4 + i * 23, 0, k, i % 2, i)); return finish(g, .06, .16); }

/* ---------- The table where you make a bouquet ---------- */

const CELL_W = 48, CELL_H = 37, bucketAt = i => [i < 5 ? 2 : ZW - CELL_W - 2, 2 + (i % 5) * CELL_H];
ZOOMS.stems = {
  back(g) {
    planks(g, 0, 0, ZW, ZH, '#d8a878', 7); box(g, 50, 0, 140, ZH, '#00000010');
    // paper offcuts, scissors and a spool on the table
    for (const [x, y, w, h, c] of [[58, 150, 26, 18, '#f4b4c6'], [160, 158, 22, 14, '#a4d6c2'], [66, 166, 20, 12, '#c6b2e6']]) { box(g, x + 1, y + 1, w, h, '#8a5a3a55'); box(g, x, y, w, h, c); box(g, x, y, w, 1, '#ffffff'); }
    part(g, (s, q) => { for (let i = 0; i < 16; i++) { q(160 + i, 14 + (i >> 1), 3, 2, '#dfe5ee'); q(160 + i, 22 - (i >> 1), 3, 2, '#b4becc'); } oval(s, 157, 13, 4, 3, '#d8433f'); oval(s, 157, 24, 4, 3, '#d8433f'); oval(s, 157, 13, 2, 1, '#d8a878'); oval(s, 157, 24, 2, 1, '#d8a878'); }); part(g, s => { oval(s, 68, 20, 9, 7, '#a83048'); oval(s, 68, 17, 9, 7, '#e0668c'); oval(s, 68, 17, 4, 3, '#fbf3e4'); oval(s, 68, 17, 2, 1, '#8a5a3a'); });
    KINDS.forEach((k, i) => {
      const [x, y] = bucketAt(i), c = i % 2 ? '#a9b8c8' : '#c4704a', f = FLOWERS[k]; box(g, x, y, CELL_W, CELL_H - 1, OUT); box(g, x + 1, y + 1, CELL_W - 2, CELL_H - 3, '#6b4630'); box(g, x + 1, y + 1, CELL_W - 2, 3, '#4a2e22');
      g.save(); g.beginPath(); g.rect(x + 1, y + 1, CELL_W - 2, CELL_H - 3); g.clip(); for (const [a, b] of [[2, 14], [35, 13], [10, 4], [28, 5]]) blade(g, x + a + 4, y + b + 14, -1.6 + (a - 18) * .02, 16, 4, '#4f9a48', { veins: 1 }); const im = bloom(k); g.drawImage(im, x + 2, y - 5 + (f.tall ? 6 : 0)); g.restore();
      for (let j = 0; j < 11; j++) { const o = j >> 2; box(g, x + 5 + o, y + CELL_H - 13 + j, CELL_W - 10 - o * 2, 1, j ? j < 3 ? lt(c, .45) : c : OUT); box(g, x + 7 + o, y + CELL_H - 11 + j, 4, 1, lt(c, .35)); } tag(g, x + (CELL_W >> 1), y + CELL_H - 11, f.price);
    });
  },
};

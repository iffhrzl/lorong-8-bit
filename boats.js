// The boats: planked wooden hulls seen from the side and a little above, and everything that goes on board.

const TIMBER = '#a8683c', TIMBER2 = '#8f7355', ROPE = '#d8c49a';

/* ---------- The hull ---------- */

// W long, D is how much deck you can see, H is how tall the side is. The bow points right.
// paint colours the top planks. It returns where the deck is, so things can be put on it.
function hull(g, x0, y0, W, D, H, c, o = {}) {
  const far = t => y0 + (t < .5 ? -Math.sin(t * Math.PI) * 2 : -2 + Math.pow((t - .5) / .5, 2.2) * (D * .42)), near = t => y0 + D + (t < .04 ? -2 : 0) - (t < .5 ? 0 : Math.pow((t - .5) / .5, 2) * (D * .52)), low = t => near(t) + H * (t < .1 ? .72 + t * 2.8 : t < .55 ? 1 : 1 - Math.pow((t - .55) / .45, 2.6) * .86);
  const deck = lt(c, .2), P = (x, y, w, h, q) => box(g, Math.round(x), Math.round(y), w, h, q);
  for (let i = 0; i < W; i++) {
    const t = i / (W - 1), x = x0 + i, f = Math.round(far(t)), n = Math.round(near(t)), l = Math.round(low(t));
    // inside: the far wall with its ribs, then the floor boards
    const wall = Math.min(n - f, Math.round(D * .28)); P(x, f, 1, n - f, dk(c, .42)); P(x, f + 3, 1, Math.max(0, wall - 3), i % 9 === 0 ? dk(c, .6) : i % 9 === 1 ? lt(c, .06) : dk(c, .3));
    for (let y = f + wall; y < n; y++) { const k = y - y0 & 3; P(x, y, 1, 1, k === 0 ? dk(c, .34) : k === 1 ? lt(deck, .12) : hash(i >> 4, y >> 2) > .72 ? dk(deck, .08) : deck); if (k !== 0 && hash(i, y >> 2) > .985) P(x, y, 1, 2, dk(c, .4)); }
    // outside: overlapping planks, darker towards the water
    for (let y = n; y < l; y++) { const k = y - n, row = k / 4 | 0, base = o.paint && row < (o.rows || 1) ? o.paint : c, d = row * .1 + (t > .8 ? .08 : 0) - (t < .5 ? 0 : 0); P(x, y, 1, 1, k % 4 === 3 ? dk(base, .5) : k % 4 === 0 ? lt(dk(base, d), .16) : dk(base, d)); if (k % 4 !== 3 && (i + row * 23) % 41 === 0) P(x, y, 1, 1, dk(base, .42)); }
    P(x, l - 2, 1, 2, dk(c, .55));
    // the rail all the way round
    const rail = o.rail || lt(c, .3); P(x, f - 1, 1, 3, rail); P(x, f - 1, 1, 1, lt(rail, .45)); P(x, f + 2, 1, 1, dk(c, .6)); P(x, n - 2, 1, 3, rail); P(x, n - 2, 1, 1, lt(rail, .5)); P(x, n + 1, 1, 1, dk(c, .55));
  }
  // the flat end at the back and the post at the front
  const rail = o.rail || lt(c, .3); P(x0, far(0) - 1, 4, near(0) - far(0) + 2, rail); P(x0, far(0) - 1, 1, near(0) - far(0) + 2, lt(rail, .5)); P(x0 + 4, far(0) + 2, 1, near(0) - far(0) - 3, dk(c, .55));
  const bx = x0 + W - 3, by = near(1) - 5; P(bx, by - 5, 5, 11, rail); P(bx, by - 5, 2, 11, lt(rail, .4)); P(bx + 4, by - 4, 1, 10, dk(c, .3));
  const X = t => x0 + t * W; return { X, far, near, low, board: t => { const f = far(t) + D * .24, n = near(t) - 2; for (let y = f; y < n; y++) { P(X(t), y, 2, 1, dk(c, .6)); P(X(t) + 2, y, 1, 1, lt(c, .3)); } } };
}

/* ---------- Things on board ---------- */

// A straight piece of wood from one point to another
function spar(g, x0, y0, x1, y1, w, c = TIMBER) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); box(g, x, y, w, w, c); box(g, x, y, 1, w, lt(c, .4)); if (w > 2) box(g, x + w - 1, y, 1, w, dk(c, .34)); } }
const line = (g, x0, y0, x1, y1, c = '#3a2a34', sag = 0) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) box(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * Math.PI) * sag), 1, 1, c); };
// Netting: a checked pattern you can half see through
function mesh(g, x, y, w, h, shape, c = '#b8a88c') { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!shape(i / w * 2 - 1, j / h * 2 - 1)) continue; const k = i + j & 1; box(g, x + i, y + j, 1, 1, k ? c : dk(c, .52)); if (k && j < h * .3) box(g, x + i, y + j, 1, 1, lt(c, .3)); } }
const heapOf = (g, x, y, w, h, c) => part(g, s => { mesh(s, x, y, w, h, (u, v) => u * u + v * v < 1, c); for (let i = 0; i < 3; i++) { box(s, x + 3 + i * (w / 3 | 0), y + h - 5 - i % 2 * 3, 3, 3, '#e8823a'); box(s, x + 3 + i * (w / 3 | 0), y + h - 5 - i % 2 * 3, 2, 1, '#ffc08a'); } }, .7);
const frameNet = (g, x, y, w, h, c = TIMBER) => { part(g, s => { mesh(s, x + 3, y + 4, w - 6, h * .55, (u, v) => v < .7 + Math.sin(u * 5) * .25, '#9aa4a8'); }, .4); part(g, s => { spar(s, x, y, x, y + h, 3, c); spar(s, x + w - 3, y, x + w - 3, y + h, 3, c); box(s, x - 1, y + 1, w + 2, 3, c); box(s, x - 1, y + 1, w + 2, 1, lt(c, .45)); }); };
const crane = (g, x, y, dx, dy, c = TIMBER) => { part(g, s => { box(s, x - 5, y - 9, 13, 10, dk(c, .12)); box(s, x - 5, y - 9, 13, 2, lt(c, .2)); box(s, x - 3, y - 5, 9, 1, dk(c, .5)); }); part(g, s => spar(s, x, y - 8, x + dx, y - 8 + dy, 3, c)); part(g, s => { spar(s, x + dx * .5, y - 8 + dy * .5, x - 1, y - 17, 2, dk(c, .1)); }); };
const cask3 = (g, x, y) => part(g, s => { turned(s, x, y - 13, y, q => 6 + (q > y - 11 && q < y - 2 ? 1 : 0), q => q === y - 10 || q === y - 3 ? '#7a8498' : '#8a5a38'); oval(s, x, y - 13, 6, 3, '#6b4028'); oval(s, x, y - 14, 6, 3, '#b0784a'); oval(s, x, y - 14, 4, 2, '#8a5634'); });
const chest = (g, x, y, w, h, c = '#b88a58') => part(g, s => { box(s, x, y - h, w, h, c); box(s, x, y - h, w, 4, lt(c, .3)); box(s, x, y - h, w, 1, lt(c, .6)); box(s, x, y - h + 4, w, 1, dk(c, .45)); for (let i = -1; i < 2; i++) box(s, x + (w >> 1) + i * 2, y - h + 6 + Math.abs(i), 2, 1, dk(c, .4)); box(s, x + w - 2, y - h + 4, 2, h - 4, dk(c, .22)); });
const buoy = (g, x, y) => part(g, s => { oval(s, x, y, 5, 5, '#fbf3e4'); for (const [a, b] of [[-5, -1], [3, -1], [-1, -5], [-1, 3]]) box(s, x + a, y + b, 3, 3, '#d8433f'); oval(s, x, y, 2, 2, '#5a3828'); });
const coil = (g, x, y) => part(g, s => { oval(s, x, y, 7, 4, ROPE); oval(s, x, y, 5, 2, '#8a7450'); oval(s, x, y - 1, 5, 2, ROPE); oval(s, x, y - 1, 2, 1, '#6b4a34'); }, .6);
const catches = (g, x, y) => part(g, s => { box(s, x, y - 9, 18, 9, '#e8f0f4'); box(s, x, y - 9, 18, 5, '#cfe6ee'); for (let i = 0; i < 4; i++) { box(s, x + 1 + i * 4, y - 9 + i % 2 * 2, 5, 2, i % 2 ? '#e88a5a' : '#7fa4c0'); box(s, x + 1 + i * 4, y - 9 + i % 2 * 2, 2, 1, '#ffffff'); } });
// A wheelhouse with a flat roof you can see the top of
function cabin(g, x, y, w, c, roof) {
  part(g, s => { box(s, x, y - 20, w, 20, c); for (let i = 0; i < w; i += 5) box(s, x + i, y - 20, 1, 20, dk(c, .3)); box(s, x, y - 20, 2, 20, lt(c, .3)); box(s, x + w - 3, y - 20, 3, 20, dk(c, .24)); const d = x + (w >> 1) - 4; box(s, d, y - 15, 9, 15, dk(c, .4)); box(s, d + 1, y - 14, 7, 14, lt(c, .1)); box(s, d + 6, y - 7, 1, 2, '#f2c14a'); for (const q of [x + 3, x + w - 9]) { box(s, q, y - 16, 6, 6, OUT); box(s, q + 1, y - 15, 4, 4, '#8fc8dc'); box(s, q + 1, y - 15, 2, 1, '#ffffff'); } });
  part(g, s => { pill(s, x - 4, y - 38, w + 8, 20, 2, roof); for (let i = 0; i < 19; i += 4) box(s, x - 4, y - 38 + i, w + 8, 1, i ? dk(roof, .2) : lt(roof, .5)); box(s, x - 4, y - 20, w + 8, 2, dk(roof, .4)); box(s, x + w - 6, y - 44, 4, 10, '#5a5a6e'); box(s, x + w - 6, y - 44, 1, 10, '#9a9ab0'); box(s, x + w - 7, y - 45, 6, 2, '#33283f'); });
}

/* ---------- The boats ---------- */

// The big one: a crane, a drying net, a mast with ropes to the bow, and a small wheelhouse
function trawler() {
  const g = sheet(178, 108); part(g, s => { hull(s, 4, 50, 166, 30, 22, TIMBER, { paint: '#3f7a8a', rows: 1 }); }); const c = TIMBER;
  part(g, s => { for (const x of [34, 112, 148]) box(s, x, 58, 2, 20, dk(c, .55)); }, .2); crane(g, 18, 70, 24, -30); frameNet(g, 44, 34, 30, 34); heapOf(g, 50, 62, 24, 13); catches(g, 78, 74);
  crane(g, 100, 72, -22, -32); part(g, s => line(s, 79, 33, 79, 50, '#e8dcc4')); box(g, 77, 50, 4, 2, '#8a94a6'); box(g, 77, 52, 1, 3, '#8a94a6');
  cabin(g, 120, 74, 24, dk(c, .06), '#c98a52'); part(g, s => { spar(s, 112, 4, 112, 72, 4, c); box(s, 109, 12, 10, 2, dk(c, .2)); for (let i = 0; i < 9; i++) box(s, 116 + i, 4 + (i >> 1), 1, 9 - i, i < 4 ? '#e85a4a' : '#d8433f'); }); for (const y of [6, 18]) line(g, 115, y, 170, 58, '#3a2a34', 3); line(g, 112, 6, 44, 34, '#3a2a34', 3); coil(g, 156, 66); buoy(g, 92, 92); return g.canvas;
}
// A wheelhouse in the middle, a net drum at the back, rope at the bow
function cabinBoat(paint, roof) {
  const g = sheet(116, 88), c = '#9a5f38'; part(g, s => { hull(s, 4, 42, 104, 24, 18, c, { paint, rows: 2 }); }); part(g, s => { for (const x of [30, 82]) box(s, x, 48, 2, 16, dk(c, .55)); }, .2);
  part(g, s => { mesh(s, 11, 42, 16, 18, (u, v) => Math.abs(v) < .96 && Math.abs(u) < .98, '#a4acb4'); for (const y of [40, 58]) { oval(s, 19, y, 10, 3, dk(c, .1)); oval(s, 19, y - 1, 10, 2, lt(c, .3)); } }); cabin(g, 38, 64, 32, '#c9b48e', roof); heapOf(g, 72, 52, 15, 11, '#7fb0a4'); coil(g, 92, 54); buoy(g, 80, 72); return g.canvas;
}
// Nets hung up to dry over an open deck
function netBoat(paint) { const g = sheet(110, 92), c = '#a06a42'; part(g, s => { hull(s, 4, 48, 98, 24, 17, c, { paint, rows: 1 }); }); frameNet(g, 26, 14, 48, 50, dk(c, .08)); heapOf(g, 30, 56, 20, 13); heapOf(g, 50, 58, 22, 12, '#7fb0a4'); crane(g, 14, 66, 14, -26, dk(c, .05)); part(g, s => box(s, 80, 54, 2, 14, dk(c, .55)), .2); coil(g, 88, 60); buoy(g, 30, 78); return g.canvas; }
// Smaller open boats. kind says what is on board
function skiff(kind, c = TIMBER2, paint) {
  const g = sheet(92, 74), H = 14; let P; part(g, s => { P = hull(s, 4, 34, 80, 20, H, c, { paint, rows: 2, rail: paint && lt(paint, .1) }); for (const t of kind === 'barrels' ? [.52, .68, .82] : [.2, .76]) { box(s, P.X(t) | 0, P.far(t) + 5 | 0, 5, P.near(t) - P.far(t) - 8 | 0, lt(c, .3)); box(s, P.X(t) | 0, P.far(t) + 5 | 0, 1, P.near(t) - P.far(t) - 8 | 0, lt(c, .6)); box(s, (P.X(t) | 0) + 5, P.far(t) + 7 | 0, 1, P.near(t) - P.far(t) - 10 | 0, dk(c, .55)); } });
  if (kind === 'barrels') { cask3(g, 16, 42); cask3(g, 31, 41); cask3(g, 23, 50); catches(g, 36, 51); }
  if (kind === 'nets') { heapOf(g, 24, 34, 22, 15); heapOf(g, 43, 35, 22, 14, '#c4a88a'); part(g, s => mesh(s, 18, 52, 16, 17, (u, v) => v < .6 + Math.sin(u * 7) * .3, '#c4b494')); }
  if (kind === 'rod') { chest(g, 12, 50, 12, 11); chest(g, 26, 47, 15, 12); chest(g, 30, 36, 12, 10); chest(g, 40, 52, 12, 9, '#c89a64'); part(g, s => spar(s, 60, 48, 76, 8, 2, '#8a5a38')); line(g, 77, 9, 80, 46, '#ffffffcc'); buoy(g, 22, 62); }
  if (kind === 'motor') { part(g, s => { box(s, 1, 34, 8, 12, '#4a4a66'); box(s, 1, 34, 8, 2, '#8a8aa8'); box(s, 3, 46, 3, 12, '#33283f'); }); chest(g, 34, 50, 22, 14, '#d8cdb4'); buoy(g, 62, 48); catches(g, 14, 50); }
  return g.canvas;
}
// A rowing boat from the side, with both oars across it
function oarBoat(c = '#c8743a') {
  const g = sheet(100, 76); part(g, s => { const P = hull(s, 16, 30, 66, 17, 14, c); for (const t of [.26, .5, .74]) { const y = P.far(t) + 5 | 0, h = P.near(t) - P.far(t) - 8 | 0; box(s, P.X(t) | 0, y, 6, h, lt(c, .34)); box(s, P.X(t) | 0, y, 6, 1, lt(c, .65)); box(s, (P.X(t) | 0) + 6, y + 1, 1, h - 1, dk(c, .55)); } });
  const oar = (x0, y0, x1, y1) => part(g, s => { spar(s, x0, y0, x1, y1, 2, '#a5552a'); const a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < 17; i++) { const h = i < 4 ? 1.5 + i : 5 - Math.max(0, i - 13); for (let d = -h; d <= h; d += .5) box(s, Math.round(x1 + Math.cos(a) * i - Math.sin(a) * d), Math.round(y1 + Math.sin(a) * i + Math.cos(a) * d), 1, 1, d < -h * .2 ? '#ffd06a' : d < h * .6 ? '#f0a03e' : '#c8742a'); } });
  oar(62, 40, 80, 20); oar(48, 36, 20, 56); return g.canvas;
}
// A rowing boat pointing away from you, tied to the jetty
function tiedBoat(c) {
  const g = sheet(46, 82), b = (...a) => box(g, ...a), cx = 23, half = y => y < 28 ? 15 * Math.pow(Math.max(0, y) / 28, .58) : 15 + Math.sin((y - 28) / 40 * 3) * .8 - Math.max(0, y - 54) * .14;
  for (let y = 0; y < 68; y++) { const w = Math.round(half(y)); if (!w) continue; b(cx - w, 4 + y, w * 2, 1, lt(c, .3)); b(cx - w, 4 + y, 1, 1, lt(c, .6)); b(cx + w - 1, 4 + y, 1, 1, dk(c, .12)); if (w > 4) { b(cx - w + 3, 4 + y, w * 2 - 6, 1, dk(c, .22)); b(cx - w + 3, 4 + y, 2, 1, dk(c, .55)); b(cx + w - 5, 4 + y, 2, 1, dk(c, .1)); for (let x = -9; x < 10; x += 6) if (Math.abs(x) < w - 5) { b(cx + x, 4 + y, 1, 1, dk(c, .5)); b(cx + x + 1, 4 + y, 1, 1, dk(c, .1)); } if (y % 13 === 9) { b(cx - w + 3, 4 + y, 3, 2, lt(c, .1)); b(cx + w - 6, 4 + y, 3, 2, lt(c, .1)); } } }
  const w = Math.round(half(67)); b(cx - w, 70, w * 2, 3, lt(c, .36)); b(cx - w, 70, w * 2, 1, lt(c, .65)); b(cx - w + 1, 73, w * 2 - 2, 6, dk(c, .16)); b(cx - w + 1, 75, w * 2 - 2, 1, dk(c, .5)); b(cx - w + 1, 78, w * 2 - 2, 1, dk(c, .55));
  for (const y of [24, 46]) { const k = Math.round(half(y)) - 2; b(cx - k, y + 4, k * 2, 7, lt(c, .2)); b(cx - k, y + 4, k * 2, 1, lt(c, .6)); b(cx - k, y + 7, k * 2, 1, dk(c, .06)); b(cx - k, y + 11, k * 2, 2, dk(c, .6)); }
  for (const s of [-1, 1]) part(g, (q, r) => { for (let i = 0; i < 34; i++) r(cx + s * 6 + Math.round(s * i * .06) - 1, 26 + i, 2, 1, i % 9 ? '#d8954e' : '#f0b878'); for (let i = 0; i < 14; i++) { const h = i < 3 ? 1 + i : 3 - Math.max(0, i - 11); r(cx + s * 8 - h, 58 + i, h * 2, 1, '#f0a84a'); r(cx + s * 8 - h, 58 + i, 1, 1, '#ffd890'); } }, .7);
  coil(g, cx, 21); return finish(g, .05, .14, .84);
}

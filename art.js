// All the art is drawn here in code, so the game downloads no images.
// This file holds the drawing tools and every sprite. The map itself is in map.js.

/* ---------- Colour ---------- */

const OUT = '#241a33';            // darkest outline colour
const rgbCache = {};
const rgb = h => rgbCache[h] || (rgbCache[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const mixCache = new Map();
function mix(a, b, t) {
  const key = a + b + t; let c = mixCache.get(key);
  if (!c) mixCache.set(key, c = '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join(''));
  return c;
}
const dk = (c, t = .25) => mix(c, '#2a1c48', t);      // shadows lean cool
const lt = (c, t = .25) => mix(c, '#fff3cf', t);      // highlights lean warm

// The same "random" number for the same spot every time, so the town looks the same on every visit
const hash = (x, y = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };

/* ---------- Drawing tools ---------- */

function sheet(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: w < 400 });
  g.imageSmoothingEnabled = false;
  return g;
}
function box(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
// A rectangle with its corners stepped off
function pill(g, x, y, w, h, r, col) {
  g.fillStyle = col;
  for (let i = 0; i < r; i++) { const k = r - i - (r > 2 && i ? 1 : 0); if (k * 2 < w) { g.fillRect(x + k, y + i, w - k * 2, 1); g.fillRect(x + k, y + h - 1 - i, w - k * 2, 1); } }
  g.fillRect(x, y + r, w, h - r * 2);
}
function oval(g, cx, cy, rx, ry, col) {
  g.fillStyle = col;
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry + .5)))); if (w) g.fillRect(cx - w, cy + y, w * 2, 1); }
}

// Finishes a sprite: light from the top left, shade at the bottom right, and an outline
// tinted by the colour it touches. This is what makes flat shapes look hand-drawn.
function finish(g, light = .2, shade = .22) {
  const { width: w, height: h } = g.canvas, im = g.getImageData(0, 0, w, h), d = im.data, s = new Uint8ClampedArray(d);
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 130;
  const put = (i, j, to, t) => { for (let c = 0; c < 3; c++) d[i + c] = s[j + c] + (to[c] - s[j + c]) * t; d[i + 3] = 255; };
  const lo = [42, 28, 72], hi = [255, 243, 207], ink = [30, 18, 44];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (on(x, y)) {
      if (!on(x + 1, y) || !on(x, y + 1)) put(i, i, lo, shade);
      else if (!on(x - 1, y) || !on(x, y - 1)) put(i, i, hi, light);
      else if (!on(x + 2, y) || !on(x, y + 2)) put(i, i, lo, shade * .4);
    } else {
      const n = on(x, y - 1) ? i - w * 4 : on(x - 1, y) ? i - 4 : on(x + 1, y) ? i + 4 : on(x, y + 1) ? i + w * 4 : -1;
      if (n >= 0) put(i, n, ink, .74);
    }
  }
  g.putImageData(im, 0, 0);
  return g.canvas;
}

// Leafy shapes: overlapping round clumps, lit from the top left and broken up into leaves
function leaves(g, clumps, col, o = {}) {
  const tones = [dk(col, .52), dk(col, .34), dk(col, .16), col, lt(col, .2), lt(col, .42)], seed = o.seed || 0;
  const x0 = Math.floor(Math.min(...clumps.map(c => c[0] - c[2]))) - 2, x1 = Math.max(...clumps.map(c => c[0] + c[2])) + 2;
  const y0 = Math.floor(Math.min(...clumps.map(c => c[1] - (c[3] || c[2])))) - 2, y1 = Math.max(...clumps.map(c => c[1] + (c[3] || c[2]))) + 2;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let best = -1e9, lit = 0;
    const edge = (hash((x + seed) >> 1, y >> 1) - .5) * .34;
    for (const [cx, cy, r, q = r] of clumps) {
      const dx = (x - cx) / r, dy = (y - cy) / q, e = dx * dx + dy * dy + edge;
      if (e >= 1) continue;
      const nz = Math.sqrt(1 - Math.max(0, e)), depth = nz * r + cy * .6;
      if (depth > best) { best = depth; lit = -dx * .42 - dy * .72 + nz * .3; }
    }
    if (best === -1e9) continue;
    const n = hash((x + seed + (y >> 1 & 1)) >> 1, (y >> 1) + 90) - .5;
    const t = Math.max(0, Math.min(5, Math.floor((lit * .55 + .42 + n * .36) * 6)));
    box(g, x, y, 1, 1, tones[t]);
    if (o.bloom && t > 1 && hash(x >> 1, (y >> 1) + seed) > (o.much || .88)) box(g, x, y, 1, 1, (x + y) & 1 ? o.bloom : lt(o.bloom, .35));
  }
}

// 5x7 letters for signs. Each number is one row, read as 5 bits.
const FONT = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14], D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31],
  G:[14,17,16,23,17,17,14], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31], J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17],
  L:[16,16,16,16,16,16,31], M:[17,27,21,21,17,17,17], N:[17,25,21,19,17,17,17], O:[14,17,17,17,17,17,14], P:[30,17,17,30,16,16,16],
  R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14], Y:[17,17,10,4,4,4,4],
  F:[31,16,16,30,16,16,16], Q:[14,17,17,17,21,18,13], V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17], Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 4:[2,6,10,18,31,2,2], 5:[31,16,30,1,1,17,14], 9:[14,17,17,15,1,1,14], "'":[4,4,8,0,0,0,0], ',':[0,0,0,0,4,4,8], '.':[0,0,0,0,0,12,12], '&':[12,18,20,8,21,18,13], '?':[14,17,1,2,4,0,4],
  2:[14,17,1,2,4,8,31], 3:[30,1,1,14,1,1,30], 6:[14,16,16,30,17,17,14], 7:[31,1,2,4,4,8,8], 8:[14,17,17,14,17,17,14], ' ':[0,0,0,0,0,0,0],
};
function sign(g, text, cx, y, col, under) {
  const x0 = Math.round(cx - (text.length * 6 - 1) / 2);
  for (const [dy, c] of under ? [[1, under], [0, col]] : [[0, col]]) [...text].forEach((ch, i) =>
    (FONT[ch] || FONT[' ']).forEach((row, r) => { for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) box(g, x0 + i * 6 + b, y + r + dy, 1, 1, c); }));
}

// Soft light, done the 8-bit way: a dither pattern that thins out towards the edge
const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
function glowSprite(rx, ry, col) {
  const g = sheet(rx * 2 + 1, ry * 2 + 1);
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const v = 1 - Math.hypot(x / rx, y / ry);
    if (v * 13 > BAYER[(y + ry & 3) * 4 + (x + rx & 3)] + .5) box(g, x + rx, y + ry, 1, 1, col);
  }
  return g.canvas;
}

/* ---------- Roofs, seen from above ---------- */

// The colour of one roof pixel. down is how far it is below the ridge, along is how far it is along it.
function roofPixel(c, mat, down, along, seed) {
  down = Math.floor(down); along = Math.floor(along);
  if (mat === 'zinc') {
    const rust = hash((along >> 2) + seed * 9, (down >> 3) + seed) > .84 && hash(along, down) > .3;
    if (down % 18 === 17) return dk(c, .42);
    return rust ? (along % 4 > 1 ? '#8a4f3a' : '#b5714a') : [lt(c, .35), c, dk(c, .12), dk(c, .3)][(along % 4 + 4) % 4];
  }
  const row = Math.floor(down / 5), q = down - row * 5, a = along + (row % 2) * 3, i = Math.floor(a / 6), p = a - i * 6, n = hash(i + seed, row + seed * 3);
  const t = n < .13 ? lt(c, .15) : n > .84 ? dk(c, .15) : c;
  if (q === 4) return dk(t, p === 0 ? .55 : .42);
  if (p === 0) return dk(t, .28);
  return q === 0 ? lt(t, .1) : p === 1 ? lt(t, .26) : q === 3 ? dk(t, .12) : t;
}
// Four slopes meeting at a short ridge. ridge 0 makes a pyramid; taper narrows the far edge.
function hipRoof(g, x, y, w, h, c, o = {}) {
  const { mat, seed = 0, ridge = w * .45, at = .34, taper = 6 } = o, ry = Math.round(h * at), hx = (w - ridge) / 2;
  for (let j = 0; j < h; j++) {
    const inset = Math.round(taper * (1 - j / h)), front = j >= ry, f = front ? (j - ry) / (h - ry) : (ry - j) / ry, xb = front ? hx * (1 - f) : hx - (hx - taper) * f;
    for (let i = inset; i < w - inset; i++) {
      let col;
      const e = Math.min(i - xb, w - 1 - i - xb);
      if (Math.abs(j - ry) < 2 && e > -1) col = j < ry ? lt(c, .5) : j === ry ? lt(c, .28) : dk(c, .3);
      else if (Math.abs(e) < 1.3) col = i < w / 2 ? lt(c, .46) : lt(c, .2);
      else if (e > 0) col = front ? roofPixel(c, mat, j - ry, i, seed) : roofPixel(lt(c, .14), mat, (ry - j) * 1.5, i, seed + 5);
      else col = i < w / 2 ? roofPixel(lt(c, .22), mat, (xb - i) * .8, j, seed + 2) : roofPixel(dk(c, .28), mat, (i - (w - xb)) * .8, j, seed + 3);
      box(g, x + i, y + j, 1, 1, i === inset || i === w - inset - 1 || !j ? OUT : col);
    }
  }
  box(g, x, y + h - 3, w, 1, lt(c, .2)); box(g, x, y + h - 2, w, 2, dk(c, .5)); box(g, x, y + h, w, 1, OUT);
}
// Two slopes with the ridge running away from you, so the pointed end faces the street.
// len is the length of the ridge, drop is how far each side falls, bend makes a rounded barn roof.
function gableRoof(g, cx, y, w, len, drop, c, o = {}) {
  const { mat, seed = 0, trim = '#f6ead2', bend = 1 } = o, half = w / 2;
  for (let i = 0; i < w; i++) {
    const u = Math.abs(i - half + .5), off = Math.round(Math.pow(u / half, bend) * drop), left = i < half, x = cx - half + i;
    for (let v = -1; v < len + 1; v++) {
      const col = v < 0 || v === len || i === 0 || i === w - 1 ? OUT : v >= len - 4 ? (v === len - 4 ? '#ffffff' : v === len - 1 ? dk(trim, .35) : left ? trim : dk(trim, .16)) : u < 2 ? (left ? lt(c, .55) : lt(c, .2)) : roofPixel(left ? lt(c, .12) : dk(c, .24), mat, u * 1.1, v, seed);
      box(g, x, y + off + v, 1, 1, col);
    }
  }
}
// One ridge running along the street: a short far slope and a long near slope
function longRoof(g, x, y, w, h, c, o = {}) {
  const { mat, seed = 0, at = .3 } = o, ry = Math.round(h * at);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) box(g, x + i, y + j, 1, 1, j < ry - 2 ? roofPixel(lt(c, .14), mat, (ry - j) * 1.5, i, seed + 5) : j <= ry + 1 ? (i % 7 === 6 ? dk(c, .4) : [lt(c, .5), lt(c, .3), c, dk(c, .45)][Math.min(3, j - ry + 2)]) : roofPixel(c, mat, j - ry - 2, i, seed));
  box(g, x, y + h - 3, w, 1, lt(c, .2)); box(g, x, y + h - 2, w, 2, dk(c, .5));
}
// A parasol from above: panels fan out from the tip
function parasol(g, cx, cy, rx, ry, c1, c2, n = 8) {
  const ay = cy - ry * .42;
  for (let y = -ry - 1; y <= ry + 3; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
    const a = Math.atan2((cy + y - ay) * rx / ry, x), s = (a / 6.2832 + .5) * n, scallop = 1 - Math.abs(Math.sin(s * Math.PI)) * -.05, e = Math.hypot(x / rx, y / ry);
    if (e > scallop) { if (Math.hypot(x / rx, (y - 3) / ry) <= scallop && y > 0) box(g, cx + x, cy + y, 1, 1, dk(Math.floor(s) % 2 ? c1 : c2, .4)); continue; }
    const c = Math.floor(s) % 2 ? c1 : c2, l = -x / rx * .5 - y / ry * .6, edge = Math.abs(s - Math.round(s)) * Math.hypot(x, (cy + y - ay) * rx / ry) < .6;
    box(g, cx + x, cy + y, 1, 1, edge ? dk(c, .2) : l > .32 ? lt(c, .4) : l < -.5 ? dk(c, .24) : l < -.18 ? dk(c, .1) : c);
  }
  box(g, cx - 1, Math.round(ay) - 3, 2, 4, '#f6ead2');
}

/* ---------- Building parts ---------- */

// Clay roof tiles, each with its own light and shadow
function tiles(g, x, y, w, h, col, seed = 0) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  box(g, x, y, w, h, dk(col, .5));
  for (let r = 0; r * 5 < h; r++) for (let i = -1; i * 6 < w; i++) {
    const tx = x + i * 6 + r % 2 * 3, ty = y + r * 5, n = hash(i + seed, r + seed * 3);
    const c = dk(n < .12 ? lt(col, .16) : n > .84 ? dk(col, .16) : col, Math.max(0, r * 5 / h - .55) * .3);
    box(g, tx, ty, 5, 4, c); box(g, tx, ty, 5, 1, dk(c, .2)); box(g, tx, ty + 1, 1, 2, lt(c, .3)); box(g, tx + 1, ty + 1, 2, 1, lt(c, .16));
    box(g, tx + 4, ty + 1, 1, 3, dk(c, .22)); box(g, tx + 1, ty + 4, 3, 1, dk(c, .3));
  }
  g.restore();
}
// Corrugated zinc with a little rust
function zinc(g, x, y, w, h, col, seed = 0) {
  for (let i = 0; i < w; i++) box(g, x + i, y, 1, h, [lt(col, .35), col, dk(col, .12), dk(col, .3)][i % 4]);
  for (let r = 14; r < h; r += 15) box(g, x, y + r, w, 1, dk(col, .4));
  for (let i = 0; i < w; i++) for (let r = 0; r < h; r++) if (hash((i + seed * 9) >> 2, (r + seed) >> 3) > .86 && hash(i, r) > .3) box(g, x + i, y + r, 1, 1, i % 4 > 1 ? '#8a4f3a' : '#b5714a');
}
function plaster(g, x, y, w, h, col, seed = 0) {
  box(g, x, y, w, h, col);
  for (let i = 0; i < w * h / 34; i++) { const px = hash(i, seed) * (w - 3) | 0, py = hash(i, seed + 7) * h | 0; box(g, x + px, y + py, 1 + i % 3, 1, i % 2 ? dk(col, .07) : lt(col, .14)); }
}
function planks(g, x, y, w, h, col, seed = 0) {
  box(g, x, y, w, h, col);
  for (let r = 0; r < h; r += 4) {
    box(g, x, y + r, w, 1, lt(col, .2)); if (r + 3 < h) box(g, x, y + r + 3, w, 1, dk(col, .28));
    const j = hash(r, seed) * w | 0; box(g, x + j, y + r, 1, Math.min(4, h - r), dk(col, .35));
    if (hash(r, seed + 4) > .5) box(g, x + (hash(r, seed + 5) * (w - 8) | 0), y + r + 1, 6, 1, dk(col, .12));
  }
}
function bricks(g, x, y, w, h, col, seed = 0) {
  box(g, x, y, w, h, lt(col, .3));
  for (let r = 0; r * 4 < h; r++) for (let i = -1; i * 8 < w; i++) {
    const bx = Math.max(x, x + i * 8 + r % 2 * 4), bw = Math.min(x + w, x + i * 8 + r % 2 * 4 + 7) - bx, n = hash(i + seed, r);
    if (bw > 0) { const c = n > .8 ? dk(col, .18) : n < .15 ? lt(col, .16) : col; box(g, bx, y + r * 4, bw, Math.min(3, h - r * 4), c); box(g, bx, y + r * 4, bw, 1, lt(c, .13)); }
  }
}

const GLOWS = [];                 // windows that light up at night: [x, y, w, h]
// o: f frame colour, s shutter colour, arch, lit, box (flower box), curtain
function win(g, x, y, w, h, o = {}) {
  const f = o.f || '#f6ecd8', top = o.arch ? 4 : 0;
  if (o.arch) { box(g, x - 1, y - 4, w + 2, 4, dk(f, .3)); box(g, x, y - 4, w, 4, f); box(g, x + 1, y - 6, w - 2, 2, f); box(g, x + 3, y - 7, w - 6, 1, f); box(g, x + 2, y - 4, w - 4, 3, '#5f97b5'); box(g, x + 4, y - 5, w - 8, 1, '#5f97b5'); box(g, x + (w >> 1), y - 6, 1, 6, f); }
  box(g, x - 2, y - 1, w + 4, h + 3, dk(f, .42)); box(g, x - 1, y - 1, w + 2, h + 2, f);
  box(g, x, y, w, h, '#34597c'); box(g, x, y, w, h * .55 | 0, '#4a7ba0'); box(g, x, y, w, 1, '#223a5c');
  if (o.curtain) { box(g, x, y + 1, w >> 2, h - 1, o.curtain); box(g, x + w - (w >> 2), y + 1, w >> 2, h - 1, dk(o.curtain, .12)); }
  for (let i = 1; i < h - 1; i++) { const a = x + (w * .62 | 0) - (i >> 1); if (a > x && a + 2 < x + w) { box(g, a, y + i, 2, 1, '#8fc3d8'); if (a - 3 > x) box(g, a - 3, y + i, 1, 1, '#6fa6c2'); } }
  if (w > 8) box(g, x + (w >> 1) - (w % 2 ? 0 : 1), y, w % 2 ? 1 : 2, h, f);
  if (h > 13) box(g, x, y + (h * .4 | 0), w, 1, f);
  if (o.s) for (const sx of o.half ? [x, x + w - (w * .34 | 0)] : [x - 8, x + w + 2]) {
    const sw = o.half ? w * .34 | 0 : 6;
    box(g, sx - (o.half ? 0 : 1), y - 1, sw + (o.half ? 0 : 1), h + 2, dk(o.s, .5)); box(g, sx, y, sw, h, o.s);
    for (let i = 2; i < h - 1; i += 2) box(g, sx + 1, y + i, sw - 2, 1, i % 4 ? dk(o.s, .3) : lt(o.s, .16));
    box(g, sx, y, 1, h, lt(o.s, .25));
  }
  box(g, x - 3, y + h + 1, w + 6, 2, lt(f, .3)); box(g, x - 3, y + h + 3, w + 6, 1, dk(f, .45));
  if (o.box) { box(g, x - 2, y + h - 1, w + 4, 5, '#8a5230'); box(g, x - 2, y + h - 1, w + 4, 1, '#b5764a'); for (let i = -2; i < w + 2; i += 2) { box(g, x + i, y + h - 4 + i % 4 / 2, 2, 3, i % 4 ? '#5f9a4a' : '#7cb45a'); if (i % 3) box(g, x + i, y + h - 5 + (i & 2) / 2, 2, 2, ['#f08a9a', '#ffe08a', '#fff6ee', '#e85a5a'][(i + x) & 3]); } }
  if (o.lit !== false) GLOWS.push([x, y - top, w, h + top]);
}
function door(g, x, y, w, h, col, o = {}) {
  const f = o.f || '#f6ecd8';
  box(g, x - 3, y - 3, w + 6, h + 3, dk(f, .4)); box(g, x - 2, y - 2, w + 4, h + 2, f);
  box(g, x, y, w, h, col); box(g, x, y, 1, h, lt(col, .25)); box(g, x + w - 1, y, 1, h, dk(col, .3)); box(g, x, y, w, 1, dk(col, .4));
  for (const py of [3, (h >> 1) + 2]) { const ph = (h >> 1) - 5; for (const px of w > 13 ? [2, (w >> 1) + 1] : [2]) { const pw = w > 13 ? (w >> 1) - 3 : w - 4; box(g, x + px, y + py, pw, ph, dk(col, .24)); box(g, x + px + 1, y + py + 1, pw - 1, ph - 1, lt(col, .08)); } }
  if (o.glass) box(g, x + 3, y + 3, w - 6, (h >> 1) - 5, '#8fc3d8');
  box(g, x + w - 4, y + (h >> 1), 2, 2, '#f2c14a');
  box(g, x - 3, y + h, w + 6, 2, '#b9b0b0');
}
function awning(g, x, y, w, a, b = '#fbf3e0', deep = 9) {
  for (let i = 0; i < w; i += 7) {
    const c = i / 7 % 2 ? b : a, s = Math.min(7, w - i);
    box(g, x + i, y, s, deep, c); box(g, x + i, y, s, 2, lt(c, .3)); box(g, x + i, y + deep - 2, s, 2, dk(c, .12));
    box(g, x + i, y + deep, s, 2, dk(c, .18)); box(g, x + i + 1, y + deep + 2, s - 2, 1, dk(c, .3));
  }
  box(g, x, y, 1, deep, dk(a, .3)); box(g, x + w - 1, y, 1, deep, dk(a, .3));
}

/* ---------- People ---------- */

// dir: 'd' front, 'u' back, 'r' side (flip it for left). step: 0 to 3 walk cycle.
// p is one entry from LOOKS below, so a new neighbour is mostly a new set of colours.
function person(dir, step, p) {
  const g = sheet(32, 50), side = dir === 'r', back = dir === 'u', bob = step % 2, small = p.small ? 7 : 0;
  const X = 4, o = 6 + bob + small, b = (x, y, w, h, c) => box(g, X + x, o + y, w, h, c), r = (x, y, w, h, k, c) => pill(g, X + x, o + y, w, h, k, c);
  const L = step === 1, R = step === 3, legs = p.long || p.legs, foot = 47;
  // legs stay on the ground while the body bobs
  const hip = 34 + (small ? 3 : 0);
  const leg = (x, lift, dx, c) => {
    const len = foot - 3 - hip - lift;
    box(g, X + x + (dx >> 1), hip, 5, len >> 1, c); box(g, X + x + dx, hip + (len >> 1), 5, len - (len >> 1), c); box(g, X + x + dx, hip, 1, len, lt(c, .18)); box(g, X + x + 4 + dx, hip, 1, len, dk(c, .2));
    pill(g, X + x + dx - (side ? 0 : 0), foot - 3 - lift, side ? 7 : 5, 3, 1, p.shoe); box(g, X + x + dx, foot - 1 - lift, side ? 7 : 5, 1, dk(p.shoe, .35));
  };
  if (side) { leg(9, L || R ? 1 : 0, L ? -4 : R ? 3 : 0, dk(legs, .16)); leg(9, 0, L ? 3 : R ? -4 : 0, legs); }
  else { leg(6, L ? 2 : 0, 0, legs); leg(13, R ? 2 : 0, 0, legs); box(g, X + 11, hip, 2, 4, dk(legs, .3)); }
  // body
  const bh = small ? 9 : p.short ? 12 : 14, t = p.top;
  if (p.long) { r(5, 17, 14, 21, 1, p.long); b(6, 34, 12, 1, p.trim); b(6, 36, 12, 1, dk(p.long, .2)); b(11, 26, 1, 10, dk(p.long, .18)); if (p.kurta) { r(5, 17, 14, 13, 1, t); b(5, 29, 14, 1, dk(t, .25)); } else b(5, 24, 14, 1, dk(t, .1)); }
  else { r(6, 17, 12, bh, 1, t); b(6, 16 + bh, 12, 1, dk(t, .3)); b(8, 22, 1, bh - 6, dk(t, .13)); b(15, 20, 1, bh - 5, dk(t, .16)); }
  b(7, 17, 10, 2, dk(t, .3));                              // shadow under the chin
  if (p.stripe) for (const y of [19, 22]) b(6, y, 12, 1, p.stripe);
  if (p.logo && !back && !side) { b(10, 21, 4, 3, p.logo); b(11, 20, 2, 5, p.logo); }
  if (p.vest) { b(6, 17, 3, 2, p.skin); b(15, 17, 3, 2, p.skin); b(10, 17, 4, 2, back ? t : p.skin); }
  if (p.apron && !back) { b(8, 20, 8, 10, p.apron); b(8, 20, 8, 1, lt(p.apron, .3)); b(9, 25, 6, 1, dk(p.apron, .2)); }
  const sl = p.vest ? p.skin : t, al = small ? 4 : 6;
  if (side) {
    const s = L ? 2 : R ? -2 : 0;
    r(9 + s, 18, 5, al + 1, 1, p.vest ? lt(p.skin, .1) : lt(t, .1)); b(9 + s, 18 + al, 5, 1, dk(sl, .3)); b(13 + s, 19, 1, al - 1, dk(sl, .3)); b(10 + s, 19 + al, 3, 3, p.skin); b(12 + s, 19 + al, 1, 3, dk(p.skin, .2));
  } else for (const [ax, s, inner] of [[3, R ? 2 : 0, 6], [17, L ? 2 : 0, 17]]) {
    r(ax, 18, 4, al + 1, 1, sl); b(inner, 19, 1, al, dk(sl, .3)); b(ax, 18 + al, 4, 1, dk(sl, .22)); b(ax + (ax < 9 ? 0 : 1), 19 + al - s, 3, 3, p.skin); b(ax + (ax < 9 ? 0 : 1), 21 + al - s, 3, 1, dk(p.skin, .18));
  }
  if (p.towel) { b(14, 16, 4, 11, '#fffaf0'); b(14, 24, 4, 1, '#d8433f'); b(17, 17, 1, 10, '#d8d0cc'); }
  if (p.saree) { for (let i = 0; i < 14; i++) b(back ? 5 + i : 16 - i, 17 + i, 4, 4, p.saree); for (let i = 0; i < 14; i += 2) b(back ? 6 + i : 16 - i, 18 + i, 1, 1, lt(p.saree, .6)); }
  if (p.bag) { if (!side) { b(back ? 7 : 7, 17, 2, 9, dk(p.bag, .1)); b(15, 17, 2, 9, dk(p.bag, .1)); } if (back) { r(6, 18, 12, 11, 2, p.bag); b(8, 23, 8, 4, dk(p.bag, .18)); b(8, 23, 8, 1, lt(p.bag, .3)); } if (side) { r(2, 18, 6, 11, 2, p.bag); b(3, 23, 3, 4, dk(p.bag, .2)); } }
  // head
  const face = (x, w) => { r(x, 5, w, 11, 2, p.skin); b(x + 1, 14, w - 2, 1, dk(p.skin, .1)); };
  if (p.scarf) {
    const s = p.scarf, f = p.fold;
    r(3, 0, 18, 18, 4, s); r(3, 13, 18, 8, 2, s); b(6, 21, 12, 1, s); b(8, 22, 8, 1, dk(s, .1));
    b(6, 2, 5, 1, lt(s, .28)); b(5, 3, 2, 2, lt(s, .2));
    if (dir === 'd') { face(6, 12); b(6, 4, 12, 1, f); b(5, 5, 1, 9, f); b(18, 5, 1, 9, dk(f, .1)); b(7, 16, 10, 1, f); b(8, 18, 9, 1, f); b(12, 19, 6, 1, f); b(14, 20, 1, 3, f); b(6, 19, 4, 1, lt(s, .16)); }
    if (side) { r(11, 5, 9, 11, 2, p.skin); b(10, 4, 9, 1, f); b(10, 5, 1, 10, f); b(9, 16, 9, 1, f); b(6, 18, 11, 1, f); b(5, 8, 1, 7, dk(s, .12)); b(7, 6, 1, 9, dk(s, .08)); }
    if (back) { b(8, 9, 1, 9, dk(s, .1)); b(14, 7, 1, 11, dk(s, .12)); b(7, 18, 10, 1, f); b(10, 20, 4, 3, f); }
  } else {
    r(4, 1, 16, 15, 3, p.skin); if (!side) { b(3, 8, 1, 3, p.skin); b(20, 8, 1, 3, p.skin); }
    const h = p.hair, hl = lt(h, .22);
    if (p.bald) { r(4, 7, side ? 5 : 2, 6, 1, h); if (!side) r(18, 7, 2, 6, 1, h); if (back) r(4, 8, 16, 6, 1, h); b(8, 2, 4, 1, lt(p.skin, .6)); b(7, 3, 2, 1, lt(p.skin, .5)); }
    else {
      r(4, 0, 16, back ? 14 : 6, 3, h); b(7, 1, 6, 1, hl); b(6, 2, 2, 1, hl);
      if (back) { b(8, 5, 1, 8, dk(h, .2)); b(14, 4, 1, 9, dk(h, .2)); }
      else if (side) { r(4, 2, 8, 11, 2, h); b(11, 5, 3, 2, h); b(16, 5, 3, 1, h); b(6, 5, 1, 7, hl); }
      else { b(4, 5, 2, 5, h); b(18, 5, 2, 5, h); b(6, 5, 5, 2, h); b(13, 5, 4, 1, h); b(7, 7, 2, 1, h); }
    }
    if (p.bun) { if (side) { r(-1, 4, 7, 8, 2, h); b(1, 5, 2, 1, hl); } else { r(8, back ? 1 : -4, 8, back ? 7 : 5, 2, h); b(10, back ? 2 : -3, 3, 1, hl); } if (p.flower) b(side ? 3 : 15, side ? 4 : 0, 3, 3, p.flower); }
    if (p.tails) { if (side) { r(1, 8, 5, 10, 2, h); b(2, 8, 3, 2, p.tails); } else { r(1, 8, 4, 10, 1, h); r(19, 8, 4, 10, 1, h); b(1, 8, 4, 2, p.tails); b(19, 8, 4, 2, p.tails); } }
    if (p.songkok) { r(4, -2, 16, 7, 2, p.songkok); b(4, 4, 16, 1, lt(p.songkok, .3)); b(6, -1, 5, 1, lt(p.songkok, .22)); }
    if (p.helmet) { r(3, -1, 18, back ? 14 : 7, 3, p.helmet); b(3, 5, side ? 7 : 3, 8, p.helmet); if (!side) b(18, 5, 3, 8, p.helmet); b(11, -1, 2, 7, '#fff'); b(6, 1, 4, 1, lt(p.helmet, .5)); if (!back) b(side ? 12 : 6, 5, side ? 8 : 12, 1, dk(p.helmet, .4)); }
    if (p.cap) { r(4, -1, 16, 6, 2, p.cap); b(6, 0, 6, 1, lt(p.cap, .35)); if (side) b(18, 4, 6, 2, dk(p.cap, .2)); else if (!back) { b(5, 4, 14, 2, dk(p.cap, .22)); } }
    if (p.hat) { r(6, -3, 12, 6, 2, p.hat); b(6, 1, 12, 2, dk(p.hat, .3)); r(0, 3, 24, 3, 1, p.hat); b(2, 3, 14, 1, lt(p.hat, .3)); b(2, 5, 20, 1, dk(p.hat, .25)); }
    if (p.band) b(4, 4, 16, 2, p.band);
  }
  // face
  if (dir === 'd') {
    for (const e of [8, 14]) {
      if (p.specs) { r(e - 2, 7, 6, 6, 1, p.specs); b(e - 1, 8, 4, 4, '#fdf6ee'); b(e - 1, 8, 1, 1, '#cfe8f0'); }
      b(e, 8, 2, 3, '#2b1a2e'); b(e, 8, 1, 1, '#ffffff'); if (!p.specs) b(e - (e < 10 ? 1 : 0), 6, 3, 1, p.brow || dk(p.hair || '#5a3a2a', .1));
      b(e < 10 ? 6 : 16, 12, 2, 1, mix(p.skin, '#e8605a', .4));
    }
    if (p.specs) b(11, 8, 2, 1, p.specs);
    b(11, 13, 3, 1, '#a0483f'); b(12, 11, 1, 1, dk(p.skin, .16));
    if (p.bald || p.tache) { b(9, 12, 6, 1, p.hair); b(8, 11, 1, 1, p.hair); b(15, 11, 1, 1, p.hair); }
    if (p.saree) b(11, 6, 2, 2, '#c8323c');
  }
  if (side) {
    if (p.specs) { r(14, 7, 6, 6, 1, p.specs); b(15, 8, 4, 4, '#fdf6ee'); b(11, 9, 3, 1, p.specs); }
    b(16, 8, 2, 3, '#2b1a2e'); b(16, 8, 1, 1, '#ffffff'); b(17, 13, 2, 1, '#a0483f'); b(14, 12, 2, 1, mix(p.skin, '#e8605a', .4)); if (p.bald || p.tache) b(16, 12, 4, 1, p.hair);
  }
  return finish(g);
}

const LOOKS = {
  you:    { skin: '#e6ad84', scarf: '#8a9446', fold: '#66702e', specs: '#7a3a2a', top: '#d9343c', short: 1, legs: '#f8f4ec', shoe: '#6b4636' },
  uncle:  { skin: '#e8b78a', hair: '#b9b4bd', top: '#fbf6ea', legs: '#4a6a8a', shoe: '#3e8fb0', bald: 1, vest: 1, towel: 1 },
  makcik: { skin: '#c98a5e', scarf: '#e07a98', fold: '#b85678', top: '#3f9a92', long: '#3f9a92', trim: '#f2c14a', shoe: '#7a4630' },
  pakmat: { skin: '#b87a50', hair: '#6a6470', songkok: '#2e2540', top: '#9accbc', long: '#4f61a0', kurta: 1, trim: '#8a9ad0', shoe: '#7a4630' },
  ahma:   { skin: '#efc49a', hair: '#dcd7e2', bun: 1, top: '#b892d8', legs: '#4f4868', shoe: '#d8433f' },
  devi:   { skin: '#8f5a3a', hair: '#2b1d28', bun: 1, flower: '#fff6ee', top: '#e8772e', long: '#e8772e', trim: '#ffd57a', saree: '#f6c94e', shoe: '#c9a24a' },
  arif:   { skin: '#c98a5e', hair: '#2b1d28', helmet: '#45a862', top: '#45a862', legs: '#3b496a', shoe: '#2b2338', bag: '#2f6f48' },
  mei:    { skin: '#f3caa2', hair: '#43283a', tails: '#f2c14a', top: '#74b6e6', legs: '#50508a', shoe: '#ffffff', bag: '#f08a9a' },
  danial: { skin: '#b87a50', hair: '#2b1d28', small: 1, top: '#f6c94e', stripe: '#33283f', legs: '#33283f', shoe: '#ffffff' },
  farid:  { skin: '#a86c46', hair: '#2b1d28', band: '#f2f2f2', top: '#5a6fd0', logo: '#ffffff', legs: '#33283f', shoe: '#ff8a5a', tache: 1 },
  lina:   { skin: '#d99a6c', scarf: '#6fa8b8', fold: '#4d8494', top: '#f3dfc0', long: '#c98a9a', kurta: 1, trim: '#f3dfc0', shoe: '#7a4630' },
  pakdin: { skin: '#a5683f', hair: '#cfc9d4', hat: '#e3bf78', top: '#5a8fb0', legs: '#7a6a58', shoe: '#5a4636', tache: 1 },
  pakabu: { skin: '#a86c46', hair: '#8a8490', specs: '#33283f', top: '#e8dcc0', stripe: '#8a9ac0', legs: '#5a5470', shoe: '#5a4636', tache: 1 },
  aina:   { skin: '#d9a078', scarf: '#e0a840', fold: '#b8822a', specs: '#33283f', top: '#4f8a7a', long: '#6a5a8a', kurta: 1, trim: '#e0a840', shoe: '#5a4636' },
  neksom: { skin: '#c4895e', scarf: '#f6efe4', fold: '#d8ccc0', top: '#8a5aa0', long: '#8a5aa0', trim: '#f2c14a', shoe: '#7a4630' },
  // people inside the shops
  lim:    { skin: '#eec49c', hair: '#b4b0bc', specs: '#4a4a66', top: '#7fb4a0', legs: '#5a5470', shoe: '#5a4636' },
  muthu:  { skin: '#7a4a30', hair: '#d8d4dc', tache: 1, top: '#fbf6ea', legs: '#6a7a9a', shoe: '#5a4636' },
  hana:   { skin: '#e0a880', scarf: '#a88ad0', fold: '#8468ac', top: '#f6e4c4', long: '#6a78a8', kurta: 1, trim: '#f6e4c4', shoe: '#7a4630' },
  sofea:  { skin: '#cf9468', scarf: '#f0a890', fold: '#cc8068', specs: '#5a3a4a', top: '#6fb0a8', legs: '#f0ece4', shoe: '#7a4630' },
  razak:  { skin: '#c08a60', hair: '#2b1d28', specs: '#2b2338', top: '#a8c4e8', legs: '#3b3a56', shoe: '#2b2338' },
  faiz:   { skin: '#b87a50', hair: '#2b1d28', cap: '#d8433f', top: '#fbf3e4', apron: '#4f8a7a', legs: '#3b496a', shoe: '#2b2338' },
  irfan:  { skin: '#d9a078', hair: '#3a2a30', small: 1, specs: '#d8433f', top: '#5ab0d0', legs: '#5a5470', shoe: '#ffffff' },
  zati:   { skin: '#d9a078', scarf: '#4f6fae', fold: '#38548c', top: '#f0b8c4', long: '#f0b8c4', trim: '#ffffff', shoe: '#7a4630' },
  johan:  { skin: '#b87a50', hair: '#2b1d28', small: 1, cap: '#3f9a5c', top: '#e8705a', legs: '#3b496a', shoe: '#ffffff' },
  raju:   { skin: '#7d4e33', hair: '#2b1d28', cap: '#ffffff', top: '#fdf3e6', apron: '#f08aa8', legs: '#4a6a8a', shoe: '#2b2338', tache: 1 },
};

// Someone sitting on a chair, side on. sip 1 lifts a cup to their mouth.
function seated(p, sip) {
  const g = sheet(42, 50), low = sheet(42, 50), legs = p.long || p.legs, o = p.small ? 7 : 0;
  pill(low, 11, 33, 17, 7, 2, legs); box(low, 11, 33, 16, 1, lt(legs, .25)); box(low, 22, 38, 6, 8, dk(legs, .12)); pill(low, 22, 44, 9, 4, 1, p.shoe);
  g.drawImage(finish(low), 0, 0); g.drawImage(person('r', 0, p), 0, 0, 32, 37 - 0, 0, 0, 32, 37);
  const a = sheet(42, 50), arm = p.vest ? p.skin : p.top;
  if (sip) { pill(a, 15, 25 + o, 9, 5, 1, arm); box(a, 21, 20 + o, 4, 7, arm); box(a, 22, 17 + o, 4, 5, p.skin); pill(a, 24, 14 + o, 8, 7, 1, '#ffffff'); box(a, 25, 14 + o, 6, 1, '#6b3a20'); }
  else { pill(a, 15, 27 + o * .6 | 0, 11, 5, 1, arm); box(a, 25, 27 + o * .6 | 0, 4, 4, p.skin); }
  g.drawImage(finish(a), 0, 0);
  return g.canvas;
}

// open: 0 is half open, 1 is fully open. It sits above the head so faces stay visible.
function umbrella(col, open) {
  const g = sheet(46, 44);
  box(g, open ? 34 : 31, 14, 1, 28, '#c4ccd4'); box(g, open ? 35 : 32, 14, 1, 28, '#8a93a0'); box(g, open ? 32 : 29, 40, 4, 2, '#8a5230');
  parasol(g, 23, 13, open ? 20 : 11, open ? 9 : 8, col, lt(col, .55), 8);
  return finish(g, .08, .12);
}

/* ---------- Animals ---------- */

function cat(f, c = '#f0a04a', d = '#c4702e') {
  const g = sheet(32, 24), w = '#fff3e0', b = (...a) => box(g, ...a);
  if (f < 2) { // asleep, breathing
    pill(g, 4, 12 - f, 19, 9 + f, 3, c); for (const x of [9, 13, 17]) b(x, 12 - f, 2, 4, d); pill(g, 2, 17, 13, 4, 1, d); b(3, 18, 9, 1, c);
    pill(g, 17, 11, 11, 9, 2, c); b(18, 9, 3, 3, c); b(24, 9, 3, 3, c); b(19, 10, 1, 1, '#f3b8a8'); b(25, 10, 1, 1, '#f3b8a8'); b(19, 15, 3, 1, '#4a2a2a'); b(24, 15, 3, 1, '#4a2a2a'); b(21, 17, 4, 2, w); b(22, 17, 1, 1, '#e87a7a');
  } else { // awake, tail up
    const t = f === 2 ? 0 : 2; pill(g, 6, 10, 15, 9, 3, c); for (const x of [9, 13]) b(x, 10, 2, 4, d); for (const x of [7, 11, 15, 18]) b(x, 17, 3, 4, x % 2 ? w : c); b(4 - (t >> 1), 4 + t, 3, 9 - t, c); b(4 - (t >> 1), 4 + t, 3, 2, d);
    pill(g, 16, 4, 12, 10, 2, c); b(17, 2, 3, 3, c); b(24, 2, 3, 3, c); b(18, 3, 1, 1, '#f3b8a8'); b(25, 3, 1, 1, '#f3b8a8'); b(19, 8, 2, 3, '#3a6a4a'); b(24, 8, 2, 3, '#3a6a4a'); b(19, 8, 1, 1, '#fff'); b(24, 8, 1, 1, '#fff'); b(20, 11, 5, 2, w); b(22, 11, 1, 1, '#e87a7a');
  }
  return finish(g);
}
function chicken(f, chick) {
  const g = sheet(20, 20), b = (...a) => box(g, ...a);
  if (chick) { pill(g, 5, 11, 8, 6, 2, '#ffd75a'); pill(g, 10, 7 + f * 3, 6, 6, 2, '#ffe07a'); b(15, 10 + f * 3, 2, 1, '#e8772e'); b(13, 9 + f * 3, 1, 1, OUT); b(8, 17, 1, 2, '#e8772e'); b(11, 17, 1, 2, '#e8772e'); return finish(g); }
  pill(g, 3, 8, 11, 8, 3, '#fbf6ee'); b(1, 6, 4, 5, '#e6dcd2'); b(1, 5, 2, 3, '#c9bcb4'); b(6, 10, 5, 3, '#e3d8cf'); const y = f ? 7 : 2; pill(g, 11, y, 5, 8, 1, '#fbf6ee'); b(11, y - 1, 4, 2, '#d8433f'); b(16, y + 3, 2, 1, '#f2a93a'); b(15, y + 5, 1, 2, '#d8433f'); b(14, y + 2, 1, 1, OUT); b(7, 16, 1, 3, '#e8a23a'); b(10, 16, 1, 3, '#e8a23a');
  return finish(g);
}
function duck(f) {
  const g = sheet(22, 18), b = (...a) => box(g, ...a);
  pill(g, 3, 8 + f, 13, 6, 2, '#fbf6ee'); b(2, 7 + f, 3, 3, '#fbf6ee'); b(6, 9 + f, 6, 2, '#e3dad2'); pill(g, 12, 2 + f, 6, 8, 2, '#4a9a6a'); b(12, 8 + f, 5, 1, '#fff'); b(18, 5 + f, 3, 2, '#f2a93a'); b(15, 4 + f, 1, 1, OUT);
  return finish(g);
}
function gull(f) {
  const g = sheet(28, 18), w = '#fbf8f4', b = (...a) => box(g, ...a);
  if (f === 3) { pill(g, 8, 6, 10, 6, 2, w); b(6, 7, 8, 3, '#a9b2c4'); b(4, 8, 4, 1, '#4a4460'); pill(g, 15, 2, 6, 6, 2, w); b(21, 5, 3, 1, '#f2a93a'); b(18, 4, 1, 1, OUT); b(11, 12, 1, 3, '#f2a93a'); b(14, 12, 1, 3, '#f2a93a'); return finish(g); }
  pill(g, 10, 7, 11, 4, 1, w); b(21, 8, 2, 1, '#f2a93a'); b(8, 8, 2, 2, w);
  const up = [-1, 0, 1][f]; for (let i = 0; i < 9; i++) { const y = 7 + Math.round(up * i * .6); b(13 - (i >> 2), Math.max(1, y), 4, 2, i > 6 ? '#4a4460' : '#c3cad8'); }
  return finish(g);
}
function crab(f) {
  const g = sheet(18, 14), c = '#e8604a'; pill(g, 4, 5, 10, 6, 2, c); box(g, 6, 3, 1, 3, c); box(g, 11, 3, 1, 3, c); box(g, 6, 2, 1, 1, OUT); box(g, 11, 2, 1, 1, OUT); pill(g, 1, 3 + f, 3, 3, 1, c); pill(g, 14, 4 - f, 3, 3, 1, c); for (const x of [4, 7, 10, 13]) box(g, x - (f ? 1 : 0), 11, 1, 2, dk(c, .2));
  return finish(g);
}
// Fish seen from above. The tail swings between the two frames.
function fish(f, col, spot, len = 14) {
  const g = sheet(len + 8, 11);
  for (let i = 0; i < len; i++) { const t = i / (len - 1), h = Math.max(1, Math.round(Math.sin(Math.pow(t, .8) * Math.PI * .93 + .15) * 3.3)); box(g, 6 + i, 5 - h, 1, h * 2 - 1 || 1, spot && hash(i >> 1, len) > .55 ? spot : col); }
  const s = f ? 1 : -1; for (let i = 0; i < 4; i++) box(g, 5 - i, 4 + (i > 0 ? s : 0) - (i >> 1), 1, 1 + (i >> 1) * 2, lt(col, .25));
  box(g, 8 + (len >> 1), 1, 2, 1, lt(col, .2)); box(g, 8 + (len >> 1), 8, 2, 1, lt(col, .2)); box(g, 5 + len - 2, 3, 1, 1, OUT); box(g, 5 + len - 2, 6, 1, 1, OUT); box(g, 9, 4, len - 6, 1, lt(col, .4));
  return finish(g, .1, .2);
}
function butterfly(f, col) { const g = sheet(11, 9); if (f) { box(g, 4, 2, 2, 5, col); } else { pill(g, 1, 1, 4, 4, 1, col); pill(g, 6, 1, 4, 4, 1, col); box(g, 2, 5, 3, 2, lt(col, .3)); box(g, 6, 5, 3, 2, lt(col, .3)); } box(g, 5, 2, 1, 5, OUT); return g.canvas; }

/* ---------- Trees and plants ---------- */

// Leafy balls, like a tileset tree: feathery leaves laid from the rim up to a bright crown
const leafTones = c => [mix(c, '#143a4a', .62), mix(c, '#143f4a', .42), mix(c, '#14504a', .2), c, lt(c, .16), lt(c, .34), lt(c, .52)];
function foliage(g, clumps, col, o = {}) {
  const T = leafTones(col), { seed = 0, leaf = 5, bloom, much = .86 } = o;
  clumps.forEach(([cx, cy, r, q = r], k) => {
    oval(g, cx, cy, Math.round(r), Math.round(q), T[0]);
    const hy = cy - q * .34, hx = cx - r * .12;
    for (let d = 1.04; d > 0; d -= 2.1 / r) {
      const n = Math.max(4, Math.round(d * r * 2.3));
      for (let i = 0; i < n; i++) {
        const h = hash(i + k * 97 + seed * 31, Math.round(d * 60)), a = (i + h * .8) / n * 6.2832, ex = cx + Math.cos(a) * r * d, ey = cy + Math.sin(a) * q * d;
        const x0 = hx + (ex - hx) * .985, y0 = hy + (ey - hy) * .985, len = leaf * (.7 + h * .7) * Math.min(1, d + .35), dx = x0 - hx, dy = y0 - hy, m = Math.hypot(dx, dy) || 1;
        const light = 1 - d * .95 - Math.cos(a - .9) * .3 * d + (h - .5) * .2, t = Math.max(1, Math.min(6, Math.round(1.4 + light * 4.6)));
        for (let s = 0; s < len; s++) { const px = Math.round(x0 + dx / m * (s - len * .5)), py = Math.round(y0 + dy / m * (s - len * .5) + s * s * .02); box(g, px, py, s < len * .6 ? 2 : 1, 1, T[s > len - 2 ? Math.max(0, t - 2) : t]); }
        if (bloom && h > much && d < .98) { const px = Math.round(x0), py = Math.round(y0); box(g, px, py, 3, 2, bloom); box(g, px, py, 2, 1, lt(bloom, .5)); }
      }
    }
  });
}
// A short trunk with roots spreading into the grass
// pit puts the tree in a square of soil, for trees that grow out of the pavement
function roots(g, cx, base, w, h, col = '#8a5236', pit) {
  if (pit) { box(g, cx - 18, base - 10, 36, 14, '#c9b4a4'); box(g, cx - 18, base - 10, 36, 1, '#f3e6d8'); box(g, cx - 18, base + 2, 36, 2, '#9a8478'); box(g, cx - 16, base - 8, 32, 10, '#6b4a3a'); for (let i = 0; i < 14; i++) box(g, cx - 15 + (hash(i, 5) * 29 | 0), base - 7 + (hash(i, 6) * 8 | 0), 2, 1, i % 2 ? '#8a6450' : '#5fa04a'); }
  else { oval(g, cx, base - 2, w + 13, 6, '#5f9a48'); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = Math.round(cx + Math.cos(a) * (w + 12)), y = Math.round(base - 2 + Math.sin(a) * 6); box(g, x, y - 2, 1, 3, i % 2 ? '#7cb85a' : '#4f8a42'); } }
  for (let j = 0; j < h; j++) { const t = j / h, half = Math.round(w / 2 + Math.pow(t, 3) * w * .75 + Math.pow(1 - t, 3) * w * .35); for (let i = -half; i < half; i++) { const n = hash(i + (j >> 3), cx); box(g, cx + i, base - h + j, 1, 1, i < -half * .45 ? lt(col, .24) : i > half * .4 ? dk(col, .34) : n > .72 ? dk(col, .26) : n < .16 ? lt(col, .18) : col); } }
  for (const [a, l] of pit ? [[-1, 6], [1, 6]] : [[-1, 11], [1, 11], [-.45, 8], [.5, 8]]) for (let i = 0; i < l; i++) { const x = Math.round(cx + a * (w * .8 + i)), y = base - 4 + Math.round(i * .42); box(g, x, y, 2, 3 - (i > l * .6 ? 1 : 0), a < 0 ? lt(col, .12) : dk(col, .2)); box(g, x, y, 2, 1, lt(col, .3)); }
  if (!pit) for (let i = 0; i < 9; i++) { const x = cx - w - 6 + i * (w * 2 + 12) / 8 | 0; box(g, x, base - 1 + i % 2, 1, 3, '#a4d468'); box(g, x + 2, base + i % 2, 1, 2, '#7cb85a'); }
}
const SHAPES = {
  round: { c: [[22, 58, 17, 15], [76, 59, 16, 14], [49, 39, 36, 34]], leaf: 6 },
  fluffy: { c: [[49, 28, 24, 20], [24, 47, 20, 18], [74, 46, 20, 18], [49, 57, 23, 17]], leaf: 5 },
  spiky: { c: [[49, 42, 34, 36]], leaf: 12 },
  open: { c: [[30, 26, 18, 14], [66, 24, 19, 15], [17, 45, 15, 12], [82, 44, 14, 12], [49, 38, 20, 16]], leaf: 5, branch: 1 },
};
function bigTree(col, seed, shape = 'round', bloom, much) {
  const g = sheet(100, 104), s = SHAPES[shape]; roots(g, 49, 97, 13, s.branch ? 50 : 34);
  if (s.branch) for (const [d, l] of [[-1, 26], [1, 26]]) for (let i = 0; i < l; i++) { box(g, 49 + d * i, 66 - Math.round(i * .7), 5, 5, '#8a5236'); box(g, 49 + d * i, 66 - Math.round(i * .7), 5, 1, '#b57a54'); }
  foliage(g, s.c, col, { seed, leaf: s.leaf, bloom, much });
  return finish(g, .06, .12);
}
function smallTree(col, seed, pit) {
  const g = sheet(64, 70); roots(g, 31, 64, 8, 22, undefined, pit);
  foliage(g, seed % 2 ? [[31, 28, 23, 22]] : [[17, 37, 12, 11], [46, 37, 12, 11], [31, 26, 20, 19]], col, { seed, leaf: 5 });
  return finish(g, .06, .12);
}
// A coconut palm looking down on the crown, with fronds all the way round
function palm(seed) {
  const g = sheet(100, 104), cx = 50, cy = 38, col = ['#4a9a50', '#58a64e'][seed & 1];
  oval(g, 50, 97, 13, 4, '#d8bc84');
  for (let i = 0; i < 58; i++) { const x = 47 + Math.round(Math.sin(i / 58 * 1.6 + seed * 2.4) * 5 - Math.sin(seed * 2.4) * 5), w = 6 + (i > 48 ? Math.round((i - 48) / 3) : 0), c = i % 5 === 0 ? '#8a6a4c' : '#b48e66'; box(g, x - (i > 48 ? (i - 48) / 6 | 0 : 0), 40 + i, w, 1, c); box(g, x - (i > 48 ? (i - 48) / 6 | 0 : 0), 40 + i, 2, 1, lt(c, .28)); box(g, x + w - 2 - (i > 48 ? (i - 48) / 6 | 0 : 0), 40 + i, 2, 1, dk(c, .32)); }
  const T = leafTones(col);
  const angles = [-1.57, -2.25, -.9, -2.85, -.3, 2.9, .24, 2.35, .8, 1.57];
  angles.forEach((a, k) => {
    const len = 40, ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 3; i < len; i++) {
      const t = i / len, x = cx + ca * i * 1.08, y = cy + sa * i * .62 + t * t * 17 - Math.sin(t * 3) * 5, l = Math.sin(t * 2.7 + .35) * 8 + 1, tone = sa < -.2 ? 4 : sa > .5 ? 3 : 3;
      for (const d of [-1, 1]) for (let m = 0; m < l; m++) box(g, Math.round(x + ca * m * .7 - sa * d * m * .8), Math.round(y + sa * m * .4 + ca * d * m * .62 + m * .22), 1, 1, T[Math.max(0, tone - (m > l - 3 ? 2 : 0) - (d * ca > 0 ? 1 : 0) - (i % 3 === 0 ? 1 : 0))]);
      box(g, Math.round(x), Math.round(y), 2, 1, T[6]);
    }
  });
  for (const [x, y] of [[-4, 1], [3, 0], [0, 4]]) { oval(g, cx + x, cy + y, 3, 3, '#a8743a'); box(g, cx + x - 1, cy + y - 2, 2, 1, '#e0b070'); }
  return finish(g, .04, .08);
}
function bush(col, seed, bloom) { const g = sheet(44, 38); oval(g, 22, 31, 19, 5, '#5f9a48'); foliage(g, [[22, 19, 18, 15]], col, { seed, leaf: seed % 2 ? 8 : 5, bloom, much: .84 }); return finish(g, .06, .14); }
function hedge(w, seed) { const g = sheet(w + 4, 24), c = []; for (let i = 0; i <= w - 14; i += 9) c.push([9 + i, 11 + hash(i, seed) * 3, 8, 8]); foliage(g, c, '#4f9a50', { seed, leaf: 4 }); return finish(g, .08, .18); }
function flowers(cols, seed) {
  const g = sheet(34, 22);
  for (let i = 0; i < 13; i++) { const x = 3 + hash(i, seed) * 27 | 0, y = 4 + hash(i, seed + 5) * 9 | 0, c = cols[i % cols.length]; box(g, x + 1, y + 2, 1, 16 - y, '#4f8a42'); box(g, x + (i % 2 ? 2 : -1), y + 7, 2, 1, '#6fae55'); box(g, x, y, 3, 3, c); box(g, x, y, 2, 1, lt(c, .4)); box(g, x + 1, y + 1, 1, 1, '#ffe08a'); }
  return finish(g, 0, .1);
}
function pot(kind) {
  const g = sheet(26, 34), c = ['#c0603e', '#4a86a8', '#e8dcc4'][kind % 3];
  if (kind === 0) leaves(g, [[13, 10, 9, 8], [8, 15, 6, 6], [18, 15, 6, 6]], '#5f9f50', { seed: 3, bloom: '#f07a92', much: .8 });
  else if (kind === 1) for (const [a, l] of [[-2.5, 13], [-2, 15], [-1.57, 17], [-1.1, 15], [-.6, 13]]) for (let i = 0; i < l; i++) { const x = 13 + Math.cos(a) * i * .9 | 0, y = 21 + Math.sin(a) * i | 0; box(g, x, y, i < l * .7 ? 3 : 1, 2, i % 3 ? '#4f9458' : '#7cbc6c'); }
  else leaves(g, [[13, 12, 8, 10]], '#7fb35a', { seed: 8, bloom: '#ffd75a', much: .78 });
  pill(g, 7, 21, 12, 10, 1, c); box(g, 6, 20, 14, 3, lt(c, .16)); box(g, 8, 24, 2, 5, lt(c, .28)); box(g, 16, 23, 2, 8, dk(c, .24));
  return finish(g);
}

/* ---------- Street furniture and vehicles ---------- */

function lamp() {
  const g = sheet(18, 66), c = '#4a4a66', b = (...a) => box(g, ...a);
  b(8, 17, 3, 45, c); b(8, 17, 1, 45, lt(c, .35)); b(7, 26, 5, 2, c); b(7, 52, 5, 3, c); b(6, 58, 7, 6, c); b(5, 62, 9, 2, dk(c, .2));
  b(5, 5, 9, 11, c); b(6, 6, 7, 9, '#fff0b0'); b(6, 6, 3, 5, '#fffbe6'); b(9, 6, 1, 9, c); pill(g, 4, 3, 11, 3, 1, c); b(8, 1, 3, 2, c); b(7, 16, 5, 1, lt(c, .3));
  return finish(g);
}
function bench() {
  const g = sheet(42, 24), w = '#b5764a', b = (...a) => box(g, ...a);
  for (const x of [4, 35]) { b(x, 3, 3, 19, '#4a4a66'); b(x, 3, 1, 19, '#7a7a98'); }
  for (const y of [3, 7]) { b(2, y, 38, 3, w); b(2, y, 38, 1, lt(w, .35)); b(2, y + 2, 38, 1, dk(w, .3)); }
  b(1, 12, 40, 5, lt(w, .1)); b(1, 12, 40, 1, lt(w, .45)); b(1, 14, 40, 1, dk(w, .22)); b(1, 16, 40, 1, dk(w, .4));
  return finish(g);
}
function roadSign(name) {
  const w = name.length * 6 + 14, g = sheet(w, 32), b = (...a) => box(g, ...a);
  for (const x of [7, w - 10]) { b(x, 14, 3, 16, '#a9adc0'); b(x, 14, 1, 16, '#dfe2ea'); }
  pill(g, 1, 2, w - 2, 15, 1, '#f3f3f3'); pill(g, 2, 3, w - 4, 13, 1, '#2468a0'); b(3, 4, w - 6, 1, '#4a90c4'); sign(g, name.toUpperCase(), w / 2, 6, '#ffffff', '#174a78');
  return finish(g, .05, .15);
}
function motorbike(col) {
  const g = sheet(52, 36), b = (...a) => box(g, ...a);
  for (const x of [10, 41]) { oval(g, x, 26, 7, 7, '#2b2338'); oval(g, x, 26, 4, 4, '#b9bfcc'); oval(g, x, 26, 2, 2, '#5a5570'); b(x - 3, 21, 3, 1, '#5a5570'); }
  b(8, 11, 20, 4, '#33283f'); b(8, 11, 20, 1, '#5f5478'); pill(g, 7, 15, 19, 7, 2, col); b(9, 16, 12, 1, lt(col, .45)); b(21, 19, 13, 4, col); b(21, 22, 13, 1, dk(col, .3));
  pill(g, 32, 9, 6, 15, 1, col); b(33, 10, 1, 11, lt(col, .4)); b(34, 13, 3, 5, '#fbf3e0'); b(37, 17, 3, 8, '#b9bfcc'); b(17, 22, 11, 6, '#8a93a0'); b(17, 22, 11, 1, '#c4ccd4'); b(4, 26, 18, 3, '#c4ccd4'); b(4, 28, 18, 1, '#8a93a0');
  b(31, 5, 8, 3, '#33283f'); b(28, 4, 5, 2, '#33283f'); b(38, 7, 3, 4, '#fff0b0'); b(31, 1, 3, 3, '#b9bfcc'); b(5, 13, 3, 3, '#ff6a4a'); b(4, 5, 11, 7, '#3b496a'); b(5, 6, 9, 1, '#6a7aa0');
  return finish(g);
}
function bicycle(col) {
  const g = sheet(46, 32);
  for (const x of [10, 35]) for (let a = 0; a < 40; a++) box(g, Math.round(x + Math.cos(a / 40 * 6.28) * 8), Math.round(21 + Math.sin(a / 40 * 6.28) * 8), 2, 2, '#33283f');
  const line = (x0, y0, x1, y1) => { for (let i = 0; i <= 20; i++) box(g, Math.round(x0 + (x1 - x0) * i / 20), Math.round(y0 + (y1 - y0) * i / 20), 2, 2, col); };
  line(10, 21, 18, 10); line(18, 10, 31, 10); line(18, 10, 21, 21); line(21, 21, 31, 10); line(10, 21, 21, 21); line(30, 7, 35, 21);
  box(g, 14, 7, 8, 3, '#33283f'); box(g, 28, 5, 7, 2, '#8a93a0'); box(g, 33, 9, 9, 7, '#c08a4c'); box(g, 33, 11, 9, 1, '#8a5a30'); box(g, 33, 14, 9, 1, '#8a5a30');
  return finish(g, .1, .1);
}
function car(col) {
  const g = sheet(78, 48), b = (...a) => box(g, ...a);
  for (const x of [17, 59]) { oval(g, x, 38, 7, 6, '#2b2338'); }
  pill(g, 2, 13, 74, 27, 5, dk(col, .16));                                   // side of the car
  pill(g, 2, 12, 74, 18, 5, lt(col, .12)); b(6, 13, 64, 2, lt(col, .5));      // bonnet and boot from above
  b(4, 30, 70, 2, lt(col, .3)); b(4, 36, 70, 3, dk(col, .42)); b(60, 15, 1, 13, dk(col, .16)); b(11, 15, 1, 12, dk(col, .16)); b(64, 20, 8, 1, dk(col, .12)); b(64, 23, 8, 1, dk(col, .12));
  // glass all round, then the roof on top
  for (let i = 0; i < 17; i++) { const e = i / 16; b(15 - Math.round(e * 3), 8 + i, 44 + Math.round(e * 6), 1, i < 9 ? '#3f6f92' : '#2f5a7c'); b(54 + Math.round(e * 2), 9 + i, 3, 1, '#8fcadc'); }
  b(16, 24, 42, 5, '#5a93b4'); b(16, 24, 42, 1, '#a9d6e6'); b(37, 23, 3, 7, col); for (const x of [22, 45]) for (let i = 0; i < 5; i++) b(x + 5 - i, 24 + i, 3, 1, '#c9eaf2');
  pill(g, 15, 4, 40, 19, 4, col); pill(g, 17, 5, 34, 13, 3, lt(col, .26)); b(19, 6, 24, 2, lt(col, .6)); b(16, 21, 38, 1, dk(col, .3));
  b(38, 31, 1, 6, dk(col, .4)); b(32, 32, 4, 1, lt(col, .6)); b(51, 32, 4, 1, lt(col, .6)); b(72, 26, 4, 5, '#fff0b0'); b(2, 26, 3, 5, '#e8503f'); b(73, 34, 3, 3, '#dfe3ea'); b(2, 34, 3, 3, '#dfe3ea');
  for (const x of [17, 59]) { oval(g, x, 38, 8, 7, dk(col, .5)); oval(g, x, 39, 6, 6, '#2b2338'); oval(g, x, 39, 3, 3, '#c4ccd4'); }
  return finish(g, .12, .2);
}
function fence(w) { const g = sheet(w + 2, 24), c = '#fbf6ea'; box(g, 1, 9, w, 2, dk(c, .16)); box(g, 1, 16, w, 2, dk(c, .16)); for (let x = 2; x < w - 2; x += 6) { box(g, x, 5, 4, 17, c); box(g, x + 1, 3, 2, 2, c); box(g, x + 3, 5, 1, 17, dk(c, .16)); } return finish(g, .05, .22); }
function railing(w) { const g = sheet(w + 2, 28), c = '#46506a'; box(g, 1, 6, w, 2, c); box(g, 1, 21, w, 2, c); for (let x = 2; x < w; x += 5) { box(g, x, 3, 2, 22, c); box(g, x, 3, 1, 20, lt(c, .3)); } for (const x of [1, w - 4]) { box(g, x, 2, 4, 24, '#c9a78c'); box(g, x, 2, 1, 24, '#ecd2b8'); box(g, x - 0, 1, 4, 2, '#f3dfc6'); } return finish(g, .05, .15); }
function postbox() { const g = sheet(18, 34), c = '#d8393c'; pill(g, 3, 3, 12, 24, 2, c); box(g, 2, 6, 14, 2, dk(c, .2)); box(g, 5, 10, 8, 2, OUT); box(g, 6, 15, 6, 5, '#fbf3e0'); box(g, 5, 4, 5, 1, lt(c, .5)); box(g, 5, 27, 8, 4, '#33283f'); return finish(g); }
function bin(c) { const g = sheet(18, 26); pill(g, 3, 6, 12, 17, 1, c); box(g, 2, 4, 14, 4, lt(c, .15)); box(g, 3, 4, 10, 1, lt(c, .5)); for (const x of [6, 9, 12]) box(g, x, 10, 1, 11, dk(c, .25)); return finish(g); }
function crates() { const g = sheet(38, 26); for (const [x, y, c, f] of [[2, 11, '#c08a4c', '#e8772e'], [20, 11, '#c08a4c', '#6fae55'], [11, 1, '#4a86a8', '#d8433f']]) { box(g, x, y + 3, 16, 10, c); for (let i = 0; i < 3; i++) { box(g, x, y + 3 + i * 4, 16, 1, lt(c, .3)); box(g, x, y + 5 + i * 4, 16, 1, dk(c, .35)); } for (let i = 0; i < 5; i++) { box(g, x + 1 + i * 3, y + i % 2, 3, 3, f); box(g, x + 1 + i * 3, y + i % 2, 1, 1, lt(f, .5)); } } return finish(g); }
function cafeTable(col) {
  const g = sheet(56, 58), b = (...a) => box(g, ...a);
  for (const x of [4, 41]) { oval(g, x + 5, 48, 5, 3, dk(col, .1)); oval(g, x + 5, 46, 5, 3, lt(col, .1)); b(x + 1, 49, 2, 5, dk(col, .4)); b(x + 7, 49, 2, 5, dk(col, .4)); }
  b(26, 40, 4, 14, '#6a6480'); oval(g, 28, 41, 14, 6, '#c9c0c4'); oval(g, 28, 39, 14, 6, '#fdfaf4'); b(18, 37, 4, 3, '#fff'); b(19, 37, 2, 1, '#6b3a20'); b(35, 38, 4, 3, '#e8953a'); b(27, 20, 2, 19, '#8a93a0');
  parasol(g, 28, 18, 25, 14, col, '#fbf3e0', 8);
  return finish(g, .08, .14);
}

/* ---------- The park ---------- */

function swing(f) {
  const g = sheet(74, 60), p = '#d8433f', b = (...a) => box(g, ...a);
  for (const [x, d] of [[5, 1], [67, -1]]) for (let i = 0; i < 48; i++) { b(x + Math.round(i / 11 * -d) + 2, 6 + i, 3, 1, p); b(x + Math.round(i / 11 * d) + 2, 6 + i, 3, 1, dk(p, .2)); }
  b(4, 4, 68, 4, p); b(4, 4, 68, 1, lt(p, .5));
  [[24, [-7, 0, 7, 0][f]], [48, [5, 0, -5, 0][f]]].forEach(([x, s], k) => { for (let i = 0; i < 32; i++) { b(x - 5 + Math.round(s * i / 32), 8 + i, 1, 1, '#8a93a0'); b(x + 5 + Math.round(s * i / 32), 8 + i, 1, 1, '#8a93a0'); } b(x - 7 + s, 40 - Math.abs(s) / 4 | 0, 15, 3, k ? '#3e8fb0' : '#f2b632'); });
  return finish(g, .1, .12);
}
function slide() { const g = sheet(68, 58), b = (...a) => box(g, ...a); for (const x of [6, 18]) { b(x, 16, 3, 38, '#8a93a0'); b(x, 16, 1, 38, '#d5dbe4'); } for (let y = 22; y < 54; y += 6) b(9, y, 9, 2, '#a9b2c0'); b(4, 14, 22, 4, '#3e8fb0'); b(5, 4, 3, 11, '#3e8fb0'); b(22, 4, 3, 11, '#3e8fb0'); pill(g, 3, 2, 24, 4, 1, '#f2b632'); for (let i = 0; i < 40; i++) { const y = 15 + Math.round(Math.pow(i / 40, .85) * 34); b(25 + i, y, 1, 7, '#f0c040'); b(25 + i, y, 1, 2, '#ffe690'); b(25 + i, y + 6, 1, 2, '#c08a2a'); } return finish(g, .1, .15); }
function springDuck(f) { const g = sheet(32, 34), x = f, b = (...a) => box(g, ...a); for (let i = 0; i < 9; i++) b(12 + i % 2 * 2 + (x * (9 - i) / 9 | 0), 21 + i, 6, 1, '#6a6480'); pill(g, 6 + x, 12, 18, 10, 3, '#ffd23f'); pill(g, 17 + x, 3, 11, 12, 3, '#ffdf6a'); b(27 + x, 8, 4, 3, '#f08a3a'); b(22 + x, 7, 2, 2, OUT); b(10 + x, 15, 7, 3, '#f0b52a'); b(10, 30, 11, 2, '#8a93a0'); return finish(g); }
function gazebo() {
  const g = sheet(116, 108), b = (...a) => box(g, ...a), w = '#a5683c';
  pill(g, 8, 86, 100, 18, 3, '#c9b8a8'); b(10, 87, 96, 2, '#e8dccd'); b(8, 97, 100, 5, '#a08c84'); for (let x = 14; x < 104; x += 8) b(x, 90, 1, 6, '#b3a194');
  for (const x of [15, 43, 69, 97]) { b(x, 50, 5, 40, w); b(x, 50, 2, 40, lt(w, .35)); b(x + 4, 50, 1, 40, dk(w, .4)); }
  for (const [x, n] of [[20, 23], [74, 23]]) { b(x, 74, n, 3, w); b(x, 74, n, 1, lt(w, .4)); for (let i = 2; i < n; i += 4) b(x + i, 77, 2, 10, dk(w, .1)); b(x + 2, 82, n - 4, 5, '#c98a52'); b(x + 2, 82, n - 4, 1, '#eab37c'); }
  hipRoof(g, 3, 2, 110, 58, '#4f9a8e', { ridge: 0, at: .4, taper: 12, seed: 4 });
  for (let x = 4; x < 111; x += 6) b(x, 60, 4, 3, '#f3dfc0'); b(56, 17, 4, 8, '#f2c14a'); b(54, 23, 8, 3, '#f2c14a'); b(56, 17, 1, 8, '#fff0b0');
  return finish(g, .1, .15);
}
function fountain(f) {
  const g = sheet(76, 66), b = (...a) => box(g, ...a), s = '#c9c3cf';
  oval(g, 38, 46, 36, 17, s); oval(g, 38, 44, 36, 16, lt(s, .4)); oval(g, 38, 44, 31, 13, '#3f9dc0'); oval(g, 38, 46, 29, 11, '#5bb8d4');
  for (let i = 0; i < 7; i++) { const a = i * .9 + f * .5, r = 14 + (i * 5 + f * 3) % 13; b(38 + Math.cos(a) * r | 0, 45 + Math.sin(a) * r * .4 | 0, 5, 1, '#c4ecf2'); }
  b(35, 20, 6, 27, s); b(35, 20, 2, 27, lt(s, .5)); oval(g, 38, 27, 15, 5, s); oval(g, 38, 25, 15, 4, lt(s, .45)); oval(g, 38, 25, 12, 3, '#5bb8d4'); b(36, 12, 4, 10, lt(s, .2));
  for (const d of [-1, 1]) for (let i = 0; i < 15; i++) { if ((i + f) % 4 === 0) continue; b(38 + d * (i + 1) - (d < 0 ? 1 : 0), 10 + (i * i * .075 | 0), 2, 3, '#dff6fa'); b(38 + d * (13 + (i >> 2)), 27 + i, 1, 1 + (i + f) % 2, '#dff6fa'); }
  b(37, 5 + f % 2, 2, 7, '#ffffff'); for (const x of [22, 30, 46, 54]) if ((x + f) % 3) b(x, 41 + (x + f) % 3, 4, 1, '#fff');
  return finish(g, .05, .14);
}
function iceCart() { const g = sheet(60, 66), b = (...a) => box(g, ...a); b(28, 14, 3, 26, '#a9b2c0'); awning(g, 5, 5, 49, '#f08aa8', '#fffaf2', 10); pill(g, 8, 3, 43, 3, 1, '#f7b8c8'); pill(g, 6, 34, 48, 22, 2, '#fdf6ec'); b(7, 35, 46, 2, '#ffffff'); b(6, 50, 48, 5, '#74c4d0'); b(11, 39, 14, 9, '#fbd0dc'); b(17, 40, 3, 3, '#fff'); b(16, 43, 5, 1, '#f08aa8'); b(17, 44, 3, 3, '#d99a4e'); for (const [x, c] of [[30, '#f08aa8'], [37, '#8a5a3a'], [44, '#9ad48a']]) { b(x, 40, 6, 5, c); b(x, 40, 6, 1, lt(c, .5)); } for (const x of [15, 45]) { oval(g, x, 57, 6, 6, '#33283f'); oval(g, x, 57, 3, 3, '#f2c14a'); } b(52, 38, 6, 2, '#8a93a0'); return finish(g); }

/* ---------- The sea ---------- */

// An open wooden boat from above: you can see the ribs, the benches and whatever is on board
function boat(c1, c2, o = {}) {
  const W = 128, g = sheet(W + 6, 112), cy = 66, D = 21, wood = '#c08a5a', b = (...a) => box(g, ...a);
  const at = x => { const k = Math.abs((x / (W - 1) - .47) / .53), d = D * Math.pow(Math.max(0, 1 - Math.pow(k, 2.5)), .72), lift = Math.pow(k, 3) * 13; return [cy - d - lift, cy + d - lift, Math.max(3, 15 * (1 - Math.pow(k, 5)))]; };
  for (let x = 0; x < W; x++) {
    let [t, u, h] = at(x); t = Math.round(t); u = Math.round(u); h = Math.round(h); const X = 3 + x;
    b(X, u, 1, h, c1); b(X, u + 1, 1, 3, c2); b(X, u + 4, 1, 1, '#fbf3e0'); b(X, u + h - 4, 1, 4, dk(c1, .4)); if (x % 16 === 0) b(X, u + 5, 1, h - 8, dk(c1, .22));
    b(X, t, 1, u - t, dk(wood, .34));                                          // inside
    const wall = Math.min(9, (u - t) * .4 | 0); b(X, t + 3, 1, wall, x % 9 < 2 ? lt(wood, .16) : dk(wood, .16)); // far side, with ribs
    for (let y = t + 3 + wall; y < u - 1; y++) b(X, y, 1, 1, (y - cy + 60) % 5 === 0 ? dk(wood, .4) : hash(x >> 4, y) > .7 ? lt(wood, .12) : wood);
    b(X, t, 1, 3, lt(c2, .12)); b(X, t, 1, 1, lt(c2, .55)); b(X, u - 2, 1, 3, lt(c2, .16)); b(X, u - 2, 1, 1, lt(c2, .6));
  }
  for (const x of o.cabin ? [92] : [30, 62, 94]) { const [t, u] = at(x).map(Math.round); b(x, t + 4, 10, u - t - 5, '#e8bc84'); b(x, t + 4, 1, u - t - 5, '#ffe2b4'); b(x + 9, t + 4, 1, u - t - 5, dk(wood, .35)); b(x + 10, t + 6, 2, u - t - 8, dk(wood, .5)); }
  const net = (x, y) => { foliage(g, [[x, y, 11, 7]], '#58a89a', { seed: x, leaf: 3 }); for (const [a, d] of [[-6, -1], [2, 3], [6, -3]]) oval(g, x + a, y + d, 2, 2, '#f08a3a'); };
  const catchBox = (x, y) => { b(x, y, 17, 13, dk('#e8f0f4', .1)); b(x, y, 17, 8, '#d4eaf2'); b(x, y + 8, 17, 1, '#fff'); for (let i = 0; i < 4; i++) { b(x + 1 + i * 4, y + 1 + i % 2 * 3, 6, 3, ['#7fa4c0', '#f08a5a'][i % 2]); b(x + 1 + i * 4, y + 1 + i % 2 * 3, 4, 1, '#eaf6f8'); } };
  if (o.cabin) {
    // a little wheelhouse with its roof showing
    planks(g, 24, 56, 34, 17, '#f0e4cc', 3); b(24, 72, 34, 1, dk(wood, .5)); for (const x of [28, 43]) win(g, x, 60, 9, 7, { f: c2, lit: false });
    pill(g, 20, 32, 42, 25, 2, c2); pill(g, 22, 33, 38, 20, 2, lt(c2, .2)); for (let i = 27; i < 58; i += 6) b(i, 34, 1, 18, dk(c2, .1)); b(22, 34, 38, 1, lt(c2, .6)); b(34, 38, 14, 9, dk(c2, .35)); b(35, 38, 12, 7, '#fbf3e0'); b(35, 41, 12, 1, dk(c2, .1));
    net(76, 66); catchBox(104, 56);
  } else { net(50, 70); catchBox(76, 58); b(12, 58, 12, 9, '#c9a878'); }
  if (o.mast) {
    // mast with the sail rolled along its boom
    b(67, 6, 4, 58, '#8a5a3a'); b(67, 6, 1, 58, '#c89468'); oval(g, 69, 64, 4, 2, dk(wood, .5));
    for (let i = 0; i < 84; i++) { const x = 28 + i, y = 34 - Math.round(i * .3), puff = Math.round(3 + Math.abs(Math.sin(i / 84 * 9.4)) * 4); b(x, y, 1, puff + 2, '#fbf4e4'); b(x, y + puff, 1, 2, '#d8cbb8'); b(x, y - 2, 1, 2, '#8a5a3a'); if (i % 17 === 8) b(x, y - 2, 2, puff + 5, '#a5764e'); }
    for (const [x0, y0, x1, y1] of [[69, 8, 122, 50], [69, 8, 10, 50], [28, 34, 12, 52]]) for (let i = 0; i <= 60; i++) b(Math.round(x0 + (x1 - x0) * i / 60), Math.round(y0 + (y1 - y0) * i / 60), 1, 1, '#7a5a4a');
  } else if (o.cabin) { b(66, 16, 3, 42, '#8a5a3a'); b(66, 16, 1, 42, '#c89468'); for (let i = 0; i < 9; i++) b(69 + i, 18 + (i >> 1), 1, 9 - i, i < 4 ? '#f6b83a' : '#f08a3a'); }
  const [, eu] = at(112).map(Math.round); oval(g, 115, eu + 5, 3, 2, '#fff'); b(115, eu + 4, 2, 2, OUT);
  return finish(g, .08, .16);
}
// A rowing boat pointing away from you, tied to the jetty
function rowboat(c) {
  const g = sheet(38, 78), b = (...a) => box(g, ...a), half = y => Math.round(y < 26 ? 15 * Math.pow(Math.max(0, y) / 26, .62) : 15 - Math.max(0, y - 50) * .16);
  for (let y = 0; y < 66; y++) { const w = half(y); if (!w) continue; b(19 - w, 4 + y, w * 2, 1, lt(c, .24)); b(19 - w, 4 + y, 1, 1, lt(c, .5)); if (w > 4) { b(22 - w, 4 + y, w * 2 - 6, 1, dk(c, .3)); b(22 - w, 4 + y, 2, 1, dk(c, .46)); for (let x = -9; x < 10; x += 6) if (Math.abs(x) < w - 4) b(19 + x, 4 + y, 1, 1, dk(c, .5)); } }
  const w = half(65); b(19 - w, 67, w * 2, 3, lt(c, .3)); b(19 - w, 70, w * 2, 5, dk(c, .22)); b(19 - w, 72, w * 2, 1, dk(c, .4));
  for (const y of [26, 48]) { const k = half(y) - 2; b(19 - k, y + 4, k * 2, 7, lt(c, .12)); b(19 - k, y + 4, k * 2, 1, lt(c, .5)); b(19 - k, y + 11, k * 2, 2, dk(c, .55)); }
  for (let i = 0; i < 40; i++) { b(25 + (i >> 4), 20 + i, 2, 1, '#e0b888'); } b(26, 58, 4, 8, '#e0b888');
  return finish(g, .06, .16);
}
function sampan(c) { return boatSmall(c); }
function boatSmall(c) {
  const g = sheet(76, 42), b = (...a) => box(g, ...a);
  for (let x = 0; x < 70; x++) { const k = Math.abs(x / 69 - .5) * 2, d = 11 * Math.pow(1 - Math.pow(k, 2.6), .7), l = Math.pow(k, 3) * 7, t = Math.round(20 - d - l), u = Math.round(20 + d - l), h = Math.round(9 * (1 - Math.pow(k, 5))) + 2, X = 3 + x; b(X, u, 1, h, c); b(X, u + h - 3, 1, 3, dk(c, .4)); b(X, t, 1, u - t, dk(c, .4)); b(X, t + 2, 1, Math.min(5, u - t), x % 8 < 2 ? c : dk(c, .2)); for (let y = t + 7; y < u - 1; y++) b(X, y, 1, 1, y % 4 ? dk(c, .1) : dk(c, .45)); b(X, t, 1, 2, lt(c, .45)); b(X, u - 1, 1, 2, lt(c, .4)); }
  for (const x of [20, 36, 52]) { b(x, 11, 6, 17, lt(c, .3)); b(x, 11, 1, 17, lt(c, .6)); b(x + 6, 13, 2, 14, dk(c, .55)); }
  for (let i = 0; i < 40; i++) b(18 + i, 18 + (i >> 3), 1, 2, '#e8c494'); b(12, 16, 9, 5, '#e8c494');
  return finish(g, .08, .18);
}
// Things on the fishing deck
function barrel(fishy) { const g = sheet(26, 34), b = (...a) => box(g, ...a); pill(g, 3, 13, 20, 18, 3, '#a56a44'); for (const y of [17, 25]) { b(3, y, 20, 2, '#5a6f98'); b(3, y, 20, 1, '#8fa4c8'); } for (const x of [7, 13, 18]) b(x, 13, 1, 17, '#7a4a34'); oval(g, 13, 13, 10, 5, '#c98a5c'); oval(g, 13, 13, 8, 3, '#4a3040'); if (fishy) for (const [x, y, c] of [[7, 5, '#5f8fc0'], [12, 2, '#7fb0d0'], [17, 5, '#5f9ac0'], [10, 8, '#8fc0d8'], [15, 8, '#4f7fb0']]) { pill(g, x - 2, y, 5, 10, 1, c); b(x - 2, y, 1, 8, lt(c, .5)); b(x - 3, y - 1, 7, 2, dk(c, .1)); } return finish(g); }
function sacks() { const g = sheet(44, 34), sk = (x, y, r) => { oval(g, x, y, r, r - 1, '#b8a080'); oval(g, x - 1, y - 2, r - 3, r - 4, '#d4c0a0'); box(g, x - 3, y - r - 2, 6, 4, '#c8b290'); box(g, x - 3, y - r + 1, 6, 1, '#7a5a40'); for (let i = -r + 3; i < r - 2; i += 4) box(g, x + i, y + 1, 1, r - 4, '#9a8468'); }; sk(22, 13, 10); sk(12, 22, 9); sk(32, 22, 9); return finish(g); }
function netRack() { const g = sheet(68, 66), w = '#7a4a34', b = (...a) => box(g, ...a); for (let y = 10; y < 52; y++) for (let x = 9; x < 59; x++) if ((x + y) % 7 === 0 || (x - y + 70) % 7 === 0) b(x, y + Math.round(Math.sin((x - 9) / 50 * 3.14) * (y > 44 ? 3 : 0)), 1, 1, '#4f6f98'); for (const [x, y] of [[14, 50], [26, 52], [40, 52], [52, 50]]) oval(g, x, y, 2, 2, '#f08a3a'); for (const x of [5, 59]) { b(x, 4, 4, 58, w); b(x, 4, 1, 58, lt(w, .4)); b(x - 2, 59, 8, 4, w); b(x - 2, 59, 8, 1, lt(w, .4)); } b(3, 6, 62, 4, w); b(3, 6, 62, 1, lt(w, .45)); return finish(g, .06, .16); }
function fishRack() { const g = sheet(68, 58), w = '#7a4a34', b = (...a) => box(g, ...a); for (const x of [5, 59]) { b(x, 4, 4, 50, w); b(x, 4, 1, 50, lt(w, .4)); b(x - 2, 51, 8, 4, w); b(x - 2, 51, 8, 1, lt(w, .4)); } b(3, 6, 62, 4, w); b(3, 6, 62, 1, lt(w, .45)); [[14, 26, '#6fae7a'], [26, 18, '#6f9fc8'], [38, 28, '#5f8fb8'], [50, 20, '#d8b050']].forEach(([x, l, c]) => { b(x + 2, 10, 1, 4, '#e8dcc4'); for (let i = 0; i < l; i++) { const k = Math.max(1, Math.round(Math.sin((i + 2) / (l + 3) * 3.14) * 4)); b(x + 2 - k, 13 + i, k * 2, 1, c); b(x + 2 - k, 13 + i, 1, 1, lt(c, .5)); b(x + 2, 13 + i, Math.max(1, k - 1), 1, lt(c, .3)); } b(x - 1, 13 + l, 7, 3, dk(c, .1)); b(x + 1, 16, 1, 1, OUT); }); return finish(g, .06, .16); }
function pierPost() { const g = sheet(12, 34); box(g, 2, 3, 8, 28, '#8a5f42'); box(g, 2, 3, 2, 28, '#b98a62'); box(g, 8, 3, 2, 28, '#5f3f34'); oval(g, 6, 4, 4, 2, '#c99a70'); box(g, 2, 14, 8, 1, '#e8dcc4'); box(g, 2, 16, 8, 1, '#e8dcc4'); box(g, 2, 25, 8, 6, '#4f6a50'); return finish(g); }
function net() { const g = sheet(42, 28); leaves(g, [[14, 14, 11, 8], [27, 16, 12, 8]], '#4f9c90', { seed: 4 }); for (const [x, y] of [[6, 10], [16, 6], [27, 8], [35, 15], [21, 19]]) { oval(g, x, y, 3, 3, '#f08a3a'); box(g, x - 1, y - 2, 1, 1, '#ffd0a0'); } return finish(g, .05, .16); }
function fishBox() { const g = sheet(30, 24); box(g, 2, 9, 26, 12, '#f3f3f0'); box(g, 2, 9, 26, 2, '#ffffff'); box(g, 2, 18, 26, 3, '#c4ccd4'); box(g, 4, 5, 22, 5, '#cfeaf2'); for (let i = 0; i < 4; i++) { box(g, 5 + i * 5, 4 + i % 2 * 2, 7, 3, ['#8fa8c0', '#f08a5a'][i % 2]); box(g, 5 + i * 5, 4 + i % 2 * 2, 5, 1, '#e8f3f6'); box(g, 11 + i * 5, 4 + i % 2 * 2, 1, 1, OUT); } return finish(g); }
function beachBrolly(c) { const g = sheet(72, 70); box(g, 35, 24, 3, 42, '#e8dcc4'); box(g, 37, 24, 1, 42, '#a59884'); oval(g, 36, 66, 5, 2, '#d8bc84'); parasol(g, 36, 23, 33, 19, c, '#fffaf0', 10); return finish(g, .08, .12); }
function deckChair(c) { const g = sheet(38, 24); for (let i = 0; i < 26; i++) { box(g, 5 + i, 5 + (i < 10 ? i : 10 + (i - 10) / 8 | 0), 1, 6, i % 6 < 3 ? c : '#fffaf0'); } box(g, 9, 14, 2, 8, '#a5683c'); box(g, 28, 16, 2, 6, '#a5683c'); box(g, 5, 11, 26, 1, '#7a4a2c'); return finish(g); }

function tinSprite() { const g = sheet(15, 18); pill(g, 2, 2, 11, 14, 1, '#fbf6ea'); box(g, 2, 2, 11, 2, '#c4ccd4'); box(g, 2, 14, 11, 2, '#a9b2c0'); box(g, 2, 6, 11, 6, '#3e8fb0'); oval(g, 7, 9, 3, 2, '#fff'); box(g, 3, 4, 1, 10, '#ffffff'); return finish(g); }
function fishSprite() { const g = sheet(24, 16); for (let i = 0; i < 15; i++) { const h = Math.round(Math.sin((i + 2) / 17 * Math.PI) * 5); box(g, 7 + i, 8 - h, 1, h * 2 || 1, '#8fb4cc'); box(g, 7 + i, 8, 1, h || 1, '#e8f3f6'); } box(g, 2, 3, 3, 3, '#6f94b0'); box(g, 2, 10, 3, 3, '#6f94b0'); box(g, 4, 6, 4, 4, '#6f94b0'); box(g, 18, 6, 2, 2, OUT); box(g, 11, 5, 5, 1, '#c4dce8'); return finish(g); }
function bungkus(col) { const g = sheet(18, 28); box(g, 7, 2, 1, 9, '#d8433f'); box(g, 10, 2, 1, 9, '#d8433f'); box(g, 8, 1, 2, 1, '#d8433f'); box(g, 12, 3, 2, 14, '#ffffff'); box(g, 13, 3, 1, 14, '#e85a5a'); box(g, 6, 9, 7, 3, '#dfeef0'); pill(g, 3, 12, 12, 13, 2, '#e8f3f4'); pill(g, 4, 15, 10, 9, 2, col); box(g, 5, 16, 2, 6, lt(col, .5)); box(g, 4, 14, 10, 1, '#fff'); return finish(g, .1, .14); }
function ball() { const g = sheet(13, 13); oval(g, 6, 6, 5, 5, '#ffffff'); box(g, 5, 4, 3, 3, OUT); box(g, 2, 7, 2, 2, OUT); box(g, 9, 7, 2, 2, OUT); return finish(g); }

// One 96x96 tile of water: small ripples that open, drift and fade, looping after twelve frames
function waterTile(f) {
  const N = 96, s = sheet(N, N), dot = (x, y, w, c) => { box(s, (x % N + N) % N, (y % N + N) % N, w, 1, c); if ((x % N + N) % N + w > N) box(s, 0, (y % N + N) % N, (x % N + N) % N + w - N, 1, c); };
  box(s, 0, 0, N, N, '#48b0cc');
  for (let i = 0; i < 26; i++) { const x = hash(i, 71) * N | 0, y = hash(i, 72) * N | 0, l = 12 + hash(i, 73) * 22 | 0; for (let k = 0; k < 3; k++) dot(x + k * 3 + Math.round(Math.sin((f / 12 + i / 5) * 6.283)), y + k, l - k * 5, '#41a6c4'); }
  for (let i = 0; i < 44; i++) {
    const t = (f / 12 + hash(i, 74)) % 1, x = (hash(i, 75) * N | 0) + Math.round(t * 5), y = hash(i, 76) * N | 0, full = 5 + hash(i, 77) * 11 | 0, l = Math.round(full * Math.sin(t * Math.PI));
    if (l < 2) continue;
    const c = i % 5 === 0 ? '#e4f9fc' : i % 2 ? '#7fd3e2' : '#63c2d8';
    dot(x - (l >> 1), y, l, c); if (l > 6) { dot(x - (l >> 1) - 2, y - 1, 3, c); dot(x + (l >> 1) - 1, y - 1, 3, c); }
  }
  return s.canvas;
}

function makeArt() {
  const people = {}, brolly = {}, wingCache = {}, two = fn => [fn(0), fn(1)];
  for (const who in LOOKS) { people[who] = {}; for (const d of 'dur') people[who][d] = [0, 1, 2, 3].map(s => person(d, s, LOOKS[who])); }
  for (const [who, c] of [['you', '#f6bc3a'], ['pakmat', '#4a5f98'], ['ahma', '#ee7f9c'], ['devi', '#3f9a92'], ['mei', '#b48ae0'], ['lina', '#e8705a']]) brolly[who] = [umbrella(c, 0), umbrella(c, 1)];
  return {
    people, brolly, seat: Object.fromEntries(['you', 'lim', 'muthu', 'hana', 'sofea', 'razak'].map(w => [w, [seated(LOOKS[w], 0), seated(LOOKS[w], 1)]])), leaps: ['#e8765a', '#5f9ac0'].map(leapPoses), water: Array.from({ length: 12 }, (_, f) => waterTile(f)), cat: [cat(0), cat(1), cat(2), cat(3)], comel: [0, 1, 2, 3].map(f => cat(f, '#b4b0c0', '#8a859c')),
    hen: two(f => chicken(f)), chick: two(f => chicken(f, 1)), duck: two(duck), crab: two(crab), gull: [gull(0), gull(1), gull(2), gull(3)],
    koi: [['#f4803a', '#fff6ee'], ['#fff6ee', '#e8503a'], ['#f6c03a', 0]].map(([a, b]) => two(f => fish(f, a, b))),
    fishes: [['#5f8fc0', '#a9d4ea', 12], ['#f0a03a', '#fff0c0', 11], ['#7f6fc0', '#c4b4f0', 15]].map(([a, b, n]) => two(f => fish(f, a, b, n))),
    wing: c => wingCache[c] ||= two(f => butterfly(f, c)), ball: ball(), tin: tinSprite(), fish: fishSprite(),
    pool: glowSprite(52, 26, '#ffcf7a'), halo: glowSprite(26, 26, '#ffd98a'),
  };
}

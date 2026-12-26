// The animals of Kenya, the safari jeep and the other bigger drawings for the trip. The map and what you do there are in kenya.js.

/* ---------- Shaping animals ---------- */

// Every animal is a handful of rounded parts, like clay: [x, y, radius, x2, y2, radius2, how near it is, what it is made of, how flat].
// Where parts meet they melt together, light falls on them from the top left, and a part that stands in front of another gets a dark edge.
// ink(x, y, what, tone, along, across) picks the colour; tone runs from 0 (bright) to 6 (dark).
function clay(W, H, parts, ink, { k = 1, soft = 3, line = 2.6, edge = .78 } = {}) {
  const w = Math.ceil(W * k), h = Math.ceil(H * k), g = sheet(w, h), high = new Float32Array(w * h).fill(-99), who3 = new Int16Array(w * h).fill(-1), along = new Float32Array(w * h);
  parts.forEach((p, n) => {
    const [x0, y0, r0, x1 = x0, y1 = y0, r1 = r0, z = 0, , flat = 1] = p, R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    for (let y = Math.max(1, Math.floor((Math.min(y0, y1) - R) * k)); y < Math.min(h - 1, (Math.max(y0, y1) + R) * k + 1); y++) for (let x = Math.max(1, Math.floor((Math.min(x0, x1) - R) * k)); x < Math.min(w - 1, (Math.max(x0, x1) + R) * k + 1); x++) {
      const X = (x + .5) / k, Y = (y + .5) / k, t = L ? Math.max(0, Math.min(1, ((X - x0) * dx + (Y - y0) * dy) / L)) : 0, r = r0 + (r1 - r0) * t, d = (X - x0 - dx * t) ** 2 + (Y - y0 - dy * t) ** 2; if (d > r * r) continue;
      const i = y * w + x, q = z + Math.sqrt(r * r - d) * flat, was = high[i]; if (q > was) { who3[i] = n; along[i] = t; } const near = soft - Math.abs(q - was); high[i] = Math.max(q, was) + (near > 0 && was > -90 ? near * near / soft * .25 : 0);
    }
  });
  const at = (i, j, own) => { const v = high[j]; return v < -90 ? own - 2.5 : v; };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, own = high[i]; if (own < -90) continue; const a = at(i, i - 1, own), b = at(i, i + 1, own), c = at(i, i - w, own), d = at(i, i + w, own), nx = (a - b) * k / 2, ny = (c - d) * k / 2, n = Math.hypot(nx, ny, 1), light = (nx * -.46 + ny * -.72 + .52) / n;
    const front = Math.max(high[i - 1], high[i + 1], high[i - w], high[i + w]) - own, p = parts[who3[i]], tone = 3.9 - light * 3.9 + (front > line ? 2.4 : 0); box(g, x, y, 1, 1, ink((x + .5) / k, (y + .5) / k, p[7] || 0, tone, along[i], who3[i], front > line));
  }
  return finish(g, .02, .08, edge);
}
const tinge = (T, q) => T[Math.max(0, Math.min(T.length - 1, Math.round(q * (T.length - 1) / 6)))];
// A leg in two pieces. at is where it hangs from, foot where it ends; t is its place in the step, and still is a leg that just stands
function legOf(x, y0, y1, r, t, reach, z, what, knee = .5, bendy = 1) {
  const go = t === null ? 0 : Math.sin(t) * reach, up = t === null ? 0 : Math.max(0, Math.cos(t)) * reach * .5, kx = x + go * .45 + (t === null ? 0 : Math.max(0, Math.cos(t)) * reach * .35 * bendy), ky = y0 + (y1 - y0) * knee - up * .4;
  return [[x, y0, r[0], kx, ky, r[1], z, what], [kx, ky, r[1], x + go, y1 - up - r[2], r[2], z, what]];
}
const pace4 = f => f === null || f === undefined ? [null, null, null, null] : [0, 1, 2, 3].map(i => (f / 4 + [0, .5, .25, .75][i]) * 6.283);   // front near, front far, back near, back far

/* ---------- Elephants ---------- */

const ELE = ['#e2dad2', '#c2b8b4', '#a0969c', '#7e7486', '#5e566e', '#443d58'], IVORY = ['#fffaf0', '#f6e6c8', '#d4b890', '#a88a70'];
const TRUNKS = {
  down: [[110, 48, 7.4], [116, 62, 6], [117, 76, 4.8], [121, 87, 3.6], [126, 89, 2.8]], sway: [[110, 48, 7.4], [117, 61, 6], [120, 75, 4.8], [126, 84, 3.6], [131, 84, 2.8]],
  up: [[110, 44, 7.4], [120, 46, 6.2], [127, 36, 5.2], [127, 23, 4.2], [132, 13, 3.4], [138, 10, 2.8]], eat: [[110, 48, 7.4], [118, 60, 6], [120, 70, 5], [115, 76, 4], [109, 69, 3.2], [107, 62, 2.8]],
  drink: [[110, 48, 7.4], [118, 62, 6], [122, 76, 4.8], [127, 90, 3.8], [130, 95, 3.2]],
};
// walk is the frame of the step, or null. ear 0 lies back, 1 flaps out. baby has a big head, no tusks and a bit of fluff
function elephantArt({ walk = null, trunk = 'down', ear = 0, tail = 0, baby = 0, k = baby ? .44 : .84 } = {}) {
  const [a, b, c, d] = pace4(walk), hy = baby ? 3 : 0, bob = walk === null ? 0 : walk & 1, T = TRUNKS[trunk], P = [];
  P.push(...legOf(88, 62, 97, [10, 8, 7.4], b, 7, -13, 3), ...legOf(51, 62, 97, [11, 8, 7.2], d, 7, -13, 3));
  P.push([24, 44 + bob, 2.2, 18 - tail * 3, 64, 1.5, -2, 1], [18 - tail * 3, 64, 1.8, 17 - tail * 4, 71, 2.4, -2, 5]);
  P.push([44, 46 + bob, 24, 44, 50 + bob, 23, 0, 1], [56, 47 + bob, 22, 66, 46 + bob, 22.5, 0, 1], [77, 43 + bob, 23, 79, 50 + bob, 22, 0, 1]);
  P.push([95, 41 + bob + hy, 15.5 + hy, 98, 36 + bob + hy, 14.5 + hy, 3, 1], [103, 46 + bob + hy, 10, 105, 52 + bob + hy, 7, 4, 1]);
  for (let i = 1; i < T.length; i++) P.push([T[i - 1][0], T[i - 1][1] + bob + hy, T[i - 1][2], T[i][0], T[i][1] + bob + hy, T[i][2], 7, 2]);
  P.push(...legOf(77, 60, 100, [11.5, 9.2, 8], a, 7, 7, 1), ...legOf(39, 60, 100, [13, 9, 7.8], c, 7, 7, 1));
  if (!baby) P.push([106, 57 + bob, 3, 114, 66 + bob, 2.4, 14, 4], [114, 66 + bob, 2.4, 123, 67 + bob, 1.2, 14, 4]);
  // the ear, shaped a little like Africa
  const e = ear * 5; P.push([87 - e * .4, 30 + bob + hy, 9, 79 - e, 32 + bob + hy, 11, 25, 6, .4], [78 - e, 34 + bob + hy, 13, 78 - e * 1.2, 47 + bob + hy, 11, 25, 6, .4], [80 - e, 50 + bob + hy, 9, 85 - e * .6, 62 + bob + hy, 4.5, 25, 6, .4]);
  const g0 = clay(142, 108, P, (x, y, m, q, t, n, rim) => {
    if (m === 4) return tinge(IVORY, q); if (m === 5) return '#443d58'; if (m === 3) q += 1.5;
    if (m === 2 && !rim) { if (Math.sin((x * .5 + y) * (trunk === 'up' ? .9 : 1.25)) > .72) q += .9; } if (m === 1) { const v = haze(x * .13, y * .16, 71); if (v > .7) q += .6; else if (v < .28) q -= .4; if (y > 92 && y < 94) q += .6; } if (m === 6) { const s = haze(x * .1, y * .22, 72); q += s > .66 ? .8 : -.2; if (Math.sin(x * .55 + y * .3) > .9 && y > 40) q += .7; q += Math.max(0, (y - 44 - hy) * .05); }
    return tinge(ELE, q);
  }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col), Y = bob + hy;
  p(102, 36 + Y, baby ? 6 : 4, baby ? 7 : 3.6, OUT); p(baby ? 103 : 104, 36 + Y, baby ? 2.4 : 1.2, baby ? 2.4 : 1.2, '#ffffff'); if (!baby) p(100, 33 + Y, 7, 1.2, '#5e566e');
  if (walk === null) for (const x of [70.5, 75.5, 80, 32.5, 37.5, 42]) p(x, 97.5, 3, 2.4, '#f2e2d0'); if (baby) for (let i = 0; i < 4; i++) p(92 + i * 4, 21 + Y + (i & 1), 1.4, 4, '#7a5a4c');
  return g0;
}

/* ---------- Giraffes ---------- */

const GIR = [['#fff6dc', '#f8e2b0', '#e8c48a', '#c89c6c', '#9c7258'], ['#e89a50', '#cc7434', '#aa572c', '#824030', '#5c2e2e']];
// up 1 stands tall, .4 leans forward for leaves, -.6 reaches for the ground with its front legs apart
function giraffeArt({ walk = null, up = 1, tail = 0, chew = 0, k = .9 } = {}) {
  const [a, b, c, d] = pace4(walk), low = up < 0, A = low ? 2.55 : 1.18 - (1 - up) * .62, bx = 62, by = 70, L = low ? 60 : 56, nx = bx + (low ? 52 : Math.cos(A) * L), ny = low ? 126 : by - Math.sin(A) * L, W = 132, H = 152, spread = low ? 10 : 0, P = [];
  const hx = nx + (low ? 3 : 14), hy = ny + (low ? 13 : 6);
  P.push(...legOf(66 + spread * .4, 86, 144, [6, 4, 3], b, 8, -8, 3), ...legOf(39, 86, 144, [6.5, 4, 3], d, 8, -8, 3));
  P.push([23, 72, 1.6, 18 - tail * 3, 96, 1.1, -2, 1], [18 - tail * 3, 96, 1.4, 17 - tail * 4, 104, 2.2, -2, 5]);
  P.push([33, 79, 13, 48, 76, 14, 0, 1], [48, 77, 14, 60, 74, 14.5, 0, 1]); P.push([bx, by + 3, 11.5, bx + (nx - bx) * .5, by + (ny - by) * .5, 7.4, 2, 1], [bx + (nx - bx) * .5, by + (ny - by) * .5, 7.4, nx, ny, 5.6, 2, 1]);
  P.push([nx + 1, ny, 6.4, (nx + hx) / 2, (ny + hy) / 2, 5, 4, 2], [(nx + hx) / 2, (ny + hy) / 2, 4.6, hx, hy + chew, 3.8, 4, 2]);
  P.push(...legOf(59 + spread, 84, 146, [7, 4.4, 3.2], a, 8, 5, 1), ...legOf(31, 84, 146, [8, 4.4, 3.2], c, 8, 5, 1)); P.push([nx - 4, ny - 2, 2.4, nx - 11, ny - 4 + tail, 1.6, 6, 2]);
  const cell = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s); let m = 99, m2 = 99; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const e = Math.hypot((i + u + .5 + (hash(i + u, j + v) - .5) * .75) * s - x, (j + v + .5 + (hash(j + v, i + u + 40) - .5) * .75) * s - y); if (e < m) { m2 = m; m = e; } else if (e < m2) m2 = e; } return m2 - m; };
  const g0 = clay(W, H, P, (x, y, m, q, t, n) => {
    if (m === 5) return '#4a2c30'; if (m === 3) q += 1.4; if (y > 142) return q > 3 ? '#4a3438' : '#6e5048'; if (m === 2) return tinge(GIR[0], q + (x > hx ? 1 : 0)); const leg = y > 108 && Math.abs(x - bx) < 60 && !(low && x > 84);
    const fade = leg ? Math.min(1, (y - 108) / 20) : 0, patch = !leg || fade < .7 ? cell(x, y, y < 62 || low && x > 74 ? 7.4 : 9.4) > 1.5 + fade * 3 : false; return tinge(GIR[patch ? 1 : 0], q);
  }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  // mane, two little horns with dark tips, an eye with long lashes, and the nose
  for (let i = 0; i < 26; i++) { const t = i / 25, x = bx + (nx - bx) * t, y = by + (ny - by) * t, r = low ? 9.6 - t * 5 : 11 - t * 5.4, D = Math.hypot(nx - bx, ny - by), ux = (ny - by) / D * (low ? -1 : 1), uy = -(nx - bx) / D; p(x + ux * r, y + uy * r, 2.4, 2.6, i % 3 ? '#a4582e' : '#6e3a2c'); }
  if (low) { p(nx - 9, ny - 6, 6, 1.6, '#e8c48a'); p(nx - 11, ny - 7, 2.4, 3, '#4a2c30'); } else for (const x of [-2, 2.4]) { p(nx + x, ny - 13, 1.8, 7, '#d8a870'); p(nx + x - .5, ny - 14.5, 3, 3, '#4a2c30'); }
  p(nx + (low ? 2 : 4), ny - (low ? -2 : 2.4), 3.4, 3.2, OUT); p(nx + (low ? 2.6 : 5), ny - (low ? -2 : 2.4), 1.2, 1.2, '#ffffff'); p(nx + (low ? 1 : 3), ny - (low ? -1 : 3.6), 3.4, 1, OUT); p(hx + 1.4, hy - 1.4 + chew, 1.6, 1.4, '#7a5048'); if (chew && !low) { p(hx + 2, hy + 3, 5, 2, '#7cb04c'); p(hx + 5, hy + 1, 3, 2, '#a4cc68'); }
  return g0;
}

/* ---------- Zebras ---------- */

const ZEB = [['#ffffff', '#f4eee8', '#d8d0d4', '#aca4b4', '#807890'], ['#5a5268', '#3c3450', '#2c2440', '#221a34', '#1c1430']];
function zebraArt({ walk = null, graze = 0, tail = 0, small = 0, k = small ? .66 : .94 } = {}) {
  const [a, b, c, d] = pace4(walk), P = [], bob = walk === null ? 0 : walk & 1, nx = graze ? 72 : 67, ny = graze ? 42 : 14 + bob, hx = graze ? 76 : 80, hy = graze ? 58 : 21 + bob;
  P.push(...legOf(57, 40, 66, [4.2, 2.5, 2.1], b, 6, -7, 3), ...legOf(30, 40, 66, [4.6, 2.6, 2.1], d, 6, -7, 3)); P.push([16, 28 + bob, 1.6, 11 - tail * 2, 42, 1.4, -1, 1], [11 - tail * 2, 42, 1.6, 10 - tail * 3, 50, 2.4, -1, 5]);
  P.push([27, 32 + bob, 12.4, 28, 33 + bob, 12.4, 0, 1], [40, 33.5 + bob, 11.6, 52, 32 + bob, 12, 0, 1]); P.push([55, 29 + bob, 9.4, nx, ny, 6, 2, 2]);
  P.push([nx, ny, 6.4, (nx + hx) / 2, (ny + hy) / 2, 5, 3, 4], [(nx + hx) / 2, (ny + hy) / 2, 4.8, hx, hy, 3.7, 3, 4]); P.push(...legOf(52, 40, 68, [5, 2.8, 2.3], a, 6, 5, 6), ...legOf(23, 39, 68, [6.2, 3, 2.3], c, 6, 5, 6)); if (!graze) P.push([nx - 3, ny - 5, 2.2, nx - 5, ny - 11, 1.2, 5, 7]); else P.push([nx - 3, ny - 5, 2, nx - 9, ny - 8, 1.2, 5, 7]);
  const g0 = clay(90, 74, P, (x, y, m, q, t, n) => {
    if (m === 5) return '#2c2440'; if (y > 65.4) return '#2c2440'; if (m === 3) q += 1.3; let s = 0;
    if (m === 1) { const turn = Math.atan2(40 - x, 56 - y); s = x > 40 ? x + Math.sin(y * .22) * 1.4 : 40 - turn * 25; s = Math.sin(s * 1.12); if (y > 43 + bob && x > 32) s = -1; } else if (m === 2) s = Math.sin(t * 24 + Math.sin(y * .4) * .5); else if (m === 6 || m === 3) s = Math.sin(y * 1.45 + x * .3); else if (m === 7) s = t > .6 ? 1 : -1;
    else if (m === 4) { const far = Math.hypot(x - nx, y - ny); if (far > 11) return tinge(ZEB[1], q); s = Math.sin((graze ? x : y) * 1.7 + (graze ? y : x) * .5); }
    return tinge(ZEB[s > .05 ? 1 : 0], q);
  }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  for (let i = 0; i < 15; i++) { const t = i / 14, x = 52 + (nx - 52) * t, y = 27 + bob + (ny - 27 - bob) * t, L = Math.hypot(nx - 52, ny - 27), r = 9.6 - t * 3, ux = (ny - 27) / L, uy = -(nx - 52) / L; p(x + ux * r - 1, y + uy * r - 1.6, 2.6, 4, (i >> 1) & 1 ? '#fbf6f0' : '#2c2440'); }
  p(nx + (graze ? 1 : 4), ny + (graze ? 5 : 0), 2.4, 2.6, OUT); p(nx + (graze ? 1 : 5), ny + (graze ? 5 : 0), 1, 1, '#ffffff'); return g0;
}

/* ---------- Lions ---------- */

const LION = ['#ffe6b0', '#f8c880', '#e8a45c', '#c87c48', '#985444', '#6c3a3c'], MANE = ['#c87c44', '#a45a34', '#82422e', '#5e2e2c', '#40202a'];
// pose: walk, lie, or roar (standing with its mouth open). king has a mane
function lionArt({ pose = 'lie', f = null, king = 1, tail = 0, k = .92, shut = 0 } = {}) {
  const lie = pose === 'lie', [a, b, c, d] = pace4(pose === 'walk' ? f : null), Y = lie ? 13 : 0, P = [], hy = 24 + Y, hx = 70, bob = pose === 'walk' && f & 1 ? 1 : 0;
  if (!lie) P.push(...legOf(60, 38, 64, [5.5, 4, 3.4], b, 7, -8, 3), ...legOf(27, 38, 64, [6.5, 4, 3.4], d, 7, -8, 3));
  P.push([18, 30 + Y, 2, 9, 36 + Y - tail * 6, 1.6, -2, 1], [9, 36 + Y - tail * 6, 1.6, 4, 30 + Y - tail * 12, 1.4, -2, 1], [4, 30 + Y - tail * 12, 2.6, 3, 27 + Y - tail * 12, 1.8, -1, 5]);
  P.push([26, 32 + Y + bob, 11, 40, 33 + Y + bob, 10.4, 0, 1], [40, 33 + Y + bob, 10.4, 56, 32 + Y + bob, 12, 0, 1]);
  if (lie) P.push([27, 48, 10, 36, 54, 7.6, 6, 1], [34, 58, 4.4, 46, 59, 3.8, 8, 1], [60, 52, 6.6, 66, 58, 4.6, 7, 1], [66, 59, 4, 80, 60, 3.8, 8, 1], [60, 58, 4, 74, 57, 3.6, 2, 3]);
  else P.push(...legOf(56, 38, 66, [7, 4.6, 3.8], a, 7, 6, 1), ...legOf(23, 37, 66, [8.4, 4.8, 3.8], c, 7, 6, 1));
  if (king) { P.push([60, 33 + Y + bob, 12.5, 62, 24 + Y + bob, 14.5, 5, 2, .8], [64, 38 + Y + bob, 9.5, 68, 30 + Y + bob, 13, 6, 2, .8], [66, 16 + Y + bob, 9, 72, 15 + Y + bob, 6.5, 6, 2, .8], [68, 40 + Y + bob, 6, 70, 46 + Y + bob, 3.4, 8, 2]); } else P.push([57, 31 + Y + bob, 9.5, hx - 4, hy + 2 + bob, 8.4, 2, 1]);
  P.push([hx + 1, hy + bob, 8.6, hx + 3, hy + 1 + bob, 8.4, 11, 1], [hx + 8, hy + 3.4 + bob, 5.4, hx + 12, hy + 4 + bob, 4.4, 14, 6], [hx - 5, hy - 8 + bob, 3.4, hx - 5, hy - 8 + bob, 3.4, 13, 7]);
  const g0 = clay(96, 76, P, (x, y, m, q, t) => {
    if (m === 5) return tinge(MANE, q); if (m === 3) q += 1.5; if (m === 2) { const s = Math.sin(Math.atan2(y - hy, x - hx) * 17 + haze(x * .2, y * .2, 73) * 4); return tinge(MANE, q * .8 + (s > .3 ? 1.1 : -.5)); }
    if (m === 6) return tinge(['#fffaf0', '#fff0d4', '#f0d0a0', '#d0a078'], q); if (m === 7) return q > 3 ? '#a45a34' : '#f8c880'; if (m === 1 && y > 41 + Y && x > 30 && x < 52 && !lie) q -= 1.2; return tinge(LION, q);
  }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col), B = hy + bob;
  if (shut) p(hx + 3.5, B - .5, 4, 1.2, OUT); else { p(hx + 4, B - 2.4, 3, 3.2, OUT); p(hx + 5, B - 2.4, 1.2, 1.2, '#ffe07a'); } p(hx + 14, B + .4, 3.4, 3, '#4a2430'); p(hx + 2, B - 4, 5, 1.2, '#985444');
  if (pose === 'roar') { p(hx + 7, B + 6, 8, 7, '#5c1e2c'); p(hx + 8.6, B + 9.4, 5, 3, '#e8707a'); p(hx + 7.6, B + 6, 1.4, 2, '#ffffff'); p(hx + 13, B + 6, 1.4, 2, '#ffffff'); p(hx + 7, B + 13, 8, 1.6, '#e8a45c'); } else p(hx + 9, B + 6.4, 6, 1.2, '#7a4038');
  return g0;
}

/* ---------- Rhinos, hippos and the smaller ones ---------- */

const RHI = ['#dcd4d0', '#b8aeb0', '#968c98', '#746a80', '#544c66', '#3e3650'];
function rhinoArt({ walk = null, graze = 0, tail = 0, baby = 0, k = baby ? .5 : .9 } = {}) {
  const [a, b, c, d] = pace4(walk), P = [], g1 = graze * 6, H = baby ? 2 : 0;
  P.push(...legOf(70, 46, 70, [8, 6.4, 6], b, 5, -9, 3), ...legOf(33, 46, 70, [8.5, 6.4, 6], d, 5, -9, 3)); P.push([16, 34, 2, 12, 46 - tail * 6, 1.6, 0, 1], [12, 46 - tail * 6, 1.8, 11, 49 - tail * 7, 2.2, 0, 5]);
  P.push([33, 38, 17, 46, 39, 17.6, 0, 1], [48, 39, 17.6, 64, 36, 17.6, 0, 1], [70, 32, 13, 74, 34, 12, 1, 1]); P.push([78, 37 + g1 * .5 - H, 11 + H, 87, 42 + g1 - H, 9 + H, 3, 1], [88, 43 + g1 - H, 8.4 + H, 99, 48 + g1 - H, 6.4 + H * .6, 4, 1]);
  P.push(...legOf(63, 46, 72, [9.4, 7.2, 6.4], a, 5, 6, 1), ...legOf(27, 46, 72, [10.6, 7.4, 6.4], c, 5, 6, 1)); P.push([79, 25 + g1 * .5 - H, 3.6, 75, 17 + g1 * .5 - H, 2.2, 15, 6]);
  if (!baby) P.push([100, 43 + g1, 4, 106, 30 + g1, 1.6, 6, 4], [106, 30 + g1, 1.6, 106, 24 + g1, .9, 6, 4], [92, 37 + g1, 3, 95, 29 + g1, 1, 6, 4]); else P.push([101, 41 - H + g1, 3, 103, 37 - H + g1, 1.6, 6, 4]);
  const g0 = clay(114, 80, P, (x, y, m, q, t) => { if (m === 5) return '#3e3650'; if (m === 4) return tinge(['#f6ecd8', '#d8c8b0', '#a89888', '#786a70'], q); if (m === 6) return q > 3 ? '#8a6470' : '#b8aeb0'; if (m === 3) q += 1.5; if (m === 1) { const v = haze(x * .12, y * .14, 74); q += v > .68 ? .7 : 0; if (Math.abs(x - 56 - Math.sin(y * .1) * 3) < 1 && y > 26 && y < 54 || Math.abs(x - 40 + Math.sin(y * .12) * 3) < .9 && y > 28 && y < 52) q += 1.3; } return tinge(RHI, q); }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(88, 38 + g1 - H, baby ? 5 : 3, baby ? 6 : 3, OUT); p(89, 38 + g1 - H, 1.6, 1.6, '#ffffff'); p(101, 50 + g1 - H, 2, 1.4, '#544c66'); p(94, 53 + g1 - H, 8, 1.2, '#544c66'); if (walk === null) for (const x of [57, 62, 67, 21, 26, 31]) p(x, 69.6, 3, 2.4, '#e8dccc'); return g0;
}
const HIP = ['#e8c8c4', '#c49ca4', '#9c7c90', '#765e78', '#584664', '#403450'];
// Only the top of a hippo shows above the water. yawn opens its enormous mouth
function hippoArt(f = 0, yawn = 0, k = .8) {
  const P = [[28, 34, 19, 44, 35, 17, 0, 1], [58, 32, 12, 64, 33, 12, 2, 1]]; if (yawn) P.push([68, 26, 10, 80, 12, 8, 5, 1], [68, 40, 9, 86, 40, 7, 4, 1]); else P.push([68, 34, 10.5, 84, 38, 10, 5, 1]); P.push([60, 20, 3, 59, 17, 2.4, 8, 6], [68, 21 - yawn * 3, 3.6, 68, 20 - yawn * 3, 3.4, 8, 1]);
  const g0 = clay(102, 60, P, (x, y, m, q) => m === 6 ? '#e8a0a4' : tinge(HIP, q + (haze(x * .12, y * .12, 75) > .68 ? .6 : 0)), { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  if (yawn) { for (let i = 0; i < 15; i++) p(70 + i, 24 - i * .6, 1.4, 12 + i * .3, i < 3 ? '#8a3448' : '#e07a88'); p(82, 17, 3, 5, '#fff6dc'); p(84, 32, 3, 5, '#fff6dc'); p(73, 30, 11, 3.4, '#f4a4a8'); } else { p(88, 31, 2.4, 2, '#584664'); p(82, 30, 2.4, 2, '#584664'); } p(68, 18 - yawn * 3, 3.2, 3.2, OUT); p(69.4, 18 - yawn * 3, 1.4, 1.4, '#ffffff');
  return onWater(g, Math.round(48 * k), Math.round(41 * k), Math.round(62 * k), f);
}
// Flamingos: up looks around, down is feeding with its head upside down, and one leg is usually tucked away
function flamingoArt(down = 0, f = 0) {
  const g = sheet(30, 42), b = (x, y, w, h, c) => box(g, x, y, w, h, c), P = ['#ffe0e0', '#ffb8c0', '#f88a9c', '#d85a7c'], n = f & 1; oval(g, 13, 38, 7, 2, '#1c183c30'); b(12, 24, 1, 14, '#e0607c'); b(11, 30, 2, 2, '#e0607c'); b(12, 38, 3, 1, '#c84a6a'); if (down) { b(15, 24, 1, 14, '#c84a6a'); b(15, 38, 3, 1, '#a83a5a'); } else { b(15, 24, 1, 4, '#c84a6a'); b(12, 27, 3, 1, '#c84a6a'); }
  oval(g, 12, 20, 7, 4, P[2]); oval(g, 11, 19, 6, 3, P[1]); b(7, 18, 6, 1, P[0]); b(3, 20, 4, 3, P[3]); b(5, 22, 5, 1, P[3]);
  if (down) { for (const [x, y] of [[18, 18], [20, 18], [22, 19], [23, 21], [23, 24], [22, 27], [21, 30]]) b(x, y + n, 2, 3, P[1]); b(19, 32 + n, 4, 3, P[1]); b(17, 34 + n, 3, 2, '#fbe8dc'); b(16, 35 + n, 2, 2, OUT); b(21, 33 + n, 1, 1, OUT); }
  else { for (const [x, y] of [[17, 16], [19, 14], [20, 11], [19, 8], [18, 5]]) b(x, y, 2, 3, P[1]); b(18, 3 + n, 4, 4, P[1]); b(18, 3 + n, 3, 1, P[0]); b(22, 5 + n, 3, 2, '#fbe8dc'); b(24, 6 + n, 2, 3, OUT); b(20, 4 + n, 1, 1, OUT); }
  return finish(g, .02, .08, .7);
}
function ostrichArt({ walk = null, down = 0, k = .92 } = {}) {
  const [a, b] = pace4(walk), P = [], nx = down ? 52 : 43, ny = down ? 54 : 13; P.push(...legOf(35, 40, 72, [3.6, 1.5, 1.2], b, 9, -6, 3, .5, -1)); P.push([12, 28, 6, 18, 32, 8, 0, 4], [22, 32, 12, 32, 32, 11, 1, 1], [20, 36, 8, 30, 38, 6, 5, 5]); P.push([37, 29, 5, down ? 47 : 42, down ? 34 : 22, 2.8, 2, 2], [down ? 47 : 42, down ? 34 : 22, 2.8, nx, ny, 2.5, 2, 2], [nx, ny, 3.6, nx + 1.4, ny + .5, 3.4, 3, 2], [nx + 4, ny + 1.4, 2, nx + 9, ny + 2.4, 1.1, 4, 6]); P.push(...legOf(26, 40, 74, [4.4, 1.7, 1.3], a, 9, 6, 2, .5, -1));
  const g0 = clay(66, 80, P, (x, y, m, q, t) => { if (m === 3) return tinge(['#e8b0a0', '#c08478', '#94605f', '#6c4650'], q + 1); if (m === 2) return tinge(['#ffe0d0', '#f0b8a4', '#d08c80', '#a06468'], q); if (m === 6) return q > 3.4 ? '#c87848' : '#f2b070'; const v = Math.sin((x + y * 1.7) * .9 + haze(x * .2, y * .2, 76) * 5); if (m === 4 || m === 5) return tinge(['#ffffff', '#f0ecf0', '#c8c0d0', '#948ca4'], q + (v > .4 ? .9 : 0)); return tinge(['#5c5468', '#3e3650', '#2c2440', '#1c1430'], q + (v > .3 ? .8 : -.6)); }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(nx + 1.6, ny - 2, 2.6, 2.6, OUT); p(nx + 2.6, ny - 2, 1, 1, '#ffffff'); for (let i = 0; i < 3; i++) p(nx - 3 + i * 2, ny - 5.4 + (i & 1), 1, 2.4, '#5c5468'); if (walk === null) { p(25, 73.6, 6, 1.8, '#94605f'); p(34, 71.6, 5, 1.6, '#6c4650'); } return g0;
}
function warthogArt({ walk = null, down = 0, k = .92 } = {}) {
  const [a, b, c, d] = pace4(walk), P = [], Y = down * 5, T = ['#d8a888', '#a87860', '#805650', '#603e46', '#45303e']; P.push(...legOf(35, 26, 38, [4, 2.6, 2.2], b, 4, -5, 3), ...legOf(16, 26, 38, [4, 2.6, 2.2], d, 4, -5, 3)); P.push([9, 18, 1.4, 7, 8, 1, 0, 1], [7, 8, 1, 7, 4, 1.8, 0, 5]); P.push([17, 21, 9, 32, 20, 9.6, 0, 1]); P.push([38, 19 + Y * .5, 7.4, 45, 23 + Y, 6, 3, 1], [46, 24 + Y, 5, 53, 28 + Y, 4, 4, 1], [38, 12 + Y * .5, 2.2, 35, 8 + Y * .5, 1.4, 6, 6]); P.push(...legOf(31, 26, 40, [4.6, 2.8, 2.4], a, 4, 5, 1), ...legOf(13, 26, 40, [5, 2.8, 2.4], c, 4, 5, 1)); P.push([49, 29 + Y, 1.3, 51, 25 + Y, 1.1, 9, 4], [51, 25 + Y, 1.1, 49, 21 + Y, .7, 9, 4]);
  const g0 = clay(64, 46, P, (x, y, m, q) => m === 5 ? '#523a48' : m === 4 ? q > 3 ? '#e8d4b0' : '#fffaf0' : tinge(T, q + (m === 3 ? 1.4 : 0) + (m === 6 ? 1 : 0)), { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  for (let i = 0; i < 13; i++) p(17 + i * 1.7, 9.6 + (i > 9 ? (i - 9) * .8 : 0) - (i % 3) * 1.3, 1.4, 4.4 + (i % 3) * 1.3, i & 1 ? '#5c3430' : '#3e2830'); p(43, 18 + Y, 2.6, 2.6, OUT); p(44, 18 + Y, 1, 1, '#ffffff'); p(47, 23 + Y, 2.4, 2, '#e8c0a0'); p(56, 27 + Y, 1.6, 3, '#523a48'); return g0;
}
// A little grey monkey with a black face, sitting. eat puts its hands to its mouth
function monkeyArt(f = 0, eat = 0, k = 1) {
  const P = [[12, 34, 1.6, 6, 26, 1.5, -2, 2], [6, 26, 1.5, 7, 14, 1.4, -2, 2], [7, 14, 1.4, 11, 9, 1.6, -2, 5], [18, 31, 8.4, 20, 25, 7, 0, 1], [23, 14 + f, 7.4, 24, 15 + f, 7.2, 4, 1], [25, 17 + f, 4.8, 26, 17 + f, 4.6, 9, 4], [17, 12 + f, 2.4, 17, 12 + f, 2.4, 8, 5], [19, 38, 3.4, 28, 38, 2.6, 6, 1], [22, 24, 2.8, eat ? 30 : 27, eat ? 27 : 32, 2.2, 8, 1], [eat ? 30 : 27, eat ? 27 : 32, 2.2, eat ? 28 : 30, eat ? 21 : 36, 2, 8, 5]];
  const g0 = clay(38, 44, P, (x, y, m, q) => m === 5 ? '#2c2440' : m === 4 ? tinge(['#6a6074', '#443c54', '#2c2440'], q) : x > 21 && y > 22 && m === 1 ? tinge(['#ffffff', '#ece4e0', '#c0b4b8', '#8c8290'], q) : tinge(['#e0dcc8', '#bcb4a4', '#948c88', '#6c6470', '#4c4458'], q), { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c); p(20, 11 + f, 10, 1, '#fffaf0'); for (const x of [22, 27]) { p(x, 15 + f, 2, 2, '#e8a03a'); p(x + 1, 15 + f, 1, 2, OUT); } if (eat) p(27, 19 + f, 4, 3, '#e8503a'); return g0;
}

/* ---------- The ranger's dog ---------- */

const HONEY = ['#fff0c0', '#f8d088', '#ecac54', '#d08638', '#a05e34', '#743f34'];
// Asali, a golden retriever. pose: stand, walk or sit. f is the frame of the step, or of the wagging tail
function retrieverArt(pose = 'stand', f = 0, pant = 1, k = .94) {
  const sit = pose === 'sit', [a, b, c, d] = pace4(pose === 'walk' ? f : null), P = [], w = Math.sin(f / 4 * 6.283) * 3, hx = sit ? 39 : 43, hy = sit ? 13 : 14 + (pose === 'walk' ? f & 1 : 0);
  if (sit) P.push([14, 41, 2.4, 6, 38 + w, 2.6, -1, 2], [6, 38 + w, 2.8, 3, 33 + w, 2, -1, 2], [18, 36, 8.4, 24, 30, 8.4, 0, 1], [24, 29, 8.6, 32, 24, 8, 1, 1], [34, 30, 3.6, 35, 42, 2.4, -4, 3], [30, 28, 5, 31, 42, 2.6, 6, 1], [31, 43, 2.4, 34, 43, 2.2, 6, 1], [17, 40, 5, 26, 43, 2.8, 6, 1]);
  else { P.push(...legOf(36, 28, 44, [4.4, 2.8, 2.2], b, 6, -6, 3), ...legOf(16, 28, 44, [4.6, 2.8, 2.2], d, 6, -6, 3)); P.push([11, 20, 2.6, 5, 14 + w * .4, 3, -1, 2], [5, 14 + w * .4, 3, 4 + w, 6, 1.8, -1, 2]); P.push([16, 23, 8, 26, 23, 7.8, 0, 1], [26, 23, 7.8, 34, 22, 8.6, 0, 1], [34, 21, 7.6, 39, 16, 6.4, 1, 1]); P.push(...legOf(32, 28, 46, [5, 3, 2.4], a, 6, 5, 1), ...legOf(13, 27, 46, [6, 3.2, 2.4], c, 6, 5, 1)); }
  P.push([hx, hy, 7, hx + 2, hy, 6.6, 5, 1], [hx + 5, hy + 2, 4.2, hx + 11, hy + 3, 3, 7, 4], [hx - 3, hy - 3, 3.4, hx - 4, hy + 6, 3.2, 10, 5]);
  const g0 = clay(60, 52, P, (x, y, m, q) => { const v = Math.sin(x * .9 + y * .6 + haze(x * .3, y * .3, 77) * 6); if (m === 5) return tinge(HONEY, q + 1.2); if (m === 4) return tinge(HONEY, q - .8); if (m === 3) q += 1.3; return tinge(HONEY, q + (v > .55 ? .8 : v < -.7 ? -.5 : 0) + (m === 2 ? -.4 : 0) + (!sit && m === 1 && y > 29 && x > 18 && x < 30 ? .6 : 0)); }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(hx + 3.4, hy - 2.4, 2.4, 2.8, OUT); p(hx + 4.4, hy - 2.4, 1, 1, '#ffffff'); p(hx + 12, hy, 3, 3, '#33222e'); p(hx + 12, hy, 1.2, 1, '#8a7484'); p(hx + 7, hy + 5, 6, 1.2, '#743f34'); if (pant) { p(hx + 7.6, hy + 6, 3.2, 3.4 + (f & 1), '#e8606c'); p(hx + 7.6, hy + 6, 3.2, 1, '#a83a4c'); } p(hx - 8, hy + 7.4, 9, 2.2, '#2f8a94'); p(hx - 3, hy + 9, 2, 2, '#ffd75a'); return g0;
}

/* ---------- The jeep and the matatu ---------- */

const KHAKI = ['#f0e4b4', '#cdc084', '#a49a5e', '#7c7648', '#56553c', '#383a34'];
// A wheel with chunky tyres. turn moves the bolts round
function jeepWheel(g, x, y, r, turn) { oval(g, x, y, r + 1, r + 1, '#1c1828'); oval(g, x, y, r, r, '#3a3444'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + turn; box(g, Math.round(x + Math.cos(a) * r - 1), Math.round(y + Math.sin(a) * r - 1), 2, 2, '#544e60'); } oval(g, x, y, r - 4, r - 4, '#a49a5e'); oval(g, x, y, r - 5, r - 5, '#cdc084'); oval(g, x, y, 2, 2, '#56553c'); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + turn; box(g, Math.round(x + Math.cos(a) * (r - 6.5)), Math.round(y + Math.sin(a) * (r - 6.5)), 1, 1, '#56553c'); } }
// The safari jeep, facing right. The roof is lifted up so you can stand and look around. inside(g) draws whoever is in it, behind the doors
function jeepArt({ turn = 0, inside = null, lights = 0 } = {}) {
  const g = sheet(138, 92), T = KHAKI, b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), roof = '#f2e6c8';
  // the spare wheel at the back, the seats, and the posts that hold the roof
  oval(g, 11, 48, 6, 12, '#1c1828'); oval(g, 10, 48, 5, 11, '#3a3444'); oval(g, 9, 48, 3, 7, '#a49a5e'); b(20, 36, 66, 22, '#3a3440'); for (const x of [26, 47, 68]) { b(x, 32, 13, 22, '#8a5a40'); b(x, 32, 13, 2, '#c8906a'); b(x, 32, 2, 22, '#b07850'); } for (const x of [18, 41, 62, 88]) { b(x, 14, 3, 40, T[4]); b(x, 14, 1, 40, T[2]); }
  inside?.(g);
  for (const x of [18, 88]) { b(x, 14, 3, 40, T[3]); b(x, 14, 1, 40, T[1]); }
  // windscreen, leaning back a little
  for (let y = 0; y < 26; y++) { const x = 88 + y * .28; b(x, 20 + y, 3, 1, T[2]); b(x + 3, 20 + y, 2, 1, y % 9 < 4 ? '#e8fbff' : '#a8dcec'); b(x + 5, 20 + y, 1, 1, T[4]); }
  // the canvas roof: you see its top, because you look down on it
  for (let y = 0; y < 13; y++) { const in2 = Math.round((13 - y) * .5); b(14 + in2, 3 + y, 80 - in2 * 2, 1, y < 2 ? '#fffaf0' : (y & 3) === 3 ? '#dccba4' : roof); } for (let x = 30; x < 90; x += 19) b(x, 3, 1, 12, '#c8b48c'); b(13, 16, 82, 4, '#c8b48c'); b(13, 16, 82, 1, '#fff6dc'); b(13, 19, 82, 1, '#8a7a5c'); b(30, 0, 34, 4, '#7a5a44'); b(30, 0, 34, 1, '#b88a64'); for (const x of [34, 44, 54]) { b(x, -1, 8, 4, ['#4a8a94', '#c8604a', '#6a9a5a'][(x - 34) / 10]); }
  // the body, the long bonnet and the doors
  b(16, 52, 78, 18, T[2]); b(16, 52, 78, 2, T[0]); b(16, 54, 78, 3, T[1]); b(16, 66, 78, 4, T[3]); for (let y = 0; y < 9; y++) b(92 - (y >> 2), 43 + y, 28 + y * .5, 1, y < 2 ? T[0] : T[1]); b(92, 52, 35, 15, T[2]); b(92, 52, 35, 1, T[0]); b(92, 63, 35, 4, T[3]); b(122, 53, 5, 12, T[1]); for (const y of [55, 58, 61]) b(123, y, 4, 1, T[5]); for (const x of [40, 63]) { b(x, 53, 1, 15, T[4]); b(x + 1, 53, 1, 15, T[1]); b(x + 5, 58, 5, 2, T[4]); }
  // zebra stripes on the doors, so everybody knows where this one is going
  for (const [x, n] of [[21, 5], [44, 5], [68, 6]]) for (let i = 0; i < n; i++) for (let y = 0; y < 10; y++) b(x + i * 4 + Math.sin(y * .5 + i) * 1.3, 57 + y, 2 - (y > 7 ? 1 : 0), 1, y > 8 ? T[3] : '#3c3450');
  b(12, 68, 116, 3, T[4]); b(127, 60, 5, 9, '#4a4654'); b(127, 60, 5, 2, '#8a8494'); b(129, 50, 2, 12, '#4a4654'); b(124, 49, 7, 2, '#8a8494'); oval(g, 125, 56, 2, 3, lights ? '#fffbd0' : '#fff6dc'); b(118, 40, 5, 3, '#8a8494'); b(14, 58, 3, 4, '#d8433f');
  for (const [x, y] of [[35, 73], [106, 73]]) { oval(g, x, y - 2, 15, 13, '#2c2838'); b(x - 15, y + 1, 31, 12, '#00000000'); } g.clearRect(12, 72, 118, 20); b(16, 70, 74, 3, '#383a34'); for (const x of [35, 106]) jeepWheel(g, x, 74, 12, turn);
  return finish(g, .03, .1);
}
// The matatu, a minibus painted by somebody with a lot of ideas. This one goes to the airport
function matatuArt() {
  const g = sheet(136, 88), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), P = ['#7a3a9c', '#9c5ac0', '#c890e0', '#5a2a78'];
  for (let y = 0; y < 14; y++) b(8 + (14 - y) * .5, 4 + y, 112 - (14 - y), 1, y < 2 ? '#f0d8ff' : P[1]); for (let x = 22; x < 110; x += 14) b(x, 6, 1, 11, P[0]); b(26, 0, 76, 5, '#8a93a0'); b(26, 0, 76, 1, '#e4e8f0'); for (const [x, c] of [[30, '#d8604a'], [48, '#4a8a94'], [66, '#e8b84a'], [82, '#6a9a5a']]) { b(x, -2, 14, 6, c); b(x, -2, 14, 1, lt(c, .4)); }
  b(7, 18, 116, 52, P[0]); b(7, 18, 116, 2, P[2]); b(123, 34, 6, 34, P[0]); b(120, 20, 5, 16, P[0]);
  for (const x of [13, 35, 57, 79]) { b(x, 23, 19, 15, '#1c1828'); b(x + 1, 24, 17, 13, '#7ac4dc'); for (let i = 0; i < 8; i++) b(x + 3 + i, 35 - i, 3, 1, '#d8f4fc'); } b(102, 23, 18, 16, '#1c1828'); for (let y = 0; y < 14; y++) b(103, 24 + y, 12 + y * .35, 1, y < 5 ? '#d8f4fc' : '#7ac4dc');
  // a wave of sunset colours, a big sun, and an acacia tree, all along the side
  for (let x = 7; x < 128; x++) { const y = 46 + Math.sin(x * .07) * 4; b(x, y, 1, 4, '#ffd64a'); b(x, y + 4, 1, 4, '#ff8a3a'); b(x, y + 8, 1, 5, '#e84a6a'); b(x, y + 13, 1, 70 - y - 13, P[3]); } oval(g, 30, 52, 9, 9, '#fff0a0'); oval(g, 30, 52, 7, 7, '#ffd64a'); b(57, 55, 2, 12, '#2c1838'); b(49, 53, 18, 3, '#2c1838'); b(52, 51, 12, 2, '#2c1838'); for (const [x, y] of [[74, 59], [84, 59]]) { b(x, y, 5, 2, '#2c1838'); b(x + 4, y - 4, 1, 4, '#2c1838'); b(x + 4, y - 5, 2, 1, '#2c1838'); b(x, y + 2, 1, 3, '#2c1838'); b(x + 4, y + 2, 1, 3, '#2c1838'); }
  b(38, 39, 60, 9, '#2c1838'); sign(g, 'AIRPORT', 68, 41, '#ffe45a'); b(100, 41, 1, 27, P[3]); b(101, 41, 1, 27, P[2]); b(104, 50, 5, 2, '#f0d8ff'); oval(g, 126, 58, 3, 3, '#fff6dc'); b(124, 66, 8, 4, '#c4ccd4'); b(4, 66, 6, 4, '#c4ccd4'); b(7, 52, 3, 6, '#ff4a4a'); for (const x of [30, 103]) { oval(g, x, 70, 13, 11, '#1c1428'); jeepWheel(g, x, 73, 10, .4); }
  const c = finish(g, .02, .1); c.glow = [[38, 39, 60, 9], [13, 23, 85, 15], [122, 54, 8, 8]]; c.halo = [[68, 44], [126, 58]]; return c;
}

/* ---------- Nairobi ---------- */

// Tall buildings, seen a little from above, so every one shows its flat roof. Each kind stands on y = 160
const NAIROBI = {
  // two golden slabs with ribs all the way up, and a very tall mast
  gold(b, g) { for (const [x, w, t, c] of [[2, 26, 44, '#d8a03c'], [30, 24, 34, '#f0c04c'], [56, 24, 50, '#c88c38']]) { towerBlock(b, x, w, t, 160, c, 5); for (let i = 3; i < w - 2; i += 4) b(x + i, t + 8, 1, 148 - t, dk(c, .3)); for (let y = t + 10; y < 156; y += 5) b(x + 1, y, w - 2, 1, dk(c, .14)); } b(33, 40, 18, 13, '#a8b8e0'); b(33, 40, 18, 2, '#e8f0ff'); for (let y = 0; y < 34; y++) { const w = 1 + y * .12; b(42 - w, y, 1, 1, '#6a6478'); b(42 + w, y, 1, 1, '#4a4458'); if (y % 4 === 0) b(42 - w, y, w * 2, 1, '#8a8498'); b(42, y, 1, 1, y % 8 < 4 ? '#ffffff' : '#d8433f'); } },
  // a round tower of dark red rings, with a wide saucer on top and a pointed hall at its foot
  round(b, g) { for (let y = 22; y < 160; y++) for (let x = -14; x < 14; x++) { const u = x / 14, dip = Math.round(Math.sqrt(1 - u * u) * 4), q = (y - dip) % 5, c = q < 2 ? '#3c2a34' : u < -.5 ? '#c4685a' : u < .3 ? '#a04c44' : '#74363a'; if (y - dip > 21) b(30 + x, y, 1, 1, c); } for (let k = 0; k < 10; k++) { const w = 13 + (9 - k) * .9; b(30 - w, 14 + k, w * 2, 1, k > 6 ? '#54303a' : k < 1 ? '#d88474' : '#8a4442'); } oval(g, 30, 13, 21, 4, '#e0a08c'); oval(g, 30, 12, 18, 3, '#b8685c'); oval(g, 30, 11, 7, 2, '#6a3a40'); b(29, 2, 2, 9, '#5a5468'); for (let y = 0; y < 34; y++) for (let x = -1; x <= y * .86; x++) for (const s of [-1, 1]) b(62 + x * s, 122 + y, 1, 1, s < 0 ? (y + x) % 7 === 0 ? '#c09058' : '#e8c088' : (y + x) % 7 === 0 ? '#8a6040' : '#b8885a'); b(33, 154, 58, 6, '#a07850'); },
  // pale stone with dark stripes, stepping in at the top
  crown(b) { towerBlock(b, 6, 40, 40, 160, '#ead8b4', 5); for (let i = 5; i < 38; i += 6) { b(6 + i, 48, 3, 108, '#4a4a60'); b(6 + i, 48, 1, 108, '#7a7a94'); } for (const [x, w, y] of [[10, 32, 28], [15, 22, 18], [20, 12, 11]]) towerBlock(b, x, w, y, y + 13, '#f2e4c4', 3); b(25, 2, 2, 9, '#8a8498'); },
  bands(b) { towerBlock(b, 4, 44, 66, 160, '#f0ece4', 6); for (let y = 76; y < 156; y += 7) { b(5, y, 42, 3, '#5a6a8c'); b(5, y, 42, 1, '#8aa4c8'); for (let x = 12; x < 46; x += 8) b(x, y, 1, 3, '#f0ece4'); } b(14, 58, 14, 9, '#d8d0c8'); b(14, 58, 14, 2, '#ffffff'); },
  glass(b) { for (const [x, w, t] of [[4, 20, 54], [26, 22, 70]]) { towerBlock(b, x, w, t, 160, '#8cb0d0', 5); for (let y = t + 8; y < 158; y += 4) for (let i = 2; i < w - 2; i += 4) b(x + i, y, 3, 3, hash(x + i, y) > .6 ? '#d4ecf8' : hash(i, y) > .3 ? '#6c94bc' : '#54789c'); } },
  flat(b, g, n) { const c = ['#e8c8a0', '#d8b8a8', '#c8d0c0', '#e4d4b8'][n & 3], t = 84 + (n * 13) % 34; towerBlock(b, 4, 42, t, 160, c, 7); for (let y = t + 12; y < 154; y += 8) for (let x = 8; x < 40; x += 7) { b(x, y, 4, 4, '#4a5474'); b(x, y, 4, 1, '#9ab4d0'); b(x, y + 4, 5, 1, dk(c, .3)); } b(12, t - 4, 10, 8, '#a8a0a8'); b(12, t - 4, 10, 2, '#dcd6d8'); b(30, t - 1, 6, 5, '#6a94b8'); },
  // a slim clock tower beside long low halls
  clock(b, g) { b(2, 134, 84, 26, '#e4c894'); b(2, 128, 84, 7, '#c8a070'); b(2, 128, 84, 1, '#f8e8c4'); for (let x = 7; x < 84; x += 8) { b(x, 140, 4, 14, '#6a5068'); b(x, 140, 4, 1, '#3a2a40'); } towerBlock(b, 37, 14, 66, 160, '#f0d8a4', 3); for (let k = 0; k < 9; k++) b(43.5 - k * .7, 58 + k, 1 + k * 1.4, 1, k & 1 ? '#6a9a84' : '#86b89c'); b(43, 52, 2, 6, '#c8a04a'); oval(g, 44, 80, 5, 5, '#6a5068'); oval(g, 44, 80, 4, 4, '#ffffff'); b(44, 77, 1, 4, OUT); b(44, 80, 3, 1, OUT); for (const y of [94, 106, 118]) b(42, y, 4, 7, '#6a5068'); },
};
function towerBlock(b, x, w, top, foot, c, deep) { b(x, top, w, deep, lt(c, .3)); b(x, top, w, 1, '#fffaf0'); b(x + 2, top + 2, w - 4, Math.max(1, deep - 3), mix(c, '#9a90a8', .4)); b(x, top + deep, w, foot - top - deep, c); b(x, top + deep, 2, foot - top - deep, lt(c, .4)); b(x + w - 5, top + deep, 5, foot - top - deep, dk(c, .22)); b(x, top + deep, w, 1, dk(c, .3)); }
const nairobiPics = {};
const nairobiArt = (kind, n = 0) => nairobiPics[kind + n] ||= (() => { const g = sheet(94, 162); NAIROBI[kind]((x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c), g, n); const c = finish(g, .01, .06, .5), lit = []; for (let y = 60; y < 150; y += 7) for (let x = 6; x < 84; x += 6) if (hash(x + n * 7, y + kind.length) > .8) lit.push([x, y, 3, 3]); c.glow = lit; return c; })();

/* ---------- Things that stand around ---------- */

// A baobab, which looks as if somebody planted it upside down
function baobabArt() {
  const P = [[84, 140, 26, 84, 92, 21, 0, 1], [70, 146, 13, 74, 120, 11, 4, 1], [98, 146, 13, 95, 118, 11, 4, 1], [84, 96, 20, 80, 72, 17, 0, 1]], tips = []; for (const [a, l, r] of [[-2.75, 42, 9], [-2.25, 44, 9], [-1.75, 40, 8], [-1.3, 42, 9], [-.85, 46, 9], [-.4, 40, 8]]) { const x = 82 + Math.cos(a) * 12, y = 72 + Math.sin(a) * 8, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l * .74; P.push([x, y, r, X, Y, 3, 1, 1]); for (const q of [-.6, .1, .7]) { const u = X + Math.cos(a + q) * 17, v = Y + Math.sin(a + q) * 13; P.push([X, Y, 3, u, v, 1.4, 1, 1]); tips.push([u, v]); } }
  const g = clay(168, 164, P, (x, y, m, q) => { const v = Math.sin(x * .5 + haze(x * .06, y * .03, 78) * 9); return tinge(['#f4d8c0', '#d8ac94', '#b4887c', '#8c6468', '#644858', '#443448'], q + (v > .7 ? .9 : v < -.8 ? -.4 : 0)); }, { edge: .78 }).getContext('2d');
  tips.forEach(([x, y], n) => { for (let i = 0; i < 26; i++) { const a = hash(i, n + 200) * 6.283, d = hash(i, n + 230) * 9; box(g, Math.round(x + Math.cos(a) * d * 1.3), Math.round(y + Math.sin(a) * d * .7), 2, 2, ['#c8dc7c', '#94b858', '#64904c', '#42704a'][Math.min(3, (hash(n, i) * 3 + (Math.sin(a) > 0 ? 1 : 0)) | 0)]); } }); return g.canvas;
}
const moundArt = n => clay(48, 62, [[24, 50, 15, 24, 34, 11, 0, 1], [15, 52, 9, 14, 40, 6, 3, 1], [34, 52, 9, 35, 44, 5, 3, 1], [24, 34, 10, 21 + n * 5, 12, 4, 1, 1]], (x, y, m, q) => tinge(['#f8b888', '#dc8a5c', '#b8664a', '#8e4a40', '#643540'], q + (haze(x * .3, y * .2, 79 + n) > .62 ? .9 : 0) - (hash(x | 0, y | 0) > .94 ? 1 : 0)), { edge: .8 });
// Straw, seen from above: a round roof, or a long one, in shaggy rows
function thatch(g, cx, top, half, h, long = 0) { for (let y = 0; y < h; y++) { const t = y / h, w = long / 2 + half * Math.min(1, t * .94 + .06), row = Math.floor(y / 6), q = y % 6; for (let x = Math.round(-w); x < w; x++) { const u = x / w, n = hash(x + row * 13, row), c = u < -.45 ? 1 : u < .4 ? 2 : 3, r = c + (q > 4 ? 1.2 : q < 1 ? -.7 : 0) + (n > .8 ? .7 : n < .16 ? -.7 : 0); if (y > h - 4 && n > .55) continue; box(g, cx + x, top + y + Math.round((1 - u * u) * 3 * t), 1, 2, ['#fff0b8', '#eccc84', '#d0a660', '#a87e4c', '#7c5a42'][Math.max(0, Math.min(4, Math.round(r)))]); } } if (long) { box(g, cx - long / 2 - 3, top - 2, long + 6, 4, '#a87e4c'); box(g, cx - long / 2 - 3, top - 2, long + 6, 1, '#fff0b8'); } else { oval(g, cx, top + 1, 4, 3, '#a87e4c'); oval(g, cx, top, 3, 2, '#eccc84'); } }
// The safari lodge: a long straw roof over stone walls and a wide porch, with a lookout beside it
function lodgeArt() {
  const g = sheet(252, 158), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), wall = '#e4bc8c';
  oval(g, 126, 146, 118, 8, '#6a543c30'); b(24, 88, 204, 54, wall); for (let y = 90; y < 140; y += 7) for (let x = 26 + (y & 1) * 5; x < 224; x += 13) { const n = hash(x, y); b(x, y, Math.min(11, 228 - x), 5, n > .6 ? '#f0cc9c' : n > .3 ? '#d8ac7c' : '#c89a70'); }
  for (const x of [46, 84, 158, 196]) { b(x - 12, 100, 24, 22, '#7a4a34'); b(x - 10, 102, 20, 18, '#ffe49a'); b(x - 1, 102, 2, 18, '#7a4a34'); b(x - 10, 110, 20, 2, '#7a4a34'); b(x - 13, 122, 26, 3, '#a87850'); for (let i = 0; i < 6; i++) b(x - 12 + i * 4, 119 + (i & 1), 3, 3, i & 1 ? '#f0607a' : '#6fae55'); } b(108, 94, 36, 48, '#7a4a34'); b(111, 97, 30, 45, '#4a2c34'); b(111, 97, 30, 8, '#ffe49a'); b(125, 105, 2, 37, '#7a4a34'); for (const x of [115, 131]) { b(x, 110, 7, 26, '#8a5a40'); b(x, 110, 2, 26, '#b88058'); }
  b(18, 138, 216, 7, '#a87850'); b(18, 138, 216, 2, '#e0b07c'); for (let x = 22; x < 232; x += 11) b(x, 140, 1, 5, '#7a5238'); for (const x of [24, 64, 104, 144, 184, 224]) { b(x, 82, 5, 58, '#8a5a40'); b(x, 82, 2, 58, '#c08a60'); } thatch(g, 126, 20, 52, 70, 134);
  b(96, 82, 60, 13, '#7a4a34'); b(97, 83, 58, 11, '#a86a44'); sign(g, 'SAFARI', 126, 85, '#fff0c0'); for (const x of [60, 192]) shieldAt(b, x, 78); const c = finish(g, .02, .08, .7); c.glow = [[34, 100, 62, 24], [146, 100, 62, 24], [111, 97, 30, 45], [96, 82, 60, 13]]; c.halo = [[46, 110], [84, 110], [158, 110], [196, 110], [126, 102]]; return c;
}
const shieldAt = (b, x, y) => { b(x - 7, y, 15, 9, '#7a4a34'); b(x - 5, y + 1, 11, 7, '#c8644a'); b(x - 3, y + 3, 7, 3, '#ffd64a'); };
// A round hut with a pointed straw roof
function roundHutArt(k = 0) { const g = sheet(86, 88), b = (...a) => box(g, ...a), c = ['#d89868', '#e8c49a'][k & 1]; oval(g, 43, 78, 34, 6, '#6a543c30'); for (let x = -28; x < 28; x++) { const u = x / 28, d = Math.round(Math.sqrt(1 - u * u) * 7); b(43 + x, 46, 1, 26 + d, u < -.5 ? lt(c, .3) : u > .5 ? dk(c, .24) : c); if ((x + 40) % 9 < 5) { b(43 + x, 60 + d, 1, 3, '#a84a3c'); b(43 + x, 64 + d, 1, 2, '#fff0d0'); } } b(35, 52, 17, 27, '#6a3c34'); b(37, 54, 13, 25, '#3a2430'); thatch(g, 43, 6, 40, 46); const p = finish(g, .02, .08, .7); p.glow = [[37, 54, 13, 25]]; p.halo = [[43, 62]]; return p; }
// A canvas tent on a wooden deck
function safariTentArt() {
  const g = sheet(112, 84), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = ['#f6ecc8', '#dccb98', '#b8a878', '#8c8060']; b(6, 68, 100, 10, '#a87850'); b(6, 68, 100, 2, '#e0b07c'); for (let x = 10; x < 104; x += 9) b(x, 70, 1, 8, '#7a5238');
  for (let y = 0; y < 28; y++) { const w = 34 + y * .55; b(56 - w, 10 + y, w * 2, 1, y < 2 ? '#fffaf0' : y % 9 === 8 ? T[2] : y < 14 ? T[0] : T[1]); } b(8, 38, 96, 3, T[3]); b(14, 41, 84, 28, T[1]); b(14, 41, 84, 5, T[2]); b(40, 41, 32, 28, '#4a3440'); b(42, 43, 28, 26, '#ffdf94'); b(48, 56, 16, 12, '#ffffff'); b(48, 60, 16, 8, '#d8604a'); for (let i = 0; i < 9; i++) { b(38 + (i >> 2), 41 + i * 3, 6 - (i >> 1), 3, T[0]); b(68 + (i >> 1), 41 + i * 3, 6 - (i >> 2), 3, T[3]); } for (const x of [20, 82]) { b(x, 49, 11, 10, '#7a6a50'); b(x + 1, 50, 9, 8, '#ffe49a'); b(x + 5, 50, 1, 8, '#7a6a50'); } for (const x of [8, 101]) { b(x, 36, 3, 36, '#8a5a40'); b(x, 36, 1, 36, '#c08a60'); }
  const c = finish(g, .02, .08, .7); c.glow = [[42, 43, 28, 26], [20, 49, 11, 10], [82, 49, 11, 10]]; c.halo = [[56, 56]]; return c;
}
// A fence of rough logs, w wide
function logFenceArt(w) { const g = sheet(w + 4, 30), c = '#a4744c'; for (const y of [9, 17]) { box(g, 2, y, w, 4, c); box(g, 2, y, w, 1, lt(c, .45)); box(g, 2, y + 3, w, 1, dk(c, .3)); } for (let x = 2; x < w; x += 22) { box(g, x, 4, 5, 22, dk(c, .14)); box(g, x, 4, 2, 22, lt(c, .2)); box(g, x, 3, 5, 2, lt(c, .5)); } return finish(g, .03, .1); }
const postSignArt = (text, w = text.length * 6 + 10) => { const g = sheet(w + 6, 44), c = '#a86a44'; box(g, (w >> 1), 18, 5, 22, '#7a4a34'); box(g, (w >> 1), 18, 2, 22, '#b88058'); box(g, 3, 4, w, 17, dk(c, .25)); box(g, 4, 5, w - 2, 15, c); box(g, 4, 5, w - 2, 1, lt(c, .5)); box(g, 4, 12, w - 2, 1, dk(c, .1)); sign(g, text, (w >> 1) + 3, 9, '#fff0c0'); return finish(g, .03, .1); };
// Long dry grass, in tufts
const tallGrassArt = s => { const g = sheet(34, 28); for (let i = 0; i < 30; i++) { const x = 4 + hash(i, s) * 26, h = 9 + hash(i, s + 1) * 13, bend = (hash(i, s + 2) - .5) * 9, c = ['#f0d484', '#dcb45c', '#b88c48', '#94a04c'][i & 3]; for (let k = 0; k < h; k++) box(g, Math.round(x + bend * (k / h) ** 2), 25 - k, 1, 1, k > h - 3 && i % 3 === 0 ? '#fff0c0' : c); } return finish(g, 0, .06, .5); };
// The lion rock: big smooth boulders piled up with flat places to lie on
ROCKS.kopje = [214, 132, 96, (x, y, z) => melt(Math.min(brick3(x + 6, y - 28, z + 10, 44, 28, 24, 14), brick3(x - 50, y - 12, z, 36, 17, 24, 11), brick3(x + 58, y - 8, z - 2, 32, 13, 22, 9)), ball3(x + 8, y - 2, z - 24, 60, 12, 16), 6)];

/* ---------- More animals ---------- */

const CHEE = ['#fff0b8', '#fcd070', '#f2ae44', '#d08438', '#9a5a3a', '#5c3640'];
// How a cheetah runs: where its two front feet and two back feet are, and how much its back bends, in four pictures
const GALLOP = [[[96, 46], [90, 52], [2, 48], [9, 53], -3, -2], [[76, 63], [84, 60], [8, 42], [15, 47], 0, 1], [[50, 58], [57, 55], [50, 62], [43, 58], 5, 0], [[74, 46], [82, 50], [30, 64], [23, 63], 1, -1]];
function cheetahArt({ run = null, tail = 0, k = .9 } = {}) {
  const P = [], R = run === null ? null : GALLOP[run & 3], up = R ? R[5] : 0, arch = R ? R[4] : 0, sh = R ? 64 : 60, hip = R ? 27 : 27, Y = up; const leg = (x, y, [fx, fy], r, z, m) => { const back = x < 45, kx = (x + fx) / 2 + (back ? 4 : 2), ky = (y + fy) / 2 - 2; P.push([x, y, r[0], kx, ky, r[1], z, m], [kx, ky, r[1], fx, fy, r[2], z, m], [fx, fy, r[2], fx + 3, fy + .6, r[2] * .8, z, m]); };
  const feet = R ? R.slice(0, 4) : [[60, 66], [66, 64], [23, 66], [30, 64]]; leg(sh, 34 + Y, feet[1], [5, 2.8, 2], -7, 3); leg(hip, 34 + Y, feet[3], [6, 3, 2], -7, 3);
  const T = R ? [[20, 28], [8, 25], [4, 20], [2, 12]] : [[19, 32], [10, 44], [5, 54 - tail * 3], [3, 47 - tail * 8]]; for (let i = 1; i < 4; i++) P.push([T[i - 1][0], T[i - 1][1] + Y, 2, T[i][0], T[i][1] + Y, 1.9, -2, i === 3 ? 6 : 5]);
  P.push([hip, 30 + Y, 9, 42, 30 + Y - arch, 8, 0, 1], [42, 30 + Y - arch, 8, sh - 2, 30 + Y, 10, 0, 1]); P.push([sh, 27 + Y, 8, 73, 18 + Y, 5.4, 1, 1]); leg(sh - 2, 34 + Y, feet[0], [6, 3.1, 2.2], 6, 8); leg(hip - 1, 33 + Y, feet[2], [7.6, 3.3, 2.2], 6, 8); P.push([76, 16 + Y, 6.4, 78, 16 + Y, 6.2, 5, 1], [82, 18.6 + Y, 3.8, 86, 19.4 + Y, 3, 7, 4], [72, 10 + Y, 2.6, 71, 9 + Y, 2.2, 8, 7]);
  const g0 = clay(104, 72, P, (x, y, m, q, t, n, rim) => {
    if (m === 7) return q > 3 ? '#5c3640' : '#d08438'; if (m === 4) return tinge(['#fffaf0', '#fff0d4', '#ecc8a0', '#b88870'], q); if (m === 6) return t > .6 ? '#ffffff' : t > .3 ? '#3a2434' : '#f2ae44'; if (m === 5) return Math.sin(t * 13) > .5 ? '#3a2434' : tinge(CHEE, q); if (m === 3) q += 1.4;
    if (m === 1 && y > 37 + Y - arch && x > 30 && x < 58 && (R || y < 44)) return tinge(['#fffaf0', '#fff0d4', '#ecc8a0', '#b88870'], q); const s = 5, i = Math.floor(x / s), j = Math.floor((y - Y) / s); if (!rim && x < 79 && Math.hypot((i + .5 + (hash(i, j) - .5) * .7) * s - x, (j + .5 + (hash(j, i + 9) - .5) * .7) * s - y + Y) < (x > 70 ? .9 : 1.45)) return q > 4 ? '#2c1c2c' : '#3a2434'; return tinge(CHEE, q);
  }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, c) => box(g, Math.round(x * k), Math.round((y + Y) * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  p(78.6, 14, 2.6, 2.8, OUT); p(79.6, 14, 1, 1, '#ffe07a'); p(80.6, 16.6, 1.2, 2.4, '#3a2434'); p(81.6, 19, 1.2, 2.6, '#3a2434'); p(87, 17, 2.4, 2.4, '#4a2430'); p(83, 21.6, 4.4, 1, '#7a4038'); return g0;
}
// A hippo that has come out of the water for some grass
function hippoStandArt({ tail = 0, chew = 0, k = .86 } = {}) {
  const P = [...legOf(74, 46, 68, [9, 8, 7.4], null, 0, -11, 3), ...legOf(30, 46, 68, [9, 8, 7.4], null, 0, -11, 3)]; P.push([14, 34, 2, 11, 42 + tail * 2, 1.6, 0, 1], [32, 36, 21, 50, 37, 22, 0, 1], [50, 37, 22, 72, 36, 21, 0, 1], [84, 30, 16, 92, 31, 14, 4, 1], [98, 34, 11, 108, 36, 11, 7, 2], [100, 44 + chew, 7, 109, 44 + chew, 6.4, 6, 2]); P.push(...legOf(67, 48, 71, [10.6, 9, 8], null, 0, 7, 1), ...legOf(26, 48, 71, [11.6, 9, 8], null, 0, 7, 1)); P.push([84, 15, 3.6, 82, 11, 3, 9, 6], [92, 20, 4, 92, 18.6, 3.8, 15, 1]);
  const T = ['#d4bcc4', '#aa92a4', '#8a748e', '#6c5a78', '#524462', '#3c324c'], g0 = clay(126, 82, P, (x, y, m, q) => { if (m === 6) return q > 3 ? '#8a5468' : '#e8a0a4'; if (m === 3) q += 1.5; const pink = m === 1 && (y > 50 && y < 62 && x > 34 && x < 62 || x > 76 && x < 94 && y > 38) || m === 2 && y > 47; if (pink) return tinge(['#f8d0c4', '#e8a8a4', '#c88490', '#a06478', '#6c4a64'], q); if (m === 1 && y < 50 && y > 16 && (Math.abs(x - 76 - Math.sin(y * .09) * 4) < .9 || Math.abs(x - 81 - Math.sin(y * .09) * 4) < .8)) q += 1.4; return tinge(T, q + (haze(x * .12, y * .12, 75) > .68 ? .6 : 0)); }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  p(92, 16.6, 3.8, 4, OUT); p(94, 16.6, 1.6, 1.6, '#ffffff'); p(90, 15, 7, 1.4, '#e8a8a4'); p(110, 27, 3.4, 2.6, '#524462'); p(103, 26, 3, 2.4, '#524462'); p(96, 42 + chew * .5, 21, 1.5, '#524462'); if (chew) { p(112, 42, 6, 2, '#94b858'); p(116, 40, 2, 4, '#b8d070'); } for (const [x, y] of [[60, 69], [65, 70], [70, 69], [19, 69], [24, 70], [29, 69]]) p(x, y, 3.6, 2.6, '#f2dcc4'); return g0;
}
// A giraffe looking straight at you
function giraffeFrontArt({ ear = 0, chew = 0, k = .9 } = {}) {
  const cx = 34, P = [...legOf(cx - 12, 86, 142, [6, 3.6, 3], null, 0, -9, 3), ...legOf(cx + 12, 86, 142, [6, 3.6, 3], null, 0, -9, 3), [cx, 80, 15, cx, 92, 14.5, 0, 1], [cx, 74, 11.5, cx, 48, 7.4, 3, 1], [cx, 48, 7.4, cx, 22, 5.4, 3, 1], ...legOf(cx - 6.5, 90, 146, [6.6, 4, 3.2], null, 0, 8, 1), ...legOf(cx + 6.5, 90, 146, [6.6, 4, 3.2], null, 0, 8, 1), [cx, 15, 6.8, cx, 19, 5.4, 9, 2], [cx, 23, 4.6, cx, 26 + chew, 4.4, 12, 2]]; for (const s of [-1, 1]) P.push([cx + s * 7, 13, 2.8, cx + s * 15, 13 + ear * 2, 1.6, 6, 4]);
  const cell = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s); let a = 99, b = 99; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const e = Math.hypot((i + u + .5 + (hash(i + u, j + v + 7) - .5) * .7) * s - x, (j + v + .5 + (hash(j + v, i + u + 47) - .5) * .7) * s - y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return b - a; };
  const g0 = clay(68, 152, P, (x, y, m, q) => { if (m === 3) q += 1.4; if (y > 142) return q > 3 ? '#4a3438' : '#6e5048'; if (m === 2) return tinge(GIR[y < 17 ? 1 : 0], q - (y < 17 ? .8 : 0)); if (m === 4) return tinge(GIR[0], q); const fade = Math.max(0, Math.min(1, (y - 110) / 20)), white = y > 84 && y < 112 && Math.abs(x - cx) < 3; return tinge(GIR[!white && fade < .7 && cell(x, y, y < 62 ? 7 : 8.4) > 1.5 + fade * 3 ? 1 : 0], q); }, { k, edge: .8 }), g = g0.getContext('2d'), p = (x, y, w, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  for (const s of [-3.6, 2]) { p(cx + s, 3, 2, 8, '#d8a870'); p(cx + s - .6, 1.6, 3.2, 3.2, '#4a2c30'); } for (const s of [-7, 4.4]) { p(cx + s, 14, 2.8, 3.2, OUT); p(cx + s + .4, 14, 1, 1, '#ffffff'); } p(cx - 2.6, 24, 1.2, 1.6, '#7a5048'); p(cx + 1.6, 24, 1.2, 1.6, '#7a5048'); p(cx - 2, 28 + chew, 4.4, 1, '#7a5048'); return g0;
}
// The head of a giraffe that has come very close, to see what you have in your hand
function giraffeHeadArt({ chew = 0, blink = 0, tongue = 0 } = {}) {
  const c = chew * 3, P = [[30, 176, 34, 40, 118, 27, 0, 1], [40, 118, 27, 52, 72, 19, 0, 1], [68, 46, 9, 92, 30, 5, -4, 7], [62, 52, 21, 70, 56, 19, 5, 2], [62, 44, 17, 84, 54, 13, 8, 8], [84, 62, 14, 112, 74, 12, 8, 3], [80, 74 + c * .5, 10, 106, 86 + c, 7.4, 5, 3], [52, 34, 6, 49, 14, 5.2, 9, 5], [49, 14, 5.4, 48.6, 8, 5.6, 9, 6], [68, 32, 6, 67, 13, 5.2, 6, 5], [67, 13, 5.4, 67, 7, 5.6, 6, 6], [42, 46, 6, 27, 35, 9, 12, 4, .5], [27, 35, 9, 12, 27, 3, 12, 4, .5]];
  const cell = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s); let a = 99, b = 99; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const e = Math.hypot((i + u + .5 + (hash(i + u, j + v + 3) - .5) * .7) * s - x, (j + v + .5 + (hash(j + v, i + u + 43) - .5) * .7) * s - y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return b - a; };
  const g0 = clay(132, 176, P, (x, y, m, q) => { if (m === 6) return tinge(['#8a7470', '#5a4440', '#3a2a30', '#241c28'], q); if (m === 5) return tinge(GIR[1], q - .6); if (m === 4 || m === 7) { const in2 = m === 4 && Math.abs((y - 33) - (x - 24) * .55) < 3.6 && x > 14 && x < 34; return in2 ? tinge(['#c89074', '#8a5a50', '#5c3a40'], q) : tinge(GIR[0], q); } if (m === 1) return tinge(GIR[cell(x + y * .2, y, 25) > 3.4 ? 1 : 0], q); if (m === 8) return tinge(GIR[y < 48 - (x - 62) * -.35 && y > 26 ? 1 : 0], q - .4); if (m === 2) return cell(x, y, 9) > 5 && y > 54 ? '#cc7a40' : tinge(GIR[0], q); return tinge(GIR[0], q + (x > 108 && y < 80 ? .7 : 0)); }, { edge: .8, soft: 5, line: 3.4 }), g = g0.getContext('2d'), p = (x, y, w, h, k) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), k);
  for (let i = 0; i < 34; i++) { const t = i / 33, x = 34 - t * 28 + (hash(i, 7) * 3), y = 56 + t * 104; p(x, y, 5, 4, i % 3 ? '#8a4a30' : '#5c2e2e'); p(x - 2, y + 1, 3, 2, '#5c2e2e'); }
  if (blink) { p(64, 50, 13, 2, '#3a2434'); p(62, 48, 3, 2, '#3a2434'); } else { p(64, 45, 12, 8, OUT); p(65, 46, 10, 6, '#5a3a34'); p(68, 45, 6, 7, '#241c28'); p(71, 46, 2, 2, '#ffffff'); p(63, 43, 14, 2, '#3a2434'); } for (const [x, y] of [[61, 41], [64, 40], [68, 39], [73, 40]]) p(x, y, 2, 3, '#3a2434'); p(78, 50, 2, 3, '#aa572c'); p(113, 66, 5, 3, '#5c3a40'); p(112, 68, 3, 2, '#5c3a40'); for (let i = 0; i < 34; i++) p(84 + i, 80 + Math.sin(i * .1) * 3 - (i > 26 ? (i - 26) * .3 : 0), 1, 2 + (chew && i > 8 ? c : 0), '#5c3a40');
  if (tongue) { p(116, 80, 9, 5, '#5a4470'); p(122, 78, 6, 5, '#6c5488'); p(116, 80, 9, 1, '#9880b0'); } return g0;
}

/* ---------- Dogs ---------- */

// A dog of any colour, sitting or walking, from any side. It is a golden retriever at heart: soft ears, a feathery tail and a very friendly face.
// look: { fur, coat, tag }. pose: sit and rest face you, back looks away, walk goes to the right, up walks away, down comes closer, jump is a jump
function dogArt(look, pose, f = 0, k = .6) {
  const { fur, coat, tag } = look, F = [lt(fur, .62), lt(fur, .34), fur, mix(fur, '#7a3a2c', .3), mix(fur, '#4a2438', .5), mix(fur, '#2a1c38', .68)], W = ['#ffffff', '#fbf4ea', '#e8dcd4', '#c0b0b4', '#8c7c8c'], patch = ['#6a4434', '#5a3a32', '#46303a', '#33243a'], cx = 27, wag = Math.sin(f / 8 * 6.283), P = [], face = pose !== 'back' && pose !== 'up', step = pose === 'up' || pose === 'down', sit = pose === 'sit' || pose === 'rest' || pose === 'back', side = pose === 'walk' || pose === 'jump';
  if (side) {
    const jump = pose === 'jump', [a, b, c, d] = pace4(jump ? null : f * 2 + 1), w = f & 1 ? 2 : -2; if (jump) P.push([36, 30, 4, 46, 36, 2.6, -6, 3], [46, 36, 2.6, 50, 35, 2, -6, 3], [16, 31, 5, 7, 38, 2.8, -6, 3]); else P.push(...legOf(36, 28, 45, [4.4, 3, 2.4], b, 6, -6, 3), ...legOf(16, 28, 45, [4.6, 3, 2.4], d, 6, -6, 3));
    P.push([11, 20, 3, 5, 14, 3.4, -1, 2], [5, 14, 3.4, 4 + w, 6, 2, -1, 2], [16, 23, 8.4, 26, 23, 8, 0, 1], [26, 23, 8, 34, 22, 8.8, 0, 1], [34, 21, 7.6, 39, 16, 6.6, 1, 1]); if (jump) P.push([32, 30, 5, 43, 40, 2.8, 6, 1], [43, 40, 2.8, 47, 40, 2.4, 6, 6], [13, 30, 6, 3, 40, 3, 6, 6]); else P.push(...legOf(32, 28, 47, [5, 3.2, 2.6], a, 6, 5, 6), ...legOf(13, 27, 47, [6, 3.4, 2.6], c, 6, 5, 6));
    P.push([43, 14, 7.4, 45, 14, 7, 5, 1], [48, 16, 4.6, 55, 17, 3.4, 7, 4], [40, 10, 3.6, 38, 21, 3.6, 10, 5]);
  } else {
    const lift = step ? [f ? 2 : 0, f ? 0 : 2] : [0, 0], hy = step ? 14 : 15; if (sit) { const tx = 16 + wag * 5; P.push([cx + 9, 44, 3, cx + tx - 1, 41 - Math.abs(wag) * 2, 3.4, -4, 2], [cx + tx - 1, 41 - Math.abs(wag) * 2, 3.4, cx + tx + 3, 33 - wag * 2, 2, -4, 2]); } else if (pose === 'up') P.push([cx, 30, 3, cx + (f ? 3 : -3), 20, 3.2, 14, 2], [cx + (f ? 3 : -3), 20, 3.2, cx + (f ? 5 : -5), 12, 1.8, 14, 2]); else P.push([cx + (f ? 5 : 3), 18, 2.6, cx + (f ? 9 : 6), 8, 2, -9, 2]);
    if (sit) { P.push([cx, 30, 9.6, cx, 40, 11.4, 0, 1], [cx - 9, 44, 4.6, cx - 11, 47, 3.4, 4, 6], [cx + 9, 44, 4.6, cx + 11, 47, 3.4, 4, 6]); if (face) P.push([cx - 4.4, 34, 4, cx - 4.8, 47, 3.2, 9, 6], [cx + 4.4, 34, 4, cx + 4.8, 47, 3.2, 9, 6]); }
    else P.push([cx, 27, 10, cx, 34, 9.4, 0, 1], [cx - 5, 36, 4, cx - 5, 47 - lift[0], 3, 5, 6], [cx + 5, 36, 4, cx + 5, 47 - lift[1], 3, 5, 6]);
    P.push([cx - 2, hy, 9.6, cx + 2, hy, 9.6, 10, 1], [cx - 9.6, hy - 3, 3.2, cx - 12, hy + 6, 4, 14, 5], [cx + 9.6, hy - 3, 3.2, cx + 12, hy + 6, 4, 14, 5]); if (face) P.push([cx - 1, hy + 4.6, 4.8, cx + 1, hy + 4.6, 4.8, 17, 4]);
  }
  const g0 = clay(60, 52, P, (x, y, m, q) => {
    const v = Math.sin(x * .9 + y * .6 + haze(x * .3, y * .3, 77) * 6), white = coat === 'socks' && (m === 6 && y > 40 || m === 4 || !side && face && m === 1 && y > 26 && Math.abs(x - cx) < 4.6 || m === 2 && y < 12) || coat === 'patches' && (m === 4 || !side && Math.abs(x - cx) < 2 && y < 13 && face); if (white) return tinge(W, q);
    if (coat === 'patches' && (m === 5 || haze(x * .09 + 3, y * .1 + (side ? 2 : 0), 63) > .62 && m !== 6)) return tinge(patch, q); if (m === 5) q += .9; if (m === 4) q -= .8; if (m === 3) q += 1.3; return tinge(F, q + (v > .6 ? .6 : v < -.7 ? -.4 : 0));
  }, { k, edge: .82, line: 3 }), g = g0.getContext('2d'), p = (x, y, w, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  if (side) { p(46, 11, 3.2, 4, OUT); p(47.6, 11, 1.4, 1.4, '#ffffff'); p(56, 13.6, 3.2, 3.2, '#33222e'); p(51, 19, 3.6, 4.4, '#e8606c'); p(35, 21.4, 9, 3, tag); p(39, 23.6, 2.6, 2.6, '#ffd75a'); return g0; }
  const Y = step ? 14 : 15; p(cx - 7, Y + 8.6, 14, 2.6, tag); if (!face) return g0; p(cx - 1.4, Y + 10.6, 3, 2.8, '#ffd75a'); for (const s of [-6.4, 3.4]) { p(cx + s, Y - 2.4, 3.2, 4, OUT); p(cx + s, Y - 2.4, 1.6, 1.6, '#ffffff'); } p(cx - 2.4, Y + 1.6, 5, 3, '#33222e'); p(cx - 1.4, Y + 6, 3.2, 4.4, '#e8606c'); return g0;
}

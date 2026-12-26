// The animals of Kenya, the safari jeep and the other bigger drawings for the trip. The map and what you do there are in kenya.js.

/* ---------- Shaping animals ---------- */

// Every animal is a handful of rounded parts, like clay: [x, y, radius, x2, y2, radius2, how near it is, what it is made of, how flat].
// Where parts meet they melt together, light falls on them from the top left, and a part that stands in front of another gets a dark edge.
// ink(x, y, what, tone, along, across) picks the colour; tone runs from 0 (bright) to 6 (dark).
function clay(W, H, parts, ink, { k = 1, soft = 3, line = 2.6, edge = .78, before = null } = {}) {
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
  before?.(g); return finish(g, .02, .08, edge);
}
const tinge = (T, q) => T[Math.max(0, Math.min(T.length - 1, Math.round(q * (T.length - 1) / 6)))];
// A leg in two pieces. at is where it hangs from, foot where it ends; t is its place in the step, and still is a leg that just stands
function legOf(x, y0, y1, r, t, reach, z, what, knee = .5, bendy = 1) {
  const go = t === null ? 0 : Math.sin(t) * reach, up = t === null ? 0 : Math.max(0, Math.cos(t)) * reach * .5, kx = x + go * .45 + (t === null ? 0 : Math.max(0, Math.cos(t)) * reach * .35 * bendy), ky = y0 + (y1 - y0) * knee - up * .4;
  return [[x, y0, r[0], kx, ky, r[1], z, what], [kx, ky, r[1], x + go, y1 - up - r[2], r[2], z, what]];
}
// A long, slim leg with real joints: a strong top, a knee (or a hock that points backwards), a thin shin, and an ankle above the hoof.
// R is how thick it is at the top, the joint and the shin. It gives back its parts and where the hoof goes
function jointed(x, top, foot, R, t, reach, z, what, back = 0) {
  const H = foot - top, go = t === null ? 0 : Math.sin(t) * reach, up = t === null ? 0 : Math.max(0, Math.cos(t)), P = [], [r0, r1, r2] = R;
  const K = back ? [x + go * .55 - H * .1 + up * reach * .3, top + H * .56 - up * H * .06] : [x + go * .5 + up * reach * .45, top + H * .52 - up * H * .06], A = [x + go - (back ? H * .06 : 0) - up * reach * .3, top + H * .88 - up * H * .12], T = [A[0] + H * .035, foot - up * H * .11];
  if (back) { const S = [x + go * .2 + H * .1, top + H * .2]; P.push([x, top, r0, S[0], S[1], r0 * .74, z * .4, what], [S[0], S[1], r0 * .7, K[0], K[1], r1, z, what]); } else P.push([x, top, r0, x + (K[0] - x) * .5, top + (K[1] - top) * .55, r0 * .58, z * .6, what], [x + (K[0] - x) * .5, top + (K[1] - top) * .55, r0 * .58, K[0], K[1], r1, z, what]);
  P.push([K[0], K[1], r1 * 1.06, K[0] + (A[0] - K[0]) * .3, K[1] + (A[1] - K[1]) * .3, r2, z, what], [K[0], K[1], r2, A[0], A[1], r2, z, what], [A[0], A[1], r2 * 1.14, T[0], T[1] - 2, r2 * 1.1, z, what]); return { P, hoof: [T[0], T[1]] };
}
// Hooves are flat underneath and wider at the bottom. They are drawn before the outline goes on
const hoofOn = (g, k, [x, y], w, c) => { const X = Math.round(x * k), Y = Math.round(y * k), W = Math.max(2, Math.round(w * k)), h = Math.max(2, Math.round(w * k * .62)); for (let i = 0; i < h; i++) box(g, X - (W >> 1), Y - h + i, W + (i * 2 >= h ? 1 : 0), 1, i ? c : lt(c, .3)); };
// A smooth outline through some points, filled in with flat colour, or with ink(x, y, u), where u runs 0 to 1 across it
function shapeOn(g, k, pts, col, soft = 1) {
  const V = [], n = pts.length, H = g.canvas.height; for (let i = 0; i < n; i++) { const [a, b, d, e] = [-1, 0, 1, 2].map(q => pts[(i + q + n) % n]); for (let s = 0; s < 8; s++) { const t = s / 8, q = j => soft ? .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3) : b[j] + (d[j] - b[j]) * t; V.push([q(0) * k, q(1) * k]); } }
  for (let y = 0; y < H; y++) { const X = []; for (let i = 0; i < V.length; i++) { const [x0, y0] = V[i], [x1, y1] = V[(i + 1) % V.length], Y = y + .5; if (y0 <= Y !== y1 <= Y) X.push(x0 + (Y - y0) / (y1 - y0) * (x1 - x0)); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) { const a = Math.round(X[i]), z = Math.round(X[i + 1]); if (typeof col === 'string') box(g, a, y, z - a, 1, col); else for (let x = a; x < z; x++) { const o = col(x / k, y / k, (x - a) / (z - a)); if (o) box(g, x, y, 1, 1, o); } } }
}
const strokeOn = (g, k, pts, col, w = 1) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [d, e] = pts[i + 1], n = Math.ceil(Math.hypot(d - a, e - b) * k); for (let s = 0; s <= n; s++) box(g, Math.round((a + (d - a) * s / n) * k), Math.round((b + (e - b) * s / n) * k), w, w, col); } };
const pace4 = f => f === null || f === undefined ? [null, null, null, null] : [0, 1, 2, 3].map(i => (f / 4 + [0, .5, .25, .75][i]) * 6.283);   // front near, front far, back near, back far

/* ---------- Elephants ---------- */

const ELE = ['#e2dad2', '#c2b8b4', '#a0969c', '#7e7486', '#5e566e', '#443d58'], IVORY = ['#fffaf0', '#f6e6c8', '#d4b890', '#a88a70'];
const TRUNKS = {
  down: [[112, 44, 8.8], [118, 58, 7.2], [120, 73, 5.8], [121, 87, 4.6], [124, 98, 3.6], [131, 98, 2.9]], sway: [[112, 44, 8.8], [119, 57, 7.2], [124, 71, 5.8], [128, 84, 4.6], [134, 93, 3.6], [141, 91, 2.9]],
  up: [[113, 41, 8.8], [123, 45, 7.2], [131, 37, 5.8], [133, 25, 4.8], [137, 14, 3.8], [144, 11, 3]], eat: [[112, 44, 8.8], [120, 58, 7.2], [122, 72, 5.6], [117, 82, 4.4], [109, 78, 3.5], [107, 69, 2.9]],
  drink: [[112, 44, 8.8], [120, 60, 7.2], [125, 76, 5.8], [130, 91, 4.6], [134, 102, 3.6]],
};
// walk is the frame of the step, or null. ear 0 lies back, 1 flaps out. baby has a big head, no tusks and a bit of fluff
function elephantArt({ walk = null, trunk = 'down', ear = 0, tail = 0, baby = 0, k = baby ? .5 : .98 } = {}) {
  const [a, b, c, d] = pace4(walk), hy = baby ? 3 : 0, bob = walk === null ? 0 : walk & 1, T = TRUNKS[trunk], P = [], foot = 108, Y = bob + hy;
  // legs like pillars that still have joints: wide at the top, a knee, a slimmer ankle, then a broad round foot. The back leg bends the other way at the ankle
  const leg = (x, t, z, m, back, end) => { const go = t === null ? 0 : Math.sin(t) * 9, up = t === null ? 0 : Math.max(0, Math.cos(t)) * 5, F = [x + go - up * .6, end - 5.4 - up], K = [x + (back ? 3 : .8) + go * .5 + up * .9, 80 - up * .5], A = [F[0] - (back ? 1.6 : 0) - up * .3, end - 17 - up]; P.push([x, 55, back ? 11.6 : 10.4, K[0], K[1], 7.5, z, m], [K[0], K[1], 7.5, A[0], A[1], 5.9, z, m], [A[0], A[1], 5.9, F[0], F[1], 6.8, z, m], [F[0], F[1], 6.8, F[0] + 1.6, F[1] + .8, 6.4, z, m]); return [F[0], F[1] + 5.4]; };
  const LG = [leg(92, b, -13, 3, 0, foot - 3), leg(54, d, -13, 3, 1, foot - 3)];
  // a long thin tail with a brush at the end
  P.push([24, 41 + bob, 2.8, 18 - tail, 55, 1.9, -2, 1], [18 - tail, 55, 1.9, 15 - tail * 3, 73, 1.4, -2, 1], [15 - tail * 3, 73, 1.7, 13 - tail * 5, 81, 2.7, -2, 5], [13 - tail * 5, 81, 2.7, 13 - tail * 6, 87, 1.2, -2, 5]);
  // the back is highest in the middle and slopes down to a flat behind; the belly hangs low between the legs
  P.push([35, 47 + bob, 14, 46, 44 + bob, 18, 0, 1], [46, 44 + bob, 18, 62, 44 + bob, 19, 0, 1], [62, 44 + bob, 19, 80, 42 + bob, 19, 0, 1], [48, 57 + bob, 16, 61, 61 + bob, 18.4, 0, 1], [61, 61 + bob, 18.4, 78, 57 + bob, 17, 0, 1]);
  P.push([93, 36 + Y, 15 + hy, 103, 33.6 + Y, 13 + hy, 3, 1], [102, 45 + Y, 10.8, 107, 53 + Y, 7, 4, 1]);
  for (let i = 1; i < T.length; i++) P.push([T[i - 1][0], T[i - 1][1] + Y, T[i - 1][2], T[i][0], T[i][1] + Y, T[i][2], 7, 2]);
  LG.push(leg(79, a, 7, 1, 0, foot), leg(37, c, 7, 1, 1, foot));
  // tusks that curve up at the end, one on each side of the trunk
  if (!baby) P.push([112, 56 + bob, 2.6, 121, 65 + bob, 2.2, -4, 7], [121, 65 + bob, 2.2, 131, 65 + bob, 1, -4, 7], [106, 56 + bob, 3.2, 114, 67 + bob, 2.7, 14, 4], [114, 67 + bob, 2.7, 121, 70 + bob, 2.2, 14, 4], [121, 70 + bob, 2.2, 130, 68 + bob, 1.1, 14, 4]);
  // the ear: a wide fan that hangs from the side of the head and comes to a point at the bottom. When it flaps it opens towards the back
  const wide = 1 + ear * .16, E = pts => pts.map(([x, y]) => [100 - (100 - x) * wide, y + Y + ear * (x < 84 ? -2 : 0)]), dress = g => {
    LG.forEach(([x, y], i) => { const far = i < 2; g.clearRect(0, Math.round(foot * k), g.canvas.width, 20); for (const q of [-1.6, 2.8, 6.6]) { const X = Math.round((x + q) * k), Yy = Math.round(y * k), w = Math.max(1, Math.round((q > 5 ? 2.4 : 3.4) * k)), h = Math.max(1, Math.round(3 * k)); box(g, X, Yy - h, w, h, far ? '#a89aa0' : '#f2e2d0'); if (h > 1) box(g, X, Yy - h, w, 1, far ? '#bcb0b0' : '#fffaf0'); } });
    shapeOn(g, k, E([[99.4, 25], [92, 21], [82, 20.3], [73, 21.8], [66, 28], [64, 37], [66.4, 46], [72, 52], [76, 60], [82, 66.4], [88.4, 67.4], [92, 61.6], [94, 54], [98.4, 46], [101.6, 35]]), '#443d58');
    shapeOn(g, k, E([[98, 26.4], [91, 22.4], [82, 21], [74, 22.8], [67.4, 29], [65.4, 37], [67.8, 45], [73.4, 51.2], [77.4, 59.4], [83, 65], [87.8, 65.6], [90.8, 60.6], [92.8, 53.4], [97, 45.4], [100, 35]]), (x, y, u) => { const v = y - Y, fold = haze(x * .11, v * .2, 72); return tinge(ELE, .3 + Math.max(0, v - 22) * .062 + (fold > .62 ? .9 : fold < .34 ? -.5 : 0) + (u > .82 ? 1.1 : u < .07 ? -.8 : 0) + (v > 60 ? .5 : 0)); });
    for (const L of [[[95, 35], [87, 31], [77, 30]], [[94, 41], [85, 40], [73, 43]], [[91, 47], [85, 50], [80, 57]]]) strokeOn(g, k, E(L), '#7e7486');
  };
  const g0 = clay(152, 116, P, (x, y, m, q, t, n, rim) => {
    if (m === 4) return tinge(IVORY, q); if (m === 7) return tinge(IVORY, q + 2); if (m === 5) return '#443d58'; if (m === 3) q += 1.6;
    if (m === 2 && !rim) { if (Math.sin((x * .5 + y) * (trunk === 'up' ? .9 : 1.25)) > .72) q += .9; } if (m === 1) { const v = haze(x * .13, y * .16, 71); if (v > .7) q += .6; else if (v < .28) q -= .4; }
    // creases at the knees and the ankles
    if ((m === 1 || m === 3) && !baby && !rim && y > 76 && y < 95 && Math.sin(y * 1.15 + Math.sin(x * .4) * .8) > .86) q += .8; return tinge(ELE, q);
  }, { k, edge: .8, before: dress }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(108, 35 + Y, baby ? 6 : 4, baby ? 7 : 3.6, OUT); p(baby ? 109 : 110, 35 + Y, baby ? 2.4 : 1.2, baby ? 2.4 : 1.2, '#ffffff'); if (!baby) { p(106, 32.4 + Y, 7, 1.2, '#5e566e'); p(106, 40 + Y, 5, 1, '#7e7486'); }
  if (baby) for (let i = 0; i < 4; i++) p(94 + i * 4, 19 + Y + (i & 1), 1.4, 4, '#7a5a4c');
  return g0;
}

/* ---------- Giraffes ---------- */

// A giraffe's nose is grey-brown on top and warm brown round the lips
const MUZZLE = ['#d8a27a', '#b87e58', '#965e48', '#6e4640'], NOSETOP = ['#b49a88', '#947a6c', '#725c56', '#54424a'];
const GIR = [['#fff6dc', '#f8e2b0', '#e8c48a', '#c89c6c', '#9c7258'], ['#e89a50', '#cc7434', '#aa572c', '#824030', '#5c2e2e']];
// up 1 stands tall, .4 leans forward for leaves, -.6 reaches for the ground with its front legs apart
function giraffeArt({ walk = null, up = 1, tail = 0, chew = 0, k = 1.02 } = {}) {
  const [a, b, c, d] = pace4(walk), low = up < 0, A = low ? 2.55 : 1.18 - (1 - up) * .62, bx = 62, by = 70, L = low ? 60 : 56, nx = bx + (low ? 52 : Math.cos(A) * L), ny = low ? 126 : by - Math.sin(A) * L, W = 132, H = 152, spread = low ? 10 : 0, P = [];
  const hx = nx + (low ? 5 : 15), hy = ny + (low ? 15 : 8), LG = [jointed(65 + spread * 1.2, 82, 144, [6, 2.7, 1.7], b, 9, -9, 3), jointed(39, 82, 144, [7, 2.7, 1.7], d, 9, -9, 3, 1), jointed(58 + spread * .1, 82, 147, [7.4, 3, 1.95], a, 9, 5, 1), jointed(32, 81, 147, [9, 3, 1.95], c, 9, 5, 1, 1)];
  P.push(...LG[0].P, ...LG[1].P);
  // the tail hangs down to the knee
  P.push([23, 72, 1.6, 18 - tail * 2, 92, 1.1, -2, 1], [18 - tail * 2, 92, 1.1, 16 - tail * 3, 105, 1.1, -2, 1], [16 - tail * 3, 105, 1.5, 15 - tail * 4, 113, 2.3, -2, 5], [15 - tail * 4, 113, 2.3, 15 - tail * 5, 118, 1, -2, 5]);
  P.push([32, 78, 12, 47, 75, 12.6, 0, 1], [47, 75.6, 12.6, 60, 74, 14, 0, 1]); P.push([bx, by + 3, 11.5, bx + (nx - bx) * .5, by + (ny - by) * .5, 7, 2, 1], [bx + (nx - bx) * .5, by + (ny - by) * .5, 7, nx, ny, 5.2, 2, 1]);
  P.push([nx + 1, ny, 6.2, (nx + hx) / 2, (ny + hy) / 2, 4.8, 4, 2], [(nx + hx) / 2, (ny + hy) / 2, 4.6, hx, hy, 3.5, 4, 2], [hx - (low ? 2.4 : 5), hy + (low ? -2 : 2) + chew, 2.4, hx - (low ? 1.6 : 1.4), hy + 2.2 + chew, 2, 2, 8]);
  P.push(...LG[2].P, ...LG[3].P); P.push([nx - 4, ny - 2, 2.4, nx - 11, ny - 4 + tail, 1.6, 6, 2]);
  const cell = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s); let m = 99, m2 = 99; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const e = Math.hypot((i + u + .5 + (hash(i + u, j + v) - .5) * .75) * s - x, (j + v + .5 + (hash(j + v, i + u + 40) - .5) * .75) * s - y); if (e < m) { m2 = m; m = e; } else if (e < m2) m2 = e; } return m2 - m; };
  const g0 = clay(W, H, P, (x, y, m, q, t, n) => {
    if (m === 5) return '#4a2c30'; if (m === 3) q += 1.5; if (m === 8) return tinge(MUZZLE, q + 1); if (m === 2) { const end = Math.hypot(x - hx, y - hy); return end < 5.4 ? tinge(MUZZLE, q) : end < 9.4 && (low ? x > hx - 1 : y < hy - 1.6) ? tinge(NOSETOP, q) : tinge(GIR[0], q); } const leg = y > 92 && Math.abs(x - bx) < 60 && !(low && x > 84);
    const fade = leg ? Math.min(1, (y - 92) / 30) : 0, patch = !leg || fade < .8 ? cell(x, y, leg ? 6.4 : y < 62 || low && x > 74 ? 7.4 : 9.4) > 1.5 + fade * 2.4 : false; return tinge(GIR[patch ? 1 : 0], q);
  }, { k, edge: .8, before: g => LG.forEach((l, i) => hoofOn(g, k, l.hoof, 5, i < 2 ? '#4a3438' : '#6e5048')) }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  // mane, two little horns with dark tips, an eye with long lashes, and the nose
  for (let i = 0; i < 26; i++) { const t = i / 25, x = bx + (nx - bx) * t, y = by + (ny - by) * t, r = low ? 9.6 - t * 5 : 11 - t * 5.8, D = Math.hypot(nx - bx, ny - by), ux = (ny - by) / D * (low ? -1 : 1), uy = -(nx - bx) / D; p(x + ux * r, y + uy * r, 2.4, 2.6, i % 3 ? '#a4582e' : '#6e3a2c'); }
  if (low) { p(nx - 9, ny - 6, 6, 1.6, '#e8c48a'); p(nx - 11, ny - 7, 2.4, 3, '#4a2c30'); } else for (const x of [-2, 2.4]) { p(nx + x, ny - 13, 1.8, 7, '#d8a870'); p(nx + x - .5, ny - 14.5, 3, 3, '#4a2c30'); }
  p(nx + (low ? 2 : 4), ny - (low ? -2 : 2.4), 3.4, 3.2, OUT); p(nx + (low ? 2.6 : 5), ny - (low ? -2 : 2.4), 1.2, 1.2, '#ffffff'); p(nx + (low ? 1 : 3), ny - (low ? -1 : 3.6), 3.4, 1, OUT); p(hx + (low ? 1.4 : .2), hy - (low ? 1 : 2.4), 2, 1.2, '#4a2c30'); if (chew && !low) { p(hx + 2, hy + 3, 5, 2, '#7cb04c'); p(hx + 5, hy + 1, 3, 2, '#a4cc68'); }
  return g0;
}

/* ---------- Zebras ---------- */

const ZEB = [['#ffffff', '#f4eee8', '#d8d0d4', '#aca4b4', '#807890'], ['#5a5268', '#3c3450', '#2c2440', '#221a34', '#1c1430']];
// Built like a small, strong horse: round rump, deep chest, a tucked-in tummy, an arched neck with a brush of mane, and slim legs with knees and hooves
function zebraArt({ walk = null, graze = 0, tail = 0, small = 0, k = small ? .66 : .94 } = {}) {
  const [a, b, c, d] = pace4(walk), P = [], bob = 7 + (walk === null ? 0 : walk & 1), nx = graze ? 74 : 70, ny = graze ? 50 : 8 + bob, hx = graze ? 77 : 79.6, hy = graze ? 62.4 : 16.4 + bob, top = 42 - (small ? 1 : 0), foot = 78;
  const LG = [jointed(58.5, top + 1, foot - 2.4, [5, 2.1, 1.35], b, 8, -9, 3), jointed(32.5, top, foot - 2.4, [6.4, 2.2, 1.35], d, 8, -9, 3, 1), jointed(51, top + 1, foot, [6.4, 2.4, 1.55], a, 8, 4, 6), jointed(22.5, top - 1, foot, [9, 2.5, 1.55], c, 8, 3, 6, 1)];
  P.push(...LG[0].P, ...LG[1].P); P.push([13.5, 26 + bob, 1.7, 9 - tail * 2, 38 + bob, 1.2, -1, 1], [9 - tail * 2, 38 + bob, 1.6, 8 - tail * 4, 51 + bob, 2.2, -1, 5]);
  P.push([23, 29 + bob, 11, 30, 30 + bob, 10.2, 0, 1], [30, 31 + bob, 9.8, 42, 32 + bob, 9.8, 0, 1], [42, 32 + bob, 9.8, 52, 31 + bob, 11, 0, 1]);
  const mx = graze ? 66 : 62.5, my = graze ? 37 : 17 + bob; P.push([54, 27 + bob, 9, mx, my, 5.9, 2, 2], [mx, my, 5.9, nx, ny + 1, 4.6, 2, 2]);
  P.push([nx + .5, ny + 1.4, 5.3, (nx + hx) / 2, (ny + hy) / 2, 4.4, 3.4, 4], [(nx + hx) / 2, (ny + hy) / 2, 4.2, hx, hy, 3.5, 3.4, 4], [hx, hy, 3.6, hx + (graze ? .3 : .6), hy + .9, 3.4, 3.4, 4]); P.push(...LG[2].P, ...LG[3].P); if (!graze) P.push([nx - 1.6, ny - 4, 1.8, nx - 2, ny - 10.4, .9, 5, 7]); else P.push([nx - 3, ny - 3, 1.8, nx - 9, ny - 5, .9, 5, 7]);
  // the mane stands straight up, striped like the neck
  const p = (g, x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col), mane = g => { const way = [[52, 26 + bob], [mx, my], [nx, ny + 1]], R = [8.6, 6.4, 5.4]; for (let i = 0; i < 40; i++) { const u = i / 39 * 2, j = Math.min(1, Math.floor(u)), v = u - j, [x0, y0] = way[j], [x1, y1] = way[j + 1], L = Math.hypot(x1 - x0, y1 - y0), r = R[j] + (R[j + 1] - R[j]) * v - 1.6 + Math.min(3, i * .22); for (let n = 0; n < 2; n++) p(g, x0 + (x1 - x0) * v + (y1 - y0) / L * (r - n * 1.4) - 1, y0 + (y1 - y0) * v - (x1 - x0) / L * (r - n * 1.4) - 1, 2, 2, i % 8 > 4 ? '#f4eee8' : n ? '#4a4260' : '#2c2440'); } };
  const eye = graze ? [nx + 1.4, ny + 5] : [nx + 3.6, ny + .2], body = (x, y) => { const turn = Math.atan2(40 - x, 56 - y); return Math.sin((x > 40 ? x + Math.sin(y * .22) * 1.4 : 40 - turn * 25) * 1.12); };
  const g0 = clay(94, 84, P, (x, y, m, q, t, n) => {
    if (m === 5) return tinge(['#5a5268', '#3c3450', '#2c2440'], q); if (m === 3) q += 2.4; let s = 0; const Y = y - 7;
    if (m === 1) { s = body(x, y - bob); if (y > 39.5 + bob && x > 30 && x < 50) s = -1; } else if (m === 2) s = Math.sin(Math.hypot(x - 48, Y - 38) * 1.24 + Math.sin(y * .3) * .5); else if (m === 6 || m === 3) s = Y < 42 ? body(x, Y) : Math.sin(y * (Y > 55 ? 1.68 : 1.4) + x * (x < 40 ? -.35 : .3)); else if (m === 7) s = t > .65 ? 1 : -1;
    else if (m === 4) { const away = Math.hypot(x - nx, y - ny); if (away > 10.4) return tinge(ZEB[1], q - .8); s = Math.hypot(x - eye[0] - 1, y - eye[1] - 1) < 2.7 ? -1 : Math.sin((graze ? x : y) * 1.75 + (graze ? y : x) * .55); }
    return tinge(ZEB[s > .05 ? 1 : 0], q);
  }, { k, edge: .8, line: 2.2, before: g => { LG.forEach((l, i) => hoofOn(g, k, l.hoof, 4.2, i < 2 ? '#1c1430' : '#3c3450')); mane(g); } }), g = g0.getContext('2d');
  p(g, eye[0], eye[1], 2.2, 2.4, OUT); p(g, eye[0] + .8, eye[1], 1, 1, '#ffffff'); p(g, hx + (graze ? .8 : 1.6), hy - .6, 1, 1, '#807890'); return g0;
}

/* ---------- Lions ---------- */

const LION = ['#ffe8b8', '#f6cc86', '#e4a860', '#c4804c', '#985444', '#6c3a3c'], CREAM = ['#fffaf0', '#fff0d4', '#f0d0a0', '#d0a078'];
const LOCKS = [['#8a4a34', '#6a3430', '#4a242a'], ['#c87438', '#a85830', '#7c3c2c'], ['#ffd068', '#f0a844', '#c87c38']];
// A lion lying down with its front legs stretched out, a back paw tucked under and its tail curled round. The king has a mane and looks at you; a lioness is seen from the side.
// cub has a bigger head. tail 1 lifts the tip
function lionArt({ king = 1, tail = 0, k = .92, shut = 0, cub = 0 } = {}) {
  const W = 114, H = 78, P = [], hx = king ? 81 : 83, hy = king ? 28 : 32, mid = (g, x, y, w, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  P.push([33, 48, 11.4, 46, 46.4, 12, 0, 1], [46, 46.4, 12, 62, 46.6, 12, 0, 1], [62, 46.6, 12, 73, 45, 12.6, 0, 1]);
  // far front leg, then the near one: shoulder, elbow, a long forearm and a big paw
  P.push([80, 54, 5, 92, 58.4, 3.4, -4, 3], [92, 58.4, 3.4, 99, 59, 3.3, -4, 3], [99, 58.8, 3.7, 102.6, 59.4, 3.2, -4, 8]);
  P.push([74, 49, 8.4, 70, 57, 5.2, 5, 1], [70, 58.6, 4.6, 82, 60.4, 3.6, 8, 1], [82, 60.4, 3.6, 91, 60.8, 3.3, 8, 1], [91, 60.2, 4, 95.4, 61, 3.4, 9, 6]);
  // the thigh, folded flat, and the back paw peeping out in front of it
  P.push([35, 51, 10.4, 45, 53, 8.6, 5, 1], [45, 54, 7.4, 50, 58, 4.4, 6, 1], [40, 61, 3.2, 54, 61.4, 3, 8, 1], [54, 60.8, 3.6, 58.6, 61.4, 3.1, 9, 6]);
  const T = tail ? [[23, 50, 2.6], [15, 55, 2.3], [15, 62, 2.1], [24, 63, 2], [29, 57, 1.9]] : [[23, 50, 2.6], [15, 55, 2.3], [15, 63, 2.1], [25, 66.4, 2], [36, 66.6, 1.9]]; for (let i = 1; i < 5; i++) P.push([...T[i - 1], ...T[i], 12, 1]);
  const [tx, ty] = T[4]; P.push(...(tail ? [[tx, ty, 2.2, tx + 1.6, ty - 5, 3.2, 13, 5], [tx + 1.6, ty - 5, 3.2, tx + .6, ty - 11, 1, 13, 5]] : [[tx, ty, 2.2, tx + 5, ty - .4, 3.2, 13, 5], [tx + 5, ty - .4, 3.2, tx + 11, ty - .8, 1, 13, 5]]));
  P.push(king ? [70, 42, 11, 78, 36, 9, 1, 1] : [70, 42, 11, 80, 35, 7.6, 1, 1]);
  // the head is made on its own, so it keeps a dark line all round when it goes on top
  const q0 = [], z = cub ? 1.3 : 1; q0.push([hx - .6, hy, 8.4, hx + 1, hy, 8.2, 0, 1], [hx + .6, hy + 2, 5.6, hx + 1, hy + 5, 5, 4, 1], [hx - 1.6, hy + 6.6, 3.6, hx + 3.8, hy + 6.6, 3.6, 7, 6], [hx + 1.2, hy + 10, 2.8, hx + 1.2, hy + 10.6, 2.4, 5, 6], [hx - 8.6, hy - 6.6, 3.5, hx - 8, hy - 6.8, 3.4, -1, 7], [hx + 9.4, hy - 6.6, 3.5, hx + 9, hy - 6.8, 3.4, -1, 7]);
  const side = () => { const K = k * z, g = sheet(Math.ceil(W * K), Math.ceil(H * K)), at = L => L.map(([x, y]) => [hx + x, hy + y]), sh = (L, c) => shapeOn(g, K, at(L), c), ln = (L, c) => strokeOn(g, K, at(L), c), p = (x, y, w, h, c) => box(g, Math.round((hx + x) * K), Math.round((hy + y) * K), w, h, c), big = K > .7;
    // a lioness from the side: round ears, a long flat forehead, a square nose and a pale chin
    sh([[-1, -8], [.6, -12.6], [4.6, -12.6], [6, -9], [4, -6]], '#a4623c'); sh([[-13, 3], [-12, -5], [-6, -9.6], [1, -9.6], [6, -7], [11, -3.4], [15.4, -1.4], [16.8, 1.6], [16.2, 5.4], [14.6, 9.6], [10, 11.2], [4, 9.8], [-3, 11.4], [-10, 9.4]], (x, y) => { const v = y - hy, u = x - hx; return LION[v < -5.4 ? 0 : v < 1.4 - u * .06 ? 1 : v < 6.4 ? 2 : 3]; });
    sh([[8, 4.6], [12, 2.6], [16, 3], [16.2, 6], [14.4, 10], [10, 10.8], [6.6, 8.6]], CREAM[1]); sh([[7.6, 8.6], [11, 8.4], [14.6, 8.6], [13.6, 10.4], [10, 11]], CREAM[2]); sh([[4, -1.4], [8, -1.6], [10, .4], [7, 1.6], [4, 1]], CREAM[1]); ln([[8.4, -4.4], [12.6, -.8]], LION[3]); ln([[0, 7], [3, 3], [3.4, 0]], LION[3]);
    sh([[-11.4, -5], [-12.4, -10], [-9, -14], [-4.4, -13], [-2.4, -8.6], [-4, -4.4], [-8, -3]], LION[1]); sh([[-9.6, -5.4], [-10.2, -9.4], [-8, -11.6], [-5.2, -10.8], [-4.4, -7.8], [-6, -5]], '#6c3a34'); sh([[-9.6, -5.4], [-9, -8.4], [-7.4, -8.6], [-7, -5]], '#e4b080');
    if (big) { if (shut) { p(3.6, -1, 5, 1, OUT); p(3, -2, 1, 1, OUT); } else { p(3.4, -3.4, 5, 1, OUT); p(4.4, -2.4, 3, 2, '#ffd64a'); p(5.6, -2.4, 2, 2, OUT); } p(14.2, -1, 3, 3, '#5c2a34'); p(14.2, -1, 2, 1, '#96505a'); ln([[15.6, 3], [14.6, 5.6], [8.6, 7]], '#7a4038'); for (const [x, y] of [[10, 4], [12, 3.4], [11.4, 5.4]]) p(x, y, 1, 1, '#b07858'); } else { p(4.4, -2, 2, shut ? 1 : 2, OUT); p(14.6, -1, 2, 2, '#5c2a34'); p(9, 6, 3, 1, '#985444'); }
    return [finish(g, .02, .08, .84), Math.round(hx * K), Math.round(hy * K)]; };
  const face = () => { const K = k * z, c = clay(W, H, q0, (x, y, m, q, t, n, rim) => { if (m === 7) { const s = x < hx ? -1 : 1, d = Math.hypot(x - hx - .4 - s * 8.4, y - hy + 6.2); return d < 2.1 ? d < 1.3 ? '#4a2830' : '#7c4438' : tinge(LION, q); } if (m === 6) return tinge(CREAM, q - .4); return tinge(LION, q - .4); }, { k: K, edge: .86, line: 3 }), g = c.getContext('2d'), X = Math.round(hx * K), Y = Math.round(hy * K), p = (x, y, w, h, col) => box(g, X + x, Y + y, w, h, col);
    { for (const s of [-1, 1]) { const e = s < 0 ? -5 : 3; if (shut) { p(e, 0, 3, 1, OUT); p(s < 0 ? e - 1 : e + 3, -1, 1, 1, OUT); } else { p(e, -2, 4, 1, OUT); p(e, -1, 3, 2, '#ffd64a'); p(e + 1, -1, 1, 2, OUT); } p(s < 0 ? -2 : 2, -1, 1, 4, '#c4804c'); } p(-1, 3, 4, 1, '#a05048'); p(-1, 4, 4, 1, '#5c2a34'); p(0, 5, 2, 1, '#5c2a34'); p(0, 6, 2, 1, '#985444'); p(-3, 8, 3, 1, '#985444'); p(2, 8, 3, 1, '#985444'); p(-4, 5, 1, 1, '#b07858'); p(5, 5, 1, 1, '#b07858'); } return [c, X, Y]; };
  const dress = g => {
    // the lines of the thigh and the shoulder, then the toes
    if (!cub) { strokeOn(g, k, [[46, 41.6], [52, 45], [54, 51], [50, 57]], '#a8623e'); strokeOn(g, k, king ? [[64, 50], [64, 56]] : [[66, 42], [63.4, 49], [65, 56]], '#a8623e'); strokeOn(g, k, [[40, 60], [47, 58.4]], '#a8623e'); }
    for (const [x, y] of [[92, 59.6], [94.6, 60], [55.4, 60.2], [57.8, 60.6]]) mid(g, x, y, 1, 3.4, '#985444'); mid(g, 100.6, 58.6, 1, 3, '#7a4038');
    // the mane: soft, round-ended locks, dark ones outside, copper ones over them, and gold ones round the face
    if (king) { shapeOn(g, k, [[64, 19], [72, 11], [82, 8.6], [92, 11.6], [99, 20], [101, 32], [96, 45], [88, 54], [80, 56.6], [71, 53], [64, 44], [61, 31]], LOCKS[0][1]); [[20, 9, 11, 6.6], [18, 7.6, 9.4, 5.6], [15, 6, 8, 5]].forEach(([n, from, long, w], j) => { for (let i = 0; i < n; i++) { const A = i / n * 6.283 + j * .2, dn = Math.max(0, Math.sin(A)), L = (long + dn * [7, 5, 3][j]) * (.94 + hash(i, j + 81) * .12); featherOn(g, k, hx + .5 + Math.cos(A) * from, hy + 2.4 + Math.sin(A) * from, A, L, (Math.cos(A) > 0 ? .55 : -.55) * (1 - dn * .5), w, LOCKS[j], 1); } }); }
    const [c, X, Y] = (king ? face : side)(); g.drawImage(c, Math.round(hx * k) - X, Math.round(hy * k) - Y);
  };
  return clay(W, H, P, (x, y, m, q, t, n, rim) => { if (m === 5) return tinge(LOCKS[0], q); if (m === 6 || m === 8) return tinge(CREAM, q + (m === 8 ? 1.6 : 0)); if (m === 3) q += 1.5; return tinge(LION, q); }, { k, edge: .82, line: 2.4, before: dress });
}

/* ---------- Rhinos, hippos and the smaller ones ---------- */

const RHI = ['#dcd4d0', '#b8aeb0', '#968c98', '#746a80', '#544c66', '#3e3650'];
// Short, strong legs with loose skin: the front ones go straight down, the back ones have a round knee and a heel that sticks out, and every foot has three big toes
function rhinoArt({ walk = null, graze = 0, tail = 0, baby = 0, k = baby ? .55 : 1.06 } = {}) {
  const [a, b, c, d] = pace4(walk), P = [], g1 = graze * 6, H = baby ? 2 : 0, foot = 80;
  const leg = (x, t, z, m, back, end) => { const go = t === null ? 0 : Math.sin(t) * 6, up = t === null ? 0 : Math.max(0, Math.cos(t)) * 3.4, F = [x + 1 + go - up * .5, end - 3.8 - up], K = back ? [x + 4 + go * .4 + up, 57 - up * .3] : [x + .6 + go * .5 + up * .9, 61 - up * .4], A = back ? [F[0] - 4.6, end - 14 - up] : [F[0] - 1, end - 9.4 - up]; P.push([x, 46, back ? 12 : 9.4, K[0], K[1], back ? 8.2 : 6.8, z, m], [K[0], K[1], back ? 8 : 6.8, A[0], A[1], back ? 5.5 : 5, z, m], [A[0], A[1], back ? 5.5 : 5, F[0] - 1, F[1] - 1.4, 5, z, m], [F[0] - 2, F[1], 4.8, F[0] + 2.4, F[1] + .4, 4.6, z, m]); return [F[0], F[1] + 3.8]; };
  const LG = [leg(71, b, -9, 3, 0, foot - 2.4), leg(38, d, -9, 3, 1, foot - 2.4)]; P.push([16, 32, 2.2, 12, 45 - tail * 5, 1.5, 0, 1], [12, 45 - tail * 5, 1.7, 11, 51 - tail * 7, 2.2, 0, 5]);
  P.push([31, 36, 16, 46, 38, 17.4, 0, 1], [46, 39, 18.4, 62, 37, 18, 0, 1], [68, 31, 13.6, 74, 33, 12, 1, 1]); // a long head with a dip in the middle, a square nose, and a top lip that hooks over the bottom one
  P.push([78, 36 + g1 * .5 - H, 11.4 + H, 87, 40 + g1 - H, 9.4 + H, 3, 1], [88, 42 + g1 - H, 8.6 + H, 100, 45.4 + g1 - H, 6.8 + H * .5, 4, 1], [98, 48 + g1 - H, 8 + H * .5, 101.4, 51.6 + g1 - H, 7.2 + H * .3, 5, 1], [103, 55 + g1 - H, 4.8, 105, 58 + g1 - H, 3.2, 6, 1], [86, 50 + g1 - H, 7.4 + H * .5, 97.4, 57.6 + g1 - H, 4.6, 3, 1]);
  LG.push(leg(61, a, 5, 1, 0, foot), leg(27, c, 4, 1, 1, foot)); P.push([85, 28 + g1 * .5 - H, 2.6, 86.4, 19.6 + g1 * .5 - H, 1.4, -6, 6]);
  // thick horns, wide where they grow from the nose
  if (!baby) P.push([101, 41 + g1, 5.2, 107, 32 + g1, 3, 6, 4], [107, 32 + g1, 3, 108.4, 21 + g1, 1, 6, 4], [91.6, 36 + g1, 4.4, 94.6, 28 + g1, 1.5, 6, 4]); else P.push([102, 41 - H + g1, 3.8, 104.6, 36 - H + g1, 1.6, 6, 4]);
  // round toenails, and the folds of skin over the legs
  const dress = g => { g.clearRect(0, Math.round(foot * k), g.canvas.width, 20); LG.forEach(([x, y], i) => { const C = i < 2 ? ['#8c8290', '#6e6478'] : ['#e4d8cc', '#b4a8a8']; for (const [q, w] of [[-3.4, 3.4], [.6, 3.6], [4.8, 2.6]]) { const X = Math.round((x + q) * k), Yy = Math.round(y * k), W = Math.max(1, Math.round(w * k)), h = Math.max(1, Math.round(3.4 * k)); box(g, X, Yy - h + 1, W, h - 1, C[1]); if (W > 2) box(g, X + 1, Yy - h, W - 2, 1, C[0]); box(g, X, Yy - h + 1, Math.max(1, W - 1), Math.max(1, h - 2), C[0]); } });
    // a big upright ear with a dark inside, then the wrinkles round the eye and the nose, the nostril and the mouth
    const h = g1 - H, E = (L, c) => shapeOn(g, k, L.map(([x, y]) => [x, y + g1 * .5 - H]), c), W = (L, c = '#6a6078') => strokeOn(g, k, L.map(([x, y]) => [x, y + h]), c); E([[77.4, 28], [74.4, 22], [74, 15.4], [76.4, 10.6], [80, 14.4], [82, 20.4], [81.6, 28]], '#4c445e'); E([[78, 27], [75.6, 21.6], [75.4, 15.8], [76.8, 12.6], [79.2, 15.4], [80.8, 20.6], [80.4, 27]], '#b8aeb0'); E([[78.4, 25.4], [77, 21], [77, 16.6], [79, 19], [79.4, 24]], '#6e5464');
    if (!baby) { W([[86.4, 34.6], [89.6, 33.6], [93, 36]]); W([[86, 43.4], [89.6, 44.6], [93.4, 42.6]]); W([[96.4, 43], [95.4, 48], [96.8, 52]]); W([[99, 42.4], [98.2, 46]]); } shapeOn(g, k, [[101.6, 47.4], [104, 46], [106.6, 47.4], [106.4, 50], [103.6, 50.6]].map(([x, y]) => [x, y + h]), '#3a2c3c'); W([[102, 46.4], [104.4, 45], [107, 46.6]], '#c8bebe'); W([[103, 61], [100.6, 57], [96, 55], [90.6, 54]], '#3e3650');
    if (walk === null || !baby) for (const L of [[[52, 50], [55, 44.6], [61, 42.6], [67, 44.6], [70, 49]], [[37, 26], [41, 36], [40, 47], [36, 54]], [[17, 45], [21, 51], [27, 54]]]) strokeOn(g, k, L, '#5e566e'); };
  const g0 = clay(114, 88, P, (x, y, m, q, t, n, rim) => { if (m === 5) return '#3e3650'; if (m === 4) return tinge(['#f6ecd8', '#d8c8b0', '#a89888', '#786a70'], q); if (m === 6) return tinge(RHI, q + 1.6); if (m === 3) q += 1.5; if (m === 1) { const v = haze(x * .12, y * .14, 74); q += v > .68 ? .7 : 0; if (Math.abs(x - 53 - Math.sin(y * .1) * 3) < .8 && y > 26 && y < 44) q += 1.1; } if (!rim && y > 60 && y < 74 && x < 80 && Math.sin(y * 1.5 + Math.sin(x * .5) * .9) > .78) q += .8; return tinge(RHI, q); }, { k, edge: .8, before: dress }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(88, 38 + g1 - H, baby ? 5 : 3, baby ? 6 : 3, OUT); p(89, 38 + g1 - H, baby ? 1.6 : .9, baby ? 1.6 : .9, '#ffffff'); return g0;
}
const HIP = ['#ccb0ac', '#a4888c', '#846a74', '#665260', '#4e3e50', '#3a2e40'], HIPPINK = ['#fcd4c0', '#eaae9c', '#cc8880', '#a0686c', '#744c5a', '#543a4a'];
// A hippo's head, for the one in the water and the one on the grass. x, y is the middle of the skull. It has small round ears, eyes that stick up, a dip, and then a very big, soft nose.
// It gives back the parts, and what is painted on them. yawn opens its enormous mouth
function hippoHead(x, y, yawn = 0, chew = 0) {
  const at = L => L.map(([a, b, c, d, e, f, ...more]) => [x + a, y + b, c, x + d, y + e, f, ...more]), P = yawn ? []
    : at([[0, 0, 13, 6, 1, 11.4, 4, 1], [6, 1, 11, 18, 4, 8.8, 4, 1], [22, 5.6, 9.8, 28, 7.4, 9.4, 7, 4], [3, 9 + chew * .4, 9, 22, 14.4 + chew, 6.4, 3, 2], [-8, -11, 3.3, -9, -13, 3.2, 9, 6], [4, -10, 4.4, 5, -11, 4, 8, 3]]);
  const paint = (g, k) => {
    const p = (a, b, w, h, c) => box(g, Math.round((x + a) * k), Math.round((y + b) * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c), sh = (L, c) => shapeOn(g, k, L.map(([a, b]) => [x + a, y + b]), c), ln = (L, c, w = 1) => strokeOn(g, k, L.map(([a, b]) => [x + a, y + b]), c, w);
    if (yawn) { g.drawImage(hippoYawn(k), Math.round((x - 18) * k), Math.round((y - 38) * k)); return;
    } else {
      // the smile goes all the way back into the cheek
      ln([[35, 13.4], [29, 16.6], [21, 14.4], [14, 8.6], [10, 5.4]], '#4a3444'); ln([[12.6, 3], [15, 6], [16, 9.6]], HIPPINK[2]); p(24.4, -3, 3.4, 2.2, '#3a2430'); p(24.4, -4, 3.4, 1, HIP[0]); p(31, -.6, 2.4, 2.2, '#3a2430'); p(31, -1.6, 2.4, 1, HIP[0]); for (const [a, b] of [[27, 6], [31, 5], [29, 10], [33, 8.6], [24, 9]]) p(a, b, 1, 1, '#4a3444');
      p(4.4, -12, 3, 2.8, OUT); p(6, -12, 1, 1, '#ffffff'); ln([[1.4, -11], [3.4, -13.4], [8, -13]], '#f0b4a0'); ln([[2.6, -8.4], [5.4, -7.6], [8.6, -9]], '#cc8880');
    } const E = [-9, -13]; sh([[E[0] - 1.8, E[1] - .6], [E[0], E[1] - 2], [E[0] + 1.8, E[1]], [E[0] + .8, E[1] + 2.4], [E[0] - 1, E[1] + 2]], '#7c4450');
  };
  return { P, paint };
}
// The same head with its mouth wide open: the top jaw swings up in one long curve, the roof of the mouth is an arch with soft ridges, and the bottom jaw is a broad scoop with curved tusks
const yawnPics = {}, hippoYawn = k => yawnPics[k] ||= (() => {
  const g = sheet(Math.ceil(68 * k), Math.ceil(62 * k)), at = L => L.map(([a, b]) => [a + 18, b + 38]), sh = (L, c) => shapeOn(g, k, at(L), c), ln = (L, c, w = 1) => strokeOn(g, k, at(L), c, w), p = (a, b, w, h, c) => box(g, Math.round((a + 18) * k), Math.round((b + 38) * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  const skin = (X, Y) => { const x = X - 18, y = Y - 38, n = haze(X * .13, Y * .13, 75), cheek = Math.hypot((x - 1) / 1.3, y - 8) / 11 + (haze(X * .5, Y * .3, 78) - .5) * .5; let q = 2 + (y + 14) * .055 + Math.max(0, x - 20) * .05 + (n > .66 ? .6 : n < .32 ? -.5 : 0); if (y < -18) q = .7 + (y + 32) * .16 + Math.max(0, x - 28) * .16 + (n > .66 ? .5 : 0); return cheek < .8 ? mix(tinge(HIP, q), tinge(HIPPINK, q), cheek < .5 ? .7 : .4) : tinge(HIP, q); };
  // the far side of the bottom lip, then the whole head in one curve from the neck, over the eye and up to the nose
  sh([[-13, 22], [-15, 6], [-12, -5], [-6, -12], [1, -14.6], [7, -18], [11, -25], [17, -31.4], [25, -34], [33, -33], [39.6, -28], [41.6, -21], [39.4, -15], [34, -12.6], [28.4, -13.4], [24, -9], [22.4, -2], [24, 5], [30, 8.6], [38, 7.6], [44, 5.6], [47.4, 8], [46.6, 13], [41, 17.6], [30, 21], [12, 24]], skin);
  // inside: pink cheeks stretched between the jaws, a darker throat, and the arch of the roof
  sh([[8.6, 7], [7.6, -2], [10.4, -12], [15.6, -21], [22.6, -26.6], [30.4, -27.6], [36.4, -24.4], [38, -19.6], [35.4, -15.6], [30, -15], [26, -14], [22.6, -8.6], [21, -1.6], [22.8, 6], [29.4, 9.8], [38, 8.8], [43.6, 7.4], [44, 10], [39, 13.4], [29, 15.6], [18, 15], [11.6, 12]], '#f0b0a4');
  sh([[10.6, 5], [9.8, -3], [12.6, -12], [18, -19.6], [23, -22.4], [25.4, -19.6], [22, -13.6], [19, -7], [18.4, 0], [20.4, 6.6], [17, 10], [13, 9]], '#d47c84'); sh([[12.4, 3.4], [12, -4], [14.6, -11.6], [18.4, -15], [19.6, -11.4], [17.4, -5], [17.2, 1.4], [18.4, 6], [15.4, 7]], '#a04858'); sh([[13.8, 2], [13.6, -4], [15.6, -9.4], [17.4, -9], [16.2, -3.4], [16.4, 2.6]], '#662438');
  for (const [a, b, c, d, e, f] of [[17, -20.6, 20.6, -18.6, 23, -14.6], [20.4, -23.4, 24.4, -21, 26.4, -16.4], [24.4, -25.4, 28.4, -22.6, 29.4, -17], [28.8, -26, 32, -22.8, 32.4, -17.4]]) ln([[a, b], [c, d], [e, f]], '#dc9490'); ln([[16.4, -21.4], [22.6, -26], [30.4, -27], [36, -24]], '#fcd4c8');
  // the tongue, lying in the scoop, and a pale gum along the front
  sh([[16, 11], [20.6, 8.4], [26.6, 9.6], [32, 11.4], [30, 14], [22, 14.4]], '#e08c90'); sh([[18, 10.8], [21.4, 9.2], [26.4, 10.2], [29, 11.4], [23, 11.8]], '#f8c0b8'); ln([[30, 14.6], [38, 12.6], [43, 9.4]], '#fcd8c8');
  // curved tusks below, short pegs above
  const tusk = (L, D) => { sh(L, '#fff4d4'); ln(D, '#d8a868'); }; tusk([[20.4, 11], [18, 6.4], [16.6, 1], [18.6, 1.4], [21.6, 5], [24, 10.6]], [[22.6, 10], [20.6, 5.4], [18.4, 2]]); tusk([[37, 10.4], [35.4, 4.4], [35.6, -2], [37.6, -5.4], [38.8, -1], [39.6, 4], [41, 9.6]], [[40, 9], [38.6, 3], [37.8, -3]]); for (const [a, b] of [[27.4, 9.4], [31.4, 9]]) { p(a, b, 2.2, 4, '#fff4d4'); p(a + 1.2, b + 1, 1, 3, '#d8a868'); } for (const [a, b, h] of [[27.6, -16.6, 3], [33, -18, 4.6]]) { p(a, b, 2.4, h, '#fff4d4'); p(a + 1.4, b + 1, 1, h - 1, '#d8a868'); }
  // nostrils on two soft bumps, bristles, and the eye
  sh([[19.4, -31.6], [22, -35], [25.6, -34.6], [26.4, -32]], HIP[1]); sh([[29, -32.6], [31.6, -35.4], [35, -34], [35.4, -31]], HIP[1]); p(21.6, -33.6, 3, 1.8, '#3a2430'); p(31.2, -33.8, 3, 1.8, '#3a2430'); for (const [a, b] of [[14, -25], [17.6, -28], [37.6, -25], [39.4, -21], [28, -30.6]]) p(a, b, 1, 1, '#3e2e3c');
  sh([[-5, -10], [-3.6, -14.6], [.6, -17], [4.6, -15], [5.6, -10.4], [1, -8.6]], HIPPINK[1]); sh([[-3.4, -10.4], [-2.4, -13.6], [.6, -14.8], [3.6, -13.2], [4, -10.4]], HIPPINK[2]); ln([[-3.4, -13], [.4, -15.2], [4, -13.6]], HIP[3]); p(-.8, -13.6, 3.6, 3.4, OUT); if (k > .8) p(1, -13.6, 1.2, 1.2, '#ffffff');
  sh([[-15, -5], [-17.4, -9], [-15.4, -13.6], [-11, -13], [-9, -8.6], [-11, -4.6]], HIPPINK[2]); sh([[-14, -6.4], [-15.4, -9], [-14, -11.6], [-11.8, -11], [-11, -8.4], [-12, -6.2]], '#7c4450'); return finish(g, .03, .1, .82);
})();
// Brown-grey on top and pink underneath, with the pink fading in. line is where it starts
const hippoSkin = (x, y, m, q, line) => { const n = haze(x * .12, y * .12, 75), v = haze(x * .5, y * .16, 78); if (m === 6 || m === 3) return tinge(HIPPINK, q + (m === 6 ? .4 : 1)); if (n > .68) q += .5; const pink = m === 2 ? 1 : m === 4 ? -.2 : Math.min((y - line) / 9, (line + 17 - y) / 9) + (v - .5) * 1.1;   // the feet are brown again
  return pink > .55 ? tinge(HIPPINK, q + .3) : pink > .2 ? mix(tinge(HIP, q), tinge(HIPPINK, q), .5) : tinge(HIP, q); };
// Most of a hippo stays under the water: you see its back, its ears, its eyes and the top of its nose. When it yawns it lifts its head out
function hippoArt(f = 0, yawn = 0, k = .8) {
  const line = 60, W = 132, { P: H, paint } = hippoHead(76, yawn ? 45 : 53, yawn), P = [[32, 64, 14, 50, 60, 17, 0, 1], [50, 60, 17, 70, 56, 13, 0, 1], ...H], c = clay(W, 82, P, (x, y, m, q) => hippoSkin(x, y, m, q, 58), { k, edge: .8 }), g = c.getContext('2d'); if (!yawn) strokeOn(g, k, [[63, 46], [65.6, 52], [65, 60]], HIP[4]); paint(g, k);
  // the water goes round it in a curve, not in a straight line. Below that curve a little of the hippo shines through, and fades
  const w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), D = d.data, mid = (yawn ? 68 : 66) * k, half = (yawn ? 56 : 51) * k, edge = x => { const u = (x - mid) / half; return line * k + (u * u < 1 ? Math.sqrt(1 - u * u) * 6.5 * k : 0) - 2 * k; };
  for (let x = 0; x < w; x++) { const e = Math.round(edge(x)); for (let y = e - 2; y < h; y++) { const i = (y * w + x) * 4; if (!D[i + 3]) continue; const t = y < e ? .45 : .78; D[i] += (30 - D[i]) * t; D[i + 1] += (96 - D[i + 1]) * t; D[i + 2] += (122 - D[i + 2]) * t; if (y >= e) D[i + 3] = Math.max(0, 170 - (y - e) * 22 / k); } } g.putImageData(d, 0, 0);
  // rings, one inside the other, that grow and fade. The back half of each goes behind the hippo
  const out = sheet(w, h), ring = (o, rx, ry, col, from, to, gap) => { const n = Math.ceil(rx * 5); let last = ''; for (let i = 0; i < n; i++) { const a = from + (to - from) * i / n; if (gap && Math.sin(a * gap + f * .8) > .72) continue; const x = Math.round(mid + Math.cos(a) * rx), y = Math.round((line - 1) * k + Math.sin(a) * ry), key = x + ',' + y; if (key !== last) box(o, x, y, 1, 1, col); last = key; } };
  const R = [[half + 1 + f * .8, 7.4 * k + f * .3, '#f4fcffd8', 0], [half + 5 + f * 1.4, 11 * k + f * .5, '#d4f0f6a8', 5], [half + 9 + f * 1.4, 15 * k + f * .5, '#c4e8f078', 4]].map(q => [Math.min(q[0], w / 2 - 1), ...q.slice(1)]); for (const [rx, ry, col, gap] of R) ring(out, rx, ry, col, Math.PI, 6.283, gap); out.drawImage(c, 0, 0); for (const [rx, ry, col, gap] of R) ring(out, rx, ry, col, 0, Math.PI, gap); return out.canvas;
}
// Flamingos: up looks around, down is feeding with its head upside down, and one leg is usually tucked away
function flamingoArt(down = 0, f = 0) {
  const g = sheet(30, 42), b = (x, y, w, h, c) => box(g, x, y, w, h, c), P = ['#ffe0e0', '#ffb8c0', '#f88a9c', '#d85a7c'], n = f & 1; oval(g, 13, 38, 7, 2, '#1c183c30'); b(12, 24, 1, 14, '#e0607c'); b(11, 30, 2, 2, '#e0607c'); b(12, 38, 3, 1, '#c84a6a'); if (down) { b(15, 24, 1, 14, '#c84a6a'); b(15, 38, 3, 1, '#a83a5a'); } else { b(15, 24, 1, 4, '#c84a6a'); b(12, 27, 3, 1, '#c84a6a'); }
  oval(g, 12, 20, 7, 4, P[2]); oval(g, 11, 19, 6, 3, P[1]); b(7, 18, 6, 1, P[0]); b(3, 20, 4, 3, P[3]); b(5, 22, 5, 1, P[3]);
  if (down) { for (const [x, y] of [[18, 18], [20, 18], [22, 19], [23, 21], [23, 24], [22, 27], [21, 30]]) b(x, y + n, 2, 3, P[1]); b(19, 32 + n, 4, 3, P[1]); b(17, 34 + n, 3, 2, '#fbe8dc'); b(16, 35 + n, 2, 2, OUT); b(21, 33 + n, 1, 1, OUT); }
  else { for (const [x, y] of [[17, 16], [19, 14], [20, 11], [19, 8], [18, 5]]) b(x, y, 2, 3, P[1]); b(18, 3 + n, 4, 4, P[1]); b(18, 3 + n, 3, 1, P[0]); b(22, 5 + n, 3, 2, '#fbe8dc'); b(24, 6 + n, 2, 3, OUT); b(20, 4 + n, 1, 1, OUT); }
  return finish(g, .02, .08, .7);
}
const PLUME = ['#fffdf4', '#f4ead8', '#d8c2b0', '#ac928c'], BLACK = ['#78789a', '#504c6c', '#383350', '#221b34'];
// One feather, from its root to its tip: it bends as it goes, is widest in the middle and ends in a point, or in a round tip if it is soft. tones runs from light to dark
function featherOn(g, k, x, y, turn, long, bend, wide, tones, soft = 0) {
  const n = Math.ceil(long * k * 1.6), step = long / n; for (let i = 0; i < n; i++) { const t = i / n, w = Math.max(1, wide * k * (soft ? t > .72 ? Math.sqrt(Math.max(0, 1 - ((t - .72) / .28) ** 2)) : .7 + t * .42 : Math.sin(Math.PI * Math.min(1, .22 + t * .78)) ** .8)), X = Math.round(x * k), Y = Math.round(y * k - w / 2), h = Math.round(w), up = Math.abs(Math.cos(turn)) > .5; for (let q = 0; q < h; q++) box(g, up ? X : Math.round(x * k - w / 2) + q, up ? Y + q : Math.round(y * k), 1, 1, tones[q === 0 && h > 1 ? 0 : q === h - 1 && h > 1 ? 2 : 1]); x += Math.cos(turn) * step; y += Math.sin(turn) * step; turn += bend / n; }
}
// Coral legs that bend backwards at the ankle, a coat of pointed black feathers, and long white plumes for a tail
function ostrichArt({ walk = null, down = 0, k = .92 } = {}) {
  const [a, b] = pace4(walk), P = [], bob = 4 + (walk === null ? 0 : walk & 1), nx = down ? 65 : 54, ny = down ? 68 : 5 + bob, foot = 88;
  const leg = (x, t, z, m, end) => { const go = t === null ? 0 : Math.sin(t) * 10, up = t === null ? 0 : Math.max(0, Math.cos(t)), K = [x - 4.4 + go * .4 - up * 3, 68 - up * 5], T = [x + 1.4 + go + up, end - 2 - up * 10]; P.push([x + 1, 50, 4.6, K[0] + 1.4, K[1] - 5, 2, z, m], [K[0] + 1.4, K[1] - 5, 2, K[0], K[1], 2.3, z, m], [K[0], K[1], 2, K[0] + (T[0] - K[0]) * .3, K[1] + (T[1] - K[1]) * .3, 1.25, z, m], [K[0], K[1], 1.25, T[0], T[1], 1.3, z, m]); return [T[0], T[1] + 2, up]; };
  const far = leg(39, b, -7, 3, foot - 2.4), near = leg(31.5, a, 6, 2, foot);
  P.push([24, 37.5 + bob, 8, 32, 36 + bob, 11.8, 0, 1], [32, 36 + bob, 11.8, 43, 36.5 + bob, 11.4, 0, 1], [44, 36 + bob, 10, 49, 32 + bob, 6.4, 0, 1]);
  const mid = down ? [60, 46] : [53.4, 18 + bob]; P.push([down ? 51 : 50, (down ? 32 : 31) + bob, 5, mid[0], mid[1], 2.6, 7, 7], [mid[0], mid[1], 2.6, nx - (down ? 1 : .4), ny + (down ? -2 : 2), 2.3, 7, 7], [nx, ny, 3.7, nx + 1.8, ny + .7, 3.3, 8, 7], [nx + 4, ny + 1.4, 2.1, nx + 9.4, ny + 3, 1.1, 9, 6]);
  const toes = (g, [x, y, up], C) => { const X = Math.round(x * k), Y = Math.round(y * k), n = Math.max(3, Math.round(6 * k)); box(g, X - 2, Y - 2, 4, 2, C[1]); if (up > .4) { box(g, X, Y - 1, 3, 2, C[1]); box(g, X + 2, Y + 1, 2, 2, C[1]); box(g, X + 3, Y + 3, 1, 1, '#3a2a3c'); return; } box(g, X + 1, Y - 2, n - 2, 2, C[1]); box(g, X + 1, Y - 2, n - 2, 1, C[0]); box(g, X + n - 1, Y - 1, 2, 1, '#3a2a3c'); box(g, X - 3, Y - 1, 2, 1, '#3a2a3c'); }, L = ['#ffb8a4', '#ee9080', '#d06a68', '#98485c'];
  const coat = g => {
    toes(g, far, ['#c06a68', '#a45460', '#7c4054']); toes(g, near, L);
    // the tail goes behind everything already drawn, so its front plumes come first
    g.globalCompositeOperation = 'destination-over'; for (const [x, y, t, long, bend, w] of [[20, 35, 3.5, 21, -1.9, 4], [19, 38, 3.2, 19, -1.6, 4], [21, 32, 3.8, 22, -2.2, 4], [20, 41, 2.9, 16, -1.2, 3.6], [23, 29.5, 4.05, 22, -2.5, 3.8], [22, 44, 2.65, 13, -.9, 3.4]]) featherOn(g, k, x, y + bob, t, long, bend, w, PLUME.slice(0, 3)); for (const [x, y, t, long, bend] of [[20, 37, 3.4, 20, -2.1], [20, 40, 3.05, 17, -1.7], [21, 34, 3.7, 21, -2.4], [22, 43, 2.8, 14, -1.3]]) featherOn(g, k, x, y + 1.6 + bob, t, long, bend, 3.6, PLUME.slice(1)); g.globalCompositeOperation = 'source-over';
    // the coat: rows of pointed feathers, each lying over the one behind it
    for (let i = 0; i < 8; i++) for (let j = 4; j >= 0; j--) { const x = 22 + i * 4.3 + (j & 1) * 2.1, arch = ((i + (j & 1) * .5 - 3.4) / 4) ** 2, y = 26.4 + j * 4.7 + arch * (j < 2 ? 5.4 : j < 3 ? 1.6 : -2.4), n = j < 1 ? 0 : j < 3 ? 1 : 2, C = BLACK.slice(n); if (x > 48 && j < 2) continue; featherOn(g, k, x, y + bob, 2.98 - j * .12, 10, -.5, 5, [C[0], C[1] || BLACK[3], BLACK[3]]); }
    // white wing plumes over the top of the leg
    for (const [x, y, t, long] of [[38, 43.4, 2.8, 14], [34, 42.4, 2.9, 13], [40, 46, 2.6, 14], [41, 48.4, 2.4, 11], [35, 46, 2.65, 12]]) featherOn(g, k, x, y + bob, t, long, -.5, 4, PLUME.slice(0, 3));
    // a ragged collar where the neck meets the coat, and a fuzzy head
    for (const [x, y, t] of down ? [[49, 29, 2.9], [49.4, 31.6, 2.7], [50.6, 34, 2.5], [52.6, 35.4, 2.2]] : [[47, 31.4, 2.3], [48.8, 33, 2], [51, 33.8, 1.7], [53, 32.8, 1.4]]) featherOn(g, k, x, y + bob, t, 5.4, 0, 2.6, ['#ffe8dc', '#f8ccb8', '#d89c90']); for (let i = 0; i < 5; i++) box(g, Math.round((nx - 3 + i * 1.5) * k), Math.round((ny - 4.6 - (i & 1)) * k), 1, 2, i & 1 ? '#a08484' : '#6a5866');
  };
  const g0 = clay(78, 94, P, (x, y, m, q) => m === 3 ? tinge(['#c87470', '#a45460', '#7c4054', '#5c3048'], q) : m === 2 ? tinge(L, q) : m === 7 ? tinge(['#ffe8dc', '#f8ccb8', '#dca494', '#a87078'], q) : m === 6 ? q > 3.4 ? '#c85c50' : '#f09078' : tinge(BLACK, q), { k, edge: .8, before: coat }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(nx + .8, ny - 1.8, 2.8, 2.8, OUT); p(nx + 1.6, ny - 1.8, 1, 1, '#ffffff'); p(nx + 8.6, ny + 2.2, 1.4, 1, '#5c3048'); return g0;
}
// A shaggy brown boar: big shoulders, a long nose, soft fur that lies flat, slim legs with hooves. Its tail hangs down when it stands and goes up when it walks or eats
function warthogArt({ walk = null, down = 0, k = .8 } = {}) {
  const [a, b, c, d] = pace4(walk), P = [], foot = 52, T = ['#c89468', '#a06c4c', '#7c503e', '#5c3a36', '#42292e'], bob = walk === null ? 0 : walk & 1, D = down * 9;
  const LG = [jointed(48.6, 34, foot - 1.6, [4.6, 2.1, 1.5], b, 6, -6, 3), jointed(28.6, 33, foot - 1.6, [6, 2.2, 1.5], d, 6, -6, 3, 1), jointed(43, 34, foot, [5.4, 2.4, 1.7], a, 6, 4, 8), jointed(21.4, 32, foot, [7.6, 2.5, 1.7], c, 6, 3, 8, 1)]; P.push(...LG[0].P, ...LG[1].P);
  if (walk !== null || down) P.push([13, 24 + bob, 1.6, 9, 18 + bob, 1.1, -1, 1], [9, 18 + bob, 1.1, 8, 11 + bob, 1, -1, 1], [8, 11 + bob, 1.2, 10, 7 + bob, 1.9, -1, 5]); else P.push([13, 24, 1.6, 9.6, 31, 1.1, -1, 1], [9.6, 31, 1.1, 9, 38, 1, -1, 1], [9, 38, 1.2, 8.4, 43, 2, -1, 5]);
  P.push([22, 26 + bob, 9.6, 33, 26.6 + bob, 10.4, 0, 1], [33, 26.6 + bob, 10.4, 46, 24.6 + bob, 12, 0, 1], [46, 25 + bob, 11.4, 54, 26 + bob + D * .5, 9, 1, 1]);
  const hx = 57, hy = 26 + bob + D; P.push([hx - 2, hy - D * .2, 8, hx + 5, hy + 4, 5.8, 3, 2], [hx + 5, hy + 4, 5.6, hx + 13.6, hy + 8, 3.9, 4, 2], [hx + 3, hy + 7.4, 4.4, hx + 11.6, hy + 11.4, 2.5, 3, 4], [hx + 2.6, hy - 6, 2.4, hx + 1.4, hy - 12.6, 1.2, -4, 9]); P.push(...LG[2].P, ...LG[3].P);
  const g0 = clay(80, 58, P, (x, y, m, q, t, n, rim) => {
    if (m === 5) return tinge(T, q + 2.6); if (m === 9) return '#5c3a36'; if (m === 3) q += 1.7; const legs = m === 3 || m === 8;
    if (legs && y > 42) q += 1.3; if (m === 4) q += 1; if (m === 2 && x > hx + 5) { const near = (x - hx - 5) / 9; if (y < hy + 7 && near < .75) q -= 1.8; else if (near > .62) return tinge(['#b09488', '#8c7068', '#685250', '#4a3a40'], q); }
    // fur: short strands combed back and down, lighter ones over darker ones
    if (!rim) { const v = haze((x + y * .7) * .16, (y - x * .35) * .85, 77); q += v > .62 ? 1 : v < .36 ? -.9 : 0; } if (m === 1) q += Math.max(0, 1.6 - Math.abs(y - (18 + bob)) * .5) * (x > 24 ? 1 : .3) + 1.2 * Math.max(0, 1 - (y - 14 - bob) / 6); return tinge(T, q);
  }, { k, edge: .82, before: g => {
    LG.forEach((l, i) => hoofOn(g, k, l.hoof, 4, i < 2 ? '#2a1c28' : '#46323a'));
    // a mane that lies flat along the back, and a big soft ear
    for (let i = 0; i < 11; i++) { const x = 52 - i * 2.9, y = 14.6 + bob + (i < 3 ? (2 - i) * 1.4 + D * .25 * (1 - i / 3) : i > 6 ? (i - 6) * .75 : 0); featherOn(g, k, x + 3, y + 1, 3.02, 9, -.3, 3, [['#7c503e', '#5c3a36', '#42292e'], ['#6a4438', '#4e3032', '#38222a']][i & 1]); }
    const ear = (L, c) => shapeOn(g, k, L.map(([x, y]) => [hx + x, hy + y]), c); ear([[-7, -1.6], [-11, -8], [-10.4, -15.4], [-5, -12.4], [-1, -7], [-1.6, -2]], '#42292e'); ear([[-6.6, -2.6], [-9.8, -8], [-9.4, -13.4], [-5.2, -11], [-2.2, -6.8], [-2.6, -3]], '#a06c4c'); ear([[-5.8, -3.6], [-8, -8], [-7.8, -11], [-5, -9], [-3.4, -6.4], [-3.6, -4]], '#6a4038');
    // the snout: a flat disc at the end of the nose, with a nostril in it and wrinkles behind it
    ear([[13.2, 4], [15.2, 3], [16.9, 5.8], [17.3, 9.4], [16.2, 12.6], [14.2, 12.7], [13.2, 8.4]], '#4e3a3c'); ear([[14.4, 4.6], [15.3, 3.9], [16.5, 6.2], [16.8, 9.3], [15.9, 11.8], [14.7, 11.8], [14.4, 8.3]], '#b8988a'); ear([[15, 7.4], [16.4, 7.2], [16.4, 9.4], [15.2, 9.6]], '#3e2830'); strokeOn(g, k, [[hx + 11.6, hy + 4.6], [hx + 12.2, hy + 8]], '#5c4444'); strokeOn(g, k, [[hx + 13, hy + 11.4], [hx + 8, hy + 10.4], [hx + 4.6, hy + 9]], '#33222c');
  } }), g = g0.getContext('2d'), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  p(hx + 3, hy - 1.4, 2.6, 2.6, OUT); p(hx + 4, hy - 1.4, 1, 1, '#ffffff'); p(hx + 2.4, hy - 2.8, 4, 1, '#42292e');
  // a short tusk that curls up out of the mouth
  for (const [x, y, h] of [[9.4, 8, 2.6], [8.4, 6.2, 2.4]]) p(hx + x, hy + y, 1.4, h, '#f8ecc8'); return g0;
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
  const g = sheet(138, 108), T = KHAKI, b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), roof = '#efe2c0', O = 16;
  // the spare wheel at the back, the seats, and the posts that hold the roof
  oval(g, 11, 64, 6, 12, '#1c1828'); oval(g, 10, 64, 5, 11, '#3a3444'); oval(g, 9, 64, 3, 7, '#a49a5e'); b(20, 50, 68, 24, '#3a3440'); for (const x of [26, 47, 68]) { b(x, 48, 13, 22, '#8a5a40'); b(x, 48, 13, 3, '#d8a47c'); b(x, 48, 2, 22, '#b07850'); } for (const x of [18, 41, 62, 88]) { b(x, 32, 3, 40, T[4]); b(x, 32, 1, 40, T[2]); }
  g.save(); g.translate(0, O); inside?.(g); g.restore();
  for (const x of [18, 88]) { b(x, 32, 3, 38, T[3]); b(x, 32, 1, 38, T[1]); }
  // the bonnet from above, long and flat, with a spare wheel lying on it
  pill(g, 90, 54, 39, 30, 5, T[2]); pill(g, 90, 52, 39, 20, 5, T[1]); pill(g, 92, 53, 34, 15, 4, mix(T[0], T[1], .45)); b(95, 53, 28, 1, '#fffbe0'); b(93, 69, 34, 1, T[3]); b(97, 57, 1, 9, T[2]); b(121, 57, 1, 9, T[2]); oval(g, 109, 61, 9, 6, '#2a2638'); oval(g, 109, 60, 8, 5, '#4a4458'); oval(g, 109, 60, 5, 3, '#b0a66c'); oval(g, 109, 60, 2, 1, T[4]);
  // windscreen, leaning back, so its glass shows
  for (let y = 0; y < 22; y++) { const x = 88 + y * .3; b(x, 33 + y, 3, 1, T[2]); b(x + 3, 33 + y, 4, 1, (y + 3) % 11 < 4 ? '#e8fbff' : '#a8dcec'); b(x + 7, 33 + y, 1, 1, T[4]); }
  // the canvas roof, seen from above: poles under the cloth, stitched edges, and a rack with everybody's bags
  pill(g, 10, 4, 89, 33, 6, '#a8946c'); pill(g, 10, 2, 89, 31, 6, '#dccba4'); pill(g, 12, 3, 85, 27, 5, roof); b(17, 3, 74, 2, '#fffaf0'); for (const x of [31, 53, 75]) { b(x, 4, 1, 26, '#cdb98e'); b(x + 1, 4, 1, 26, '#fff6dc'); } b(13, 30, 83, 1, '#c8b48c'); for (let x = 16; x < 94; x += 4) b(x, 32, 2, 1, '#8a7a5c');
  b(26, 7, 56, 1, '#7a5a44'); b(26, 25, 56, 2, '#6a4a3a'); for (const x of [26, 44, 62, 80]) { b(x, 7, 2, 20, '#8a684c'); b(x, 7, 1, 20, '#b88a64'); }
  const bag = (x, y, w, h, c) => { b(x, y + 2, w, h, dk(c, .36)); pill(g, x, y, w, h, 2, c); b(x + 1, y + 1, w - 2, 1, lt(c, .45)); for (const q of [x + 3, x + w - 4]) b(q, y, 1, h, dk(c, .3)); }; bag(29, 9, 15, 12, '#c8604a'); bag(46, 11, 13, 10, '#4a8a94'); bag(61, 9, 18, 7, '#6a9a5a'); bag(63, 17, 13, 6, '#e0a848');
  // the side, with its doors
  b(16, 68, 78, 18, T[2]); b(16, 68, 78, 2, T[0]); b(16, 70, 78, 3, T[1]); b(16, 82, 78, 4, T[3]); b(92, 73, 36, 10, T[2]); b(92, 72, 36, 1, T[1]); b(92, 80, 36, 4, T[3]); b(123, 71, 5, 11, T[1]); for (const y of [73, 76, 79]) b(124, y, 4, 1, T[5]); for (const x of [40, 63]) { b(x, 69, 1, 15, T[4]); b(x + 1, 69, 1, 15, T[1]); b(x + 5, 74, 5, 2, T[4]); }
  // zebra stripes on the doors, so everybody knows where this one is going
  for (const [x, n] of [[21, 5], [44, 5], [68, 6]]) for (let i = 0; i < n; i++) for (let y = 0; y < 10; y++) b(x + i * 4 + Math.sin(y * .5 + i) * 1.3, 73 + y, 2 - (y > 7 ? 1 : 0), 1, y > 8 ? T[3] : '#3c3450');
  b(12, 84, 116, 3, T[4]); b(127, 76, 5, 9, '#4a4654'); b(127, 76, 5, 2, '#8a8494'); b(130, 62, 2, 16, '#4a4654'); b(125, 61, 7, 2, '#8a8494'); oval(g, 126, 70, 2, 3, lights ? '#fffbd0' : '#fff6dc'); b(94, 50, 5, 3, '#8a8494'); b(14, 74, 3, 4, '#d8433f');
  for (const x of [35, 106]) oval(g, x, 87, 15, 13, '#2c2838'); g.clearRect(12, 88, 118, 20); b(16, 86, 74, 3, '#383a34'); for (const x of [35, 106]) jeepWheel(g, x, 90, 12, turn);
  return finish(g, .03, .1);
}
// The matatu, a minibus painted by somebody with a lot of ideas. This one goes to the airport
function matatuArt() {
  const g = sheet(136, 106), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), P = ['#7a3a9c', '#9c5ac0', '#c890e0', '#5a2a78'], O = 18;
  // the roof from above, with ribs, a hatch, and a rack full of other people's luggage
  pill(g, 6, 5, 118, 40, 7, P[3]); pill(g, 6, 3, 118, 36, 7, P[1]); pill(g, 9, 4, 112, 29, 6, mix(P[1], P[2], .5)); b(16, 4, 98, 2, '#f0d8ff'); for (let x = 20; x < 116; x += 12) { b(x, 7, 1, 25, P[1]); b(x + 1, 7, 1, 25, P[2]); } b(9, 34, 112, 1, P[0]); b(9, 36, 112, 1, P[2]);
  pill(g, 103, 11, 14, 14, 3, P[0]); pill(g, 104, 11, 12, 12, 3, P[2]); b(106, 12, 8, 1, '#f0d8ff');
  b(16, 8, 80, 1, '#e4e8f0'); b(16, 29, 80, 2, '#6a7488'); for (const x of [16, 35, 55, 75, 94]) { b(x, 8, 2, 23, '#8a93a0'); b(x, 8, 1, 23, '#e4e8f0'); }
  const bag = (x, y, w, h, c) => { b(x, y + 3, w, h, dk(c, .36)); pill(g, x, y, w, h, 2, c); b(x + 1, y + 1, w - 2, 1, lt(c, .45)); for (const q of [x + 3, x + w - 4]) b(q, y, 1, h, dk(c, .3)); }; bag(19, 11, 15, 13, '#d8604a'); bag(37, 10, 17, 8, '#4a8a94'); bag(38, 20, 15, 6, '#e8d8a8'); bag(57, 11, 16, 13, '#e8b84a'); bag(77, 10, 16, 9, '#6a9a5a'); oval(g, 85, 25, 6, 3, '#a86a44'); oval(g, 85, 24, 6, 3, '#d89868'); oval(g, 85, 24, 3, 1, '#7a4a34');
  // the side and the nose
  b(7, 39, 116, 49, P[0]); b(7, 39, 116, 1, P[2]); pill(g, 118, 50, 12, 38, 3, P[0]); pill(g, 117, 49, 13, 10, 3, P[1]); b(119, 49, 9, 1, P[2]); for (let y = 0; y < 14; y++) b(118 + y * .4, 37 + y, 4, 1, y < 5 ? '#d8f4fc' : '#7ac4dc');
  for (const x of [13, 35, 57, 79]) { b(x, 41, 19, 15, '#1c1828'); b(x + 1, 42, 17, 13, '#7ac4dc'); for (let i = 0; i < 8; i++) b(x + 3 + i, 53 - i, 3, 1, '#d8f4fc'); } b(101, 41, 17, 16, '#1c1828'); for (let y = 0; y < 14; y++) b(102, 42 + y, 14, 1, y < 5 ? '#d8f4fc' : '#7ac4dc');
  // a wave of sunset colours, a big sun, and an acacia tree, all along the side
  g.save(); g.translate(0, O); for (let x = 7; x < 129; x++) { const y = 46 + Math.sin(x * .07) * 4; b(x, y, 1, 4, '#ffd64a'); b(x, y + 4, 1, 4, '#ff8a3a'); b(x, y + 8, 1, 5, '#e84a6a'); b(x, y + 13, 1, 70 - y - 13, P[3]); } oval(g, 30, 52, 9, 9, '#fff0a0'); oval(g, 30, 52, 7, 7, '#ffd64a'); b(57, 55, 2, 12, '#2c1838'); b(49, 53, 18, 3, '#2c1838'); b(52, 51, 12, 2, '#2c1838'); for (const [x, y] of [[74, 59], [84, 59]]) { b(x, y, 5, 2, '#2c1838'); b(x + 4, y - 4, 1, 4, '#2c1838'); b(x + 4, y - 5, 2, 1, '#2c1838'); b(x, y + 2, 1, 3, '#2c1838'); b(x + 4, y + 2, 1, 3, '#2c1838'); }
  b(38, 39, 60, 9, '#2c1838'); sign(g, 'AIRPORT', 68, 41, '#ffe45a'); b(100, 41, 1, 27, P[3]); b(101, 41, 1, 27, P[2]); b(104, 50, 5, 2, '#f0d8ff'); oval(g, 126, 58, 3, 3, '#fff6dc'); b(124, 66, 8, 4, '#c4ccd4'); b(4, 66, 6, 4, '#c4ccd4'); b(7, 52, 3, 6, '#ff4a4a'); for (const x of [30, 103]) { oval(g, x, 70, 13, 11, '#1c1428'); jeepWheel(g, x, 73, 10, .4); } g.restore();
  const c = finish(g, .02, .1); c.glow = [[38, 57, 60, 9], [13, 41, 85, 15], [122, 72, 8, 8]]; c.halo = [[68, 62], [126, 76]]; return c;
}

/* ---------- Nairobi ---------- */

// Tall buildings, seen a little from above, so every one shows its flat roof. Each kind stands on y = 160
const NAIROBI = {
  // Bunge Towers: a wide slab of bronze glass that swells a little in the middle, copper ribs, two rows of openings, a copper side and a lattice mast. A low white block stands at its foot
  gold(b, g) {
    const half = y => 28.5 + Math.sin((y - 44) / 112 * Math.PI) * 2.6;
    for (let y = 46; y < 156; y++) { const h = half(y), l = Math.round(46 - h), r = Math.round(46 + h); for (let x = l; x < r; x++) {
      const u = (x - l) / (r - l), rib = Math.floor(u * 15), edge = Math.floor((x + 1 - l) / (r - l) * 15) !== rib, core = u > .8 && u < .94; let c;
      if (core) c = edge ? '#a4644a' : (y - 46) % 8 < 2 && rib === 12 ? '#4a343c' : u < .87 ? '#e0a07c' : '#c4805e';
      else { const shine = .74 - (y - 46) * .0052 + (haze(rib * .9 + 3, y * .05, 131) - .5) * .5 + (Math.abs((x + y * .55) % 62 - 20) < 6 ? .16 : 0); c = shine > .78 ? '#d8c4ac' : shine > .62 ? '#b4947c' : shine > .44 ? '#8c6a58' : shine > .28 ? '#6a4c42' : '#523a38'; if ((y - 46) % 5 === 0) c = dk(c, .2); if (edge) c = rib % 3 === 2 ? '#e8a87c' : '#b87854'; if (u > .94) c = dk(c, .3); }
      b(x, y, 1, 1, c); } }
    for (const x of [26, 47]) for (const y of [66, 90, 114]) { b(x, y, 5, 8, '#241c28'); b(x, y + 4, 5, 1, '#d08c62'); b(x, y + 7, 5, 1, '#d08c62'); }
    // the roof you look down on, with a raised box in the middle for the mast
    b(18, 28, 56, 18, '#e4aa84'); b(18, 28, 56, 1, '#ffe4c8'); b(20, 30, 52, 12, '#8e7a78'); b(20, 30, 52, 2, '#6a5a60'); b(18, 43, 56, 3, '#c4805e'); b(18, 43, 56, 1, '#f0c09c'); roofKit(b, 21, 32, 14, 5); roofKit(b, 58, 32, 12, 2); b(38, 24, 19, 14, '#c88862'); b(38, 24, 19, 6, '#eab690'); b(40, 25, 15, 3, '#9a8078'); b(38, 30, 19, 1, '#a4644a');
    for (let y = 0; y < 26; y++) { const w = y < 10 ? 1.4 : y < 18 ? 2.6 : 4; b(47 - w, y, 1, 1, '#f4f4f8'); b(46 + w, y, 1, 1, '#a8a4b4'); if (y % 4 === 0) b(47 - w, y, w * 2, 1, '#d4d0dc'); else b(47 - w + (y % 4) * w * .5, y, 1, 1, '#c0bccc'); } b(46, -7, 1, 8, '#8a8498'); b(46, -8, 1, 2, '#e8504a'); b(41, 22, 12, 2, '#544c60'); for (const x of [25, 66]) { b(x, 24, 1, 6, '#6a6478'); b(x - 2, 24, 5, 1, '#6a6478'); }
    // the white block in front
    b(6, 128, 56, 9, '#f8f0e4'); b(6, 128, 56, 1, '#ffffff'); b(8, 130, 52, 5, '#b8b0ac'); b(8, 130, 52, 1, '#948c90'); b(26, 126, 12, 7, '#d8d0c8'); b(26, 126, 12, 2, '#fffaf0'); b(6, 137, 56, 23, '#ece0cc'); b(58, 137, 4, 23, '#c8baa8'); for (let y = 140; y < 158; y += 5) for (let x = 8; x < 57; x += 5) { b(x, y, 4, 3, '#4c4658'); b(x, y, 4, 1, '#8088a0'); }
  },
  // a round tower of dark red rings, with a wide saucer on top and a pointed hall at its foot
  round(b, g) { for (let y = 22; y < 160; y++) for (let x = -14; x < 14; x++) { const u = x / 14, dip = Math.round(Math.sqrt(1 - u * u) * 4), q = (y - dip) % 5, c = q < 2 ? q ? '#54404c' : '#3c2a34' : u < -.5 ? '#c4685a' : u < .3 ? '#a04c44' : '#74363a'; if (y - dip > 21) b(30 + x, y, 1, 1, c); } for (let k = 0; k < 10; k++) { const w = 13 + (9 - k) * .9; b(30 - w, 14 + k, w * 2, 1, k > 6 ? '#54303a' : k < 1 ? '#d88474' : '#8a4442'); } oval(g, 30, 10, 21, 7, '#e0a08c'); oval(g, 30, 9, 19, 6, '#6c5458'); oval(g, 30, 10, 18, 5, '#a08488'); oval(g, 30, 9, 8, 3, '#74464a'); oval(g, 30, 8, 7, 2, '#c88474'); b(29, -4, 2, 12, '#5a5468'); b(29, -6, 1, 3, '#e8504a'); b(15, 8, 5, 3, '#d8d0d4'); b(15, 11, 5, 1, '#6a5a64'); b(40, 9, 5, 3, '#d8d0d4'); b(40, 12, 5, 1, '#6a5a64'); for (let y = 0; y < 34; y++) for (let x = -1; x <= y * .86; x++) for (const s of [-1, 1]) b(62 + x * s, 122 + y, 1, 1, s < 0 ? (y + x) % 7 === 0 ? '#c09058' : '#e8c088' : (y + x) % 7 === 0 ? '#8a6040' : '#b8885a'); b(33, 154, 58, 6, '#a07850'); },
  // pale stone with dark stripes, stepping in at the top, with a terrace on every step
  crown(b) { towerBlock(b, 6, 40, 42, 160, '#ead8b4', 4, 9, 0); for (let i = 5; i < 38; i += 6) { b(6 + i, 50, 3, 106, '#4a4a60'); b(6 + i, 50, 1, 106, '#7a7a94'); } for (const [x, w, y, f] of [[10, 32, 26, 40], [15, 22, 13, 24], [20, 12, 2, 11]]) { towerBlock(b, x, w, y, f, '#f2e4c4', 3, 5, 0); for (let i = 4; i < w - 4; i += 5) b(x + i, y + 6, 2, f - y - 8, '#6a6478'); } b(25, -14, 2, 13, '#8a8498'); },
  bands(b) { towerBlock(b, 4, 44, 66, 160, '#f0ece4', 5, 13, 3); for (let y = 76; y < 156; y += 7) { b(5, y, 42, 3, '#5a6a8c'); b(5, y, 42, 1, '#8aa4c8'); for (let x = 12; x < 46; x += 8) b(x, y, 1, 3, '#f0ece4'); } },
  glass(b) { for (const [x, w, t, k] of [[4, 20, 54, 1], [26, 22, 70, 4]]) { towerBlock(b, x, w, t, 160, '#8cb0d0', 4, 11, k); for (let y = t + 8; y < 158; y += 4) for (let i = 2; i < w - 2; i += 4) { const d = (x + i + y) % 34; b(x + i, y, 3, 3, d < 7 ? '#d4ecf8' : hash(i, y) > .3 ? '#6c94bc' : '#54789c'); } } },
  flat(b, g, n) { const c = ['#e8c8a0', '#d8b8a8', '#c8d0c0', '#e4d4b8'][n & 3], t = 84 + (n * 13) % 34; towerBlock(b, 4, 42, t, 160, c, 6, 11, n + 1); for (let y = t + 12; y < 154; y += 8) for (let x = 8; x < 40; x += 7) { b(x, y, 4, 4, '#4a5474'); b(x, y, 4, 1, '#9ab4d0'); b(x, y + 4, 5, 1, dk(c, .3)); } },
  // flats with a balcony on every floor, washing and pot plants included, and a garden on the roof
  homes(b, g, n) { const c = n ? '#d89878' : '#e8c094', t = n ? 82 : 70; towerBlock(b, 6, 38, t, 160, c, 5, 12, 6); for (let y = t + 11, k = 0; y < 154; y += 10, k++) for (const x of [9, 26]) { b(x, y, 13, 5, '#54506c'); b(x, y, 13, 1, '#8a90ac'); b(x - 1, y + 4, 15, 3, '#fbf0dc'); b(x - 1, y + 6, 15, 1, dk(c, .35)); const h = hash(x + n, k); if (h > .7) { b(x + 2, y + 2, 3, 3, '#e8604a'); b(x + 7, y + 2, 3, 3, '#6ab0c8'); } else if (h > .4) b(x + 9, y + 2, 3, 2, '#5f9a4a'); } },
  // green glass with a slanted roof, tiled with solar panels
  slant(b) { for (let x = 0; x < 34; x++) { const t = 46 + Math.round(x * .52); b(6 + x, t - 12, 1, 12, x < 2 || x > 31 ? '#e4f8f0' : x % 8 === 1 ? '#c8dce0' : '#4a6494'); b(6 + x, t - 12, 1, 1, '#ffffff'); if (x > 1 && x < 32) { b(6 + x, t - 7, 1, 1, '#8aa8d0'); b(6 + x, t - 3, 1, 1, '#c8dce0'); } b(6 + x, t, 1, 160 - t, x > 28 ? '#3f7a80' : '#5a9a9a'); b(6 + x, t, 1, 2, '#e4f8f0'); b(6 + x, t + 2, 1, 3, '#8cc8c0'); } for (let y = 72; y < 158; y += 5) for (let x = 8; x < 38; x += 5) b(x, y, 4, 3, (x + y) % 40 < 9 ? '#c8f0e8' : hash(y, x) > .4 ? '#7ab8b4' : '#48888c'); b(6, 70, 34, 1, '#3f7a80'); b(6, 52, 2, 108, '#a8dcd4'); },
  // an old stone hall with columns and a round green roof
  dome(b, g) { b(4, 110, 62, 18, '#f4e6c8'); b(4, 110, 62, 1, '#fffaf0'); b(6, 112, 58, 12, '#b8a494'); b(6, 112, 58, 2, '#8c7c78'); b(4, 125, 62, 4, '#d8bc90'); b(4, 125, 62, 1, '#fff6dc'); b(4, 129, 62, 31, '#ecdcb8'); for (let x = 9; x < 62; x += 8) { b(x, 134, 5, 22, '#6a5a70'); b(x, 134, 5, 1, '#4a3c50'); b(x + 5, 132, 2, 26, '#fffaf0'); } b(21, 105, 28, 14, '#f4e6c8'); b(21, 105, 28, 1, '#fffaf0'); b(21, 118, 28, 1, '#a08c80'); for (let x = 24; x < 48; x += 6) b(x, 108, 3, 7, '#6a5a70'); for (let y = 0; y < 16; y++) { const w = Math.round(Math.sqrt(1 - ((16 - y) / 16) ** 2) * 14); b(35 - w, 89 + y, w * 2, 1, '#6ca890'); b(35 - w, 89 + y, Math.max(1, w * .7), 1, '#94ccb0'); b(35 + w * .5, 89 + y, Math.max(1, w * .5), 1, '#4c8474'); } for (const x of [28, 35, 42]) b(x, 93 + Math.abs(x - 35) * .6, 1, 11, '#5a9480'); b(34, 80, 2, 9, '#c8a04a'); roofKit(b, 8, 114, 11, 1); roofKit(b, 52, 114, 10, 2); },
  // the clock tower of the parliament: tan panels between cream corners, a big clock in a golden frame, an open gallery under a flat roof, and a small lattice tower on top. Long low halls stand on both sides
  clock(b, g) {
    b(1, 112, 88, 18, '#f0d8ac'); b(1, 112, 88, 1, '#fff6dc'); b(3, 114, 84, 12, '#a89c9c'); b(3, 114, 84, 2, '#7c7078'); b(1, 127, 88, 3, '#d8b080'); b(1, 127, 88, 1, '#fff0cc'); roofKit(b, 6, 116, 14, 3); roofKit(b, 66, 116, 16, 5); b(1, 130, 88, 30, '#e0c090'); for (const y of [133, 146]) for (let x = 4; x < 88; x += 6) { b(x, y, 4, 8, '#5c5468'); b(x, y, 4, 1, '#3a3044'); b(x, y + 4, 4, 1, '#b89c78'); b(x + 4, y - 1, 1, 10, '#fff0cc'); } b(1, 143, 88, 1, '#b48c60');
    // the shaft
    b(33, 62, 24, 98, '#d89c68'); b(33, 62, 3, 98, '#f8e4b8'); b(54, 62, 3, 98, '#c89c70'); b(50, 88, 4, 72, '#b87c50'); b(41, 88, 1, 72, '#f0cc98'); b(48, 88, 1, 72, '#f0cc98'); for (let y = 90; y < 150; y += 8) { b(42, y, 6, 4, '#403848'); b(42, y, 6, 1, '#8088a0'); b(42, y + 4, 6, 1, '#fff0cc'); } for (let y = 92; y < 158; y += 6) { b(38, y, 1, 1, '#b07848'); b(51, y + 3, 1, 1, '#9c6440'); } b(41, 150, 8, 10, '#4a3c48'); b(41, 150, 8, 1, '#fff0cc'); b(44, 151, 1, 9, '#a08468');
    // the clock
    b(36, 63, 18, 23, '#c89434'); for (let y = 64; y < 86; y += 3) for (let x = 36; x < 54; x += 3) { b(x, y, 2, 2, '#f0c860'); b(x + 1, y + 1, 1, 1, '#a87428'); } b(33, 86, 24, 2, '#f8e4b8'); oval(g, 45, 75, 9, 9, '#7a5430'); oval(g, 45, 75, 8, 8, '#fffaf0'); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b(45 + Math.sin(a) * 6.4 - .3, 75 - Math.cos(a) * 6.4 - .3, 1, 1, k % 3 ? '#b0a090' : '#7a3c34'); } for (let k = 0; k < 6; k++) b(45, 75 - k, 1, 1, '#a03c34'); for (let k = 0; k < 4; k++) b(45 + k, 75 + (k >> 1), 1, 1, '#a03c34');
    // the gallery, its roof from above with a rail, and the lattice
    b(33, 53, 24, 9, '#3c3040'); for (const x of [33, 39, 45, 50, 55]) b(x, 53, 2, 9, '#e8cc98'); b(33, 60, 24, 2, '#f8e4b8'); b(30, 41, 30, 12, '#f4dcb0'); b(30, 41, 30, 1, '#fffaf0'); b(32, 43, 26, 7, '#a49494'); b(32, 43, 26, 1, '#7c7078'); b(30, 50, 30, 3, '#c89c70'); b(30, 50, 30, 1, '#fff0cc');
    b(39, 18, 12, 29, '#5a4a54'); for (let y = 18; y < 47; y += 7) { b(39, y, 12, 1, '#f8e4b8'); for (let k = 0; k < 6; k++) { b(40 + k, y + 1 + k, 1, 1, '#e0bc88'); b(50 - k, y + 1 + k, 1, 1, '#c89c70'); } } for (const [x, c] of [[38, '#f8e4b8'], [44, '#e8cc98'], [50, '#c89c70']]) b(x, 16, 2, 31, c); b(37, 13, 16, 4, '#f4dcb0'); b(37, 13, 16, 1, '#fffaf0'); b(39, 14, 12, 1, '#a49494'); b(45, 1, 1, 12, '#8a8498');
  },
};
// The things that live on a flat roof: air conditioners, a stair house, pipes, a water tank or a little garden
function roofKit(b, x, y, w, k) {
  const ac = (X, Y) => { b(X, Y, 5, 4, '#e4e0e4'); b(X, Y + 3, 5, 1, '#8a8494'); b(X + 1, Y + 1, 2, 1, '#6a6478'); }, hut = (X, Y) => { b(X, Y - 3, 7, 7, '#c8bcb4'); b(X, Y - 3, 7, 2, '#f0e8e0'); b(X + 2, Y, 2, 4, '#5a5064'); }, tank = (X, Y) => { b(X, Y - 2, 5, 6, '#5a88b0'); b(X, Y - 2, 5, 2, '#a4cce4'); b(X + 4, Y, 1, 4, '#42648c'); }, bush2 = (X, Y) => { b(X, Y, 5, 3, '#4f8a4a'); b(X + 1, Y - 1, 3, 2, '#8cc46a'); };
  if (k === 6) { for (let i = 0; i < w - 5; i += 7) bush2(x + i, y + (i % 2 ? 3 : 0)); b(x + w - 9, y + 3, 8, 3, '#d8604a'); b(x + w - 9, y + 3, 8, 1, '#ffb09c'); return; }
  if (k & 1) { ac(x, y + 1); if (w > 11) ac(x + 7, y + 1); if (w > 24) { hut(x + w - 8, y + 2); b(x + 13, y + 3, w - 22, 1, '#d8d0d8'); } } else { tank(x + 1, y + 2); if (w > 11) ac(x + 7, y + 2); if (w > 24) { hut(x + 15, y + 2); b(x + w - 6, y - 5, 1, 9, '#6a6478'); b(x + w - 8, y - 3, 5, 1, '#6a6478'); } }
}
// A plain tower. You look down on it, so its flat roof shows: a low wall all round, and whatever is kept up there
function towerBlock(b, x, w, top, foot, c, deep, up = 10, kit = 0) {
  const y = top - up, h = up + deep; b(x, y, w, h, lt(c, .3)); b(x, y, w, 1, '#fffaf0'); if (h > 6) { b(x + 2, y + 2, w - 4, h - 5, mix(c, '#7c7488', .62)); b(x + 2, y + 2, w - 4, 1, mix(c, '#4c4458', .7)); b(x + 2, y + 2, 1, h - 5, mix(c, '#4c4458', .6)); } if (kit) roofKit(b, x + 4, y + 4 + (up > 11 ? 1 : 0), w - 8, kit);
  b(x, top + deep, w, foot - top - deep, c); b(x, top + deep, 2, foot - top - deep, lt(c, .4)); b(x + w - 5, top + deep, 5, foot - top - deep, dk(c, .22)); b(x, top + deep, w, 1, dk(c, .3));
}
const nairobiPics = {};
const nairobiArt = (kind, n = 0) => nairobiPics[kind + n] ||= (() => { const g = sheet(94, 180); g.translate(0, 18); NAIROBI[kind]((x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c), g, n); g.setTransform(1, 0, 0, 1, 0, 0); const c = finish(g, .01, .06, .5), lit = []; for (let y = kind === 'clock' ? 132 : 60; y < 150; y += 7) for (let x = 6; x < 84; x += 6) if (hash(x + n * 7, y + kind.length) > .8) lit.push([x, y + 18, 3, 3]); if (kind === 'clock') lit.push([37, 85, 17, 17]); c.glow = lit; return c; })();

/* ---------- Things that stand around ---------- */

// A baobab, which looks as if somebody planted it upside down
function baobabArt() {
  const W = 156, H = 176, foot = 170, P = [], limb = (z, ...L) => { for (let i = 1; i < L.length; i++) P.push([...L[i - 1], ...L[i], z, 1]); };
  // a smooth, thick trunk, a little swollen at the top, with toes at the bottom
  limb(0, [78, 154, 18.4], [78, 142, 17.4], [77, 112, 16.4], [77, 88, 17.4]); limb(3, [60, 165, 5], [66, 148, 5]); limb(3, [96, 165, 5], [91, 148, 5]); limb(4, [72, 167, 5], [73, 152, 5]); limb(4, [85, 167, 5], [84, 152, 5]); limb(2, [67, 84, 9.6], [72, 90, 9]); limb(2, [87, 83, 10], [83, 90, 9]);
  // a few heavy branches that go out sideways, bend like elbows, and only then turn up
  limb(5, [67, 84, 9], [53, 76, 7.6], [41, 78, 6.2], [30, 70, 4.8], [21, 59, 2.8]); limb(4, [70, 78, 8], [62, 66, 6], [50, 60, 4.6], [43, 48, 2.6]); limb(3, [78, 78, 8.4], [81, 62, 6.4], [76, 50, 4.6], [77, 36, 2.8]); limb(2, [81, 60, 4.8], [92, 52, 3.8], [97, 40, 2.4]);
  limb(5, [88, 82, 9.4], [104, 73, 7.6], [114, 76, 6.4], [124, 69, 5], [135, 55, 2.8]); limb(4, [86, 78, 7], [98, 67, 5], [108, 60, 4], [113, 44, 2.4]); limb(6, [112, 76, 4], [118, 84, 2.6], [125, 86, 1.4]); limb(3, [47, 77, 4], [40, 87, 2.2], [34, 88, 1.2]);
  // little forks that hold the leaves up
  for (const [x, y] of [[21, 59], [43, 48], [77, 36], [97, 40], [113, 44], [135, 55]]) for (const [dx, dy] of [[-9, -6], [-2, -9], [8, -7]]) limb(1, [x, y + 2, 2.2], [x + dx * .5, y + dy * .4, 1.7], [x + dx, y + dy, 1]);
  const wood = clay(W, H, P, (x, y, m, q, t, n, rim) => {
    // rings round the bark, never quite level, and a few knots
    const w = Math.sin(y * .95 + haze(x * .05, y * .04, 78) * 7 + ((x - 78) / 18) ** 2 * 1.4); if (!rim && y > 92 && w > .8 && hash(x >> 2, y >> 1) > .2) q += 1; else if (y > 92 && w < -.9) q -= .5; if (y <= 92 && Math.sin((x + y * .4) * 1.1) > .86) q += .6; q += haze(x * .1, y * .02, 79) > .66 ? .5 : 0;
    return tinge(['#fbdcb8', '#e8b28a', '#c98c6a', '#a06a54', '#754c48', '#50363e'], q);
  }, { edge: .78, before: g => { for (const [x, y] of [[84, 122], [71, 141], [82, 104]]) { oval(g, x, y, 2, 2, '#754c48'); box(g, x - 1, y, 2, 1, '#3e2a34'); } } });
  // the crown: flat pads of small leaves at different heights, with sky between them, and the dark ones behind the branches
  const T = ['#d8dc88', '#aabc5c', '#7c984a', '#527644', '#345640'], pads = (L, dark) => { const g = sheet(W, H); L.forEach(([cx, cy, rx, ry], n) => { for (let y = -ry - 1; y <= ry + 3; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, lump = Math.sin(x * .34 + n * 2) * 1.2 + Math.sin(x * .16 + n) * 1.4, e = u * u + ((y + (y < 0 ? lump : 0)) / ry) ** 2, r = hash(Math.floor((x + (y >> 1)) / 3) + n * 37, (y >> 1) + n * 11); if (e > .66 + r * .5) continue; const v = y / ry * .75 + u * .28 + (r - .5) * .7 + dark; box(g, cx + x, cy + y, 1, 1, T[v < -.6 ? 0 : v < -.12 ? 1 : v < .32 ? 2 : v < .68 ? 3 : 4]); } }); return finish(g, .02, .06, .62); };
  const out = sheet(W, H); oval(out, 80, foot - 1, 32, 5, '#8a6a3c44'); out.drawImage(pads([[62, 40, 22, 6], [94, 34, 24, 6], [120, 47, 17, 5]], .9), 0, 0); out.drawImage(wood, 0, 0); out.drawImage(pads([[23, 51, 19, 7], [44, 38, 21, 7], [74, 26, 26, 8], [106, 31, 23, 7], [134, 46, 18, 7], [90, 42, 12, 4], [57, 53, 9, 3]], 0), 0, 0); return out.canvas;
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
function safariTentArt(k = 0) {
  const g = sheet(128, 104), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), F = k ? ['#f4c078', '#dc9c54', '#b87c44', '#8c5c3c'] : ['#efe4c0', '#d4c496', '#b0a074', '#7c7058'], T = ['#f2e2c0', '#d8c49c', '#b8a07c', '#8c7660'], cx = 64, poly = (L, c) => shapeOn(g, 1, L, c, 0), line = (L, c, w) => strokeOn(g, 1, L, c, w);
  // a stone floor with a low wall of flat stones, and three steps
  b(12, 78, 104, 9, '#e0b890'); b(12, 78, 104, 1, '#fbe0bc'); for (let i = 0; i < 26; i++) { const x = 14 + hash(i, 141) * 96, y = 79 + hash(i, 142) * 7; b(x, y, 5 + hash(i, 143) * 5, 1, i % 3 ? '#c89870' : '#f4d0a4'); } b(12, 87, 104, 9, '#8c6c5c'); for (let y = 0; y < 2; y++) for (let x = 12 - y * 4; x < 116; x += 9) { const X = Math.max(13, x), w = Math.min(115, x + 8) - X; if (w > 1) { const c = ['#c87c50', '#d89868', '#b0887c', '#a86c4c'][hash(x, y) * 4 | 0]; b(X, 88 + y * 4, w, 3, c); b(X, 88 + y * 4, w, 1, lt(c, .3)); } }
  // the tent inside: walls, a dark doorway with a bed in it, and curtains tied back
  poly([[cx, 32], [102, 50], [100, 79], [28, 79], [26, 50]], T[1]); poly([[cx, 32], [44, 41], [40, 79], [28, 79], [26, 50]], T[0]); poly([[88, 43], [102, 50], [100, 79], [88, 79]], T[2]); poly([[cx, 37], [74, 43], [54, 43]], '#94866c');
  b(47, 48, 34, 31, '#4a3a44'); b(49, 51, 30, 28, '#ffdf9a'); b(49, 51, 30, 6, '#d8a86c'); b(54, 62, 20, 15, '#fffaf0'); b(54, 62, 20, 2, '#e4d4dc'); b(57, 64, 6, 4, '#ffffff'); b(65, 64, 6, 4, '#ffffff'); b(57, 67, 14, 1, '#d8c8d0'); b(54, 69, 20, 6, k ? '#3f8a94' : '#d8604a'); b(54, 69, 20, 1, k ? '#8cccc8' : '#ff9c80'); b(54, 72, 20, 1, '#ffe45a'); for (const x of [53, 74]) b(x, 58, 1, 20, '#8a5a40'); b(46, 45, 36, 4, T[2]); b(46, 45, 36, 1, T[0]); for (const x of [54, 63, 72]) b(x, 45, 1, 4, T[3]);
  for (let y = 0; y < 30; y++) { const v = y / 30, w = y < 17 ? 11 - y * .42 : 4 + (y - 17) * .22; b(47, 49 + y, w, 1, y === 17 ? '#a8623e' : v < .55 ? T[0] : T[1]); b(47 + w - 2, 49 + y, 2, 1, T[2]); b(81 - w, 49 + y, w, 1, y === 17 ? '#a8623e' : T[2]); b(81 - w, 49 + y, 2, 1, T[0]); }
  for (const x of [32, 87]) { b(x, 56, 11, 11, '#7a6a58'); b(x + 1, 57, 9, 9, '#ffe49a'); b(x + 5, 57, 1, 9, '#7a6a58'); b(x + 1, 61, 9, 1, '#7a6a58'); b(x, 53, 11, 3, T[2]); b(x, 53, 11, 1, T[0]); }
  // under the big roof it is dark. Then the roof: you see the top of both slopes, and the front edge hangs over
  poly([[cx, 20], [118, 48], [114, 53], [cx, 31], [14, 53], [10, 48]], '#4c4048');
  for (let y = 0; y < 15; y++) for (const q of [-1, 1]) for (let i = 0; i <= 55; i++) { const X = cx + q * i, Y = 5 + y + i * (.43 + y * .0062), seam = i % 14 === 13, c = y < 1 ? '#fffaf0' : seam ? F[2] : q < 0 ? y < 7 ? F[0] : lt(F[1], .14) : y < 7 ? F[1] : dk(F[1], .1); b(X, Y, 1, 1.6, c); }
  for (const q of [-1, 1]) for (let i = 0; i <= 55; i++) { const Y = 20 + i * .52; b(cx + q * i, Y, 1, 3, q < 0 ? F[0] : F[1]); b(cx + q * i, Y + 3, 1, 1, F[3]); } b(cx - 1, 5, 2, 16, '#fffaf0');
  for (const [x, w] of [[8, 9], [111, 9]]) { b(x, 48, w, 9, x < 50 ? F[1] : F[2]); b(x, 48, w, 1, F[0]); for (let i = 0; i < w; i += 3) b(x + i, 56, 2, 2, x < 50 ? F[1] : F[2]); } for (const x of [30, 46, 82, 98]) { const Y = 23 + Math.abs(x - cx) * .52; b(x, Y, 1, 5, '#fffaf0'); }
  // poles on red earth feet, ropes, and a lamp
  for (const [x, X] of [[13, 8], [115, 120], [27, 24], [101, 104]]) { const far = x > 20 && x < 110, y1 = far ? 80 : 90; line([[x, far ? 42 : 50], [X, y1]], far ? '#8c7c60' : '#c0a878', 2); b(X - 3, y1 - (far ? 2 : 0), 8, far ? 6 : 8, '#c0603c'); b(X - 3, y1 - (far ? 2 : 0), 8, 2, '#f09c70'); } line([[cx, 24], [cx, 34]], '#4a3c40', 1); b(cx - 3, 34, 7, 2, '#ff9a4a'); b(cx - 4, 36, 9, 3, '#e8742e'); b(cx - 3, 39, 7, 1, '#fff0a0');
  // two chairs and a small table on the terrace, and the steps
  for (const [x, q] of [[89, 1], [106, -1]]) { b(x, 66, 7, 9, '#8a4a34'); for (let i = 0; i < 7; i += 2) b(x + i, 67, 1, 7, '#c8744c'); b(x - (q < 0 ? 1 : 0), 75, 8, 3, '#d8434a'); b(x - (q < 0 ? 1 : 0), 75, 8, 1, '#ff8a80'); b(x, 78, 1, 6, '#6a3a30'); b(x + 6, 78, 1, 6, '#6a3a30'); } b(97, 76, 8, 2, '#d89c68'); b(97, 76, 8, 1, '#f8cc98'); b(100, 78, 2, 5, '#8a5a40'); b(99, 73, 3, 3, '#ffffff'); b(102, 74, 1, 1, '#ffffff');
  for (let i = 0; i < 3; i++) { b(48 - i * 2, 86 + i * 5, 32 + i * 4, 3, '#f0c898'); b(48 - i * 2, 86 + i * 5, 32 + i * 4, 1, '#fff0d4'); b(48 - i * 2, 89 + i * 5, 32 + i * 4, 2, '#a86c4c'); for (let q = 0; q < 4; q++) b(51 - i * 2 + q * 8, 87 + i * 5, 3, 1, '#d09c70'); }
  const c = finish(g, .02, .08, .7); c.glow = [[53, 51, 22, 27], [32, 56, 11, 11], [87, 56, 11, 11], [60, 34, 9, 6]]; c.halo = [[64, 62], [64, 38]]; return c;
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
// How a cheetah runs: where its two front feet and two back feet are, how much its back bends, how high it is, and how its tail swings, in four pictures
const GALLOP = [[[113, 52], [106, 59], [11, 53], [18, 60], -3, -2, 0], [[92, 71], [101, 66], [16, 47], [25, 52], 0, 1, 4], [[66, 64], [58, 59], [68, 67], [76, 62], 6, 0, 8], [[93, 47], [101, 52], [38, 72], [29, 70], 1, -1, 3]];
const SNOWY = ['#fffaf0', '#fff0d4', '#ecc8a0', '#b88870'];
// Small round head, deep chest, narrow waist, long legs, and a very long tail with rings and a white tip. When it stands it looks at you
function cheetahArt({ run = null, tail = 0, k = .9 } = {}) {
  const P = [], R = run === null ? null : GALLOP[run & 3], Y = R ? R[5] : 0, arch = R ? R[4] : 0, sh = 76, hip = 43, foot = 72;
  // front legs drop straight to a wrist; back legs have a big thigh, a knee in front and a hock behind
  const leg = (x, y, [fx, fy], back, thin, z, m) => { const dx = fx - x, dy = fy - y, A = back ? [x + dx * .34 + (R ? 5 : 3.6), y + dy * .4] : [x + dx * .3 - 2, y + dy * .42], B = back ? [x + dx * .78 - (R ? 4 : 2.8), y + dy * .7] : [x + dx * .78 + .6, y + dy * .78]; P.push([x, y, (back ? 8.4 : 6.4) * thin, A[0], A[1], (back ? 4.4 : 3.3) * thin, z * (back ? .6 : .8), m], [A[0], A[1], (back ? 4.2 : 3.2) * thin, B[0], B[1], 2, z, m], [B[0], B[1], 2, fx, fy - 2, 1.8, z, m], [fx - .6, fy - 1.9, 2.1, fx + 3, fy - 1.6, 1.8, z, m]); };
  const feet = R ? R.slice(0, 4) : [[83, foot], [69, foot - 2], [35, foot], [51, foot - 2]]; leg(sh + 1, 35 + Y, feet[1], 0, .9, -7, 3); leg(hip + 2, 34 + Y, feet[3], 1, .88, -7, 3);
  const w = R ? R[6] : 0, T = R ? [[35, 28], [25, 23 + w * .5], [15, 23 + w], [7, 18 + w], [4, 9 + w * 1.4]] : [[34, 30], [25, 38], [19, 50], [12, 59 - tail], [5, 57 - tail * 4], [4, 49 - tail * 5]], TN = T.length - 1, t0 = P.length; for (let i = 1; i <= TN; i++) P.push([T[i - 1][0], T[i - 1][1] + Y, 2.5 - i * .08, T[i][0], T[i][1] + Y, 2.4 - i * .08, -2, 5]);
  P.push([hip, 31 + Y, 9, 56, 30.6 + Y - arch, 7.4, 0, 1], [56, 30.6 + Y - arch, 7.4, sh - 3, 31 + Y, 9.6, 0, 1], [sh - 4, 32 + Y, 9.8, sh, 34 + Y, 8.4, 0, 1]); const hx = R ? 93 : 92, H = (R ? 18 : 17) + Y;
  P.push([sh, 28 + Y, 7.6, hx - 3, H + 2.6, 5, 1, 1]); leg(sh - 2, 35 + Y, feet[0], 0, 1, 6, 8); leg(hip - 1, 33 + Y, feet[2], 1, 1, 6, 8);
  // the head: from the side when it runs, facing you when it stands
  if (R) P.push([hx, H, 5.9, hx + 1, H - .4, 5.7, 6, 9], [hx + 4.4, H + 2, 3.7, hx + 7, H + 2.4, 3, 8, 4], [hx - 3.6, H - 5.4, 2.6, hx - 3.4, H - 5.8, 2.4, 9, 7]);
  else P.push([hx - .6, H, 6.9, hx + .6, H, 6.9, 7, 9], [hx - 2, H + 4.4, 3.7, hx + 2, H + 4.4, 3.7, 10, 4], [hx - 6, H - 5.4, 2.7, hx - 5.8, H - 5.8, 2.5, 6, 7], [hx + 6, H - 5.4, 2.7, hx + 5.8, H - 5.8, 2.5, 6, 7]);
  const spot = (x, y, s, r) => { const i = Math.floor(x / s), j = Math.floor(y / s); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const X = (i + u + .5 + (((j + v) & 1) - .5) * .45 + (hash(i + u, j + v) - .5) * .4) * s, Z = (j + v + .5 + (hash(j + v, i + u + 9) - .5) * .4) * s; if (((x - X) / 1.25) ** 2 + (y - Z) ** 2 < r * r) return true; } return false; };
  const g0 = clay(122, 78, P, (x, y, m, q, t, n, rim) => {
    if (m === 7) return Math.hypot(x - hx, y - H) > 8 ? '#5c3640' : tinge(CHEE, q); if (m === 4) return tinge(SNOWY, q - .4); const dark = q > 4 ? '#2c1c2c' : '#3a2434';
    if (m === 5) { const v = (n - t0 + t) / TN; return v > .9 ? tinge(SNOWY, q - 1) : v > .5 ? Math.sin(v * 44) > .1 ? dark : tinge(CHEE, q) : !rim && spot(x, y, 4, 1.1) ? dark : tinge(CHEE, q); }
    if (m === 3) q += 1.5; if (m === 9) return !rim && y < H - 1.5 && spot(x, y, 2.9, .65) ? '#7a4634' : tinge(CHEE, q - .3); const under = m === 1 && y > 36.4 + Y - arch * (1 - Math.min(1, Math.abs(x - 56) / 18)) && x > 48 && x < 80, legs = m === 3 || m === 8, low = legs && y > 52 + Y;
    if (!rim && spot(x, y - Y, low ? 4 : x > 82 ? 3.8 : 4.8, low ? .95 : x > 82 ? 1 : under ? 1 : 1.45)) return dark; return tinge(under ? SNOWY : CHEE, q);
  }, { k, edge: .82, line: 2.3 }), g = g0.getContext('2d'), p = (x, y, w2, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w2 * k)), Math.max(1, Math.round(h * k)), c);
  if (R) { p(hx + 1.4, H - 2, 2.6, 2.6, OUT); p(hx + 2.4, H - 2, 1, 1, '#ffe07a'); p(hx + 3, H + .6, 1.1, 2.2, '#3a2434'); p(hx + 3.8, H + 2.4, 1.1, 2.4, '#3a2434'); p(hx + 8.4, H + .8, 2.2, 2, '#4a2430'); p(hx + 5, H + 4.6, 4.4, 1, '#7a4038'); }
  else { const X = Math.round(hx * k), Z = Math.round(H * k), q = (x, y, w2, h, c) => box(g, X + x, Z + y, w2, h, c); for (const s of [-1, 1]) { const e = s < 0 ? -5 : 2; q(e, -2, 3, 1, OUT); q(e, -1, 3, 2, '#ffd64a'); q(e + 1, -1, 1, 2, OUT); const tx = s < 0 ? -2 : 1; q(tx, 1, 1, 2, '#3a2434'); q(tx + s, 3, 1, 2, '#5c3640'); } q(-1, 2, 2, 1, '#8a3a40'); q(-1, 3, 2, 1, '#4a2430'); q(-2, 5, 4, 1, '#a87868'); } return g0;
}
// A hippo that has come out of the water for some grass: a barrel on short, strong legs, with folds round its neck
function hippoStandArt({ tail = 0, chew = 0, k = .92 } = {}) {
  const foot = 78, P = [], { P: head, paint } = hippoHead(91, 34, 0, chew * 1.6), leg = (x, z, m, back, end) => { const F = [x + 1, end - 4]; P.push([x, 50, back ? 12.6 : 10, x + (back ? 2.6 : .4), 60, back ? 9 : 8, z, m], [x + (back ? 2.6 : .4), 60, back ? 9 : 8, F[0] - (back ? 2.4 : .6), end - 10, 6, z, m], [F[0] - (back ? 2.4 : .6), end - 10, 6, F[0] - 1, F[1] - .6, 5.6, z, m], [F[0] - 2.4, F[1], 5, F[0] + 3, F[1] + .4, 4.6, z, m]); return [F[0], F[1] + 4]; };
  const LG = [leg(79, -12, 5, 0, foot - 2.4), leg(39, -12, 5, 1, foot - 2.4)]; P.push([12, 32, 2.4, 9, 41 + tail, 1.8, 1, 1], [9, 41 + tail, 2, 8.4, 45 + tail * 2, 1.4, 1, 1]);
  P.push([30, 38, 19, 46, 40, 22, 0, 1], [46, 41, 22.6, 60, 41, 22, 0, 1], [60, 40, 21.6, 76, 37, 17.4, 0, 1], [76, 36, 16, 88, 36, 13.4, 1, 1], [80, 48, 8.4, 88, 47, 7, 3, 2], ...head); LG.push(leg(68, 6, 1, 0, foot), leg(27, 5, 1, 1, foot));
  const c = clay(130, 86, P, (x, y, m, q, t, n, rim) => { if (m === 5) return tinge(HIP, q + 1.6); if (!rim && y > 60 && y < 74 && Math.sin(y * 1.5 + Math.sin(x * .5)) > .8) q += .8; return hippoSkin(x, y, m, q, x > 78 ? 44 : 50); }, { k, edge: .8, before: g => {
    g.clearRect(0, Math.round(foot * k), g.canvas.width, 20); LG.forEach(([x, y], i) => { for (const [q, w] of [[-4.4, 2.6], [-1, 2.8], [2.6, 2.8], [6, 2]]) { const X = Math.round((x + q) * k), Yy = Math.round(y * k), W = Math.max(1, Math.round(w * k)), h = Math.max(1, Math.round(2.6 * k)); box(g, X, Yy - h, W, h, i < 2 ? '#8c7478' : '#f0dcc8'); } });
    strokeOn(g, k, [[73, 20], [77, 30], [77, 42], [73, 52]], HIP[4]); strokeOn(g, k, [[78.6, 21], [81.6, 30], [81, 42], [78, 50]], HIP[3]); strokeOn(g, k, [[58, 51], [62, 46.6], [69, 45.6], [75, 49]], HIP[4]); strokeOn(g, k, [[36, 40], [40, 48], [38, 56]], HIP[4]);
  } }), g = c.getContext('2d'); paint(g, k); if (chew) { const p = (x, y, w, h, q) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), q); p(119, 47, 7, 2, '#94b858'); p(123, 45, 2, 5, '#b8d070'); p(117, 49, 3, 3, '#6c9c44'); } return c;
}
// A giraffe looking straight at you
function giraffeFrontArt({ ear = 0, chew = 0, k = 1.02 } = {}) {
  const cx = 34, slim = (x, top, foot, z, what, w) => ({ P: [[x, top, 6 * w, x, top + 18, 3.6 * w, z, what], [x, top + 18, 3.6 * w, x, top + 32, 2.9 * w, z, what], [x, top + 32, 3 * w, x, top + 40, 1.9 * w, z, what], [x, top + 34, 1.9 * w, x, foot - 6, 1.9 * w, z, what], [x, foot - 6, 2.3 * w, x, foot - 2, 2.2 * w, z, what]], hoof: [x + .5, foot] }), LG = [slim(cx - 11.5, 86, 142, -9, 3, .9), slim(cx + 11.5, 86, 142, -9, 3, .9), slim(cx - 6.2, 90, 147, 8, 1, 1), slim(cx + 6.2, 90, 147, 8, 1, 1)];
  const P = [...LG[0].P, ...LG[1].P, [cx, 80, 14.4, cx, 91, 13, 0, 1], [cx, 74, 11.5, cx, 48, 7, 3, 1], [cx, 48, 7, cx, 22, 5.2, 3, 1], ...LG[2].P, ...LG[3].P, [cx, 15, 6.8, cx, 19, 5.4, 9, 2], [cx, 23, 4.6, cx, 26 + chew, 4.4, 12, 2]]; for (const s of [-1, 1]) P.push([cx + s * 7, 13, 2.8, cx + s * 15, 13 + ear * 2, 1.6, 6, 4]);
  const cell = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s); let a = 99, b = 99; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const e = Math.hypot((i + u + .5 + (hash(i + u, j + v + 7) - .5) * .7) * s - x, (j + v + .5 + (hash(j + v, i + u + 47) - .5) * .7) * s - y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return b - a; };
  const g0 = clay(68, 152, P, (x, y, m, q) => { if (m === 3) q += 1.5; if (m === 2) return y > 24.4 ? tinge(MUZZLE, q) : y > 20.6 && Math.abs(x - cx) < 4 ? tinge(NOSETOP, q) : tinge(GIR[y < 17 ? 1 : 0], q - (y < 17 ? .8 : 0)); if (m === 4) return tinge(GIR[0], q); const fade = Math.max(0, Math.min(1, (y - 102) / 24)), white = y > 84 && y < 112 && Math.abs(x - cx) < 3; return tinge(GIR[!white && fade < .8 && cell(x, y, y < 62 || y > 102 ? 6.8 : 8.4) > 1.5 + fade * 2.4 ? 1 : 0], q); }, { k, edge: .8, before: g => LG.forEach((l, i) => hoofOn(g, k, l.hoof, i < 2 ? 4.4 : 5.4, i < 2 ? '#4a3438' : '#6e5048')) }), g = g0.getContext('2d'), p = (x, y, w, h, c) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
  for (const s of [-3.6, 2]) { p(cx + s, 3, 2, 8, '#d8a870'); p(cx + s - .6, 1.6, 3.2, 3.2, '#4a2c30'); } for (const s of [-7, 4.4]) { p(cx + s, 14, 2.8, 3.2, OUT); p(cx + s + .4, 14, 1, 1, '#ffffff'); } p(cx - 3, 23.6, 1.4, 1.8, '#3e2830'); p(cx + 1.8, 23.6, 1.4, 1.8, '#3e2830'); p(cx - 2.4, 28 + chew, 5, 1, '#6e4640'); return g0;
}
// The head of a giraffe that has come very close, to see what you have in your hand
// k is its size, so it can also lean into a photo
function giraffeHeadArt({ chew = 0, blink = 0, tongue = 0, k = 1 } = {}) {
  const W = 146, H = 176, g = sheet(Math.ceil(W * k), Math.ceil(H * k)), c = chew * 3, C = ['#fff8e6', '#f8e6c0', '#e8c894', '#c89a68', '#9a6c4c'], R = ['#f8b468', '#e68a3c', '#c86a2c', '#9a4a28', '#6a302a'], D = ['#8a6a58', '#4e3634', '#33222c'];
  const fill = (pts, col, soft) => shapeOn(g, k, pts, col, soft), p = (x, y, w, h, col) => box(g, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), col);
  const line = (pts, w, col) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [d, e] = pts[i + 1], n = Math.ceil(Math.hypot(d - a, e - b) * k); for (let s = 0; s <= n; s++) p(a + (d - a) * s / n, b + (e - b) * s / n, w, w, col); } };
  const cell = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s); let a = 99, b = 99, w = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const e = Math.hypot((i + u + .5 + (hash(i + u, j + v + 3) - .5) * .7) * s - x, ((j + v + .5 + (hash(j + v, i + u + 43) - .5) * .7) * s - y) * .8); if (e < a) { b = a; a = e; w = i + u + (j + v) * 9; } else if (e < b) b = e; } return [b - a, w]; };
  // ears are long and narrow, like leaves: every point is pulled in towards the line down the middle
  const slim = (pts, [a, b], [d, e], q = .68) => pts.map(([x, y]) => { const n = Math.hypot(d - a, e - b), u = (d - a) / n, v = (e - b) / n, off = (x - a) * -v + (y - b) * u; return [x + v * off * (1 - q), y - u * off * (1 - q)]; }), ear1 = pts => slim(pts, [82, 43], [112, 11]), ear2 = pts => slim(pts, [43, 49], [2, 26]);
  // the far ear and the far horn, behind the head
  fill(ear1([[78, 40], [88, 24], [101, 13], [112, 11], [111, 22], [102, 35], [90, 44]]), C[1]); fill(ear1([[86, 36], [95, 24], [106, 16], [104, 25], [96, 34]]), D[1]); fill(ear1([[88, 35], [96, 28], [101, 25], [96, 33]]), C[3]);
  fill([[69, 36], [68, 18], [69, 10], [79, 10], [80, 20], [83, 38]], R[2], 0); fill([[69, 36], [68, 18], [69, 10], [72, 10], [73, 36]], R[1], 0);
  // the neck, with patches like dry mud, bright on the left and dark on the right
  fill([[6, 190], [14, 150], [23, 116], [32, 86], [42, 64], [64, 78], [69, 96], [66, 126], [61, 156], [57, 190]], (x, y, u) => { const [e, w] = cell(x + y * .26, y, 19), t = u < .16 ? 0 : u < .5 ? 1 : u < .78 ? 2 : 3; return e > 2.8 ? R[Math.min(4, t + (hash(w, 5) > .6 ? 1 : 0) + (e < 4.4 ? 1 : 0))] : C[t]; }); fill([[42, 90], [54, 100], [68, 98], [68, 108], [67, 118], [61, 117], [52, 109]], (x, y) => { const [e] = cell(x + y * .26, y, 19); return e > 2.8 ? R[4] : C[4]; });
  // the mane, short and stiff
  const back = y => { const E = [[60, 43], [66, 41], [86, 32], [116, 23], [150, 14], [178, 8]]; let i = 0; while (i < 4 && y > E[i + 1][0]) i++; const [a, b] = E[i], [d, e] = E[i + 1]; return b + (e - b) * (y - a) / (d - a); };
  for (let y = 56; y < 178; y++) { const x = back(Math.max(60, y)), n = Math.floor(y / 5), jag = (y % 5) * .9 + hash(n, 71) * 2; p(x - 4 + jag * .8, y, 11 - jag * .8, 1.2, n % 3 ? R[4] : D[1]); p(x + 5, y, 2.4, 1.2, hash(n, 72) > .5 ? R[3] : R[4]); if (hash(y, 73) > .8) p(x + 1, y, 3, 1, R[3]); }
  // the lower lip, which does the chewing: short, and tucked in behind the long top lip
  fill([[66, 80], [86, 81], [102, 87], [116, 95], [124, 99 + c], [123, 105 + c], [115, 106 + c], [102, 98 + c * .8], [90, 92 + c * .4], [76, 94]], (x, y) => y > 88 + (x - 90) * .42 + c * .7 ? MUZZLE[3] : x > 104 ? MUZZLE[2] : x > 90 ? C[4] : C[3]);
  // the face: cream all over, then a warm stripe from the horns down the nose, folded in the middle so one side is in shade
  fill([[38, 52], [44, 36], [58, 27], [74, 27], [87, 36], [99, 50], [112, 61], [125, 72], [135, 83], [140, 93], [138, 101], [130, 103.6], [120, 100], [107, 91], [95, 84], [85, 89], [70, 98], [52, 95], [40, 82], [35, 66]], (x, y) => { const low = y - 88 + (x - 60) * .12; return low > 3 ? C[3] : low > -3 ? C[2] : x < 41 ? C[2] : C[1]; });
  fill([[45, 58], [52, 50], [62, 60], [78, 62], [92, 70], [84, 82], [68, 84], [52, 80]], C[0]);
  fill([[43, 42], [50, 31], [62, 26], [75, 28], [87, 37], [98, 50], [109, 62], [104, 67], [93, 61], [82, 51], [70, 43], [56, 42], [47, 50]], R[1]); fill([[70, 30], [78, 31], [88, 39], [99, 52], [109, 62], [105, 64], [94, 55], [83, 45]], R[3]); fill([[50, 36], [60, 30], [70, 31], [80, 41], [91, 53], [84, 50], [72, 40], [60, 37]], R[0]); line([[74, 34], [84, 46], [96, 58]], 1, R[2]); line([[48, 44], [56, 39], [64, 39]], 1, R[2]);
  // the nose: mottled tan, a dark grey-brown top, and big soft brown lips that hang over
  fill([[97, 56], [106, 58], [120, 69], [132, 81], [139, 93], [137, 100.4], [130, 102.8], [120, 99], [107, 90], [96, 83], [92, 74], [92, 64]], (x, y) => { const u = ((x - 92) * .8 + (y - 62) * .7) * .8, n = haze(x * .5, y * .5, 88); return u < 5 + n * 12 ? hash(Math.floor(x), Math.floor(y / 2)) > .55 ? C[2] : C[3] : u > 40 + n * 4 ? MUZZLE[2] : u > 30 + n * 6 ? MUZZLE[1] : n > .55 ? MUZZLE[0] : C[3]; }); fill([[98, 50], [104, 54], [114, 62.6], [126, 73], [135.4, 84], [138, 90], [131, 87], [123, 78], [112, 68], [101, 59]], (x, y, u) => NOSETOP[u > .7 ? 3 : u > .3 ? 2 : 1]); line([[102, 56], [112, 64.6], [123, 75]], 1, NOSETOP[0]);
  // the cheekbone and little spots
  line([[86, 60], [92, 67], [94, 74]], 1, C[3]); line([[84, 60], [90, 67]], 2, C[2]); line([[44, 70], [48, 82], [58, 90]], 1, C[3]); for (const [x, y, w] of [[50, 66, 4], [57, 72, 5], [65, 69, 3], [54, 81, 4], [63, 80, 5], [72, 76, 4], [70, 86, 4], [80, 84, 3], [46, 74, 3], [78, 70, 2]]) { p(x, y, w, w * .8, R[2]); p(x, y, w * .6, 1, R[1]); }
  // the near ear and the near horn, in front, with a dark line where they overlap the head
  fill(ear2([[46, 56], [30, 58], [15, 52], [5, 39], [2, 26], [14, 26], [30, 33], [42, 43]]), R[4]); fill([[44, 41], [46, 24], [58, 20], [61, 24], [65, 38]], R[3], 0); line([[46, 95], [58, 99], [67, 98]], 1.4, R[4]);
  fill(ear2([[44, 54], [30, 56], [16, 50], [6, 38], [2, 26], [14, 27], [29, 34], [41, 44]]), C[1]); fill(ear2([[40, 49], [28, 49], [17, 43], [9, 33], [20, 35], [32, 41]]), D[1]); fill(ear2([[38, 50], [28, 51], [18, 46], [28, 45]]), C[3]); line(ear2([[14, 34], [24, 40], [34, 45]]), 1, D[0]); line(ear2([[4, 27], [16, 29], [30, 36]]), 1, C[0]);
  fill([[46, 40], [47, 20], [46, 12], [58, 11], [59, 22], [63, 36]], R[1], 0); fill([[46, 40], [47, 20], [46, 12], [50, 12], [51, 38]], R[0], 0); fill([[56, 12], [58, 11], [59, 22], [63, 36], [59, 36]], R[3], 0);
  for (const [x, w] of [[44, 15], [67, 14]]) { fill([[x, 15], [x - .5, 6], [x + 3, 2], [x + w - 3, 2], [x + w + .5, 6], [x + w, 15]], D[1], 0); p(x + w - 4, 5, 4, 9, D[2]); p(x + 2, 4, 2, 6, D[0]); p(x + 5, 4, 2, 2, '#b89a88'); }
  // a sleepy eye under a heavy lid, with very long lashes. The other eye is just a lash past the edge of the nose
  if (blink) { line([[62, 56], [70, 58], [79, 55]], 2, D[2]); fill([[60, 48], [70, 46], [80, 50], [78, 55], [70, 56], [62, 55]], R[1]); } else { fill([[60, 52], [66, 47], [75, 47], [82, 53], [76, 59], [67, 59]], D[2]); fill([[65, 52], [70, 50], [76, 52], [73, 57], [67, 57]], '#7a4630'); p(68, 51, 6, 6, '#1c1420'); p(72, 51, 2.4, 2.4, '#ffffff'); p(68, 55, 1.4, 1.4, '#c8a088'); fill([[59, 49], [66, 43], [76, 44], [83, 51], [75, 49], [66, 49]], R[3]); line([[60, 51], [67, 48], [76, 49], [83, 54]], 1.6, D[2]); line([[64, 61], [72, 62], [79, 59]], 1, C[3]); }
  for (const [a, z] of [[62, 56], [58, 54], [80, 86], [83, 89]]) line([[a, blink ? 56 : 52], [z, (blink ? 60 : 49) + (a > 70 ? 1 : 0)]], 1.4, D[2]); line([[92, 42], [97, 39]], 1.6, D[2]); line([[94, 45], [100, 43]], 1.6, D[2]);
  // the nose and the mouth
  fill([[112, 78], [117, 74.6], [124, 78], [130, 85], [128.4, 88.4], [121, 86], [114, 82]], C[2]); fill([[114, 78.2], [118, 76.6], [124, 80], [128.6, 85.4], [123, 84.4], [117, 81.4]], D[2]); line([[114, 82.4], [121, 87], [128, 89]], 1, C[1]); line([[134, 102], [126, 101.4], [115, 96], [103, 87], [94, 79]], 1.6, D[1]); if (c) line([[123, 102 + c], [113, 98 + c], [102, 90 + c * .6]], 2, D[2]);
  for (const [x, y] of [[133, 91], [129, 93], [135, 96], [125, 90], [130, 98], [121, 93]]) p(x, y, 1, 1, MUZZLE[3]);
  if (tongue) { fill([[124, 101], [132, 101], [141, 105], [140, 111], [131, 108]], '#5a4470'); line([[126, 102], [132, 102.6], [139, 106]], 1, '#9880b0'); } return finish(g, .02, .1, .86);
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

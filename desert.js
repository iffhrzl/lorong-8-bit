// Bigger pieces of scenery for Egypt: the sphinx and the rocks (little 3D shapes turned into pixels), the masjids, houses, statues, tents and trees.

/* ---------- Shapes in 3D ---------- */

// Draws a solid shape as pixel art. far(x, y, z) says how far a point is from its surface (x right, y up, z towards you), and
// ink(x, y, z, light, nx, ny, nz) picks the colour. You look down on it a little, and the sun is on the left, like everywhere else in the game.
function sculpt(W, H, foot, far, ink, edge = .62) {
  const g = sheet(W, H), c = .866, s = .5, L = [-.56, .74, .37];
  // first a quick look with one ray for every 4 by 4 pixels: where nothing is near, all sixteen are skipped, and elsewhere they start close to the surface
  const near = [], cols = Math.ceil(W / 4); for (let j = 0; j * 4 < H; j++) for (let i = 0; i < cols; i++) { const X = i * 4 + 2 - W / 2, u = foot - j * 4 - 2; let t = 0, from = -1; for (let k = 0; k < 40 && t < 340; k++) { const y = u * c + (170 - t) * s; if (y < -10) break; const d = far(X, y, -u * s + (170 - t) * c); if (d < 7) { from = Math.max(0, t - 7); break; } t += Math.max(1.5, (d - 5) * .9); } near.push(from); }
  for (let py = 1; py < H - 1; py++) for (let px = 1; px < W - 1; px++) {
    const from = near[(py >> 2) * cols + (px >> 2)]; if (from < 0) continue; const X = px + .5 - W / 2, u = foot - py; let t = from, hit = 0, x = X, y = 0, z = 0; for (let i = 0; i < 54; i++) { y = u * c + (170 - t) * s; z = -u * s + (170 - t) * c; const d = far(x, y, z); if (d < .35) { hit = 1; break; } t += d * .85; if (t > 340 || y < -6) break; } if (!hit || y < -.5) continue;
    const e = .7, a = far(x + e, y - e, z - e), b = far(x - e, y - e, z + e), k = far(x - e, y + e, z - e), m = far(x + e, y + e, z + e); let nx = a - b - k + m, ny = -a - b + k + m, nz = -a + b - k + m; const n = Math.hypot(nx, ny, nz) || 1; nx /= n; ny /= n; nz /= n;
    let light = nx * L[0] + ny * L[1] + nz * L[2]; if (light > 0) { let q = 3, open = 1; for (let i = 0; i < 14 && open > .1; i++) { const d = far(x + L[0] * q + nx, y + L[1] * q + ny, z + L[2] * q + nz); open = Math.min(open, d * 5 / q); q += Math.max(2, d); if (q > 90) break; } light *= .35 + .65 * Math.max(0, Math.min(1, open)); }
    box(g, px, py, 1, 1, ink(x, y, z, light, nx, ny, nz));
  }
  return finish(g, .02, .1, edge);
}
const ball3 = (x, y, z, a, b, c) => { const k = Math.hypot(x / a, y / b, z / c); return k < .001 ? -Math.min(a, b, c) : (k - 1) * Math.min(a, b, c) * (k > 1 ? 1 : .9); }, brick3 = (x, y, z, a, b, c, r = 0) => { const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, w = Math.abs(z) - c + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(w, 0)) + Math.min(Math.max(p, q, w), 0) - r; };
const melt = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };   // joins two shapes softly
const SAND_TONES = ['#fff0c4', '#f8d898', '#e9bb76', '#cf9759', '#a87046', '#7a4e3e', '#54344a'];
// The sphinx: a long body worn into layers, two great paws in front, and a striped headcloth. Its nose has been missing for a very long time.
let sphinxPic = null; const sphinxArt = () => sphinxPic ||= drawSphinx();
function drawSphinx() {
  const K = 1.34, turn = .9, C = Math.cos(turn), S = Math.sin(turn), HY = 81;
  const own = (x, y, z) => { x += 4; z += 14; x /= K; y /= K; z /= K; return [x * C + z * S, y, -x * S + z * C]; };
  const HT = .3, hc = Math.cos(HT), hs = Math.sin(HT), head = (x, z) => { x -= 14; return [x * hc + z * hs, -x * hs + z * hc]; };
  const parts = (x, y, z) => {
    const side = Math.abs(z), body = melt(brick3(x + 26, y - 18, z, 46, 17 + 2 * Math.sin(x * .06), 18, 13), ball3(x + 54, y - 15, side - 14, 25, 20, 13), 15), chest = ball3(x - 14, y - 26, z, 19, 33, 21), layers = Math.sin(y * .78 + Math.sin(x * .09 + side * .05) * 1.6) * (y > 13 ? 1.15 : 0) + (haze(x * .16 + 40, y * .3, 91) - .5) * 1.8;
    let d = melt(melt(body, chest, 9), ball3(x - 14, y - 46, z, 13, 16, 13), 6) + layers; d = Math.min(d, brick3(x + 30, y - 4, side - 28, 17, 4.5, 5.5, 4), ball3(x + 62, y - 5, z + 24, 26, 4, 4));
    // front legs, with toes cut into the ends
    let paw = brick3(x - 44, y - 6.6, side - 14.5, 38, 6.8, 8.4, 5.5); if (x > 66) paw += Math.max(0, .9 - Math.abs(((side - 6) % 5.6) - 2.8 + 0) * .9) * 1.5; d = Math.min(d, paw);
    // the head looks a little more towards you than the body does. The headcloth widens towards the shoulders, then hangs down in two flaps
    const [p, w] = head(x, z), a = Math.abs(w), h = y - HY, wide = 18 + Math.max(0, Math.min(1, (12 - h) / 34)) * 15, cloth = Math.max(brick3(p + 3, h + 5, w * 18 / wide, 11 + Math.max(0, -h) * .1, 25, 18, 10), -(h + 27)) * .72, top = ball3(p + 1, h - 11, w, 16, 12, 18.5), flap = brick3(p - 11, h + 27, a - 18, 3, 13, 6, 2);
    const face = melt(ball3(p - 8, h, w, 13, 18, 13.5), ball3(p - 14, h + 10, w, 7, 6.5, 8.5), 5); return [d, Math.min(cloth, top, flap), Math.min(face, ball3(p - 7, h + 1, a - 15, 2.5, 5, 3.4))];
  };
  return sculpt(232, 222, 160, (x, y, z) => { const p = own(x, y, z); return Math.min(...parts(...p)) * K; }, (X, Y, Z, light) => {
    const [x, y, z] = own(X, Y, Z), [d, cloth, face] = parts(x, y, z), h = y - HY, n = hash(X * 1.0 | 0, (Y - Z) * 1.0 | 0); let q = 4 - light * 3.3; const [p, w] = head(x, z);
    if (face < d && face < cloth + .2) {
      // eyes with lids and brows, the worn patch where the nose was, a mouth, and cracks across the cheeks
      const b = Math.abs(w), on = p > 8; q = 3.6 - light * 2.9; if (h > 12 && h < 14.4) q = 4.6; if (on) {
        if (b > 2.6 && b < 9.6 && h > 1.6 && h < 5.6) q = h > 4.2 ? 5.6 : b < 3.8 || b > 8.4 ? 4.6 : b > 4.8 && b < 7.4 ? 6 : 1; if (b > 2.2 && b < 10.4 && h > 7.4 && h < 9) q = 4.8;
        if (b < 2.6 && h > -5.4 && h < 3) q = h < -3.6 ? 5.2 : w > .4 ? q + 1.3 : q - .3; if (b < 5 && h > -10.6 && h < -9) q = 5.4; if (b < 3.6 && h <= -10.6 && h > -12.4) q -= .8; if (b < 3 && h < -13.4 && h > -14.6) q += 1; if (b > 4.5 && Math.abs(h + 2 + w * .12) < .5) q += .9; }
    } else if (cloth < d) { const row = ((h + 60 + Math.abs(w) * .14) % 5.2 + 5.2) % 5.2; q += row < 2 ? 1.6 : -.2; if (p > 6 && h > 12 && h < 15.6) q = h > 14.6 ? 3.6 : 1; if (p > 6 && h >= 15.6 && Math.abs(w) < 2.4) q = 2; }
    else { const band = Math.sin(y * .78 + Math.sin(x * .09 + Math.abs(z) * .05) * 1.6); if (y > 13) q += band > .72 ? 1.1 : band < -.8 ? -.5 : 0; if (y < 13.5 && x > 67 && Math.abs(((Math.abs(z) - 6) % 5.6) - 2.8) > 2.1) q += 1.6; q += (haze(x * .22, y * .5, 92) - .5) * 1.1 + (n > .95 ? .7 : 0); }
    return SAND_TONES[Math.max(0, Math.min(6, Math.round(q)))];
  });
}
// Rocks the wind has carved: layers of sandstone in different shapes
const ROCKS = {
  mushroom: [84, 88, 64, (x, y, z) => melt(ball3(x + 2, y - 48, z, 34, 11, 24), melt(brick3(x, y - 24, z, 8 + Math.abs(y - 26) * .16, 26, 8, 5), ball3(x + 2, y - 2, z, 22, 10, 17), 10), 9)],
  arch: [142, 104, 78, (x, y, z) => { const r = Math.hypot(x * .82, y - 24), ring = Math.hypot(r - 38, z * .9) - 10 - (y > 50 ? 3 : 0); return melt(y < 24 ? 60 : ring, melt(brick3(x + 47, y - 13, z, 12, 18, 12, 6), brick3(x - 46, y - 11, z, 15, 17, 13, 6), 1), 8); }],
  mesa: [136, 92, 60, (x, y, z) => melt(brick3(x + 6, y - 22, z, 42 - y * .16, 24, 20, 8), brick3(x - 34, y - 10, z - 8, 22, 13, 15, 6), 7)],
  spires: [104, 108, 82, (x, y, z) => Math.min(brick3(x + 20 - y * .05, y - 24, z + 4, 9 - y * .06, 34, 8, 5), brick3(x - 4 + y * .06, y - 34, z, 13 - y * .08, 40, 10, 6), brick3(x - 29, y - 14, z - 3, 9 - y * .1, 20, 8, 5), ball3(x, y, z, 44, 9, 20))],
  heap: [72, 48, 34, (x, y, z) => Math.min(ball3(x + 14, y - 8, z, 15, 13, 12), ball3(x - 10, y - 6, z - 5, 17, 11, 12), ball3(x - 2, y - 17, z + 2, 11, 9, 9))],
  stone: [40, 30, 21, (x, y, z) => ball3(x, y - 4, z, 13, 9, 9)],
};
const rockPics = {};
const rockArt = (kind, seed = 0) => rockPics[kind + seed] ||= (() => {
  const [W, H, foot, shape] = ROCKS[kind], T = seed & 1 ? ['#ffe0b4', '#f4bc88', '#dd9468', '#bc7052', '#945046', '#683a42', '#4a2c40'] : SAND_TONES, way = seed & 2 ? -1 : 1, rough = (x, y, z) => Math.round(haze(x * .11 + 50 + seed * 7, y * .17 + z * .05, 93) * 5) * .9 + Math.sin(y * .62 + haze(x * .05 + 9, z * .05, 94) * 4) * .9 - 2;
  return sculpt(W, H, foot, (x, y, z) => (shape(x * way, y, z) + rough(x, y, z)) * .8, (x, y, z, light) => { const line = Math.sin(y * .62 + haze(x * .05 + 9, z * .05, 94) * 4); return T[Math.max(0, Math.min(6, Math.round(3.7 - light * 3.7 + (line > .8 ? .9 : 0) + (haze(x * .2 + 20, y * .2, 95) - .5) * .9)))]; });
})();

/* ---------- Masjids ---------- */

const CAIRO = ['#fbe6b8', '#ecca92', '#d4a870', '#b08256', '#86603f'];
// Round things: a drum, or a dome that is lit from the left. pattern(a, y) can carve into it; a goes from -1.57 to 1.57 around the front.
function drum(g, cx, y0, y1, r, T = CAIRO, rows = 0) { for (let y = y0; y < y1; y++) for (let i = -r; i < r; i++) { const u = (i + .5) / r, q = u < -.55 ? 0 : u < .1 ? 1 : u < .62 ? 2 : 3; box(g, cx + i, y, 1, 1, rows && (y - y0) % rows === rows - 1 ? T[Math.min(4, q + 1)] : T[q]); } }
function dome(g, cx, foot, r, high, T = CAIRO, pattern) {
  for (let y = 0; y < high; y++) { const t = 1 - y / high, w = r * Math.sqrt(Math.max(0, 1 - t ** 2.15)) * (t > .86 ? 1 - (t - .86) * .9 : 1); for (let i = Math.ceil(-w); i < w; i++) { const u = i / r, v = i / Math.max(1, w), light = -u * .75 + t * .75 - .18; let q = light > .5 ? 0 : light > .02 ? 1 : light > -.42 ? 2 : 3; if (pattern) q += pattern(Math.asin(Math.max(-1, Math.min(1, v))), y, t); box(g, cx + i, foot - high + y, 1, 1, T[Math.max(0, Math.min(4, Math.round(q)))]); } }
}
// The metal top: stacked balls that get smaller, and a crescent that is almost a ring
function finial(g, cx, y, k = 1, c = '#c8983c') { const b = (...a) => box(g, ...a); b(cx - 1, y - 13 * k, 2, 13 * k, dk(c, .2)); oval(g, cx, y - 3 * k, 3 * k, 2 * k, c); oval(g, cx, y - 8 * k, 2 * k, 2 * k - 1, c); b(cx - 2, y - 4 * k, 1, 1, '#fff0b0'); const R = 4.4 * k; for (let j = -R | 0; j <= R; j++) for (let i = -R | 0; i <= R; i++) if (Math.hypot(i, j) <= R && Math.hypot(i, j + R * .36) > R * .66) b(cx + i, y - 13 * k - R + j | 0, 1, 1, i < -1 ? '#ffe9a0' : '#f2c14a'); }
// A pointed arch
const pointed = (g, x, y, w, h, c) => { const r = w / 2; for (let j = 0; j < h; j++) { const t = Math.min(1, j / (w * .72)), q = Math.max(1, Math.round(r * Math.sin(t * 1.57) ** .72)); box(g, Math.round(x + r - q), y + j, q * 2, 1, c); } };
const trefoils = (g, x, y, w, T) => { for (let i = 0; i + 6 < w; i += 9) { const b = (a, c, p, q, k) => box(g, x + i + a, y + c, p, q, k); b(2, 0, 3, 3, T[0]); b(0, 3, 7, 3, T[1]); b(0, 3, 2, 3, T[0]); b(2, 6, 3, 3, T[1]); b(5, 3, 2, 3, T[2]); b(1, 9, 5, 1, T[2]); } };
function balcony(g, cx, y, r, T) { for (let k = 0; k < 8; k++) { const w = r - (7 - k) * .7; for (let i = Math.round(-w); i < w; i++) box(g, cx + i, y + 8 - k - 1 + 0, 1, 1, (i + 60 + (k & 2)) % 4 < 2 ? T[i < 0 ? 1 : 2] : T[3]); } box(g, cx - r, y - 6, r * 2, 7, T[1]); box(g, cx - r, y - 6, r * 2, 1, T[0]); for (let i = 1 - r; i < r - 1; i += 4) box(g, cx + i, y - 4, 2, 4, T[4]); box(g, cx - r, y + 1, r * 2, 1, T[3]); }
function minaret(g, cx, top, foot, r, T = CAIRO) {
  const H = foot - top, at = k => Math.round(top + H * k), slit3 = (y, h) => { for (const i of [-.5, .12]) { box(g, Math.round(cx + r * i), y, 3, h, T[4]); box(g, Math.round(cx + r * i) + 1, y - 1, 1, 1, T[4]); } };
  drum(g, cx, at(.62), foot, r, T, 9); drum(g, cx, at(.36), at(.62), Math.round(r * .82), T, 8); slit3(at(.72), 14); slit3(at(.45), 11); for (let j = 0; j < 8; j++) box(g, cx - r - 2 + (j >> 2), at(.62) + 8 + j, r * 2 + 4 - (j >> 2) * 2, 1, j < 1 ? T[0] : T[2]);
  balcony(g, cx, at(.62), r + 5, T); balcony(g, cx, at(.36), Math.round(r * .82) + 4, T); const k = Math.round(r * .56); box(g, cx - k, at(.18), k * 2, at(.36) - at(.18) - 6, T[4]); for (const i of [-k, -1, k - 2]) { box(g, cx + i, at(.18), 3, at(.36) - at(.18) - 6, T[1]); box(g, cx + i, at(.18), 1, at(.36) - at(.18) - 6, T[0]); } balcony(g, cx, at(.18), k + 3, T); dome(g, cx, at(.18) - 6, k + 1, Math.round(H * .1), T); finial(g, cx, at(.18) - 5 - Math.round(H * .1));
}
// The great masjid: a wide stone building with a big smooth dome and two minarets. Seen a little from above, so its flat roof shows
const GRAND_W = 316;
function grandMasjidArt() {
  const g = sheet(GRAND_W, 322), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = CAIRO, foot = 316;
  const wall = (x, y, w, h, q = 1) => { b(x, y, w, h, T[q]); for (let r = 0; r * 7 < h; r++) { if (r * 7 + 7 > h) break; b(x, y + r * 7 + 6, w, 1, mix(T[q], T[q + 1], .5)); for (let i = (r & 1) * 7; i < w; i += 15) { const n = hash(i + x, r + y); b(x + i, y + r * 7, 1, 6, mix(T[q], T[q + 1], .4)); if (n > .74) b(x + i + 1, y + r * 7, Math.min(14, w - i - 1), Math.min(6, h - r * 7), n > .88 ? mix(T[q], T[0], .4) : mix(T[q], T[q + 1], .28)); } } b(x, y, 2, h, T[0]); b(x + w - 4, y, 4, h, T[q + 1]); b(x, y + h - 5, w, 5, T[q + 2]); };
  minaret(g, 276, 66, 200, 11);
  // roofs, with a row of leaf shapes along the edges
  b(26, 142, 268, 26, T[2]); b(30, 146, 260, 22, '#e6c088'); for (let i = 0; i < 60; i++) b(32 + hash(i, 71) * 250, 148 + hash(i, 72) * 18, 5, 1, '#d4a870'); trefoils(g, 26, 134, 268, T);
  // the dome on its base, with little towers round it
  b(104, 126, 116, 36, T[2]); b(104, 126, 116, 3, T[0]); wall(108, 129, 108, 28); for (const x of [116, 152, 188]) pointed(g, x, 134, 16, 20, T[4]); dome(g, 162, 126, 56, 74, T, (a, y) => y % 9 === 8 ? .5 : 0); for (const [x, h] of [[108, 18], [126, 21], [150, 23], [174, 23], [198, 21], [216, 18]]) { drum(g, x, 126 - h + 6, 128, 5); dome(g, x, 126 - h + 7, 5, 6); } finial(g, 162, 54, 1.4);
  // the front: two wings and a part that steps forward in the middle
  wall(26, 168, 268, foot - 168); trefoils(g, 26, 160, 268, T); for (let i = 0; i < 268; i += 6) b(26 + i, 171, 4, 5, i % 12 ? T[2] : T[3]); wall(96, 186, 132, foot - 186); b(96, 180, 132, 7, T[0]); b(96, 184, 132, 2, T[3]); trefoils(g, 96, 172, 132, T); b(228, 188, 5, foot - 188, '#6a464044'); for (let i = 0; i < 132; i += 6) b(96 + i, 189, 4, 4, T[3]);
  // tall thin niches in the wings, each with two windows
  for (const x of [58, 78, 238, 258, 276]) { const w = 13; pointed(g, x - 2, 186, w + 4, 112, T[2]); pointed(g, x, 189, w, 108, mix(T[1], T[2], .5)); for (const y of [204, 246]) { b(x + 3, y, 7, 20, T[4]); b(x + 3, y, 1, 20, '#3a2838'); for (let k = 3; k < 20; k += 4) b(x + 4, y + k, 6, 1, T[2]); } }
  // the middle: twin windows in red and cream arches, a round one, a carved band, and the great door
  const ab = (cx, cy, r) => { for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI; for (let k = 0; k < 4; k++) b(cx + Math.cos(a) * (r + k), cy + Math.sin(a) * (r + k), 2, 2, (i >> 1) % 2 ? '#b85a48' : '#fff0d0'); } };
  for (const x of [122, 202]) { ab(x, 214, 12); pointed(g, x - 10, 204, 9, 28, T[4]); pointed(g, x + 1, 204, 9, 28, T[4]); b(x - 1, 212, 2, 20, T[0]); b(x - 12, 232, 24, 2, T[0]); } oval(g, 162, 206, 9, 9, T[3]); oval(g, 162, 206, 7, 7, '#fff0d0'); oval(g, 162, 206, 5, 5, '#3f6a84'); for (let i = 0; i < 8; i++) b(161 + Math.cos(i * .785) * 4, 205 + Math.sin(i * .785) * 4, 2, 2, '#f2c14a');
  for (let i = 0; i < 128; i += 4) { b(98 + i, 238 + (i % 8 ? 1 : 0), 3, 3, T[3]); b(98 + i, 243, 2, 1, T[0]); }
  pointed(g, 137, 244, 50, 72, T[3]); pointed(g, 141, 249, 42, 67, '#fff0d0'); pointed(g, 144, 253, 36, 63, '#2f6a84'); for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) if (Math.abs(i - 4) < 1 + k * 1.3) b(146 + i * 4 - (k & 1), 257 + k * 4, 2, 2, k & 1 ? '#f2c14a' : '#7ac4c8'); b(148, 274, 28, 42, '#6a4430'); b(161, 274, 2, 42, '#2a1826'); for (let y = 277; y < 312; y += 9) for (const x of [150, 165]) { b(x, y, 9, 7, '#8a5c3a'); b(x + 3, y + 2, 3, 3, '#f2c14a'); } b(146, 272, 32, 2, '#f2c14a'); for (let k = 0; k < 3; k++) b(140 - k * 3, foot - 3 + k * 2, 44 + k * 6, 2, k & 1 ? T[2] : T[0]);
  for (const x of [112, 194]) { b(x, 256, 18, 34, T[3]); b(x + 2, 258, 14, 30, '#4a3444'); for (let y = 258; y < 288; y += 4) b(x + 2, y, 14, 1, '#c89a68'); for (let i = 2; i < 16; i += 4) b(x + i, 258, 1, 30, '#c89a68'); }
  minaret(g, 40, 14, foot, 15);
  const c = finish(g, .02, .12, .6); c.glow = [[116, 134, 88, 22], [112, 200, 100, 34], [144, 252, 36, 22], [112, 256, 18, 34], [194, 256, 18, 34], [30, 58, 20, 24]]; c.halo = [[162, 290], [122, 220], [202, 220], [162, 146], [40, 70], [276, 100]]; return c;
}
// Far away on its hill: a fortress wall, silver domes and two minarets as thin as pencils
function citadelArt() {
  const g = sheet(212, 142), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = ['#f6dfba', '#e4c69c', '#cfac84', '#b48f74', '#947468'], M = ['#ffffff', '#e2e8ee', '#bcc8d6', '#94a2b8', '#74829c'], S = ['#f2d4a0', '#dcb682', '#c49a6c', '#a88062'];
  for (let x = 4; x < 208; x++) { const u = (x - 106) / 102, h = Math.round(44 * (1 - Math.abs(u) ** 3.2) * (.86 + haze(x * .06, 2, 96) * .24)); for (let y = 0; y < h; y++) { const n = haze(x * .05, y * .34, 97) * .7 + u * .3 + .12; b(x, 138 - h + y, 1, 1, S[n > .72 ? 3 : n > .5 ? 2 : n > .3 ? 1 : 0]); } }
  // the wall follows the hill, with round towers
  b(22, 92, 166, 15, T[2]); b(22, 92, 166, 2, T[0]); for (let x = 22; x < 188; x += 5) b(x, 89, 3, 3, T[1]); for (const x of [30, 74, 140, 180]) { drum(g, x, 84, 110, 8, T); for (let i = -8; i < 8; i += 4) b(x + i, 81, 2, 3, T[1]); }
  for (const x of [62, 150]) { b(x - 2, 14, 4, 76, T[1]); b(x - 2, 14, 1, 76, T[0]); b(x + 1, 14, 1, 76, T[3]); for (const y of [34, 58]) { b(x - 4, y, 8, 3, T[0]); b(x - 3, y + 3, 6, 1, T[3]); } for (let k = 0; k < 11; k++) b(x - k * .18, 4 + k, 1 + k * .36, 1, k < 2 ? '#f2c14a' : M[2]); }
  b(74, 62, 64, 30, T[1]); b(74, 62, 2, 30, T[0]); b(134, 62, 4, 30, T[3]); b(72, 60, 68, 3, T[0]); for (let x = 80; x < 134; x += 9) { b(x, 68, 4, 8, T[4]); b(x, 80, 4, 8, T[4]); } b(84, 44, 44, 17, T[2]); b(84, 44, 44, 2, T[0]); for (let x = 88; x < 126; x += 6) b(x, 49, 3, 5, T[4]); const ribs = a => Math.abs(Math.sin(a * 7)) < .16 ? 1 : 0; for (const x of [82, 130]) { dome(g, x, 61, 9, 9, M, ribs); drum(g, x + (x < 100 ? -8 : 8), 44, 64, 4, T); dome(g, x + (x < 100 ? -8 : 8), 45, 4, 5, M); } dome(g, 106, 62, 17, 11, M, ribs); dome(g, 106, 45, 20, 20, M, ribs); b(105, 18, 2, 8, '#c8983c'); b(104, 17, 4, 2, '#f2c14a');
  return finish(g, .02, .06, .4);
}
// The small masjid by the market: a dome carved all over, and a striped minaret
function masjidArt() {
  const g = sheet(150, 218), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = CAIRO, C = T[1], R = '#d8a078', Y = 12;
  b(4, 108 + Y, 104, 12, T[0]); b(8, 111 + Y, 96, 8, '#e0bc84'); b(4, 118 + Y, 104, 82, C); for (let y = 118; y < 200; y += 16) b(4, y + Y, 104, 8, R); b(4, 118 + Y, 3, 82, T[0]); b(103, 118 + Y, 5, 82, '#00000022'); trefoils(g, 4, 100 + Y, 106, T); b(4, 195 + Y, 104, 5, T[3]);
  // the drum has windows with carved panels between them, then a band of writing, then the dome with vines winding over it
  drum(g, 56, 82 + Y, 106 + Y, 30); for (let i = 0; i < 7; i++) { const x = 30 + i * 8; pointed(g, x, 88 + Y, 5, 14, i & 1 ? '#5a4048' : T[3]); if (!(i & 1)) for (let k = 0; k < 5; k++) b(x + 1 + (k & 1), 91 + Y + k * 2, 2, 1, T[0]); } b(26, 78 + Y, 60, 5, T[2]); for (let i = 0; i < 58; i += 2) b(27 + i, 79 + Y + (hash(i, 7) * 3 | 0), 1, 2, T[4]);
  dome(g, 56, 79 + Y, 30, 48, T, (a, y, t) => { const p = a * 3.6, q = y * .36, k = Math.sin(q * 1.5) * .55, one = Math.abs(Math.sin(p + q + k)), two = Math.abs(Math.sin(p - q - k)); return one < .24 || two < .24 ? -1.1 : one < .46 && p > 0 || two < .4 ? 1.1 : .5; }); finial(g, 56, 32 + Y, 1.2);
  b(38, 138 + Y, 36, 62, T[2]); pointed(g, 38, 128 + Y, 36, 30, T[2]); pointed(g, 42, 133 + Y, 28, 67, '#5fa0a8'); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) if (Math.abs(i - 2.5) < 1.6 + k * .7) b(45 + i * 4 + (k & 1), 140 + Y + k * 4, 2, 2, k & 1 ? '#f2d47a' : '#2f6a84'); b(46, 160 + Y, 20, 40, '#6a4430'); b(55, 160 + Y, 2, 40, '#3a2430'); for (let y = 164; y < 198; y += 8) for (const x of [48, 59]) { b(x, y + Y, 5, 5, '#a87850'); b(x + 1, y + Y + 1, 3, 3, '#f2c14a'); } for (const x of [14, 88]) { pointed(g, x, 146 + Y, 12, 28, '#4a3c54'); for (let y = 152; y < 174; y += 4) b(x, y + Y, 12, 1, '#c8a47c'); b(x + 4, 150 + Y, 1, 24, '#c8a47c'); b(x + 8, 150 + Y, 1, 24, '#c8a47c'); }
  minaret(g, 128, 18, 200 + Y, 13, ['#fbe6b8', '#ecca92', '#dcA878', '#b08256', '#7a5044']); const c = finish(g, .03, .12); c.glow = [[42, 148, 28, 26], [14, 160, 12, 26], [88, 160, 12, 26], [30, 99, 54, 15], [121, 50, 14, 22]]; c.halo = [[56, 172], [128, 60], [56, 104]]; return c;
}

/* ---------- Houses ---------- */

// Flat-roofed houses. The roof is sunk behind a low wall, and every kind has something different:
// 0 washing on the roof, 1 a white dome, 2 a little room on top and a ladder, 3 round windows over arches, 4 a striped awning, 5 stairs up the outside, 6 a wooden bay window and a water tank
const MUD = ['#e8b88a', '#dca878', '#f0cfa0', '#d89c84', '#e4c090'], SHUT = ['#3f8a94', '#4a78a8', '#5a9a6a', '#8a5a3c'];
function mudHouseArt(w, h, kind, seed = kind) {
  const up = kind === 2 ? 34 : kind === 1 ? 14 : 8, D = 30, g = sheet(w + 22, h + D + up + 8), b = (x, y, a, c, k) => box(g, Math.round(x), Math.round(y), Math.round(a), Math.round(c), k), C = MUD[seed % 5], S = SHUT[(seed * 3 + 1) & 3], H = i => hash(i, seed + 300), glow = [], wood = '#7a5238', X = 4, top = up + D, foot = top + h;
  const window = (x, y, a, c, round) => { if (round) { oval(g, x + (a >> 1), y + (c >> 1), (a >> 1) + 1, (c >> 1) + 1, dk(C, .34)); oval(g, x + (a >> 1), y + (c >> 1), (a >> 1) - 1, (c >> 1) - 1, '#3a2c44'); b(x + 2, y + c - 2, a - 4, 1, lt(C, .4)); } else { pointed(g, x - 2, y - 2, a + 4, c + 3, dk(C, .3)); pointed(g, x, y, a, c, '#3a2c44'); b(x - 2, y + c, a + 4, 2, lt(C, .45)); } glow.push([x, y, a, c]); };
  const wall = (x, y, a, c, C2 = C) => { b(x, y, a, c, C2); b(x, y, a, 2, lt(C2, .45)); b(x, y, 3, c, lt(C2, .28)); b(x + a - 5, y, 5, c, dk(C2, .16)); for (let i = 0; i < a * c / 46; i++) { const p = hash(i, x + seed) * (a - 12), q = 5 + hash(i, y + seed) * (c - 10), k = i & 1 ? dk(C2, .1) : lt(C2, .16); b(x + 4 + p, y + q, 4 + (i & 3), 1, k); if (i % 3 === 0) b(x + 4 + p, y + q, 1, 3, k); } b(x, y + c - 4, a, 4, dk(C2, .24)); };
  const roof = (x, y, a, d, C2 = C) => { b(x, y, a, d, lt(C2, .32)); b(x, y, a, 1, lt(C2, .7)); b(x + 5, y + 4, a - 10, d - 7, dk(C2, .32)); b(x + 5, y + 9, a - 10, d - 12, dk(C2, .1)); b(x + 5, y + 4, a - 10, 1, dk(C2, .45)); for (let i = 0; i < a / 6; i++) b(x + 7 + hash(i, seed + 41) * (a - 18), y + 11 + hash(i, seed + 42) * Math.max(1, d - 16), 4, 1, dk(C2, .2)); };
  const door = (x, y, a = 16, c = 28, k = S) => { pointed(g, x - 3, y - 4, a + 6, c + 4, lt(C, .42)); pointed(g, x - 1, y - 1, a + 2, c + 1, dk(C, .4)); pointed(g, x, y, a, c, k); b(x + (a >> 1), y + 1, 1, c - 1, dk(k, .4)); for (let i = 9; i < c - 3; i += 7) b(x + 1, y + i, a - 2, 1, dk(k, .25)); b(x + (a >> 1) + 2, y + (c >> 1) + 2, 2, 2, '#f2c14a'); };
  const beams = (x, y, a) => { for (let i = 5; i < a - 4; i += 11) { b(x + i, y, 4, 4, dk(wood, .3)); b(x + i, y, 3, 3, '#a87850'); b(x + i, y + 4, 4, 2, '#00000022'); } };
  roof(X, up, w, D); wall(X, top, w, h);
  if (kind === 0) { beams(X, top + 5, w); window(X + 9, top + 17, 11, 15); window(X + w - 21, top + 17, 11, 15); door(X + (w >> 1) - 8, foot - 28); for (const x of [X + 7, X + w - 9]) b(x, up - 6, 2, 20, wood); b(X + 7, up - 4, w - 14, 1, '#f4ecdc'); ['#e0605a', '#ffffff', '#4a90c8', '#f2c14a'].forEach((c, i) => { if (12 + i * 11 < w - 18) { b(X + 12 + i * 11, up - 3, 8, 10, c); b(X + 12 + i * 11, up - 3, 8, 2, lt(c, .3)); b(X + 12 + i * 11, up + 5, 8, 2, dk(c, .16)); } }); }
  if (kind === 1) { const M = ['#ffffff', '#f0ece8', '#d4d2d8', '#a8a8b8', '#82829a'], cx = X + (w >> 1), r = Math.min(24, (w >> 1) - 7); for (let k = 0; k < 4; k++) b(cx - r - 1 + k * .5, top - 6 + k, r * 2 + 2 - k, 1, k > 2 ? M[4] : M[2]); dome(g, cx, top - 5, r, Math.round(r * 1.15), M, a => Math.abs(Math.sin(a * 5)) < .13 ? 1 : 0); b(cx - 1, top - 9 - Math.round(r * 1.15), 2, 5, '#c8983c'); window(X + 8, top + 14, 11, 11, 1); window(X + w - 20, top + 14, 11, 11, 1); window(cx - 6, top + 10, 11, 16); door(cx - 9, foot - 30, 18, 30, '#6a4a3a'); }
  if (kind === 2) { const a = 30; roof(X + w - a - 3, 4, a, 14); wall(X + w - a - 3, 18, a, up + 4); window(X + w - a + 6, 26, 10, 14); b(X + w - a - 3, 18 + up + 3, a, 2, '#00000033'); beams(X, top + 5, w); window(X + 9, top + 18, 11, 16); window(X + w - 22, top + 18, 11, 16); door(X + (w >> 1) - 12, foot - 28); for (const x of [X + w - 14, X + w - 5]) b(x, top - 4, 2, h + 3, '#a87850'); for (let y = top; y < foot - 3; y += 6) b(X + w - 14, y, 11, 2, '#c89a68'); }
  if (kind === 3) { for (let i = 0; i < 3; i++) { const x = X + w * (i + .5) / 3 - 5; window(x, top + 8, 10, 10, 1); if (i !== 1) window(x, foot - 25, 10, 19); } door(X + (w >> 1) - 7, foot - 28, 14); for (let i = 6; i < w - 6; i += 8) { b(X + i, top - 3, 4, 3, dk(C, .28)); } }
  if (kind === 4) { beams(X, top + 4, w); window(X + 8, top + 15, 11, 13); window(X + w - 20, top + 15, 11, 13); door(X + (w >> 1) - 8, foot - 25, 16, 25, '#6a4a3a'); for (let i = 0; i < w - 6; i += 8) for (let y = 0; y < 12; y++) { const c = i / 8 & 1 ? '#fbf0dc' : '#d0423c'; b(X + 3 + i, foot - 34 + y, Math.min(8, w - 6 - i), 1, y < 3 ? lt(c, .3) : y > 9 ? dk(c, .2) : c); } for (const x of [X + 4, X + w - 6]) b(x, foot - 24, 2, 25, wood); }
  if (kind === 5) { window(X + w - 24, top + 9, 12, 14); door(X + 9, foot - 48, 14, 24); b(X, foot - 24, 32, 24, dk(C, .06)); b(X, foot - 25, 34, 4, lt(C, .5)); for (let i = 0; i < 6; i++) { b(X + 32 + i * 5, foot - 24 + i * 4, 5, 24 - i * 4, dk(C, .12)); b(X + 32 + i * 5, foot - 25 + i * 4, 6, 2, lt(C, .5)); } b(X, foot - 4, 60, 4, dk(C, .28)); for (let k = 0; k < 14; k++) b(X + w - 1, top + 16 + k, 6 + k * .6, 1, k % 4 === 3 ? dk(wood, .3) : '#a87850'); b(X + w + 11, top + 30, 2, foot - top - 30, wood); beams(X + 28, top + 2, w - 30); }
  if (kind === 6) { const x = X + 7; b(x, top + 11, 24, 24, '#6a4430'); b(x - 1, top + 9, 26, 3, '#a87850'); b(x, top + 12, 24, 1, '#c89a68'); for (let p = 0; p < 18; p += 3) for (let q = 0; q < 20; q += 3) b(x + 2 + q, top + 14 + p, 2, 2, (p + q) % 2 ? '#c89460' : '#3a2434'); b(x + 2, top + 35, 20, 2, '#4a3028'); glow.push([x + 2, top + 14, 20, 18]); window(X + w - 20, top + 14, 11, 15); door(X + w - 24, foot - 27); b(X + 10, up - 6, 15, 15, '#8a94a4'); b(X + 10, up - 6, 15, 3, '#d4dce4'); b(X + 10, up - 6, 4, 15, '#b4c0cc'); for (const q of [12, 21]) b(X + q, up + 9, 2, 5, '#5a5468'); }
  const c = finish(g, .03, .14, .66); c.glow = glow; c.halo = [[X + (w >> 1), top + 22]]; return c;
}

/* ---------- Statues, pots and ruins ---------- */

// A black cat with a gold collar and earring, sitting up very straight
function catStatueArt() {
  const g = sheet(40, 66), b = (...a) => box(g, ...a), K = '#2c2a3e', L = '#5a5a7c', G = '#f2bb3a'; slab(g, 4, 50, 32, 6, 8, '#c08a50', '#eebb72'); b(4, 60, 32, 2, '#f2c14a');
  for (let y = 0; y < 30; y++) { const w = 5 + Math.sin(Math.min(1, y / 24) * 1.57) * 6; b(Math.round(19 - w), 23 + y, Math.round(w * 2), 1, K); b(Math.round(19 - w), 23 + y, 2, 1, L); } b(13, 36, 3, 17, L); b(12, 51, 7, 3, K); b(21, 38, 3, 15, '#1e1c2e'); b(20, 51, 7, 3, K); b(12, 51, 7, 1, L); for (let i = 0; i < 16; i++) b(29 + Math.round(Math.sin(i / 16 * 3) * 3), 52 - i, 3, 2, K);
  oval(g, 18, 15, 8, 7, K); oval(g, 16, 13, 5, 3, L); oval(g, 17, 14, 5, 3, K); b(9, 16, 5, 5, K); b(9, 16, 5, 1, L); for (const x of [11, 21]) { b(x, 3, 4, 8, K); b(x, 3, 1, 8, L); b(x + 1, 6, 2, 4, '#c86a5a'); } b(13, 14, 3, 2, G); b(20, 14, 3, 2, G); b(14, 14, 1, 2, K); b(21, 14, 1, 2, K); b(25, 8, 2, 3, G); b(11, 22, 16, 5, G); for (let i = 0; i < 16; i += 3) { b(11 + i, 23, 2, 2, i % 2 ? '#2f7a94' : '#c8402c'); } b(11, 22, 16, 1, '#fff0a0'); b(14, 27, 8, 2, G); return finish(g, .05, .1);
}
// A jackal, lying on a painted box
function jackalArt() {
  const g = sheet(68, 62), b = (...a) => box(g, ...a), K = '#2c2a3e', L = '#5e5e80', G = '#f2bb3a'; slab(g, 5, 38, 54, 6, 14, '#c89058', '#f0c07c'); for (const x of [9, 26, 43]) { b(x, 46, 13, 9, dk('#c89058', .25)); b(x + 1, 47, 11, 7, '#e0ac6c'); b(x + 5, 48, 3, 5, x === 26 ? '#c8402c' : '#2f7a94'); } b(5, 43, 54, 2, G);
  for (let y = 0; y < 13; y++) for (let x = 0; x < 40; x++) if (((x - 19) / 20) ** 2 + ((y - 7) / 7) ** 2 < 1) b(15 + x, 26 + y, 1, 1, y < 3 ? L : K); oval(g, 48, 32, 8, 7, K); b(43, 27, 7, 1, L); b(8, 36, 24, 4, K); b(8, 36, 24, 1, L); b(12, 38, 26, 3, '#1e1c2e'); for (let i = 0; i < 18; i++) b(55 + Math.round(Math.sin(i / 18 * 1.6) * 5), 31 + i, 3, 1, K);
  for (let y = 0; y < 18; y++) b(18 + (y >> 2), 15 + y, 9, 1, K); for (let y = 0; y < 18; y++) b(18 + (y >> 2), 15 + y, 1, 1, L); b(18, 24, 10, 3, G); b(18, 24, 10, 1, '#fff0a0'); b(16, 9, 11, 9, K); b(16, 9, 11, 1, L); for (let i = 0; i < 11; i++) b(16 - i, 12 + (i >> 2), 1, 5 - (i >> 2), K); b(5, 13, 2, 2, '#1a1826'); b(8, 12, 8, 1, L); b(17, 11, 4, 2, G); b(18, 11, 2, 2, '#1a1826'); for (const x of [18, 24]) { for (let k = 0; k < 12; k++) b(x + (k > 8 ? 0 : 1), 10 - k, k > 8 ? 2 : 3, 1, K); b(x + 2, 1, 1, 8, G); } return finish(g, .05, .1);
}
const potArt = k => { const g = sheet(24, 32), b = (...a) => box(g, ...a), [C, D] = [['#c8784a', '#f2dcb0'], ['#8a5444', '#e8a85a'], ['#d89a64', '#2f7a94']][k % 3]; oval(g, 12, 28, 8, 2, '#a8805888'); for (let y = 0; y < 21; y++) { const w = y < 3 ? 5 : 4.6 + Math.sin(Math.min(1, (y - 2) / 17) * 2.6) * 5.4; b(Math.round(12 - w), 7 + y, Math.round(w * 2), 1, C); b(Math.round(12 - w), 7 + y, 3, 1, lt(C, .35)); b(Math.round(12 + w) - 3, 7 + y, 3, 1, dk(C, .28)); } b(6, 5, 12, 3, lt(C, .25)); b(8, 5, 8, 2, dk(C, .55)); for (let i = 0; i < 14; i++) b(5 + i, 15 + (i & 2 ? 0 : 1), 1, 1, D); for (let i = 0; i < 13; i += 2) b(6 + i, 19, 1, 1, D); b(1, 11, 3, 2, C); b(1, 11, 1, 6, C); b(20, 11, 3, 2, C); b(22, 11, 1, 6, dk(C, .2)); return finish(g, .05, .14); };
// What is left of a hall: thick columns, some still holding up their stone beam, and one that lies in the sand
function ruinArt() {
  const g = sheet(162, 124), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = CAIRO; b(4, 108, 128, 8, T[2]); b(4, 108, 128, 2, T[0]); b(4, 115, 128, 3, T[4]);
  [[18, 26], [50, 26], [82, 26], [114, 62]].forEach(([cx, y0], i) => { drum(g, cx, y0 + 14, 108, 11); for (let y = y0 + 24; y < 106; y += 13) b(cx - 11, y, 22, 1, T[3]); if (i < 3) { for (let k = 0; k < 18; k++) { const w = 9 + Math.sin(k / 18 * 2.7) * 6; for (let j = -w | 0; j < w; j++) b(cx + j, y0 + k, 1, 1, (j + 40) % 5 === 0 ? T[3] : j < -w * .4 ? T[0] : j < w * .3 ? T[1] : T[2]); } b(cx - 11, y0 + 18, 22, 2, '#4a90a8'); b(cx - 11, y0 + 21, 22, 2, '#c8604a'); } else for (let j = -11; j < 11; j++) g.clearRect(cx + j, y0 + 10, 1, 5 + (hash(j >> 1, 5) * 7 | 0)); b(cx - 13, 103, 26, 6, T[1]); b(cx - 13, 103, 26, 1, T[0]); for (const y of [y0 + 36, y0 + 56]) if (y < 96) carve(g, SIGN_IDS[(i * 3 + y) & 7], cx - 7, y, T[3]); });
  b(4, 10, 88, 16, T[1]); b(4, 6, 88, 5, T[0]); b(4, 24, 88, 2, T[3]); b(88, 10, 4, 16, T[2]); for (let i = 0; i < 6; i++) carve(g, SIGN_IDS[(i * 3 + 1) & 7], 8 + i * 14, 11, T[3]); for (let j = 0; j < 12; j++) g.clearRect(92 - (hash(j, 8) * 5 | 0), 5 + j * 2, 8, 2);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 34; x++) { const d = (y - 8) / 8; if (x < 5 ? ((x - 5) / 5) ** 2 + d * d > 1 : x > 31 && d * d > .8) continue; b(124 + x, 101 + y, 1, 1, x < 8 && ((x - 5) / 4.5) ** 2 + (d * 1.15) ** 2 < 1 ? T[1] : (x - 8) % 12 === 11 ? T[3] : y < 4 ? T[0] : y < 9 ? T[1] : y < 13 ? T[2] : T[3]); } return finish(g, .02, .12, .62);
}

/* ---------- The desert camp, and what grows here ---------- */

function tentArt(k = 0) {
  const g = sheet(96, 72), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), [A, B] = [['#c8403c', '#f6e6c8'], ['#4a4458', '#d8a05a']][k]; oval(g, 48, 64, 42, 5, '#b8905c88');
  for (let y = 6; y < 64; y++) { const t = (y - 6) / 58, L = 46 - t * 40 - Math.sin(t * 3.14) * -4, R = 50 + t * 40 + Math.sin(t * 3.14) * -4; for (let x = Math.round(L); x < R; x++) { const u = (x - 48) / (R - L) * 2, s = Math.floor((u + 1) * 5) & 1, c = s ? A : B; b(x, y, 1, 1, u < -.5 ? lt(c, .18) : u < .3 ? c : dk(c, .2)); } } for (let i = 0; i < 82; i++) b(7 + i, 62 + (i % 6 < 3 ? 1 : 0), 1, 3, i % 12 < 6 ? A : '#f2c14a');
  // the flaps are tied open, with cushions and a rug inside
  for (let y = 26; y < 65; y++) { const w = (y - 26) * .42; b(48 - w, y, w * 2, 1, y < 34 ? '#1c1424' : '#33233a'); b(47 - w, y, 2, 1, '#fff0d0'); b(47 + w, y, 2, 1, dk(B, .2)); } b(36, 56, 24, 9, '#a8383c'); for (let i = 0; i < 24; i += 4) b(36 + i, 59, 2, 2, '#f2c14a'); b(38, 51, 9, 6, '#2f8a94'); b(38, 51, 9, 1, '#7ad0d0'); b(49, 51, 9, 6, '#e8a03a'); b(49, 51, 9, 1, '#ffe08a'); for (const [x, y] of [[45, 1], [50, 1]]) b(x, y, 2, 9, '#7a5238'); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b(48 + s * (36 + i * .8), 46 + i * 1.6, 1, 2, '#d8c49c');
  return finish(g, .03, .12);
}
function campfireArt(f) { const g = sheet(38, 34), b = (...a) => box(g, ...a); oval(g, 19, 25, 15, 6, '#8a6a5088'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; oval(g, Math.round(19 + Math.cos(a) * 13), Math.round(24 + Math.sin(a) * 5), 3, 2, i % 3 ? '#a89a98' : '#c8bcb4'); } for (let i = 0; i < 14; i++) { b(12 + i, 26 - (i >> 1), 2, 2, '#6a4430'); b(26 - i, 26 - (i >> 1), 2, 2, '#8a5a3a'); } const h = [13, 16, 12, 15][f]; for (let y = 0; y < h; y++) { const t = y / h, w = Math.sin(t * 2.4 + .5) * 6 * (1 - t * .3), s = Math.round(Math.sin(y * .6 + f * 1.6) * (1 - t) * 0 + Math.sin(y * .5 + f * 1.6) * t * 2.4); b(Math.round(19 + s - w), 23 - y, Math.round(w * 2), 1, '#f0602c'); if (t < .8) b(Math.round(19 + s - w * .62), 23 - y, Math.round(w * 1.24), 1, '#ffae34'); if (t < .5) b(Math.round(19 + s - w * .3), 23 - y, Math.max(1, Math.round(w * .6)), 1, '#fff0a0'); } return finish(g, 0, .04, .5); }
// Wide, flat trees that throw a big shadow, and an old one with no leaves at all
function treeLimb(g, x, y, a, len, w, C, tips, seed, bend = 0) { let X = x, Y = y; for (let i = 0; i < len; i++) { a += bend * .02 + (haze(i * .2, seed, 98) - .5) * .09; X += Math.cos(a); Y += Math.sin(a) * .86; const q = Math.max(1, Math.round(w * (1 - i / len * .5))); box(g, Math.round(X - q / 2), Math.round(Y), q, 2, C[1]); box(g, Math.round(X - q / 2), Math.round(Y), Math.max(1, q >> 2), 2, C[0]); if (q > 2) box(g, Math.round(X + q / 2) - 1, Math.round(Y), 1, 2, C[2]); } tips.push([X, Y, a, w * .5]); }
function acaciaArt(seed, W = 132, H = 108) {
  const g = sheet(W, H), C = ['#b8845a', '#8a5c40', '#5c3c36'], cx = W / 2, tips = []; oval(g, cx, H - 6, 34, 5, '#b48c5866'); treeLimb(g, cx - 4, H - 6, -1.35, 34, 9, C, tips, seed); const [[X, Y]] = tips; tips.length = 0; for (const [a, l] of [[-2.55, 40], [-2, 30], [-1.3, 28], [-.75, 34], [-.4, 40]]) treeLimb(g, X, Y, a, l, 5, C, tips, seed + a * 9 | 0, a < -1.57 ? 1 : -1);
  const T = ['#c4d47c', '#94b458', '#648f4a', '#416a44', '#2c4a3c'], pads = [[-38, -2, 24, 8], [36, 0, 25, 8], [-14, -10, 27, 9], [18, -11, 27, 9], [0, -3, 32, 8]]; pads.forEach(([px, py, rx, ry], n) => { const PX = cx + px, PY = 46 + py; for (let y = -ry - 1; y <= ry + 2; y++) for (let x = -rx; x <= rx; x++) { const e = (x / rx) ** 2 + (y / ry) ** 2, r = hash(Math.floor((x + (y >> 1)) / 3) + n * 31, (y >> 1) + seed * 17); if (e > .7 + r * .42) continue; const v = y / ry * .7 + x / rx * .3 + (r - .5) * .6; box(g, Math.round(PX + x), Math.round(PY + y), 1, 1, T[v < -.55 ? 0 : v < -.12 ? 1 : v < .3 ? 2 : v < .62 ? 3 : 4]); } }); return finish(g, .02, .06, .6);
}
function deadTreeArt(seed) { const g = sheet(100, 92), C = ['#c89a74', '#966a4e', '#64443e'], grow = (x, y, a, l, w, d) => { const t = []; treeLimb(g, x, y, a, l, w, C, t, seed + d * 5 + (a * 7 | 0)); if (d) for (const s of [-.55, .5, ...d > 2 ? [.02] : []]) grow(t[0][0], t[0][1], t[0][2] + s + (hash(d, seed + s * 9) - .5) * .4, l * .62, w * .58, d - 1); }; oval(g, 50, 86, 20, 4, '#b48c5866'); grow(48, 86, -1.5, 30, 11, 3); return finish(g, .04, .1); }
// Prickly pears, with fruit
function pearCactusArt(seed) { const g = sheet(48, 46), T = ['#a8cc70', '#74a854', '#4c8450', '#345f48'], pad = (x, y, a, b2) => { for (let j = -b2; j <= b2; j++) for (let i = -a; i <= a; i++) if ((i / a) ** 2 + (j / b2) ** 2 <= 1) box(g, x + i, y + j, 1, 1, T[i + j * .4 < -a * .5 ? 0 : i < a * .3 ? 1 : i < a * .7 ? 2 : 3]); for (let j = -b2 + 3; j < b2 - 1; j += 4) for (let i = -a + 3; i < a - 1; i += 4) box(g, x + i + (j & 4 ? 1 : 0), y + j, 1, 1, '#eef4c0'); }; oval(g, 24, 41, 16, 3, '#b48c5866'); const f = seed & 1 ? -1 : 1; pad(24, 33, 8, 9); pad(24 - f * 9, 21, 6, 8); pad(24 + f * 8, 20, 7, 8); pad(24 + f * 15, 11, 4, 6); pad(24 - f * 12, 9, 4, 5); for (const [x, y] of [[-14, 3], [-10, 3], [14, 4], [18, 5], [5, 11], [-5, 12]]) { oval(g, 24 + f * x, y, 2, 2, '#d8406a'); box(g, 23 + f * x, y - 1, 1, 1, '#ffb0c0'); } return finish(g, .04, .1); }
// A long river boat with both ends curling up, like the ones painted on old walls, and four people rowing
const barges = {};
const bargeArt = (f = 0, k = 1) => barges[[f, k]] ||= (() => {
  const g = sheet(134, 66), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c); b(58, 14, 30, 3, '#d8604a'); b(56, 11, 34, 4, '#f2c14a'); b(56, 11, 34, 1, '#fff0a0'); for (const x of [58, 72, 85]) { b(x, 17, 3, 22, '#a87850'); b(x, 17, 1, 22, '#e0b080'); } b(61, 18, 24, 20, '#2f7a9444');
  [28, 42, 96, 108].forEach((x, i) => { const S = ['#a86c46', '#c98a5e', '#b87a50', '#8f5a3a'][i], sw = [0, 2, 3, 1][f]; b(x - 3, 22, 7, 7, S); b(x - 4, 20, 9, 4, i & 1 ? '#ffffff' : '#c8402c'); b(x - 4, 29, 9, 12, ['#fbf6ea', '#4a90a8', '#f2c14a', '#fbf6ea'][i]); b(x + 1, 24, 1, 1, OUT); for (let q = 0; q < 24; q++) b(x + 3 - q * (.4 + sw * .12), 34 + q, 2, 2, q > 17 ? '#e8b84a' : '#8a5a3a'); });
  for (let x = 4; x < 130; x++) { const u = (x - 67) / 63, up = Math.abs(u) ** 3 * 34, low = 52 - Math.abs(u) ** 2.4 * 38, top = 40 - up; for (let y = Math.round(top); y < low; y++) { const q = y - top; b(x, y, 1, 1, q < 2 ? '#fff0b0' : q < 4 ? '#c88a3a' : q > low - top - 3 ? '#8a5030' : (x >> 2) % 3 === 0 && q > 4 && q < 8 ? '#2f7a94' : '#e0a24a'); } } oval(g, 6, 7, 4, 4, '#f2c14a'); b(5, 4, 2, 2, '#fff6c0'); oval(g, 128, 8, 4, 5, '#2f7a94'); b(126, 4, 2, 4, '#7ad0d8'); b(112, 38, 7, 1, '#2a3a5a'); b(114, 39, 3, 2, '#2a3a5a');
  const c = finish(g, .03, .1); if (k === 1) return onWater(g, 67, 50, 74, f); const s = sheet(Math.ceil(134 * k), Math.ceil(66 * k)); onWater(g, 67, 50, 74, f); s.imageSmoothingEnabled = true; s.drawImage(c, 0, 0, 134 * k, 66 * k); return s.canvas;
})();
// A round stone fountain. f moves the water
function basinArt(f) { const g = sheet(74, 56), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = CAIRO; oval(g, 37, 38, 34, 14, T[3]); oval(g, 37, 35, 34, 14, T[1]); oval(g, 37, 34, 33, 13, T[0]); oval(g, 37, 35, 28, 10, '#2f7a94'); oval(g, 37, 36, 27, 8, '#4aa4b8'); for (let i = 0; i < 12; i++) b(4 + i * 5.6, 44 + Math.sin(i / 11 * 3.14) * 5, 3, 3, i & 1 ? '#2f7a94' : '#c8604a'); drum(g, 37, 18, 34, 4); oval(g, 37, 17, 13, 4, T[2]); oval(g, 37, 15, 13, 4, T[0]); oval(g, 37, 15, 10, 2, '#7ad0dc'); drum(g, 37, 7, 15, 2); b(35, 5, 5, 2, '#f2c14a'); for (let i = 0; i < 22; i++) { const q = (i / 22 + f / 4) % 1, s = i & 1 ? 1 : -1, a = i % 4 < 2 ? 6 : 13; b(37 + s * a * (a > 6 ? 1 : q) + (a > 6 ? s * q * 4 : 0), a > 6 ? 16 + q * 18 : 4 - Math.sin(q * 3.14) * 4 + q * 11, 1, 2 + (i & 1), q < .5 ? '#ffffff' : '#bfeaf4'); } for (let i = 0; i < 9; i++) b(14 + hash(i, f) * 44, 32 + hash(i, f + 9) * 8, 4, 1, '#c4f0f4'); return finish(g, .02, .08, .6); }

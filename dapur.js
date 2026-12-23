// Nek Som's kitchen: kuih talam, what goes into it, and how you make it.

/* ---------- Kuih talam ---------- */

const PANDAN = '#9ab424', SANTAN = '#f8f6f0';
// One slice: a slanted block, white santan over green pandan. k is the size, white is how much of the white layer there is
function slice(g, x0, y0, k, white = 1) {
  part(g, s => {
    const A = [0, 13], B = [31, 7], C = [42, -7], D = [10, -1], H = 17, top = H * .36 * white, at = (p, q, t) => p + (q - p) * t, dot = (x, y, c) => box(s, Math.round(x0 + x * k), Math.round(y0 + y * k), 1, 1, c), st = .5 / k;
    // the two sides you can see
    for (let t = 0; t <= 1; t += st / 32) for (let h = 0; h <= H; h += st) { const w = h < top, x = at(A[0], B[0], t), y = at(A[1], B[1], t) + h + (H - top) * 0, n = hash(x * k | 0, h * k | 0), rough = Math.sin(t * 19) * .5; dot(x, y, w ? (h > top - 1.1 / k ? '#cfccc4' : n > .8 ? '#dcd9d2' : '#e9e6df') : h > H - 1.4 + rough ? '#5f7a14' : n > .94 ? '#f4f8c0' : h < top + 2 ? '#7f9a1c' : n > .7 ? '#a8c030' : h > H * .8 ? '#86a01c' : PANDAN); }
    for (let t = 0; t <= 1; t += st / 17) for (let h = 0; h <= H; h += st) { const w = h < top, x = at(B[0], C[0], t), y = at(B[1], C[1], t) + h, n = hash(x * k | 0, h * k | 0); dot(x, y, w ? (h > top - 1.1 / k ? '#b4b0ac' : '#cfccc8') : n > .93 ? '#c4d45a' : h > H - 1.4 ? '#4a6010' : n > .66 ? '#7f981c' : '#6f8a18'); }
    for (let u = 0; u <= 1; u += st / 34) for (let v = 0; v <= 1; v += st / 20) { const x = at(A[0], B[0], u) + (D[0] - A[0]) * v, y = at(A[1], B[1], u) + (D[1] - A[1]) * v, n = hash(x * k / 1.6 | 0, y * k / 1.3 | 0); dot(x, y, white ? (v < .06 ? '#ffffff' : n > .88 ? '#e6e3dc' : n < .1 ? '#ffffff' : SANTAN) : n > .9 ? '#e4f08a' : n < .15 ? '#8aa41c' : '#a4bc2c'); }
  }, .72);
}
// Two slices on a grey plate, with pandan leaves crossed behind
function talam(k = 1) {
  const g = sheet(Math.round(72 * k), Math.round(62 * k));
  for (const [x, y, a, l] of [[34, 34, -2.72, 38], [34, 30, -2.5, 38], [36, 42, .3, 36], [38, 40, .5, 33]]) blade(g, x * k, y * k, a, l * k, 3.6 * k, y > 33 ? '#2f8a2c' : '#4aa83a', { vein: '#a4dc7a', tip: .99, round: .5 });
  part(g, s => { const q = (x, y, a, b2, c) => oval(s, Math.round(x * k), Math.round(y * k), Math.round(a * k), Math.round(b2 * k), c); q(36, 43, 34, 16, '#7a6a68'); q(36, 41, 34, 16, '#b4aaa8'); q(35, 40, 33, 15, '#cfc4be'); q(36, 41, 31, 14, '#8f8482'); q(36, 42, 29, 13, '#a9a4a4'); q(34, 43, 25, 9, '#9da09e'); for (let i = 0; i < 26 * k; i++) box(s, Math.round((10 + hash(i, 5) * 50) * k), Math.round((50 + hash(i, 6) * 3) * k), 1, 1, '#d4cac4'); });
  slice(g, 9 * k, 17 * k, k * .92); slice(g, 24 * k, 24 * k, k * .98); return g.canvas;
}

/* ---------- Cooking it with Nek Som ---------- */

// What you need, and where in the house it is
const TALAM = [['Santan', 'fridge'], ['Pandan leaves', 'pandan'], ['Flour', 'jars'], ['Sugar', 'jars']];
const pandanLeaves = () => { const g = sheet(44, 44); for (const [a, l, c] of [[-2.1, 34, '#3a9a34'], [-1.9, 38, '#4fae40'], [-1.57, 40, '#3a9a34'], [-1.3, 38, '#5fb84a'], [-1.05, 33, '#3a9a34']]) blade(g, 22, 41, a, l, 3.4, c, { vein: '#b4e48a', tip: .99, round: .5 }); part(g, (s, b) => { b(17, 32, 11, 4, '#d8433f'); b(17, 32, 11, 1, '#f59a8a'); }); return g.canvas; };
const KIT = { Santan: () => FRIDGE.find(f => f.name === 'Santan').art(), 'Pandan leaves': pandanLeaves, Flour: () => GOODS_DRY.find(d => d.name === 'Tepung').art(), Sugar: () => GOODS_DRY.find(d => d.name === 'Gula').art() };
// The pandan bush by Nek Som's front door
function pandanPot() { const g = sheet(44, 52); for (const [a, l, c] of [[-2.75, 20, '#2f8a34'], [-.4, 20, '#2f8a34'], [-2.4, 25, '#3f9e3c'], [-.74, 25, '#3f9e3c'], [-2, 30, '#4fae40'], [-1.14, 30, '#4fae40'], [-1.57, 32, '#62bc4c']]) blade(g, 22, 34, a, l, 3, c, { vein: '#b4e48a', tip: .99, round: .5, bend: a < -1.57 ? -3 : 3 }); part(g, (s, b) => { for (let y = 0; y < 15; y++) { const o = y >> 2; b(12 + o, 34 + y, 20 - o * 2, 1, y < 3 ? '#e08a5a' : '#c4704a'); b(13 + o, 34 + y, 3, 1, '#f0a878'); b(28 - o, 34 + y, 3, 1, '#9a4e34'); } b(13, 37, 18, 1, '#8a4430'); }); return g.canvas; }
const LAYERS = ['#e9eed0', '#a4bc2c'];
function cookBack(g) {
  box(g, 0, 0, ZW, ZH, '#dfe8dc'); for (let y = 0; y < 104; y += 13) for (let x = -10; x < ZW; x += 26) { const X = x + (y / 13 & 1) * 13; box(g, X, y, 25, 12, hash(X, y) > .86 ? '#8fc4a4' : '#f6f6ee'); box(g, X, y, 25, 1, '#ffffff'); box(g, X, y + 11, 25, 1, '#cfd8cc'); }
  // things hanging on a rail
  box(g, 14, 16, 212, 3, OUT); box(g, 15, 17, 210, 1, '#d8dee6'); const hang = (x, draw) => { box(g, x, 18, 2, 8, '#4a4a66'); part(g, draw); };
  hang(32, (s, b) => { b(31, 25, 4, 26, '#a9743c'); b(31, 25, 1, 26, '#d8a868'); orb(s, 33, 58, 8, 9, '#c4ccd8'); }); hang(56, (s, b) => { b(55, 25, 4, 22, '#a9743c'); b(49, 46, 16, 18, '#c4ccd8'); b(49, 46, 16, 1, '#ffffff'); for (let i = 0; i < 4; i++) b(52 + i * 3, 49, 1, 12, '#6a7488'); }); hang(204, (s, b) => { b(192, 26, 26, 36, '#e88a7a'); b(192, 26, 26, 2, '#fbd0c4'); for (let i = 0; i < 26; i += 8) b(192 + i, 26, 4, 36, '#f6f0e4'); b(192, 58, 26, 2, '#c8605a'); });
  box(g, 0, 104, ZW, ZH, '#c9ced6'); box(g, 0, 104, ZW, 2, '#ffffff'); for (let i = 0; i < 150; i++) box(g, hash(i, 71) * ZW | 0, 108 + hash(i, 72) * 80 | 0, 2, 1, i % 2 ? '#b0b6c2' : '#e4e8ee'); box(g, 0, 183, ZW, 7, '#8a92a0');
}
// The round glass dish. green and white say how full each layer is, cuts how many times you have cut it
function dishOf(g, cx, y, green, white, cuts) {
  const R = 74, r = 24, base = y + 40, hg = Math.round(green * 20), hw = Math.round(white * 13), top = base - hg - hw, foot = x => Math.round(r * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)));
  still(g, 'dish', s => { for (let x = -R - 3; x < R + 3; x++) for (let j = y; j <= base; j++) { const f = Math.round((r + 1) * Math.sqrt(Math.max(0, 1 - (x / (R + 3)) ** 2))); box(s, cx + x, j + f, 1, 1, '#c4e0e8'); } oval(s, cx, y, R + 3, r + 1, '#e4f4f8'); oval(s, cx, y, R, r - 1, '#a9ccd6'); oval(s, cx, y + 4, R - 2, r - 2, '#bcdce4'); oval(s, cx, base - 2, R - 2, r - 1, '#d4ecf0'); });
  if (hg) { for (let x = -R; x < R; x++) for (let j = top; j < base; j++) { const w = j < top + hw, u = x / R; box(g, cx + x, j + foot(x), 1, 1, w ? (u < -.6 ? '#ffffff' : u > .6 ? '#d4d0cc' : '#eeebe4') : u < -.6 ? '#b8cc4a' : u > .6 ? '#7f981c' : hash(x >> 1, j >> 1) > .93 ? '#d4e07a' : PANDAN); }
    oval(g, cx, top, R, r, hw ? SANTAN : '#a8c030'); oval(g, cx - 14, top - 6, 40, 8, hw ? '#ffffff' : '#b8cc4a'); for (let i = 0; i < 40; i++) { const a = hash(i, 81) * TAU, q = Math.sqrt(hash(i, 82)); box(g, Math.round(cx + Math.cos(a) * q * (R - 4)), Math.round(top + Math.sin(a) * q * (r - 3)), 2, 1, hw ? '#e4e0d8' : '#94ac20'); } }
  // knife lines: one way first, then across, so the slices come out slanted
  for (let c = 0; c < cuts; c++) for (let i = -3; i <= 3; i++) for (let k = -90; k < 90; k++) { const x = c ? i * 22 + k * .5 : k, Y = c ? k * .34 : i * 7 - k * .1; if ((x / (R - 1)) ** 2 + (Y / (r - 1)) ** 2 < 1) { box(g, Math.round(cx + x), Math.round(top + Y), 1, 2, '#a4b05a'); box(g, Math.round(cx + x) + 1, Math.round(top + Y), 1, 1, '#ffffff'); } }
  // the front of the glass goes over the food
  for (let x = -R - 2; x < R + 2; x++) { const f = Math.round((r + 1) * Math.sqrt(Math.max(0, 1 - (x / (R + 3)) ** 2))); box(g, cx + x, y + f, 1, 2, '#ffffffbb'); if (Math.abs(x + 50) < 3 || Math.abs(x + 42) < 1) for (let j = y + 6; j < base - 4; j++) box(g, cx + x, j + f, 1, 1, '#ffffff66'); }
}
// Where the needle is, from 0 to 1 and back. The green part of the bar is OKAY.
const OKAY = [.6, .84], needleAt = (C, t) => { const q = ((t - C.at) / C.secs) % 2; return q < 1 ? q : 2 - q; };
// Drawn once, then reused on every frame
const stills = {}, still = (g, key, draw, x = 0, y = 0) => { stills[key] ||= (() => { const s = sheet(ZW, ZH); part(s, draw); return s.canvas; })(); g.drawImage(stills[key], x, y); };
function drawCook(g, C, clock, calm) {
  const t = calm ? 0 : clock, puff2 = (x, y, n) => { for (let i = 0; i < n; i++) { const q = (t * .5 + i / n) % 1, r = 3 + q * 8 | 0; g.globalAlpha = (1 - q) * .75; pill(g, Math.round(x + Math.sin(i * 2.4 + t) * 16 - r), Math.round(y - q * 46 - r), r * 2, r * 2, Math.min(4, r), '#ffffff'); } g.globalAlpha = 1; };
  if (C.step === 'mix') {
    const n = C.stir / 4, col = mix('#fbf8ec', '#a4bc2c', Math.min(1, n)), a = t * (C.go > clock ? 9 : .8) + C.stir;
    oval(g, 122, 166, 74, 13, '#2a1c4833'); still(g, 'bowl' + C.stir, s => { oval(s, 120, 112, 72, 22, '#f0b0a4'); oval(s, 120, 112, 68, 19, '#c87868'); oval(s, 120, 116, 63, 16, col); });
    for (let k = 0; k < 90; k++) { const q = k / 90, A = a + q * 9, R = 6 + q * 52; box(g, Math.round(120 + Math.cos(A) * R), Math.round(116 + Math.sin(A) * R * .24), 4, 1, k % 3 ? lt(col, .5) : dk(col, .1)); }
    still(g, 'stick', (s, b) => { for (let i = 0; i < 60; i++) { b(100 + (i >> 1), 116 - i, 5, 1, '#d8a868'); b(100 + (i >> 1), 116 - i, 1, 1, '#fbe0b0'); } }, Math.round(20 + Math.cos(a) * 30), Math.round(Math.sin(a) * 7));
    still(g, 'front', s => { for (let x = -72; x < 72; x++) { const e = Math.sqrt(Math.max(0, 1 - (x / 72.5) ** 2)), top = Math.round(112 + 21 * e), low = Math.round(114 + 51 * Math.pow(e, .8)); for (let y = top; y < low; y++) box(s, 120 + x, y, 1, 1, y < top + 3 ? (x < 0 ? '#fbd4c8' : '#f0b0a4') : y === top + 9 || y === top + 11 ? '#fbe8dc' : shadeOf('#e89a8a', glow(x / 76, (y - 122) / 52), x, y)); } });
  } else if (C.step === 'steam') {
    // a two storey steamer on the stove
    box(g, 60, 158, 120, 12, OUT); box(g, 61, 159, 118, 10, '#33283f'); for (let i = 0; i < 13; i++) { const h = 5 + (calm ? 2 : Math.sin(t * 13 + i * 1.7) * 2.4) | 0; box(g, 75 + i * 7, 158 - h, 4, h, '#3f8fe0'); box(g, 76 + i * 7, 158 - h - 1, 2, 3, '#a9dcff'); }
    puff2(120, 70, 7);
    const metal = (s, x, y, w, h) => { for (let i = 0; i < w; i++) { const u = i / w; box(s, x + i, y, 1, h, u < .05 ? '#9aa4b4' : u < .16 ? '#eef2f8' : u < .26 ? '#ffffff' : u < .55 ? '#c4ccd8' : u < .8 ? '#a4aebe' : '#7f8a9e'); } box(s, x, y, w, 2, '#f4f6fa'); box(s, x, y + h - 2, w, 2, '#7f8a9e'); };
    still(g, 'pot', s => { metal(s, 62, 120, 116, 32); box(s, 50, 128, 13, 5, '#4a4a66'); box(s, 177, 128, 13, 5, '#4a4a66'); }); still(g, 'tier', s => { metal(s, 58, 92, 124, 30); box(s, 46, 100, 13, 5, '#4a4a66'); box(s, 181, 100, 13, 5, '#4a4a66'); for (let i = 0; i < 9; i++) box(s, 70 + i * 12, 116, 5, 2, '#5f6a7e'); });
    const up = C.lift > clock ? 16 : calm ? 0 : Math.round(Math.abs(Math.sin(t * 8)) * 1.4); still(g, 'lid', s => { for (let y = 0; y < 18; y++) { const w = 63 * Math.sqrt(1 - ((18 - y) / 19) ** 2); for (let x = -w; x < w; x++) box(s, Math.round(120 + x), 75 + y, 1, 1, x < -w * .4 && x > -w * .66 ? '#ffffff' : x < 0 ? '#c9d1dc' : x < w * .5 ? '#a9b3c3' : '#8590a4'); } pill(s, 112, 66, 16, 9, 3, '#33283f'); box(s, 115, 67, 7, 1, '#7a7a98'); }, 0, -up);
    // how cooked it is
    const x0 = 34, W = 172; pill(g, x0 - 3, 34, W + 6, 20, 2, OUT); box(g, x0 - 1, 36, W + 2, 16, '#fbf3e4'); box(g, x0, 38, W, 12, '#f4d48a'); box(g, x0 + W * .3 | 0, 38, W * .3 | 0, 12, '#f0c04a'); box(g, x0 + W * OKAY[0] | 0, 38, W * (OKAY[1] - OKAY[0]) | 0, 12, '#5fae4a'); box(g, x0 + W * OKAY[0] | 0, 38, W * (OKAY[1] - OKAY[0]) | 0, 3, '#a4dc7a'); box(g, x0 + W * OKAY[1] | 0, 38, Math.ceil(W * (1 - OKAY[1])), 12, '#d85a3a');
    const n = Math.round(x0 + W * (C.lift > clock ? C.stop : needleAt(C, clock))); box(g, n - 3, 30, 7, 26, OUT); box(g, n - 2, 31, 5, 24, '#ffffff'); box(g, n - 1, 31, 1, 24, '#d8433f');
  } else if (C.step === 'done') {
    const im = drawCook.art ||= talam(2.7); g.globalAlpha = .3; for (let i = 0; i < 14; i++) for (let q = 40; q < 130; q += 4) box(g, Math.round(120 + Math.cos(i / 14 * TAU + t * .2) * q), Math.round(100 + Math.sin(i / 14 * TAU + t * .2) * q * .8), 4, 4, '#ffe9a0'); g.globalAlpha = 1; g.drawImage(im, 120 - (im.width >> 1), 104 - (im.height >> 1)); g.drawImage(fork(0), 214, 118);
  } else {
    const f = calm ? 1 : Math.min(1, (clock - C.at) / 1.1), g1 = C.green ? 1 : C.pour === 0 ? f : 0, w1 = C.white ? 1 : C.pour === 1 ? f : 0; oval(g, 124, 160, 84, 26, '#2a1c4833');
    dishOf(g, 120, 104, g1, w1, C.cuts || 0);
    if (C.pour !== undefined && f < 1) { const c = C.pour ? '#ffffff' : '#a4bc2c', y = 124 - (g1 * 20 + w1 * 13) | 0; for (let j = 44; j < y; j++) box(g, 117 + Math.round(Math.sin(j / 7 + t * 10)), j, 7, 1, j % 9 ? c : lt(c, .5)); still(g, 'jug' + C.pour, (s, b) => { b(150, 14, 4, 14, '#e89a8a'); b(144, 11, 9, 4, '#e89a8a'); for (let y = 0; y < 26; y++) { const o = Math.round(Math.abs(y - 8) * .45), x0 = 121 + o; for (let x = x0; x < 146 - (y >> 2); x++) b(x, 10 + y, 1, 1, y < 3 ? '#fbd4c8' : shadeOf('#e89a8a', glow((x - 132) / 15, (y - 12) / 16), x, y)); } b(115, 34, 14, 4, '#f4b4a4'); b(114, 37, 11, 6, c); }); }
    if (C.step === 'cut' && C.cuts < 2) still(g, 'knife', (s, b) => { const y = 0; for (let i = 0; i < 44; i++) { b(150 + i, 84 - i + y, 10, 2, '#dfe5ee'); b(150 + i, 84 - i + y, 1, 2, '#ffffff'); } for (let i = 0; i < 22; i++) b(192 + i * .8 | 0, 42 - i + y, 9, 2, i % 6 ? '#6b3a24' : '#a5683c'); }, 0, calm ? 0 : Math.round(Math.sin(t * 4) * 3));
  }
}
ZOOMS.cook = { back: cookBack };
// The box of kuih you carry to the jetty
function kuihBox() { const g = sheet(22, 20); part(g, (s, b) => { b(2, 7, 18, 10, '#f6e8cc'); b(2, 7, 18, 1, '#ffffff'); b(3, 4, 16, 4, '#fbf3e0'); b(5, 4, 5, 3, '#a4bc2c'); b(5, 3, 5, 2, '#ffffff'); b(12, 4, 5, 3, '#a4bc2c'); b(12, 3, 5, 2, '#ffffff'); b(10, 8, 2, 9, '#d8433f'); b(2, 12, 18, 2, '#d8433f'); b(2, 16, 18, 1, '#d0bc94'); }); return g.canvas; }

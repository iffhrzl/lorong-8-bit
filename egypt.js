// The trip to Egypt: the pyramids and the sphinx at the back, a market on the left, a temple on the right,
// and the Nile, which comes in from the right and bends along the front. Nothing here is drawn until you fly there.

const EG = {
  grass: '#8cb85a', blade: '#6c9c48', sand: '#ecd09a', dune: '#e0bc80', path: '#dcb884', stone: '#d8b888', sky: ['#4aa4e0', '#fdeccb'], cloud: ['#ffffff', '#fdf3e2', '#ead2bc'],
  water: ['#1f7a94', '#3a9cae', '#7cc8c8', '#e4f8f0'], hills: ['#e8c898', '#d8ae78'], under: '#c8a468', shrub: ['#8cc05c', '#4c8444'], bits: ['#ffffff'],
};
const EW = 1880, EH = 800, EG_LAND = [680, 512];
const EG_MARKS = [['pyramid', 'Pyramids', 'Find the treasure room inside the biggest one'], ['symbols', 'Temple', 'Match the symbols on the wall'], ['nile', 'River Nile', 'Go sailing in a felucca'], ['souk', 'Souk', 'Bargain for a souvenir']];
const EG_GIFTS = [['Brass lamp', 'It throws little stars all over the wall. No genie so far.', 200], ['Papyrus', 'A painting on paper made from river plants. It smells a bit like a library.', 120], ['Cat statue', 'Very old style, very straight back. It is judging your room.', 160]];
const EG_CHATS = {
  nour: ['Welcome! The biggest pyramid has more than two million blocks. I have not counted. I trust the sign.', 'It is dark in there. Your torch shows only a little, but the lamps on the wall stay lit once you pass them.', 'They gave the sphinx its nose and beard back for visitors. It looks very pleased with itself.'],
  hassan: ['Ahlan! My boat has no engine. Only the wind, a big sail, and me shouting at both.', 'The Nile flows north, but the wind blows south. So you can always go home. Very kind river.', 'Sit in the middle, please. The cat can sit wherever it likes.'],
  mariam: ['First rule of the souk: never say yes to the first price. He will be disappointed.', 'Smell this one. Cumin. And this one. Also cumin. Different uncle.', 'If you want a better price, ask about his family. Then walk away, but slowly.'],
  salem: ['Welcome to the desert! Sit, sit. The tea is almost ready. It has been almost ready since morning.', 'The wind carved these rocks. It took thousands of years. I just put a tent next to them.', 'At night there are more stars here than people in Cairo. And much less traffic.'],
  omar: ['That camel is called Mumtaz. It means excellent. He is not.', 'I raced a camel once. The camel did not know we were racing.', 'Do you have camels in Malaysia? No? Then what do you wait for at the traffic light?'],
};
// Where the land stops and the river starts: along the front, then up the right side to the horizon
const nileBank = x => 640 + Math.sin(x / 47) * 5 + Math.sin(x / 19) * 2 - (x > 1420 ? 456 * ((Math.min(x, 1805) - 1420) / 380) ** 1.7 : 0);
const farBank = x => 208 + Math.sin(x / 13) * 2 + (x - 1760) * .06;           // the other side, far away in the corner
const ISLE = [1792, 676, 62, 24], onIsle = (x, y, m = 0) => ((x - ISLE[0]) / (ISLE[2] + m)) ** 2 + ((y - ISLE[1]) / (ISLE[3] + m + Math.sin(x / 11) * 2)) ** 2 < 1;   // a little green island
const inNile = (x, y, m = 0) => y > nileBank(x) - m && y > 184 && !(x > 1740 && y < farBank(x)) && !onIsle(x, y);
const SPRING = [1602, 300, 36, 13], inSpring = (x, y, m = 0) => ((x - SPRING[0]) / (SPRING[2] + m + Math.sin(y / 5) * 2)) ** 2 + ((y - SPRING[1]) / (SPRING[3] + m + Math.sin(x / 9) * 1.5)) ** 2 < 1;   // the spring at the desert camp
const QUAY = [622, 630, 36, 58];                                               // the landing: x, y, width, length
const onQuay = (x, y) => x > QUAY[0] && x < QUAY[0] + QUAY[2] && y > QUAY[1] - 8 && y < QUAY[1] + QUAY[3];

/* ---------- Pyramids ---------- */

// Two sides of a pyramid seen from one corner: the left one in the sun, the right one in the shade. Every course of blocks is a little step.
const PYR_LIT = ['#fbe2ae', '#f0ce94', '#e2b87a', '#d0a267'], PYR_DIM = ['#c89a68', '#b4865a', '#9e7250', '#8a6048'];
function pyramidArt(half, high, seed, { cap = 0, door = 0, gold = 0, rough = 1 } = {}) {
  // the front has a straight edge along the ground. The other side is narrow and goes away from you, so its edge climbs a little towards the back
  const H = high + Math.round(half * .1), g = sheet(half * 2 + 8, H + 8), b = (...a) => box(g, ...a), step = high > 120 ? 5 : high > 70 ? 4 : 3, x0 = 4, x1 = 4 + half * 1.74, x2 = 3 + half * 2, ax = 4 + half * .95, rise = H * .1, fx = x1 - ax, bx = x2 - x1;
  for (let y = 0; y < H; y++) for (let x = 2; x < half * 2 + 6; x++) {
      const row0 = Math.floor(y / step), t0 = Math.min(1, (row0 + 1) * step / H); let left = x + .5 < ax + fx * t0, row = row0, seam = y % step, T = PYR_LIT;
      if (left) { if (x + .5 < ax - (ax - x0) * t0) continue; }
      else { const dx = x + .5 - ax, dy = y + .5, t = (dx * rise + dy * bx) / (fx * rise + H * bx), away = (dx - fx * t) / bx; if (t > 1) continue; row = Math.floor(t * H / step); if (away > Math.min(1, (row + 1) * step / H)) continue; seam = Math.floor(t * H) % step; T = PYR_DIM; }
      const v = row * step / H, n = hash((x + row * 3 >> 2) + seed * 31, row), soft = haze(x * .05 + seed * 9, y * .07, 3 + seed), wear = haze(x * .16, y * .2, 17 + seed);
      const smooth = cap && (left ? y / H : v) < cap + (haze(x * .09, 2, seed + 30) - .5) * .1 + (haze(x * .3, 5, seed) - .5) * .05;
      if (gold && v < .17) { const shine = (x + y * 2) % 23 < 3; b(x, y + 3, 1, 1, seam === step - 1 ? left ? '#d8962c' : '#a86a28' : left ? shine ? '#fffbd0' : '#ffd64a' : shine ? '#f2c14a' : '#d89a30'); continue; }
      if (smooth) { b(x, y + 3, 1, 1, left ? soft > .55 ? '#fff4d8' : '#fbe9c4' : soft > .5 ? '#d8b48c' : '#cca680'); continue; }
      let q = 1 + (soft > .62 ? 1 : 0) - (soft < .32 ? 1 : 0) + (n > .86 ? 1 : 0) - (n < .1 ? 1 : 0) + (wear > .74 && rough ? 1 : 0);
      if (seam === step - 1) q += 1; else if (!seam) q -= 1; if ((x + row * 5) % (step * 2 + 2) === 0 && seam && n > .3) q += 1;
      b(x, y + 3, 1, 1, T[Math.max(0, Math.min(3, q))]);
  }
  // the way in: a low doorway under two leaning slabs, with a torch on each side
  if (door) {
    const x = Math.round((x0 + x1) / 2), y = H - 1; for (let i = 0; i < 16; i++) { b(x - 18 + i, y - 27 - i * .7, 3, 6, '#fff0c8'); b(x + 16 - i, y - 27 - i * .7, 3, 6, '#e8c890'); b(x - 18 + i, y - 22 - i * .7, 3, 1, '#a87c54'); b(x + 16 - i, y - 22 - i * .7, 3, 1, '#a87c54'); }
    b(x - 16, y - 24, 33, 28, '#b88c5c'); b(x - 16, y - 24, 33, 2, '#fbe2ae'); b(x - 9, y - 20, 19, 24, '#2a1a28'); b(x - 9, y - 20, 19, 3, '#120a18'); b(x - 7, y - 8, 15, 12, '#4a3038'); for (let i = 0; i < 3; i++) b(x - 9, y - 4 + i * 3, 19, 1, '#7a5648');
    for (const s of [-13, 12]) { b(x + s, y - 14, 2, 8, '#6a4430'); b(x + s - 1, y - 16, 4, 2, '#8a5c3a'); b(x + s - 1, y - 20, 4, 4, '#ff9a3a'); b(x + s, y - 22, 2, 5, '#ffe27a'); }
  }
  return finish(g, .02, .1, .6);
}
/* ---------- The temple ---------- */

// Little signs that people carved on walls here. Each is 13 by 13 and one colour, so walls, cards and stamps can all use them.
const SIGNS_EG = {
  ankh: ['Ankh', 'life', b => { b(5, 0, 3, 1); b(4, 1, 1, 3); b(8, 1, 1, 3); b(3, 2, 1, 2); b(9, 2, 1, 2); b(4, 4, 5, 1); b(5, 5, 3, 1); b(1, 6, 11, 2); b(5, 8, 3, 5); }],
  eye: ['Eye', 'protection', b => { b(1, 2, 10, 1); b(0, 3, 2, 1); b(2, 5, 9, 1); b(1, 6, 1, 1); b(11, 6, 1, 1); b(5, 5, 3, 4); b(2, 8, 8, 1); b(6, 9, 1, 4); b(3, 9, 1, 1); b(2, 10, 1, 2); b(3, 12, 2, 1); b(4, 11, 1, 1); }],
  beetle: ['Scarab beetle', 'a new start', b => { b(4, 0, 5, 1); b(5, 1, 3, 2); b(3, 3, 7, 2); b(3, 6, 3, 6); b(7, 6, 3, 6); b(4, 12, 2, 1); b(7, 12, 2, 1); for (const [x, y] of [[1, 2], [1, 7], [1, 10], [11, 2], [11, 7], [11, 10]]) b(x, y, 1, 2); for (const y of [4, 7, 10]) { b(2, y, 1, 1); b(10, y, 1, 1); } }],
  bird: ['Ibis', 'wisdom', b => { b(8, 0, 3, 2); b(10, 2, 1, 1); b(11, 2, 1, 2); b(12, 4, 1, 2); b(8, 2, 2, 3); b(3, 5, 6, 3); b(1, 6, 3, 1); b(0, 7, 3, 1); b(4, 8, 4, 1); b(5, 9, 1, 3); b(7, 9, 1, 3); b(4, 12, 5, 1); }],
  lotus: ['Lotus', 'waking up again', b => { b(6, 0, 1, 7); b(4, 2, 1, 5); b(8, 2, 1, 5); b(2, 3, 1, 3); b(10, 3, 1, 3); b(3, 5, 7, 2); b(5, 7, 3, 1); b(6, 8, 1, 5); b(1, 11, 4, 1); b(8, 10, 4, 1); b(4, 12, 5, 1); }],
  sun: ['Sun', 'a good day', b => { b(4, 3, 5, 7); b(3, 4, 7, 5); for (const [x, y, w, h] of [[6, 0, 1, 2], [6, 11, 1, 2], [0, 6, 2, 1], [11, 6, 2, 1], [1, 1, 2, 2], [10, 1, 2, 2], [1, 10, 2, 2], [10, 10, 2, 2]]) b(x, y, w, h); }],
  water: ['Water', 'the river', b => { for (const y of [1, 5, 9]) for (let i = 0; i < 13; i++) b(i, y + [0, 1, 2, 1][i & 3], 1, 2); }],
  cat: ['Cat', 'a cat. It wanted to be here', b => { b(3, 0, 1, 2); b(7, 0, 1, 2); b(3, 1, 5, 4); b(4, 5, 4, 2); b(4, 7, 5, 2); b(4, 9, 6, 3); b(3, 12, 8, 1); b(11, 8, 1, 4); b(12, 7, 1, 2); }],
};
const SIGN_IDS = Object.keys(SIGNS_EG);
const carve = (g, id, x, y, col, k = 1) => SIGNS_EG[id][2]((a, c, w, h) => box(g, x + a * k, y + c * k, w * k, h * k, col));
// A tall person walking in profile, carved flat into the wall
function carvedKing(g, x, y, way, c, d) { const b = (a, q, w, h, k = c) => box(g, way > 0 ? x + a : x - a - w, y + q, w, h, k); b(4, 0, 6, 12, d); b(5, 2, 4, 5); b(3, 8, 7, 6); b(9, 10, 2, 1); b(2, 15, 11, 3); b(3, 18, 8, 10); b(12, 16, 8, 2); b(18, 6, 2, 34, d); b(0, 17, 2, 12); b(2, 28, 10, 8, d); b(3, 36, 3, 14); b(9, 36, 3, 14); b(3, 49, 6, 2); b(9, 49, 6, 2); }
// The temple, seen at an angle from above: two great sloping towers with deep flat roofs, a lower doorway between them, and behind them a courtyard and a hall with rows of columns
const GATE_W = 292, GATE_H = 250;
function gateArt() {
  const g = sheet(GATE_W, GATE_H), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), C = '#e6c088', T = ['#fff0c8', '#ecca92', '#d4a870', '#a87c54', '#86603f'], cx = GATE_W / 2, foot = 238, trim = (k, i) => [['#4a90a8', '#f2d8a0', '#d8604a', '#f2d8a0'], ['#3a7a94', '#dcbc84', '#b84c3c', '#dcbc84']][k][(i + 200) / 4 & 3];
  // the hall at the back: a roof of long stone slabs, raised in the middle, and the row of painted columns that holds it up
  roofTop(g, 32, 12, 228, 56, T, '#dcb880'); for (let x = 46; x < 250; x += 17) b(x, 25, 1, 12, '#b88c5c'); b(108, 6, 76, 20, T[1]); b(108, 6, 76, 1, T[0]); b(112, 9, 68, 14, '#e4c48c'); for (let x = 122; x < 180; x += 14) b(x, 9, 1, 14, '#c89c68'); b(108, 26, 76, 8, T[2]); for (let x = 113; x < 180; x += 9) b(x, 28, 5, 5, '#5a4048'); b(108, 34, 76, 3, '#a8764a66');
  b(37, 37, 218, 4, T[0]); b(37, 41, 218, 5, T[2]); for (let i = 0; i < 218; i++) b(37 + i, 42, 1, 3, trim(0, i)); b(37, 46, 218, 62, '#c89c68'); b(37, 46, 218, 12, '#6a4a48'); for (let i = 0; i < 12; i++) { const x = 48 + i * 18; for (let k = 0; k < 5; k++) b(x - 7 + k * .6, 46 + k, 14 - k * 1.2, 1, k < 2 ? '#5fa89a' : '#d8704a'); drum(g, x, 50, 66, 4, T); }
  // the courtyard in the gap: paving, and two free columns with flower tops
  b(cx - 26, 62, 52, 52, '#e2c08c'); for (let y = 62; y < 114; y += 8) { b(cx - 26, y, 52, 1, '#cda470'); for (let x = (y & 8) - 26; x < 26; x += 16) b(cx + x, y, 1, 8, '#cda470'); } for (const q of [-12, 12]) { oval(g, cx + q + 4, 96, 9, 4, '#a8764a66'); drum(g, cx + q, 68, 94, 5, T, 8); for (let k = 0; k < 6; k++) b(cx + q - 8 + k * .6, 62 + k, 16 - k * 1.2, 1, k < 2 ? '#f6dca4' : k < 4 ? '#5fa89a' : '#d8704a'); oval(g, cx + q, 62, 8, 3, '#ecca92'); oval(g, cx + q, 61, 6, 2, '#fff0c8'); }
  for (const s of [-1, 1]) {
    // the front of a tower leans in as it goes up
    const m = cx + s * 78, top = 112, high = foot - top; for (let y = top; y < foot; y++) { const t = (y - top) / high, w = 51 + t * 10; for (let i = Math.round(-w); i < w; i++) { const u = i / w, n = hash((i + (y / 7 & 1) * 6 + 200) / 13 | 0, (y / 7 | 0) + s), e = haze(i * .06 + s * 30, y * .05, 31), c = u < -.9 ? lt(C, .4) : u > .9 ? dk(C, .28) : n > .84 ? dk(C, .08) : n < .14 ? lt(C, .2) : e > .68 ? dk(C, .06) : C; b(m + i, y, 1, 1, y % 7 === 6 || ((i + (y / 7 & 1) * 6 + 200) % 13 === 0) ? dk(c, .1) : c); } }
    // the roof: a wide floor behind a low wall, with a way down to the stairs and a small stone box for watching the stars
    b(m - 57, 54, 114, 46, T[2]); roofTop(g, m - 58, 50, 116, 48, T, '#dcb880'); { const x = m + s * 26; b(x - 12, 68, 24, 17, T[1]); b(x - 12, 68, 24, 1, T[0]); b(x - 9, 71, 18, 12, '#3a2434'); for (let k = 0; k < 4; k++) b(x - 9, 74 + k * 3, 18 - k * 3, 2, ['#c89a68', '#a87c54', '#86603f', '#5f4440'][k]); const q = m - s * 26; b(q - 9, 88, 26, 4, '#a8764a66'); b(q - 11, 64, 22, 12, T[0]); b(q - 9, 66, 18, 8, '#e4c48c'); b(q - 11, 76, 22, 14, T[1]); b(q - 11, 76, 2, 14, T[0]); b(q + 8, 76, 3, 14, T[3]); b(q - 4, 80, 8, 10, '#4a3440'); }
    // the edge curves outwards, painted in stripes, over a rounded rim
    for (let k = 0; k < 12; k++) { const w = 52 + (12 - k) ** 1.7 * .1; for (let i = Math.round(-w); i < w; i++) b(m + i, 97 + k, 1, 1, k > 9 ? '#b8885c' : trim(k > 6 ? 1 : 0, i)); } b(m - 58, 95, 116, 2, T[0]); b(m - 53, 109, 106, 4, '#b8885c'); b(m - 53, 109, 106, 1, '#fbe2ae'); b(m - 51, 113, 102, 2, '#a8764a55');
    // carvings: a king on each side, facing the door, and rows of signs
    const ink = '#a87848', deep = '#94643c'; carvedKing(g, m - s * 28, 137, -s, ink, deep); for (let q = 0; q < 2; q++) for (let i = 0; i < 6; i++) carve(g, SIGN_IDS[(i * 3 + q * 2 + (s > 0 ? 1 : 0)) % 7], Math.round(m - 44 + i * 16), 117 + q * 77, ink); for (let q = 0; q < 3; q++) carve(g, SIGN_IDS[(q * 2 + 1) % 7], Math.round(m + s * 32 - 6), 137 + q * 17, ink); b(m - 50, 133, 100, 1, ink); b(m - 54, 191, 108, 1, ink); b(m - 55, 210, 110, 1, ink);
  }
  // the doorway in the middle, lower than the towers, with a flat top of its own
  b(cx - 29, 114, 58, 20, T[1]); b(cx - 29, 114, 58, 1, T[3]); b(cx - 24, 117, 48, 15, '#dcb880'); b(cx - 24, 117, 48, 3, T[3]); b(cx - 29, 133, 58, 2, T[0]); b(cx - 27, 144, 54, foot - 144, C); b(cx - 27, 144, 3, foot - 144, lt(C, .35)); for (let k = 0; k < 10; k++) for (let i = -29; i < 29; i++) b(cx + i, 135 + k, 1, 1, k > 7 ? '#b8885c' : trim(0, i));
  oval(g, cx, 152, 5, 5, '#d8604a'); for (let i = 0; i < 16; i++) for (const s of [-1, 1]) b(cx + s * (6 + i) - (s < 0 ? 1 : 0), 149 + i * .12, 1, 6 - i * .3, i % 4 < 2 ? '#4a90a8' : '#e8b84a');
  b(cx - 17, 161, 34, 77, '#3a2434'); b(cx - 17, 161, 34, 5, '#1c1020'); b(cx - 14, 190, 28, 48, '#5a3c40'); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b(cx + s * (10 - k * 3) - 2, 176 + k * 6, 4, 56 - k * 10, k ? '#7a5a4c' : '#a07c58'); b(cx - 17, 230, 34, 8, '#8a6448'); for (const s of [-24, 19]) for (let q = 0; q < 4; q++) b(cx + s, 164 + q * 18, 5, 10, '#a87848');
  return finish(g, .02, .12, .6);
}
// A needle of pink stone with a gold tip
function obeliskArt() { const g = sheet(30, 140), b = (...a) => box(g, ...a), C = '#dc9c7c'; slab(g, 3, 122, 24, 6, 8, '#b87c60', '#eab898'); for (let y = 14; y < 124; y++) { const w = 5 + (y - 14) * .035; for (let i = Math.round(-w); i < w; i++) b(15 + i, y, 1, 1, i < -w * .5 ? lt(C, .35) : i < w * .35 ? C : dk(C, .26)); } for (let k = 0; k < 12; k++) b(Math.round(15 - k * .45), 3 + k, Math.max(1, Math.round(k * .9)), 1, k % 3 ? '#f6c84a' : '#fff0a0'); for (let i = 0; i < 6; i++) carve(g, SIGN_IDS[(i * 5 + 3) % 7], 9, 24 + i * 16, '#a4604c'); return finish(g, .04, .12); }
// A stone king on his chair, hands on his knees
function seatedKingArt() {
  const g = sheet(50, 92), b = (...a) => box(g, ...a), T = ['#f6dca4', '#e2b97e', '#c4945f', '#966a4a']; slab(g, 4, 76, 42, 6, 8, T[2], T[0]);
  b(10, 38, 30, 40, T[2]); b(10, 38, 30, 1, T[0]); b(15, 26, 20, 26, T[1]); b(15, 26, 6, 26, T[0]); b(31, 26, 4, 26, T[2]); b(10, 28, 5, 22, T[1]); b(35, 28, 5, 22, T[2]); b(12, 48, 26, 8, T[1]); b(12, 48, 26, 2, T[0]); b(12, 48, 6, 3, T[2]); b(32, 48, 6, 3, T[2]); for (const x of [14, 27]) { b(x, 56, 9, 21, T[1]); b(x, 56, 3, 21, T[0]); b(x + 7, 56, 2, 21, T[3]); b(x - 1, 74, 11, 4, T[1]); } b(23, 56, 4, 20, T[3]);
  for (let y = 0; y < 20; y++) { const w = y < 5 ? 7 + y : 11 + y * .16; for (let i = Math.round(-w); i < w; i++) b(25 + i, 9 + y, 1, 1, (y + Math.abs(i)) % 4 < 1 ? T[3] : i < 0 ? T[1] : T[2]); } for (let y = 0; y < 10; y++) b(20 + (y < 5 ? 0 : 1), y, y < 5 ? 10 : 8, 1, y < 2 ? T[0] : T[1]); b(19, 14, 12, 13, T[0]); b(28, 14, 3, 13, T[1]); b(21, 18, 2, 2, T[3]); b(26, 18, 2, 2, T[3]); b(22, 24, 6, 1, T[3]); b(23, 27, 4, 7, T[2]);
  return finish(g, .03, .12, .66);
}
// Rams lie in two rows beside the path to the temple
function ramArt() {
  const g = sheet(58, 48), b = (...a) => box(g, ...a), T = ['#f8e0ac', '#e4bc82', '#c49462', '#8a5f44']; slab(g, 3, 32, 50, 5, 8, T[2], T[0]);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 34; x++) if (((x - 16) / 17) ** 2 + ((y - 9) / 9) ** 2 < 1) b(5 + x, 17 + y, 1, 1, (x + y * 2) % 9 === 0 ? T[2] : y < 4 ? T[0] : y < 10 ? T[1] : T[2]); b(30, 28, 22, 5, T[0]); b(30, 32, 22, 1, T[3]); b(9, 29, 14, 4, T[0]); b(9, 32, 14, 1, T[3]);
  // a long face looking across the path, and one curled horn
  b(27, 12, 12, 18, T[1]); b(27, 12, 3, 18, T[0]); b(30, 5, 13, 11, T[1]); b(30, 5, 13, 2, T[0]); b(41, 8, 9, 8, T[1]); b(41, 8, 9, 2, T[0]); b(43, 14, 7, 2, T[2]); b(48, 10, 1, 2, T[3]); b(44, 13, 6, 1, T[3]); b(39, 8, 3, 2, T[3]); for (let i = 0; i < 24; i++) { const a = -1.9 - i / 24 * 4.9, r = 7 - i * .2; b(Math.round(32 + Math.cos(a) * r), Math.round(12 + Math.sin(a) * r), 3, 3, i % 4 < 2 ? T[3] : T[2]); } return finish(g, .04, .12);
}

/* ---------- The town and its market ---------- */

// Market stalls. goods puts things on the table; the cloth on top is seen from above, so its stripes run front to back
function soukStall(a, c, goods, wood = '#8a5a3c') {
  const g = sheet(84, 84), b = (...q) => box(g, ...q); for (const x of [8, 73]) { b(x, 24, 3, 54, wood); b(x, 24, 1, 54, lt(wood, .4)); } b(12, 36, 60, 20, '#5a3c40'); slab(g, 5, 54, 74, 11, 13, wood, '#d8a870'); for (let x = 8; x < 76; x += 11) b(x, 67, 1, 10, dk(wood, .3)); goods(g, b);
  for (let i = 0; i < 9; i++) for (let y = 0; y < 30; y++) { const k = i & 1 ? c : a, sag = Math.round(Math.sin(i / 8 * 3.14) * 2); b(3 + i * 9 - (i ? 0 : 0), 4 + y + sag, Math.min(9, 81 - i * 9), 1, y < 10 ? lt(k, .24) : y < 12 ? lt(k, .55) : y > 24 ? dk(k, .2) : k); } for (let i = 0; i < 9; i++) { const k = i & 1 ? c : a, sag = Math.round(Math.sin(i / 8 * 3.14) * 2); b(4 + i * 9, 34 + sag, 6, 3, dk(k, .1)); b(5 + i * 9, 37 + sag, 4, 1, dk(k, .3)); }
  return finish(g, .05, .13);
}
const lampLit = ['#ff8a5a', '#ffd75a', '#5fc8b8', '#e86a9a', '#7a9af0'];
const hungLamp = (b, x, y, c) => { b(x + 2, y - 5, 1, 5, '#8a6a3a'); b(x + 1, y, 3, 1, '#f2c14a'); b(x, y + 1, 5, 6, c); b(x, y + 1, 2, 3, '#fff6d0'); b(x + 1, y + 7, 3, 1, '#c8983c'); b(x + 2, y + 8, 1, 2, '#f2c14a'); };
const lampGoods = (g, b) => { lampLit.forEach((c, i) => hungLamp(b, 14 + i * 13, 43 + (i & 1) * 2, c)); for (let i = 0; i < 4; i++) { const x = 10 + i * 17; if (i & 1) { b(x + 2, 50, 7, 12, '#c8983c'); b(x + 3, 52, 5, 7, '#fff0a0'); b(x + 4, 48, 3, 2, '#f2c14a'); b(x + 1, 61, 9, 2, '#8a6a3a'); } else { oval(g, x + 6, 58, 6, 4, '#e8b84a'); b(x + 11, 55, 4, 2, '#e8b84a'); b(x + 5, 52, 2, 3, '#c8983c'); b(x + 2, 56, 4, 1, '#fff0a0'); } } };
const spiceGoods = (g, b) => { for (let i = 0; i < 5; i++) { const x = 9 + i * 14, c = ['#e8a020', '#c8402c', '#8a5a34', '#d8703a', '#7a9a4a'][i]; oval(g, x + 5, 62, 6, 3, '#a87c50'); for (let k = 0; k < 11; k++) { b(Math.round(x + 5 - k * .5), 50 + k, Math.max(1, k), 1, c); b(Math.round(x + 5 - k * .5), 50 + k, Math.max(1, k >> 1), 1, lt(c, .3)); } } for (let i = 0; i < 6; i++) { b(14 + i * 10, 40, 1, 4, '#a87c50'); for (let k = 0; k < 4; k++) b(13 + i * 10 - (k & 1), 43 + k * 2, 3, 2, i & 1 ? '#c8402c' : '#e8dcc0'); } };
const clothGoods = (g, b) => { for (let i = 0; i < 5; i++) { const x = 13 + i * 12, c = ['#d8504a', '#3f8a94', '#e8b84a', '#7a5aa8', '#4a9a6a'][i]; b(x, 40, 9, 17, c); b(x, 40, 9, 2, lt(c, .4)); for (let y = 45; y < 56; y += 4) { b(x, y, 9, 1, '#fff0c8'); b(x + 2, y + 1, 2, 1, '#fff0c8'); b(x + 6, y + 1, 2, 1, '#fff0c8'); } } for (let i = 0; i < 4; i++) { const x = 9 + i * 17, c = ['#c8402c', '#f2e2c0', '#2f7a8a', '#e8a04a'][i]; for (const k of [0, 1]) { b(x, 61 - k * 4, 14, 4, k ? lt(c, .2) : c); b(x, 61 - k * 4, 14, 1, lt(c, .5)); } } };
const foodGoods = (g, b) => { oval(g, 24, 58, 13, 6, '#8a94a4'); oval(g, 24, 56, 13, 6, '#d4dce4'); oval(g, 24, 55, 11, 4, '#c8803c'); for (let i = 0; i < 18; i++) b(15 + hash(i, 5) * 18 | 0, 52 + hash(i, 6) * 6 | 0, 2, 1, ['#f2d47a', '#7a4a2c', '#f6ead0', '#d8402c'][i & 3]); for (const [i, c] of [[0, '#c02848'], [1, '#d8e08a'], [2, '#f0a040']]) { const x = 43 + i * 11; b(x, 45, 9, 16, '#eef6f8'); b(x + 1, 48, 7, 12, c); b(x + 1, 48, 2, 12, lt(c, .5)); b(x + 1, 43, 7, 2, '#c8983c'); } };
function stopArt() {
  const g = sheet(72, 78), b = (...q) => box(g, ...q); for (const x of [9, 60]) { b(x, 26, 4, 46, '#8a5a3c'); b(x, 26, 1, 46, '#c89a68'); } b(14, 34, 46, 22, '#f2dcb0'); b(14, 34, 46, 1, '#fff6dc'); for (let i = 0; i < 4; i++) carve(g, ['sun', 'bird', 'water', 'cat'][i], 17 + i * 11, 38, i & 1 ? '#3f8a94' : '#d8704a'); slab(g, 15, 54, 44, 8, 5, '#3f7a84', '#6ab0b4'); for (const x of [18, 53]) b(x, 66, 3, 6, '#4a3040');
  for (let y = 0; y < 20; y++) for (let x = 0; x < 68; x++) { const n = hash(x >> 1, y >> 2), c = '#d8b068'; if (y > 16 && n > .6) continue; b(2 + x, 5 + y, 1, 1, y < 2 ? '#fff0b8' : (x + y) % 7 === 0 ? dk(c, .24) : n > .7 ? lt(c, .3) : n < .2 ? dk(c, .14) : c); } b(10, 22, 52, 13, '#2a5a78'); b(10, 22, 52, 1, '#7ab4d0'); sign(g, 'AIRPORT', 36, 25, '#ffffff'); return finish(g, .05, .12);
}

/* ---------- Trees, animals and boats ---------- */

// A date palm: a tall trunk with a pattern of old leaf bases, long arching leaves, and dates hanging in bunches
function datePalm(seed, H = 118) {
  const W = 104, g = sheet(W, H), cx = 52, cy = 36, lean = Math.sin(seed * 2.4) * 7, X = i => cx + Math.round(Math.sin(i / (H - 44) * 1.57) * lean); oval(g, cx + Math.round(lean), H - 6, 15, 4, '#c09a5c');
  for (let i = 0; i < H - 42; i++) { const w = 7 + (i > H - 54 ? (i - H + 54) >> 1 : 0), x = X(i) - (w >> 1), y = cy + i; for (let k = 0; k < w; k++) b1(x + k, y, (k + (i >> 1)) % 4 === 0 || (k - (i >> 1) + 200) % 4 === 0 ? '#6e4c38' : k < 2 ? '#cfa274' : k > w - 3 ? '#8a6248' : '#ae8258'); }
  function b1(x, y, c) { box(g, x, y, 1, 1, c); }
  const T = [['#c8dc78', '#94bc54', '#64964a', '#3f6e48', '#2a4c40'], ['#b4d480', '#7cb05c', '#508a50', '#32644a', '#24463e']][seed & 1];
  const leaf = (a, len, back) => { const ca = Math.cos(a), sa = Math.sin(a); for (let i = 2; i < len; i++) { const t = i / len, x = cx + ca * i, y = cy + sa * i * .7 + t * t * 24 - Math.sin(t * 2.6) * 9, l = Math.sin(Math.min(1, t * 1.15 + .12) * 3.05) * 9 + 1; for (const d of [-1, 1]) for (let m = 0; m < l; m++) if ((i + (d > 0 ? 1 : 0)) % 3 !== 2 || m < 2) b1(Math.round(x + ca * m * .8 - sa * d * m * .5), Math.round(y + m * .55 * (d > 0 ? 1 : .2) - (d < 0 ? m * .45 : 0)), T[Math.min(4, (back ? 2 : 1) + (d > 0 ? 1 : 0) + (m > l - 3 ? 1 : 0) - (d < 0 && m < 3 ? 1 : 0))]); box(g, Math.round(x), Math.round(y), 2, 1, T[back ? 2 : 0]); } };
  for (const a of [-1.57, -2.2, -.94, -2.75, -.4]) leaf(a, 36, 1); for (const [x, y] of [[-8, 5], [6, 6], [-1, 8]]) for (let k = 0; k < 11; k++) { const n = hash(k, seed + x); box(g, cx + x + (n * 6 | 0), cy + y + k, 2, 2, n > .6 ? '#e88a3a' : '#b4502c'); } for (const a of [3.2, -.06, 2.75, .4, 2.2, .95]) leaf(a, 40, 0); leaf(1.5, 22, 0);
  return finish(g, .03, .08);
}
const reedArt = seed => { const g = sheet(46, 44); oval(g, 23, 39, 18, 3, '#6c9448'); for (let i = 0; i < 17; i++) { const x = 6 + i * 2 + hash(i, seed) * 2 | 0, h = 18 + hash(i, seed + 1) * 18 | 0, bend = (hash(i, seed + 2) - .5) * 8, c = i % 3 ? '#6ca04c' : '#94c060'; for (let k = 0; k < h; k++) box(g, Math.round(x + bend * (k / h) ** 2), 39 - k, 1, 1, c); const X = Math.round(x + bend), Y = 39 - h; if (i % 2) for (let a = 0; a < 7; a++) { const q = a / 6 * 3.14; for (let r = 0; r < 5; r++) box(g, Math.round(X + Math.cos(q) * r), Math.round(Y - Math.sin(q) * r), 1, 1, a & 1 ? '#c8d878' : '#88b04c'); } } return finish(g, 0, .06, .6); };
// Camels: standing, walking or sitting. f is the frame of the walk, and of the slow chewing.
function camelArt(pose, f = 0, saddle = 0) {
  const g = sheet(84, 80), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c), T = ['#f0cc92', '#dcae72', '#c08c58', '#94664a'], sit = pose === 'sit', Y = sit ? 21 : 0, st = pose === 'walk' ? [0, 1, 0, -1][f] : 0;
  oval(g, 38, 74, sit ? 30 : 26, 4, '#b8925c');
  if (!sit) for (const [x, s, d] of [[20, -1, 1], [50, 1, 1], [25, 1, 0], [55, -1, 0]]) { const k = st * s * 3, C = d ? T[3] : T[1]; for (let i = 0; i < 28; i++) { const q = i / 28, w = i < 9 ? 7 - i * .3 : i === 13 || i === 14 ? 5 : 4; b(x + k * q - (i < 9 ? 1 : 0), 45 + i - (st && s * st > 0 && i > 22 ? 1 : 0), w, 1, C); if (!d) b(x + k * q - (i < 9 ? 1 : 0), 45 + i, 1, 1, T[0]); } b(x + k - 1, 72, 7, 3, d ? '#6a4a3e' : T[3]); }
  // body with one hump
  for (let y = 0; y < 34; y++) for (let x = 0; x < 58; x++) { const hump = ((x - 26) / 13) ** 2 + ((y - 12) / 13) ** 2 < 1, body = ((x - 29) / 28) ** 2 + ((y - 22) / 11) ** 2 < 1; if (hump || body) b(10 + x, 16 + Y + y, 1, 1, hash(x, y) > .94 ? T[2] : y < 8 || x < 10 && y < 18 ? T[0] : y < 23 ? T[1] : T[2]); }
  if (sit) { b(14, 63, 30, 9, T[1]); b(14, 63, 30, 1, T[0]); b(14, 70, 30, 2, T[3]); b(46, 62, 20, 9, T[1]); b(46, 62, 20, 1, T[0]); b(46, 69, 20, 2, T[3]); }
  // neck and head, chewing
  for (let i = 0; i < 30; i++) { const t = i / 30, x = 60 + Math.sin(t * 2.2) * 9, y = 40 - t * 27 + Math.sin(t * 3.14) * 6; b(x - 4 + t * 1, y + Y, 9 - t * 3, 5, T[1]); b(x - 4 + t, y + Y, 2, 5, T[0]); b(x + 3 - t * 1.5, y + Y, 2, 5, T[2]); }
  const chew = pose !== 'walk' && f & 1; b(64, 7 + Y, 12, 8, T[1]); b(64, 7 + Y, 12, 2, T[0]); b(74, 9 + Y, 6, 6, T[1]); b(74, 9 + Y, 6, 1, T[0]); b(75, 14 + Y + (chew ? 1 : 0), 5, 2, T[2]); b(78, 11 + Y, 1, 1, T[3]); b(70, 9 + Y, 3, 2, OUT); b(69, 8 + Y, 4, 1, T[3]); b(63, 4 + Y, 3, 4, T[2]); b(64, 5 + Y, 1, 2, T[3]); b(8, 34 + Y, 2, 13, T[2]); b(7, 46 + Y, 3, 5, T[3]);
  if (saddle) { const R = '#c8343c'; for (let y = 0; y < 22; y++) { const w = 13 + y * .3; b(36 - w, 17 + Y + y, w * 2, 1, y % 7 < 2 ? '#f2c14a' : y % 7 < 4 ? '#2f7a8a' : R); } for (let i = 0; i < 9; i++) { b(18 + i * 4, 39 + Y, 2, 4, ['#f2c14a', '#ffffff', '#2f7a8a'][i % 3]); } b(27, 13 + Y, 18, 6, '#8a4a34'); b(27, 13 + Y, 18, 2, '#d88a5a'); b(26, 9 + Y, 3, 7, '#8a4a34'); b(43, 9 + Y, 3, 7, '#8a4a34'); for (let i = 0; i < 4; i++) b(66 + i * 3, 15 + Y, 2, 2, ['#f2c14a', '#2f7a8a', R, '#ffffff'][i]); }
  return finish(g, .05, .1);
}
// An egret: white, thin, and in no hurry
function egretArt(f) { const g = sheet(24, 32), b = (...a) => box(g, ...a), n = f & 1; oval(g, 10, 29, 6, 2, '#7c9c5088'); b(8, 21, 1, 8, '#3a3444'); b(12, 21, 1, 8, '#3a3444'); oval(g, 9, 18, 6, 4, '#e4eef4'); oval(g, 9, 17, 6, 3, '#ffffff'); b(1, 18, 4, 2, '#d0dce8'); for (let i = 0; i < 12; i++) b(13 + [0, 1, 1, 1, 0, 0, 0, 1, 1, 2, 2, 2][i], 16 - i + n, 3, 1, '#ffffff'); b(14, 3 + n, 5, 3, '#ffffff'); b(19, 4 + n, 4, 1, '#f2b03a'); b(17, 4 + n, 1, 1, OUT); return finish(g, 0, .08, .76); }
// A felucca: a wooden boat with one tall slanted sail. f makes the cloth breathe, k is its size.
const feluccas = {};
const feluccaArt = (f = 0, k = 1, col = 0) => feluccas[[f, k, col]] ||= (() => {
  const g = sheet(92, 112), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c), P = ['#3f8a94', '#c8504a', '#e0a03a'][col];
  // mast, then the sail, one long edge along a slanted yard
  b(37, 26, 3, 62, '#6a4430'); b(37, 26, 1, 62, '#b88458');
  for (let y = 0; y < 76; y++) { const t = y / 76, x0 = 62 - t * 50, x1 = 62 + Math.sin(t * 3.0) * (11 + f * 1.6) + t * 12; for (let x = Math.round(x0); x < x1; x++) { const u = (x - x0) / (x1 - x0); b(x, 5 + y, 1, 1, (u * 7 | 0) !== ((u - .06) * 7 | 0) && u > .1 ? '#dccfbc' : u < .5 ? '#fffaf0' : u < .8 ? '#f2e6d4' : '#dfcfbe'); } b(x0 - 2, 5 + y, 3, 1, '#6a4430'); b(x0 - 2, 5 + y, 1, 1, '#b88458'); } for (const [x, y] of [[44, 46], [56, 64]]) { b(x, y, 7, 6, P); b(x, y, 7, 1, lt(P, .4)); }
  // the hull, seen a little from above, with a bench and a cushion
  for (let y = 0; y < 17; y++) { const w = y < 5 ? 34 + y * .5 : 37 - (y - 5) * 1.3; for (let i = Math.round(-w); i < w; i++) { const up = Math.abs(i) > 24 ? (Math.abs(i) - 24) * .45 : 0; b(42 + i, 86 + y - up, 1, 2, y < 5 ? y < 1 || Math.abs(i) > w - 3 ? '#f0d0a0' : '#9a6844' : y < 9 ? '#ffffff' : y < 11 ? P : y < 15 ? '#5a94ac' : '#2f5a74'); } } b(20, 87, 14, 4, P); b(20, 87, 14, 1, lt(P, .4)); b(48, 87, 12, 3, '#e8b84a');
  const full = finish(g, .03, .1); if (k === 1) return onWater(g, 42, 102, 52, f); const s = sheet(Math.ceil(92 * k), Math.ceil(112 * k)); onWater(g, 42, 102, 52, f); s.imageSmoothingEnabled = true; s.drawImage(full, 0, 0, 92 * k, 112 * k); return s.canvas;
})();
function quayArt() { const [, , W, L] = QUAY, g = sheet(W + 4, L + 14), b = (...a) => box(g, ...a); for (let y = 0; y < L; y += 6) { const c = ['#c89a68', '#b88858', '#d4a874'][y / 6 % 3 | 0]; b(2, y, W, 5, c); b(2, y, W, 1, lt(c, .35)); b(2, y + 5, W, 1, '#5a3c34'); b(5, y + 2, 1, 1, '#6a4434'); b(W - 3, y + 2, 1, 1, '#6a4434'); } b(2, L, W, 5, '#8a6044'); for (const x of [2, W - 4]) for (const y of [14, L - 8]) { b(x, y - 6, 6, 18, '#7a5238'); b(x, y - 6, 6, 3, '#d4a874'); b(x, y - 6, 1, 18, '#a87850'); } return g.canvas; }
// Hot-air balloons, far away over the desert
const balloonArt = k => { const g = sheet(34, 48), b = (...a) => box(g, ...a), C = [['#e0504a', '#ffd75a'], ['#3f8ac8', '#ffffff'], ['#e8803a', '#7a4a9a']][k]; for (let y = 0; y < 34; y++) { const w = y < 20 ? 15 * Math.sqrt(1 - ((y - 15) / 16) ** 2) : 14.2 - (y - 20) * .72; for (let i = Math.round(-w); i < w; i++) { const u = i / w, s = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 1.57) * 2.2) & 1, c = C[s]; b(17 + i, 2 + y, 1, 1, y > 14 && y < 18 ? C[1 - s] : u < -.4 ? lt(c, .35) : u < .4 ? c : dk(c, .22)); } } b(13, 36, 1, 4, '#5a4440'); b(20, 36, 1, 4, '#5a4440'); b(13, 40, 8, 5, '#a87850'); b(13, 40, 8, 1, '#e0b080'); return finish(g, .04, .1); };
const egyptFlag = g => { box(g, 0, 0, 21, 4, '#d0342c'); box(g, 0, 4, 21, 5, '#fbf8f4'); box(g, 0, 9, 21, 4, '#2a2632'); box(g, 9, 5, 3, 3, '#d8a83a'); };
const pennant = (a, c) => g => { for (let i = 0; i < 24; i++) { const h = Math.max(2, 9 - (i * .3 | 0)); box(g, i, (9 - h) >> 1, 1, h, i % 8 < 4 ? a : c); } };

/* ---------- The place itself ---------- */

// Nothing may grow out over the water. This moves a spot back until there is solid ground all round it: up from the front bank, or left from the side one
const ashore = (x, y, half = 22, room = 10) => { if (onIsle(x, y)) return [x, y]; for (let n = 0; n < 300; n++) { let dry = 1; for (let d = -half; d <= half; d += 2) if (y > nileBank(x + d) - room || inSpring(x + d, y, 7) || inSpring(x + d, y - 6, 7)) dry = 0; if (dry) break; if (x > 1430) x -= 2; else y--; } return [x, y]; };
const EG_PALMS = [[22, 634, 0, 112], [496, 652, 0, 118], [560, 648, 1, 100], [716, 644, 0, 120], [772, 636, 1, 100], [1172, 640, 0, 112], [1570, 548, 0, 108], [1612, 500, 1, 96], [1712, 348, 1, 78], [1772, 678, 1, 96], [1812, 684, 0, 84], [1562, 306, 1, 84], [786, 536, 0, 92], [974, 536, 1, 92]].map(([x, y, s, h]) => [...ashore(x, y), s, h]);
const EG_REEDS = [[540, 652, 3], [832, 652, 5], [1522, 604, 7], [1640, 462, 9], [1766, 690, 6], [1820, 688, 8], [1040, 650, 2], [1330, 652, 10]].map(([x, y, s]) => [...ashore(x, y, 20, 5), s]);
// [x, foot, width, height, kind, colours]
const EG_HOUSES = [[34, 552, 58, 62, 0, 4], [206, 546, 62, 60, 1, 2], [274, 554, 66, 62, 2, 5], [346, 546, 60, 58, 3, 3], [418, 552, 68, 42, 4, 6], [1040, 606, 68, 56, 5, 0], [1116, 604, 66, 56, 6, 2]];
const STALLS = [[96, 610], [204, 612], [312, 610], [414, 612]], GATE = [1280, 440], RAMS = [0, 1, 2].flatMap(i => [[GATE[0] - 54, 530 + i * 36, 1], [GATE[0] + 54, 530 + i * 36, -1]]), SQUARE = [880, 434], GARDEN = [880, 548, 118, 50];
const EG_LAMPS = [[150, 612], [364, 616], [668, 606], [740, 486], [1022, 486], [1142, 520], [1424, 512]];
// Rocks the wind has shaped: [kind, x, foot, colours]. The small ones lie about everywhere
const EG_ROCKS = [['mesa', 1470, 214, 1], ['spires', 1566, 212, 1], ['arch', 1682, 226, 2], ['mushroom', 1604, 250, 0], ['heap', 24, 402, 0], ['heap', 1478, 440, 2], ['stone', 706, 582, 0], ['stone', 1530, 288, 1]];
const EG_TREES = [['acacia', 620, 584, 3], ['acacia', 1062, 384, 5], ['dead', 714, 330, 4], ['pear', 664, 392, 1], ['pear', 1452, 400, 2], ['pear', 578, 604, 3], ['pear', 1104, 420, 4], ['acacia', 1476, 340, 7]];
const EG_POTS = [[462, 566, 0], [476, 572, 1], [990, 610, 2], [1002, 614, 0], [1568, 370, 1], [150, 566, 2]];
function egyptPlace() {
  const r = { id: 'egypt', name: 'Egypt', w: EW, h: EH, exit: null, props: [], smoke: [], windows: [], steam: [], things: [], folk: [] };
  r.mw = EW >> 1; r.mh = EH >> 1; r.walls = new Uint8Array(r.mw * r.mh);
  const wide = { mushroom: 24, arch: 58, spires: 40, mesa: 56, heap: 26, stone: 10 }, near = [[0, 0, EW, 212], [0, 0, 1140, 236], [74, 260, 356, 74], [0, 300, 74, 58], [384, 250, 276, 52], [620, 230, 142, 46], [430, 398, 116, 58], [474, 352, 138, 66], [390, 318, 262, 20], [390, 318, 12, 96], [0, 458, 384, 94], [384, 468, 72, 84], [56, 410, 138, 60], ...STALLS.map(([x, y]) => [x - 38, y - 24, 76, 20]),
    [SQUARE[0] - 146, 248, 296, 184], [804, 453, 60, 17], [SQUARE[0] - 14, 520, 30, 26], [1006, 540, 80, 64], [1084, 540, 64, 62], [1000, 180, 176, 58], [GATE[0] - 140, 202, 280, 232], ...[-108, -58, 58, 108].map(d => [GATE[0] + d - 21, 440, 42, 11]), [GATE[0] - 164, 450, 26, 12], [GATE[0] + 138, 450, 26, 12], ...RAMS.map(([x, y]) => [x - 22, y - 14, 44, 10]), [650, 460, 60, 10],
    ...EG_ROCKS.map(([k, x, y]) => [x - wide[k], y - 16, wide[k] * 2, 15]), ...EG_TREES.map(([k, x, y]) => k === 'pear' ? [x - 9, y - 8, 18, 6] : [x - 7, y - 9, 12, 6]), ...EG_POTS.map(([x, y]) => [x - 8, y - 7, 16, 6]), [1484, 356, 72, 18], [1664, 262, 70, 14], [1576, 388, 28, 9], [1420, 236, 150, 26], [GATE[0] - 119, 474, 80, 14], [GATE[0] + 39, 474, 80, 14],
    ...EG_PALMS.map(([x, y, s]) => [x + Math.sin(s * 2.4) * 7 - 4, y - 8, 8, 5]), ...EG_LAMPS.map(([x, y]) => [x - 4, y - 5, 8, 4]), [316, 402, 52, 10], [240, 414, 44, 9]];
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) { const x = i * 2 + 1, y = j * 2 + 1; r.walls[j * r.mw + i] = x < 12 || onIsle(x, y, 9) || inSpring(x, y, 5) || x > EW - 12 || inNile(x, y, 6) && !(onQuay(x, y) && x > QUAY[0] + 6 && x < QUAY[0] + QUAY[2] - 6 && y < QUAY[1] + QUAY[3] - 8) || near.some(([a, b, w, h]) => w && x > a - 5 && x < a + w + 5 && y > b - 1 && y < b + h + 1) ? 1 : 0; }
  r.solid = [];
  r.things.push({ id: 'pyramid', x: 227, y: 334, h: 40, label: 'Go inside the pyramid', hit: [90, 110, 410, 350], spot: { x: 227, y: 348 } },
    { id: 'sphinx', x: 500, y: 456, h: 46, label: 'Take a photo with the sphinx', hit: [428, 290, 614, 466], spot: { x: 500, y: 472 } },
    { id: 'masjid', x: 1106, y: 262, h: 30, label: 'Look up at the masjids', hit: [1010, 60, 1426, 236], spot: { x: 1106, y: 268 } },
    { id: 'oldmuseum', x: SQUARE[0], y: 432, h: 62, label: 'Go into the museum', hit: [744, 280, 1016, 440], spot: { x: SQUARE[0], y: 446 } },
    { id: 'temple', x: GATE[0], y: 438, h: 70, label: 'Go into the temple', hit: [GATE[0] - 138, 206, GATE[0] + 138, 444], spot: { x: GATE[0], y: 446 } },
    { id: 'camp', x: 1590, y: 396, h: 34, label: 'Sit by the fire', hit: [1478, 300, 1612, 402], spot: { x: 1590, y: 410 } },
    { id: 'souk', x: STALLS[0][0], y: STALLS[0][1], h: 70, label: 'Bargain for a souvenir', hit: [54, 530, 138, 614], spot: { x: STALLS[0][0], y: 622 } },
    { id: 'spices', x: STALLS[1][0], y: STALLS[1][1], h: 70, label: 'Smell the spices', hit: [162, 532, 246, 616], spot: { x: STALLS[1][0], y: 624 } },
    { id: 'cloth', x: STALLS[2][0], y: STALLS[2][1], h: 70, label: 'Look at the scarves', hit: [270, 530, 354, 614], spot: { x: STALLS[2][0], y: 622 } },
    { id: 'koshari', x: STALLS[3][0], y: STALLS[3][1], h: 70, label: 'Eat something', hit: [372, 532, 456, 616], spot: { x: STALLS[3][0], y: 624 } },
    { id: 'camel', x: 342, y: 410, h: 62, label: 'Say hello to the camel', hit: [302, 340, 386, 416], spot: { x: 342, y: 424 } },
    { id: 'felucca', x: 640, y: 676, h: 34, label: 'Go sailing', hit: [622, 600, 750, 716], spot: { x: 640, y: 672 } },
    { id: 'minibus', x: 680, y: 470, h: 66, label: 'Fly home', hit: [644, 396, 716, 474], spot: { x: 680, y: 484 } });
  r.folk.push({ id: 'nour', name: 'Nour', extra: 1, x: 276, y: 358, h: 37 }, { id: 'omar', name: 'Omar', extra: 1, x: 414, y: 446, h: 33 }, { id: 'mariam', name: 'Mariam', extra: 1, x: 258, y: 626, h: 37 }, { id: 'hassan', name: 'Hassan', extra: 1, x: 604, y: 636, h: 38 }, { id: 'salem', name: 'Salem', extra: 1, x: 1548, y: 406, h: 38 });
  return r;
}
const EG_POOLS = [[0, 630, 1460, EH - 630], [1460, 290, 280, EH - 290], [1740, 184, EW - 1740, EH - 184], [SPRING[0] - 44, SPRING[1] - 20, 88, 40]];
// Boats sail up and down the river, smaller where it is further away. Each lane is a list of [x, y].
const NILE_LANES = [[[-70, 758], [1400, 758], [1590, 664], [1710, 500], [1796, 340], [1950, 262]], [[1950, 330], [1840, 392], [1760, 540], [1650, 700], [1460, 792], [-70, 792]]];
const laneAt = (L, far) => { for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], n = Math.hypot(c - a, d - b); if (far <= n) return [a + (c - a) * far / n, b + (d - b) * far / n]; far -= n; } return null; };
const sailSize = y => Math.round((.42 + .58 * Math.min(1, Math.max(0, y - 230) / 420)) * 12) / 12;
const nileFish = [[180, 700, 0], [430, 734, 1], [1100, 716, 2], [1700, 730, 2], [1800, 590, 0]].map(([x, y, k], i) => ({ x, y, k, v: 10 + i * 3, hx: x, pals: Array.from({ length: 5 }, (_, n) => [hash(n, i + 80) * 44 - 22 | 0, hash(n, i + 90) * 22 - 11 | 0, n * 1.7]) }));
function nileSwim(g, cx, cy, t) {
  fishPics ||= [['#5f8fc0', '#a9d4ea', 12], ['#f0a03a', '#fff0c0', 11], ['#a0b8c8', '#e4eef4', 13]].map(([a, b, n]) => [fish(0, a, b, n), fish(1, a, b, n)]); g.globalAlpha = .75;
  for (const s of nileFish) for (const [dx, dy, q] of s.pals) { const x = Math.round(s.x + dx + Math.sin(t * .8 + q) * 5) - cx, y = Math.round(s.y + dy + Math.sin(t * 1.1 + q) * 4) - cy; g.save(); g.translate(x, y); if (s.v < 0) g.scale(-1, 1); g.drawImage(fishPics[s.k][Math.floor(t * 5 + q) & 1], -9, -5); g.restore(); }
  g.globalAlpha = 1;
}
const egFlock = Array.from({ length: 6 }, (_, i) => ({ dx: -Math.abs(i - 2) * 15, dy: (i - 2) * 11, q: i * .6 })), egLead = { x: 200, y: 520 };   // white birds flying low over the river, in a V
function paintEgypt(place) {
  if (place.floor) return place;   // coming back a second time: it is all still here
  const shore = Array.from({ length: EW }, (_, x) => nileBank(x));
  const S = EG, g = sheet(EW, EH), b = (...a) => box(g, ...a); Object.assign(place, { sky: {}, land: {}, S, high: 190, sun: [1200, 120], moon: [1130, 44], pools: EG_POOLS, swim: nileSwim });
  place.clouds = [[200, 46, 150, 21, 'streak'], [720, 38, 140, 22, 'wisp'], [1120, 52, 130, 23, 'streak'], [470, 60, 110, 24, 'wisp'], [900, 84, 90, 25, 'torn'], [60, 92, 100, 26, 'bank'], [1420, 74, 130, 27, 'wisp'], [1300, 100, 90, 28, 'torn'], [1600, 48, 140, 29, 'streak']].map(([x, y, w, k, kind]) => ({ x, y, w, kind, pace: ({ streak: 1.4, wisp: 1.7 })[kind] || 3, pics: {}, k }));
  // dunes, one behind the other, each with a sharp crest: lit on the left, in shadow on the right
  const dunes = (base, high, wide, seed, lit, dim, x0 = 0, x1 = EW) => { for (let x = x0; x < x1; x++) { const u = x / wide + seed, k = Math.floor(u), f = u - k, crest = .56 + hash(k, seed) * .2, H = high * (.55 + hash(k, seed + 1) * .45), h = Math.round(4 + H * (f < crest ? Math.sin(f / crest * 1.57) ** 1.6 : ((1 - f) / (1 - crest)) ** 1.3)), y = base - h; b(x, y, 1, h, f < crest ? lit : dim); b(x, y, 1, 1, lt(f < crest ? lit : dim, .35)); } };
  farLands(g, 186); dunes(192, 9, 150, 8, '#ecca96', '#d8ae78');
  // sand everywhere, in long soft ripples
  b(0, 186, EW, EH - 186, S.sand); for (let y = 186; y < EH; y += 1) for (let x = 0; x < EW; x += 3) { if (y > shore[x] + 6) continue; const wave = Math.sin(y * .62 + Math.sin(x * .021) * 3.2 + haze(x * .012, y * .02, 41) * 9), v = haze(x * .014, y * .03, 42); if (wave > .86 && v > .4) b(x, y, 3, 1, dk(S.sand, .1)); else if (wave < -.9 && v > .4) b(x, y, 3, 1, lt(S.sand, .4)); else if (v < .27) b(x, y, 3, 1, lt(S.sand, .16)); else if (v > .74) b(x, y, 3, 1, mix(S.sand, S.dune, .55)); }
  for (let i = 0; i < 560; i++) { const x = hash(i, 431) * EW | 0, y = 196 + hash(i, 432) * (EH - 200) | 0; b(x, y, 2 + (i & 1), 2, i % 3 ? '#c8a070' : '#b48a60'); b(x, y, 2, 1, '#f6e2b8'); }
  // green fields along the river, cut into plots by little water channels, and ending all at once where the desert starts
  for (let x = 0; x < EW; x += 2) for (let y = 184; y < Math.min(EH, shore[x]); y += 2) {
    const d = shore[x] - y; if (d > 130) continue; const side = x > 1460 ? 1 : 0, t = Math.max(0, Math.min(1, (x - 1400) / 170)), wide = (34 + haze(x * .03, 1, 51) * 14) * (1 - t) + (62 + haze(x * .02, 1, 51) * 26) * Math.max(.35, Math.min(1.3, 1.5 - (x - 1460) / 330)) * t; if (d > wide) continue; if (!side && x < 454 && y < 634 || !side && x > 606 && x < 676) continue;
    const n = hash(x, y), row = side ? (y + x * .8 | 0) % 8 : y % 7; b(x, y, 2, 2, row < 2 ? S.blade : n > .84 ? '#a8cc68' : n < .1 ? '#5c8c44' : S.grass);
  }
  // paved squares and paths, laid with big worn slabs
  const paved = (x, y, w, h, c = '#e2c08c') => { b(x, y, w, h, c); for (let j = 0, r = 0; j < h; j += 11, r++) { b(x, y + j, w, 1, dk(c, .14)); for (let i = (r & 1) * 10; i < w; i += 21) { b(x + i, y + j, 1, Math.min(11, h - j), dk(c, .14)); const n = hash(i + x, j + y); if (n > .66) b(x + i + 1, y + j + 1, Math.min(20, w - i - 1), Math.min(10, h - j - 1), n > .84 ? lt(c, .2) : dk(c, .05)); } } for (let i = 0; i < w * h / 130; i++) { const k = hash(i, x + y); if (k < .5) b(x + hash(i, x) * (w - 4) | 0, y + hash(i, y) * (h - 1) | 0, 4, 1, '#ecd09a'); } };
  // long soft shadows, away from the sun
  const shadow3 = (x0, y0, x1, y1, tx, ty) => { g.fillStyle = '#9a643c38'; const top = Math.min(y0, ty), end = Math.max(y0, y1, ty); for (let y = top; y <= end; y++) { const X = []; for (const [a, c, d, e] of [[x0, y0, x1, y1], [x1, y1, tx, ty], [tx, ty, x0, y0]]) if ((c <= y) !== (e <= y)) X.push(a + (d - a) * (y - c) / (e - c)); if (X.length > 1) g.fillRect(Math.round(Math.min(...X)), y, Math.round(Math.abs(X[0] - X[1])), 1); } };
  shadow3(376, 338, 424, 314, 520, 362); shadow3(624, 306, 662, 286, 742, 322); shadow3(742, 276, 764, 265, 812, 286); shadow3(66, 352, 78, 346, 104, 360);
  // roads of packed earth: they bend, they all join up, and they have a darker edge where the sand begins
  const roads = [[[[227, 350], [220, 392], [266, 432], [350, 432], [424, 460], [500, 474], [590, 484], [680, 500], [790, 486], [880, 476], [990, 484], [1090, 512], [1180, 552], [1240, 604]], 13], [[[680, 500], [684, 548], [650, 590], [640, 632]], 13], [[[540, 480], [520, 520], [500, 574], [452, 606]], 12], [[[880, 476], [876, 510]], 14], [[[790, 486], [750, 530], [766, 590], [836, 618], [930, 618], [1000, 624], [1100, 620], [1190, 612], [1240, 604]], 11], [[[990, 484], [1010, 524], [996, 580], [960, 612]], 10], [[[640, 620], [720, 606], [766, 590]], 10], [[[1280, 600], [1340, 578], [1430, 548], [1500, 486], [1530, 430], [1590, 416]], 11], [[[1530, 430], [1566, 370], [1560, 328]], 9]];
  const road = []; for (const [pts, w] of roads) for (let k = 0; k < pts.length - 1; k++) { const P = [pts[k - 1] || pts[k], pts[k], pts[k + 1], pts[k + 2] || pts[k + 1]], n = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) / 3 | 0; for (let q = 0; q <= n; q++) { const t = q / n, c = [0, 1].map(d => .5 * (2 * P[1][d] + (P[2][d] - P[0][d]) * t + (2 * P[0][d] - 5 * P[1][d] + 4 * P[2][d] - P[3][d]) * t * t + (3 * P[1][d] - P[0][d] - 3 * P[2][d] + P[3][d]) * t ** 3)); road.push([c[0], c[1], w + (haze(c[0] * .06, c[1] * .06, 44) - .5) * 7]); } }
  for (const [more, c] of [[2, '#c4955e'], [1, '#d2a469'], [0, S.path]]) for (const [x, y, w] of road) oval(g, Math.round(x), Math.round(y), Math.round(w + more), Math.round(w * .74 + more), c);
  road.forEach(([x, y, w], i) => { if (i % 2) return; const q = (hash(i, 441) - .5) * w * 1.5, d = (hash(i, 442) - .5) * w; b(Math.round(x + q), Math.round(y + d), 4 + (i & 3), 1, i % 3 ? '#cfa771' : '#ecd0a0'); if (i % 14 === 0) { b(Math.round(x + q), Math.round(y + d) + 3, 3, 2, '#b88a5c'); b(Math.round(x + q), Math.round(y + d) + 3, 2, 1, '#f2dcb0'); } });
  paved(0, 552, 470, 82, '#dcb888'); paved(GATE[0] - 34, 440, 68, 162); paved(GATE[0] - 168, 440, 336, 26, '#e6c694'); paved(183, 337, 88, 22, '#e2c08c'); paved(642, 468, 76, 24); paved(606, 610, 70, 26, '#dcb888'); paved(SQUARE[0] - 160, 430, 320, 34, '#ead0a0');
  // the sphinx lies in a sunken court, cut out of the rock. You see its back wall and the edge on the left
  { const [x, y, w, h] = [400, 318, 250, 138]; b(x, y, w, h, '#dcb47c'); for (let i = 0; i < 260; i++) b(x + 6 + hash(i, 451) * (w - 12) | 0, y + 22 + hash(i, 452) * (h - 24) | 0, 5, 1, i % 3 ? '#cda068' : '#ecca94'); for (let i = 0; i < w; i++) { const t = Math.round(haze(i * .06, 3, 45) * 3); b(x + i, y - 3 + t, 1, 3, '#f8e2b0'); for (let k = 0; k < 17 - t; k++) b(x + i, y + t + k, 1, 1, k === 5 || k === 11 || (i + (k > 5 ? 7 : 0) + (k > 11 ? 5 : 0)) % 17 === 0 ? '#8e6444' : k < 5 ? '#c4945e' : k < 11 ? '#b48250' : '#a47448'); } b(x, y + 16, w, 5, '#a0704844'); for (let k = 0; k < h; k++) { const t = Math.round(haze(k * .08, 5, 46) * 2); b(x - 4 + t, y + k - 2, 5, 1, '#f8e2b0'); b(x + 1 + t, y + k, 7, 1, k % 9 === 8 ? '#8e6444' : '#b48250'); b(x + 8 + t, y + k, 5, 1, '#a0704844'); b(x + w - t, y + k - 2, 3, 1, '#f2d8a4'); } }
  // a round garden in front of the museum, with beds of grass, clipped bushes and a ring path
  { const [x, y, a, c] = GARDEN; oval(g, x, y + 2, a + 3, c + 3, '#a87c58'); oval(g, x, y, a + 3, c + 3, '#f2dcb0'); oval(g, x, y, a, c, S.grass); for (let i = 0; i < 700; i++) { const q = hash(i, 461) * 6.283, d = Math.sqrt(hash(i, 462)) * .96, X = Math.round(x + Math.cos(q) * a * d), Y = Math.round(y + Math.sin(q) * c * d); b(X, Y, 2, 1, i % 3 ? S.blade : '#a8cc68'); if (i % 9 === 0) b(X, Y - 1, 2, 2, ['#f08aa0', '#ffe27a', '#ffffff', '#e0604a'][i % 4]); } oval(g, x, y, 60, 26, '#c89a68'); oval(g, x, y - 1, 60, 26, '#e6c694'); oval(g, x, y, 42, 17, '#dcb888'); for (const [X, Y, w, h] of [[x - 11, y - c - 3, 22, 34], [x - 11, y + 18, 22, c - 14], [x - a - 3, y - 7, a - 50, 13], [x + 52, y - 7, a - 48, 13]]) { b(X - 1, Y, w + 2, h, '#c89a68'); b(X, Y, w, h, '#e6c694'); for (let i = 0; i < w * h / 40; i++) b(X + 1 + hash(i, X) * (w - 5) | 0, Y + 1 + hash(i, Y) * (h - 2) | 0, 4, 1, '#d2ac78'); } }
  // the river: a hole in the land that the moving water shows through, with a muddy bank
  for (let x = 0; x < EW; x++) for (let y = 184, top = -1, bank = nileBank(x), by = Math.abs(x - SPRING[0]) < 60; y <= EH; y++) { const wet = y < EH && (y > bank && (x < 1740 || y > 214) && !onIsle(x, y) && inNile(x, y) || by && Math.abs(y - SPRING[1]) < 30 && inSpring(x, y)); if (wet && top < 0) top = y; else if (!wet && top >= 0) { g.clearRect(x, top, 1, y - top); top = -1; } }   // one whole strip at a time
  // the spring at the camp, with a green edge
  for (let y = SPRING[1] - 26; y < SPRING[1] + 28; y++) for (let x = SPRING[0] - 56; x < SPRING[0] + 56; x++) { if (inSpring(x, y)) { if (!inSpring(x, y - 1)) b(x, y, 1, 3, '#a8794c'); else if (!inSpring(x, y - 4)) b(x, y, 1, 1, '#17606e88'); } else if (inSpring(x, y, 3)) b(x, y, 1, 1, '#f2dcb0'); else if (inSpring(x, y, 12) && hash(x >> 1, y) > .3) b(x, y, 1, 1, hash(x, y) > .7 ? '#a8cc68' : hash(x, y) < .3 ? S.blade : S.grass); }
  for (let x = 0; x < EW; x++) { const y = Math.round(nileBank(x)); if (y < 206 && x > 1760) continue; for (let k = 0; k < 7; k++) { const wall = x < 470 || x > 604 && x < 680; b(x, y + k, 1, 1, wall ? k < 2 ? '#f2dcb0' : (x + (k >> 1 & 1) * 5) % 10 === 0 || k === 4 ? '#a47c58' : '#cda478' : k < 2 ? '#c89a64' : k < 5 ? x % 7 === 1 ? '#a8794c' : '#8e6242' : '#6a4a3a'); } b(x, y + 7, 1, 2, '#17606e88'); if (!(x < 470 || x > 604 && x < 680) && hash(x, 37) > .7 && x < 1750) b(x, y - 4, 1, 8, hash(x, 38) > .5 ? '#8cb850' : '#5c8c44'); }
  // the other side of the river, far away in the corner, with bushes along the horizon
  for (let x = 1670; x < EW; x++) { const y = Math.round(x < 1746 ? 186 + (x - 1670) / 76 * 22 : farBank(x)), tall = Math.min(1, (x - 1670) / 70), h = Math.round((5 + haze(x * .05, 1, 61) * 9 + haze(x * .2, 2, 61) * 3) * tall); b(x, 188, 1, Math.max(0, y - 188), S.grass); for (let k = 190; k < y - 2; k += 4) if (hash(x, k) > .5) b(x, k, 1, 2, S.blade); if (x > 1760) { b(x, y - 2, 1, 3, '#a8794c'); b(x, y + 1, 1, 2, '#17606e88'); } b(x, 191 - h, 1, h, S.shrub[1]); b(x, 191 - h, 1, Math.min(h, 3), S.shrub[0]); }
  // the island: grass on top and a muddy edge where it meets the water
  for (let x = ISLE[0] - 70; x < ISLE[0] + 70; x++) for (let y = ISLE[1] - 30; y < ISLE[1] + 34; y++) if (onIsle(x, y)) { const n = hash(x >> 1, y >> 1); b(x, y, 1, 1, n > .82 ? '#a8cc68' : n < .2 ? S.blade : S.grass); } else if (onIsle(x, y - 6)) { const k = [1, 2, 3, 4, 5, 6].find(k => onIsle(x, y - k)); b(x, y, 1, 1, k < 2 ? '#c89a64' : k < 5 ? x % 7 === 1 ? '#a8794c' : '#8e6242' : '#17606e'); }
  const birds = []; place.floor = g.canvas; place.props = []; const put = (img, x, y, o) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, fps: 3, x, y, ...o }; place.props.push(p); return p; };
  const dry = (a, c) => !place.walls[(c >> 1) * place.mw + (a >> 1)], fly = (art, x, y, foot) => put(art, x + art[0].width / 2 - 2, y + art[0].height - 7, { fps: 9, z: foot + .5 - (y + art[0].height - 7) });
  const lit = (c, x, y, o) => put(c, x, y, { glow: c.glow, halo: c.halo, ...o });
  // the city behind the temple: a hazy row at the back, the fortress on its hill, the great masjid, and houses in front. Then the pyramids, from the furthest to the nearest
  lit(cairoArt(800, 5), 1130, 206, { z: -170 }); lit(cairoArt(330, 23, 1), 896, 234, { z: -150 }); lit(cairoArt(300, 11, 1), 1330, 230, { z: -150 }); lit(shrink(cairoFlats(48, 5, 4), .8), 1012, 238, { z: -90 }); lit(shrink(cairoFlats(56, 5, 8), .8), 800, 238, { z: -92 }); lit(shrink(cairoFlats(44, 6, 0), .8), 934, 236, { z: -92 }); lit(shrink(masjidArt(), .5), 868, 242, { z: -91 }); put(citadelArt(), 1106, 236, { z: -110 }); lit(shrink(grandMasjidArt(), .66), 1306, 268, { z: -120 }); lit(shrink(cairoFlats(52, 6, 3), .8), 1206, 246, { z: -90 }); lit(shrink(cairoFlats(46, 5, 7), .8), 1408, 244, { z: -90 });
  put(pyramidArt(74, 92, 3), 690, 276, { z: -30 }); put(pyramidArt(142, 178, 2, { cap: .26 }), 520, 306, { z: -20 }); put(pyramidArt(174, 216, 1, { door: 1, gold: 1 }), 250, 338, { z: -6 }); put(pyramidArt(38, 46, 5), 40, 352, {}); put(sphinxArt(), 530, 488, { z: -36 });
  // the temple, with its flags, stone kings and needles, and two black jackals to welcome you
  put(gateArt(), GATE[0], 442, { z: -4, glow: [[GATE_W / 2 - 17, 161, 34, 69]], halo: [[44, 192], [112, 192], [180, 192], [248, 192], [146, 202]] }); const wave = [pennant('#d8433f', '#f6e6c4'), pennant('#2f7a94', '#f6e6c4')].map(p => wavingFlag(24, 9, p));
  [-134, -33, 29, 130].forEach((dx, i) => { const h = 196, p = sheet(5, h); box(p, 1, 3, 3, h - 3, '#7a5238'); box(p, 1, 3, 1, h - 3, '#c89a68'); box(p, 0, 0, 5, 4, '#f2c14a'); put(p.canvas, GATE[0] + dx, 440, { z: -2 }); const w = wave[i & 1]; fly([...w.slice(i * 3 % 8), ...w.slice(0, i * 3 % 8)], GATE[0] + dx + 2, 440 - h - 2, 439); });
  for (const s of [-108, -58, 58, 108]) put(seatedKingArt(), GATE[0] + s, 452, {}); for (const s of [-151, 151]) put(obeliskArt(), GATE[0] + s, 464, {}); RAMS.forEach(([x, y, way]) => put(way > 0 ? ramArt() : flip(ramArt()), x, y, {})); put(guardArt(1), GATE[0] - 79, 490, {}); put(guardArt(0), GATE[0] + 79, 490, {});
  // the square with the wide museum and the garden, then the town and the market
  lit(grandMuseumArt(), SQUARE[0], SQUARE[1], {}); put(hangingNeedleArt(), 834, 472, {}); put([0, 1, 2, 3].map(basinArt), GARDEN[0], GARDEN[1] + 8, { fps: 7 }); for (const [x, y, k] of [[808, 522, 2], [952, 522, 5], [806, 580, 7], [954, 580, 3], [842, 596, 4], [918, 596, 8]]) put(bush(['#5f9a4a', '#74a850', '#4f8a4a'][k % 3], k, k & 1 ? '#f08aa0' : ''), x, y, {}); for (const x of [832, 928]) put(bench(), x, 512, {});
  lit(masjidArt(), 116, 548, { z: -8 }); EG_HOUSES.forEach(([x, y, w, h, k, c]) => lit(mudHouseArt(w, h, k, c), x, y)); EG_POTS.forEach(([x, y, k]) => put(potArt(k), x, y, {}));
  [[['#7a4aa0', '#f2c14a'], lampGoods], [['#d8504a', '#fbf0dc'], spiceGoods], [['#2f8a94', '#fbf0dc'], clothGoods], [['#e8a03a', '#fbf0dc'], foodGoods]].forEach(([[a, c], goods], i) => put(soukStall(a, c, goods), STALLS[i][0], STALLS[i][1], { glow: [[8, 38, 68, i ? 16 : 26]], halo: [[24, 48], [60, 48]] }));
  EG_LAMPS.forEach(([x, y]) => put(lampPostArt(), x, y, { glow: [[9, 6, 9, 12]], halo: [[13, 12]] })); put(stopArt(), 680, 472, { glow: [[10, 22, 52, 13]], halo: [[36, 30]] }); fly(wavingFlag(21, 13, egyptFlag), 716, 398, 474); { const p = sheet(4, 80); box(p, 1, 0, 2, 80, '#d8dce4'); box(p, 0, 0, 4, 2, '#f2c14a'); put(p.canvas, 716, 474, {}); }
  // the desert: a camp by a spring, rocks, and the few trees that manage out here
  put(tentArt(0), 1520, 376, { glow: [[36, 30, 24, 35]], halo: [[48, 50]] }); put(tentArt(1), 1698, 280, { z: -4 }); put([0, 1, 2, 3].map(campfireArt), 1590, 398, { fps: 8, glow: [[8, 4, 22, 22]], halo: [[19, 14], [19, 18]] }); put(ruinArt(), 1492, 266, {});
  EG_ROCKS.forEach(([k, x, y, c]) => put(rockArt(k, c), x, y, {})); EG_TREES.forEach(([k, x, y, s]) => put(k === 'acacia' ? acaciaArt(s) : k === 'dead' ? deadTreeArt(s) : pearCactusArt(s), x, y, k === 'acacia' ? { sway: 1 } : {}));
  EG_PALMS.forEach(([x, y, s, h]) => put(datePalm(s, h), x, y, { sway: 1 })); for (const [x, y, s] of EG_REEDS) put(reedArt(s), x, y, {});
  // the landing, with a boat tied up beside it
  put(quayArt(), QUAY[0] + QUAY[2] / 2, QUAY[1] + QUAY[3] + 12, { z: -200 }); put([feluccaArt(0), feluccaArt(1), feluccaArt(2), feluccaArt(1)], 704, 710, { fps: 2, bob: 1, z: -40 });
  // camels, cats and white birds
  put([camelArt('stand', 0, 1), camelArt('stand', 1, 1)], 342, 412, { fps: 1.6 }); put([camelArt('sit', 0), camelArt('sit', 1)], 262, 424, { fps: 1.2, flip: true });
  for (const [x, y] of [[806, 640], [1594, 524], [528, 642], [1690, 392], [1100, 640]].map(([x, y]) => ashore(x, y, 12, 6))) birds.push(put([egretArt(0), egretArt(1)], x, y, { roams: 1, fps: .7, hops: 1, hx: x, hy: y, tx: x, ty: y, r: 24, v: 9, rest: hash(x, y) * 5, turn: hash(y, x) * 5, ok: dry }));
  place.cats = [[160, 628, '#f0a04a', '#c87838'], [572, 560, '#6a6478', '#4a4458']].map(([x, y, a, c]) => { const f = [0, 1, 2, 3, 4, 5].map(i => cat(i, a, c)); return put(f, x, y, { roams: 1, fps: 2, set: f, hx: x, hy: y, tx: x, ty: y, r: 46, v: 16, rest: hash(x, y) * 4, ok: dry }); }); place.birds = birds;
  // a line of camels crossing the far dunes, balloons, and boats on the river
  const small = (im, k) => { const s = sheet(Math.ceil(im.width * k), Math.ceil(im.height * k)); s.imageSmoothingEnabled = true; s.drawImage(im, 0, 0, im.width * k, im.height * k); return s.canvas; }, step = [0, 1, 2, 3].map(f => small(camelArt('walk', f, 1), .3));
  place.caravan = [0, 1, 2, 3].map(i => put([...step.slice(i), ...step.slice(0, i)], 330 + i * 25, 196, { roams: 1, fps: 4, z: -120 }));
  place.balloons = [[560, 92, 0, 1], [820, 66, 1, .72], [150, 74, 2, .6], [1380, 84, 0, .8]].map(([x, y, k, s]) => put(small(balloonArt(k), s), x, y, { roams: 1, z: -400, hy: y, v: 1.6 + s * 1.4 }));
  place.fleet = [[0, 460, 0], [0, 1500, 1], [1, 330, 2], [1, 1330, 0], [1, 900, 3]].map(([lane, far, col], i) => put(feluccaArt(0, 1, col % 3), -400, 700, { roams: 1, lane, far, col, z: -300, v: col > 2 ? 17 : 24 + i * 3 })); sailOn(place, 0, 0); return place;
}
function sailOn(place, dt, t) {
  for (const p of place.fleet) {
    p.far += p.v * dt * (p.k || 1); let at = laneAt(NILE_LANES[p.lane], p.far); if (!at) { p.far = 0; at = NILE_LANES[p.lane][0]; }
    p.k = sailSize(at[1]); p.flip = p.lane === 1; p.x = at[0]; p.y = at[1]; p.img = p.col > 2 ? bargeArt(Math.floor(t * 3) & 3, p.k) : feluccaArt([0, 1, 2, 1][Math.floor(t * 2 + p.col) & 3], p.k, p.col);
  }
}
// Every frame while you are there
function egyptMove(place, dt, t, people, calm2) {
  if (calm2) return;
  for (const p of place.birds) { const was = p.moving; amble(p, dt); if (!p.moving && (was || (p.turn -= dt) < 0)) { if (!was) p.flip = !p.flip; p.turn = 3 + Math.random() * 5; } }
  for (const c of place.cats) { amble(c, dt); c.fps = c.moving ? 9 : 0; }
  for (const c of place.caravan) { c.x += 5 * dt; if (c.x > 800) c.x -= 860; } for (const p of place.balloons) { p.x += p.v * dt; p.y = p.hy + Math.sin(t * .4 + p.hy) * 3; if (p.x > EW + 40) p.x = -40; }
  for (const s of nileFish) { s.x += s.v * dt; if (Math.abs(s.x - s.hx) > 70) s.v = -Math.sign(s.x - s.hx) * Math.abs(s.v); } sailOn(place, dt, t);
  egLead.x += 40 * dt; if (egLead.x > EW + 120) { egLead.x = -120; egLead.y = 420 + Math.random() * 300; }
}
// White birds over the river, and sand blown along the ground when it is breezy
let egWings = null;
function egyptAir(g, cx, cy, vw, vh, t, { raining, dark }) {
  egWings ||= [gull(0), gull(1), gull(2)]; g.save(); g.beginPath(); g.rect(-cx, 0, EW, vh); g.clip();
  for (const b of egFlock) { const x = Math.round(egLead.x + b.dx) - cx, y = Math.round(egLead.y + b.dy) - cy; box(g, x - 7, y + 24, 12, 2, '#16335a2a'); g.drawImage(egWings[Math.floor(t * 5 + b.q * 2) % 4 % 3], x - 14, y - 40); }
  if (raining) for (let i = 0; i < 64; i++) { const span = EW + 200, v = 90 + i % 7 * 22, far = 26 + hash(i, 74) * 60 | 0, x = Math.round((hash(i, 71) * span + t * v) % span - 100 - cx), y0 = 210 + hash(i, 72) * (EH - 220), y = Math.round(y0 + Math.sin(t * 1.4 + i) * 5 - cy); if (x > vw || x + far < 0 || y < -4 || y > vh || y0 > nileBank(x + cx) - 4 && x + cx > -1) continue; g.globalAlpha = .6 + hash(i, 73) * .4; for (let k = 0; k < far; k += 2) if (hash(k, i) > .25) { const Y = y + Math.round(Math.sin(k * .12 + t * 3 + i) * 2); box(g, x + k, Y, 2, 1, dark > .5 ? '#b4acd0' : '#fffaea'); if (k % 6 === 0) box(g, x + k, Y + 1, 2, 1, dark > .5 ? '#6a6290' : '#c89a62'); } }
  g.restore();
}

/* ---------- Passport stamps ---------- */

const EG_INK = { pyramid: '#c8742c', symbols: '#2f6a9c', nile: '#2a8478', souk: '#a03a6c' }, egStamps = {};
const egStamp = id => egStamps[id] ||= (() => {
  const g = sheet(72, 72), ink = EG_INK[id], b = (x, y, w, h) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), ink), cut = (x, y, w, h) => g.clearRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  const disc = (cx, cy, r, f) => { for (let y = Math.ceil(-r); y <= r; y++) { const l = Math.round(Math.sqrt(r * r - y * y)); f(cx - l, cy + y, l * 2, 1); } }, card = (o, r, f, p = o) => { for (let y = p; y < 72 - p; y++) { const k = Math.min(y - p, 71 - p - y), i = k < r ? Math.round(r - Math.sqrt(r * r - (r - k - .5) ** 2)) : 0; f(o + i, y, 72 - o * 2 - i * 2, 1); } }, word = (t, y) => { cut(36 - t.length * 3 - 3, y - 2, t.length * 6 + 5, 11); sign(g, t, 36, y, ink); };
  ({
    // a triangle would lose its corners, so: a diamond, with the pyramids, the sun and a camel's footprints
    pyramid() {
      const dia = (r, f) => { for (let y = -r; y <= r; y++) { const w = Math.min(34, (r - Math.abs(y)) * 1.7 + 3); f(36 - w, 36 + y, w * 2, 1); } }; dia(35, b); dia(32, cut); dia(30, b); dia(29, cut); disc(47, 21, 5, b); const pyr = (cx, base, h, k) => { for (let y = 0; y < h; y++) { const w = y * k; b(cx - w, base - h + y, w + 1, 1); for (let x = 1; x < w; x++) if ((x + y) % 3 === 0) b(cx + x, base - h + y, 1, 1); b(cx + w, base - h + y, 1, 1); if (y % 4 === 3) cut(cx - w + 1, base - h + y, w - 1, 1); } };
      pyr(26, 46, 25, .72); pyr(45, 46, 15, .8); b(8, 46, 56, 1); for (let x = 12; x < 60; x += 5) b(x, 48 + (x % 2), 2, 1); word('PYRAMIDS', 53);
    },
    // a tall rounded name frame, the way kings wrote their names, with a bar at the foot
    symbols() { card(12, 16, b, 1); card(14, 14, cut, 3); card(17, 12, b, 6); card(18, 11, cut, 7); b(8, 67, 56, 4); SIGNS_EG.eye[2]((x, y, w, h) => b(23 + x * 2, 11 + y * 2, w * 2, h * 2)); carve(g, 'ankh', 22, 40, ink); carve(g, 'bird', 37, 40, ink); word('TEMPLE', 56); },
    // a round one with rope around it: a felucca under a big sun
    nile() {
      disc(36, 36, 35, b); disc(36, 36, 33, cut); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; b(36 + Math.cos(a) * 31.4 - 1, 36 + Math.sin(a) * 31.4 - 1, 2, 2); } disc(24, 22, 6, b); b(35, 16, 1, 28); for (let y = 0; y < 27; y++) { const l = 44 - y * .8, r = 44 + Math.sin(y / 27 * 3) * 5 + y * .28; b(l, 13 + y, 1, 1); if (y % 5 !== 4) b(l + 2, 13 + y, r - l - 2, 1); }
      for (let y = 0; y < 6; y++) b(18 + y * 1.5, 43 + y, 38 - y * 3, 1); cut(20, 45, 34, 1); for (let r = 0; r < 2; r++) for (let x = 10; x < 62; x++) if ((x - 36) ** 2 + (15 + r * 4) ** 2 < 830) b(x, 51 + r * 4 + Math.round(Math.sin(x * .8 + r * 2)), 1, 1); word('NILE', 57);
    },
    // a pointed arch, with lamps hanging in it
    souk() {
      const arch = (o, f) => { for (let y = o; y < 72 - o; y++) { const k = y - o, w = k < 26 - o * .4 ? (34 - o) * Math.min(1, (k / (26 - o * .4)) ** .55) : 34 - o; f(36 - w, y, w * 2, 1); } }; arch(1, b); arch(3, cut); arch(5, b); arch(6, cut); const lamp = (x, y, k) => { b(x, 8 + Math.abs(x - 36) * .5, 1, y - 8 - Math.abs(x - 36) * .5); b(x - 2 * k, y, 4 * k + 1, 1); for (let i = 0; i < 9 * k; i++) { const w = Math.sin((i + 1) / (9 * k + 1) * 3.14) * 4.4 * k; b(x - w, y + 1 + i, w * 2 + 1, 1); } for (const q of [-2, 0, 2]) cut(x + q * k, y + 3 * k, 1, 4 * k); b(x - 1, y + 9 * k + 1, 3, 1); b(x, y + 9 * k + 2, 1, 3); }; lamp(36, 18, 1.6); lamp(19, 30, 1); lamp(53, 30, 1); for (let x = 12; x < 60; x += 6) { b(x, 48, 3, 3); b(x + 3, 45, 3, 3); } word('SOUK', 56);
    },
  })[id]();
  for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) if (haze(x * .14, y * .14, 43) > .72 && hash(x + 11, y + id.length) > .74) cut(x, y, 1, 1);
  return g.canvas;
})();

/* ---------- Inside the pyramid: a maze by torchlight ---------- */

const MAZE_T = 24, MAZE_W = 19, MAZE_H = 15;                                               // tile size, and how many across and down
// A new maze every time. Odd tiles are rooms, the ones between are walls or gaps. The treasure room is the furthest place from the door.
function makeMaze() {
  const W = Array.from({ length: MAZE_H }, () => new Uint8Array(MAZE_W).fill(1)), start = [9, 13], pick = n => Math.random() * n | 0, room = [pick(2) ? 1 : 15, 1], inRoom = (x, y) => x >= room[0] && x <= room[0] + 2 && y >= room[1] && y <= room[1] + 2, ways = [[0, -2], [0, 2], [-2, 0], [2, 0]];
  W[start[1]][start[0]] = 0; const stack = [start]; while (stack.length) { const [x, y] = stack[stack.length - 1], next = ways.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a > 0 && b > 0 && a < MAZE_W - 1 && b < MAZE_H - 1 && W[b][a] && !inRoom(a, b)); if (!next.length) { stack.pop(); continue; } const [a, b] = next[pick(next.length)]; W[b][a] = 0; W[(y + b) / 2][(x + a) / 2] = 0; stack.push([a, b]); }
  // a few extra gaps, so there is more than one way round
  for (let i = 0; i < 5; i++) { const x = 1 + pick(MAZE_W - 2), y = 1 + pick(MAZE_H - 2); if (W[y][x] && (x + y) % 2 && ![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => inRoom(x + a, y + b)) && (x % 2 ? !W[y - 1][x] && !W[y + 1]?.[x] : !W[y][x - 1] && !W[y][x + 1])) W[y][x] = 0; }
  const M = { W, room }, far = flood(M, ...start), doors = []; for (let y = room[1]; y < room[1] + 3; y++) for (let x = room[0]; x < room[0] + 3; x++) W[y][x] = 0;
  for (const [x, y, a, b] of [[room[0], 4, room[0], 5], [room[0] + 2, 4, room[0] + 2, 5], room[0] === 1 ? [4, 1, 5, 1] : [14, 1, 13, 1], room[0] === 1 ? [4, 3, 5, 3] : [14, 3, 13, 3]]) doors.push([far[b][a], x, y]);
  doors.sort((p, q) => q[0] - p[0]); W[doors[0][2]][doors[0][1]] = 0; M.goal = [room[0] + 1, 2]; M.home = flood(M, ...M.goal);
  Object.assign(M, { x: start[0] * MAZE_T + 12, y: start[1] * MAZE_T + 17, dir: 'u', flip: false, step: 0, moving: false, lamps: [], hint: 0, won: 0, keys: {}, aim: null });
  // lamps on walls that face you, never too close together
  for (let y = 1; y < MAZE_H - 1; y++) for (let x = 1; x < MAZE_W - 1; x++) if (W[y][x] && !W[y + 1][x] && !inRoom(x, y + 1) && M.lamps.every(l => Math.abs(l.i - x) + Math.abs(l.j - y) > 3) && hash(x * 7 + room[0], y) > .3) M.lamps.push({ i: x, j: y, x: x * MAZE_T + 12, y: y * MAZE_T + 14, lit: 0 });
  M.pic = mazePic(M); return M;
}
// How many steps every tile is from one place
function flood(M, x, y) { const D = Array.from({ length: MAZE_H }, () => Array(MAZE_W).fill(-1)), q = [[x, y]]; D[y][x] = 0; while (q.length) { const [a, b] = q.shift(); for (const [c, d] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (M.W[b + d]?.[a + c] === 0 && D[b + d][a + c] < 0) { D[b + d][a + c] = D[b][a] + 1; q.push([a + c, b + d]); } } return D; }
function mazePic(M) {
  const g = sheet(MAZE_W * MAZE_T, MAZE_H * MAZE_T), b = (...a) => box(g, ...a), C = '#d0a068';
  for (let j = 0; j < MAZE_H; j++) for (let i = 0; i < MAZE_W; i++) {
    const x = i * MAZE_T, y = j * MAZE_T, n = hash(i, j + 500), gold = i >= M.room[0] && i < M.room[0] + 3 && j >= M.room[1] && j < M.room[1] + 3;
    if (!M.W[j][i]) { const F = gold ? '#e0b060' : '#b08a5e'; b(x, y, MAZE_T, MAZE_T, F); for (let k = 0; k < 9; k++) b(x + hash(k, i * 31 + j) * 21 | 0, y + hash(k, j * 37 + i) * 22 | 0, 3, 1, k & 1 ? lt(F, .22) : dk(F, .16)); b(x, y, MAZE_T, 1, dk(F, .14)); if ((i + j) & 1) b(x, y, 1, MAZE_T, dk(F, .14)); if (M.W[j - 1]?.[i]) b(x, y, MAZE_T, 5, '#2a1a2855'); if (M.W[j][i - 1]) b(x, y, 3, MAZE_T, '#2a1a2833'); continue; }
    // walls have a flat top, and a front with blocks and carvings where you can see it
    b(x, y, MAZE_T, MAZE_T, '#7a5844'); for (let k = 0; k < 5; k++) b(x + hash(k, i * 11 + j) * 20 | 0, y + hash(k, j * 13 + i) * 20 | 0, 4, 1, k & 1 ? '#8a6850' : '#684a3c');
    if (j < MAZE_H - 1 && !M.W[j + 1][i]) { b(x, y + 6, MAZE_T, MAZE_T - 6, C); b(x, y + 5, MAZE_T, 2, '#fbe2ae'); for (const [q, o] of [[12, 0], [18, 8]]) { b(x, y + q, MAZE_T, 1, dk(C, .22)); b(x + 5 + o, y + q - 5, 1, 5, dk(C, .22)); b(x + 17 - (o >> 1), y + q, 1, 5, dk(C, .22)); } b(x, y + MAZE_T - 1, MAZE_T, 1, dk(C, .45)); if (n > .62 && !M.lamps.some(l => l.i === i && l.j === j)) { b(x + 4, y + 8, 16, 15, lt(C, .16)); carve(g, SIGN_IDS[(i * 5 + j * 3) & 7], x + 6, y + 9, ['#a8503c', '#2f6a84', '#6a4a3a'][(i + j) % 3]); } } else if (j < MAZE_H - 1) b(x, y + MAZE_T - 1, MAZE_T, 1, '#6a4c3c');
  }
  // the way out is a patch of daylight at the bottom
  for (let k = 0; k < 14; k++) b(9 * MAZE_T + 2, 14 * MAZE_T + 10 + k, 20, 1, mix('#b08a5e', '#fff6d8', k / 14)); b(9 * MAZE_T, 14 * MAZE_T + 8, 2, 16, '#5a4038'); b(10 * MAZE_T - 2, 14 * MAZE_T + 8, 2, 16, '#5a4038');
  return g.canvas;
}
// The treasure: a golden cat on a stone box, with pots and coins
const goldCat = () => { const g = sheet(68, 62), b = (...a) => box(g, ...a), G = '#f2b83a'; slab(g, 14, 40, 40, 9, 10, '#a87850', '#e0b478'); for (let i = 0; i < 3; i++) carve(g, ['eye', 'cat', 'sun'][i], 15 + i * 13, 47, '#7a4a3a'); for (let y = 0; y < 24; y++) { const w = 5 + y * .24; b(Math.round(34 - w), 20 + y, Math.round(w * 2), 1, y % 6 === 5 ? '#d8962c' : G); b(Math.round(34 - w), 20 + y, 3, 1, '#fff0a0'); } oval(g, 34, 14, 8, 7, G); oval(g, 32, 12, 5, 4, '#ffd968'); for (const s of [-8, 4]) { b(34 + s, 3, 4, 6, G); b(34 + s, 3, 1, 6, '#fff0a0'); } b(29, 13, 3, 2, '#2a6a5a'); b(36, 13, 3, 2, '#2a6a5a'); b(33, 17, 2, 1, '#a8602c'); b(28, 21, 13, 3, '#2f7a94'); b(28, 21, 13, 1, '#7ad0d8'); b(33, 24, 3, 3, '#d8433f'); b(41, 38, 9, 3, G); for (const [x, y, c] of [[4, 46, '#c8683c'], [56, 45, '#3f8a94']]) { oval(g, x + 4, y + 5, 5, 6, c); b(x + 2, y - 3, 5, 3, lt(c, .3)); b(x + 1, y + 3, 7, 1, '#f2d47a'); } for (let i = 0; i < 22; i++) { const x = 6 + hash(i, 5) * 54 | 0, y = 55 + hash(i, 6) * 5 | 0; b(x, y, 3, 2, G); b(x, y, 2, 1, '#fff0a0'); } return finish(g, .06, .14); };
let treasure = null, gloom = null;
// Walk while a key, an arrow button or a finger asks for it. Returns 'lamp' or 'found' when something happens.
function walkMaze(M, dt) {
  let dx = (M.keys.r ? 1 : 0) - (M.keys.l ? 1 : 0), dy = (M.keys.d ? 1 : 0) - (M.keys.u ? 1 : 0); if (M.aim && !dx && !dy) { [dx, dy] = M.aim; if (Math.abs(dx) > Math.abs(dy) * 2.2) dy = 0; else if (Math.abs(dy) > Math.abs(dx) * 2.2) dx = 0; }
  const d = Math.hypot(dx, dy); M.moving = d > 0 && !M.won; if (!M.moving) return; const go = 78 * Math.min(dt, .05), open = (x, y) => [[-7, -5], [7, -5], [-7, 4], [7, 4]].every(([a, b]) => M.W[(y + b) / MAZE_T | 0]?.[(x + a) / MAZE_T | 0] === 0);
  dx = dx / d * go; dy = dy / d * go; const X = M.x, Y = M.y, mid = v => (Math.floor(v / MAZE_T) + .5) * MAZE_T; if (open(M.x + dx, M.y)) M.x += dx; else if (dx && !dy) { const q = mid(M.y) + 2 - M.y; if (M.W[M.y / MAZE_T | 0][(M.x + Math.sign(dx) * 14) / MAZE_T | 0] === 0 && Math.abs(q) > .5) M.y += Math.sign(q) * Math.min(go, Math.abs(q)); }
  if (open(M.x, M.y + dy)) M.y += dy; else if (dy && !dx) { const q = mid(M.x) - M.x; if (M.W[(M.y + Math.sign(dy) * 14) / MAZE_T | 0]?.[M.x / MAZE_T | 0] === 0 && Math.abs(q) > .5) M.x += Math.sign(q) * Math.min(go, Math.abs(q)); }
  M.dir = Math.abs(dx) > Math.abs(dy) ? 'r' : dy < 0 ? 'u' : 'd'; M.flip = dx < 0; M.moving = X !== M.x || Y !== M.y; if (M.moving) M.step += dt * 8;
  if (M.x > M.room[0] * MAZE_T && M.x < (M.room[0] + 3) * MAZE_T && M.y > MAZE_T && M.y < 4 * MAZE_T) { M.won = 1; return 'found'; }
  for (const l of M.lamps) if (!l.lit && Math.hypot(l.x - M.x, l.y + 12 - M.y) < 30) { l.lit = 1; return 'lamp'; }
}
function drawMaze(g, M, you, pet, t) {
  const W = MAZE_W * MAZE_T, H = MAZE_H * MAZE_T, cx = Math.round(Math.max(0, Math.min(W - 240, M.x - 120))), cy = Math.round(Math.max(0, Math.min(H - 190, M.y - 104))); g.drawImage(M.pic, -cx, -cy); treasure ||= goldCat();
  const put = []; put.push([M.goal[1] * MAZE_T + 14, () => g.drawImage(treasure, M.goal[0] * MAZE_T + 12 - 34 - cx, M.goal[1] * MAZE_T + 20 - 62 - cy)]);
  // footprints that show the way for a little while
  if (M.hint > t) { let [x, y] = [M.x / MAZE_T | 0, M.y / MAZE_T | 0]; for (let k = 0; k < 9; k++) { const n = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => M.home[b]?.[a] >= 0 && M.home[b][a] < M.home[y][x]); if (!n) break; [x, y] = n; const X = x * MAZE_T + 12 - cx, Y = y * MAZE_T + 12 - cy; g.globalAlpha = 1 - k * .09; box(g, X - 4, Y - 2, 3, 5, '#ffe45a'); box(g, X + 2, Y + 1, 3, 5, '#ffe45a'); g.globalAlpha = 1; } }
  for (const l of M.lamps) { const x = l.x - cx, y = l.y - cy, f = t ? Math.floor(t * 9 + l.i) % 3 : 0; box(g, x - 1, y, 3, 6, '#5a3a30'); box(g, x - 2, y - 2, 5, 3, '#c8983c'); if (l.lit) { box(g, x - 2, y - 7, 5, 5, '#ff8a2a'); box(g, x - 1, y - 9 - (f & 1), 3, 6, '#ffb83a'); box(g, x + (f === 2 ? 1 : 0), y - 6, 1, 4, '#fff6c0'); } }
  put.push([M.y, () => { const X = Math.round(M.x) - cx, Y = Math.round(M.y) - cy; oval(g, X, Y + 1, 8, 3, '#1c102855'); g.save(); g.translate(X, 0); if (M.flip && M.dir === 'r') g.scale(-1, 1); g.drawImage(you, -(you.width >> 1), Y - you.height + 3); if (M.dir !== 'u') { box(g, 9, Y - 20, 2, 9, '#6a4430'); box(g, 8, Y - 25, 4, 5, '#ff9a3a'); box(g, 9, Y - 27, 2, 5, '#ffe27a'); } else { box(g, 9, Y - 23, 2, 6, '#6a4430'); box(g, 8, Y - 28, 4, 5, '#ff9a3a'); box(g, 9, Y - 30, 2, 5, '#ffe27a'); } g.restore(); }]);
  put.sort((a, b) => a[0] - b[0]).forEach(p => p[1]());
  // everything the torch and the lamps do not reach stays dark
  gloom ||= sheet(240, 190); const d = gloom; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, 240, 190); d.globalAlpha = .97; box(d, 0, 0, 240, 190, '#120a20'); d.globalCompositeOperation = 'destination-out'; const f = t ? Math.sin(t * 11) + Math.sin(t * 7.3) : 0, glow = (x, y, r) => { for (let i = 0; i < 9; i++) { const k = 1.12 - i * .085; d.globalAlpha = i === 8 ? 1 : .1 + i * .05; oval(d, Math.round(x), Math.round(y), Math.round(r * k), Math.round(r * k * .9), '#000'); } };
  glow(M.x - cx, M.y - 10 - cy, (M.won ? 420 : 64) + f); for (const l of M.lamps) if (l.lit) glow(l.x - cx, l.y + 4 - cy, 42 + f); d.globalAlpha = .5; oval(d, 9 * MAZE_T + 12 - cx, 14 * MAZE_T + 14 - cy, 26, 20, '#000'); d.globalAlpha = 1; g.drawImage(d.canvas, 0, 0);
  g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .3; oval(g, Math.round(M.x - cx), Math.round(M.y - 10 - cy), 56, 50, '#ffb04a'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
ZOOMS.maze = { items: [], back(g) { box(g, 0, 0, 240, 190, '#120a20'); } };

/* ---------- Inside the temple: find the pairs ---------- */

const WALL_COLS = 4, slabAt = i => [30 + (i % WALL_COLS) * 47, 24 + (i / WALL_COLS | 0) * 47];
const dealSigns = () => { const six = mixUp(SIGN_IDS).slice(0, 6); return mixUp([...six, ...six]).map(id => ({ id, up: 0, turn: 0, done: 0 })); };
const SIGN_INK = { ankh: '#c8402c', eye: '#2f6a9c', beetle: '#2a8478', bird: '#7a4aa0', lotus: '#c83a78', sun: '#d8862a', water: '#2f8ab0', cat: '#5a4038' };
ZOOMS.symbols = { items: [], back(g) {
  const b = (...a) => box(g, ...a), C = '#d8ac74'; b(0, 0, 240, 190, C); for (let y = 0, r = 0; y < 190; y += 12, r++) { b(0, y, 240, 1, dk(C, .16)); for (let x = (r & 1) * 14; x < 240; x += 28) { b(x, y, 1, 12, dk(C, .16)); if (hash(x, r) > .6) b(x + 1, y + 1, 27, 11, hash(x, r) > .8 ? lt(C, .14) : dk(C, .05)); } }
  for (const x of [0, 218]) { b(x, 0, 22, 190, '#e6bc82'); b(x, 0, 5, 190, '#fbe2ae'); b(x + 17, 0, 5, 190, '#b08458'); for (const [y, c] of [[14, '#2f8a94'], [20, '#d8604a'], [26, '#e8b84a'], [160, '#e8b84a'], [166, '#d8604a'], [172, '#2f8a94']]) { b(x, y, 22, 5, c); b(x, y, 5, 5, lt(c, .3)); b(x + 17, y, 5, 5, dk(c, .3)); } for (let r = 0; r < 6; r++) carve(g, SIGN_IDS[(r * 3 + (x ? 2 : 0)) & 7], x + 5, 38 + r * 20, '#a87048'); }
  b(22, 0, 196, 14, '#2f6a84'); for (let i = 0; i < 26; i++) { const x = 25 + i * 7.5 | 0; b(x + 1, 4, 1, 5, '#ffd75a'); b(x - 1, 6, 5, 1, '#ffd75a'); } b(22, 14, 196, 2, '#f2c14a'); b(22, 168, 196, 22, '#8a6048'); for (let x = 22; x < 218; x += 30) b(x, 168, 1, 22, '#6a4638'); b(22, 168, 196, 2, '#c89a68');
} };
function drawSigns(g, cards, hot, t) {
  cards.forEach((c, i) => {
    const [x, y] = slabAt(i), w = Math.max(2, Math.round(42 * Math.abs(Math.cos(c.turn * Math.PI)))), X = x + 21 - (w >> 1), open = c.turn > .5, F = open ? '#fff0cc' : '#c08c58'; box(g, X + 2, y + 3, w, 42, '#2a1a2844'); box(g, X - 1, y - 1, w + 2, 44, hot === i && !c.done ? '#ffd75a' : '#5a3c34'); box(g, X, y, w, 42, F); box(g, X, y, w, 2, lt(F, .5)); box(g, X, y + 39, w, 3, dk(F, .22)); if (w < 26) return;
    if (open) { if (c.done) { box(g, X, y, w, 42, '#ffe08a'); box(g, X, y, w, 2, '#ffffff'); } const k = w / 42; g.save(); g.translate(x + 21, y + 8); g.scale(k, 1); carve(g, c.id, -13, 0, dk(SIGN_INK[c.id], .2), 2); g.translate(-1, -1); carve(g, c.id, -13, 0, SIGN_INK[c.id], 2); g.restore(); }
    else { for (let k = 0; k < 7; k++) box(g, X + 5 + hash(k, i) * (w - 14) | 0, y + 5 + hash(k, i + 20) * 30 | 0, 5, 1, dk(F, .14)); box(g, X + (w >> 1) - 7, y + 14, 14, 14, dk(F, .16)); box(g, X + (w >> 1) - 5, y + 16, 10, 10, F); box(g, X + (w >> 1) - 1, y + 20, 2, 2, dk(F, .3)); }
  });
}

/* ---------- Sailing on the Nile ---------- */

// The river bank slides past behind the boat. x is where each thing stands on the bank, w and h how big it is, and up how high above the water.
const RIDE = 860, RIDE_SECS = 34;
const NILE_SEE = [
  { id: 'egret', name: 'White birds', x: 250, w: 44, h: 34, up: 2, text: 'Three egrets on one leg each. That is three legs in total, and three more they are saving for later.' },
  { id: 'buffalo', name: 'Water buffalo', x: 460, w: 56, h: 36, up: -8, text: 'A water buffalo having a bath. Only its head and its opinions are above the water.' },
  { id: 'temple', name: 'A temple by the river', x: 650, w: 88, h: 60, up: 6, text: 'Those columns have been standing there for thousands of years, and nobody has ever moved them for parking.' },
  { id: 'log', name: 'A log?', x: 880, w: 60, h: 18, up: -14, text: 'You thought it was a log. The log blinked. Hassan sails a little faster.' },
];
const bankArt = {
  egret(f) { const g = sheet(50, 34); [[0, 0], [14, 2], [27, 0]].forEach(([x, y], i) => g.drawImage(egretArt(f + i), x, y)); return g.canvas; },
  buffalo(f) { const g = sheet(60, 38), b = (...a) => box(g, ...a), D = '#4a4454'; for (let y = 0; y < 14; y++) for (let x = 0; x < 34; x++) if (((x - 16) / 17) ** 2 + ((y - 14) / 13) ** 2 < 1) b(3 + x, 17 + y, 1, 1, y < 4 ? '#7c7488' : D); b(36, 14 + f, 15, 12, D); b(36, 14 + f, 15, 2, '#7c7488'); b(46, 20 + f, 8, 7, '#6a6274'); b(51, 21 + f, 1, 2, OUT); b(43, 17 + f, 2, 2, '#ffffff'); b(44, 17 + f, 1, 2, OUT); for (let i = 0; i < 9; i++) { b(37 - i, 14 - (i * i >> 4) + f, 3, 2, '#c8c0b4'); b(47 + (i >> 1), 13 - i + f, 2, 2, '#c8c0b4'); } b(34, 18 + f, 5, 3, '#3a3444'); finish(g, .06, .12); return onWater(g, 26, 30, 44, f); },
  temple() { const g = sheet(92, 64), b = (...a) => box(g, ...a); b(0, 56, 92, 7, '#c49a68'); b(0, 56, 92, 1, '#fbe2ae'); for (let i = 0; i < 6; i++) { const x = 5 + i * 14, h = [40, 40, 40, 40, 26, 34][i]; b(x, 56 - h, 9, h, '#dcae76'); b(x, 56 - h, 3, h, '#fbe2ae'); b(x + 7, 56 - h, 2, h, '#a87c54'); for (const q of [8, 11]) if (h > 30) b(x, 56 - h + q, 9, 1, '#a8604a'); if (h > 34) { b(x - 2, 52 - h, 13, 5, '#ecc890'); b(x - 2, 52 - h, 13, 1, '#fff6dc'); } } b(2, 5, 56, 8, '#dcae76'); b(2, 5, 56, 2, '#fff0c8'); b(2, 12, 56, 1, '#a87c54'); return finish(g, .03, .12); },
  log(f) { const g = sheet(64, 24), b = (...a) => box(g, ...a), G = '#6a7a48'; for (let i = 0; i < 44; i++) b(3 + i, 10 - Math.round(Math.sin(i / 44 * 3) * 3), 1, 6, i % 5 < 2 ? '#8a9a5a' : G); for (let i = 0; i < 7; i++) b(7 + i * 5, 5 - (i & 1), 3, 3, '#4f5c38'); b(44, 9, 16, 6, G); b(44, 9, 16, 1, '#a4b468'); b(45, 6, 5, 4, G); if (f) b(46, 7, 3, 1, '#3a4428'); else { b(46, 7, 3, 2, '#ffe45a'); b(47, 7, 1, 2, OUT); } b(58, 8, 2, 2, '#4f5c38'); finish(g, .06, .1); return onWater(g, 30, 15, 46, f); },
};
const rideSees = {}, seePic = (id, f, hour) => rideSees[[id, f, hour]] ||= hour ? shade(bankArt[id](f), hour) : bankArt[id](f), rides = {};
const rideView = hour => rides[hour] ||= (() => {
  const S = EG, sky = sheet(240, 110), C = (HOURS[hour] || S).cloud; sky.drawImage(skyPic(S, hour || 'day', 240, 110, hour === 'dusk' ? [176, 58] : [186, 26]), 0, 0); cloud(sky, 60, 44, 90, 21, C, 'streak'); cloud(sky, 186, 58, 80, 25, C, 'torn');
  const far = sheet(420, 120), f = (...a) => box(far, ...a); hills(far, 420, 106, [[60, 26, 90], [230, 18, 120], [380, 30, 80]], S.hills[0], 3); far.drawImage(pyramidArt(48, 58, 1), 150, 44); far.drawImage(pyramidArt(40, 50, 2, { cap: .26 }), 226, 50); far.drawImage(pyramidArt(22, 28, 3), 296, 72); hills(far, 420, 112, [[20, 8, 60], [160, 6, 90], [330, 12, 80]], S.hills[1], 5); f(0, 108, 420, 12, S.hills[1]);
  const W = 240 + RIDE, near = sheet(W, 128), b = (...a) => box(near, ...a); for (let x = 0; x < W; x += 2) { const h = 14 + haze(x * .03, 1, 71) * 8 | 0; b(x, 118 - h, 2, h, S.grass); b(x, 118 - h, 2, 2, '#b4d470'); if (hash(x, 3) > .5) b(x, 124 - h, 2, 3, S.blade); b(x, 114, 2, 6, x % 6 ? '#a8794c' : '#8e6242'); b(x, 120, 2, 1, '#6a4a3a'); }
  for (let i = 0; i < 26; i++) { const x = i * 43 + hash(i, 81) * 20 | 0, m = i % 7, clear = x > 640 && x < 770; if (clear) continue; if (m === 2 || m === 5) { const im = mudHouseArt(58 + (i & 3) * 4, 54, i % 7, i); near.imageSmoothingEnabled = true; near.drawImage(im, x, 110 - im.height * .72, im.width * .72, im.height * .72); near.imageSmoothingEnabled = false; } else { const im = datePalm(i, 84 + (i % 3) * 8); near.drawImage(im, x - 30, 122 - im.height); } } for (let i = 0; i < 40; i++) { const x = hash(i, 91) * W | 0; if (Math.abs(x - 290) > 50 && Math.abs(x - 700) > 60) near.drawImage(reedArt(i), x, 84); }
  const lit = im => hour ? shade(im.canvas, hour) : im.canvas; return { sky: sky.canvas, far: lit(far), near: lit(near) };
})();
const rideBoats = {};
// The boat, side on and close: the hull, a mast and the big sail
const rideBoat = (f, hour) => rideBoats[[f, hour]] ||= (() => {
  const g = sheet(216, 190), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c); b(100, 24, 5, 122, '#6a4430'); b(100, 24, 2, 122, '#b88458');
  for (let y = 0; y < 116; y++) { const t = y / 116, x0 = 148 - t * 108, x1 = 148 + Math.sin(t * 3) * (20 + f * 2) + t * 34; for (let x = Math.round(x0); x < x1; x++) { const u = (x - x0) / (x1 - x0), seam = Math.floor(u * 7) !== Math.floor((u - .014) * 7) && u > .08; b(x, 2 + y, 1, 1, seam ? '#d8c8b4' : u < .45 ? '#fffaf0' : u < .78 ? '#f4e8d6' : '#e0d0be'); } b(x0 - 3, 2 + y, 4, 1, '#7a5238'); b(x0 - 3, 2 + y, 1, 1, '#c89a68'); } for (const [x, y, c] of [[104, 60, '#3f8a94'], [134, 90, '#c8504a']]) { b(x, y, 12, 11, c); for (let i = 0; i < 12; i += 3) { b(x + i, y - 1, 1, 3, '#6a5a58'); b(x + i, y + 9, 1, 3, '#6a5a58'); } }
  const full = finish(g, .02, .06); return hour ? shade(full, hour) : full;
})();
const rideHulls = {}, rideHull = hour => rideHulls[hour] ||= (() => { const g = sheet(216, 46), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), c); for (let x = 4; x < 212; x++) { const u = (x - 108) / 104, up = Math.abs(u) ** 2.6 * 16, low = 36 - Math.abs(u) ** 5 * 20, top = 18 - up; for (let y = Math.round(top); y < low; y++) { const k = y - top; b(x, y, 1, 1, k < 3 ? k < 1 ? '#ffe9c0' : '#c89a68' : k < 9 ? '#fbf6ec' : k < 12 ? '#d8433f' : k < 17 ? '#3f8a94' : '#2a5a6c'); } if (x % 24 === 0) b(x, top + 3, 1, 14, '#00000022'); } const f = finish(g, .04, .1); return hour ? shade(f, hour) : f; })();
// far runs from 0 to 1 along the ride. you and pal are standing pictures; the hull hides their legs.
function drawRide(g, far, t, you, pal, pet) {
  const V = rideView(skyHour), hour = skyHour, X = Math.round(far * RIDE), f = Math.floor(t * 2) % 4 % 3, bob = Math.round(Math.sin(t * 1.6) * 1.6), hours = hour === 'night' ? 'night' : hour || 'day'; g.drawImage(V.sky, 0, 0); g.drawImage(V.far, -Math.round(far * 150) - 20, -10);
  const w = ripples(EG.water, hours, Math.floor(t * 7) % 12); for (let y = 108; y < 190; y += 96) for (let x = -(X % 96) - 96; x < 240; x += 96) if (x > -96) g.drawImage(w, x, y); g.drawImage(V.near, -X, -10);
  for (const s of NILE_SEE) { const x = s.x - X; if (x < -90 || x > 240) continue; const im = seePic(s.id, s.id === 'temple' ? 0 : s.id === 'log' ? +(Math.sin(t * 1.3) > .8) : Math.floor(t * 1.5) & 1, hour); g.drawImage(im, x, 112 - s.up - im.height); }
  // reflections, then the boat with everybody in it
  g.globalAlpha = .16; for (let k = 0; k < 14; k++) box(g, 74 + Math.sin(t * 2 + k) * 4 + k * 2 | 0, 176 + k, 116 - k * 4, 1, '#fffaf0'); g.globalAlpha = 1; g.drawImage(rideBoat(f, hour), 12, bob - 1);
  const seat = (im, x, k, flip) => { const cut = Math.round(im.height * .74); g.save(); g.translate(x, 0); if (flip) g.scale(-1, 1); g.drawImage(im, 0, 0, im.width, cut, -im.width * k / 2 | 0, 158 + bob - cut * k, im.width * k, cut * k); g.restore(); }; const tint = im => hour ? hourPic({}, im, hour) : im; seat(tint(pal), 48, 2); seat(tint(you), 146, 2); if (pet) g.drawImage(tint(pet), 168, 158 + bob - pet.height * 1.5 | 0, pet.width * 1.5 | 0, pet.height * 1.5 | 0); g.drawImage(rideHull(hour), 12, 138 + bob);
  g.fillStyle = '#e4f8f0'; for (let i = 0; i < 16; i++) { const q = (t * .9 + i / 16) % 1; g.globalAlpha = (1 - q) * .8; g.fillRect(212 + (i % 3) - q * 210 | 0, 171 + bob + (i % 4) * 2, 10 - q * 6 | 0, 1); } g.globalAlpha = 1;
}
ZOOMS.sail = { items: [], back() {} };

// Behind you in a photo from Egypt: the pyramids, the sphinx and a camel who walked into the picture
const egyptViews = {};
function egyptBackdrop(g) { g.drawImage(egyptViews[skyHour] ||= egyptView(skyHour), 0, 0); }
function egyptView(hour) {
  const S = EG, back = sheet(240, 190), g = sheet(240, 190), b = (...a) => box(g, ...a), C = (HOURS[hour] || S).cloud; back.drawImage(skyPic(S, hour || 'day', 240, 130, hour === 'dusk' ? [206, 74] : [206, 60]), 0, 0); cloud(back, 60, 50, 100, 21, C, 'streak'); cloud(back, 214, 52, 80, 25, C, 'torn');
  hills(g, 240, 128, [[30, 16, 70], [200, 20, 80]], S.hills[0], 3); hills(g, 240, 132, [[90, 8, 80], [230, 10, 60]], S.hills[1], 6); b(0, 128, 240, 62, S.sand); for (let y = 128; y < 190; y++) for (let x = 0; x < 240; x += 3) { const w = Math.sin(y * .7 + Math.sin(x * .05) * 2 + haze(x * .03, y * .05, 41) * 7); if (w > .85) b(x, y, 3, 1, dk(S.sand, .1)); else if (w < -.88) b(x, y, 3, 1, lt(S.sand, .4)); }
  const pic = (im, x, foot, k = 1) => { g.imageSmoothingEnabled = k < 1; g.drawImage(im, x, Math.round(foot - im.height * k), Math.round(im.width * k), Math.round(im.height * k)); g.imageSmoothingEnabled = false; }; pic(pyramidArt(40, 50, 3), 190, 138); pic(pyramidArt(66, 84, 2, { cap: .26 }), 112, 142); pic(pyramidArt(84, 104, 1), -40, 148); pic(sphinxArt(), 92, 196, .8); pic(datePalm(1, 100), 192, 186); pic(camelArt('stand', 1, 1), 2, 176);
  back.drawImage(hour ? shade(g.canvas, hour) : g.canvas, 0, 0); return back.canvas;
}

// What the rest of the game needs to know
LANDS.egypt = {
  name: 'Egypt', marks: EG_MARKS, inks: EG_INK, art: egStamp, keepsakes: EG_GIFTS, hint: 'Look for the lamp stall in the souk.', home: 'minibus', gaze: 700, k: .37,
  signs: [['PYRAMIDS', 227, 250, 'pyramid', 'the biggest pyramid'], ['SPHINX', 520, 420, 'sphinx', 'the sphinx'], ['MUSEUM', 880, 370, 'oldmuseum', 'the museum'], ['MASJIDS', 1200, 200, 'masjid', 'the place where you can see the masjids'], ['TEMPLE', 1280, 350, 'temple', 'the temple'], ['CAMP', 1560, 350, 'camp', 'the desert camp'], ['SOUK', 210, 590, 'souk', 'the souk'], ['FELUCCA', 640, 690, 'felucca', 'the sailing boat'], ['CAMEL', 320, 440, 'camel', 'the camel'], ['AIRPORT', 690, 486, 'minibus', 'the minibus stop, to fly home']],
  labels: [['NILE', 1640, 650]], stops: { pyramid: 'pyramid', symbols: 'temple', nile: 'felucca', souk: 'souk' }, chats: EG_CHATS,
  look: () => '', wet: (x, y) => inSpring(x, y) || inNile(x, y) && !onQuay(x, y), rainy: () => false, falls: () => 'Breezy sand', air: egyptAir, move: egyptMove,
};

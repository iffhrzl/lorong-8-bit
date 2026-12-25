// The trip to the United Kingdom: London and its river on the left, the countryside and a Scottish lake on the right,
// and Tower Bridge between them. Like Japan, nothing here is drawn until you fly there.

const UK = {
  grass: '#74b25a', blade: '#5f9c4c', path: '#dccba0', stone: '#b8b4bc', sky: ['#5a9cdc', '#d8eef6'], cloud: ['#ffffff', '#eef4fa', '#bcd0e4'],
  water: ['#3c6e92', '#5088a6', '#80b4c4', '#dcf2f4'], hills: ['#9ac4ac', '#74a888'], shrub: ['#7cbc6c', '#3f8450'], bits: ['#ffffff', '#ffe27a'], under: '#5c9a48', bloom: '',
  leaf: [['#b4dc78', '#7cc05c', '#549c50', '#38784a', '#285648'], ['#a0d08c', '#64ac68', '#44885a', '#2f6850', '#224a44']],
};
const UW = 880, UH = 760, UK_LAND = [118, 396];
const UK_MARKS = [['clock', 'Clock tower'], ['museum', 'Museum'], ['stones', 'Stone circle'], ['castle', 'Castle']];
const UK_GIFTS = [['Red bus', 'A tiny double-decker. The wheels really turn.'], ['Snow globe', 'Shake it and it rains instead. Very accurate.'], ['Tin of tea', 'The tin plays a tune when you open it. Uncle will hate it.']];
const UK_CHATS = {
  arthur: ['Lovely weather. Give it five minutes, it will be something else.', 'The buses come and go all day. I only ever miss the one I need.', 'That is Tower Bridge, you know. Everybody calls it London Bridge. London Bridge is the plain one.'],
  tom: ['I counted my sheep this morning and three are missing. They like to hide behind the stones.', 'Nobody knows who put these stones here, or why. The sheep have not said anything.', 'You came all the way from Malaysia to look for my sheep? You are very kind.'],
  isla: ['Welcome to Scotland! Keep an eye on the loch. That is our word for a lake.', 'My gran says there is something in the water. My gran also says that about the soup.', 'The castle has ninety-nine steps. I counted them twice, because I forgot to stop.'],
};
// The river, from the horizon down to the bottom of the map. half is how far each bank is from the middle.
const riverMid = y => 465 + (y < 330 ? (y - 330) * .1 : Math.sin((y - 330) / 80) * 12), riverHalf = y => y < 330 ? 12 + Math.max(0, y - 176) / 154 * 68 : 80;
const DECK = [330, 374];                                             // the back and the front of the road, which is also the bridge
const LOCH = [736, 262, 122, 38];
const inLoch = (x, y, m = 0) => { const [a, b, c, d] = LOCH, w = Math.sin(x / 17) * 5 + Math.sin(x / 7) * 2; return ((x - a) / (c + m)) ** 2 + ((y - b) / (d + m + w * .5)) ** 2 < 1; };
const inRiver = (x, y, m = 0) => y >= 176 && Math.abs(x - riverMid(y)) < riverHalf(y) + m;
const ukWet = (x, y) => inLoch(x, y) || inRiver(x, y) && (y < DECK[0] || y > DECK[1] + 6);

/* ---------- Buildings ---------- */

// Fine tooth-like edges along the top of a wall
const teeth = (g, x, y, w, c, n = 6) => { for (let i = 0; i < w; i += n) { box(g, x + i, y, Math.min(n - 2, w - i), 4, c); box(g, x + i, y, Math.min(n - 2, w - i), 1, lt(c, .4)); } };
// A steep pointed roof, lit from the left, that you see a little from above
function spire(g, cx, y, half, h, c, top = 1) { for (let j = 0; j < h; j++) { const w = top + (half - top) * (j / h) ** 1.06; for (let i = Math.ceil(-w); i <= w; i++) { const u = i / Math.max(1, w); box(g, Math.round(cx + i), y + j, 1, 1, u < -.25 ? j % 5 === 4 ? c : lt(c, .22) : u < .3 ? j % 5 === 4 ? dk(c, .16) : c : j % 5 === 4 ? dk(c, .42) : dk(c, .26)); } } box(g, Math.round(cx - half) - 1, y + h, Math.round(half) * 2 + 3, 2, dk(c, .45)); }
// A stone tower with a lit side and a shaded side
function shaft(g, x, y, w, h, c, seed = 0) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = hash((i + (j >> 2 & 1) * 4 >> 3) + seed, j >> 2), e = i / w, q = e < .14 ? lt(c, .28) : e > .8 ? dk(c, .26) : n > .8 ? dk(c, .09) : n < .16 ? lt(c, .12) : c; box(g, x + i, y + j, 1, 1, j % 4 === 3 || (i + (j >> 2 & 1) * 4) % 8 === 7 ? dk(q, .1) : q); } }
const slit = (g, x, y, w, h, c = '#3a4668') => { box(g, x - 1, y, w + 2, h + 1, '#00000030'); box(g, x, y, w, h, c); box(g, x + (w >> 1) - (w > 3 ? 1 : 0), y - 1, w > 3 ? 2 : 1, 1, c); box(g, x, y, 1, h, lt(c, .3)); };

// The big clock tower. Its hands show the real time in London.
const londonTime = () => { try { const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' }).split(':').map(Number); return [h % 12 + m / 60, m]; } catch { return [10.2, 10]; } };
function clockFace(g, cx, cy, r) {
  oval(g, cx, cy, r + 2, r + 2, '#6a4630'); oval(g, cx, cy, r + 1, r + 1, '#f2c14a'); oval(g, cx, cy, r, r, '#4a4a66'); oval(g, cx, cy, r - 1, r - 1, '#fffaea');
  for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, k = r - 3; box(g, Math.round(cx - .5 + Math.sin(a) * k), Math.round(cy - .5 - Math.cos(a) * k), i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#4a4a66'); }
  const [h, m] = londonTime(), hand = (a, l, w, c) => { for (let k = 0; k <= l; k += .5) box(g, Math.round(cx - w / 2 + Math.sin(a) * k), Math.round(cy - w / 2 - Math.cos(a) * k), w, w, c); }; hand(m / 30 * Math.PI, r - 3, 1, OUT); hand(h / 6 * Math.PI, r * .52, 2, OUT); box(g, cx - 1, cy - 1, 2, 2, '#c8343c');
}
function clockTowerArt() {
  const g = sheet(76, 232), b = (...a) => box(g, ...a), C = '#d9a55c', D = '#8a5c38', R = '#5a6078', gold = '#f6cc58', cx = 38;
  b(12, 216, 52, 12, '#a8a2ae'); b(12, 216, 52, 2, '#d4d0d8');
  // the tall shaft: ribs with long windows between them, and a carved band every so often
  b(17, 116, 42, 102, C); for (const [x, w] of [[17, 5], [54, 5], [29, 3], [44, 3]]) { b(x, 116, w, 102, lt(C, .16)); b(x, 116, 1, 102, lt(C, .5)); b(x + w - 1, 116, 1, 102, dk(C, .3)); } b(55, 116, 4, 102, dk(C, .16));
  for (const x of [23, 34, 38, 48]) { for (const [y, h] of [[124, 24], [156, 24], [188, 22]]) { b(x, y, 4, h, dk(C, .3)); b(x + 1, y + 1, 2, h - 1, '#4a6080'); b(x + 1, y + 1, 1, h - 1, '#7c9cb8'); b(x + 1, y - 1, 2, 1, dk(C, .3)); } }
  for (const y of [116, 150, 182, 212]) { b(15, y, 46, 4, D); b(15, y, 46, 1, lt(C, .4)); for (let x = 17; x < 60; x += 4) b(x, y + 2, 2, 1, gold); }
  // the clock room is a little wider
  b(12, 70, 52, 46, C); b(12, 70, 3, 46, lt(C, .4)); b(59, 70, 5, 46, dk(C, .26)); b(12, 112, 52, 4, D); b(12, 112, 52, 1, lt(C, .4)); b(17, 73, 42, 39, '#7a4a30'); for (let y = 74; y < 111; y += 3) for (let x = 18 + (y % 2) * 1; x < 58; x += 4) b(x, y, 2, 1, gold); clockFace(g, cx, 92, 17);
  // arches where the bell hangs
  b(12, 66, 52, 5, D); b(12, 66, 52, 1, gold); for (let x = 14; x < 62; x += 4) b(x, 68, 2, 1, gold); b(15, 52, 46, 14, C); b(15, 52, 2, 14, lt(C, .4)); b(57, 52, 4, 14, dk(C, .26)); for (let x = 19; x < 56; x += 6) { b(x, 54, 4, 12, '#2a2338'); b(x + 1, 53, 2, 1, '#2a2338'); }
  // two slate roofs with a little lantern room between them
  for (let j = 0; j < 20; j++) { const w = 12 + j * .62; for (let i = Math.round(-w); i < w; i++) { const u = i / w; b(cx + i, 32 + j, 1, 1, u < -.35 ? lt(R, .24) : u < .4 ? j % 4 === 3 ? dk(R, .18) : R : dk(R, .3)); } } for (const [x, y] of [[-8, 45], [0, 45], [7, 45], [-4, 38], [4, 38]]) { b(cx + x - 1, y, 3, 4, gold); b(cx + x, y + 1, 1, 3, '#2a2338'); } b(cx - 25, 51, 50, 2, gold);
  b(cx - 10, 22, 20, 10, C); for (let x = -8; x < 8; x += 4) b(cx + x, 23, 3, 8, '#2a2338'); b(cx - 12, 30, 24, 2, gold); spire(g, cx, 7, 10, 14, R, 1); b(cx - 1, 2, 2, 6, gold); b(cx - 2, 4, 4, 1, gold);
  for (const x of [13, 61]) { b(x, 46, 2, 22, gold); b(x - 1, 50, 4, 2, gold); b(x, 43, 1, 3, gold); }
  return finish(g, .05, .12);
}

// Tower Bridge: two gothic towers with green-blue roofs, two high walkways, and blue chains down to the banks
function towerBridgeArt() {
  const g = sheet(284, 172), b = (...a) => box(g, ...a), S = '#cfc4b4', B = '#5a9ccc', T = '#3f98a0', gold = '#f2c14a', foot = 168;
  const chain = (x0, y0, x1, y1, sag) => { const n = Math.abs(x1 - x0); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 > x0 ? i : -i), y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag), d = 5 + Math.round(Math.sin(t * Math.PI) * 5); b(x, y, 1, d, dk(B, .14)); b(x, y, 1, 2, lt(B, .3)); b(x, y + d - 1, 1, 2, dk(B, .3)); if (i % 6 < 2) b(x, y + 2, 1, d - 2, '#eef6fa'); if (i % 9 === 4) b(x, y + d, 1, Math.max(0, foot - 6 - y - d), dk(B, .1)); } };
  chain(70, 70, 8, 142, 16); chain(213, 70, 275, 142, 16);
  // the walkways, high above the road
  b(110, 60, 64, 18, B); b(110, 60, 64, 3, lt(B, .45)); b(110, 76, 64, 3, dk(B, .3)); for (let x = 112; x < 172; x += 10) { for (let k = 0; k < 9; k++) { b(x + k, 65 + k, 1, 2, '#eef6fa'); b(x + 8 - k, 65 + k, 1, 2, '#eef6fa'); } } b(136, 54, 12, 8, gold); b(139, 51, 6, 4, gold); b(139, 57, 6, 5, '#c8343c');
  for (const X of [66, 170]) {
    shaft(g, X + 4, 40, 40, foot - 40, S, X); b(X + 36, 40, 8, foot - 40, dk(S, .18));
    // the round corner turrets
    for (const s of [0, 40]) { shaft(g, X + s, 34, 9, foot - 34, lt(S, s ? 0 : .14), X + s); for (const y of [58, 88, 118]) { b(X + s - 1, y, 11, 3, lt(S, .4)); b(X + s - 1, y + 2, 11, 1, dk(S, .3)); } }
    // windows on each floor, taller in the middle
    for (const [y, h] of [[64, 16], [94, 16]]) { for (const x of [13, 31]) slit(g, X + x, y + 4, 4, h - 6); b(X + 19, y - 1, 11, h + 1, lt(S, .45)); slit(g, X + 20, y, 4, h - 1); slit(g, X + 25, y, 4, h - 1); }
    for (const y of [58, 88, 118]) { b(X + 9, y, 31, 3, '#d8b06a'); b(X + 9, y + 2, 31, 1, dk(S, .32)); }
    // the arch the road goes through
    for (let j = 0; j < 42; j++) { const w = j < 12 ? Math.round(13 * Math.sqrt(1 - ((12 - j) / 12) ** 2)) : 13; b(X + 24.5 - w - 2 | 0, 126 + j, w * 2 + 5, 1, lt(S, .4)); } for (let j = 0; j < 40; j++) { const w = j < 11 ? Math.round(11 * Math.sqrt(1 - ((11 - j) / 11) ** 2)) : 11; b(X + 24.5 - w | 0, 128 + j, w * 2 + 1, 1, j < 20 ? '#3a3248' : '#4a4058'); }
    // the steep roof with a gable in front, a gold crown on top, and a small spire on every corner
    b(X + 4, 36, 41, 5, lt(S, .35)); teeth(g, X + 9, 33, 32, lt(S, .25), 5); for (let j = 0; j < 25; j++) { const w = 7 + j * .36; for (let i = Math.round(-w); i <= w; i++) { const u = i / w; b(X + 24 + i, 10 + j, 1, 1, u < -.4 ? lt(T, .3) : u < .4 ? j % 5 === 4 ? dk(T, .14) : T : dk(T, .3)); } } b(X + 17, 9, 15, 2, lt(T, .5));
    for (let j = 0; j < 12; j++) b(X + 24 - (j * .6 | 0), 22 + j, (j * .6 | 0) * 2 + 1, 1, lt(S, .4)); slit(g, X + 23, 29, 3, 7); for (const x of [18, 24, 30]) b(X + x, 4, 1, 5, gold); b(X + 18, 7, 13, 2, gold); b(X + 23, 2, 3, 3, gold);
    for (const s of [4, 44]) { spire(g, X + s, 17, 5, 17, lt(S, .5), 0); b(X + s, 13, 1, 5, gold); }
  }
  // the small gatehouses where the chains come down
  for (const X of [0, 262]) { shaft(g, X + 2, 142, 18, foot - 142, S, X); b(X + 1, 140, 20, 4, lt(S, .4)); teeth(g, X + 2, 136, 18, lt(S, .3), 6); slit(g, X + 9, 150, 4, 8); }
  return finish(g, .04, .1);
}
// The front railing of the bridge, which stands in front of anyone crossing
function bridgeRailArt() { const g = sheet(168, 16), B = '#5a9ccc', b = (...a) => box(g, ...a); b(1, 3, 166, 11, dk(B, .12)); b(1, 2, 166, 2, lt(B, .5)); b(1, 12, 166, 2, dk(B, .32)); for (let x = 3; x < 164; x += 9) { for (let k = 0; k < 6; k++) { b(x + k, 5 + k, 1, 1, '#eef6fa'); b(x + 5 - k, 5 + k, 1, 1, '#eef6fa'); } } for (let x = 0; x < 168; x += 27) { b(x, 1, 3, 14, '#eef2f6'); b(x + 2, 1, 1, 14, '#b4c0cc'); } return finish(g, .04, .1); }

// A row of brick houses: slate roofs from above, chimneys, white windows and bright front doors
function terraceArt(n = 4) {
  const W = 62, g = sheet(n * W + 6, 128), b = (...a) => box(g, ...a);
  for (let i = 0; i < n; i++) {
    const x = 3 + i * W, c = ['#b8604a', '#d9a868', '#a8584c', '#c47a58'][i % 4], r = ['#5f6684', '#6a6078'][i & 1], d = ['#2f5a8a', '#c8343c', '#2f7a5a', '#e0a83a'][i % 4];
    longRoof(g, x, 14, W, 46, r, { seed: i + 3, at: .3 }); for (let j = 14; j < 60; j++) { b(x, j, 2, 1, lt(c, .3)); b(x + W - 2, j, 2, 1, dk(c, .3)); }
    // a dormer window and a chimney with pots
    b(x + 20, 32, 20, 18, OUT); b(x + 21, 33, 18, 16, '#f4f0e8'); b(x + 20, 30, 20, 4, lt(r, .2)); slit(g, x + 24, 37, 5, 9, '#4a6a8c'); slit(g, x + 31, 37, 5, 9, '#4a6a8c');
    b(x + 47, 4, 11, 26, OUT); bricks(g, x + 48, 9, 9, 20, dk(c, .06), i); b(x + 46, 6, 13, 4, '#e8dcc8'); b(x + 49, 1, 3, 6, '#d88a5c'); b(x + 54, 1, 3, 6, '#d88a5c');
    // the front
    bricks(g, x, 60, W, 64, c, i * 7); b(x, 60, W, 5, dk(c, .42)); b(x, 60, W, 2, '#f4f0e8'); b(x, 93, W, 2, '#f0e8d8'); b(x, 95, W, 1, dk(c, .3));
    for (const wx of [8, 25, 42]) win(g, x + wx, 72, 11, 15, { f: '#fbf8f0', lit: false, curtain: i % 2 ? '#f4e0c0' : 0, box: wx === 25 && i % 2 }); 
    b(x + 6, 99, 25, 21, '#fbf8f0'); b(x + 5, 97, 27, 3, lt(r, .2)); for (const wx of [8, 16, 24]) slit(g, x + wx, 102, 5, 14, '#4a6a8c'); b(x + 5, 119, 27, 2, '#d8d0c4');
    b(x + 38, 97, 18, 27, '#fbf8f0'); b(x + 41, 103, 12, 21, dk(d, .3)); b(x + 42, 104, 10, 20, d); b(x + 42, 104, 1, 20, lt(d, .4)); b(x + 44, 99, 6, 3, '#8fc3d8'); b(x + 44, 107, 6, 5, lt(d, .16)); b(x + 50, 114, 1, 2, '#ffe08a'); b(x + 37, 122, 20, 4, '#d8d4dc');
  }
  return finish(g, .03, .1);
}
// The museum: two square towers and a deep round doorway, in bands of cream and blue-grey stone. The roof has long windows in it.
function museumArt() {
  const g = sheet(244, 186), b = (...a) => box(g, ...a), C = '#dcb48c', K = '#9aa4b8', R = '#66708c';
  const wall = (x, y, w, h) => { shaft(g, x, y, w, h, C, x); for (let j = 6; j < h; j += 12) { b(x, y + j, w, 3, K); b(x, y + j, w, 1, lt(K, .3)); } };
  // wings, each with its own roof from above
  for (const [x, w] of [[4, 78], [162, 78]]) { hipRoof(g, x, 52, w, 48, R, { ridge: w * .56, at: .36, seed: x, taper: 5 }); for (let i = 0; i < 3; i++) { b(x + 18 + i * 15, 76, 11, 14, OUT); b(x + 19 + i * 15, 77, 9, 12, '#7cc0dc'); b(x + 23 + i * 15, 77, 1, 12, '#e8f2f6'); b(x + 19 + i * 15, 82, 9, 1, '#e8f2f6'); }
    wall(x + 2, 100, w - 4, 74); b(x + 2, 100, w - 4, 5, dk(C, .4)); for (const y of [110, 142]) for (let i = 0; i < 4; i++) { const X = x + 9 + i * 17; b(X - 1, y - 3, 10, 26, lt(C, .4)); b(X, y - 4, 8, 1, lt(C, .4)); slit(g, X + 1, y, 6, 20, '#40587c'); b(X + 3, y, 1, 20, lt(C, .4)); b(X + 1, y + 9, 6, 1, lt(C, .4)); } b(x + 2, 135, w - 4, 3, lt(C, .4)); }
  // the middle, with a gable
  hipRoof(g, 92, 40, 60, 34, R, { ridge: 34, at: .4, seed: 5, taper: 3 }); wall(94, 84, 56, 90); for (let j = 0; j < 26; j++) { const w = Math.round(2 + j * 1.05); b(122 - w, 60 + j, w * 2, 1, j % 8 < 2 ? K : C); b(122 - w, 60 + j, 2, 1, lt(C, .5)); b(122 + w - 2, 60 + j, 2, 1, dk(C, .3)); } oval(g, 122, 78, 6, 6, lt(C, .5)); oval(g, 122, 78, 4, 4, '#40587c'); b(121, 74, 1, 9, lt(C, .5)); b(118, 78, 9, 1, lt(C, .5));
  for (let i = 0; i < 5; i++) slit(g, 99 + i * 10, 92, 5, 14, '#40587c');
  for (const [r, c] of [[24, lt(C, .4)], [21, K], [18, lt(C, .25)], [15, dk(C, .3)], [12, '#3a3040']]) for (let j = -r; j < 40; j++) { const w = j < 0 ? Math.round(Math.sqrt(r * r - j * j)) : r; b(122 - w, 136 + j, w * 2, 1, c); } b(112, 140, 9, 34, '#a8603c'); b(123, 140, 9, 34, '#a8603c'); for (let y = 142; y < 172; y += 7) { b(113, y, 7, 5, '#c07c4c'); b(124, y, 7, 5, '#c07c4c'); } b(119, 156, 1, 3, '#ffe08a'); b(124, 156, 1, 3, '#ffe08a');
  // two towers with pointed caps
  for (const x of [72, 146]) { wall(x, 44, 26, 130); b(x + 20, 44, 6, 130, '#2a1c4828'); for (const y of [54, 82, 112, 144]) { b(x + 5, y - 2, 16, 20, lt(C, .4)); slit(g, x + 7, y, 5, 16, '#40587c'); slit(g, x + 14, y, 5, 16, '#40587c'); } for (const y of [74, 104, 136]) b(x - 1, y, 28, 3, lt(C, .45)); b(x - 2, 40, 30, 5, lt(C, .4)); for (const s of [0, 22]) { b(x + s, 26, 4, 16, C); spire(g, x + s + 2, 18, 3, 8, R, 0); } spire(g, x + 13, 12, 12, 28, R, 1); b(x + 13, 6, 1, 7, '#f2c14a'); }
  // steps
  for (let i = 0; i < 3; i++) { b(96 - i * 5, 172 + i * 4, 52 + i * 10, 4, ['#d8d0c8', '#c8c0bc', '#b8b0b0'][i]); b(96 - i * 5, 172 + i * 4, 52 + i * 10, 1, '#f0ece6'); }
  return finish(g, .03, .1);
}
// The long-necked skeleton outside
function dinoArt() {
  const g = sheet(112, 74), b = (...a) => box(g, ...a), B = '#f0e6cc', D = '#b8a684'; b(8, 58, 96, 12, '#8a8494'); b(8, 58, 96, 3, '#b8b4c2'); b(12, 62, 88, 1, '#a4a0b0');
  const bone = (x0, y0, x1, y1, w, bend = 0) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bend); b(x, y, w, w, i % 4 === 3 ? D : B); } };
  bone(34, 30, 64, 28, 3, -4); bone(64, 27, 88, 7, 3, 4); bone(34, 30, 4, 46, 2, 7);   // spine, neck and tail
  pill(g, 87, 4, 14, 7, 2, B); b(97, 8, 5, 2, D); b(91, 6, 2, 2, '#3a3040'); b(90, 10, 9, 1, D);
  for (let i = 0; i < 7; i++) { const x = 38 + i * 4, h = 13 - Math.abs(i - 3); for (let k = 0; k < h; k++) b(x + Math.round(Math.sin(k / h * 2.6) * -2), 31 + k, 1, 1, k % 5 === 4 ? D : B); }
  for (const x of [36, 62]) { bone(x, 34, x - 3, 46, 3); bone(x - 3, 46, x, 57, 2); b(x - 1, 56, 6, 2, B); bone(x + 5, 34, x + 7, 46, 2); bone(x + 7, 46, x + 5, 57, 2); b(x + 4, 56, 6, 2, D); }
  return finish(g, .04, .12);
}
function phoneBoxArt() {
  const g = sheet(34, 62), b = (...a) => box(g, ...a), R = '#d8332f', H = lt(R, .3), L = dk(R, .34); b(3, 55, 28, 5, '#4a4458'); b(5, 14, 24, 42, R); b(5, 14, 2, 42, H); b(26, 14, 3, 42, L);
  // its curved cap, seen from slightly above
  pill(g, 4, 2, 26, 10, 4, dk(R, .1)); pill(g, 6, 2, 21, 6, 3, H); b(4, 9, 26, 4, R); b(4, 9, 26, 1, H); b(4, 12, 26, 2, L); b(7, 14, 20, 5, '#fffaf0'); for (let x = 9; x < 25; x += 2) b(x, 16, 1, 1, '#4a4458');
  b(8, 21, 17, 29, L); for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) { const X = 9 + x * 5 + (x ? 0 : 0), Y = 22 + y * 4.6 | 0; b(X, Y, 4, 3, y < 4 ? '#a8dcec' : '#7cb8d0'); b(X, Y, 2, 1, '#eefafc'); } b(8, 51, 17, 4, dk(R, .16)); b(24, 36, 2, 3, '#ffe08a');
  return finish(g, .05, .14);
}
const lampPostArt = () => { const g = sheet(26, 74), c = '#33384e', b = (...a) => box(g, ...a); b(12, 20, 3, 50, c); b(12, 20, 1, 50, lt(c, .4)); b(10, 44, 7, 3, c); b(9, 62, 9, 8, c); b(8, 68, 11, 3, dk(c, .3)); b(5, 26, 17, 2, c); b(8, 5, 11, 15, c); b(9, 7, 9, 11, '#ffe9a0'); b(9, 7, 3, 7, '#fffbe4'); b(13, 7, 1, 11, c); b(7, 4, 13, 2, c); b(10, 1, 7, 3, c); return finish(g, .08, .16); };
// The tea room: bow windows, a striped awning, and a slate roof from above
function teaRoomArt() {
  const g = sheet(112, 118), b = (...a) => box(g, ...a), G = '#5f9a8a', W = '#f6ecd6'; hipRoof(g, 4, 6, 104, 48, '#7a6a84', { ridge: 60, at: .34, seed: 4, taper: 6 }); b(80, 2, 12, 20, OUT); bricks(g, 81, 7, 10, 14, '#b8604a', 2); b(79, 4, 14, 4, '#e8dcc8');
  plaster(g, 8, 54, 96, 58, W, 3); b(8, 54, 96, 5, dk(W, .36)); for (const x of [8, 100]) b(x, 54, 4, 58, lt(W, .4)); b(8, 62, 96, 12, dk(G, .4)); b(9, 63, 94, 10, G); b(9, 63, 94, 1, lt(G, .4)); sign(g, 'TEA ROOM', 56, 65, '#fffaf0', dk(G, .4));
  for (const x of [13, 70]) { b(x - 1, 82, 30, 24, '#fffaf0'); b(x + 1, 84, 26, 19, '#5a4a5c'); b(x + 1, 84, 26, 8, '#7a6474'); for (let i = 0; i < 3; i++) { const c = ['#f49ab0', '#fff3dc', '#b8784a'][(i + (x > 50)) % 3]; b(x + 4 + i * 8, 94, 6, 6, c); b(x + 4 + i * 8, 94, 6, 2, '#ffffff'); b(x + 6 + i * 8, 92, 2, 2, '#e0404a'); b(x + 3 + i * 8, 100, 8, 1, '#e8e4ee'); } b(x + 9, 84, 1, 19, '#fffaf0'); b(x + 18, 84, 1, 19, '#fffaf0'); }
  awning(g, 10, 74, 36, '#f0a0b8', '#fffaf0', 7); awning(g, 67, 74, 36, '#f0a0b8', '#fffaf0', 7); b(47, 78, 18, 34, '#fffaf0'); b(49, 80, 14, 32, dk(G, .2)); b(51, 82, 10, 14, '#a8dcec'); b(51, 82, 4, 3, '#eefafc'); b(60, 98, 2, 2, '#ffe08a'); b(45, 110, 22, 4, '#c8c2cc');
  return finish(g, .03, .1);
}
// A grey castle on its rock: a tall keep, round towers with walls you can walk along, and a blue flag
function castleArt() {
  const g = sheet(190, 148), b = (...a) => box(g, ...a), S = '#a8a4b0', R = '#5a5f7c';
  for (let x = 4; x < 186; x++) { const h = 26 + haze(x * .09, 3, 71) * 14 - Math.max(0, Math.abs(x - 95) - 72) * 1.3; if (h > 0) { b(x, 146 - h, 1, h, haze(x * .3, 1, 9) > .5 ? '#7c7486' : '#8c8494'); b(x, 146 - h, 1, 5, x % 5 < 3 ? '#7cb45c' : '#64a04e'); for (let k = 8; k < h; k += 5) if (hash(x >> 2, k) > .55) b(x, 146 - h + k, 1, 2, '#5f586c'); } }
  const round = (x, y, w, h) => { for (let i = 0; i < w; i++) { const u = i / w, c = u < .2 ? lt(S, .22) : u < .6 ? S : u < .85 ? dk(S, .16) : dk(S, .3); b(x + i, y, 1, h, c); } for (let j = 4; j < h; j += 6) for (let i = (j / 6 & 1) * 4 + 2; i < w - 3; i += 9) b(x + i, y + j, 4, 1, '#2a1c4826'); oval(g, x + (w >> 1), y, (w >> 1) + 1, 4, dk(S, .4)); teeth(g, x - 1, y - 4, w + 3, lt(S, .1), 6); };
  // the back wall and the great keep, with its roof from above
  shaft(g, 60, 26, 58, 92, S, 2); b(60, 26, 58, 16, dk(S, .42)); hipRoof(g, 63, 16, 52, 28, R, { ridge: 28, at: .4, seed: 3, taper: 3 }); teeth(g, 60, 40, 58, lt(S, .16), 7); b(60, 44, 58, 3, lt(S, .24)); for (const [x, y] of [[70, 54], [87, 54], [104, 54], [70, 76], [104, 76]]) slit(g, x, y, 4, 10, '#ffd98a'); for (const x of [56, 112]) { round(x, 34, 11, 84); spire(g, x + 5, 16, 7, 16, R, 0); }
  // the lower walls
  shaft(g, 20, 78, 150, 42, dk(S, .05), 5); teeth(g, 20, 74, 150, lt(S, .12), 7); b(20, 79, 150, 2, dk(S, .2)); for (const x of [36, 48, 128, 142, 154]) slit(g, x, 90, 3, 9, '#ffd98a'); round(12, 64, 24, 58); round(152, 60, 26, 62); for (const [x, y] of [[23, 80], [164, 78]]) slit(g, x, y, 3, 10, '#ffd98a'); spire(g, 24, 42, 14, 18, R, 0);
  // the gate
  b(80, 88, 24, 34, lt(S, .3)); for (let j = 0; j < 30; j++) { const w = j < 8 ? Math.round(8 * Math.sqrt(1 - ((8 - j) / 8) ** 2)) : 8; b(92 - w, 92 + j, w * 2, 1, '#3a2a34'); } for (let x = 86; x < 100; x += 4) b(x, 94, 1, 26, '#8a6a4c'); for (let y = 98; y < 120; y += 6) b(85, y, 14, 1, '#8a6a4c');
  b(165, 34, 1, 24, '#e8e4ee'); b(166, 35, 18, 11, '#2f62b0'); for (let i = 0; i < 11; i++) { b(166 + i * 1.6 | 0, 35 + i, 2, 1, '#ffffff'); b(182 - i * 1.6 | 0, 35 + i, 2, 1, '#ffffff'); }
  return finish(g, .03, .1);
}

/* ---------- Smaller things ---------- */

// Two uprights with a slab across the top, or one stone by itself. Each is a little crooked.
function stoneArt(kind, seed) {
  const pair = kind === 2, g = sheet(pair ? 62 : 28, pair ? 64 : kind ? 48 : 26), H = g.canvas.height, S = '#b4b0b4';
  const block2 = (x, y, w, h, s) => { for (let j = 0; j < h; j++) { const a = Math.round(haze(j * .12, 1, s) * 4 - 1), z = Math.round(haze(j * .12, 2, s) * 4 - 1); for (let i = a; i < w - z; i++) { const u = (i - a) / (w - a - z), n = haze((x + i) * .22, (y + j) * .22, s), c = j < 4 ? lt(S, .4) : u < .22 ? lt(S, .22) : u > .74 ? dk(S, .3) : n > .62 ? dk(S, .12) : n < .34 ? lt(S, .1) : S; box(g, x + i, y + j, 1, 1, n > .7 && j > h * .6 ? mix(c, '#7ca45c', .5) : c); } } };
  oval(g, g.canvas.width >> 1, H - 5, (g.canvas.width >> 1) - 2, 4, '#4f8a40'); if (pair) { block2(6, 14, 17, H - 18, seed); block2(38, 14, 17, H - 18, seed + 1); box(g, 24, 16, 13, 6, '#2a1c4840'); block2(3, 3, 56, 13, seed + 2); } else block2(5, 3, 18, H - 7, seed); return finish(g, .05, .14);
}
const boardArt = () => { const g = sheet(40, 40), b = (...a) => box(g, ...a); b(9, 20, 3, 17, '#6a4a34'); b(28, 20, 3, 17, '#6a4a34'); b(3, 4, 34, 20, '#8a5a3c'); b(5, 6, 30, 16, '#fff4dc'); for (const [x, w] of [[9, 4], [15, 4], [23, 4], [29, 3]]) b(x, 11, w, 8, '#8a8494'); b(8, 9, 12, 3, '#a49eac'); b(22, 9, 11, 3, '#a49eac'); return finish(g, .06, .14); };
function sheepArt(f, dir = 1) {
  const g = sheet(34, 28), b = (...a) => box(g, ...a), W = '#fbf6ea'; for (const [x, k] of [[9, f], [13, 1 - f], [20, f], [24, 1 - f]]) b(x, 19, 2, 6 - (k ? 1 : 0), '#3a3040'); for (const [x, y, r] of [[11, 13, 6], [17, 11, 7], [22, 13, 6], [16, 16, 7]]) oval(g, x, y, r, r - 1, W); for (let i = 0; i < 12; i++) b(8 + hash(i, 3) * 17 | 0, 7 + hash(i, 4) * 12 | 0, 2, 1, '#d8d0c4'); pill(g, 24, 7, 8, 9, 2, '#4a4052'); b(23, 8, 2, 2, '#4a4052'); b(26, 5, 5, 3, W); b(29, 10, 1, 2, '#ffffff'); if (dir > 0) return finish(g, .05, .14);
  const h = sheet(34, 28); h.translate(34, 0); h.scale(-1, 1); h.drawImage(finish(g, .05, .14), 0, 0); return h.canvas;
}
// A red double-decker with its roof showing. way 1 drives right, -1 drives left.
function busArt(way, f) {
  const g = sheet(100, 66), b = (...a) => box(g, ...a), R = '#d8332f', H = lt(R, .28), L = dk(R, .32), X = (x, w) => way > 0 ? x : 100 - x - w, q = (x, y, w, h, c) => b(X(x, w), y, w, h, c);
  q(6, 60, 88, 4, '#2a1c4866'); pill(g, 5, 3, 90, 14, 3, H); q(8, 5, 84, 8, lt(R, .4)); q(20, 7, 14, 4, R); q(58, 7, 14, 4, R); q(5, 14, 90, 44, R); q(5, 14, 90, 2, L); q(5, 52, 90, 6, L); q(5, 14, 1, 44, H);
  // top deck, the cream band, then the lower deck
  for (let i = 0; i < 6; i++) { q(9 + i * 13, 18, 11, 10, '#33405c'); q(9 + i * 13, 18, 11, 5, '#6f9ab8'); q(10 + i * 13, 18, 3, 2, '#c4e6f2'); } q(86, 18, 7, 11, '#8fc3d8'); q(86, 18, 7, 2, '#dff2f8'); q(5, 31, 90, 3, '#f6e6c0'); for (let i = 0; i < 4; i++) { q(22 + i * 13, 37, 11, 9, '#33405c'); q(22 + i * 13, 37, 11, 5, '#6f9ab8'); q(23 + i * 13, 37, 3, 2, '#c4e6f2'); }
  q(8, 36, 11, 21, '#4a3248'); q(9, 37, 9, 20, '#7a5a5c'); q(77, 37, 16, 11, '#33405c'); q(77, 37, 16, 6, '#8fc3d8'); q(83, 36, 1, 12, R); q(91, 49, 4, 4, '#ffe9a0'); q(5, 48, 3, 3, '#ff9a7a'); q(94, 50, 3, 7, '#c4ccd8');
  const s = X(30, 40); b(s, 23, 40, 10, OUT); sign(g, '8 KOPI', s + 20, 25, '#ffe45a');
  for (const x of [28, 76]) { const c = way > 0 ? x : 100 - x; oval(g, c, 57, 7, 7, '#2a2434'); oval(g, c, 57, 4, 4, '#a4a8b8'); oval(g, c, 57, 2, 2, '#5a5a70'); const a = f * Math.PI / 4; b(Math.round(c - .5 + Math.cos(a) * 3), Math.round(56.5 + Math.sin(a) * 3), 1, 1, '#ffffff'); }
  return finish(g, .05, .12);
}
function taxiArt(way, f) {
  const g = sheet(62, 40), b = (...a) => box(g, ...a), K = '#33384e', H = lt(K, .3), X = (x, w) => way > 0 ? x : 62 - x - w, q = (x, y, w, h, c) => b(X(x, w), y, w, h, c);
  q(4, 34, 54, 4, '#2a1c4866'); q(12, 4, 30, 14, K); q(13, 4, 28, 6, H); q(14, 3, 26, 1, H); q(4, 17, 54, 17, K); q(4, 17, 54, 2, H); q(43, 15, 14, 3, K); q(16, 11, 10, 8, '#6f9ab8'); q(28, 11, 11, 8, '#8fc3d8'); q(17, 11, 3, 2, '#dff2f8'); q(21, 1, 11, 4, '#ffb03a'); q(55, 22, 3, 4, '#ffe9a0'); q(4, 23, 2, 3, '#ff7a6a'); q(27, 19, 1, 13, '#23283c'); q(22, 24, 3, 1, '#c4ccd8');
  for (const x of [15, 47]) { const c = way > 0 ? x : 62 - x; oval(g, c, 33, 5, 5, '#1c1828'); oval(g, c, 33, 3, 3, '#a4a8b8'); b(Math.round(c - .5 + Math.cos(f * .8) * 2), Math.round(32.5 + Math.sin(f * .8) * 2), 1, 1, '#ffffff'); } return finish(g, .08, .14);
}
function swanArt(f) { const g = sheet(28, 24), b = (...a) => box(g, ...a), W = '#ffffff'; oval(g, 11, 15, 9, 5, W); oval(g, 9, 13, 6, 3, '#e4eaf4'); b(3, 11, 4, 3, W); for (let i = 0; i < 10; i++) b(19 + Math.round(Math.sin(i / 9 * 3) * 2), 5 + i, 3, 1, W); pill(g, 18, 3, 6, 4, 1, W); b(23, 5, 3, 2, '#f08a3a'); b(21, 4, 1, 1, OUT); b(3 + f * 2, 20, 18, 1, '#dcf2f4'); return finish(g, .04, .12); }
// Whoever lives in the loch: only a head, a neck and two humps. up is how far out of the water it is.
function monsterArt(up) {
  if (up < .06) return sheet(96, 58).canvas;
  const g = sheet(96, 58), C = '#5fae8c', b = (...a) => box(g, ...a), d = Math.round((1 - up) * 46);
  g.save(); g.beginPath(); g.rect(0, 0, 96, 50); g.clip(); for (const [x, r] of [[54, 15], [80, 11]]) { oval(g, x, 52 + d, r, r + 2, C); oval(g, x - 3, 48 + d, r - 7, r - 7, lt(C, .3)); for (let i = -1; i < 2; i++) b(x + i * 6 - 1, 52 - r - 3 + d + Math.abs(i) * 3, 3, 4, '#f2c14a'); }
  for (let i = 0; i < 40; i++) { const x = 21 + Math.round(Math.sin(i / 13) * 5), w = 8 + (i > 28 ? (i - 28) / 3 | 0 : 0); b(x, 12 + i + d, w, 1, C); b(x, 12 + i + d, 2, 1, lt(C, .35)); b(x + w - 2, 12 + i + d, 2, 1, dk(C, .25)); if (i % 7 < 3) b(x + 3, 12 + i + d, 3, 1, '#c8e8b0'); }
  pill(g, 8, 3 + d, 22, 13, 4, C); pill(g, 9, 4 + d, 14, 4, 2, lt(C, .3)); b(6, 9 + d, 8, 6, C); b(16, 6 + d, 4, 5, '#ffffff'); b(16, 7 + d, 2, 3, OUT); b(7, 10 + d, 1, 1, OUT); b(8, 13 + d, 9, 1, OUT); b(16, 12 + d, 1, 1, OUT); b(24, d, 2, 4, '#f2c14a'); b(28, 1 + d, 2, 4, '#f2c14a'); b(19, 11 + d, 3, 2, '#f49ab0'); g.restore();
  const h = sheet(96, 58); h.drawImage(finish(g, .05, .14), 0, 0); for (const [x, w] of [[14, 24], [38, 34], [68, 24]]) { box(h, x, 49, w, 2, '#dcf2f4'); box(h, x + 4, 52, w - 8, 1, '#a8d4dc'); } return h.canvas;
}
function giftCartArt() {
  const g = sheet(72, 72), b = (...q) => box(g, ...q); for (const x of [8, 61]) b(x, 24, 3, 40, '#6a4a34'); slab(g, 5, 42, 62, 11, 14, '#2f4a8a', '#d8a870'); for (let i = 0; i < 5; i++) { const x = 9 + i * 12; if (i % 3 === 0) { b(x, 40, 9, 7, '#d8332f'); b(x + 1, 41, 7, 2, '#a8dcec'); } else if (i % 3 === 1) { oval(g, x + 4, 42, 4, 4, '#c4e6f2'); b(x + 1, 46, 7, 2, '#8a5a34'); b(x + 3, 41, 2, 3, '#ffffff'); } else { b(x, 40, 8, 8, '#4f9a7a'); b(x, 40, 8, 2, '#f2c14a'); } }
  for (let i = 0; i < 8; i++) for (let y = 0; y < 28; y++) { const c = ['#d8332f', '#fffaf0', '#2f4a8a', '#fffaf0'][i % 4]; b(4 + i * 8, 4 + y, 8, 1, y < 9 ? lt(c, .22) : y < 11 ? lt(c, .6) : y > 23 ? dk(c, .22) : c); } b(4, 32, 64, 1, '#3a2438'); for (let i = 0; i < 8; i++) b(5 + i * 8, 33, 6, 3, ['#a82820', '#d8d0c4', '#203468', '#d8d0c4'][i % 4]); for (const x of [16, 56]) { oval(g, x, 64, 6, 6, '#4a3040'); oval(g, x, 64, 3, 3, '#c89a5a'); }
  return finish(g, .05, .12);
}
function coachStopArt() { const g = sheet(64, 72), b = (...q) => box(g, ...q); b(6, 26, 3, 42, '#33384e'); b(55, 26, 3, 42, '#33384e'); b(10, 30, 44, 24, '#a8dcec88'); b(10, 30, 44, 1, '#eefafc'); slab(g, 12, 52, 40, 8, 5, '#a8302c', '#e0605a'); for (const x of [15, 46]) b(x, 63, 3, 5, '#33384e'); for (let y = 0; y < 18; y++) b(2, 4 + y, 60, 1, y < 2 ? '#f0847a' : y % 6 === 5 ? '#b82c2a' : '#d8433f'); b(2, 22, 60, 13, '#2a2f48'); b(2, 22, 60, 1, '#5a6288'); sign(g, 'AIRPORT', 32, 25, '#ffffff'); return finish(g, .06); }
function pineArt(seed, H = 92) { const W = H * .56 | 0, g = sheet(W, H), cx = W >> 1, C = ['#a4cc88', '#64a068', '#3f7a58', '#2b5a4c']; oval(g, cx, H - 5, W * .3 | 0, 4, UK.under); box(g, cx - 3, H - 18, 6, 14, '#6a4636'); box(g, cx - 3, H - 18, 2, 14, '#9a6a4a'); for (let k = 5; k >= 0; k--) { const y0 = 3 + k * H * .13 | 0, h = H * .24 | 0, half = 5 + k * W * .078; for (let j = 0; j < h; j++) { const w = half * (j / h) ** .8 + 1; for (let i = Math.round(-w); i <= w; i++) { const u = i / w, n = hash(i + seed * 7, y0 + j), rag = j > h - 4 && n > .5; if (rag) continue; box(g, cx + i, y0 + j, 1, 1, C[Math.max(0, Math.min(3, Math.round(1.4 + u * 1.1 + j / h * .9 - .7 + (n - .5) * 1.1)))]); } } } return finish(g, .04, .08); }

/* ---------- The place itself ---------- */

const UK_TREES = [[214, 744, 106, 96, 1], [22, 742, 96, 88, 0], [596, 486, 92, 84, 0], [842, 520, 104, 96, 1], [598, 742, 104, 94, 1], [862, 726, 96, 88, 0]];
const UK_PINES = [[592, 236, 92], [622, 254, 74], [646, 226, 84], [868, 246, 96], [848, 300, 70], [578, 296, 66]];
const UK_LAMPS = [[372, 430], [372, 548], [366, 690], [206, 398], [566, 398], [690, 398]];
// [kind, x, foot]: 2 is a pair with a slab on top, 1 a tall stone, 0 a low one
const STONES = [[2, 660, 516], [2, 728, 506], [2, 794, 524], [1, 826, 566], [1, 622, 560], [2, 782, 622], [1, 712, 632], [0, 664, 616], [0, 738, 566], [1, 690, 566]];
const SHEEP = [[684, 510, 1], [846, 564, -1], [690, 628, 1]];
function ukPlace() {
  const r = { id: 'uk', name: 'United Kingdom', w: UW, h: UH, exit: null, props: [], smoke: [], windows: [], steam: [], things: [], folk: [] };
  r.mw = UW >> 1; r.mh = UH >> 1; r.walls = new Uint8Array(r.mw * r.mh);
  const near = [[0, 0, 402, 316], [22, 520, 236, 50], [22, 612, 96, 22], [246, 656, 104, 42], [274, 432, 28, 10], [306, 500, 62, 14], [662, 456, 28, 10], [30, 384, 60, 10],
    [692, 190, 180, 44], [660, 424, 200, 8], [668, 708, 170, 8], ...UK_TREES.map(([x, y, w]) => [x - w * .05, y - 8, w * .1, 5]), ...UK_PINES.map(([x, y]) => [x - 5, y - 7, 10, 4]), ...UK_LAMPS.map(([x, y]) => [x - 4, y - 5, 8, 4]), ...STONES.map(([k, x, y]) => [x - (k === 2 ? 27 : 10), y - 11, k === 2 ? 54 : 20, 9])];
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) {
    const x = i * 2 + 1, y = j * 2 + 1; let no = x < 14 || x > UW - 14 || y < 208 || y > UH - 10 || inLoch(x, y, 7);
    if (inRiver(x, y, 8) && (y < DECK[0] + 4 || y > DECK[1] - 4)) no = true;
    if (!no) no = near.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && y > b - 1 && y < b + h + 1); r.walls[j * r.mw + i] = no ? 1 : 0;
  }
  r.solid = [];
  r.things.push({ id: 'clock', x: 330, y: 312, h: 90, label: 'Take a photo of the clock tower', hit: [298, 84, 362, 318], spot: { x: 330, y: 324 } },
    { id: 'museum', x: 140, y: 566, h: 60, label: 'Go into the museum', hit: [20, 390, 260, 576], spot: { x: 140, y: 584 } },
    { id: 'phone', x: 288, y: 440, h: 58, label: 'Use the phone box', hit: [272, 382, 304, 444], spot: { x: 288, y: 454 } },
    { id: 'gifts', x: 337, y: 512, h: 66, label: 'Buy a souvenir', hit: [301, 442, 373, 516], spot: { x: 337, y: 526 } },
    { id: 'tea', x: 298, y: 696, h: 80, label: 'Have afternoon tea', hit: [242, 582, 354, 700], spot: { x: 298, y: 712 } },
    { id: 'dino', x: 70, y: 632, h: 60, label: 'Look at the skeleton', hit: [16, 562, 124, 636], spot: { x: 72, y: 648 } },
    { id: 'stones', x: 676, y: 466, h: 34, label: 'Read the sign', hit: [658, 430, 694, 470], spot: { x: 676, y: 480 } },
    { id: 'coach', x: 60, y: 392, h: 62, label: 'Fly home', hit: [28, 322, 92, 396], spot: { x: 60, y: 404 } },
    { id: 'loch', x: 716, y: 296, h: 26, label: 'Look into the lake', hit: [612, 224, 860, 300], spot: { x: 716, y: 316 } },
    ...SHEEP.map(([x, y, way], i) => ({ id: 'sheep', n: i, x, y, h: 26, label: 'Look behind the stone', hit: [x - 18, y - 26, x + 18, y + 4], spot: { x: x + way * 22, y: y + 14 } })));
  r.folk.push({ id: 'arthur', name: 'Arthur', extra: 1, x: 170, y: 392, h: 38 }, { id: 'tom', name: 'Tom', extra: 1, x: 612, y: 600, h: 40 }, { id: 'isla', name: 'Isla', extra: 1, x: 780, y: 320, h: 37 });
  return r;
}
// Water with soft ripples, a little darker under the banks
function ukWater(g, x, y, W) { const v = haze(x * .05, y * .3, 5) + (haze(x * .02, y * .06, 8) - .5) * .8; box(g, x, y, 2, 1, v < .36 ? W[0] : v < .72 ? mix(W[0], W[1], .7) : v < .86 ? W[1] : mix(W[1], W[2], .5)); }
function ukSea(g, W) { for (let y = 176; y < UH; y++) for (let x = 370; x < UW; x += 2) if (inRiver(x, y) || inLoch(x, y)) ukWater(g, x, y, W); }
function paintUK(place) {
  const S = UK, g = sheet(UW, UH), b = (...a) => box(g, ...a);
  Object.assign(place, { sky: {}, land: {}, S, high: 184, sun: [560, 96], moon: [240, 40], since: '', told: new Set(), found: new Set(), rise: 0,
    dusk(d) { const p = sheet(UW, UH); ukSea(p, PINK_WATER); p.globalCompositeOperation = 'destination-out'; p.fillRect(360, DECK[0] - 8, 210, DECK[1] - DECK[0] + 46); d.globalAlpha = .78; d.drawImage(p.canvas, 0, 0); d.globalAlpha = 1; } });
  place.clouds = [[90, 96, 120, 1], [250, 52, 70, 2], [430, 92, 130, 3], [640, 70, 110, 4], [800, 108, 90, 5], [-50, 60, 100, 6], [540, 34, 60, 7]].map(([x, y, w, k]) => ({ x, y, w, pace: 3 + (k % 3) * 1.4, pics: {}, k }));
  // far away: green hills, then the rooftops of London on one side and purple Scottish hills on the other
  hills(g, UW, 172, [[120, 26, 150], [430, 22, 130], [560, 30, 120]], S.hills[0], 3); hills(g, UW, 176, [[690, 62, 110], [840, 78, 120]], '#a49cc4', 5); hills(g, UW, 180, [[620, 30, 90], [760, 44, 100]], '#8a94a8', 7);
  for (let x = 0; x < 392; x += 0) { const n = hash(x, 77), w = 14 + n * 20 | 0, h = 12 + hash(x, 78) * 26 | 0; b(x, 176 - h, w, h + 30, n > .5 ? '#a4b4c8' : '#94a6be'); if (n > .8) b(x + (w >> 1), 176 - h - 8, 2, 8, '#94a6be'); for (let k = 4; k < h; k += 6) for (let i = 3; i < w - 3; i += 5) b(x + i, 176 - h + k, 2, 2, '#c4d2e0'); x += w + 1; }
  // grass everywhere, in soft patches
  b(0, 176, UW, UH - 176, S.grass); for (let y = 176; y < UH; y += 2) for (let x = 0; x < UW; x += 4) { const v = haze(x * .024, y * .05, 11) + (hash(x, y) - .5) * .16; if (v > .62) b(x, y, 4, 2, mix(S.grass, S.blade, .6)); else if (v < .3) b(x, y, 4, 2, lt(S.grass, .16)); }
  for (let i = 0; i < 800; i++) { const x = hash(i, 31) * UW | 0, y = 184 + hash(i, 32) * (UH - 190) | 0; b(x, y, 1, 3, S.blade); b(x + 2, y - 1, 1, 4, S.blade); }
  shoreBush(g, UW, 190, 16, ['#6cae64', '#3f7a50'], 21); for (let x = 560; x < UW; x += 2) { const h = 4 + haze(x * .06, 4, 9) * 8 | 0; b(x, 184 - h, 2, h, x % 6 < 2 ? '#a07ab4' : '#7c9a78'); }
  for (let i = 0; i < 260; i++) { const x = 566 + hash(i, 61) * 308 | 0, y = 196 + hash(i, 62) * 124 | 0; if (!inLoch(x, y, 5)) { b(x, y, 3, 2, ['#b084c4', '#9468ac', '#c8a0d4'][i % 3]); b(x + 1, y + 2, 1, 1, '#5a8a4c'); } }
  // the city side is paved
  const flags = (x, y, w, h, c) => { b(x, y, w, h, c); for (let j = 0, r = 0; j < h; j += 12, r++) { b(x, y + j, w, 1, dk(c, .12)); for (let i = (r & 1) * 9; i < w; i += 18) { b(x + i, y + j, 1, Math.min(12, h - j), dk(c, .12)); if (hash(i + x, j + y) > .7) b(x + i + 1, y + j + 1, Math.min(17, w - i - 1), Math.min(11, h - j - 1), dk(c, .04)); } } };
  flags(0, 306, 400, 24, '#cfc8cc'); flags(0, 372, 400, 34, '#cfc8cc'); flags(258, 406, 142, UH - 406, '#d6cdc4'); flags(14, 566, 250, 94, '#dccfc0');
  // a flower bed on each side of the museum steps
  for (const x of [28, 196]) { pill(g, x, 584, 48, 16, 3, '#a8a0a8'); b(x + 2, 586, 44, 11, '#4f8a48'); for (let i = 0; i < 26; i++) b(x + 3 + hash(i, x) * 41 | 0, 587 + hash(i, x + 1) * 8 | 0, 2, 2, ['#f08aa0', '#ffe27a', '#ffffff', '#e0503f'][i % 4]); }
  // the river and the lake, with grassy or stone banks
  ukSea(g, S.water);
  for (let y = 178; y < UH; y++) { const m = riverMid(y), h = riverHalf(y), L = Math.round(m - h), Rr = Math.round(m + h); if (y > DECK[0] - 6 && y < DECK[1] + 6) continue; b(L - 7, y, 7, 1, '#ece4dc'); b(L - 7, y, 1, 1, '#a49ca8'); b(L - 1, y, 1, 1, '#8c8494'); b(L, y, 6, 1, y % 5 === 4 ? '#6a6274' : '#8a8292'); b(L + 6, y, 3, 1, dk(S.water[0], .25)); if (y % 14 < 2) b(L - 6, y, 5, 1, '#c4bcc0'); b(Rr - 3, y, 3, 1, dk(S.water[0], .2)); b(Rr, y, 3, 1, '#b08a5c'); b(Rr + 3, y, 2, 1, S.blade); if (hash(y, 91) > .7) { b(Rr - 1, y - 5, 1, 7, '#5a8a48'); b(Rr + 1, y - 7, 1, 8, '#7cac58'); } }
  for (let x = 600; x < 868; x++) for (let y = 216; y < 312; y++) { if (inLoch(x, y) && !inLoch(x, y - 1)) { for (let k = 0; k < 6; k++) b(x, y + k, 1, 1, k < 2 ? lt(S.grass, .2) : k > 4 ? '#6a5240' : x % 6 === 1 ? '#c49a68' : '#a07a50'); b(x, y + 6, 1, 2, dk(S.water[0], .25)); } else if (!inLoch(x, y) && inLoch(x, y - 1)) { b(x, y - 1, 1, 1, S.water[2]); b(x, y, 1, 4, '#dcc898'); b(x, y + 4, 1, 1, '#b8a474'); if (hash(x, 37) > .66) b(x, y - 5, 1, 8, hash(x, 38) > .5 ? '#7cac58' : '#5a8a48'); } }
  for (const [x, y, r] of [[436, 184, 10], [450, 182, 9], [464, 183, 8], [430, 190, 8]]) { oval(g, x, y, r, r - 2, '#3f7a50'); oval(g, x - 2, y - 2, r - 3, r - 4, '#6cae64'); }
  // the road, straight over the bridge. Both sides have double yellow lines, and everybody drives on the left
  const [r0, r1] = DECK; b(0, r0, UW, r1 - r0, '#5f5c72'); for (let i = 0; i < 420; i++) b(hash(i, 45) * UW | 0, r0 + 2 + hash(i, 46) * (r1 - r0 - 5) | 0, 3, 1, i % 2 ? '#6e6a80' : '#545068'); for (let x = 4; x < UW; x += 26) b(x, 351, 14, 2, '#f4f2f8'); for (const y of [r0 + 3, r0 + 6, r1 - 5, r1 - 8]) for (let x = 0; x < UW; x += 1) if (hash(x >> 3, y) > .12) b(x, y, 1, 1, '#f0c44a');
  b(0, r0 - 3, UW, 3, '#ece8ee'); b(0, r0 - 1, UW, 1, '#8c8698'); b(0, r1, UW, 3, '#ece8ee'); b(0, r1 + 3, UW, 1, '#8c8698');
  for (const x of [226, 638]) for (let i = 0; i < 5; i++) b(x + i * 9 - 4, r0 + 1, 5, r1 - r0 - 2, '#f4f2f8');
  // under the bridge: its front edge, its shadow on the water, and two great stone feet
  b(384, r1 + 3, 162, 10, '#4f88b4'); b(384, r1 + 3, 162, 2, '#a4d0e8'); for (let x = 386; x < 546; x += 8) b(x, r1 + 6, 4, 5, '#8cc0dc'); b(384, r1 + 13, 162, 9, '#1c284866'); b(384, r0 - 6, 162, 4, '#4f88b4');
  for (const x of [413, 517]) { for (let j = 0; j < 30; j++) { const w = 21 + j * .28 - (j > 25 ? (j - 25) * 1.4 : 0); for (let i = -w | 0; i < w; i++) b(x + i, r1 + 4 + j, 1, 1, j < 3 ? '#f0e8dc' : (j % 5 === 4 || (i + 60 + (j / 5 & 1) * 5) % 10 === 0) ? '#a89c94' : i < -w * .5 ? '#e4dace' : i > w * .4 ? '#b0a49c' : '#cfc4b8'); } b(x - 27, r1 + 32, 54, 2, '#dcf2f466'); }
  // country paths: from the road to the stones, and along the lake
  const track = (pts, wide) => { for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.hypot(x1 - x0, y1 - y0) / 2 | 0; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = wide + haze(i * .2, k, 4) * 6; for (let q = -w; q < w; q += 2) b(Math.round(x + q), Math.round(y + (hash(q, i) - .5) * 3), 2, 5, hash(q + i, k) > .9 ? dk(S.path, .14) : S.path); } } };
  b(560, 306, UW - 560, 21, S.path); for (let i = 0; i < 120; i++) b(562 + hash(i, 53) * 314 | 0, 308 + hash(i, 54) * 16 | 0, 3, 1, dk(S.path, .13)); b(560, 378, UW - 560, 20, S.path); for (let i = 0; i < 120; i++) b(562 + hash(i, 55) * 314 | 0, 380 + hash(i, 56) * 15 | 0, 3, 1, dk(S.path, .13));
  track([[648, 396], [640, 440], [612, 520], [614, 600], [650, 660], [740, 676], [826, 650]], 9);
  // the ground inside the circle is worn pale by a few thousand years of visitors
  for (let y = -52; y < 60; y++) { const w = 104 * Math.sqrt(1 - (y / 62) ** 2) + haze(y * .2, 3, 6) * 8; for (let x = -w | 0; x < w; x += 2) if (haze((x + 200) * .06, (y + 90) * .1, 14) > .34 + Math.abs(x / w) ** 4 * .5) b(726 + x, 570 + y, 2, 1, hash(x, y) > .85 ? '#a8bc70' : '#9cc274'); }
  // dry stone walls and daisies
  for (const [x, y, w] of [[660, 432, 200], [668, 716, 170]]) for (let i = 0; i < w; i += 7) { const h = 9 + hash(i, y) * 3 | 0; b(x + i, y - h, 7, h, OUT); b(x + i, y - h, 6, h - 1, ['#b4aeb4', '#a49ea8', '#c4beC0'.toLowerCase()][i / 7 % 3 | 0]); b(x + i, y - h, 6, 2, '#dcd8dc'); b(x + i, y - (h >> 1), 6, 1, '#7c7684'); b(x + i, y, 7, 2, '#2a1c4830'); }
  for (let i = 0; i < 190; i++) { const x = 562 + hash(i, 51) * 310 | 0, y = 410 + hash(i, 52) * 340 | 0; b(x, y, 3, 2, i % 3 ? '#ffffff' : '#ffe27a'); b(x + 1, y, 1, 1, '#f2c14a'); } for (let i = 0; i < 40; i++) { const x = 16 + hash(i, 57) * 236 | 0, y = 672 + hash(i, 58) * 78 | 0; b(x, y, 3, 2, i % 3 ? '#ffffff' : '#ffe27a'); }
  ukSunny = Date.now() / 1000 + 25; place.floor = g.canvas; place.props = [];
  const put = (img, x, y, o) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, fps: 3, x, y, ...o }; place.props.push(p); return p; };
  const panes = (n, W = 62) => Array.from({ length: n }, (_, i) => [3 + i * W, i]);
  put(terraceArt(4), 134, 314, { glow: panes(4).flatMap(([x, i]) => [[x + 24, 36, 12, 10], ...[8, 25, 42].filter(w => (i * 3 + w) % 4).map(w => [x + w, 72, 11, 15]), [x + 8, 101, 21, 15]]), halo: panes(4).map(([x]) => [x + 18, 108]) });
  put(clockTowerArt(), 330, 314, { glow: [[20, 74, 36, 36]], halo: [[38, 92]] }); put(towerBridgeArt(), 465, 330, { z: -2, glow: [66, 170].flatMap(X => [[X + 12, 66, 24, 14], [X + 12, 96, 24, 14]]), halo: [66, 170].flatMap(X => [[X + 24, 74], [X + 24, 104]]) }); put(bridgeRailArt(), 465, 380, { z: 2 });
  put(museumArt(), 140, 572, { glow: [...[4, 162].flatMap(x => [110, 142].flatMap(y => [0, 1, 2, 3].map(i => [x + 10 + i * 17, y - 1, 6, 21]))), [110, 126, 24, 46], [98, 91, 47, 15]], halo: [[122, 150], [40, 150], [204, 150]] }); put(dinoArt(), 70, 634, {});
  put(phoneBoxArt(), 288, 442, { glow: [[7, 13, 20, 42]], halo: [[17, 36]] }); put(giftCartArt(), 337, 514, { glow: [[6, 36, 60, 12]], halo: [[36, 44]] }); put(coachStopArt(), 60, 394, { glow: [[2, 22, 60, 13]], halo: [[32, 32]] }); put(teaRoomArt(), 298, 698, { glow: [[13, 83, 28, 21], [70, 83, 28, 21], [51, 82, 10, 14], [9, 63, 94, 10]], halo: [[27, 94], [84, 94]] });
  put(castleArt(), 782, 232, { glow: [[70, 53, 38, 11], [70, 75, 5, 12], [104, 75, 5, 12], [36, 89, 16, 11], [128, 89, 30, 11]], halo: [[88, 60], [46, 94], [142, 94]] });
  UK_LAMPS.forEach(([x, y]) => put(lampPostArt(), x, y, { glow: [[9, 6, 9, 12]], halo: [[13, 12]] })); UK_TREES.forEach(([x, y, w, h, k], i) => put(sakura(w, h, i + 5, S, k), x, y)); UK_PINES.forEach(([x, y, h], i) => put(pineArt(i, h), x, y));
  STONES.forEach(([k, x, y], i) => put(stoneArt(k, i * 5 + 2), x, y)); put(boardArt(), 676, 468, {}); put(postbox(), 246, 396, {}); put(bench(), 330, 574, {}); [[28, 700, 1], [120, 690, 3], [252, 726, 5], [560, 640, 2], [752, 700, 4], [866, 640, 6]].forEach(([x, y, k]) => put(bush(['#5fa85a', '#4f9a62', '#74b25a'][k % 3], k, ['#f08aa0', '#ffffff', '#e8a0d0'][k % 3]), x, y, {})); put(bench(), 676, 398, {}); put(tiedBoat('#c8433a'), 424, 560, { z: -300 });
  // sheep hide with only a bit of wool showing, until you find them
  place.sheep = SHEEP.map(([x, y, way], i) => put([sheepArt(0, way), sheepArt(1, way)], x, y - 6, { roams: 1, still: 1, n: i }));
  for (const [x, y, k] of [[640, 700, 1], [588, 566, -1], [842, 690, -1], [590, 424, 1]]) put([sheepArt(0, k), sheepArt(1, k)], x, y, { fps: 1 + (x % 3) * .4 });
  // things that move: buses and a taxi on the road, swans on the river, and somebody in the lake
  const wheels = (art, way) => [0, 1, 2, 3].map(f => art(way, f)), glow = way => [[way > 0 ? 9 : 13, 18, 78, 11], [way > 0 ? 22 : 27, 37, 51, 10]];
  place.traffic = [put(wheels(busArt, 1), 180, 350, { roams: 1, way: 1, long: 50, pace: 58, glow: glow(1), halo: [[94, 48]] }), put(wheels(busArt, -1), 640, 371, { roams: 1, way: -1, long: 50, pace: 52, glow: glow(-1), halo: [[6, 48]] }), put(wheels(taxiArt, 1), -260, 350, { roams: 1, way: 1, long: 30, pace: 58, glow: [[16, 11, 24, 8], [55, 22, 3, 4]], halo: [[57, 24]] })];
  place.swans = [[446, 470], [470, 640]].map(([x, y], i) => put([swanArt(0), swanArt(1)], x, y, { roams: 1, z: -200, home: [x, y], k: i })); place.nessie = put(monsterArt(0), 740, 284, { roams: 1, z: -60, up: 0 });
  return place;
}
// Every frame while you are there. people is everybody a bus should stop for.
const nessies = [];
function ukMove(place, dt, t, people, calm2) {
  for (const p of place.swans) { const q = t * .16 + p.k * 2, y = p.home[1] + Math.sin(q * 1.3) * 34; p.y = Math.round(y); p.x = Math.round(riverMid(y) + Math.sin(q) * 40); }
  const n = place.nessie; n.up = Math.max(0, Math.min(1, n.up + (place.rise > t ? dt : -dt) * (calm2 ? 99 : 1.5))); const k = Math.round(n.up * 12); n.img = nessies[k] ||= monsterArt(k / 12);
  if (calm2) return;
  for (const c of place.traffic) {
    const nose = c.x + c.way * c.long, stop = people.some(p => Math.abs(p.y - c.y + 2) < 13 && (p.x - nose) * c.way > -c.long * 2 && (p.x - nose) * c.way < 34) || place.traffic.some(o => o !== c && o.way === c.way && (o.x - c.x) * c.way > 0 && (o.x - c.x) * c.way < o.long + c.long + 16);
    c.now = Math.max(0, Math.min(c.pace, (c.now ?? c.pace) + (stop ? -190 : 60) * dt)); c.run = (c.run || 0) + c.now * dt; c.fps = c.now > 2 ? 9 : 0; c.x += c.way * c.now * dt; if (c.way > 0 ? c.x > UW + 90 : c.x < -90) c.x = c.way > 0 ? -90 - hash(t | 0, 3) * 160 : UW + 90 + hash(t | 0, 4) * 160;
  }
}

/* ---------- The weather, which cannot make up its mind ---------- */

// It goes sun, drizzle, fog and back again by the clock, so friends who are there together get the same weather.
// The first little while after you land is always sunny, so you get to see the place.
let ukSkies = '', ukSunny = 0;
const UK_WEATHER = [['sun', 34], ['rain', 28], ['fog', 26]], UK_ROUND = UK_WEATHER.reduce((n, w) => n + w[1], 0);
function ukNow() { if (ukSkies) return [ukSkies, 1]; const now = Date.now() / 1000, since = now - ukSunny; if (since < 0) return ['sun', 1]; let s = now % UK_ROUND; for (const [kind, secs] of UK_WEATHER) { if (s < secs) return [kind, Math.min(1, s / 4, (secs - s) / 4, since / 4)]; s -= secs; } return ['sun', 1]; }
const UK_NEWS = { rain: 'Oh. Here comes the drizzle', fog: 'And now it\'s foggy', sun: 'The sun is out! Quick, enjoy it' };
function ukAir(g, cx, cy, vw, vh, t, { raining, dark }) {
  if (!raining) return; const [kind, k] = ukNow(); if (kind === 'sun') return; g.save(); g.beginPath(); g.rect(-cx, -cy, UW, UH); g.clip();
  if (kind === 'rain') { g.globalCompositeOperation = 'multiply'; g.globalAlpha = k * .3; box(g, 0, 0, vw, vh, '#8a9cb8'); g.restore(); return; }
  const c = dark > .5 ? '#8a98c4' : '#f0f4f8'; g.globalAlpha = k * (dark > .5 ? .2 : .3); box(g, 0, 0, vw, vh, c);
  for (let i = 0; i < 15; i++) { const w = 120 + hash(i, 71) * 160 | 0, h = 16 + hash(i, 72) * 22 | 0, span = UW + w * 2, x = Math.round(((hash(i, 73) * span + t * (7 + i % 4 * 4)) % span) - w - cx), y = Math.round(90 + i * 45 + Math.sin(t * .3 + i) * 6 - cy); if (x > vw || x + w < 0 || y > vh || y + h < 0) continue; g.globalAlpha = k * (.16 + hash(i, 74) * .16); for (const [q, r, up] of [[.5, .5, 0], [.3, .26, .5], [.66, .22, .4]]) oval(g, x + (w * q | 0), y - (h * up | 0), w * r | 0, h >> 1, c); }
  g.restore();
}

/* ---------- Passport stamps ---------- */

const UK_INK = { clock: '#a8342c', museum: '#7a4a9c', stones: '#4a7a3a', castle: '#2a6a8c' }, ukStamps = {};
const ukStamp = id => ukStamps[id] ||= (() => {
  const g = sheet(72, 72), ink = UK_INK[id], b = (x, y, w, h) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), ink), cut = (x, y, w, h) => g.clearRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  const disc = (cx, cy, r, f) => { for (let y = Math.ceil(-r); y <= r; y++) { const l = Math.round(Math.sqrt(r * r - y * y)); f(cx - l, cy + y, l * 2, 1); } }, card = (o, r, f) => { for (let y = o; y < 72 - o; y++) { const k = Math.min(y - o, 71 - o - y), i = k < r ? Math.round(r - Math.sqrt(r * r - (r - k - .5) ** 2)) : 0; f(o + i, y, 72 - o * 2 - i * 2, 1); } };
  const word = (t, y) => { cut(36 - t.length * 3 - 3, y - 2, t.length * 6 + 5, 11); sign(g, t, 36, y, ink); };
  ({
    // a tall rounded card: the tower, a cloud and a bus
    clock() {
      card(1, 14, b); card(3, 12, cut); card(5, 11, b); card(6, 10, cut);
      b(35, 7, 2, 4); for (let i = 0; i < 9; i++) b(36 - i * .7, 10 + i, i * 1.4 + 1, 1); b(28, 19, 16, 38); for (const x of [30, 33, 38, 41]) cut(x, 38, 1, 17); disc(36, 28, 7, cut); disc(36, 28, 5.4, b); disc(36, 28, 4.4, cut); b(36, 24, 1, 5); b(36, 28, 3, 1); cut(28, 36, 16, 1);
      for (const [x, y, w] of [[11, 22, 12], [13, 19, 7], [50, 14, 11], [52, 11, 6]]) b(x, y, w, 3); b(47, 41, 17, 14); cut(49, 43, 13, 3); cut(49, 49, 13, 3); for (const x of [51, 60]) { disc(x, 55, 2.4, b); cut(x - 1, 54, 2, 2); } b(9, 57, 54, 1); word('LONDON', 60);
    },
    // a ticket with notched sides: the long-necked skeleton
    museum() {
      card(3, 5, b); card(5, 4, cut); card(7, 3, b); card(8, 3, cut); for (const x of [3, 69]) { disc(x, 36, 6, b); disc(x, 36, 4.4, cut); }
      const bone = (x0, y0, x1, y1, w, bend = 0) => { const n = Math.hypot(x1 - x0, y1 - y0) | 0; for (let i = 0; i <= n; i++) { const t = i / n; b(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * 3.14) * bend, w, w); if (i % 4 === 3) cut(x0 + (x1 - x0) * t + w - 1, y0 + (y1 - y0) * t + Math.sin(t * 3.14) * bend, 1, 1); } };
      bone(25, 31, 43, 30, 3, -3); bone(43, 29, 54, 14, 3, 3); bone(25, 31, 13, 43, 2, 4); b(53, 12, 8, 5); cut(55, 13, 2, 2); for (let i = 0; i < 5; i++) for (let k = 0; k < 10 - Math.abs(i - 2) * 2; k++) b(28 + i * 3.4 - Math.sin(k / 4) * 1.4, 33 + k, 1, 1); for (const x of [26, 41]) { bone(x, 34, x - 2, 43, 2); bone(x - 2, 43, x, 51, 2); b(x - 1, 51, 5, 2); } b(14, 53, 44, 2); word('MUSEUM', 57);
    },
    // an oval-ish pebble: the stones with the sun between them
    stones() {
      disc(36, 36, 35, b); disc(36, 36, 33, cut); disc(36, 36, 31.4, b); disc(36, 36, 30.4, cut); disc(36, 34, 8, b); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; for (let k = 11; k < 16; k++) b(36 + Math.cos(a) * k, 34 + Math.sin(a) * k, 2, 2); }
      for (const [x, y, w, h] of [[13, 32, 7, 20], [25, 32, 6, 20], [41, 32, 6, 20], [52, 32, 7, 20], [11, 27, 22, 6], [39, 27, 22, 6]]) { cut(x - 1, y - 1, w + 2, h + 2); b(x, y, w, h); cut(x + w - 2, y + 2, 1, h - 5); } b(8, 52, 56, 1); for (const x of [18, 34, 50]) b(x, 54, 5, 1); word('STONES', 57);
    },
    // a shield: the castle over the water, and three humps
    castle() {
      const shield = (o, f) => { for (let y = o; y < 72 - o; y++) { const k = y < 40 ? 0 : (y - 40) / (32 - o), w = (34 - o) * Math.sqrt(Math.max(0, 1 - k * k * .82)); f(36 - w, y, w * 2, 1); } }; shield(1, b); shield(3, cut); shield(5, b); shield(6, cut);
      b(24, 18, 24, 22); for (let x = 24; x < 48; x += 5) cut(x + 3, 18, 2, 3); for (const x of [16, 47]) { b(x, 23, 9, 18); for (let i = 0; i < 9; i++) b(x + 4.5 - i * .6, 14 + i, i * 1.2 + 1, 1); cut(x + 4, 28, 2, 5); } for (const x of [30, 40]) cut(x, 25, 2, 5); disc(36, 36, 4, cut); cut(32, 36, 8, 5); b(36, 9, 1, 9); b(37, 9, 7, 4); b(12, 41, 48, 1);
      for (const [x, r] of [[27, 4], [37, 5], [47, 3.4]]) for (let y = -r; y <= 0; y++) b(x - Math.sqrt(r * r - y * y), 49 + y, Math.sqrt(r * r - y * y) * 2, 1); for (let x = 14; x < 58; x++) b(x, 50 + Math.sin(x * .8), 1, 1); word('CASTLE', 54);
    },
  })[id]();
  for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) if (haze(x * .14, y * .14, 41) > .72 && hash(x + 9, y + id.length) > .74) cut(x, y, 1, 1);
  return g.canvas;
})();

/* ---------- Close-ups ---------- */

// Behind you in a London photo: the clock tower, the bridge, and a bus going past
const londonViews = {};
function londonBackdrop(g) { g.drawImage(londonViews[skyHour] ||= londonView(skyHour), 0, 0); }
function londonView(hour) {
  const S = UK, back = sheet(240, 190), g = sheet(240, 190), b = (...a) => box(g, ...a), C = (HOURS[hour] || S).cloud; back.drawImage(skyPic(S, hour || 'day', 240, 130, hour === 'dusk' ? [150, 70] : [150, 24]), 0, 0); cloud(back, 120, 60, 80, 3, C); cloud(back, 214, 40, 70, 4, C); cloud(back, 16, 50, 60, 5, C);
  hills(g, 240, 124, [[60, 16, 80], [200, 14, 60]], S.hills[0], 3); for (let x = 0; x < 240;) { const n = hash(x, 77), w = 10 + n * 14 | 0, h = 8 + hash(x, 78) * 18 | 0; b(x, 124 - h, w, h, n > .5 ? '#a4b4c8' : '#94a6be'); x += w + 1; }
  for (let y = 122; y < 150; y++) for (let x = 0; x < 240; x += 2) ukWater(g, x, y + 200, S.water);
  const pic = (img, x, foot, glow = []) => { g.drawImage(img, x, foot - img.height + 2); if (hour) lamps.push(...glow.map(([a, c, w, h]) => [x + a, foot - img.height + 2 + c, w, h])); }, lamps = [];
  // both stand across the water, so the wall in front hides their feet
  pic(towerBridgeArt(), 62, 180, [66, 170].flatMap(X => [[X + 12, 66, 24, 14], [X + 12, 96, 24, 14]])); for (let y = 138; y < 150; y++) for (let x = 78; x < 240; x += 2) ukWater(g, x, y + 200, S.water); pic(clockTowerArt(), -2, 234, [[20, 74, 36, 36]]);
  b(0, 148, 240, 42, '#cfc8cc'); b(0, 145, 240, 4, '#ece8ee'); b(0, 149, 240, 2, '#a49ca8'); for (let y = 152; y < 190; y += 12) { b(0, y, 240, 1, '#b0a8b4'); for (let x = (y / 12 & 1) * 10; x < 240; x += 20) b(x, y, 1, 12, '#b0a8b4'); }
  pic(busArt(-1, 0), 150, 164, [[13, 18, 78, 11], [27, 37, 51, 10]]); pic(phoneBoxArt(), 4, 180, [[7, 13, 20, 42]]);
  const lit = hour && shade(g.canvas, hour, null, lamps); back.drawImage(lit || g.canvas, 0, 0); return back.canvas;
}
// The museum hall. Tap each of the three things in it.
const EXHIBITS = [
  { name: 'Long-necked dinosaur', x: 54, y: 72, w: 116, h: 78, text: 'It ate leaves all day, never stopped, and still weighed less than two buses. The sign says please do not feed it.' },
  { name: 'Blue whale', x: 40, y: 14, w: 160, h: 38, text: 'The biggest animal there has ever been. Its heart is about the size of a small car. It hangs from the ceiling so nobody trips on it.' },
  { name: 'Rock from space', x: 186, y: 100, w: 42, h: 58, text: 'It fell out of the sky, landed in a field and gave one sheep a terrible fright. You are allowed to touch it, so of course you do.' },
];
ZOOMS.museum = { items: [], back(g) {
  const b = (...a) => box(g, ...a), C = '#dcb48c'; b(0, 0, 240, 190, dk(C, .12)); for (let y = 6; y < 130; y += 12) b(0, y, 240, 3, '#a4a0ac'); for (let x = 0; x < 5; x++) { const X = x * 52 - 10; for (let j = -20; j < 86; j++) { const w = j < 0 ? Math.round(Math.sqrt(400 - j * j)) : 20; b(X + 22 - w - 3, 44 + j, w * 2 + 6, 1, lt(C, .35)); } for (let j = -18; j < 86; j++) { const w = j < 0 ? Math.round(Math.sqrt(324 - j * j)) : 18; b(X + 22 - w, 44 + j, w * 2, 1, j < 20 ? '#5f7ca0' : '#6f8cae'); } b(X + 21, 26, 2, 104, lt(C, .3)); b(X + 4, 66, 36, 2, lt(C, .3)); b(X + 4, 98, 36, 2, lt(C, .3)); }
  b(0, 130, 240, 60, '#d8ccc0'); for (let y = 130, r = 0; y < 190; y += 10 + r * 2, r++) for (let i = 0; i < 13; i++) if (i + r & 1) b(i * 20 - r * 4, y, 20 + r, 10 + r * 2, '#b8aca8'); b(0, 129, 240, 2, dk(C, .4));
  // the whale on its wires
  for (const x of [74, 120, 164]) b(x, 0, 1, 22, '#4a4458'); const B = '#5a84b4'; for (let i = 0; i < 150; i++) { const t = i / 150, h = Math.round(15 * Math.sin(Math.min(1, t * 1.25 + .16) * Math.PI) ** .8 * (1 - t * .55)) + 2; b(44 + i, 32 - h, 1, h * 2, B); b(44 + i, 32 - h, 1, 3, lt(B, .3)); if (t < .6) { b(44 + i, 34, 1, h - 2, i % 5 === 4 ? '#8fb0cc' : '#cfe0ec'); } } b(60, 32, 3, 2, OUT); b(46, 35, 30, 1, dk(B, .4)); for (let i = 0; i < 16; i++) { b(88 + i, 42 + (i >> 1), 3, 4, dk(B, .1)); } for (let i = 0; i < 12; i++) { b(190 + i, 30 - i, 4, 4, B); b(190 + i, 32 + (i >> 1), 4, 3, dk(B, .16)); }
  g.drawImage(dinoArt(), 56, 78); b(186, 134, 42, 24, '#6a4a44'); b(186, 134, 42, 3, '#9a7468'); b(192, 142, 30, 8, '#f2dca0'); for (let i = 0; i < 4; i++) b(195, 144 + i * 2 - (i > 2 ? 9 : 0), 22 - i * 4, 1, '#8a6a4c'); b(188, 100, 38, 34, '#cfeaf455'); oval(g, 207, 121, 14, 11, '#5a5264'); oval(g, 204, 118, 9, 6, '#7c7288'); for (const [x, y] of [[199, 122], [208, 116], [213, 124], [204, 127]]) oval(g, x, y, 2, 2, '#3f384a'); b(188, 100, 38, 1, '#ffffff'); b(188, 100, 1, 34, '#ffffffaa'); b(225, 100, 1, 34, '#ffffffaa'); b(192, 104, 2, 16, '#ffffff88');
} };
// Afternoon tea: a stand with three plates, and a pot
const TEA_PLATES = [
  ['Top', [['Victoria sponge', '#f6cf86', '#e8586a'], ['Lemon tart', '#ffe45a', '#d89a4c'], ['Strawberry cupcake', '#f49ab0', '#c87a4c']]],
  ['Middle', [['Plain scones', '#e8b46c', '#fffaf0'], ['Fruit scones', '#dca45c', '#7a3a4c'], ['Cheese scones', '#f2c04a', '#d8843c']]],
  ['Bottom', [['Cucumber sandwiches', '#f0d4a0', '#6cb05a'], ['Egg sandwiches', '#f0d4a0', '#ffd22e'], ['Cheese sandwiches', '#c89058', '#ffb03a']]],
  ['Tea', [['Breakfast tea', '#b8643c'], ['Earl Grey', '#c8883c'], ['Teh tarik, somehow', '#d89a64']]],
];
function drawTea(g, pick) {
  const b = (...a) => box(g, ...a); b(0, 0, 240, 190, '#e4d4e0'); for (let x = 0; x < 240; x += 24) { b(x, 0, 12, 118, '#ecdfe8'); for (let y = 10; y < 116; y += 26) { oval(g, x + 6, y + (x / 24 & 1) * 13, 3, 3, '#e8a4b8'); b(x + 5, y + 3 + (x / 24 & 1) * 13, 2, 3, '#8fbf8a'); } }
  b(0, 118, 240, 72, '#fffaf4'); b(0, 118, 240, 3, '#d8ccd4'); for (let x = 0; x < 240; x += 20) for (let y = 126; y < 190; y += 20) b(x + (y / 20 & 1) * 10, y, 2, 2, '#f0d8e0');
  // the stand: a gold rod with a plate on each level
  b(97, 26, 3, 122, '#c8983c'); b(97, 26, 1, 122, '#ffe9a0'); oval(g, 98, 21, 6, 6, '#c8983c'); oval(g, 98, 21, 3, 3, '#e4d4e0');
  const foods = [(x, y, c, d, i) => { if (i === 0) { b(x, y - 11, 18, 5, c); b(x, y - 6, 18, 2, d); b(x, y - 4, 18, 5, c); b(x + 2, y - 12, 14, 1, '#ffffff'); } else if (i === 1) { b(x, y - 4, 18, 5, d); b(x + 1, y - 7, 16, 3, c); b(x + 7, y - 10, 4, 3, '#ffffff'); } else { b(x + 3, y - 5, 12, 6, d); oval(g, x + 9, y - 8, 8, 5, c); b(x + 7, y - 15, 4, 4, '#e0404a'); } },
    (x, y, c, d, i) => { pill(g, x, y - 11, 18, 12, 3, c); b(x + 1, y - 11, 16, 2, lt(c, .4)); b(x, y - 6, 18, 2, i ? dk(c, .2) : d); if (i) for (const [p, q] of [[4, 9], [10, 8], [7, 4], [13, 3]]) b(x + p, y - q, 2, 2, d); }, (x, y, c, d) => { for (let j = 0; j < 12; j++) b(x + 9 - j * .8, y - 11 + j, j * 1.6 + 1, 1, j < 3 ? dk(c, .12) : c); b(x + 1, y - 3, 17, 3, d); b(x, y, 19, 2, c); }];
  [[58, 24], [98, 34], [142, 45]].forEach(([y, r], i) => { oval(g, 98, y + 3, r + 2, 5, '#b8a8b8'); oval(g, 98, y + 1, r + 2, 5, '#ffffff'); oval(g, 98, y, r, 4, '#f4e8ee'); const n = i + 2, [, c, d] = TEA_PLATES[i][1][pick[i]]; for (let k = 0; k < n; k++) foods[i](Math.round(98 - n * 10.5 + k * 21 + 1), y - 1, c, d, pick[i]); b(98 - r - 2, y + 1, r * 2 + 4, 1, '#f0a0b8'); });
  // the pot and a cup
  g.save(); g.translate(8, -18);
  const [, brew] = TEA_PLATES[3][1][pick[3]], P = '#7ab4d8'; oval(g, 184, 144, 25, 19, P); oval(g, 180, 138, 16, 10, lt(P, .3)); oval(g, 184, 126, 11, 4, dk(P, .2)); oval(g, 184, 124, 9, 4, P); oval(g, 184, 119, 3, 3, '#ffe08a'); for (let i = 0; i < 14; i++) b(158 - i, 144 - i, 5, 6, P); for (let i = 0; i < 20; i++) { const a = -1.3 + i / 19 * 2.6; b(207 + Math.cos(a) * 11 | 0, 144 + Math.sin(a) * 13 | 0, 4, 4, dk(P, .12)); } for (const [x, y] of [[176, 146], [190, 150], [184, 140]]) { oval(g, x, y, 4, 4, '#ffffff'); oval(g, x, y, 2, 2, '#f0a0b8'); } g.restore(); g.save(); g.translate(-24, 4);
  oval(g, 184, 180, 26, 6, '#c8b8c8'); oval(g, 184, 178, 26, 6, '#ffffff'); pill(g, 168, 160, 32, 18, 4, '#ffffff'); oval(g, 184, 161, 16, 4, '#f0e4ea'); oval(g, 184, 161, 13, 3, brew); b(199, 164, 7, 2, '#ffffff'); b(204, 164, 2, 9, '#ffffff'); b(199, 172, 6, 2, '#ffffff'); g.restore();
}
let teaPick = [0, 0, 0, 0];
ZOOMS.tea = { items: [], back(g) { drawTea(g, teaPick); } };

// What the rest of the game needs to know
LANDS.uk = {
  name: 'United Kingdom', the: 'the UK', marks: UK_MARKS, inks: UK_INK, art: ukStamp, keepsakes: UK_GIFTS, hint: 'Look for the gift cart by the river.', home: 'coach', gaze: 560, k: .63,
  signs: [['CLOCK', 330, 210, 'clock', 'the clock tower'], ['MUSEUM', 140, 480, 'museum', 'the museum'], ['STONES', 726, 560, 'stones', 'the stone circle'], ['CASTLE', 790, 170, 'loch', 'the lake below the castle'], ['TEA', 298, 650, 'tea', 'the tea room'], ['PHONE', 288, 420, 'phone', 'the phone box'], ['AIRPORT', 70, 352, 'coach', 'the coach stop, to fly home']],
  labels: [['BRIDGE', 465, 300], ['RIVER', 462, 560], ['LAKE', 690, 262]], stops: { clock: 'clock', museum: 'museum', stones: 'stones', castle: 'loch' }, chats: UK_CHATS,
  look: () => '', wet: ukWet, rainy: () => ukNow()[0] === 'rain', falls: () => 'Weather', air: ukAir, move: ukMove,
};

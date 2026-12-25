// The trip to the United Kingdom: London and its river on the left, the countryside and a Scottish lake on the right,
// and Tower Bridge between them. Like Japan, nothing here is drawn until you fly there.

const UK = {
  grass: '#74b25a', blade: '#5f9c4c', path: '#dccba0', stone: '#b8b4bc', sky: ['#5a9cdc', '#d8eef6'], cloud: ['#ffffff', '#d6ecf8', '#9ccdea'],
  water: ['#3c6e92', '#5088a6', '#80b4c4', '#dcf2f4'], hills: ['#9ac4ac', '#74a888'], shrub: ['#7cbc6c', '#3f8450'], bits: ['#ffffff', '#ffe27a'], under: '#5c9a48', bloom: '',
  leaf: [['#b4dc78', '#7cc05c', '#549c50', '#38784a', '#285648'], ['#a0d08c', '#64ac68', '#44885a', '#2f6850', '#224a44']],
};
const UW = 1320, UH = 760, UK_LAND = [118, 396];
const UK_MARKS = [['clock', 'Clock tower', 'Take a photo of it'], ['museum', 'Museum', 'See all three things inside'], ['stones', 'Stone circle', 'Find the three hiding sheep'], ['castle', 'Castle', 'Look into the lake below it']];
const UK_GIFTS = [['Red bus', 'A tiny double-decker. The wheels really turn.'], ['Snow globe', 'Shake it and it rains instead. Very accurate.'], ['Tin of tea', 'The tin plays a tune when you open it. Uncle will hate it.']];
const UK_CHATS = {
  arthur: ['Lovely weather. Give it five minutes, it will be something else.', 'The buses come and go all day. I only ever miss the one I need.', 'That is Tower Bridge, you know. Everybody calls it London Bridge. London Bridge is the plain one.'],
  tom: ['I counted my sheep this morning and three are missing. They like to hide behind the stones.', 'Nobody knows who put these stones here, or why. The sheep have not said anything.', 'You came all the way from Malaysia to look for my sheep? You are very kind.'],
  isla: ['Welcome to Scotland! Keep an eye on the loch. That is our word for a lake.', 'My gran says there is something in the water. My gran also says that about the soup.', 'The castle has ninety-nine steps. I counted them twice, because I forgot to stop.'],
};
// The river, from the horizon down to the bottom of the map. half is how far each bank is from the middle.
// It keeps its left bank and opens out to the right, less so far away.
const WIDER = 130, opened = y => WIDER / 2 * (y < 330 ? .35 + .65 * Math.max(0, y - 176) / 154 : 1);
const riverMid = y => 765 + (y < 330 ? (y - 330) * .1 : Math.sin((y - 330) / 80) * 12) + opened(y), riverHalf = y => (y < 330 ? 12 + Math.max(0, y - 176) / 154 * 68 : 80) + opened(y);
const DECK = [330, 374];                                             // the back and the front of the road, which is also the bridge
const LOCH = [1174, 268, 122, 34];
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
  b(12, 214, 52, 14, C); b(12, 214, 52, 2, lt(C, .45)); b(12, 214, 3, 14, lt(C, .35)); b(59, 214, 5, 14, dk(C, .26)); b(12, 219, 52, 1, D); for (const x of [21, 32, 43]) { b(x, 220, 9, 8, lt(C, .3)); b(x + 1, 221, 7, 7, '#4a3a40'); }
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
// more is how much longer its middle is than the short one on the postcard, bare leaves the flags off their poles so they can wave on their own.
// The drawing is 284 + more wide. The towers stand at 90 and 194 + more, and the road is at the bottom edge.
const TB = { S: '#cdbda2', P: '#f4ead6', B: '#4f94cc', R: '#4e7288', G: '#f2c14a', W: '#eef6fb' };
const towerLights = more => [90, 194 + more].flatMap(c => [[c - 9, 77, 18, 14], [c - 6, 103, 12, 17], [c - 15, 107, 6, 9], [c + 9, 107, 6, 9], [c - 16, 133, 32, 13]]);
const towerHalos = more => [90, 194 + more].flatMap(c => [[c, 84], [c, 112], [c, 140], [c, 176]]);
function towerBridgeArt(more = 0, bare = 0) {
  const g = sheet(284 + more, 200), b = (...a) => box(g, ...a), { S, P, B, R, G, W } = TB, foot = 196, T = [90, 194 + more];
  // a side chain is a truss: two blue rails that hang apart, white bracing between them, and thin rods down to the road
  const chain = (x0, y0, x1, y1, sag) => { const n = Math.abs(x1 - x0), at = i => { const t = i / n; return [Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag), 6 + Math.round(Math.sin(t * Math.PI) * 9)]; };
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 > x0 ? i : -i), [y, d] = at(i); if (i % 10 === 5) b(x, y + d, 1, Math.max(0, foot - 4 - y - d), '#a4c4dc'); const z = i % 14, k = (z < 7 ? z : 14 - z) / 7; b(x, y + 2 + Math.round(k * (d - 4)), 1, 2, W); if (z === 0) b(x, y, 1, d, W); b(x, y, 1, 3, B); b(x, y, 1, 1, lt(B, .5)); b(x, y + d - 1, 1, 3, dk(B, .12)); b(x, y + d - 1, 1, 1, lt(B, .25)); } };
  chain(64, 104, 8, 170, 10); chain(220 + more, 104, 276 + more, 170, 10);
  // the two walkways high above the road. The far one shows as a thin line below the near one
  const x0 = 112, x1 = 172 + more, span = x1 - x0, mid = 142 + (more >> 1);
  b(x0, 104, span, 4, dk(B, .42)); for (let x = x0; x < x1; x += 6) b(x, 105, 3, 1, '#a8c4d8');
  b(x0, 82, span, 20, '#bcd8ea'); for (let x = x0; x < x1; x += 8) for (let k = 0; k < 8; k++) { b(x + k, 86 + k * 1.3 | 0, 1, 2, '#6a9cc4'); b(x + 7 - k, 86 + k * 1.3 | 0, 1, 2, W); }
  b(x0, 82, span, 3, B); b(x0, 81, span, 1, lt(B, .55)); b(x0, 85, span, 1, dk(B, .35)); b(x0, 97, span, 3, B); b(x0, 97, span, 1, lt(B, .5)); b(x0, 100, span, 3, '#7c8494'); for (let x = x0; x < x1; x += 5) b(x, 100, 2, 3, '#5c6474');
  const panel = x => { b(x - 5, 80, 10, 21, dk(P, .22)); b(x - 4, 80, 8, 20, P); b(x - 3, 84, 6, 11, B); b(x - 2, 85, 4, 9, '#cfe4f2'); b(x - 1, 87, 2, 5, '#d8433f'); b(x - 5, 79, 10, 2, lt(P, .5)); };
  const at = more ? [mid - 62, mid - 31, mid + 31, mid + 62] : [mid - 20, mid + 20]; at.forEach(panel);
  // the coat of arms in the middle, with a gold crown on it
  b(mid - 10, 77, 20, 25, dk(P, .3)); b(mid - 9, 77, 18, 24, P); b(mid - 10, 75, 3, 26, B); b(mid + 7, 75, 3, 26, B); b(mid - 10, 73, 3, 2, W); b(mid + 7, 73, 3, 2, W); for (let k = 0; k < 6; k++) b(mid - 1 - k, 71 + k, k * 2 + 2, 1, P); b(mid - 5, 82, 10, 9, '#d8433f'); b(mid - 5, 82, 5, 5, '#2f4a8a'); b(mid, 87, 5, 4, '#2f4a8a'); for (let k = 0; k < 4; k++) b(mid - 4 + k, 91 + k, 8 - k * 2, 1, k & 1 ? '#d8433f' : '#c03a38'); b(mid - 1, 82, 1, 12, G); b(mid - 4, 78, 8, 2, G); for (const x of [-4, -1, 2]) b(mid + x, 76, 2, 2, G); b(mid - 1, 67, 1, 5, G); b(mid - 2, 68, 3, 1, G);
  // two flagpoles
  (more ? [mid - 46, mid + 46] : []).forEach((x, k) => { b(x, 56, 1, 25, '#e8e4ee'); b(x - 1, 55, 2, 2, G); if (!bare) { g.save(); g.translate(x + 1, 58); (k ? georgeFlag : h => unionFlag(h, 0, 0))(g); g.restore(); } });
  for (const c of T) {
    // the roof: steep slates, seen a little from above, up to a gold crown
    for (let y = 20; y < 64; y++) { const w = 5 + (y - 20) * .36; for (let x = Math.round(-w); x <= w; x++) { const u = x / w, q = u < -.45 ? lt(R, .24) : u > .5 ? dk(R, .28) : R; b(c + x, y, 1, 1, y % 4 === 3 ? dk(q, .16) : (x + (y >> 2 & 1) * 3 + 60) % 6 === 0 ? dk(q, .1) : q); } }
    b(c - 6, 18, 12, 3, dk(R, .3)); b(c - 7, 16, 14, 2, G); for (const x of [-7, -4, -1, 2, 5]) b(c + x, 13, 2, 3, G); b(c - 1, 5, 1, 9, G); b(c - 3, 7, 5, 1, G); b(c - 2, 10, 3, 2, lt(G, .4));
    // the body, brick by brick, with the side in shade
    shaft(g, c - 20, 62, 40, foot - 62, S, c); b(c + 14, 62, 6, foot - 62, '#2a1c4824');
    // parapet, then a pale gable that stands in front of the roof
    b(c - 20, 62, 40, 4, P); b(c - 20, 65, 40, 1, dk(S, .35)); teeth(g, c - 19, 59, 38, P, 5);
    for (let y = 36; y < 72; y++) { const w = y < 52 ? 1 + (y - 36) * .5 : 9; b(Math.round(c - w), y, Math.round(w * 2), 1, P); b(Math.round(c - w), y, 1, 1, '#fffaf0'); b(Math.round(c + w) - 1, y, 1, 1, dk(P, .24)); } b(c - 1, 31, 1, 6, G); b(c - 2, 33, 3, 1, G); oval(g, c, 48, 2, 2, dk(P, .2)); b(c - 1, 47, 2, 2, '#4a6a8c'); for (const x of [-6, 1]) { slit(g, c + x, 55, 5, 9); b(c + x + 2, 55, 1, 9, '#c4d4e0'); }
    // three floors. A window has a pale stone frame, panes, and a little point on top
    const pane = (x, y, w, h, bars) => { b(c + x - 2, y - 2, w + 4, h + 4, P); b(c + x - 2, y + h + 1, w + 4, 1, dk(P, .28)); b(c + x, y, w, h, '#33456a'); b(c + x, y, w, 2, '#5a7ca4'); for (let k = 1; k < bars; k++) b(c + x + Math.round(w * k / bars), y, 1, h, '#d8dce4'); b(c + x, y + (h * .5 | 0), w, 1, '#d8dce4'); };
    pane(-9, 77, 17, 13, 4); for (const x of [-18, 12]) pane(x, 79, 4, 9, 1); b(c - 12, 92, 23, 3, P); b(c - 10, 95, 19, 1, dk(P, .3)); for (let x = -9; x < 9; x += 4) b(c + x, 95, 2, 3, dk(P, .16));
    for (let k = 0; k < 7; k++) { const w = Math.round(Math.sqrt(49 - (7 - k) ** 2) * 1.12); b(c - w - 1, 99 + k, w * 2 + 1, 1, P); } b(c - 9, 105, 17, 17, P); for (let k = 0; k < 6; k++) { const w = Math.round(Math.sqrt(36 - (6 - k) ** 2)); b(c - w, 101 + k, w * 2 - 1, 1, k < 3 ? '#5a7ca4' : '#33456a'); } b(c - 6, 107, 11, 13, '#33456a'); for (const x of [-3, 1]) b(c + x, 102, 1, 18, '#d8dce4'); b(c - 6, 109, 11, 1, '#d8dce4'); b(c - 1, 95, 1, 4, P); for (const x of [-15, 9]) { pane(x, 107, 5, 9, 2); b(c + x + 2, 102, 1, 3, P); b(c + x + 1, 104, 3, 1, P); }
    pane(-16, 133, 7, 12, 2); pane(-5, 131, 9, 14, 3); pane(8, 133, 7, 12, 2); b(c - 1, 125, 1, 4, P); b(c - 2, 127, 3, 1, P);
    for (const y of [73, 98, 124, 150]) { if (y === 98) for (const x of [-20, 11]) b(c + x, y, 9, 2, P); else { b(c - 20, y, 40, 2, P); b(c - 20, y + 2, 40, 1, dk(S, .34)); } } for (let x = -19; x < 19; x += 4) { b(c + x, 153, 2, 3, P); b(c + x, 156, 1, 1, dk(S, .3)); }
    // the arch the road goes through, with ribs inside it
    for (const [r, col] of [[14, P], [12, dk(P, .34)], [11, '#2e2a40']]) for (let y = 0; y < 34 + (r - 11); y++) { const w = y < r ? Math.round(r * Math.sqrt(1 - ((r - y) / r) ** 2)) : r; b(c - w, 162 - (r - 11) + y, w * 2, 1, col); } for (const r of [8, 5]) for (let y = 0; y < 22 + r; y++) { const w = y < r ? Math.round(r * Math.sqrt(1 - ((r - y) / r) ** 2)) : r; b(c - w, 166 + (8 - r) + y, 1, 1, '#4c4660'); b(c + w - 1, 166 + (8 - r) + y, 1, 1, '#4c4660'); }
    // eight-sided turrets on the corners: three faces each, rings of pale stone, narrow windows and a stone point with a gold cross
    for (const [x, tone] of [[-27, 0], [17, .1]]) {
      for (let y = 50; y < foot; y++) { const seam = y % 6 === 5; for (const [dx, w, q] of [[0, 3, lt(S, .3)], [3, 4, S], [7, 3, dk(S, .28)]]) b(c + x + dx, y, w, 1, dk(seam ? dk(q, .14) : q, tone)); }
      for (const y of [50, 73, 98, 124, 150, 176]) { b(c + x - 1, y, 12, 2, P); b(c + x + 7, y, 4, 2, dk(P, .24)); b(c + x - 1, y + 2, 12, 1, dk(S, .36)); } for (let k = 0; k < 4; k++) for (const dx of [1, 4, 7]) b(c + x + dx, 53 + k, 2, 1, k < 2 ? P : dk(P, .16)); for (const y of [60, 84, 110, 136, 162]) { b(c + x + 4, y, 2, 7, '#33456a'); b(c + x + 4, y - 1, 2, 1, P); }
      for (let y = 26; y < 50; y++) { const w = 1 + (y - 26) * .21; for (let q = Math.round(-w); q <= w; q++) b(c + x + 5 + q, y, 1, 1, dk(y % 5 === 4 ? '#8a8078' : q < -w * .3 ? '#c4b8a8' : q > w * .4 ? '#8c8078' : '#a89c90', tone)); } b(c + x - 1, 48, 12, 2, dk(P, .1)); b(c + x + 4, 17, 1, 9, G); b(c + x + 3, 19, 3, 1, G); b(c + x + 4, 24, 2, 2, G);
    }
  }
  // the small gatehouses where the chains come down
  for (const X of [0, 262 + more]) { shaft(g, X + 2, 172, 18, foot - 172, S, X); b(X + 14, 172, 6, foot - 172, '#2a1c4824'); for (let y = 158; y < 170; y++) { const w = 2 + (y - 158) * .7; b(Math.round(X + 11 - w), y, Math.round(w), 1, y % 4 === 1 ? R : lt(R, .22)); b(X + 11, y, Math.round(w), 1, y % 4 === 1 ? dk(R, .3) : dk(R, .16)); } b(X + 1, 169, 20, 4, P); b(X + 1, 172, 20, 1, dk(S, .3)); b(X + 10, 151, 1, 7, G); b(X + 9, 153, 3, 1, G); for (const x of [5, 13]) { b(X + x - 1, 177, 5, 10, P); b(X + x, 178, 3, 8, '#33456a'); } }
  return finish(g, .03, .09);
}
// The front railing of the bridge, which stands in front of anyone crossing
function bridgeRailArt(W = 168) {
  const g = sheet(W, 18), { B } = TB, b = (...a) => box(g, ...a); b(1, 4, W - 2, 12, dk(B, .16)); b(1, 3, W - 2, 2, lt(B, .5)); b(1, 13, W - 2, 3, dk(B, .34)); b(1, 13, W - 2, 1, lt(B, .2));
  for (let x = 4; x < W - 6; x += 9) { for (let k = 0; k < 7; k++) { b(x + k, 5 + k, 1, 1, '#eef6fa'); b(x + 6 - k, 5 + k, 1, 1, '#eef6fa'); } b(x + 3, 8, 1, 1, '#d8433f'); } for (let x = 0; x < W; x += 27) { b(x, 1, 4, 16, '#eef2f6'); b(x + 3, 1, 1, 16, '#b4c0cc'); b(x, 0, 4, 1, TB.G); b(x + 1, 7, 2, 4, '#d8433f'); } return finish(g, .04, .1);
}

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
// The palace beside the clock tower, in the same golden stone: rows of tall windows, a spike on every buttress, a slate roof
// from above, two square towers in the middle and a great one with a flag at the far end
const GOLD = '#d9a55c';
function pinnacle(g, x, y, h, c = GOLD) { box(g, x, y + 5, 4, h - 5, c); box(g, x, y + 5, 1, h - 5, lt(c, .45)); box(g, x + 3, y + 5, 1, h - 5, dk(c, .3)); box(g, x - 1, y + 7, 6, 2, lt(c, .3)); box(g, x + 1, y + 1, 2, 4, c); box(g, x + 1, y - 2, 1, 3, '#f6cc58'); }
function palaceArt(bare) {
  const W = 342, g = sheet(W, 196), b = (...a) => box(g, ...a), C = GOLD, D = '#8a5c38', R = '#5a6078', foot = 192;
  const wins = (x, y, n, step, h) => { for (let i = 0; i < n; i++) { const X = x + i * step; b(X - 1, y - 2, 9, h + 3, lt(C, .4)); b(X, y - 1, 7, h + 1, dk(C, .4)); b(X, y, 3, h, '#4a6080'); b(X + 4, y, 3, h, '#4a6080'); b(X, y, 1, h, '#7c9cb8'); b(X + 4, y, 1, h, '#7c9cb8'); b(X, y + (h * .45 | 0), 7, 1, lt(C, .2)); } };
  // the long roof, then the wall under it
  longRoof(g, 40, 84, W - 42, 38, R, { seed: 7, at: .34 }); for (let x = 60; x < W - 10; x += 34) { b(x, 100, 9, 11, OUT); b(x + 1, 101, 7, 9, '#8fb4cc'); b(x + 1, 98, 7, 3, lt(R, .3)); b(x + 4, 101, 1, 9, '#eef6fa'); }
  b(40, 120, W - 42, foot - 120, C); b(40, 120, W - 42, 5, dk(C, .36)); for (const y of [124, 146, 168]) { b(40, y, W - 42, 3, D); b(40, y, W - 42, 1, lt(C, .45)); for (let x = 42; x < W - 4; x += 4) b(x, y + 2, 2, 1, '#f6cc58'); }
  wins(50, 129, 24, 12, 14); wins(50, 151, 24, 12, 14); for (let i = 0; i < 24; i++) { const X = 48 + i * 12; b(X, 174, 10, foot - 174, lt(C, .3)); for (let j = 0; j < 16; j++) { const w = j < 4 ? j + 1 : 4; b(X + 5 - w, 176 + j, w * 2, 1, '#4a3a40'); } }
  for (let x = 46; x < W - 4; x += 24) { b(x, 120, 3, foot - 120, lt(C, .12)); b(x, 120, 1, foot - 120, lt(C, .45)); pinnacle(g, x, 106, 20); }
  // two square towers in the middle
  for (const x of [150, 212]) { b(x, 72, 32, foot - 72, C); b(x, 72, 3, foot - 72, lt(C, .4)); b(x + 27, 72, 5, foot - 72, dk(C, .26)); hipRoof(g, x + 3, 60, 26, 16, R, { ridge: 10, at: .4, seed: x, taper: 2 }); b(x - 1, 74, 34, 4, D); b(x - 1, 74, 34, 1, lt(C, .45)); teeth(g, x + 1, 70, 30, lt(C, .2), 5); wins(x + 6, 84, 2, 12, 18); wins(x + 6, 110, 2, 12, 18); wins(x + 6, 136, 2, 12, 22); for (const y of [104, 130, 162]) { b(x - 1, y, 34, 3, D); b(x - 1, y, 34, 1, lt(C, .4)); } b(x + 9, 168, 14, foot - 168, lt(C, .35)); b(x + 11, 172, 10, foot - 172, '#4a3a40'); for (const s of [-2, 30]) { b(x + s, 66, 4, foot - 66, lt(C, .1)); b(x + s, 66, 1, foot - 66, lt(C, .45)); pinnacle(g, x + s, 50, 22); } }
  // the great tower
  b(4, 40, 42, foot - 40, C); b(4, 40, 4, foot - 40, lt(C, .4)); b(39, 40, 7, foot - 40, dk(C, .26)); hipRoof(g, 9, 27, 32, 17, R, { ridge: 14, at: .4, seed: 9, taper: 2 }); teeth(g, 5, 38, 40, lt(C, .2), 5); for (const y of [44, 78, 112, 150]) { b(3, y, 44, 3, D); b(3, y, 44, 1, lt(C, .45)); for (let x = 5; x < 45; x += 4) b(x, y + 2, 2, 1, '#f6cc58'); } wins(12, 51, 2, 18, 24); wins(12, 85, 2, 18, 24); wins(12, 120, 2, 18, 26); b(13, 156, 24, foot - 156, lt(C, .35)); for (let j = 0; j < 34; j++) { const w = j < 8 ? Math.round(9 * Math.sqrt(1 - ((8 - j) / 8) ** 2)) : 9; b(25 - w, 159 + j, w * 2, 1, '#4a3a40'); }
  for (const x of [1, 43]) { b(x, 34, 5, foot - 34, lt(C, .1)); b(x, 34, 1, foot - 34, lt(C, .5)); b(x + 4, 34, 1, foot - 34, dk(C, .3)); spire(g, x + 2, 20, 4, 14, lt(C, .1), 0); b(x + 2, 16, 1, 4, '#f6cc58'); }
  b(24, 1, 1, 28, '#e8e4ee'); if (!bare) unionFlag(g, 25, 2);
  return finish(g, .03, .1);
}
function unionFlag(g, x, y) { const b = (a, c, w, h, k) => box(g, x + a, y + c, w, h, k); b(0, 0, 21, 13, '#2a3f7a'); for (let i = 0; i < 21; i++) { const k = i * 12 / 20 | 0; b(i, k, 2, 1, '#ffffff'); b(i, 12 - k, 2, 1, '#ffffff'); b(i, Math.min(12, k + 1), 1, 1, '#d8332f'); b(i, 11 - k, 1, 1, '#d8332f'); } b(8, 0, 5, 13, '#ffffff'); b(0, 4, 21, 5, '#ffffff'); b(9, 0, 3, 13, '#d8332f'); b(0, 5, 21, 3, '#d8332f'); }

// The tall buildings behind it all, a little faded because they are far away. Returns the picture and which windows light up.
const CITY = {
  spire(b) { for (let j = 0; j < 134; j++) { const w = 1 + j * .125, c = j % 7 === 6 ? '#8fb0c8' : null; b(18 - w, 3 + j, w, 1, c || '#b4d4e4'); b(18, 3 + j, w, 1, c || '#86aac4'); if (j > 6) b(18 - w * .4, 3 + j, 1, 1, '#d8ecf4'); } b(17, 0, 1, 6, '#c4dcea'); b(19, 1, 1, 6, '#a4c4d8'); return [36, 138]; },
  egg(b) { for (let j = 0; j < 88; j++) { const t = j / 88, w = 15 * Math.sin(Math.min(1, t * 1.12 + .02) * Math.PI * .56) ** .75; for (let i = Math.ceil(-w); i < w; i++) { const k = (i + j * .55 + 90) % 10, q = (i - j * .55 + 190) % 10; b(17 + i, 2 + j, 1, 1, k < 2 ? '#5a7490' : q < 2 ? '#d0e2ec' : i < -w * .3 ? '#a8c4d6' : i > w * .45 ? '#7490aa' : '#8eaec4'); } } return [34, 90]; },
  curve(b) { for (let j = 0; j < 96; j++) { const w = 16 + 6 * Math.cos(j / 96 * 2.4) , top = 6 - 6 * 0; for (let i = Math.ceil(-w); i < w; i++) { const roof = j < 7 && Math.abs(i / w) > Math.sqrt(j / 7) * .9 + .1; if (roof) continue; b(23 + i, 2 + j, 1, 1, (i + 60) % 5 === 0 ? '#c8dae6' : i > w * .5 ? '#7e98b0' : '#98b2c6'); } } return [46, 98]; },
  slab(b) { b(2, 8, 26, 104, '#8aa4bc'); b(2, 8, 5, 104, '#a4bccc'); b(24, 8, 4, 104, '#748ca6'); b(8, 3, 12, 6, '#7e98b0'); b(13, 0, 1, 4, '#a4bccc'); for (let y = 12; y < 110; y += 5) for (let x = 5; x < 25; x += 4) b(x, y, 3, 3, hash(x, y) > .5 ? '#bcd0de' : '#6c86a2'); return [30, 112]; },
  slant(b) { for (let i = 0; i < 28; i++) { const top = 4 + i * .7 | 0; b(2 + i, top, 1, 124 - top, i < 6 ? '#a8c0d2' : i > 21 ? '#708aa4' : '#889fb8'); } for (let y = 30; y < 120; y += 5) for (let x = 4; x < 29; x += 4) b(x, y, 3, 3, hash(x, y) > .5 ? '#c0d4e0' : '#6c86a2'); return [32, 124]; },
  dome(b) { const S = '#d4ccc4', H = '#ece6e0', L = '#b0a8ac', K = '#8e9cb4'; b(4, 56, 76, 40, S); b(4, 56, 76, 3, H); for (let x = 9; x < 78; x += 8) { b(x, 66, 4, 26, '#7c88a0'); b(x, 65, 4, 1, L); } for (let j = 0; j < 10; j++) b(42 - j * 2, 47 + j, j * 4, 1, j % 9 ? S : H); b(24, 38, 36, 12, S); for (let x = 26; x < 58; x += 4) b(x, 40, 2, 9, '#7c88a0'); b(22, 36, 40, 3, H); for (let j = 0; j < 20; j++) { const w = 18 * Math.sqrt(1 - ((20 - j) / 20) ** 2); for (let i = Math.ceil(-w); i < w; i++) b(42 + i, 17 + j, 1, 1, i < -w * .4 ? lt(K, .3) : i > w * .5 ? dk(K, .2) : (i + 40) % 6 === 0 ? dk(K, .1) : K); } b(38, 9, 8, 9, S); b(40, 11, 1, 6, '#7c88a0'); b(43, 11, 1, 6, '#7c88a0'); b(39, 6, 6, 3, K); b(41, 1, 2, 6, '#f2c14a'); for (const x of [8, 66]) { b(x, 36, 11, 22, S); b(x + 3, 42, 5, 9, '#7c88a0'); b(x, 35, 11, 2, H); for (let j = 0; j < 8; j++) b(x + 5 - j * .6, 27 + j, j * 1.2 + 2, 1, K); b(x + 5, 23, 1, 5, '#f2c14a'); } return [84, 96]; },
};
const cityPics = {};
function cityArt(kind) { return cityPics[kind] ||= (() => { const g = sheet(90, 140), [w, h] = CITY[kind]((x, y, a, c, k) => box(g, Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.round(c), k)), s = sheet(w, h); s.drawImage(g.canvas, 0, 0); return s.canvas; })(); }
// Little squares of light for a far-off tower at night
const cityGlow = (kind, w, h, seed) => { const g = cityArt(kind).getContext('2d'), out = []; for (let y = 14; y < h - 26; y += 6) for (let x = 4; x < w - 5; x += 5) if (hash(x + seed, y) > .52 && g.getImageData(x, y, 1, 1).data[3] && g.getImageData(x + 3, y, 1, 1).data[3]) out.push([x, y, 3, 2]); return out; };
// A line of small far-off roofs, a little hazy, that fills the space between the tall towers and the streets in front
function roofRowArt(seed, w) {
  const g = sheet(w, 36), b = (...a) => box(g, ...a), far = c => mix(c, '#a4b4c8', .3);
  for (let x = 0, k = 0; x < w; k++) {
    const W = Math.min(w - x, 24 + hash(k, seed) * 20 | 0), top = 6 + hash(k, seed + 1) * 7 | 0, c = far(['#b8785c', '#d8bc94', '#a8685c', '#c8a888', '#bcb4b4'][hash(k, seed + 2) * 5 | 0]), r = far(['#6a6e88', '#7a6a74', '#5f7a80', '#8a6a68'][hash(k, seed + 3) * 4 | 0]);
    b(x, top, W, 36, OUT); for (let j = 0; j < 12; j++) b(x + 1, top + 1 + j, W - 1, 1, j < 4 ? lt(r, .16) : j === 4 ? lt(r, .4) : j % 4 === 3 ? dk(r, .2) : r); b(x + 1, top + 13, W - 1, 36, c); b(x + 1, top + 13, W - 1, 2, dk(c, .35)); for (let y = top + 17; y < 36; y += 8) for (let q = 4; q < W - 5; q += 7) b(x + q, y, 3, 5, '#5a7492');
    const chim = x + 4 + hash(k, seed + 4) * (W - 12) | 0; b(chim, top - 5, 6, 10, OUT); b(chim + 1, top - 4, 4, 9, dk(c, .1)); b(chim, top - 5, 6, 2, '#dcd4cc'); x += W;
  } return g.canvas;
}
// Rooftops seen over the houses in front
function blockArt(seed, w = 74) {
  const g = sheet(w + 4, 74), b = (...a) => box(g, ...a), c = ['#b8785c', '#d8bc94', '#a8685c', '#c8a888'][seed % 4]; hipRoof(g, 2, 8, w, 34, ['#6a6e88', '#7a6a74', '#5f7a80'][seed % 3], { ridge: w * .6, at: .36, seed, taper: 4 }); for (const x of [12, w - 22]) { b(x, 2, 9, 16, OUT); bricks(g, x + 1, 5, 7, 12, dk(c, .1), seed); b(x - 1, 3, 11, 3, '#e8dcc8'); }
  bricks(g, 4, 42, w - 4, 30, c, seed); b(4, 42, w - 4, 4, dk(c, .4)); for (const y of [49, 62]) for (let x = 10; x < w - 8; x += 11) { b(x - 1, y - 1, 7, 10, '#f4ece0'); b(x, y, 5, 8, '#4a6a8c'); b(x, y, 2, 3, '#8fb8cc'); } return finish(g, .03, .1);
}

// The London Eye: a great white wheel by the river, with glass pods all round it. f is how far it has turned.
const EYE_R = 78;
function eyeArt(f) {
  const g = sheet(176, 206), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), w, h, c), cx = 88, cy = 88, R = EYE_R, N = 32, W = '#f2f6fa', S = '#a4b4c8', D = '#5a6a88', turn = f / 8 * Math.PI * 2 / N;
  const bar = (x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) b(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, 1, c); }, at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r], ring = (r, c) => { for (let i = 0; i < 700; i++) { const [x, y] = at(i / 700 * Math.PI * 2, r); b(x, y, 1, 1, c); } };
  // thin cables from the hub, dark and light in turn
  for (let i = 0; i < N; i++) { const a = turn + i / N * Math.PI * 2; g.globalAlpha = i & 1 ? .75 : .5; for (let k = 6; k < R - 11; k++) { const [x, y] = at(a, k); b(x, y, 1, 1, i & 1 ? '#ffffff' : D); } } g.globalAlpha = 1;
  // the rim is a truss: two rings with a zigzag of struts between them
  for (let i = 0; i < N * 2; i++) { const a = turn + i / N / 2 * Math.PI * 2, c = turn + (i + 1) / N / 2 * Math.PI * 2, [x0, y0] = at(a, i & 1 ? R - 3 : R - 11), [x1, y1] = at(c, i & 1 ? R - 11 : R - 3); bar(x0, y0, x1, y1, 1, i & 1 ? W : S); }
  ring(R, D); ring(R - 1, W); ring(R - 2, W); ring(R - 3, S); ring(R - 10, W); ring(R - 11, W); ring(R - 12, D); for (let i = 0; i < N; i++) { const [x, y] = at(turn + i / N * Math.PI * 2, R - 11); b(x - .5, y - .5, 2, 2, D); }
  // two great legs, thicker at the foot, and the hub
  for (const s of [-1, 1]) { for (let i = 0; i <= 108; i++) { const t = i / 108, w = 4 + t * 3, x = cx + s * t * 40; b(x - w / 2 - 1, cy + i, Math.round(w) + 2, 1, D); b(x - w / 2, cy + i, Math.round(w), 1, W); b(x - w / 2 + w * .6, cy + i, Math.round(w * .4), 1, S); } b(cx + s * 27 - 7, 158, 14, 5, D); b(cx + s * 27 - 6, 159, 12, 3, S); }
  oval(g, cx, cy, 9, 9, D); oval(g, cx, cy, 8, 8, W); oval(g, cx, cy, 5, 5, S); oval(g, cx, cy, 3, 3, D); b(cx - 5, cy - 6, 5, 2, '#ffffff');
  // glass pods on little brackets, always upright
  for (let i = 0; i < N; i++) { const a = turn + i / N * Math.PI * 2, [bx, by] = at(a, R + 1), [x, y] = at(a, R + 5).map(Math.round); b(bx - 1, by - 1, 3, 3, D); pill(g, x - 5, y - 5, 11, 9, 4, '#3a4a68'); pill(g, x - 4, y - 4, 9, 7, 3, '#9cd0e4'); b(x - 3, y - 4, 5, 2, '#f4fcff'); b(x, y - 4, 1, 7, '#e8eef6'); b(x - 4, y - 1, 9, 1, '#e8eef6'); b(x - 3, y + 2, 7, 1, '#6a7c98'); }
  // where you get on: two platforms that hold the rim, a glass station, and a long deck with a rail
  for (const s of [-1, 1]) { const x = cx + s * 44; b(x - 9, 168, 3, 26, D); b(x - 8, 168, 1, 26, W); b(x + 6, 168, 3, 26, D); b(x + 7, 168, 1, 26, W); for (let k = 0; k < 24; k++) { const y = 166 - Math.round(s * (k - 12) * .32); b(x - 12 + k, y, 1, 7, D); b(x - 12 + k, y + 1, 1, 5, k % 4 ? '#e8743c' : W); } }
  b(46, 180, 84, 14, OUT); b(47, 181, 82, 12, '#4f86b8'); b(47, 181, 82, 2, '#a8d4ec'); for (let x = 50; x < 124; x += 7) { b(x, 184, 5, 7, '#24406a'); b(x, 184, 5, 2, '#8fc3e0'); } b(70, 180, 36, 13, OUT); b(71, 181, 34, 12, '#2f62b0'); b(71, 181, 34, 2, '#5f92d8'); sign(g, 'EYE', 88, 184, '#ffffff');
  pill(g, 24, 192, 118, 12, 4, OUT); pill(g, 25, 193, 116, 10, 4, '#a4aebe'); pill(g, 25, 193, 116, 6, 3, '#e4eaf0'); b(30, 193, 106, 1, '#ffffff'); for (let x = 32; x < 134; x += 9) b(x, 200, 5, 1, '#6a7488'); return g.canvas;
}

// The long-necked skeleton. Every bone is drawn along its curve, with a lit top and a dark gap between it and the next.
function dinoArt() {
  const g = sheet(164, 108), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c), B = '#f2e8d0', H = '#fffaf0', D = '#c0ac88', K = '#5a4a48';
  b(8, 92, 148, 13, '#6a6274'); b(8, 92, 148, 4, '#c4bcc8'); b(8, 92, 148, 1, '#ece6ee'); b(12, 98, 140, 1, '#8a8294'); b(66, 97, 32, 7, '#d8b060'); b(68, 99, 28, 1, '#7a5a34'); b(70, 101, 20, 1, '#7a5a34');
  const curve = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u ** 3 * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t ** 3 * p[3][0], u ** 3 * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t ** 3 * p[3][1]]; });
  const spine = (p, n, r0, r1, fin) => curve(p, n).forEach(([x, y], i) => { const r = r0 + (r1 - r0) * i / n; oval(g, Math.round(x), Math.round(y), Math.max(1, Math.round(r)), Math.max(1, Math.round(r * .8)), D); b(x - r, y - r * .7, r * 2 - 1, Math.max(1, r), B); b(x - r + 1, y - r * .7, Math.max(1, r), 1, H); if (fin) b(x, y - r - fin * (1 - Math.abs(i / n - .5)), 1, fin, D); });
  const limb = (x0, y0, x1, y1, w, c = B) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const t = i / n, q = w + (Math.abs(t - .5) > .38 ? 2 : 0), x = x0 + (x1 - x0) * t; b(x - q / 2, y0 + (y1 - y0) * t, q, 1, c); b(x - q / 2, y0 + (y1 - y0) * t, 1, 1, c === B ? H : B); b(x + q / 2 - 1, y0 + (y1 - y0) * t, 1, 1, dk(D, .1)); } };
  // the far legs, darker
  limb(56, 48, 61, 68, 4, D); limb(61, 68, 57, 88, 3, D); b(55, 88, 9, 3, D); limb(98, 46, 105, 66, 4, D); limb(105, 66, 101, 88, 3, D); b(99, 88, 9, 3, D);
  // tail, back and neck
  spine([[48, 42], [30, 44], [18, 58], [3, 78]], 17, 4, 1, 2); spine([[48, 42], [66, 34], [86, 34], [104, 38]], 10, 5, 5, 4); spine([[104, 38], [120, 36], [122, 14], [138, 12]], 11, 4, 3, 2);
  // ribs, hips and shoulder blade
  for (let i = 0; i < 9; i++) { const x = 58 + i * 5, l = 25 - Math.abs(i - 4) * 2.4; for (let k = 0; k < l; k++) { const q = k / l; b(x + Math.sin(q * 2.7) * 5 - q * 2, 41 + k, 2, 1, q > .8 ? D : B); b(x + Math.sin(q * 2.7) * 5 - q * 2, 41 + k, 1, 1, H); } }
  oval(g, 50, 44, 8, 6, D); oval(g, 49, 43, 7, 5, B); oval(g, 50, 45, 3, 2, K); b(44, 39, 8, 1, H); for (let i = 0; i < 16; i++) { b(103 - i * .5, 38 + i, 5, 1, B); b(103 - i * .5, 38 + i, 1, 1, H); }
  // the near legs, with knees and toes
  for (const [x, s] of [[48, 1], [98, -1]]) { limb(x, 48, x - 4, 68, 5); oval(g, x - 4, 69, 3, 3, B); b(x - 6, 67, 3, 1, H); limb(x - 4, 70, x - 1, 87, 4); for (const t of [-5, -1, 3]) { b(x + t, 87, 3, 4, B); b(x + t, 87, 1, 2, H); b(x + t, 90, 3, 1, D); } }
  // the skull: a long low snout, a big eye socket, a nostril on top and a row of peg teeth
  const X = 136, Y = 3; pill(g, X, Y, 16, 11, 3, B); for (let i = 0; i < 12; i++) b(X + 12 + i, Y + 3 + i * .34, 1, 7 - i * .22, B); b(X + 2, Y, 11, 1, H); b(X + 13, Y + 3, 9, 1, H); oval(g, X + 7, Y + 5, 3, 3, K); b(X + 5, Y + 3, 2, 1, '#8a7a70'); b(X + 13, Y + 4, 3, 2, K); b(X + 18, Y + 5, 2, 1, K); b(X + 1, Y + 6, 2, 3, D); for (let i = 0; i < 6; i++) b(X + 12 + i * 2, Y + 11, 1, 2, H); for (let i = 0; i < 18; i++) b(X + 4 + i, Y + 14 + (i < 4 ? 1 - i * .3 : i * .04), 1, 3, i % 5 === 4 ? D : B); for (let i = 0; i < 4; i++) b(X + 13 + i * 2, Y + 13, 1, 1, H); b(X + 3, Y + 11, 3, 5, D);
  return finish(g, .03, .1, .8);
}

// A grey castle on its rock. Round towers with tooth-edged tops stand at the corners and by the gate, joined by walls with a
// walkway along the top, and a square keep rises behind them with pointed blue roofs
function castleArt(bare) {
  const W = 244, g = sheet(W, 196), b = (...a) => box(g, ...a), S = '#a9a6b0', PL = '#8a5a48', R = '#4f6290', RED = '#c8343c';
  for (let x = 3; x < W - 3; x++) { const h = 30 + haze(x * .08, 3, 71) * 15 - Math.max(0, Math.abs(x - W / 2) - 100) * 1.5; if (h > 0) { b(x, 194 - h, 1, h, '#857c90'); for (let k = 5; k < h; k++) { const n = haze(x * .16 + k * .08, k * .16, 13); if (n > .62) b(x, 194 - h + k, 1, 1, '#a29aa8'); else if (n < .3) b(x, 194 - h + k, 1, 1, '#655c72'); } b(x, 194 - h, 1, 5, x % 5 < 3 ? '#7cb45c' : '#5f9a4c'); if (x % 9 < 2) b(x, 194 - h + 5, 1, 3, '#5f9a4c'); } }
  // blocks of stone with the light coming from the left. round makes the wall curve away at the sides
  const wall = (x, y, w, h, round, tone = 0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const row = j / 6 | 0, off = (row & 1) * 6, n = hash(((i + off) / 12 | 0) + x, row + y), u = i / w, base = n > .82 ? dk(S, .12) : n < .2 ? lt(S, .18) : S, c = round ? u < .16 ? lt(base, .16) : u < .42 ? lt(base, .06) : u < .66 ? base : u < .85 ? dk(base, .18) : dk(base, .34) : base; b(x + i, y + j, 1, 1, dk(j % 6 === 5 || (i + off) % 12 === 11 ? dk(c, .22) : j % 6 === 0 ? lt(c, .12) : c, tone)); } };
  const loop = (x, y, h = 9) => { b(x - 1, y - 1, 5, h + 2, lt(S, .3)); b(x, y, 3, h, '#ffd98a'); b(x + 1, y + 2, 1, h - 4, '#3a3448'); };
  // a round tower: body, a flared rim held up by brackets, then the top with its planked floor showing
  const tower = (x, y, w, h, flag) => {
    wall(x, y + 20, w, h - 20, 1); const X = x - 4, Q = w + 8, c = X + Q / 2; b(X, y + 12, Q, 10, dk(S, .1)); for (let i = 0; i < Q; i++) { const u = i / Q; b(X + i, y + 10, 1, 11, u < .2 ? lt(S, .24) : u < .6 ? lt(S, .04) : u < .85 ? dk(S, .16) : dk(S, .3)); } b(X, y + 15, Q, 2, '#c8a05a'); b(X, y + 17, Q, 1, '#7a5a3a'); for (let i = 2; i < Q - 2; i += 6) { b(X + i, y + 21, 3, 4, dk(S, .1)); b(X + i + 3, y + 21, 3, 3, '#3f384e'); }
    oval(g, c, y + 8, Q / 2 | 0, 7, dk(S, .2)); oval(g, c, y + 8, (Q / 2 | 0) - 3, 5, PL); for (let i = 4; i < Q - 4; i += 4) b(X + i, y + 5, 1, 7, dk(PL, .28)); oval(g, c, y + 4, (Q / 2 | 0) - 4, 1, dk(PL, .4));
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + .2, tx = c + Math.cos(a) * (Q / 2 - 2), ty = y + 8 + Math.sin(a) * 6; if (Math.sin(a) < 0) { b(Math.round(tx) - 2, Math.round(ty) - 4, 4, 5, dk(S, .06)); b(Math.round(tx) - 2, Math.round(ty) - 4, 4, 1, lt(S, .4)); } } for (let i = 0; i < Q; i += 7) { const u = (i + 2) / Q * 2 - 1, d = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 4); b(X + i, y + 6 + d, 5, 7, u < 0 ? lt(S, .14) : dk(S, .12)); b(X + i, y + 6 + d, 5, 2, lt(S, .45)); }
    if (flag) { b(c, y - 18, 2, 24, '#8a6a44'); b(c, y - 19, 2, 2, '#f2c14a'); if (!bare) for (let i = 0; i < 17; i++) b(c + 2 + i, y - 17 + Math.round(Math.sin(i * .5) * 1.2), 1, 9 - (i * .4 | 0), i % 6 < 3 ? RED : dk(RED, .16)); }
  };
  // the keep at the back, with a turret at each corner
  wall(86, 40, 72, 100, 0, .04); b(84, 34, 76, 9, dk(S, .1)); b(84, 34, 76, 2, lt(S, .4)); b(84, 41, 76, 2, '#c8a05a'); hipRoof(g, 90, 14, 64, 24, R, { ridge: 34, at: .4, seed: 3, taper: 4 }); teeth(g, 85, 30, 74, lt(S, .18), 7); for (const y of [52, 74]) for (const x of [98, 118, 138]) { b(x - 2, y - 3, 11, 17, lt(S, .3)); b(x, y, 3, 12, '#ffd98a'); b(x + 4, y, 3, 12, '#ffd98a'); b(x + 1, y - 1, 1, 1, '#ffd98a'); b(x + 5, y - 1, 1, 1, '#ffd98a'); }
  for (const x of [78, 152]) { wall(x, 26, 14, 114, 1); b(x - 2, 24, 18, 4, lt(S, .24)); b(x - 2, 27, 18, 1, '#c8a05a'); spire(g, x + 7, 4, 10, 20, R, 0); b(x + 7, 0, 1, 5, '#f2c14a'); b(x + 5, 40, 3, 8, '#ffd98a'); b(x + 5, 64, 3, 8, '#ffd98a'); }
  b(121, 0, 2, 16, '#8a6a44'); if (!bare) b(123, 1, 19, 11, '#2f62b0'); if (!bare) for (let i = 0; i < 11; i++) { b(123 + i * 1.7 | 0, 1 + i, 2, 1, '#ffffff'); b(140 - i * 1.7 | 0, 1 + i, 2, 1, '#ffffff'); }
  // two slimmer towers behind the wall
  tower(46, 62, 20, 80); tower(178, 62, 20, 80);
  // the front wall. You can see the planks of the walkway between its two edges
  b(20, 98, 204, 6, dk(S, .18)); teeth(g, 20, 95, 204, dk(S, .02), 8); b(20, 103, 204, 11, PL); for (let x = 22; x < 224; x += 5) b(x, 103, 1, 11, dk(PL, .26)); b(20, 103, 204, 2, dk(PL, .4)); wall(20, 116, 204, 54, 0); teeth(g, 20, 111, 204, lt(S, .24), 8); b(20, 115, 204, 3, lt(S, .32)); b(20, 121, 204, 2, '#c8a05a'); b(20, 123, 204, 1, '#7a5a3a');
  for (const x of [50, 66, 176, 192]) loop(x, 134); for (const x of [58, 184]) { b(x - 1, 124, 1, 46, dk(S, .3)); b(x, 124, 6, 46, lt(S, .1)); b(x, 124, 1, 46, lt(S, .4)); b(x + 6, 124, 1, 46, dk(S, .4)); }
  // ivy
  for (const [x0, y0, n] of [[34, 122, 60], [206, 128, 50], [168, 146, 34]]) for (let i = 0; i < n; i++) { const x = x0 + (hash(i, x0) - .5) * 15 * (1 + i / n) | 0, y = y0 + i / n * 44 | 0; b(x, y, 3, 2, ['#4f8a4a', '#6aa858', '#3a6e42'][i % 3]); }
  // the gate between two big towers: an arch, an iron grille, banners and a wooden bridge
  wall(100, 106, 44, 64, 0, .02); b(100, 106, 44, 3, lt(S, .4)); teeth(g, 100, 102, 44, lt(S, .24), 7); for (let j = 0; j < 46; j++) { const w = j < 14 ? Math.round(14 * Math.sqrt(1 - ((14 - j) / 14) ** 2)) : 14; b(122 - w - 3, 127 + j - 3, w * 2 + 6, 1, lt(S, .34)); } for (let j = 0; j < 44; j++) { const w = j < 14 ? Math.round(14 * Math.sqrt(1 - ((14 - j) / 14) ** 2)) : 14; b(122 - w, 128 + j, w * 2, 1, '#2e283c'); } for (let x = 110; x < 136; x += 5) b(x, 130, 2, 26, '#5a6484'); for (let y = 134; y < 156; y += 6) b(109, y, 26, 2, '#5a6484'); for (let x = 110; x < 136; x += 5) b(x, 156, 2, 3, '#8a94b0');
  tower(72, 82, 26, 92, 1); tower(146, 82, 26, 92, 1); tower(8, 92, 28, 86, 1); tower(208, 92, 28, 86, 1);
  for (const [x, y] of [[82, 122], [156, 122], [20, 134], [220, 134], [82, 146], [156, 146]]) loop(x, y); for (const x of [102, 134]) { b(x, 112, 8, 1, '#8a6a44'); b(x, 113, 8, 17, RED); b(x, 113, 1, 17, '#f2c14a'); b(x + 7, 113, 1, 17, '#f2c14a'); b(x + 1, 130, 6, 1, RED); b(x + 2, 131, 4, 1, RED); b(x + 3, 118, 2, 5, '#f2c14a'); b(x + 2, 120, 4, 1, '#f2c14a'); }
  b(106, 171, 32, 21, OUT); b(107, 172, 30, 19, '#b8744c'); for (let y = 172; y < 191; y += 4) { b(107, y, 30, 1, '#dca074'); b(107, y + 3, 30, 1, '#7a4a34'); } for (const x of [106, 137]) for (let k = 0; k < 17; k++) b(x + (x < 120 ? 3 - k * .16 : -3 + k * .16) | 0, 155 + k, 1, 1, k & 1 ? '#8a94b0' : '#4a5474');
  return finish(g, .03, .1);
}

/* ---------- Smaller things ---------- */

// The stones: weathered, a little crooked, wider at the foot, with pits, pale lichen and grass round the bottom
function rockFace(g, x, y, w, h, s, topH = 5, lean = 0) {
  const S = '#b6b0ae'; for (let j = 0; j < h; j++) { const t = j / h, k = Math.round((1 - t) * lean), a = Math.round(haze(j * .13, 1, s) * 3 + (1 - t) * 1.6), z = Math.round(haze(j * .13, 2, s) * 3 + (1 - t) * 1.2), cut = j < 2 ? 2 - j : 0; for (let i = a + cut; i < w - z - cut; i++) { const u = (i - a) / (w - a - z), n = haze((x + i) * .24, (y + j) * .2, s), m = haze((x + i) * .5, (y + j) * .5, s + 3); let c = j < topH ? lt(S, .42) : u < .2 ? lt(S, .2) : u > .76 ? dk(S, .36) : u > .56 ? dk(S, .16) : S; if (n > .64) c = dk(c, .16); else if (n < .3) c = lt(c, .14); if (m > .8) c = dk(c, .3); if (haze((x + i) * .15, (y + j) * .15, s + 9) > .7) c = mix(c, '#c8c088', .5); if (t > .72 && n > .5) c = mix(c, '#7a9c5c', .45); box(g, x + i + k, y + j, 1, 1, c); } }
}
const tufts = (g, x, y, w, s) => { for (let i = 0; i < w; i += 2) { const h = 2 + hash(i, s) * 4 | 0; box(g, x + i, y - h, 1, h, i % 4 ? '#5f9c4c' : '#86c068'); } };
function stoneArt(w, h, seed, lean = 0) { const g = sheet(w + 12, h + 12); oval(g, (w >> 1) + 8, h + 5, (w >> 1) + 3, 3, '#4a8240'); rockFace(g, 5, 3, w, h, seed, h > 24 ? 6 : 4, lean); const c = finish(g, .05, .14); tufts(c.getContext('2d'), 4, h + 6, w + 4, seed); return c; }
// A stone laid across the tops of two others, dx along and dy down from the first. You see its flat top as well as its side.
function capArt(dx, dy, seed) {
  const up = Math.min(0, dy), g = sheet(Math.abs(dx) + 32, Math.abs(dy) + 30), S = '#bcb6b2', x0 = 16, y0 = 7 - up, way = Math.sign(dx) || 1, n = Math.max(1, Math.abs(dx)), ox = dx < 0 ? -dx : 0;
  for (let i = -11; i < n + 11; i++) { const t = Math.max(-.12, Math.min(1.12, i / n)), X = x0 + ox + way * i, y = Math.round(y0 + dy * t + haze(i * .12, 1, seed) * 2), e = i < -9 || i > n + 8 ? 2 : 0; for (let j = e; j < 17 - e; j++) { const m = haze(X * .4, j * .4 + seed, seed), c = j < 7 ? m > .72 ? dk(S, .1) : lt(S, .4) : j > 14 ? dk(S, .36) : m > .74 ? dk(S, .28) : (way > 0 ? i / n : 1 - i / n) > .8 ? dk(S, .14) : S; box(g, X, y + j, 1, 1, haze(X * .15, j * .15 + seed, seed + 9) > .7 ? mix(c, '#c8c088', .5) : c); } }
  return { img: finish(g, .05, .14), ox: x0 + ox, oy: y0 };
}
const flip = im => { const g = sheet(im.width, im.height); g.translate(im.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); return g.canvas; };
const boardArt = () => { const g = sheet(40, 40), b = (...a) => box(g, ...a); b(9, 20, 3, 17, '#6a4a34'); b(28, 20, 3, 17, '#6a4a34'); b(3, 4, 34, 20, '#8a5a3c'); b(5, 6, 30, 16, '#fff4dc'); for (const [x, w] of [[9, 4], [15, 4], [23, 4], [29, 3]]) b(x, 11, w, 8, '#8a8494'); b(8, 9, 12, 3, '#a49eac'); b(22, 9, 11, 3, '#a49eac'); return finish(g, .06, .14); };
// Sheep, looking right. pose is 'idle', 'walk' or 'graze', four frames each. kind 0 has a dark face and dark legs, kind 1 a pale one. small is a lamb: less wool, longer legs, bigger head.
const FLEECE = ['#fffbf2', '#efe5de', '#d2c5cc', '#a898ac'], MUZZLES = [['#5c4650', '#78606a', '#403040'], ['#eebfa4', '#fad8c2', '#cc9684']];
function sheepArt(pose, f, kind = 0, small = 0) {
  const W = small ? 31 : 48, H = small ? 25 : 35, g = sheet(W, H), b = (...a) => box(g, ...a), [F, FL, FD] = MUZZLES[kind], leg = kind ? F : '#54404a', far = kind ? FD : '#3a2a36', low = H - 3;
  const step = pose === 'walk' ? [[2, 0], [0, 1], [-2, 0], [0, 1]] : [[0, 0], [0, 0], [0, 0], [0, 0]], up = pose === 'walk' ? f & 1 : pose === 'idle' && f === 2 ? 1 : 0;
  // four legs, the far pair darker and a little behind
  const lw = small ? 2 : 3, ly = low - 8; for (const [x, k, c] of small ? [[8, 2, far], [17, 0, far], [5, 0, leg], [14, 2, leg]] : [[13, 2, far], [26, 0, far], [9, 0, leg], [22, 2, leg]]) { const [dx, dy] = step[(f + k) % 4]; b(x + dx, ly, lw, low - ly - dy, c); b(x + dx, ly, 1, low - ly - dy, mix(c, '#ffffff', .16)); b(x + dx, low - 2 - dy, lw, 2, '#2c2230'); }
  // the fleece: round tufts from the bottom up, so each one shows a soft edge against the one below
  const lumps = (list, y0, y1) => { for (const [cx, cy, r] of list.sort((a, c) => c[1] - a[1])) for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) { const d = Math.hypot(i, j); if (d > r) continue; const Y = Math.round(cy + j), v = Math.hypot(i + r * .32, j + r * .36) / r + Math.max(0, (Y - y0) / (y1 - y0) - .5) * .9; b(Math.round(cx + i), Y, 1, 1, v < .86 ? FLEECE[0] : v < 1.12 ? FLEECE[1] : v < 1.4 ? FLEECE[2] : FLEECE[3]); } };
  const tufts = [], [mx, my, rx, ry, r, n] = small ? [12, 12, 6, 3, 2.9, 9] : [19, 17, 11.5, 5.6, 4.6, 12]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3; tufts.push([mx + Math.cos(a) * rx, my + Math.sin(a) * ry - (Math.sin(a) < 0 ? up : 0), r * (.86 + hash(i, 5 + small) * .3)]); }
  for (let i = 0; i < (small ? 3 : 8); i++) tufts.push([mx + (hash(i, 21) - .5) * rx * 1.4, my + (hash(i, 22) - .5) * ry * 1.4 - up * .5, r * .9]);
  tufts.push(small ? [4.4, 11, 1.9] : [4.6, 14 - up, 3]); lumps(tufts, my - ry - r, my + ry + r);
  for (const [x, y] of small ? [[9, 10], [14, 12]] : [[12, 14], [19, 12], [16, 19], [24, 16]]) { b(x, y - up, 3, 1, FLEECE[2]); b(x + 2, y + 1 - up, 1, 1, FLEECE[2]); b(x, y + 1 - up, 1, 1, FLEECE[2]); }
  // the head turns a little towards you. It goes down to the grass to graze
  const down = pose === 'graze', nod = down ? [0, 1, 0, 1][f] : pose === 'walk' ? f & 1 : [0, 0, 0, 1][f], hx = small ? 22 : 35, hy = (small ? (down ? 14 : 8) : down ? 21 : 11) + nod, k = small ? .7 : 1, q = v => Math.round(v * k);
  if (!small) lumps(down ? [[29, 16, 4.4], [32, 18, 3.8]] : [[29, 14, 4.2], [30, 17, 3.8]], 6, 26); else if (down) lumps([[18, 12, 2.6]], 6, 20);
  // soft ears that hang to the sides, a long face that narrows to the nose, and two dark eyes
  const wag = pose === 'idle' && f === 1 ? -1 : 0, E = hy - q(2) + wag; b(hx - q(8), E, q(5), q(3), F); b(hx - q(9), E + 1, q(3), q(3), F); b(hx - q(8), E, q(4), 1, FL); b(hx - q(7), E + q(2) - (small ? 1 : 0), q(3), 1, kind ? '#f2a08e' : '#a07880'); b(hx + q(5), E, q(3), q(3), FD); b(hx + q(7), E + 1, 1, q(2), FD);
  for (let j = -q(5), n = q(8); j <= n; j++) { const t = (j + q(5)) / (n + q(5)), w = Math.round((t < .4 ? 4.6 : 4.6 - (t - .4) * 3.6) * k), o = Math.round(t * 2.6 * k); b(hx - w + o, hy + j, w * 2, 1, t > .97 ? FD : F); b(hx - w + o, hy + j, q(2), 1, FL); b(hx + w + o - 1, hy + j, 1, 1, FD); }
  if (kind) b(hx - q(2), hy + q(3), q(2), 1, '#f6a698'); b(hx + q(1), hy + q(6), small ? 2 : 3, 1, kind ? '#8a4a54' : '#22182a'); if (!small) b(hx + 2, hy + 7, 1, 1, kind ? '#8a4a54' : '#22182a');
  const shut = pose === 'idle' && f === 3 || down; for (const x of [hx - q(2), hx + q(3)]) { if (shut) b(x, hy + 1, small ? 1 : 2, 1, kind ? '#4a2c38' : '#1c1424'); else { b(x, hy, small ? 1 : 2, small ? 1 : 2, '#1c1424'); if (!small || !kind) b(x, small ? hy - 1 : hy, 1, 1, '#ffffff'); } }
  lumps(small ? [[hx - 2, hy - 3, 1.6], [hx, hy - 4, 2], [hx + 2, hy - 3, 1.5]] : [[hx - 3, hy - 4, 2.5], [hx - 1, hy - 6, 2.9], [hx + 3, hy - 5, 2.5], [hx + 1, hy - 3.6, 2]], hy - 12, hy + 2);
  return finish(g, .03, .1);
}
const SHEEPS = {}, sheepSet = (kind, small = 0) => SHEEPS[[kind, small]] ||= Object.fromEntries(['idle', 'walk', 'graze'].map(p => [p, [0, 1, 2, 3].map(f => sheepArt(p, f, kind, small))]));
// A red double-decker with its roof showing. way 1 drives right, -1 drives left.
// Cars and buses are drawn looking right, like the ones at home: the whole roof from above, then the side. For the other way they are mirrored, and words go on last so they still read.
const mirrored = c => { const g = sheet(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); return g.canvas; };
function wheelAt(b, g, x, y, r, col, f) { oval(g, x, y - 1, r + 2, r + 1, dk(col, .55)); oval(g, x, y, r, r, '#241e30'); oval(g, x, y, r - 3, r - 3, '#c4ccd4'); oval(g, x, y, r - 5, r - 5, '#7c8494'); const a = f * Math.PI / 4; for (const k of [0, Math.PI]) b(Math.round(x - .5 + Math.cos(a + k) * (r - 4)), Math.round(y - .5 + Math.sin(a + k) * (r - 4)), 1, 1, '#4a4a5c'); }
const BUS_W = 116, busGlow = way => [[10, 36, 90, 11], [25, 61, 66, 10]].map(([x, y, w, h]) => [way > 0 ? x : BUS_W - x - w, y, w, h]);
function busArt(way, f) {
  const W = BUS_W, g = sheet(W, 90), b = (...a) => box(g, ...a), R = '#d8332f', GL = '#3d6488';
  for (const x of [32, 88]) oval(g, x, 78, 9, 7, '#241e30');
  // the side, then the roof from above with rounded corners, ribs, two hatches and its number
  pill(g, 3, 26, 110, 53, 6, dk(R, .12)); pill(g, 3, 3, 110, 34, 7, lt(R, .1)); pill(g, 7, 5, 102, 24, 6, lt(R, .24)); b(14, 6, 86, 2, lt(R, .58)); for (let x = 22; x < 100; x += 13) { b(x, 9, 1, 18, lt(R, .08)); b(x + 1, 9, 1, 18, lt(R, .42)); }
  for (const x of [28, 80]) { pill(g, x, 12, 16, 11, 2, dk(R, .3)); pill(g, x + 1, 12, 14, 9, 2, lt(R, .4)); b(x + 3, 14, 10, 1, lt(R, .7)); } pill(g, 51, 11, 15, 14, 4, '#f6e6c0'); for (const y of [13, 18]) { b(56, y, 5, 5, '#d8332f'); b(57, y + 1, 3, 3, '#f6e6c0'); }
  b(6, 30, 104, 2, dk(R, .3)); b(6, 32, 104, 1, lt(R, .3));
  // glass wraps round the front and the back, so both ends show
  for (let i = 0; i < 13; i++) { const e = Math.min(3, i >> 1); b(103, 26 + i + 6, 7 + (i < 3 ? i : 3) - 1, 1, i < 5 ? '#8fcadc' : GL); b(5 - (i > 2 ? 1 : 0), 32 + i, 4, 1, i < 5 ? '#6f9ab8' : GL); } b(103, 32, 9, 1, '#dff2f8'); b(106, 24, 5, 6, lt(R, .4)); b(107, 25, 3, 2, '#dff2f8');
  // upper windows, with a few passengers looking out
  const pane = (x, y, w, h, who) => { b(x, y, w, h, '#2a3a58'); b(x, y, w, h >> 1, GL); if (who) { b(x + 4, y + 3, 5, 5, who[0]); b(x + 4, y + 2, 5, 2, who[1]); b(x + 3, y + 8, 7, h - 8, who[2]); } for (let k = 0; k < 4; k++) b(x + 4 - k, y + 1 + k, 2, 1, '#c9eaf2'); b(x, y, w, 1, '#a9d6e6'); };
  const FOLK = [['#e8b48c', '#4a3040', '#3f9a7a'], 0, ['#c88a64', '#2a2434', '#f2bd3e'], ['#f4cfae', '#c8743c', '#5a8ac8'], 0, ['#e8b48c', '#8a5a34', '#c86a9a']]; for (let i = 0; i < 6; i++) pane(11 + i * 15, 35, 13, 11, FOLK[i]);
  b(4, 48, 108, 1, dk(R, .3)); b(4, 49, 108, 9, '#f6e6c0'); b(4, 49, 108, 1, '#fffaf0'); b(4, 57, 108, 1, '#d8b87c'); b(4, 58, 108, 1, dk(R, .36));
  // the lower deck, the open platform at the back with its pole, and the driver's window at the front
  for (let i = 0; i < 4; i++) pane(27 + i * 15, 61, 13, 10, i === 1 ? FOLK[3] : i === 3 ? FOLK[0] : 0); pill(g, 7, 50, 16, 27, 3, '#3a2838'); b(9, 53, 12, 20, '#6a4a50'); b(9, 53, 12, 3, '#ffe0a0'); b(9, 62, 5, 11, '#a84a44'); b(8, 73, 14, 3, '#b0a49c'); b(18, 51, 1, 24, '#f4f4f8'); b(93, 61, 17, 10, GL); b(93, 61, 17, 1, '#a9d6e6'); b(97, 64, 5, 4, '#e8b48c'); b(97, 62, 5, 2, '#33384e'); b(96, 68, 7, 3, '#2f62b0'); b(105, 61, 1, 10, dk(R, .1)); b(106, 62, 4, 4, '#8fcadc');
  b(24, 73, 86, 1, lt(R, .3)); b(5, 77, 106, 2, dk(R, .5)); b(109, 72, 4, 4, '#fff0b0'); b(3, 70, 3, 5, '#ff9a7a'); b(110, 77, 4, 2, '#dfe3ea'); b(2, 77, 4, 2, '#dfe3ea'); b(108, 58, 4, 3, '#2a2434');
  for (const x of [32, 88]) wheelAt(b, g, x, 79, 8, R, f);
  const c = finish(g, .1, .16), out = way > 0 ? c : mirrored(c), h = out.getContext('2d'), s = way > 0 ? 38 : W - 82; box(h, s, 48, 44, 11, OUT); box(h, s + 1, 49, 42, 9, '#1c1828'); sign(h, '8 KOPI', s + 22, 50, '#ffe45a'); return out;
}
function taxiArt(way, f) {
  const W = 86, g = sheet(W, 54), b = (...a) => box(g, ...a), K = '#30354c', T = lt(K, .16);
  for (const x of [19, 66]) oval(g, x, 43, 8, 6, '#1c1828');
  // the side, then the bonnet and the boot from above
  pill(g, 2, 16, 82, 30, 6, dk(K, .2)); pill(g, 2, 14, 82, 21, 6, T); b(7, 15, 70, 2, lt(K, .46)); b(67, 17, 1, 14, dk(K, .2)); b(68, 17, 1, 14, lt(K, .3)); b(11, 17, 1, 13, dk(K, .2)); b(70, 21, 10, 1, lt(K, .34)); b(70, 26, 10, 1, dk(K, .16)); pill(g, 81, 20, 3, 11, 1, '#dfe3ea'); for (let y = 21; y < 30; y += 2) b(82, y, 2, 1, '#6a7088');
  b(4, 34, 78, 2, lt(K, .34)); b(4, 41, 78, 3, '#1c1f30');
  // glass all round, then a tall roof on top
  for (let i = 0; i < 19; i++) { const e = i / 18; b(13 - Math.round(e * 2), 8 + i, 50 + Math.round(e * 5), 1, i < 10 ? '#4a7c9c' : '#365f80'); b(61 + Math.round(e * 2), 9 + i, 3, 1, '#9cd4e6'); b(11, 11 + (i >> 1), 1, 1, '#8fcadc'); }
  b(14, 25, 49, 9, '#5a93b4'); b(14, 25, 49, 1, '#a9d6e6'); for (const x of [30, 46]) b(x, 24, 3, 11, K); for (const x of [17, 34, 51]) for (let i = 0; i < 6; i++) b(x + 6 - i, 26 + i, 3, 1, '#d4f0f6'); b(52, 28, 5, 5, '#e8b48c'); b(52, 26, 5, 2, '#5a4a44'); b(20, 28, 5, 5, '#c88a64'); b(20, 27, 5, 2, '#2a2434');
  pill(g, 13, 3, 48, 21, 5, K); pill(g, 15, 4, 43, 16, 4, lt(K, .22)); pill(g, 18, 6, 36, 11, 3, lt(K, .3)); b(18, 5, 30, 2, lt(K, .62)); b(15, 21, 44, 1, dk(K, .4)); b(20, 18, 34, 1, lt(K, .1));
  // doors, handles, lights and bumpers
  b(47, 35, 1, 8, '#171a28'); b(30, 35, 1, 8, '#171a28'); b(41, 37, 4, 1, '#c4ccd8'); b(25, 37, 4, 1, '#c4ccd8'); b(78, 31, 5, 5, '#fff0b0'); b(79, 32, 2, 2, '#ffffff'); b(2, 29, 3, 6, '#e8503f'); b(2, 35, 3, 2, '#ffb03a'); b(80, 40, 5, 3, '#dfe3ea'); b(1, 40, 5, 3, '#dfe3ea'); b(62, 30, 3, 3, K); b(63, 30, 2, 2, '#c4ccd8');
  for (const x of [19, 66]) wheelAt(b, g, x, 44, 7, K, f);
  const c = finish(g, .14, .2), out = way > 0 ? c : mirrored(c), h = out.getContext('2d'), s = way > 0 ? 28 : W - 56; box(h, s, 8, 28, 10, '#6a3c14'); box(h, s + 1, 8, 26, 9, '#ffb03a'); box(h, s + 1, 8, 26, 1, '#ffe0a0'); sign(h, 'TAXI', s + 14, 9, '#3a2010'); return out;
}
// A swan, side on: a tall curved neck, folded wing with its feathers in rows, and a tail that points up. Four frames, so the head nods and the rings on the water spread.
const SWAN = ['#ffffff', '#e4eef8', '#c0d4e8', '#94aeca'];
function swanArt(f) {
  const S = .62, r = v => Math.round(v * S), g = sheet(38, 32), b = (x, y, w, h, c) => box(g, r(x), r(y), Math.max(1, r(x + w) - r(x)), Math.max(1, r(y + h) - r(y)), c), [W, A, B, C] = SWAN, nod = [0, 0, 1, 1][f], wag = [0, 1, 1, 0][f];
  // the tail, pointing up, then the body sitting low in the water
  for (let i = 0; i < 18; i++) { const y = 18 + wag + Math.round(i * .42), n = 3 + Math.round(i * .95); b(3 + i, y, 1, n, W); b(3 + i, y + (n * .55 | 0), 1, n - (n * .55 | 0), A); b(3 + i, y + n - 2, 1, 2, B); if (i > 3) { b(3 + i, y + (n * .36 | 0), 1, 1, i % 6 < 4 ? B : W); b(3 + i, y + (n * .68 | 0), 1, 1, i % 7 < 5 ? C : A); } }
  for (let x = 10; x < 48; x++) { const u = (x - 10) / 37, top = Math.round(38 - 13 * Math.sin(Math.min(1, u * .9 + .14) * Math.PI) ** .55), low = Math.round(39 + 2.4 * Math.sin(u * Math.PI) ** .5); for (let y = top; y < low; y++) { const v = (y - 24) / 17; b(x, y, 1, 1, v > .88 ? C : v > .72 ? B : v > .5 ? A : W); } }
  // the neck, one smooth curve from the breast up to the head
  const P = [[43, 36], [51, 27], [36, 20], [42, 8]], at = t => [0, 1].map(k => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]);
  for (let i = 0; i <= 70; i++) { const t = i / 70, [x, y] = at(t), w = 10 - Math.min(1, t * 1.9) * 5, X = Math.round(x - w / 2), Y = Math.round(y + nod * t), n = Math.round(w); b(X, Y, n, 2, W); b(X, Y, Math.max(1, Math.round(w * .28)), 2, t < .4 ? C : B); b(X + Math.round(w * .28), Y, 1, 2, t < .4 ? B : A); b(X + n - 1, Y, 1, 2, A); }
  // head, black mask and orange beak
  const h = nod, c = (...a) => box(g, ...a); oval(g, 27, 5 + h, 3, 2, W); c(24, 5 + h, 1, 2, B); c(26, 7 + h, 3, 1, A); c(28, 4 + h, 2, 2, '#241c38'); c(29, 6 + h, 1, 1, '#241c38');
  c(30, 4 + h, 2, 2, '#f58a3a'); c(32, 5 + h, 1, 2, '#f07a2c'); c(33, 6 + h, 1, 1, '#d8601c'); c(30, 4 + h, 2, 1, '#ffb464');
  // the folded wing arches up over the back. Rows of feathers, the long ones reaching past the body
  for (let x = 12; x < 40; x++) { const u = (x - 12) / 27, top = Math.round(28 - 11 * Math.sin((u * .86 + .1) * Math.PI) ** .7 + (u < .2 ? (.2 - u) * 14 : 0)), low = Math.round(36 - 4 * (1 - u) ** 2 - (u > .86 ? (u - .86) * 30 : 0)); for (let y = top; y < low; y++) { const v = (y - top) / (low - top); b(x, y, 1, 1, v < .5 ? W : v < .8 ? A : B); } b(x, low, 1, 1, C); }
  for (const [x0, y, n, col] of [[20, 13, 2, B], [22, 16, 3, C], [20, 19, 3, C]]) for (let k = 0; k < n; k++) { const x = x0 - k * 5; c(x - 3, y, 3, 1, col); c(x - 4, y - 1, 1, 1, col); c(x, y - 1, 1, 1, col); }
  finish(g, 0, .08, .82);
  return onWater(g, 17, 25, 16, f);
}
// Rings on the water and a soft broken reflection. cx and y are where the bird sits, w how wide it is.
function onWater(g, cx, y, w, f) {
  const c = g.canvas; g.clearRect(0, y, c.width, c.height - y);
  for (let k = 0; k < 4; k++) { const n = w * (1.5 - k * .3) | 0, x = cx - (n >> 1) + ((k + f) & 1); g.fillStyle = k ? '#ffffff40' : '#ffffff8c'; for (let i = 0; i < n; i += 7) g.fillRect(x + i, y + k + (k > 1 ? 1 : 0), 5 - (k > 2 ? 2 : 0), 1); }
  const r = w * .62 + f * 2 | 0; g.fillStyle = ['#e4f6fcd0', '#e4f6fcb0', '#e4f6fc88', '#e4f6fc50'][f]; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.fillRect(cx + s * (r - i * i * .8) - 1 | 0, y - 2 + i * 2, 2 + i, 1);
  return c;
}
// Her cygnet: a round ball of grey fluff with a dark beak
function cygnetArt(f) {
  const g = sheet(22, 20), b = (...a) => box(g, ...a), nod = f >> 1, W = '#f6f3ee', A = '#dedce2', B = '#b8bacb', C = '#9296b0';
  b(2, 8 + (f & 1), 2, 3, A); b(3, 7 + (f & 1), 1, 2, W); oval(g, 8, 11, 6, 4, A); oval(g, 7, 10, 4, 2, W); b(4, 13, 10, 1, B); b(5, 14, 7, 1, C); b(5, 11, 2, 1, B); b(8, 12, 2, 1, B); b(9, 10, 2, 1, B);
  b(11, 5 + nod, 4, 7 - nod, W); b(11, 7 + nod, 1, 4, A); oval(g, 13, 4 + nod, 3, 2, W); b(11, 5 + nod, 1, 1, A); b(14, 3 + nod, 1, 2, OUT); b(16, 4 + nod, 2, 2, '#4a4660'); b(16, 4 + nod, 1, 1, '#6c6884');
  finish(g, 0, .08, .78); return onWater(g, 8, 14, 10, f);
}
// A flag in the wind. pic draws it flat, w by h; every column then rides up and down on a wave that runs away from the pole.
function wavingFlag(w, h, pic) {
  const flat = sheet(w, h); pic(flat);
  return Array.from({ length: 8 }, (_, f) => {
    const g = sheet(w + 4, h + 10);
    for (let i = 0; i < w; i++) { const far = Math.min(1, i / w * 1.5 + .12), a = i * 6.283 / 15 - f / 8 * 6.283, y = 5 + Math.round(Math.sin(a) * 2 * far), tilt = Math.cos(a) * far; g.drawImage(flat.canvas, i, 0, 1, h, 2 + i, y, 1, h); if (Math.abs(tilt) > .35) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = Math.abs(tilt) * .26; box(g, 2 + i, y, 1, h, tilt > 0 ? '#2a1c48' : '#fff6e0'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
    return finish(g, .04, .1);
  });
}
const redFlag = g => { for (let i = 0; i < 20; i++) { const h = 11 - (i * .28 | 0); box(g, i, (11 - h) >> 1, 1, h, '#c8343c'); box(g, i, 5, 1, 1, '#f2c14a'); } box(g, 0, 0, 1, 11, '#f2c14a'); };
const georgeFlag = g => { box(g, 0, 0, 21, 13, '#fbf8f4'); box(g, 9, 0, 3, 13, '#d8332f'); box(g, 0, 5, 21, 3, '#d8332f'); };
const saltire = g => { box(g, 0, 0, 22, 13, '#2f62b0'); for (let i = 0; i < 22; i++) { const y = i * 11 / 21 | 0; box(g, i, y, 1, 2, '#ffffff'); box(g, i, 11 - y, 1, 2, '#ffffff'); } };
// Whoever lives in the loch: only a head, a neck and two humps. up is how far out of the water it is.
// Where each part goes into the water: middle, half its width, and how deep the curve of its foot is. f is the frame of the rings, which spread out in ovals and fade.
const LOW = 72, PARTS = [[42, 9, 4], [77, 19, 7], [109, 12, 5]], RINGS = [[42, 9, 4], [91, 32, 8]];
function monsterArt(up, f = 0) {
  const W = 148, H = 96; if (up < .06) return sheet(W, H).canvas;
  const g = sheet(W, H), b = (...a) => box(g, ...a), d = Math.round((1 - up) * 70), C = '#58b48c', L = '#8ad8a8', K = '#3a8a74', T = '#f6e2a8';
  // two humps and the tip of a tail, round and lit from the left
  const hump = (cx, r, h) => { for (let y = 0; y < h + 8; y++) { const w = Math.round(r * Math.sqrt(1 - Math.max(0, 1 - y / h) ** 2)); for (let x = -w; x < w; x++) { const v = x / r * .7 + y / h * .5; b(cx + x, LOW - h + y + d, 1, 1, v < -.12 ? L : v < .62 ? C : K); } } for (const [x, y, w] of [[-.1, .2, 5], [.32, .34, 4], [-.38, .5, 4], [.12, .6, 5]]) { b(cx + x * r | 0, LOW - h + (y * h | 0) + d, w, 2, K); b((cx + x * r | 0) + 1, LOW - h + (y * h | 0) + d - 1, w - 2, 1, K); } };
  hump(77, 19, 24); hump(109, 12, 14); for (let i = 0; i < 16; i++) { const w = 2 + (i >> 2); b(130 + Math.round(Math.sin(i / 6) * -4), LOW - 11 + i + d, w, 1, C); b(130 + Math.round(Math.sin(i / 6) * -4), LOW - 11 + i + d, 1, 1, L); }
  // the neck: one long curve, pale at the throat, spotted at the back
  const P = [[43, 80], [54, 52], [31, 40], [34, 14]];
  for (let i = 0; i <= 120; i++) { const t = i / 120, [x, y] = [0, 1].map(k => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]), w = Math.round(18 - Math.min(1, t * 1.25) * 7), X = Math.round(x - w / 2), Y = Math.round(y) + d; b(X, Y, w, 1, C); b(X, Y, Math.round(w * .34), 1, (Math.round(y) % 5) ? T : '#dcbc84'); b(X + Math.round(w * .34), Y, 2, 1, L); b(X + w - 3, Y, 3, 1, K); }
  for (const [x, y, w] of [[43, 60, 4], [45, 51, 3], [40, 44, 4], [36, 34, 3], [36, 25, 3]]) { b(x, y + d, w, 3, K); b(x + 1, y - 1 + d, w - 2, 1, K); }
  // a round, sleepy, friendly head
  oval(g, 32, 13 + d, 10, 8, C); oval(g, 20, 17 + d, 10, 6, C); oval(g, 30, 9 + d, 7, 4, L); oval(g, 18, 14 + d, 6, 3, L); oval(g, 20, 21 + d, 8, 2, T); b(26, 20 + d, 5, 3, T);
  for (const x of [30, 37]) { b(x, 2 + d, 3, 5, K); b(x, 1 + d, 3, 2, '#f2c14a'); } b(12, 14 + d, 2, 1, OUT); for (let i = 0; i < 13; i++) b(12 + i, 19 + d - (i > 9 ? i - 9 : 0), 1, 1, '#2a4a48');
  b(26, 9 + d, 5, 6, '#ffffff'); b(26, 10 + d, 3, 4, OUT); b(26, 10 + d, 1, 1, '#ffffff'); b(26, 8 + d, 5, 1, K); b(27, 16 + d, 4, 2, '#f49ab0'); b(38, 13 + d, 3, 2, K); b(35, 17 + d, 3, 2, K);
  const foot = x => LOW + Math.max(0, ...PARTS.map(([cx, r, k]) => Math.abs(x - cx) < r + 2 ? k * Math.sqrt(1 - ((x - cx) / (r + 2)) ** 2) : 0)) | 0;
  finish(g, .05, .12); for (let x = 0; x < W; x++) g.clearRect(x, foot(x), 1, H);
  // rings first, so the body stands inside them, then a line of foam where it meets the water
  const h = sheet(W, H), body = g.getImageData(0, 0, W, H).data, wet = (x, y) => body[(y * W + x) * 4 + 3] > 0, near = RINGS.filter(([cx, r]) => { for (let x = cx - r; x <= cx + r; x++) if (wet(x, foot(x) - 1)) return true; });
  for (const [cx, r, k] of near) for (let n = 0; n < 3; n++) { const out = (n + f / 6) / 3, rx = r + 3 + out * 12, ry = k + 2 + out * 7, m = Math.ceil(rx * 6); h.globalAlpha = (1 - out) ** .7 * .9; for (let i = 0; i < m; i++) { const a = i / m * 6.283; if (hash(i / m * 26 | 0, n * 7 + cx) > .06 + out * .22) box(h, Math.round(cx + Math.cos(a) * rx), Math.round(LOW + 1 + Math.sin(a) * ry), 1, 1, '#e4f8fc'); } }
  h.globalAlpha = 1; h.drawImage(g.canvas, 0, 0);
  for (let x = 0; x < W; x++) { const y = foot(x); if (wet(x, y - 1)) { box(h, x, y - 1, 1, 1, '#9cd4dc'); box(h, x, y, 1, (x + f) % 7 < 5 ? 2 : 1, '#f2fcfe'); } }
  return h.canvas;
}
// The winged archer: one foot down, leaning into the shot, with cloth flying behind
function archerArt() {
  const g = sheet(60, 50), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), w, h, c), A = '#e0e8e2', B = '#a8b8b0', C = '#75877f', D = '#4d5c58';
  const limb = (pts, w0, w1, col, lit) => { const all = []; for (let k = 0; k < pts.length - 1; k++) for (let i = 0; i <= 24; i++) all.push([0, 1].map(q => pts[k][q] + (pts[k + 1][q] - pts[k][q]) * i / 24)); all.forEach(([x, y], i) => { const w = Math.round(w0 + (w1 - w0) * i / all.length); b(x - w / 2, y - w / 2, w, w, col); if (lit) b(x - w / 2, y - w / 2, 1, 1, lit); }); };
  // a wing: feathers side by side from the shoulder out to the tip, each a little longer than the last
  const wing = (edge, n, tip, tones) => { const at = t => { const k = Math.min(edge.length - 2, Math.floor(t * (edge.length - 1))), u = t * (edge.length - 1) - k; return [0, 1].map(q => edge[k][q] + (edge[k + 1][q] - edge[k][q]) * u); }; for (let i = 0; i < n; i++) { const t = i / (n - 1), [x, y] = at(t), [dx, dy] = tip(t); limb([[x, y], [x + dx, y + dy]], 3, 1, tones[i % 2], tones[2]); } for (let i = 0; i <= 40; i++) { const [x, y] = at(i / 40); b(x - 1, y - 1, 3, 2, tones[2]); } };
  wing([[31, 19], [39, 10], [54, 8]], 9, t => [1 + t * 3, 8 - t * 4], [C, D, B]);
  wing([[29, 20], [22, 12], [16, 2]], 10, t => [-7 - Math.sin(t * 3) * 4, 5 - t * 4], [B, C, A]);
  // legs, the back one lifted
  limb([[28, 31], [21, 34], [13, 31]], 4, 2, C, B); b(10, 30, 4, 2, C); limb([[28, 31], [28, 39], [26, 46]], 4, 3, B, A); b(24, 46, 6, 2, C);
  // the bow and its string, then the body, the arms and the head
  for (let i = -11; i <= 11; i++) { b(50 - i * i * .055, 20 + i, 2, 1, '#e0c070'); } for (let i = -10; i <= 10; i++) b(43 + (i === 0 ? -1 : 0), 20 + i, 1, 1, '#d8dcd4');
  limb([[31, 21], [25, 23], [31, 25]], 3, 2, C, B); for (let y = 19; y < 32; y++) { const x = 32.5 - (y - 19) * .34, w = y < 24 ? 7 : y < 28 ? 6 : 7; b(x - w / 2, y, w, 1, B); b(x - w / 2, y, 2, 1, A); b(x + w / 2 - 2, y, 2, 1, C); }
  limb([[34, 21], [41, 23], [48, 20]], 3, 2, B, A); b(48, 19, 3, 3, B);
  for (let k = 0; k < 6; k++) { const y = 28 + k; b(23.5 + k * .3, y, 9, 1, k % 2 ? A : '#c4d0c8'); } limb([[25, 30], [18, 28], [11, 34]], 4, 2, A, '#f4f8f4'); limb([[25, 32], [19, 32], [14, 38]], 3, 1, '#c4d0c8', A);
  oval(g, 36, 15, 3, 3, B); b(33, 13, 3, 4, A); b(33, 11, 6, 2, D); b(32, 12, 3, 3, D); b(38, 14, 1, 1, OUT); b(39, 16, 1, 1, B);
  return finish(g, .02, .06);
}
// The Shaftesbury fountain from Piccadilly Circus: stone steps, a bronze basin, an eight-sided tank, and the winged archer on one foot at the very top. Four frames of falling water.
function piccadillyArt(f) {
  const g = sheet(112, 158), b = (...a) => box(g, ...a), c = 56, Z = '#4c5c54', L = '#8ea894', M = '#66786c', D = '#2e3a3a';
  // eight-sided shapes: the front face, one on each side, and the edge of the far rim
  const oct = (y, half, h, taper, tones = [L, M, D]) => { for (let j = 0; j < h; j++) { const w = half + taper * j / h, face = w * .5; for (let x = Math.round(-w); x < w; x++) b(c + x, y + j + Math.round((Math.abs(x) < face ? 0 : -(Math.abs(x) - face) * .22)), 1, 1, x < -face ? tones[0] : x < face ? tones[1] : tones[2]); } };
  g.save(); g.translate(0, 12);
  // three steps
  for (const [y, rx, ry] of [[131, 53, 12], [126, 47, 10.5], [121, 41, 9]]) { for (let k = 4; k >= 0; k--) for (let j = -ry | 0; j <= ry; j++) { const w = rx * Math.sqrt(1 - (j / ry) ** 2); b(Math.round(c - w), Math.round(y + j) + k, Math.round(w * 2), 1, k ? '#a49ca4' : '#d8d0d2'); } for (let k = 0; k < 9; k++) { const a = .3 + k * .32; b(Math.round(c + Math.cos(a) * rx * .97), Math.round(y + Math.sin(a) * ry * .97) + 1, 1, 3, '#8a828e'); } }
  // the low basin with water in it
  oval(g, c, 116, 33, 9, D); oval(g, c, 114, 33, 9, L); oval(g, c, 114, 30, 7, '#3c8cac'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + f * .4, r = 18 + hash(i, f) * 9; b(Math.round(c + Math.cos(a) * r), Math.round(114 + Math.sin(a) * r * .22), 3, 1, i & 1 ? '#bfeaf4' : '#7cc4dc'); } for (let k = 0; k < 7; k++) { const a = .1 + k * .49; b(Math.round(c + Math.cos(a) * 32) - 1, Math.round(116 + Math.sin(a) * 8) - 3, 3, 8, M); b(Math.round(c + Math.cos(a) * 32) - 1, Math.round(116 + Math.sin(a) * 8) - 3, 1, 8, L); }
  // curling fish and shells hold up the tank
  for (let i = 0; i < 13; i++) { const x = -21 + i * 3.5, r = 4 - Math.abs(x) * .05; oval(g, Math.round(c + x), Math.round(107 - Math.abs(x) * .12) + (i & 1 ? 2 : -1), Math.round(r), Math.round(r), i & 1 ? Z : M); b(Math.round(c + x) - 2, Math.round(105 - Math.abs(x) * .12) + (i & 1 ? 2 : -1), 2, 1, L); }
  // the tank: a rim, panels on every face, and a foot
  oct(82, 27, 20, -3); oct(80, 30, 4, 0, ['#b4ccb8', L, M]); oct(84, 28, 1, 0, [D, D, D]); oct(99, 26, 3, 1, [L, M, Z]); for (const [x, w, dy] of [[-11, 22, 0], [-25, 9, -2], [16, 9, -2]]) { b(c + x, 87 + dy, w, 9, D); b(c + x + 1, 88 + dy, w - 2, 7, x < -20 ? M : Z); b(c + x + 1, 88 + dy, w - 2, 1, L); b(c + x + (w >> 1) - 1, 90 + dy, 3, 3, L); }
  // thin streams fall from the tank into the basin
  for (const x of [-26, -13, 0, 13, 26]) for (let j = 0; j < 20; j++) { const y = 93 + j + (Math.abs(x) < 20 ? 4 : 0); if ((j + f * 2) % 8 < 6) b(c + x + Math.round(Math.sign(x) * j * .16), y, j > 14 ? 2 : 1, 1, (j + f) % 3 ? '#d8f2f8' : '#ffffff'); if (j === 19) { b(c + x + Math.sign(x) * 3 - 2 - (f & 1), y, 2, 1, '#ffffff'); b(c + x + Math.sign(x) * 3 + 2 + (f & 1), y, 2, 1, '#ffffff'); } }
  // a stepped cone, a wide bowl, and a curled stem
  oct(66, 9, 14, 9, [L, M, Z]); for (const y of [69, 73, 77]) oct(y, 10 + (y - 66) * .66, 1, 0, ['#b4ccb8', L, M]); oval(g, c, 63, 8, 3, M); oval(g, c, 59, 14, 4, Z); oval(g, c, 57, 14, 3, L); oval(g, c, 57, 11, 2, '#5aa8c0'); b(c - 13, 60, 6, 1, L); b(c - 3, 48, 6, 9, M); b(c - 3, 48, 2, 9, L); b(c - 5, 54, 10, 3, Z); b(c - 4, 46, 8, 2, L); oval(g, c + 1, 43, 4, 3, M); b(c - 2, 42, 3, 1, L); b(c - 4, 39, 8, 2, Z); b(c - 4, 38, 8, 1, L);
  g.restore(); const base = finish(g, .05, .1), h = base.getContext('2d'); h.drawImage(archerArt(), c - 27, 4); return base;
}
function giftCartArt() {
  const g = sheet(72, 72), b = (...q) => box(g, ...q); for (const x of [8, 61]) b(x, 24, 3, 40, '#6a4a34'); slab(g, 5, 42, 62, 11, 14, '#2f4a8a', '#d8a870'); for (let i = 0; i < 5; i++) { const x = 9 + i * 12; if (i % 3 === 0) { b(x, 40, 9, 7, '#d8332f'); b(x + 1, 41, 7, 2, '#a8dcec'); } else if (i % 3 === 1) { oval(g, x + 4, 42, 4, 4, '#c4e6f2'); b(x + 1, 46, 7, 2, '#8a5a34'); b(x + 3, 41, 2, 3, '#ffffff'); } else { b(x, 40, 8, 8, '#4f9a7a'); b(x, 40, 8, 2, '#f2c14a'); } }
  for (let i = 0; i < 8; i++) for (let y = 0; y < 28; y++) { const c = ['#d8332f', '#fffaf0', '#2f4a8a', '#fffaf0'][i % 4]; b(4 + i * 8, 4 + y, 8, 1, y < 9 ? lt(c, .22) : y < 11 ? lt(c, .6) : y > 23 ? dk(c, .22) : c); } b(4, 32, 64, 1, '#3a2438'); for (let i = 0; i < 8; i++) b(5 + i * 8, 33, 6, 3, ['#a82820', '#d8d0c4', '#203468', '#d8d0c4'][i % 4]); for (const x of [16, 56]) { oval(g, x, 64, 6, 6, '#4a3040'); oval(g, x, 64, 3, 3, '#c89a5a'); }
  return finish(g, .05, .12);
}
function coachStopArt() { const g = sheet(64, 72), b = (...q) => box(g, ...q); b(6, 26, 3, 42, '#33384e'); b(55, 26, 3, 42, '#33384e'); b(10, 30, 44, 24, '#a8dcec88'); b(10, 30, 44, 1, '#eefafc'); slab(g, 12, 52, 40, 8, 5, '#a8302c', '#e0605a'); for (const x of [15, 46]) b(x, 63, 3, 5, '#33384e'); for (let y = 0; y < 18; y++) b(2, 4 + y, 60, 1, y < 2 ? '#f0847a' : y % 6 === 5 ? '#b82c2a' : '#d8433f'); b(2, 22, 60, 13, '#2a2f48'); b(2, 22, 60, 1, '#5a6288'); sign(g, 'AIRPORT', 32, 25, '#ffffff'); return finish(g, .06); }
function pineArt(seed, H = 92) { const W = H * .56 | 0, g = sheet(W, H), cx = W >> 1, C = ['#a4cc88', '#64a068', '#3f7a58', '#2b5a4c']; oval(g, cx, H - 5, W * .3 | 0, 4, UK.under); box(g, cx - 3, H - 18, 6, 14, '#6a4636'); box(g, cx - 3, H - 18, 2, 14, '#9a6a4a'); for (let k = 5; k >= 0; k--) { const y0 = 3 + k * H * .13 | 0, h = H * .24 | 0, half = 5 + k * W * .078; for (let j = 0; j < h; j++) { const w = half * (j / h) ** .8 + 1; for (let i = Math.round(-w); i <= w; i++) { const u = i / w, n = hash(i + seed * 7, y0 + j), rag = j > h - 4 && n > .5; if (rag) continue; box(g, cx + i, y0 + j, 1, 1, C[Math.max(0, Math.min(3, Math.round(1.4 + u * 1.1 + j / h * .9 - .7 + (n - .5) * 1.1)))]); } } } return finish(g, .04, .08); }

/* ---------- The place itself ---------- */

const UK_TREES = [[214, 744, 106, 96, 1], [22, 742, 96, 88, 0], [306, 470, 92, 86, 0], [560, 744, 96, 88, 1], [1014, 474, 92, 84, 0], [1296, 474, 96, 88, 1], [1014, 744, 100, 92, 1], [1296, 738, 100, 92, 0]];
const UK_PINES = [[1014, 238, 92], [1042, 254, 74], [1064, 226, 84], [1312, 250, 96], [1296, 306, 70], [1006, 298, 66]];
const UK_LAMPS = [[672, 430], [206, 398], [420, 398], [996, 398], [1120, 398], [664, 716], [486, 706], [520, 560]];
// The stone circle: where it is, and the stones that stand in it as [angle, width, height]. caps are the pairs with a stone across the top
const RING = [1156, 578, 100, 60];
const RING_STONES = [[98, 19, 38], [122, 18, 38], [145, 18, 38], [168, 17, 38], [190, 17, 38], [217, 17, 38], [240, 17, 38], [264, 18, 38], [287, 18, 38], [314, 16, 30], [340, 17, 38], [4, 18, 38], [30, 19, 36], [58, 20, 42]];
const CAPS = [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 8], [10, 11]];
const ringAt = i => { const a = RING_STONES[i][0] / 180 * Math.PI; return [Math.round(RING[0] + Math.cos(a) * RING[2]), Math.round(RING[1] + Math.sin(a) * RING[3])]; };
// Two taller pairs inside, one alone, and stones that fell over long ago: [x, foot, width, height, lean]
const INNER = [[1114, 566, 20, 50, 1], [1144, 566, 20, 50, 0], [1180, 562, 20, 52, 0], [1210, 562, 20, 52, -1], [1162, 592, 13, 24, 0], [1130, 606, 24, 13, 0], [1206, 604, 26, 12, 0], [1032, 560, 22, 12, 0], [1280, 620, 26, 13, 0], [1262, 646, 16, 11, 0]];
// [x, foot, which way it faces, where you stand]
const SHEEP = [[1130, 552, 1, [1152, 584]], [1204, 562, 1, [1234, 584]], [1070, 602, -1, [1098, 604]]];
function ukPlace() {
  const r = { id: 'uk', name: 'United Kingdom', w: UW, h: UH, exit: null, props: [], smoke: [], windows: [], steam: [], things: [], folk: [] };
  r.mw = UW >> 1; r.mh = UH >> 1; r.walls = new Uint8Array(r.mw * r.mh);
  const near = [[0, 0, 704, 316], [22, 520, 236, 50], [160, 638, 152, 14], [348, 664, 104, 42], [574, 432, 28, 10], [506, 454, 62, 14], [30, 384, 60, 10], [570, 634, 124, 14], [370, 536, 110, 26], [1062, 456, 28, 10],
    [1072, 190, 248, 44], [1094, 424, 180, 8], [1098, 708, 170, 8], ...UK_TREES.map(([x, y, w]) => [x - w * .05, y - 8, w * .1, 5]), ...UK_PINES.map(([x, y]) => [x - 5, y - 7, 10, 4]), ...UK_LAMPS.map(([x, y]) => [x - 4, y - 5, 8, 4]),
    ...RING_STONES.map(([, w], i) => { const [x, y] = ringAt(i); return [x - w / 2 + 2, y - 8, w - 4, 6]; }), ...INNER.map(([x, y, w]) => [x - w / 2 + 2, y - 8, w - 4, 6])];
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) {
    const x = i * 2 + 1, y = j * 2 + 1; let no = x < 14 || x > UW - 14 || y < 208 || y > UH - 10 || inLoch(x, y, 7);
    if (inRiver(x, y, 8) && (y < DECK[0] + 4 || y > DECK[1] - 4)) no = true;
    if (!no) no = near.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && y > b - 1 && y < b + h + 1); r.walls[j * r.mw + i] = no ? 1 : 0;
  }
  r.solid = [];
  r.things.push({ id: 'clock', x: 630, y: 312, h: 90, label: 'Take a photo of the clock tower', hit: [598, 84, 662, 318], spot: { x: 630, y: 324 } },
    { id: 'museum', x: 140, y: 566, h: 60, label: 'Go into the museum', hit: [20, 390, 260, 576], spot: { x: 140, y: 584 } },
    { id: 'phone', x: 588, y: 440, h: 58, label: 'Use the phone box', hit: [572, 382, 604, 444], spot: { x: 588, y: 454 } },
    { id: 'gifts', x: 537, y: 466, h: 66, label: 'Buy a souvenir', hit: [501, 396, 573, 470], spot: { x: 537, y: 480 } },
    { id: 'tea', x: 400, y: 704, h: 80, label: 'Have afternoon tea', hit: [344, 590, 456, 708], spot: { x: 400, y: 720 } },
    { id: 'eye', x: 632, y: 646, h: 40, label: 'Ride the London Eye', hit: [544, 446, 720, 652], spot: { x: 632, y: 662 } },
    { id: 'dino', x: 236, y: 650, h: 60, label: 'Look at the skeleton', hit: [156, 548, 316, 656], spot: { x: 236, y: 666 } },
    { id: 'stones', x: 1076, y: 466, h: 34, label: 'Read the sign', hit: [1056, 430, 1096, 470], spot: { x: 1076, y: 480 } },
    { id: 'coach', x: 60, y: 392, h: 62, label: 'Fly home', hit: [28, 322, 92, 396], spot: { x: 60, y: 404 } },
    { id: 'loch', x: 1170, y: 298, h: 26, label: 'Look into the lake', hit: [1052, 236, 1296, 306], spot: { x: 1170, y: 318 } },
    ...SHEEP.map(([x, y, , [a, c]], i) => ({ id: 'sheep', n: i, x, y, h: 26, label: 'Look behind the stone', hit: [x - 18, y - 26, x + 18, y + 4], spot: { x: a, y: c } })));
  r.folk.push({ id: 'arthur', name: 'Arthur', extra: 1, x: 170, y: 392, h: 38 }, { id: 'tom', name: 'Tom', extra: 1, x: 1042, y: 640, h: 40 }, { id: 'isla', name: 'Isla', extra: 1, x: 1226, y: 320, h: 37 });
  return r;
}
// Water with soft ripples, a little darker under the banks
function ukWater(g, x, y, W, q = y) { const v = haze(x * .05, q * .3, 5) + (haze(x * .02, q * .06, 8) - .5) * .8; box(g, x, y, 2, 1, v < .36 ? W[0] : v < .72 ? mix(W[0], W[1], .7) : v < .86 ? W[1] : mix(W[1], W[2], .5)); }
// The river and the lake are holes in the land, and the moving water shows through them
const UK_POOLS = [[664, 176, 330, UH - 176], [LOCH[0] - LOCH[2] - 2, LOCH[1] - LOCH[3] - 6, LOCH[2] * 2 + 4, LOCH[3] * 2 + 12]];
function ukSea(g) { for (const [X, Y, w, h] of UK_POOLS) for (let y = Y; y < Y + h; y++) for (let x = X; x < X + w; x += 2) if (inRiver(x, y) || inLoch(x, y)) g.clearRect(x, y, 2, 1); }
const ukFlock = Array.from({ length: 5 }, (_, i) => ({ x: i * 270, y: 270 + i * 197 % 470, v: 34 + i * 6 }));   // gulls passing overhead
const ukFish = [[752, 452, 0], [872, 560, 1], [790, 690, 2]].map(([x, y, k], i) => ({ x, y, k, v: 11 + i * 3, pals: Array.from({ length: 5 }, (_, n) => [hash(n, i + 60) * 44 - 22 | 0, hash(n, i + 70) * 26 - 13 | 0, n * 1.7]) }));
let fishPics = null, gullPics = null;
function ukSwim(g, cx, cy, t, hours) {
  fishPics ||= [['#5f8fc0', '#a9d4ea', 12], ['#f0a03a', '#fff0c0', 11], ['#a0b8c8', '#e4eef4', 13]].map(([a, b, n]) => [fish(0, a, b, n), fish(1, a, b, n)]);
  g.globalAlpha = .8;
  for (const s of ukFish) for (const [dx, dy, q] of s.pals) { const x = Math.round(s.x + dx + Math.sin(t * .8 + q) * 5) - cx, y = Math.round(s.y + dy + Math.sin(t * 1.1 + q) * 4) - cy, im = fishPics[s.k][Math.floor(t * 5 + q) & 1]; g.save(); g.translate(x, y); if (s.v < 0) g.scale(-1, 1); g.drawImage(im, -9, -5); g.restore(); }
  g.globalAlpha = 1; drawBoat(g, cx, cy, t, hours);
}
function ukGulls(g, cx, cy, t) {
  gullPics ||= [gull(0), gull(1), gull(2)];
  for (const b of ukFlock) { const x = Math.round(b.x) - cx, y = Math.round(b.y) - cy; box(g, x - 8, y + 20, 14, 2, '#16335a33'); g.drawImage(gullPics[Math.floor(t * 6 + b.v) % 4 % 3], x - 14, y - 40); }
}
function paintUK(place) {
  const S = UK, g = sheet(UW, UH), b = (...a) => box(g, ...a);
  Object.assign(place, { sky: {}, land: {}, S, high: 184, sun: [840, 100], moon: [420, 40], since: '', told: new Set(), found: new Set(), rise: 0, pools: UK_POOLS, swim: ukSwim });
  place.clouds = [[330, 40, 150, 9, 'streak'], [820, 46, 130, 11, 'wisp'], [600, 62, 120, 6, 'flock'], [60, 58, 110, 12, 'wisp'], [1060, 40, 110, 10, 'flock'], [120, 100, 130, 1], [270, 74, 90, 2, 'torn'], [440, 100, 150, 3, 'bank'], [700, 92, 120, 4], [880, 104, 130, 8, 'torn'], [1130, 88, 120, 5, 'bank']].map(([x, y, w, k, kind]) => ({ x, y, w, kind, pace: ({ streak: 1.6, wisp: 1.8, flock: 2.4 })[kind] || 3.4 + (k % 3) * 1.2, pics: {}, k }));
  // far away: green hills, then the rooftops of London on one side and purple Scottish hills on the other
  hills(g, UW, 172, [[880, 30, 100], [1000, 26, 90]], S.hills[0], 3); hills(g, UW, 176, [[1120, 62, 110], [1280, 78, 120]], '#a49cc4', 5); hills(g, UW, 180, [[1050, 30, 90], [1200, 44, 100]], '#8a94a8', 7);
  for (let x = 0; x < 930; x += 0) { const n = hash(x, 77), w = 14 + n * 20 | 0, h = (12 + hash(x, 78) * 34) * (x > 820 ? .6 : 1) | 0; b(x, 176 - h, w, h + 30, n > .5 ? '#a4b4c8' : '#94a6be'); if (n > .8) b(x + (w >> 1), 176 - h - 8, 2, 8, '#94a6be'); for (let k = 4; k < h; k += 6) for (let i = 3; i < w - 3; i += 5) b(x + i, 176 - h + k, 2, 2, '#c4d2e0'); x += w + 1; }
  // grass everywhere, in soft patches
  b(0, 176, UW, UH - 176, S.grass); for (let y = 176; y < UH; y += 2) for (let x = 0; x < UW; x += 4) { const v = haze(x * .024, y * .05, 11) + (hash(x, y) - .5) * .16; if (v > .62) b(x, y, 4, 2, mix(S.grass, S.blade, .6)); else if (v < .3) b(x, y, 4, 2, lt(S.grass, .16)); }
  for (let i = 0; i < 800; i++) { const x = hash(i, 31) * UW | 0, y = 184 + hash(i, 32) * (UH - 190) | 0; b(x, y, 1, 3, S.blade); b(x + 2, y - 1, 1, 4, S.blade); }
  shoreBush(g, UW, 190, 16, ['#6cae64', '#3f7a50'], 21); for (let x = 1000; x < UW; x += 2) { const h = 4 + haze(x * .06, 4, 9) * 8 | 0; b(x, 184 - h, 2, h, x % 6 < 2 ? '#a07ab4' : '#7c9a78'); }
  for (let i = 0; i < 260; i++) { const x = 998 + hash(i, 61) * 314 | 0, y = 196 + hash(i, 62) * 124 | 0; if (!inLoch(x, y, 5)) { b(x, y, 3, 2, ['#b084c4', '#9468ac', '#c8a0d4'][i % 3]); b(x + 1, y + 2, 1, 1, '#5a8a4c'); } }
  // the city side is paved, right up to the river
  for (let y = 172; y < 330; y++) { const L = Math.round(riverMid(y) - riverHalf(y)) - 6; b(0, y, L, 1, y % 9 === 8 ? '#a8a0ac' : '#b8b0b8'); }
  const flags = (x, y, w, h, c) => { b(x, y, w, h, c); for (let j = 0, r = 0; j < h; j += 12, r++) { b(x, y + j, w, 1, dk(c, .12)); for (let i = (r & 1) * 9; i < w; i += 18) { b(x + i, y + j, 1, Math.min(12, h - j), dk(c, .12)); if (hash(i + x, j + y) > .7) b(x + i + 1, y + j + 1, Math.min(17, w - i - 1), Math.min(11, h - j - 1), dk(c, .04)); } } };
  flags(0, 306, 700, 24, '#cfc8cc'); flags(0, 372, 700, 34, '#cfc8cc'); flags(258, 406, 442, UH - 406, '#d6cdc4'); flags(14, 566, 250, 94, '#dccfc0');
  // a round garden with the fountain in the middle of the square
  oval(g, 425, 548, 78, 42, '#b8b0b4'); oval(g, 425, 547, 76, 40, '#ece4dc'); oval(g, 425, 547, 70, 36, S.grass); oval(g, 425, 547, 54, 27, '#dccfc0'); for (const [x, y, w, h] of [[416, 504, 18, 88], [346, 540, 158, 14]]) b(x, y, w, h, '#dccfc0'); for (let i = 0; i < 70; i++) { const a = hash(i, 131) * 6.28, x = 425 + Math.cos(a) * 62 | 0, y = 546 + Math.sin(a) * 31 | 0; if (Math.abs(x - 425) > 12 && Math.abs(y - 547) > 9) b(x, y, 3, 2, ['#f08aa0', '#ffe27a', '#ffffff', '#e0503f'][i % 4]); }
  // flower beds in front of the museum
  for (const x of [28, 90]) { pill(g, x, 606, 48, 16, 3, '#a8a0a8'); b(x + 2, 608, 44, 11, '#4f8a48'); for (let i = 0; i < 26; i++) b(x + 3 + hash(i, x) * 41 | 0, 609 + hash(i, x + 1) * 8 | 0, 2, 2, ['#f08aa0', '#ffe27a', '#ffffff', '#e0503f'][i % 4]); }
  // the river and the lake, with grassy or stone banks
  ukSea(g);
  for (let y = 178; y < UH; y++) { const m = riverMid(y), h = riverHalf(y), L = Math.round(m - h), Rr = Math.round(m + h); if (y > DECK[0] - 6 && y < DECK[1] + 6) continue; b(L - 7, y, 7, 1, '#ece4dc'); b(L - 7, y, 1, 1, '#a49ca8'); b(L - 1, y, 1, 1, '#8c8494'); b(L, y, 6, 1, y % 5 === 4 ? '#6a6274' : '#8a8292'); b(L + 6, y, 3, 1, dk(S.water[0], .25)); if (y % 14 < 2) b(L - 6, y, 5, 1, '#c4bcc0'); b(Rr - 3, y, 3, 1, dk(S.water[0], .2)); b(Rr, y, 3, 1, '#b08a5c'); b(Rr + 3, y, 2, 1, S.blade); if (hash(y, 91) > .7) { b(Rr - 1, y - 5, 1, 7, '#5a8a48'); b(Rr + 1, y - 7, 1, 8, '#7cac58'); } }
  for (let x = 1030; x < 1312; x++) for (let y = 216; y < 316; y++) { if (inLoch(x, y) && !inLoch(x, y - 1)) { for (let k = 0; k < 6; k++) b(x, y + k, 1, 1, k < 2 ? lt(S.grass, .2) : k > 4 ? '#6a5240' : x % 6 === 1 ? '#c49a68' : '#a07a50'); b(x, y + 6, 1, 2, dk(S.water[0], .25)); } else if (!inLoch(x, y) && inLoch(x, y - 1)) { b(x, y - 1, 1, 1, S.water[2]); b(x, y, 1, 4, '#dcc898'); b(x, y + 4, 1, 1, '#b8a474'); if (hash(x, 37) > .66) b(x, y - 5, 1, 8, hash(x, 38) > .5 ? '#7cac58' : '#5a8a48'); } }
  // far away, the plain bridge that everybody mixes up with the famous one
  { const x0 = Math.round(riverMid(190) - riverHalf(190)) - 12, x1 = Math.round(riverMid(190) + riverHalf(190)) + 12, w = x1 - x0; b(x0, 174, w, 23, '#a8a2ac'); b(x0, 174, w, 2, '#dcd6dc'); b(x0, 177, w, 1, '#8a8492'); for (let x = x0 + 6; x < x1; x += 9) b(x, 172, 2, 3, '#8a8492'); const n = 3, step = (w - 16) / n; for (let k = 0; k < n; k++) { const cx = x0 + 8 + step * (k + .5), r = step / 2 - 3; for (const rim of [1, 0]) for (let y = 181; y < 197; y++) { const h = y < 191 ? r * Math.sqrt(Math.max(0, 1 - ((191 - y) / 10) ** 2)) : r, X = Math.round(cx - h) - rim, w = Math.round(h * 2) + rim * 2; if (rim) b(X, y - 1, w, 1, '#d8d2da'); else g.clearRect(X, y, w, 1); } } for (let y = 190; y < 197; y++) for (const x of [x0 + 2, x1 - 6]) b(x, y, 4, 1, '#8a8492'); }
  // the road, straight over the bridge. Both sides have double yellow lines, and everybody drives on the left
  const [r0, r1] = DECK; b(0, r0, UW, r1 - r0, '#5f5c72'); for (let i = 0; i < 420; i++) b(hash(i, 45) * UW | 0, r0 + 2 + hash(i, 46) * (r1 - r0 - 5) | 0, 3, 1, i % 2 ? '#6e6a80' : '#545068'); for (let x = 4; x < UW; x += 26) b(x, 351, 14, 2, '#f4f2f8'); for (const y of [r0 + 3, r0 + 6, r1 - 5, r1 - 8]) for (let x = 0; x < UW; x += 1) if (hash(x >> 3, y) > .12) b(x, y, 1, 1, '#f0c44a');
  b(0, r0 - 3, UW, 3, '#ece8ee'); b(0, r0 - 1, UW, 1, '#8c8698'); b(0, r1, UW, 3, '#ece8ee'); b(0, r1 + 3, UW, 1, '#8c8698');
  for (const x of [226, 440, 1070]) for (let i = 0; i < 5; i++) b(x + i * 9 - 4, r0 + 1, 5, r1 - r0 - 2, '#f4f2f8');
  // under the bridge: its front edge, its shadow on the water, and two great stone feet
  b(684, r1 + 3, 292, 10, '#4f88b4'); b(684, r1 + 3, 292, 2, '#a4d0e8'); for (let x = 686; x < 976; x += 8) b(x, r1 + 6, 4, 5, '#8cc0dc'); b(684, r1 + 13, 292, 9, '#1c284866'); b(684, r0 - 6, 292, 4, '#4f88b4');
  // a flat blue arch holds up the middle, deepest next to the piers
  for (let x = 740; x < 920; x++) { const u = Math.abs(x - 830) / 90, d = Math.round(u ** 2.4 * 17); b(x, r1 + 13 + d, 1, 3, '#3f78a8'); b(x, r1 + 13 + d, 1, 1, '#a4d0e8'); if (x % 9 === 2 && d > 2) b(x, r1 + 13, 1, d, '#5a94bc'); }
  // two great stone piers, with a rounded front that splits the water
  for (const x of [713, 947]) { for (let j = 0; j < 42; j++) { const low = j > 36 ? (j - 36) ** 2 * .5 : 0, w = (j < 4 ? 30 : 28 + j * .1) - low; for (let i = -w | 0; i < w; i++) { const u = i / w, row = j / 5 | 0, seam = j % 5 === 4 || (i + 60 + (row & 1) * 5) % 10 === 0, nose = j > 14 && Math.abs(i) < 5 + Math.sqrt(j - 14) * 3.6, c = u < -.55 ? '#dccdb4' : u > .5 ? '#a08f7c' : nose ? (i < 0 ? '#d8c8ae' : '#b8a790') : '#c8b89e'; b(x + i, r1 + 4 + j, 1, 1, j < 3 ? (j ? '#e4d8c2' : '#fbf2e0') : j === 3 ? '#8c7c70' : seam ? dk(c, .16) : c); } } for (let i = -20; i < 20; i += 10) b(x + i + 4, r1 + 10, 3, 4, '#5a4e58'); b(x - 30, r1 + 44, 60, 2, '#dcf2f488'); b(x - 24, r1 + 47, 48, 1, '#dcf2f455'); }
  // country paths: from the road to the stones, and along the lake
  const track = (pts, wide) => { for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.hypot(x1 - x0, y1 - y0) / 2 | 0; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = wide + haze(i * .2, k, 4) * 6; for (let q = -w; q < w; q += 2) b(Math.round(x + q), Math.round(y + (hash(q, i) - .5) * 3), 2, 5, hash(q + i, k) > .9 ? dk(S.path, .14) : S.path); } } };
  b(990, 306, UW - 990, 21, S.path); for (let i = 0; i < 120; i++) b(992 + hash(i, 53) * 324 | 0, 308 + hash(i, 54) * 16 | 0, 3, 1, dk(S.path, .13)); b(990, 378, UW - 990, 20, S.path); for (let i = 0; i < 120; i++) b(992 + hash(i, 55) * 324 | 0, 380 + hash(i, 56) * 15 | 0, 3, 1, dk(S.path, .13));
  track([[1060, 396], [1052, 440], [1030, 500], [1026, 580], [1038, 650], [1090, 690], [1166, 700], [1186, 664]], 9);
  // the stones stand in a round lawn with a low grassy bank and a ditch, open where the path comes in
  const [rx, ry] = RING; for (let y = -112; y <= 112; y++) for (let x = -166; x <= 166; x += 2) { const q = Math.hypot(x / 146, y / 96) + (haze(x * .05 + 9, y * .08 + 9, 14) - .5) * .06; if (q > 1.12) continue; const open = x > -4 && x < 44 && y > 50, n = hash(x, y); if (q > 1.02 && !open) { if (n > .45) b(rx + x, ry + y - 2, 1, 4, n > .75 ? '#8cc46c' : '#5a944a'); else b(rx + x, ry + y, 2, 1, '#4f8a44'); } else if (q > .97 && !open) b(rx + x, ry + y, 2, 1, n > .5 ? '#5a8c48' : '#4c7c40'); else if (haze((x + 200) * .06, (y + 110) * .1, 16) > .3 + q * .3) b(rx + x, ry + y, 2, 1, n > .85 ? '#b4c47c' : '#9cc474'); else b(rx + x, ry + y, 2, 1, n > .9 ? '#86bc64' : '#7eb85c'); if (open && q < 1.12 && q > .5 && n > .35) b(rx + x, ry + y, 2, 1, S.path); }
  // every stone throws a soft shadow to the right
  for (const [x, y, w, h] of [...RING_STONES.map(([, w, h], i) => [...ringAt(i), w, h]), ...INNER]) for (let k = 0; k < h * .7; k++) b(x - w / 2 + k * .9, y - 4 - k * .16, w, 2, '#2a4a3012');
  // dry stone walls and daisies
  for (const [x, y, w] of [[1094, 432, 180], [1098, 716, 170]]) for (let i = 0; i < w; i += 7) { const h = 9 + hash(i, y) * 3 | 0; b(x + i, y - h, 7, h, OUT); b(x + i, y - h, 6, h - 1, ['#b4aeb4', '#a49ea8', '#c4bec0'][i / 7 % 3 | 0]); b(x + i, y - h, 6, 2, '#dcd8dc'); b(x + i, y - (h >> 1), 6, 1, '#7c7684'); b(x + i, y, 7, 2, '#2a1c4830'); }
  for (let i = 0; i < 170; i++) { const x = 992 + hash(i, 51) * 320 | 0, y = 410 + hash(i, 52) * 340 | 0; if (Math.hypot((x - rx) / 160, (y - ry) / 108) > 1) { b(x, y, 3, 2, i % 3 ? '#ffffff' : '#ffe27a'); b(x + 1, y, 1, 1, '#f2c14a'); } } for (let i = 0; i < 40; i++) { const x = 16 + hash(i, 57) * 236 | 0, y = 672 + hash(i, 58) * 78 | 0; b(x, y, 3, 2, i % 3 ? '#ffffff' : '#ffe27a'); }
  const birds = []; ukSunny = Date.now() / 1000 + 25; place.floor = g.canvas; place.props = [];
  const put = (img, x, y, o) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, fps: 3, x, y, ...o }; place.props.push(p); return p; };
  const panes = (n, W = 62) => Array.from({ length: n }, (_, i) => [3 + i * W, i]);
  // the tall city behind everything, then the rooftops of the streets in between
  for (const [k, x, y] of [['slab', 20, 196], ['curve', 92, 196], ['slant', 268, 194], ['slab', 306, 192], ['egg', 356, 194], ['dome', 420, 196], ['curve', 484, 192], ['slant', 540, 188], ['slab', 578, 192], ['spire', 682, 194]]) { const c = cityArt(k); put(c, x, y, { z: -40, glow: k === 'dome' ? [[24, 40, 36, 9], [8, 66, 70, 26]] : cityGlow(k, c.width, c.height, x) }); }
  for (const [y, k] of [[198, 3], [210, 8], [222, 15]]) { const wide = 740 - (y - 198) * .8 | 0; put(roofRowArt(k, wide), wide / 2, y, { z: -20, glow: Array.from({ length: 40 }, (_, i) => [4 + hash(i, k) * (wide - 12) | 0, 22 + hash(i, k + 1) * 8 | 0, 5, 4]) }); }
  for (const [x, y, k, w] of [[-14, 210, 3, 60], [50, 212, 0, 74], [130, 206, 1, 80], [208, 214, 2, 74], [286, 230, 3, 78], [282, 276, 0, 60], [348, 218, 1, 66], [424, 224, 2, 82], [504, 218, 0, 72], [572, 226, 3, 62], [277, 314, 3, 40], [682, 236, 1, 60], [684, 272, 3, 62], [682, 312, 2, 58]]) put(blockArt(k, w), x, y, { glow: [[10, 49, w - 16, 21]] });
  put(terraceArt(5), 104, 314, { glow: panes(5).flatMap(([x, i]) => [[x + 24, 36, 12, 10], ...[8, 25, 42].filter(w => (i * 3 + w) % 4).map(w => [x + w, 72, 11, 15]), [x + 8, 101, 21, 15]]), halo: panes(5).map(([x]) => [x + 18, 108]) });
  // the palace and its clock tower. At night both are lit from below, like the real ones
  put(palaceArt(1), 459, 316, { glow: [[48, 128, 276, 17], [48, 150, 276, 17], [48, 172, 276, 20], [150, 80, 32, 40], [212, 80, 32, 40], [10, 48, 30, 30], [10, 82, 30, 30], [10, 116, 30, 34]], halo: [[25, 176], [76, 184], [124, 184], [196, 184], [262, 184], [298, 184]] });
  // flags fly on their own, so they can wave. x and y are where each one meets its pole
  const fly = (art, x, y, foot) => put(art, x + art[0].width / 2 - 2, y + art[0].height - 7, { fps: 9, z: foot + .5 - (y + art[0].height - 7) });
  fly(wavingFlag(21, 13, g => unionFlag(g, 0, 0)), 313, 124, 316);
  put(clockTowerArt(), 630, 316, { z: 1, glow: [[20, 74, 36, 36], [14, 52, 48, 14], [15, 180, 46, 34]], halo: [[38, 92], [28, 204], [48, 204]] }); put(towerBridgeArt(WIDER, 1), 830, 330, { z: -2, glow: towerLights(WIDER), halo: towerHalos(WIDER) }); fly(wavingFlag(21, 13, g => unionFlag(g, 0, 0)), 785, 190, 330); fly(wavingFlag(21, 13, georgeFlag), 877, 190, 330); put(bridgeRailArt(298), 830, 380, { z: 2 });
  put(museumArt(), 140, 572, { glow: [...[4, 162].flatMap(x => [110, 142].flatMap(y => [0, 1, 2, 3].map(i => [x + 10 + i * 17, y - 1, 6, 21]))), [110, 126, 24, 46], [98, 91, 47, 15]], halo: [[122, 150], [40, 150], [204, 150]] }); put(flip(dinoArt()), 236, 652, {});
  put(phoneBoxArt(), 588, 442, { glow: [[7, 13, 20, 42]], halo: [[17, 36]] }); put(giftCartArt(), 537, 468, { glow: [[6, 36, 60, 12]], halo: [[36, 44]] }); put(coachStopArt(), 60, 394, { glow: [[2, 22, 60, 13]], halo: [[32, 32]] }); put(teaRoomArt(), 400, 706, { glow: [[13, 83, 28, 21], [70, 83, 28, 21], [51, 82, 10, 14], [9, 63, 94, 10]], halo: [[27, 94], [84, 94]] });
  put([0, 1, 2, 3].map(piccadillyArt), 425, 566, { fps: 6 }); place.eye = put([0, 1, 2, 3, 4, 5, 6, 7].map(eyeArt), 632, 650, { fps: 1.6, glow: [[0, 0, 176, 178], [71, 181, 34, 12]], halo: [[88, 88], [88, 10], [10, 88], [166, 88], [33, 33], [143, 33], [33, 143], [143, 143]] });
  put(castleArt(1), 1190, 238, { glow: [...[52, 74].flatMap(y => [98, 118, 138].map(x => [x, y - 1, 7, 13])), ...[83, 157].flatMap(x => [[x, 40, 3, 8], [x, 64, 3, 8]]), ...[50, 66, 176, 192].map(x => [x, 134, 3, 9]), ...[82, 156].flatMap(x => [[x, 122, 3, 9], [x, 146, 3, 9]]), [20, 134, 3, 9], [220, 134, 3, 9]], halo: [[122, 68], [60, 140], [184, 140], [122, 150]] });
  const red = wavingFlag(20, 11, redFlag); fly(wavingFlag(22, 13, saltire), 1191, 45, 238);
  [[85, 82], [159, 82], [22, 92], [222, 92]].forEach(([x, y], i) => fly([...red.slice(i * 3 % 8), ...red.slice(0, i * 3 % 8)], 1068 + x + 2, 44 + y - 17, 238));
  UK_LAMPS.forEach(([x, y]) => put(lampPostArt(), x, y, { glow: [[9, 6, 9, 12]], halo: [[13, 12]] })); UK_TREES.forEach(([x, y, w, h, k], i) => put(sakura(w, h, i + 5, S, k), x, y, { sway: 1 })); UK_PINES.forEach(([x, y, h], i) => put(pineArt(i, h), x, y, { sway: 1 }));
  // the ring of stones, with a curved line of slabs along the top of the ones that still stand together
  const stand = (x, y, w, h, k, lean) => put(stoneArt(w, h, k, lean), x, y), cap = (x0, y0, h0, x1, y1, h1, k) => { const c = capArt(x1 - x0, (y1 - h1) - (y0 - h0), k), W2 = c.img.width, foot = Math.max(y0, y1) + 1, top = y0 - h0 - 8; put(c.img, x0 - c.ox + W2 / 2, top - c.oy + c.img.height - 2 + 0, { z: foot - (top - c.oy + c.img.height - 2) }); };
  RING_STONES.forEach(([, w, h], i) => { const [x, y] = ringAt(i); stand(x, y, w, h, i * 5 + 3, i % 3 - 1); }); CAPS.forEach(([p, q], i) => { const [x0, y0] = ringAt(p), [x1, y1] = ringAt(q); cap(x0, y0, RING_STONES[p][2], x1, y1, RING_STONES[q][2], 70 + i * 3); });
  INNER.forEach(([x, y, w, h, l], i) => stand(x, y, w, h, i * 7 + 40, l)); cap(1114, 566, 50, 1144, 566, 50, 91); cap(1180, 562, 52, 1210, 562, 52, 97);
  put(boardArt(), 1076, 468, {}); put(postbox(), 246, 396, {}); for (const [x, y] of [[336, 548], [510, 610], [1108, 398], [330, 716]]) put(bench(), x, y, {}); for (const [x, y] of [[478, 484], [494, 492], [330, 500], [486, 640], [540, 700]]) birds.push(put(gull(3), x, y, { roams: 1, hops: 1, hx: x, hy: y, tx: x, ty: y, r: 26, v: 16, rest: hash(x, y) * 3, turn: hash(y, x) * 5, ok: (a, c) => !place.walls[(c >> 1) * place.mw + (a >> 1)] })); [[28, 700, 1], [120, 690, 3], [246, 726, 5], [992, 640, 2], [1210, 744, 4], [996, 560, 6], [300, 404, 2], [500, 744, 3], [300, 744, 1]].forEach(([x, y, k]) => put(bush(['#5fa85a', '#4f9a62', '#74b25a'][k % 3], k, ['#f08aa0', '#ffffff', '#e8a0d0'][k % 3]), x, y, {}));
  // sheep hide with only a bit of wool showing, until you find them
  const sheep = (x, y, kind, way, r, small) => { const set = sheepSet(kind, small); return put(set.idle, x, y, { roams: 1, set, flip: way < 0, hx: x, hy: y, tx: x, ty: y, r, v: 8, rest: hash(x, y) * 6, eat: x & 1, mood: 1 + hash(y, x) * 5, fps: 1.8, ok: (a, c) => !place.walls[(c >> 1) * place.mw + (a >> 1)] && !inRiver(a, c, 30) }); };
  place.sheep = SHEEP.map(([x, y, way], i) => Object.assign(sheep(x, y - 6, i & 1, way, 12), { n: i }));
  place.flock = [[1088, 742, 0, 1], [1014, 604, 1, 1], [1258, 700, 0, -1], [1166, 418, 1, 1]].map(([x, y, kind, way]) => sheep(x, y, kind, way, 30)); place.ewe = place.flock[3]; place.lamb = sheep(1132, 421, 1, 1, 0, 1);
  // things that move: buses and a taxi on the road, swans on the river, and somebody in the lake
  const wheels = (art, way) => [0, 1, 2, 3].map(f => art(way, f));
  place.traffic = [put(wheels(busArt, 1), 380, 350, { roams: 1, way: 1, long: 56, pace: 58, glow: busGlow(1), halo: [[110, 74]] }), put(wheels(busArt, -1), 1030, 371, { roams: 1, way: -1, long: 56, pace: 52, glow: busGlow(-1), halo: [[6, 74]] }), put(wheels(taxiArt, 1), -260, 350, { roams: 1, way: 1, long: 41, pace: 58, glow: [[29, 8, 26, 9], [14, 25, 49, 9], [78, 31, 5, 5]], halo: [[81, 33]] })];
  place.birds = [...birds, ...[[740, 462], [742, 672]].map(([x, y], i) => put([0, 1, 2, 3].map(swanArt), x, y, { roams: 1, z: -200, fps: 2.4, wake: 1, hx: x, hy: y, tx: x, ty: y, r: 56, v: 12, rest: i, flip: i === 1, ok: (a, c) => a > riverMid(c) - riverHalf(c) + 28 && a < riverMid(c) - 30 && c > DECK[1] + 66 }))];
  // the swans keep to the left and leave the middle to the boat. The one further down has a cygnet, who stays close behind her
  place.mother = place.birds[place.birds.length - 1]; place.cygnet = put([0, 1, 2, 3].map(cygnetArt), 780, 676, { roams: 1, z: -200, fps: 3.2, flip: true }); place.nessie = put(monsterArt(0), 1176, 298, { roams: 1, z: -58, up: 0 });   // in front of the castle, behind anybody on the path
  return place;
}
// A little one keeps to its mother's tail, and hurries when she gets ahead
function tagAlong(c, m, gap, low, dt) {
  const dx = m.x + (m.flip ? gap : -gap) - c.x, dy = m.y + low - c.y, far = Math.hypot(dx, dy); c.moving = far > (c.moving ? 1.5 : 7);
  if (c.moving) { const go = Math.min(far, (far > 20 ? 21 : 13) * dt); c.x += dx / far * go; c.y += dy / far * go; if (Math.abs(dx) > 2) c.flip = dx < 0; } else c.flip = m.flip;
}
// A speedboat from above: white deck, navy sides, a windscreen, two seats and an engine at the back. way -1 heads away from you, 1 comes towards you. k is its size.
const boats = {};
function speedboatArt(way, k = 1) {
  return boats[[way, k]] ||= (() => {
    const W = 40, L = 80, g = sheet(Math.ceil(W * k) + 2, Math.ceil((L + 8) * k) + 2), r = v => Math.round(v * k) + 1, put = (x, y, w, h, c) => box(g, r(x), r(y), Math.max(1, r(x + w) - r(x)), Math.max(1, r(y + h) - r(y)), c);
    const b = (x, y, w, h, c) => put(20 + x, way < 0 ? y : L - y - h, w, h, c), half = y => y < 34 ? 15.5 * (y / 34) ** .56 : 15.5 - Math.max(0, y - 52) * .09, N = '#23407c', top = way < 0;
    // the engine, then the hull a little lower than the deck, so its sides show
    b(-5, 68, 10, 10, '#3a3e50'); b(-5, top ? 68 : 75, 10, 3, '#d8433f'); b(-4, top ? 72 : 71, 8, 1, '#6a7088'); b(-2, 77, 4, 3, '#24263a');
    for (const [low, c] of [[7, dk(N, .3)], [5, N], [3, '#d8433f'], [2, '#eef4fa']]) for (let y = 1; y < 68; y++) { const h = half(y); put(20 - h, (way < 0 ? y : L - y - 1) + low, h * 2, 1, c); }
    for (let y = 0; y < 68; y++) { const h = half(y); b(-h, y, h * 2, 1, '#ffffff'); b(-h, y, 2, 1, '#eef6fc'); b(h - 3, y, 3, 1, '#c4d4e6'); if (h > 7) { b(-h + 3, y, 1, 1, '#d8b070'); b(h - 4, y, 1, 1, '#b88c50'); } }
    // the front deck, with a hatch and a line down the middle
    b(0, 5, 1, 20, '#c4d4e6'); b(-4, 14, 8, 7, '#a8bcd4'); b(-3, 15, 6, 5, '#3a5a8c'); b(-3, top ? 15 : 19, 3, 1, '#8fb8dc');
    // the cockpit: a wooden floor inside a dark rim, seats, a wheel and somebody at it
    b(-11, 34, 22, 29, '#8c9cb4'); b(-10, 35, 20, 27, '#b07c4c'); for (let y = 38; y < 62; y += 4) b(-10, y, 20, 1, '#8c5c38'); b(-10, top ? 35 : 60, 20, 2, '#6a4430');
    for (const x of [-8, 2]) { b(x, 44, 7, 7, '#d8433f'); b(x, top ? 49 : 44, 7, 2, '#a02c34'); b(x + 1, top ? 44 : 49, 5, 1, '#f08a7a'); } b(-9, 55, 18, 6, '#f4f0e8'); b(-9, top ? 59 : 55, 18, 2, '#c8c4cc'); b(-1, 55, 1, 6, '#c8c4cc'); b(3, 38, 5, 2, '#33283f');
    b(2, 42, 8, 6, '#2f7a8a'); b(3, 39, 6, 7, '#4a3040'); b(3, top ? 41 : 39, 6, top ? 4 : 5, top ? '#4a3040' : '#e8b48c'); if (!top) { b(4, 40, 1, 2, OUT); b(7, 40, 1, 2, OUT); b(3, 44, 6, 2, '#4a3040'); } else b(4, 40, 2, 2, '#6a4a58');
    // the windscreen wraps round the front of it
    for (let x = -13; x < 13; x++) { const y = 26 + (x * x) / 26; b(x, y, 1, 7, x < -7 || x > 6 ? '#2a4a7c' : '#35609c'); b(x, y, 1, 1, '#e8f4fc'); if ((x + 20) % 9 < 2) b(x, y + 1, 1, 5, '#8fc0e4'); }
    return finish(g, .02, .08);
  })();
}
// Which part of the river the boat keeps to, and how big it looks from here
const boatSize = y => y < 330 ? .4 + .6 * Math.max(0, y - 176) / 154 : 1;
const boatLane = (y, way) => { const t = Math.max(0, Math.min(1, (y - 350) / 110)), wide = way < 0 ? 34 + 36 * t : 4 + 22 * t; return riverMid(y) + wide * riverHalf(Math.max(176, y)) / 145; };
const ukBoat = { y: 640, way: -1, x: 0, wait: 0, trail: [], left: 0 };
function driveBoat(dt) {
  const B = ukBoat; for (const p of B.trail) p.age += dt; B.trail = B.trail.filter(p => p.age < 3);
  if (B.wait > 0) { if ((B.wait -= dt) <= 0) { B.way *= -1; B.trail = []; } return; }
  const k = boatSize(B.y); B.y += B.way * 66 * k * dt; B.x = boatLane(B.y, B.way);
  if ((B.left -= dt) < 0) { B.left = .07; B.trail.push({ x: B.x, y: B.y - B.way * 30 * k, k, age: 0, n: B.count = (B.count || 0) + 1 }); }
  if (B.y < 150 || B.y > UH + 70) B.wait = 5 + Math.random() * 7;
}
// The boat is drawn with the water, under the land, so it really goes under both bridges
function drawBoat(g, cx, cy, t, hours) {
  const B = ukBoat, k = Math.round(boatSize(B.y) * 14) / 14, bob = t ? Math.round(Math.sin(t * 5) * .8) : 0, im = speedboatArt(B.way, k), x = Math.round((B.x || boatLane(B.y, B.way)) - im.width / 2) - cx, y = Math.round(B.y - im.height / 2) + bob - cy;
  // the wake: two lines that open out and fade, and white water churning between them
  for (const p of B.trail) { const a = 1 - p.age / 3, wide = (9 + p.age * 20) * p.k, X = p.x - cx, Y = p.y - cy; g.globalAlpha = a * .9; for (const s of [-1, 1]) { box(g, Math.round(X + s * wide) - 1, Math.round(Y), Math.max(1, Math.round((1 + a * 3) * p.k)), Math.max(1, Math.round(5 * p.k)), '#f2fcfe'); if (p.n % 4) box(g, Math.round(X + s * wide * .74), Math.round(Y + 1), Math.max(1, Math.round((1 + a * 2) * p.k)), Math.max(1, Math.round(4 * p.k)), '#a8d8e8'); }
    if (p.age < 2) for (let i = 0; i < 6; i++) { const h = hash(p.n, i); if (h > p.age * .5) box(g, Math.round(X + (hash(p.n, i + 9) - .5) * (14 + p.age * 10) * p.k), Math.round(Y + (h - .5) * 6), Math.max(1, Math.round((2 + h * 4) * p.k)), Math.max(1, Math.round((1 + h * 2) * p.k)), i % 3 ? '#ffffff' : '#8fd4e0'); } }
  g.globalAlpha = .28; oval(g, x + (im.width >> 1) + Math.round(5 * k), y + (im.height >> 1) + Math.round(8 * k), Math.round(17 * k), Math.round(36 * k), '#16335a');
  // spray thrown up on both sides of the bow
  if (t && !B.wait) { g.globalAlpha = .9; for (let i = 0; i < 12; i++) { const f = (t * 2.2 + i / 12) % 1, s = i & 1 ? 1 : -1, X = B.x + s * (6 + f * 17) * k - cx, Y = B.y + B.way * (28 - f * 30) * k - cy; box(g, Math.round(X), Math.round(Y), Math.max(1, Math.round((3 - f * 2) * k)), Math.max(1, Math.round(2 * k)), f < .6 ? '#ffffff' : '#c4e8f2'); } }
  for (const [hour, a] of hours) { g.globalAlpha = a; g.drawImage(hour === 'day' ? im : hourPic({}, im, hour), x, y); } g.globalAlpha = 1;
}
// Every frame while you are there. people is everybody a bus should stop for.
const nessies = [];
function ukMove(place, dt, t, people, calm2) {
  const n = place.nessie; n.up = Math.max(0, Math.min(1, n.up + (place.rise > t ? dt : -dt) * (calm2 ? 99 : 1.5))); const k = Math.round(n.up * 12), f = calm2 ? 0 : Math.floor(t * 5) % 6; n.img = nessies[k * 6 + f] ||= monsterArt(k / 12, f);
  if (calm2) return;
  for (const p of place.birds) { const was = p.moving; amble(p, dt); if (p.hops && !p.moving && (was || (p.turn -= dt) < 0)) { if (!was) p.flip = !p.flip; p.turn = 3 + Math.random() * 4; } }
  driveBoat(dt); tagAlong(place.cygnet, place.mother, 27, 3, dt); tagAlong(place.lamb, place.ewe, 34, 3, dt);
  // sheep wander a few steps, then stand about or put their heads down to eat
  for (const p of [...place.flock, ...place.sheep.filter(p => p.out), place.lamb]) {
    const was = p.moving; if (p !== place.lamb) { amble(p, dt); if (was && !p.moving) p.rest = 4 + Math.random() * 7; } if ((p.mood -= dt) < 0) { p.eat = !p.eat; p.mood = 3 + Math.random() * 5; }
    const pose = p.moving ? 'walk' : p.eat ? 'graze' : 'idle'; p.frames = p.set[pose]; p.fps = pose === 'walk' ? 6 : 1.8;
  }
  for (const b of ukFlock) { b.x += b.v * dt; if (b.x > UW + 60) { b.x = -60; b.y = 260 + Math.random() * 480; } }
  for (const s of ukFish) { s.x += s.v * dt; const off = s.x - riverMid(s.y); if (Math.abs(off) > riverHalf(s.y) - 48) s.v = -Math.sign(off) * Math.abs(s.v); }
  for (const c of place.traffic) {
    const nose = c.x + c.way * c.long, stop = people.some(p => Math.abs(p.y - c.y + 2) < 13 && (p.x - nose) * c.way > -c.long * 2 && (p.x - nose) * c.way < 34) || place.traffic.some(o => o !== c && o.way === c.way && (o.x - c.x) * c.way > 0 && (o.x - c.x) * c.way < o.long + c.long + 16);
    c.now = Math.max(0, Math.min(c.pace, (c.now ?? c.pace) + (stop ? -190 : 60) * dt)); c.run = (c.run || 0) + c.now * dt; c.fps = c.now > 2 ? 9 : 0; c.x += c.way * c.now * dt; if (c.way > 0 ? c.x > UW + 90 : c.x < -90) { const last = place.traffic.filter(o => o !== c && o.way === c.way).map(o => (o.x * c.way) - o.long - c.long - 24); c.x = c.way * Math.min(c.way > 0 ? -90 - hash(t | 0, 3) * 160 : -UW - 90 - hash(t | 0, 4) * 160, ...last); }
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
  g.save(); g.beginPath(); g.rect(-cx, 0, UW, vh); g.clip(); ukGulls(g, cx, cy, t); g.restore();
  if (!raining) return; const [kind, k] = ukNow(); if (kind === 'sun') return; g.save(); g.beginPath(); g.rect(-cx, 0, UW, vh); g.clip();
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
  for (let y = 122; y < 150; y++) for (let x = 0; x < 240; x += 2) ukWater(g, x, y, S.water, y + 200);
  const pic = (img, x, foot, glow = []) => { g.drawImage(img, x, foot - img.height + 2); if (hour) lamps.push(...glow.map(([a, c, w, h]) => [x + a, foot - img.height + 2 + c, w, h])); }, lamps = [];
  pic(cityArt('dome'), 92, 128); pic(cityArt('egg'), 184, 126); pic(cityArt('slab'), 214, 126);
  // both stand across the water, so the wall in front hides their feet
  pic(towerBridgeArt(), 62, 180, towerLights(0)); for (let y = 138; y < 150; y++) for (let x = 0; x < 240; x += 2) ukWater(g, x, y, S.water, y + 200); pic(clockTowerArt(), -2, 234, [[20, 74, 36, 36]]);
  b(0, 148, 240, 42, '#cfc8cc'); b(0, 145, 240, 4, '#ece8ee'); b(0, 149, 240, 2, '#a49ca8'); for (let y = 152; y < 190; y += 12) { b(0, y, 240, 1, '#b0a8b4'); for (let x = (y / 12 & 1) * 10; x < 240; x += 20) b(x, y, 1, 12, '#b0a8b4'); }
  pic(busArt(-1, 0), 144, 166, busGlow(-1)); pic(phoneBoxArt(), 4, 180, [[7, 13, 20, 42]]);
  const lit = hour && shade(g.canvas, hour, null, lamps); back.drawImage(lit || g.canvas, 0, 0); return back.canvas;
}
// What you see from the London Eye: a tall picture that slides past the glass on the way up and down again
const EYE_H = 420, eyeViews = {};
const eyeView = hour => eyeViews[hour] ||= (() => {
  const S = UK, back = sheet(240, EYE_H), g = sheet(240, EYE_H), b = (...a) => box(g, ...a), C = (HOURS[hour] || S).cloud; back.drawImage(skyPic(S, hour || 'day', 240, 186, hour === 'dusk' ? [190, 118] : [196, 40]), 0, 0); for (const [x, y, w, k] of [[46, 60, 90, 1], [170, 92, 80, 2], [110, 128, 60, 3], [226, 36, 60, 4], [8, 122, 50, 5]]) cloud(back, x, y, w, k, C);
  hills(g, 240, 184, [[200, 40, 70], [240, 52, 60]], '#a49cc4', 5); hills(g, 240, 186, [[20, 16, 70], [110, 12, 80], [180, 20, 60]], S.hills[0], 3); b(0, 184, 240, EYE_H, S.grass);
  // the river winds from the hills to right below you
  const mid = y => 150 + Math.sin((y - 184) / 38) * (10 + (y - 184) * .16), half = y => 4 + (y - 184) * .23, lamps = [];
  for (let y = 186; y < EYE_H; y++) for (let x = 0; x < 240; x += 2) { const d = Math.abs(x - mid(y)) - half(y); if (d < 0) ukWater(g, x, y, S.water, y * 2); else if (d < 2) b(x, y, 2, 1, '#ece4dc'); else if (x < mid(y)) b(x, y, 2, 1, hash(x >> 2, y >> 1) > .5 ? '#c4bcc0' : '#b8b0b6'); else if (hash(x >> 1, y) > .8) b(x, y, 2, 1, S.blade); }
  for (let x = 0; x < 140;) { const n = hash(x, 77), w = 9 + n * 12 | 0, h = 8 + hash(x, 78) * 20 | 0; b(x, 190 - h, w, h, n > .5 ? '#a4b4c8' : '#94a6be'); x += w + 1; }
  const pic = (im, x, foot, k = 1, glow = []) => { g.imageSmoothingEnabled = k < 1; g.drawImage(im, 0, 0, im.width, im.height, x, Math.round(foot - im.height * k), Math.round(im.width * k), Math.round(im.height * k)); g.imageSmoothingEnabled = false; for (const [p, q, w, h] of glow) lamps.push([x + p * k | 0, foot - im.height * k + q * k | 0, Math.ceil(w * k), Math.ceil(h * k)]); };
  for (const [k, x, y, z] of [['slab', 6, 214, .7], ['egg', 36, 212, .7], ['curve', 62, 216, .7], ['spire', 104, 214, .75], ['slant', 88, 216, .6], ['dome', 14, 238, .6]]) pic(cityArt(k), x, y, z, k === 'dome' ? [] : cityGlow(k, cityArt(k).width, cityArt(k).height, x)); pic(castleArt(), 188, 226, .24); pic(pineArt(1, 60), 176, 232, .4); pic(pineArt(2, 60), 184, 236, .4);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const y = 250 + r * 14, x = -20 + i * 32 + (r & 1) * 14; if (x + 34 < mid(y) - half(y)) pic(blockArt(r * 3 + i, 60), x, y, .5, [[10, 49, 44, 21]]); }
  pic(towerBridgeArt(), mid(262) - 71 | 0, 268, .5, [[81, 77, 18, 69], [185, 77, 18, 69]]); for (let y = 266; y < 274; y++) b(mid(262) - 70 | 0, y, 140, 1, y < 268 ? '#5f5c72' : '#4f88b4'); pic(busArt(1, 0), 118, 269, .2); pic(busArt(-1, 0), 156, 270, .2);
  pic(palaceArt(), -62, 350, .5, [[48, 128, 266, 60], [10, 48, 30, 102], [150, 80, 94, 40]]); pic(clockTowerArt(), 94, 352, .5, [[20, 74, 36, 36], [14, 52, 48, 14]]);
  for (const [x, y, k] of [[214, 300, 0], [232, 330, 1], [206, 352, 0], [226, 386, 1], [2, 384, 0], [44, 396, 1], [84, 390, 0], [16, 414, 1]]) if (Math.abs(x - mid(y)) > half(y) + 6) pic(sakura(92, 84, k + 5, S, k), x - 18, y, .5); g.drawImage(speedboatArt(-1, .5), mid(330) - 10 | 0, 316); g.drawImage(speedboatArt(1, .6), mid(384) + 8 | 0, 362);
  back.drawImage(hour ? shade(g.canvas, hour, null, lamps, 200) : g.canvas, 0, 0); return back.canvas;
})();
// The view through the glass. high runs from 0 on the ground to 1 at the top. rider is the back of you, and pet your cat
// The inside of a pod: white ribs that meet in a point overhead, two steel rails, a wooden floor and a long slatted bench. u is how far to the side you look, from -1 to 1.
const podFrames = {};
const podFrame = hour => podFrames[hour] ||= (() => {
  const g = sheet(240, 190), b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), w, h, c), W = '#f4f5f8', S = '#c4cad6', D = '#7c869a', U = x => (x - 120) / 120;
  const ring = x => 58 - 11 * U(x) ** 2, railA = x => 108 + 7 * U(x) ** 2, railB = x => 128 + 11 * U(x) ** 2, edge = x => 147 + 17 * U(x) ** 2;
  // a little blue in the curved glass of the roof
  g.globalAlpha = .14; for (let x = 0; x < 240; x++) b(x, 0, 1, Math.round(ring(x)), '#3f78c8'); g.globalAlpha = .2; for (const [x0, n] of [[34, 9], [48, 3], [176, 12], [196, 4]]) for (let y = 66; y < 140; y++) b(x0 - (y - 66) * .28, y, n, 1, '#ffffff'); for (let k = 0; k < 40; k++) { b(74 + k, 40 - Math.sin(k / 40 * 3) * 9, 1, 2, '#ffffff'); b(136 + k, 34 - Math.sin(k / 40 * 3) * 7, 1, 1, '#ffffff'); } g.globalAlpha = 1;
  // the floor: planks that run towards the window, with a thin white line let into them
  for (let y = 145; y < 190; y++) for (let x = 0; x < 240; x++) { if (y < edge(x)) continue; const p = (x - 120) / (y - 96) * 5.2 + 60, n = p | 0, w = hash(n, 5), c = mix('#8a5f4a', w > .5 ? '#a87a5c' : '#6c4640', Math.abs(w - .5)); b(x, y, 1, 1, p - n < .09 ? '#4a3038' : hash(n, (y + n * 7) / 15 | 0) > .86 ? dk(c, .1) : c); }
  for (let y = 158; y < 190; y++) for (const s of [-1, 1]) b(120 + s * (y - 96) * .86, y, 1, 1, '#e4dcd4'); for (let x = 68; x < 172; x++) b(x, 158, 1, 1, '#e4dcd4');
  // the sill, with a bright panel under the glass on both sides
  for (let x = 0; x < 240; x++) { const y = Math.round(edge(x)), side = Math.abs(U(x)); if (side > .56) { b(x, y - 13, 1, 9, '#c02c68'); b(x, y - 13, 1, 2, '#e0588c'); } b(x, y - 5, 1, 1, D); b(x, y - 4, 1, 5, W); b(x, y, 1, 1, S); b(x, y + 1, 1, 1, '#4a3a44'); }
  for (const x of [25, 214]) { const y = Math.round(edge(x)) - 9; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; b(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 1, 1, '#ffd8e6'); } b(x, y - 2, 1, 5, '#ffd8e6'); b(x - 2, y, 5, 1, '#ffd8e6'); }
  // ribs. Each point gets a dark edge, a white body and a shaded right side
  const rib = (pts, w) => { for (const pass of [0, 1, 2]) for (const [x, y] of pts) if (!pass) b(x - w / 2 - 1, y - w / 2 - 1, w + 2, w + 2, D); else if (pass === 1) b(x - w / 2, y - w / 2, w, w, S); else b(x - w / 2, y - w / 2, w - 2, w - 2, W); }, curve = (P, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [0, 1].map(k => (1 - t) ** 2 * P[0][k] + 2 * (1 - t) * t * P[1][k] + t * t * P[2][k]); });
  for (const s of [-1, 1]) { const X = v => 120 + s * v; rib(curve([[X(0), -8], [X(82), -4], [X(126), 40]]), 6); rib(curve([[X(0), 7], [X(40), 22], [X(56), ring(X(56))]]), 6); rib(curve([[X(56), ring(X(56))], [X(78), 104], [X(60), edge(X(60))]]), 7); }
  rib([[120, -2], [120, 2], [120, 6], [120, 9]], 6); b(118, 7, 4, 4, '#8c96a8'); b(119, 8, 1, 1, '#ffffff');
  for (const [q, h] of [[ring, 7]]) for (let x = 0; x < 240; x++) { const y = Math.round(q(x)) - 3; b(x, y - 1, 1, h + 2, D); b(x, y, 1, h, S); b(x, y, 1, h - 2, W); b(x, y, 1, 1, '#ffffff'); } for (const x of [62, 178]) { b(x - 1, ring(x) - 1, 3, 3, '#8c96a8'); b(x - 1, ring(x) - 1, 1, 1, '#ffffff'); }
  // round steel rails, held by brackets on the ribs
  for (const r of [railA, railB]) { for (let x = 0; x < 240; x++) { const y = Math.round(r(x)); b(x, y - 1, 1, 5, '#5a6478'); b(x, y, 1, 3, '#b8c2d0'); b(x, y, 1, 1, '#ffffff'); b(x, y + 2, 1, 1, '#8490a4'); } for (const x of [52, 188]) { b(x - 2, r(x) + 3, 5, 5, '#5a6478'); b(x - 1, r(x) + 3, 3, 4, '#a8b2c2'); } }
  // the big white frame you stand in, with its air vents
  for (const s of [-1, 1]) for (let y = 0; y < 190; y++) { const w = Math.round(5 + Math.min(1, ((y - 118) / 72) ** 2) * 11); for (let k = 0; k <= w; k++) b(s < 0 ? k : 239 - k, y, 1, 1, k === w ? D : k > w - 3 ? S : W); } for (const s of [0, 1]) { b(s ? 230 : 2, 172, 8, 13, D); for (let y = 173; y < 184; y += 2) b(s ? 231 : 3, y, 6, 1, '#2f3648'); }
  // the bench, wide end towards you
  for (let y = 161; y < 190; y++) { const t = (y - 161) / 29, w = Math.round(13 + Math.sin(Math.min(1, t * 1.3) * 1.57) * 19), x = 120 - w; b(x - 1, y, w * 2 + 2, 1, '#4a3038'); b(x, y, w * 2, 1, '#dcc09a'); b(x, y, 2, 1, '#f4e0c0'); b(x + w * 2 - 3, y, 3, 1, '#b08c68'); if (y > 164) { b(x + 7, y, w * 2 - 14, 1, y % 4 < 2 ? '#c8945c' : y % 4 === 2 ? '#8a5838' : '#4a2c28'); } } b(108, 160, 24, 1, '#4a3038'); b(108, 161, 24, 2, '#f4e0c0');
  if (!hour) return g.canvas; const c = sheet(240, 190); c.drawImage(g.canvas, 0, 0); c.globalAlpha = hour === 'night' ? .62 : .7; c.drawImage(shade(g.canvas, hour), 0, 0); return c.canvas;
})();
const nextPods = {}, nextPod = hour => nextPods[hour] ||= (() => {
  const g = sheet(35, 36), b = (...a) => box(g, ...a); b(14, 0, 6, 12, '#a4b4c8'); oval(g, 17, 21, 17, 12, '#3a4a68'); oval(g, 17, 21, 16, 11, '#a8d4e8'); b(7, 13, 16, 3, '#f4fcff'); for (const x of [11, 21]) b(x, 11, 2, 20, '#eef2f8'); b(2, 20, 30, 2, '#eef2f8'); b(6, 27, 22, 2, '#6a7c98'); return hour ? shade(g.canvas, hour) : g.canvas;
})();
function drawPod(g, high, rider, pet, t) {
  g.drawImage(eyeView(skyHour), 0, -Math.round(76 + (1 - high) * (EYE_H - 266)));
  // the next pod along, going past outside
  g.drawImage(nextPod(skyHour), 189, Math.round(52 + (1 - high) * 22 + Math.sin(t)));
  g.drawImage(podFrame(skyHour), 0, 0);
  // you sit on the end of the bench with your back to us
  if (rider) { const cut = Math.round(rider.height * .76); g.fillStyle = '#2a1c4844'; g.fillRect(104, 171, 34, 3); g.drawImage(rider, 0, 0, rider.width, cut, 120 - rider.width, 173 - cut * 2, rider.width * 2, cut * 2); if (pet) g.drawImage(pet, 147, 183 - pet.height * 1.5 | 0, pet.width * 1.5 | 0, pet.height * 1.5 | 0); }
}
ZOOMS.eye = { items: [], back() {} };
// The museum hall. Tap each of the three things in it.
const EXHIBITS = [
  { name: 'Long-necked dinosaur', x: 22, y: 56, w: 154, h: 98, text: 'It ate leaves all day, never stopped, and still weighed less than two buses. The sign says please do not feed it.' },
  { name: 'Blue whale', x: 40, y: 12, w: 160, h: 36, text: 'The biggest animal there has ever been. Its heart is about the size of a small car. It hangs from the ceiling so nobody trips on it.' },
  { name: 'Rock from space', x: 186, y: 100, w: 42, h: 58, text: 'It fell out of the sky, landed in a field and gave one sheep a terrible fright. You are allowed to touch it, so of course you do.' },
];
ZOOMS.museum = { items: [], back(g) {
  const b = (...a) => box(g, ...a), C = '#dcb48c'; b(0, 0, 240, 190, dk(C, .12)); for (let y = 6; y < 130; y += 12) b(0, y, 240, 3, '#a4a0ac'); for (let x = 0; x < 5; x++) { const X = x * 52 - 10; for (let j = -20; j < 86; j++) { const w = j < 0 ? Math.round(Math.sqrt(400 - j * j)) : 20; b(X + 22 - w - 3, 44 + j, w * 2 + 6, 1, lt(C, .35)); } for (let j = -18; j < 86; j++) { const w = j < 0 ? Math.round(Math.sqrt(324 - j * j)) : 18; b(X + 22 - w, 44 + j, w * 2, 1, j < 20 ? '#5f7ca0' : '#6f8cae'); } b(X + 21, 26, 2, 104, lt(C, .3)); b(X + 4, 66, 36, 2, lt(C, .3)); b(X + 4, 98, 36, 2, lt(C, .3)); }
  b(0, 130, 240, 60, '#d8ccc0'); for (let y = 130, r = 0; y < 190; y += 10 + r * 2, r++) for (let i = 0; i < 13; i++) if (i + r & 1) b(i * 20 - r * 4, y, 20 + r, 10 + r * 2, '#b8aca8'); b(0, 129, 240, 2, dk(C, .4));
  // the whale on its wires
  for (const x of [74, 120, 164]) b(x, 0, 1, 22, '#4a4458'); const B = '#5a84b4'; for (let i = 0; i < 150; i++) { const t = i / 150, h = Math.round(15 * Math.sin(Math.min(1, t * 1.25 + .16) * Math.PI) ** .8 * (1 - t * .55)) + 2; b(44 + i, 32 - h, 1, h * 2, B); b(44 + i, 32 - h, 1, 3, lt(B, .3)); if (t < .6) { b(44 + i, 34, 1, h - 2, i % 5 === 4 ? '#8fb0cc' : '#cfe0ec'); } } b(60, 32, 3, 2, OUT); b(46, 35, 30, 1, dk(B, .4)); for (let i = 0; i < 16; i++) { b(88 + i, 42 + (i >> 1), 3, 4, dk(B, .1)); } for (let i = 0; i < 12; i++) { b(190 + i, 30 - i, 4, 4, B); b(190 + i, 32 + (i >> 1), 4, 3, dk(B, .16)); }
  g.drawImage(dinoArt(), 18, 50); b(186, 134, 42, 24, '#6a4a44'); b(186, 134, 42, 3, '#9a7468'); b(192, 142, 30, 8, '#f2dca0'); for (let i = 0; i < 4; i++) b(195, 144 + i * 2 - (i > 2 ? 9 : 0), 22 - i * 4, 1, '#8a6a4c'); b(188, 100, 38, 34, '#cfeaf455'); oval(g, 207, 121, 14, 11, '#5a5264'); oval(g, 204, 118, 9, 6, '#7c7288'); for (const [x, y] of [[199, 122], [208, 116], [213, 124], [204, 127]]) oval(g, x, y, 2, 2, '#3f384a'); b(188, 100, 38, 1, '#ffffff'); b(188, 100, 1, 34, '#ffffffaa'); b(225, 100, 1, 34, '#ffffffaa'); b(192, 104, 2, 16, '#ffffff88');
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
  name: 'United Kingdom', the: 'the UK', marks: UK_MARKS, inks: UK_INK, art: ukStamp, keepsakes: UK_GIFTS, hint: 'Look for the gift cart by the river.', home: 'coach', gaze: 560, k: .47,
  signs: [['CLOCK', 630, 196, 'clock', 'the clock tower'], ['MUSEUM', 140, 486, 'museum', 'the museum'], ['EYE', 632, 560, 'eye', 'the London Eye'], ['STONES', 1160, 560, 'stones', 'the stone circle'], ['CASTLE', 1196, 150, 'loch', 'the lake below the castle'], ['TEA', 400, 660, 'tea', 'the tea room'], ['PHONE', 560, 426, 'phone', 'the phone box'], ['AIRPORT', 104, 350, 'coach', 'the coach stop, to fly home']],
  labels: [['BRIDGE', 830, 292], ['RIVER', 830, 560], ['LAKE', 1090, 270]], stops: { clock: 'clock', museum: 'museum', stones: 'stones', castle: 'loch' }, chats: UK_CHATS,
  look: () => '', wet: ukWet, rainy: () => ukNow()[0] === 'rain', falls: () => 'Weather', air: ukAir, move: ukMove,
};

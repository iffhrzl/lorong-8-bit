// The photo booths upstairs in Arked Lorong 8. Step behind a curtain, stand on a spot, strike a pose, and anyone inside can press Snap.
// Friends in your lorong see who is behind which curtain. Each screen draws the same photo, and each person saves their own.

const POSES = [['stand', 'Stand'], ['peace', 'Peace'], ['wave', 'Wave'], ['heart', 'Heart'], ['jump', 'Jump'], ['sit', 'Sit']];
const MUGS = [['', 'Smile'], ['wink', 'Wink'], ['laugh', 'Laugh'], ['wow', 'Wow'], ['tongue', 'Cheeky']];
// eight places to stand: a front row (0 to 3) and a back row (4 to 7). The middle of the front fills first.
const PLACES8 = Array.from({ length: 8 }, (_, i) => [39 + (i % 4) * 54, i < 4 ? 180 : 130]), FILL = [1, 2, 0, 3, 5, 6, 4, 7];

const BACKDROPS = [
  { name: 'Kopitiam', paint(g, small) {
    box(g, 0, 0, 240, 190, '#f6dc9c'); for (let x = 0; x < 240; x += 14) for (let y = 92; y < 134; y += 14) box(g, x, y, 13, 13, (x + y) % 28 ? '#6fb098' : '#84c2aa'); floorTiles(g, 0, 134, 240, 56, 'mosaic');
    box(g, 62, 42, 116, 34, '#6b4028'); box(g, 65, 45, 110, 28, '#2f4a45'); if (!small) sign(g, 'KEDAI KOPI', 120, 55, '#f7e2b0');
    for (const x of [18, 200]) { box(g, x, 48, 22, 34, '#6b4028'); box(g, x + 2, 50, 18, 30, '#a9d8e8'); box(g, x + 10, 50, 2, 30, '#6b4028'); }
  } },
  { name: 'Pantai', paint(g) {
    for (let y = 0; y < 96; y++) box(g, 0, y, 240, 1, mix('#5fc0e8', '#d8f4ff', y / 96)); oval(g, 190, 56, 13, 13, '#fff2a8'); box(g, 0, 96, 240, 42, '#3fa8c4'); for (let i = 0; i < 40; i++) box(g, hash(i, 3) * 230 | 0, 100 + hash(i, 4) * 32 | 0, 10, 1, '#a9e4ee'); box(g, 0, 138, 240, 52, '#f2dca0'); for (let i = 0; i < 90; i++) box(g, hash(i, 7) * 238 | 0, 140 + hash(i, 8) * 48 | 0, 2, 1, '#d8bc78');
    for (const [x, s] of [[16, 1], [226, -1]]) { for (let y = 40; y < 144; y++) box(g, x + Math.round(s * (144 - y) * .08), y, 7, 1, y % 7 < 2 ? '#8a5a34' : '#a87444'); for (const [a, b] of [[-26, 16], [-20, -4], [4, -14], [26, -2], [28, 16]]) for (let q = 0; q < 14; q++) oval(g, x + 9 * (s > 0 ? 1 : 1) + Math.round(a * q / 14), 40 + Math.round(b * q / 14 * (q / 9)), 4, 2, q % 3 ? '#3f9a5a' : '#5fb86a'); }
  } },
  { name: 'Hari Raya', paint(g, small) {
    box(g, 0, 0, 240, 190, '#1f5a4a'); for (let y = 10; y < 134; y += 22) for (let x = (y / 22 & 1) * 11; x < 244; x += 22) for (let i = 0; i < 4; i++) { box(g, x - i, y + i, i * 2 + 1, 1, '#2c6e5a'); box(g, x - i, y + 8 - i, i * 2 + 1, 1, '#2c6e5a'); }
    for (const x of [30, 75, 165, 210]) { box(g, x, 0, 1, 46, '#f6c94e'); for (let i = 0; i < 9; i++) { const w = 9 - Math.abs(4 - i) * 2 + 4; box(g, x - (w >> 1), 46 + i * 2, w, 2, i % 2 ? '#f6c94e' : '#8fd05a'); } }
    oval(g, 120, 56, 15, 15, '#f6c94e'); oval(g, 126, 53, 13, 13, '#1f5a4a'); if (!small) sign(g, 'SELAMAT HARI RAYA', 120, 78, '#ffe9a0'); box(g, 0, 134, 240, 56, '#a5433e'); for (let x = 0; x < 240; x += 12) { box(g, x, 138, 6, 2, '#f6c94e'); box(g, x, 186, 6, 2, '#f6c94e'); }
  } },
  { name: 'Pasar Malam', paint(g) {
    for (let y = 0; y < 134; y++) box(g, 0, y, 240, 1, mix('#160f38', '#5a3a80', y / 134)); for (let i = 0; i < 60; i++) box(g, hash(i, 11) * 240 | 0, 36 + hash(i, 12) * 26 | 0, 1, 1, '#ffffff');
    for (let k = 0; k < 4; k++) { const x = k * 62 - 2; box(g, x + 4, 70, 3, 64, '#3a2a4a'); box(g, x + 52, 70, 3, 64, '#3a2a4a'); for (let i = 0; i < 58; i += 8) box(g, x + i, 62, 8, 12, (i / 8 + k) % 2 ? '#fff4dc' : ['#d8434a', '#3f8fd8', '#4a9a5c', '#e0893a'][k]); box(g, x + 4, 108, 51, 26, '#8a5a34'); for (let i = 0; i < 5; i++) oval(g, x + 12 + i * 9, 106, 4, 3, ['#f2bd3e', '#e0583e', '#8ac04a'][(i + k) % 3]); }
    for (let i = 0; i <= 24; i++) { const x = i * 10, y = 48 + Math.round(Math.sin(i / 24 * Math.PI * 3) * 8); box(g, x, y - 3, 10, 1, '#3a2a4a'); oval(g, x, y, 3, 3, ['#ffe45a', '#ff8ac0', '#6fe0f0'][i % 3]); }
    box(g, 0, 134, 240, 56, '#4a4460'); for (let i = 0; i < 60; i++) box(g, hash(i, 13) * 236 | 0, 136 + hash(i, 14) * 52 | 0, 3, 1, '#5e5878');
  } },
  { name: 'Japan', paint(g) { fujiBackdrop(g); } },
];
const FRAMES = [
  { name: 'Polaroid', bg: '#fffdf6', ink: '#4a3a5a', deco() {} },
  { name: 'Film', bg: '#201a28', ink: '#ffe45a', deco(g, w, h) { for (let x = 6; x < w - 6; x += 14) { box(g, x, 3, 7, 5, '#fffdf6'); box(g, x, h - 8, 7, 5, '#fffdf6'); } } },
  { name: 'Hearts', bg: '#f8a8c4', ink: '#8a2a5a', deco(g, w, h) { const heart = (x, y) => { box(g, x, y, 3, 2, '#e0407a'); box(g, x + 4, y, 3, 2, '#e0407a'); box(g, x, y + 2, 7, 2, '#e0407a'); box(g, x + 1, y + 4, 5, 1, '#e0407a'); box(g, x + 3, y + 5, 1, 2, '#e0407a'); }; for (let x = 8; x < w - 8; x += 22) heart(x, 3); for (let y = 20; y < h - 30; y += 24) { heart(2, y); heart(w - 9, y); } } },
  { name: 'Songket', bg: '#7a2438', ink: '#ffd86a', deco(g, w, h) { const gem = (x, y) => { box(g, x + 2, y, 2, 6, '#e8b84a'); box(g, x, y + 2, 6, 2, '#e8b84a'); box(g, x + 2, y + 2, 2, 2, '#fff0b0'); }; for (let x = 3; x < w - 6; x += 12) { gem(x, 2); gem(x, h - 8); } for (let y = 14; y < h - 14; y += 12) { gem(3, y); gem(w - 9, y); } } },
];

// One person as they appear in a photo: facing you, in a pose and with a face
function poser(look, pose, mug) {
  const im = person('d', 0, { ...look, pose, mug }); if (pose !== 'sit') return im;
  const g = sheet(PW, PH), legs = look.skirtCol || look.long || look.legs, low = sheet(PW, PH), b = (...a) => box(low, ...a);
  g.drawImage(im, 0, 0, PW, 33, 0, 7, PW, 33);
  pill(low, 8, 37, 20, 6, 2, legs); b(9, 37, 18, 1, lt(legs, .25)); b(17, 39, 2, 4, dk(legs, .2)); pill(low, 6, 40, 7, 4, 1, look.shoe); pill(low, 23, 40, 7, 4, 1, look.shoe);
  g.drawImage(finish(low, .16, .2, .86), 0, 0); return g.canvas;
}
const posers = new Map();
function poserPic(key, look, pose, mug) { const id = [key, pose, mug, JSON.stringify(look)].join(); if (!posers.has(id)) { if (posers.size > 80) posers.clear(); posers.set(id, poser(look, pose, mug)); } return posers.get(id); }

// people: [{ spot, pose, mug, look (ready to draw), cat (its pictures, or null), name }]
function paintPhoto(g, room, people, names) {
  g.imageSmoothingEnabled = false; (typeof room === 'function' ? room : BACKDROPS[room].paint)(g);
  for (const q of [...people].sort((a, b) => PLACES8[b.spot][1] === PLACES8[a.spot][1] ? 0 : PLACES8[a.spot][1] - PLACES8[b.spot][1])) {
    const [x, y] = PLACES8[q.spot], up = q.pose === 'jump' ? 14 : 0, im = poserPic(q.key, q.look, q.pose, q.mug);
    oval(g, x, y - 6, up ? 16 : 22, 4, '#1c102844'); g.drawImage(im, x - PW, y - 84 - up, PW * 2, PH * 2);
    if (q.cat) { const c = q.cat.sit[0], aside = q.cat.dog ? [16, 54] : [10, 34]; g.drawImage(c, x < 54 ? x + aside[0] : x - aside[1], y - c.height * 1.5, c.width * 1.5, c.height * 1.5); }
  }
  if (names) for (const q of people) { const [x, y] = PLACES8[q.spot], w = Math.min(52, q.name.length * 6 + 4); box(g, x - (w >> 1), y + 1, w, 9, '#1c1428d0'); sign(g, q.name.slice(0, 8), x, y + 3, q.mine ? '#ffe45a' : '#ffffff'); }
}
// The finished print: the photo inside its frame, four times bigger so it stays crisp when saved
function printPhoto(photo, frame) {
  const F = FRAMES[frame], w = ZW, h = ZH, s = sheet(w, h); box(s, 0, 0, w, h, F.bg); F.deco(s, w, h); box(s, 11, 11, 218, 154, OUT); s.drawImage(photo, 12, 36, 216, 152, 12, 12, 216, 152);
  sign(s, 'LORONG 8-BIT', w / 2, 171, F.ink);
  const big = sheet(w * 4, h * 4); big.imageSmoothingEnabled = false; big.drawImage(s.canvas, 0, 0, w * 4, h * 4); return { small: s.canvas, big: big.canvas };
}
// The booth as it stands in the arcade: a signboard over a curtain
// One curtain in the wall for each backdrop, held open just enough to peek at it
const CURTAINS = ['#c8803e', '#3f9ac8', '#3f9a5a', '#8a5ac8', '#e0486a'];
function boothDoor(i) {
  const view = sheet(240, 190), c = CURTAINS[i % CURTAINS.length]; BACKDROPS[i].paint(view, true);
  return [0, 1, 2, 3].map(f => {
    const g = sheet(82, 72), b = (...a) => box(g, ...a);
    b(3, 16, 76, 54, OUT); b(4, 17, 74, 53, dk(c, .45)); b(4, 17, 74, 1, lt(c, .3)); b(8, 21, 66, 49, '#1c1428');
    g.imageSmoothingEnabled = true; g.drawImage(view.canvas, 40, 36, 160, 140, 14, 22, 54, 47); g.fillStyle = '#1c142840'; g.fillRect(14, 22, 54, 47);
    // the two halves are tied back low down, so they swing out towards the middle at the top
    for (const s of [0, 1]) for (let y = 0; y < 48; y++) { const w = Math.round(y < 30 ? 27 - (y / 30) ** 2 * 14 : 13 + (y - 30) * .22 + Math.sin(f * 1.57 + s) * .5); for (let k = 0; k < w; k++) { const fold = Math.sin(k / w * 9 + s); b(s ? 73 - k : 8 + k, 21 + y, 1, 1, y === 30 ? '#ffd23e' : fold > .5 ? lt(c, .2) : fold < -.4 ? dk(c, .34) : c); } }
    b(6, 19, 70, 3, '#c4ccd8'); b(6, 19, 70, 1, '#ffffff');
    pill(g, 2, 3, 78, 14, 2, OUT); pill(g, 3, 4, 76, 12, 2, '#2a1c4a'); sign(g, BACKDROPS[i].name.toUpperCase(), 41, 6, '#ffe45a'); for (let k = 0; k < 10; k++) b(5 + k * 8, 1, 2, 2, (k + f) % 3 ? '#fff0c0' : '#ff8ac0');
    return finish(g, .04);
  });
}

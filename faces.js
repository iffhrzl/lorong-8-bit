// The big portraits you see when somebody talks to you.
// They are drawn from the same colours as the little people (LOOKS in art.js), plus the few extras below.

const FACES = {
  uncle:  { old: 1, jaw: 1 }, pakmat: { old: 1, jaw: 1 }, ahma: { old: 1 }, neksom: { old: 1 }, pakdin: { old: 1, jaw: 1, stubble: 1 }, lim: { old: 1, jaw: 1 }, muthu: { old: 1, jaw: 1 }, pakabu: { old: 1, jaw: 1 },
  syafiq: { jaw: 1, collar: 1 }, melur: { lips: '#d05a6e' }, arif: { jaw: 1 }, farid: { jaw: 1 }, raju: { jaw: 1 }, razak: { jaw: 1, collar: 1 }, faiz: { jaw: 1 }, makcik: { lips: '#c84a5a' }, devi: { lips: '#b83a4a', earring: 1 }, lina: { lips: '#c86a6a' }, aina: { lips: '#b85a62' }, hana: { lips: '#c86a7a' }, sofea: { lips: '#c86a6a' }, zati: { lips: '#c85a6a' }, mei: { lips: '#d0707a' },
};
const FW = 124, FH = 128;

// mood: 0 calm, 1 talking, 2 blinking
function portrait(id, mood = 0) {
  const p = LOOKS[id], x = { ...FACES[id] }, g = sheet(FW, FH), b = (...a) => box(g, ...a), px = (a, c, col) => box(g, Math.round(a), Math.round(c), 1, 1, col);
  const cx = 62, dy = p.small ? 9 : 0, S = p.skin, top = p.kurta || !p.long ? p.top : p.long, warm = mix(S, '#e8605a', .34);
  const tone = (c, v) => v > .55 ? lt(c, .28) : v > .2 ? lt(c, .12) : v > -.3 ? c : v > -.62 ? dk(c, .14) : dk(c, .26);

  /* shoulders and clothes */
  const wide = p.small ? 40 : x.jaw ? 56 : 48, sy = 94 + dy;
  const shoulder = y => { const t = Math.min(1, (y - sy) / 22); return Math.round(14 + (wide - 14) * Math.pow(Math.sin(t * Math.PI / 2), .8) + Math.max(0, y - sy - 22) * .12); };
  for (let y = sy; y < FH; y++) { const h = shoulder(y); for (let i = -h; i < h; i++) { const fold = Math.sin(i * .17 + Math.sin(y * .09) * 1.6) * .45, bare = p.vest && (Math.abs(i) > 27 || Math.abs(i) < 13 && y < sy + 20 - Math.abs(i) * .6); px(cx + i, y, bare ? tone(S, -i / h * .8 - (y - sy) / 90) : tone(top, -i / h * .75 + fold - (y - sy) / 80)); } }
  if (!p.vest) for (const s of [-1, 1]) for (let i = 0; i < 24; i++) px(cx + s * (wide - 15 + (i >> 3)), sy + 12 + i, dk(top, .3)); // sleeve seams
  if (p.stripe) for (const y of [sy + 12, sy + 24]) { const h = shoulder(y); for (let i = -h + 1; i < h; i++) for (let k = 0; k < 5; k++) px(cx + i, y + k + Math.round(Math.abs(i) * .06), k ? p.stripe : lt(p.stripe, .2)); }
  if (p.logo) { oval(g, cx + 22, sy + 24, 5, 5, p.logo); oval(g, cx + 22, sy + 24, 2, 2, top); }
  if (p.long && p.scarf == null && !p.saree) { b(cx - 3, sy + 6, 6, 28, dk(top, .12)); for (let i = 0; i < 4; i++) { oval(g, cx, sy + 11 + i * 7, 1, 1, '#f2c14a'); } }
  if (p.saree) for (let y = sy; y < FH; y++) for (let i = -wide; i < wide; i++) { const d = (i + 30) * .62 - (y - sy); if (d < 34 && d > -44 && Math.abs(i) < shoulder(y)) { const e = d > 29 || d < -39; px(cx - i, y, e ? ((i + y) % 4 < 2 ? '#c8323c' : '#f6d06a') : tone(p.saree, Math.sin(d * .32) * .7)); } }
  if (p.apron) { b(cx - 22, sy + 16, 44, 30, p.apron); b(cx - 22, sy + 16, 44, 2, lt(p.apron, .4)); for (const s of [-1, 1]) for (let i = 0; i < 22; i++) b(cx + s * (19 - i * .2 | 0) - 2, sy + i - 2, 4, 1, dk(p.apron, .1)); }
  if (p.bag) for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { b(cx + s * (25 + (i >> 3)) - 3, sy + 3 + i, 7, 1, p.bag); b(cx + s * (25 + (i >> 3)) - 3, sy + 3 + i, 1, 1, lt(p.bag, .4)); }

  /* hair and hats that sit behind the head */
  const hair = p.hair, strands = (a, c, rx, ry, col) => { for (let j = -ry; j <= ry; j++) { const w = rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .4)) ** 2)); for (let i = -w; i < w; i++) { const n = hash((i + 60) / 2 | 0, 3), v = -i / rx * .5 - j / ry * .75 + (n - .5) * .7; px(a + i, c + j, tone(col, v)); } } };
  if (!p.scarf && hair) {
    if (p.bun) { strands(cx + 4, 14 + dy, 15, 12, hair); if (p.flower) for (const [a, c] of [[16, 8], [21, 13], [18, 19], [11, 5]]) { oval(g, cx + a, c + dy, 4, 4, p.flower); oval(g, cx + a, c + dy, 1, 1, '#f2c14a'); } }
    if (p.tails) for (const s of [-1, 1]) { strands(cx + s * 34, 74 + dy, 9, 24, hair); b(cx + s * 34 - 7, 50 + dy, 14, 6, p.tails); b(cx + s * 34 - 7, 50 + dy, 14, 1, lt(p.tails, .5)); }
    if (!p.bald) strands(cx, 48 + dy, 30, 31, hair);
  }

  /* neck and face */
  if (!p.scarf) { for (let y = 78 + dy; y < sy + 9; y++) { const h = (x.jaw ? 13 : 10) + Math.max(0, y - sy + 2) * .9; for (let i = -h; i < h; i++) px(cx + i, y, y < 88 + dy ? dk(S, .28) : tone(S, -i / h * .5 - .2)); } if (x.collar || p.top === '#5a8fb0' || p.top === '#a8c4e8') for (const s of [-1, 1]) for (let i = 0; i < 15; i++) b(cx + s * (4 + i) - 1, sy + 13 - i, 3, 5, i % 5 ? lt(top, .3) : top); }
  const y0 = 28 + dy, y1 = (x.jaw ? 87 : 85) + dy, half = y => { const t = (y - y0) / (y1 - y0); return t < .46 ? 26 * Math.sqrt(Math.max(0, 1 - Math.pow((.46 - t) / .5, 2))) : 26 * (1 - Math.pow((t - .46) / .54, x.jaw ? 3 : 2.5) * (x.jaw ? .5 : .64)); };
  if (!p.scarf) for (const s of [-1, 1]) { oval(g, cx + s * 26, 58 + dy, 5, 7, s < 0 ? lt(S, .1) : dk(S, .14)); oval(g, cx + s * 26, 58 + dy, 2, 4, dk(S, .26)); if (x.earring) { oval(g, cx + s * 27, 67 + dy, 2, 2, '#f2c14a'); b(cx + s * 27 - 1, 69 + dy, 2, 5, '#f2c14a'); } }
  for (let y = y0; y <= y1; y++) { const h = half(y); for (let i = -h; i < h; i++) { const e = i / 26, v = -e * .55 - (y - 56 - dy) / 50 + (Math.abs(e) > .8 ? -.25 : .12); px(cx + i, y, tone(S, v)); } }
  for (const [a, w] of [[-14, 6], [17, 5]]) for (let j = -3; j <= 3; j++) for (let i = -w; i <= w; i++) if ((i / w) ** 2 + (j / 3.4) ** 2 < 1 && (i + j & 1 || Math.abs(i) < w - 2)) px(cx + a + i, 69 + j + dy, warm); // cheeks

  /* eyes, nose and mouth. The face is turned a little to the right */
  const ey = 57 + dy, eyes = [[cx - 9, 6], [cx + 14, 5]], brow = p.scarf ? '#4a3228' : p.old || x.old ? lt(hair || '#8a8490', .1) : dk(hair || '#3a2a30', .05), slim = x.jaw ? 1 : 0;
  for (const [a, w] of eyes) {
    if (mood === 2) { for (let i = -w; i <= w; i++) b(a + i, ey + 1 + (Math.abs(i) < w - 1 ? 1 : 0), 1, 2, '#3a2430'); }
    else {
      const h = slim ? 3 : 4; for (let j = -h; j <= h; j++) { const q = Math.round(w * Math.sqrt(1 - (j / (h + .8)) ** 2)); b(a - q, ey + j, q * 2 + 1, 1, j < -h + 2 ? '#dcd4e0' : '#fffdf8'); }
      oval(g, a + 1, ey, 3, h, '#5a3424'); oval(g, a + 1, ey + 1, 2, h - 2, '#8a5434'); oval(g, a + 1, ey, 1, 2, '#1e1220'); b(a - 1, ey - h + 1, 2, 2, '#ffffff'); b(a + 2, ey + 1, 1, 1, '#f0d0b0');
      for (let i = -w - 1; i <= w + 1; i++) { const c = Math.round((i / (w + 1)) ** 2 * (slim ? 1.5 : 2.6)); b(a + i, ey - h - 1 + c, 1, slim ? 1 : 2, '#2e1a28'); } if (!slim) { b(a + w + 1, ey - h - 1, 2, 2, '#2e1a28'); } b(a - w + 2, ey + h + 1, w * 2 - 3, 1, dk(S, .24));
    }
    for (let i = -w - 1; i <= w + 1; i++) b(a + i, Math.round(ey - 11 - (slim ? 0 : 1) + (i / (w + 2)) ** 2 * 3), 1, slim ? 3 : 2, brow);
    if (x.old) { b(a - w, ey + 7, w * 2, 1, dk(S, .18)); b(a - w + 2, ey + 9, w * 2 - 4, 1, dk(S, .12)); }
  }
  if (x.old) { for (const s of [[-20, -1], [24, 1]]) for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) px(cx + s[0] + i * s[1], ey - 1 + k * 3 + (k - 1) * i * .5, dk(S, .2)); for (const y of [40, 44]) for (let i = -9; i < 13; i++) px(cx + 2 + i, y + dy + Math.round(Math.sin(i / 7)), dk(S, .12)); }
  for (let i = 0; i < 9; i++) px(cx + 5 + (i > 5 ? 1 : 0), 60 + i + dy, i > 5 ? dk(S, .3) : dk(S, .1)); b(cx + 1, 69 + dy, 6, 1, dk(S, .32)); b(cx + 2, 66 + dy, 2, 2, lt(S, .4)); if (slim) b(cx, 68 + dy, 1, 2, dk(S, .3));
  const my = 76 + dy, lip = x.lips || dk(mix(S, '#b0403a', .45), .12);
  if (mood === 1) { oval(g, cx + 4, my + 1, 7, 4, '#5a1c28'); b(cx - 1, my - 2, 11, 2, '#fffaf4'); oval(g, cx + 4, my + 4, 4, 1, '#e0707a'); b(cx - 3, my - 3, 15, 1, lip); b(cx, my + 5, 9, 1, lip); }
  else { for (let i = -8; i <= 8; i++) { const c = Math.round(3 - (i / 8) ** 2 * 3.4); b(cx + 4 + i, my - 1 + c, 1, x.lips && Math.abs(i) < 6 ? 2 : 1, x.lips ? lip : dk(S, .5)); } if (x.lips) { b(cx, my, 9, 2, lt(lip, .1)); b(cx + 1, my + 3, 7, 2, lt(lip, .22)); } else b(cx + 1, my + 4, 7, 1, dk(S, .16)); }
  if (x.stubble) for (let i = 0; i < 90; i++) { const a = hash(i, 5) * 44 - 22, c = 70 + hash(i, 6) * 16; if (Math.abs(a) < half(c + dy) - 2 && (c > 78 || Math.abs(a) > 10)) px(cx + a, c + dy, mix(S, '#a9a4b0', .6)); }
  if (p.tache || p.bald) for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const h = Math.round(4 - i * .3); b(cx + 4 + s * i - (s < 0 ? 1 : 0), my - 5 + Math.round(i * i * .035), 1, h, i % 3 ? hair : lt(hair, .2)); }
  if (p.specs) { for (const [a, w] of eyes) { const l = a - w - 4, q = w * 2 + 9; pill(g, l, ey - 9, q, 1, 0, p.specs); for (let k = 0; k < 2; k++) { b(l + 2, ey - 8 + k, q - 4, 1, p.specs); b(l + 2, ey + 8 + k, q - 4, 1, p.specs); b(l + k, ey - 6, 1, 13, p.specs); b(l + q - 1 - k, ey - 6, 1, 13, p.specs); } b(l + 3, ey - 5, 2, 4, '#ffffffaa'); b(l + 5, ey - 6, 2, 2, '#ffffffaa'); } b(cx, ey - 3, 5, 2, p.specs); b(cx - 26, ey - 3, 7, 2, p.specs); }

  /* hair in front, scarves and hats */
  const cap = (line, side) => { for (let i = -29; i <= 29; i++) { const y2 = line(i), t = 18 + 31 - 31 * Math.sqrt(Math.max(0, 1 - (i / 30) ** 2)); for (let y = t; y < y2; y++) { const n = hash((i + 40) >> 1, 9), v = -i / 30 * .45 - (y - 34) / 26 + (n - .5) * .8 + (Math.abs(y - 27 - i * i * .012) < 2 ? .5 : 0); px(cx + i, y + dy, tone(hair, v)); } if (side && Math.abs(i) > 23) for (let y = 40; y < side; y++) px(cx + i, y + dy, tone(hair, -i / 40)); } };
  if (p.scarf) {
    const c = p.scarf, f = p.fold;
    for (let y = 12; y < 122; y++) {
      const out = y < 50 ? 34 * Math.sqrt(1 - ((50 - y) / 39) ** 2) : y < 84 ? 34 - (y - 50) * .06 : 32 + Math.pow((y - 84) / 38, .8) * 17 - Math.max(0, y - 108) * 1.7;
      for (let i = -out; i < out; i++) {
        const e = (i - 1) / 24.5, q = (y - 58) / (y < 58 ? 27 : 27.5); if (e * e + q * q < 1) continue;           // the opening for the face
        const d = Math.hypot(i - 4, (y - 62) * .92), wrap = y > 80 ? Math.sin(d * .62 + i * .05) : Math.sin(Math.atan2(y - 60, i) * 5 + d * .16) * .5, v = -i / 34 * .55 - (y - 46) / 85 + wrap * .5;
        px(cx + i, y, d % 10 < 1.1 && y > 82 ? f : tone(c, v));
      }
    }
    for (let a = 3.5; a < 6; a += .02) { const X = cx + 1 + Math.cos(a) * 25, Y = 58 + Math.sin(a) * 27.5; b(X | 0, Y | 0, 2, 3, f); px(X, Y - 1, lt(c, .4)); }
    for (let i = 0; i < 40; i++) { const X = cx - 24 + i * 1.3, Y = 88 + Math.sin(i / 40 * 3.1) * 9; b(X | 0, Y | 0, 2, 2, i % 9 ? f : dk(f, .15)); } oval(g, cx + 25, 90, 2, 2, '#f6d88a');
  } else if (p.bald) { for (const s of [-1, 1]) strands(cx + s * 26, 50, 4, 11, hair); oval(g, cx - 8, 35, 7, 3, lt(S, .5)); }
  else if (p.helmet) {
    const c = p.helmet; for (let y = 6; y < 46; y++) { const w = 35 * Math.sqrt(1 - ((44 - y) / 40) ** 2); for (let i = -w; i < w; i++) px(cx + i, y, Math.abs(i - 1) < 4 ? tone('#ffffff', -y / 60 + .3) : tone(c, -i / 35 * .6 - (y - 24) / 26)); } for (const s of [-1, 1]) for (let y = 44; y < 68; y++) b(cx + s * 30 - 4 + (s < 0 ? 0 : 1), y, 8 - (y - 44 >> 3), 1, tone(c, s < 0 ? .3 : -.5));
    b(cx - 34, 40, 68, 6, dk(c, .3)); b(cx - 34, 40, 68, 1, lt(c, .3)); oval(g, cx - 16, 18, 7, 4, lt(c, .6)); for (let i = 0; i < 24; i++) { b(cx - 27 + i, 68 + (i * .85 | 0), 2, 2, '#33283f'); b(cx + 27 - i, 68 + (i * .85 | 0), 2, 2, '#33283f'); }
  } else {
    if (p.bun) cap(i => 36 + Math.abs(i + 4) * .5 - (Math.abs(i + 4) < 2 ? 5 : 0), 52);
    else if (p.tails) cap(i => 45 - Math.abs((i + 34) % 11 - 5) * .8 + (Math.abs(i) > 20 ? 9 : 0), 62);
    else if (p.small) cap(i => 42 + ((i + 33) % 9 > 5 ? 4 : 0) - Math.abs(i) * .1, 56);
    else if (x.jaw) cap(i => 33 + (i < -6 ? (i + 30) * .16 : 4 - (i + 6) * .1) + Math.abs(i) * .12 + ((i + 40) % 9 > 6 ? 1 : 0), 58);
    else cap(i => 37 + (i < -4 ? (i + 30) * .28 : 7 - (i + 4) * .22) + ((i + 40) % 7 > 4 ? 2 : 0), 60);
    if (p.songkok) { const c = p.songkok; for (let y = 5; y < 37; y++) { const w = 24 + (y - 5) * .2; for (let i = -w; i < w; i++) px(cx + i, y, y < 9 ? lt(c, .24) : tone(c, -i / 30 + Math.sin(i * .5) * .12)); } b(cx - 30, 34, 60, 3, lt(c, .16)); oval(g, cx, 6, 23, 3, lt(c, .32)); }
    if (p.cap) { const c = p.cap; for (let y = 7; y < 40; y++) { const w = 31 * Math.sqrt(1 - ((40 - y) / 35) ** 2); for (let i = -w; i < w; i++) px(cx + i, y + dy, i % 15 === 0 ? dk(c, .22) : tone(c, -i / 34 * .5 - (y - 24) / 30)); } for (let i = -30; i < 38; i++) { const h = Math.round(7 * Math.sqrt(1 - ((i - 4) / 35) ** 2)); b(cx + i, 37 + dy, 1, h + 2, i < 0 ? c : dk(c, .16)); b(cx + i, 37 + dy, 1, 1, lt(c, .4)); b(cx + i, 38 + h + dy, 1, 1, dk(c, .4)); } oval(g, cx, 7 + dy, 3, 2, lt(c, .3)); }
    if (p.hat) { const c = p.hat; for (let y = 1; y < 32; y++) { const w = Math.min(29, 15 + y * 1.1); for (let i = -w; i < w; i++) px(cx + i, y, (i + y) % 5 === 0 || (i - y + 60) % 5 === 0 ? dk(c, .16) : tone(c, -i / 30 * .6 - (y - 14) / 40)); } b(cx - 30, 25, 60, 6, '#a5483e'); b(cx - 30, 25, 60, 1, '#d87a6a'); for (let j = -9; j <= 9; j++) { const w = 57 * Math.sqrt(1 - (j / 9.5) ** 2); for (let i = -w; i < w; i++) if (j > -2 || Math.abs(i) > 29) px(cx + i, 35 + j, j > 5 ? dk(c, .32) : (i + j * 3) % 6 === 0 ? dk(c, .18) : tone(c, -i / 57 * .6 - j / 14)); } }
    if (p.band) { for (let i = -27; i < 27; i++) for (let y = 0; y < 8; y++) px(cx + i, 36 + y + Math.round((i / 27) ** 2 * 3), y ? tone(p.band, -i / 30) : '#fff'); }
  }
  if (p.towel) { for (let y = sy + 2; y < FH; y++) { const w = 15; for (let i = 0; i < w; i++) px(cx + 24 + i + (y - sy) * .1, y, y % 11 < 2 && y > sy + 12 ? '#d8433f' : tone('#fffaf0', .3 - i / 14 + Math.sin(y * .5) * .1)); } }
  return finish(g, .1, .16);
}

// Oyen and Comel get portraits too, of course
function catFace(c, d, mood) {
  const g = sheet(FW, FH), px = (a, y, col) => box(g, Math.round(a), Math.round(y), 1, 1, col), cx = 62, w = '#fff4e4', T = (col, v) => v > .4 ? lt(col, .24) : v > -.3 ? col : dk(col, .16);
  for (let y = 92; y < FH; y++) { const h = 24 + Math.sqrt(y - 92) * 3.4; for (let i = -h; i < h; i++) px(cx + i, y, Math.abs(i) < 15 - (y - 92) * .1 ? T(w, -i / 30) : (y + Math.abs(i >> 2)) % 13 < 4 ? d : T(c, -i / h)); }
  for (const s of [-1, 1]) for (let j = 0; j < 34; j++) { const h = j * .56; for (let i = -h; i < h; i++) px(cx + s * (29 - j * .16) + i, 12 + j, Math.abs(i) < h - 5 && j > 8 ? '#f0b0a0' : T(c, -i / 14)); }
  for (let y = 28; y < 98; y++) { const t = (y - 62) / 36, h = 45 * Math.sqrt(Math.max(0, 1 - t * t)); for (let i = -h; i < h; i++) { const muzzle = ((i) / 21) ** 2 + ((y - 82) / 14) ** 2 < 1, stripe = y < 50 && [0, -11, 11].some(q => Math.abs(i - q - (y - 40) * q * .012) < 2.6) || Math.abs(i) > 29 && [60, 70, 80].some(q => Math.abs(y - q + Math.abs(i) * .12) < 2.4); px(cx + i, y, muzzle ? T(w, -(y - 80) / 20) : stripe ? d : T(c, -i / 45 * .6 - (y - 58) / 50)); } }
  for (const s of [-1, 1]) { const a = cx + s * 20; if (mood === 2) for (let i = -9; i <= 9; i++) box(g, a + i, 62 + Math.round((1 - (i / 9) ** 2) * 3), 1, 2, '#3a2430'); else { oval(g, a, 61, 10, 9, '#3a2430'); oval(g, a, 61, 8, 8, '#8ac46a'); oval(g, a, 63, 7, 5, '#b8e08a'); oval(g, a, 61, 3, 7, '#1e1220'); box(g, a - 5, 55, 4, 4, '#ffffff'); box(g, a + 3, 65, 2, 2, '#ffffff'); } for (const y of [80, 85]) for (let i = 0; i < 26; i++) px(a + s * (12 + i), y + (y - 82) * i * .05, '#fffaf0'); }
  for (let j = 0; j < 6; j++) box(g, cx - 6 + j, 74 + j, 12 - j * 2, 1, j ? '#e87a7a' : '#f8b0a8'); box(g, cx, 80, 1, 4, '#5a3430');
  if (mood === 1) { oval(g, cx, 89, 7, 6, '#5a1c28'); oval(g, cx, 92, 5, 3, '#f08a90'); for (const s of [-5, 3]) box(g, cx + s, 84, 2, 4, '#ffffff'); } else for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(g, cx + s * i, 84 + Math.round(Math.sin(i / 9 * 3.14) * 3), 1, 2, '#5a3430');
  for (let i = -20; i < 20; i++) box(g, cx + i, 100 + Math.round(4 - (i / 20) ** 2 * 4), 1, 4, '#d8433f'); oval(g, cx, 109, 5, 5, '#f2c14a'); oval(g, cx - 1, 107, 2, 2, '#fff0b0'); box(g, cx, 110, 1, 3, '#8a5a20');
  return finish(g, .08, .14);
}
const faceCache = {};
function faceFor(id, mood) {
  const key = id + mood; if (faceCache[key]) return faceCache[key];
  return faceCache[key] = id === 'cat' ? catFace('#f0a04a', '#c4702e', mood) : id === 'comel' ? catFace('#b8b4c4', '#8a859c', mood) : LOOKS[id] ? portrait(id, mood) : null;
}

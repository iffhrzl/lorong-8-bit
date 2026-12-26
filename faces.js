// The big portraits you see when somebody talks to you.
// They are drawn from the same colours as the little people (LOOKS in art.js), plus the few extras below.

// shape: how wide the cheeks are, how full the jaw is, and where the chin ends. Everything else has a default in portrait().
const HEAD_SHAPES = { round: [27, 2.5, .5, 85], oval: [25, 2.1, .6, 87], long: [23, 2.6, .54, 92], square: [26.5, 4.2, .46, 89], heart: [26, 1.65, .7, 87], plump: [30, 3.2, .42, 89], thin: [22, 2, .6, 90], kid: [27, 2.6, .5, 81] };
const FACES = {
  uncle:  { shape: 'plump', old: 1, eyes: 'happy', nose: 'bulb', brow: 'bushy', tache: 'walrus', mouth: 'grin', wide: 60 },
  makcik: { shape: 'plump', eyes: 'almond', brow: 'arch', mouth: 'grin', lips: '#c8384e', mole: [15, 74], lash: 1 },
  pakmat: { shape: 'long', old: 1, eyes: 'droop', nose: 'long', brow: 'thick', beard: 'goatee', beardCol: '#e4e0e8', specs: '#c9a24a', lens: 'round', mouth: 'soft' },
  ahma:   { shape: 'heart', old: 1, eyes: 'happy', nose: 'button', brow: 'thin', mouth: 'smile', lips: '#d0606a', stud: '#4fae7a' },
  devi:   { shape: 'oval', eyes: 'big', iris: '#4a2a1c', brow: 'arch', nose: 'long', lips: '#b02a44', lash: 1, earring: 1, bindi: 1, ring: 1, mouth: 'smile' },
  arif:   { shape: 'thin', eyes: 'narrow', brow: 'thick', nose: 'long', mouth: 'smirk', beard: 'chin', wide: 52 },
  mei:    { shape: 'round', eyes: 'round', big: 1, nose: 'button', brow: 'flat', mouth: 'soft', lips: '#e07a86', freckles: 1 },
  danial: { shape: 'kid', eyes: 'big', nose: 'button', brow: 'thick', mouth: 'gap', ears: 8, plaster: 1, style: 'spiky' },
  farid:  { shape: 'square', eyes: 'narrow', nose: 'broad', brow: 'thick', tache: 'thin', mouth: 'grin', cleft: 1, wide: 60, style: 'crop' },
  lina:   { shape: 'long', eyes: 'almond', iris: '#8a6a2e', brow: 'arch', nose: 'small', mouth: 'smile', lips: '#c85e62', dimples: 1, lash: 1 },
  pakdin: { shape: 'square', old: 1, eyes: 'narrow', nose: 'hook', brow: 'bushy', beard: 'full', beardCol: '#e8e4ea', tache: 'walrus', mouth: 'soft', tan: 1, wide: 58 },
  pakabu: { shape: 'plump', old: 1, eyes: 'sleepy', nose: 'broad', brow: 'frown', tache: 'chevron', mouth: 'flat', lens: 'square', wide: 60, style: 'recede' },
  aina:   { shape: 'round', eyes: 'big', iris: '#6a4a2a', nose: 'small', brow: 'thin', mouth: 'soft', lips: '#c0606a', lens: 'round', freckles: 1 },
  neksom: { shape: 'round', old: 1, eyes: 'droop', nose: 'bulb', brow: 'thin', mouth: 'grin', lips: '#b85a5e', mole: [-15, 72], jowl: 1 },
  lim:    { shape: 'thin', old: 1, eyes: 'round', nose: 'small', brow: 'thin', mouth: 'smirk', beard: 'wisp', beardCol: '#c9c4d0', lens: 'slim', style: 'comb', wide: 50 },
  muthu:  { shape: 'square', old: 1, eyes: 'round', nose: 'broad', brow: 'bushy', tache: 'curl', mouth: 'smile', wide: 60, style: 'recede' },
  hana:   { shape: 'oval', eyes: 'sleepy', nose: 'small', brow: 'flat', mouth: 'soft', lips: '#c86a7a', mole: [19, 64], bags: 1, lash: 1 },
  sofea:  { shape: 'heart', eyes: 'almond', nose: 'button', brow: 'raised', mouth: 'braces', lips: '#c86a6a', lens: 'cat', lash: 1 },
  razak:  { shape: 'square', eyes: 'round', iris: '#7a4a24', nose: 'long', brow: 'thick', beard: 'trim', tache: 'chevron', mouth: 'soft', lens: 'square', style: 'quiff', collar: 1 },
  faiz:   { shape: 'round', eyes: 'happy', nose: 'broad', brow: 'raised', mouth: 'grin', dimples: 1, style: 'curly', wide: 52 },
  irfan:  { shape: 'kid', eyes: 'big', iris: '#7a5426', nose: 'small', brow: 'thin', mouth: 'gap', lens: 'round', style: 'curly', freckles: 1 },
  zati:   { shape: 'oval', eyes: 'round', iris: '#5a4a3a', nose: 'long', brow: 'raised', mouth: 'smirk', lips: '#c8505e', bags: 1, lash: 1 },
  arthur: { shape: 'long', old: 1, eyes: 'happy', nose: 'hook', brow: 'bushy', tache: 'walrus', mouth: 'smile', lens: 'round', wide: 56 },
  tom:    { shape: 'square', eyes: 'round', iris: '#4a7a5a', nose: 'broad', brow: 'thick', beard: 'full', mouth: 'grin', wide: 58, tan: 1 },
  isla:   { shape: 'heart', eyes: 'big', iris: '#4a8a6a', nose: 'button', brow: 'arch', mouth: 'smile', lips: '#d0606a', freckles: 1, lash: 1 },
  nour:   { shape: 'heart', eyes: 'almond', iris: '#6a4424', nose: 'long', brow: 'arch', mouth: 'smile', lips: '#b8545a', lens: 'round', lash: 1 },
  hassan: { shape: 'square', old: 1, eyes: 'happy', nose: 'hook', brow: 'bushy', tache: 'chevron', mouth: 'grin', wide: 58, tan: 1 },
  mariam: { shape: 'round', eyes: 'big', iris: '#5a3a20', nose: 'broad', brow: 'raised', mouth: 'grin', lips: '#c83a4a', lash: 1, dimples: 1 },
  salem:  { shape: 'long', eyes: 'happy', nose: 'hook', brow: 'thick', beard: 'full', tache: 'chevron', mouth: 'grin', tan: 1 },
  wanjiru: { shape: 'oval', eyes: 'almond', iris: '#4a2c20', nose: 'broad', brow: 'arch', mouth: 'grin', lips: '#a04a50', lash: 1, dimples: 1 },
  kamau:  { shape: 'square', eyes: 'happy', nose: 'broad', brow: 'thick', tache: 'chevron', mouth: 'grin', lens: 'square', wide: 56 },
  naserian: { shape: 'long', eyes: 'almond', iris: '#3a2420', nose: 'long', brow: 'arch', mouth: 'smile', lips: '#8a3a44', lash: 1 },
  amina:  { shape: 'round', eyes: 'big', iris: '#4a2c20', nose: 'button', brow: 'raised', mouth: 'grin', lips: '#b04a58', lash: 1, dimples: 1 },
  otieno: { shape: 'long', eyes: 'round', nose: 'broad', brow: 'raised', beard: 'trim', mouth: 'soft' },
  omar:   { shape: 'kid', eyes: 'round', iris: '#4a3020', nose: 'button', brow: 'thick', mouth: 'gap', style: 'curly' },
  johan:  { shape: 'plump', eyes: 'round', nose: 'button', brow: 'flat', mouth: 'tongue', wide: 46, ears: 6, style: 'spiky' },
  melur:  { shape: 'heart', eyes: 'big', iris: '#5f7a3a', nose: 'small', brow: 'arch', mouth: 'smile', lips: '#e0607a', lash: 1, dimples: 1 },
  syafiq: { shape: 'long', eyes: 'round', nose: 'long', brow: 'worry', mouth: 'wobble', lens: 'round', style: 'messy', sweat: 1, ears: 7, collar: 1 },
  alya:   { shape: 'kid', eyes: 'big', iris: '#4a3020', nose: 'button', brow: 'thin', mouth: 'smile', lips: '#d8707a', freckles: 1, lash: 1 },
  raju:   { shape: 'plump', eyes: 'happy', nose: 'bulb', brow: 'thick', tache: 'curl', mouth: 'grin', wide: 60, style: 'crop' },
  zul:    { shape: 'square', eyes: 'round', iris: '#5a3a24', nose: 'broad', brow: 'bushy', beard: 'full', tache: 'walrus', mouth: 'grin', lens: 'round', style: 'shaved', wide: 61, ears: 6 },
  amir:   { shape: 'long', eyes: 'sleepy', nose: 'broad', brow: 'flat', mouth: 'smirk', beard: 'chin', style: 'curly', stud: '#c4ccd8', wide: 54 },
  kavin:  { shape: 'kid', eyes: 'round', nose: 'button', brow: 'thick', mouth: 'gap', style: 'quiff', ears: 7 },
  xinyi:  { shape: 'kid', eyes: 'big', nose: 'small', brow: 'thin', mouth: 'tongue', lips: '#e07a86', freckles: 1 },
  jia:    { shape: 'oval', eyes: 'big', nose: 'small', brow: 'flat', mouth: 'smirk', lips: '#d8405e', style: 'bob', stud: '#f6d06a', lash: 1, blazer: '#4a4a66' },
  haikal: { shape: 'kid', eyes: 'round', nose: 'broad', brow: 'raised', mouth: 'open', style: 'curly', ears: 6 },
};
const FW = 124, FH = 128;

// mood: 0 calm, 1 talking, 2 blinking
function portrait(id, mood = 0) {
  const p = LOOKS[id], x = { ...FACES[id] }, g = sheet(FW, FH), b = (...a) => box(g, ...a), px = (a, c, col) => box(g, Math.round(a), Math.round(c), 1, 1, col);
  const [W0, jn, je, chin0] = HEAD_SHAPES[x.shape || 'oval'], specs = p.specs || x.specs, girl = !!x.lips;
  const cx = 62, dy = p.small ? 9 : 0, S = p.skin, top = p.kurta || !p.long ? p.top : p.long, warm = mix(S, '#e8584e', .36), W = W0, chin = chin0 + dy;
  const tone = (c, v) => v > .55 ? lt(c, .28) : v > .2 ? lt(c, .12) : v > -.3 ? c : v > -.62 ? dk(c, .14) : dk(c, .26);
  const ink = p.old || x.old ? dk(S, .3) : dk(S, .24);

  /* shoulders and clothes */
  const wide = x.wide || (p.small ? 40 : girl ? 47 : 55), sy = Math.max(94 + dy, chin + 6);
  const shoulder = y => { const t = Math.min(1, (y - sy) / 22); return Math.round(14 + (wide - 14) * Math.pow(Math.sin(t * Math.PI / 2), .8) + Math.max(0, y - sy - 22) * .12); };
  for (let y = sy; y < FH; y++) { const h = shoulder(y); for (let i = -h; i < h; i++) { const fold = Math.sin(i * .17 + Math.sin(y * .09) * 1.6) * .45, bare = p.vest && (Math.abs(i) > 27 || Math.abs(i) < 13 && y < sy + 20 - Math.abs(i) * .6); px(cx + i, y, bare ? tone(S, -i / h * .8 - (y - sy) / 90) : tone(top, -i / h * .75 + fold - (y - sy) / 80)); } }
  if (!p.vest) for (const s of [-1, 1]) for (let i = 0; i < 24; i++) px(cx + s * (wide - 15 + (i >> 3)), sy + 12 + i, dk(top, .3)); // sleeve seams
  if (p.stripe) for (const y of [sy + 12, sy + 24]) { const h = shoulder(y); for (let i = -h + 1; i < h; i++) for (let k = 0; k < 5; k++) px(cx + i, y + k + Math.round(Math.abs(i) * .06), k ? p.stripe : lt(p.stripe, .2)); }
  if (p.logo) { oval(g, cx + 22, sy + 24, 5, 5, p.logo); oval(g, cx + 22, sy + 24, 2, 2, top); }
  if (p.long && p.scarf == null && !p.saree) { b(cx - 3, sy + 6, 6, 28, dk(top, .12)); for (let i = 0; i < 4; i++) { oval(g, cx, sy + 11 + i * 7, 1, 1, '#f2c14a'); } }
  if (p.saree) for (let y = sy; y < FH; y++) for (let i = -wide; i < wide; i++) { const d = (i + 30) * .62 - (y - sy); if (d < 34 && d > -44 && Math.abs(i) < shoulder(y)) { const e = d > 29 || d < -39; px(cx - i, y, e ? ((i + y) % 4 < 2 ? '#c8323c' : '#f6d06a') : tone(p.saree, Math.sin(d * .32) * .7)); } }
  if (p.apron) { b(cx - 22, sy + 16, 44, 30, p.apron); b(cx - 22, sy + 16, 44, 2, lt(p.apron, .4)); for (const s of [-1, 1]) for (let i = 0; i < 22; i++) b(cx + s * (19 - i * .2 | 0) - 2, sy + i - 2, 4, 1, dk(p.apron, .1)); }
  if (p.bag) for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { b(cx + s * (25 + (i >> 3)) - 3, sy + 3 + i, 7, 1, p.bag); b(cx + s * (25 + (i >> 3)) - 3, sy + 3 + i, 1, 1, lt(p.bag, .4)); }

  if (x.jacket) x.blazer = x.jacket;
  if (x.blazer) for (const s of [-1, 1]) for (let y = sy + 4; y < FH; y++) for (let i = 9 + (y - sy) * .1; i < shoulder(y); i++) px(cx + s * i, y, i < 15 - (y - sy) * .1 + Math.max(0, 8 - (y - sy) * .4) ? lt(x.blazer, .22) : tone(x.blazer, -s * i / 50 - (y - sy) / 70));

  /* hair that sits behind the head */
  const hair = p.hair, H = hair || '#2b1d28', style = x.style || (p.bun ? 'bun' : p.tails ? 'tails' : 'short'), hcol = mix(H, '#6a4a5a', p.old || x.old ? 0 : .12);
  shineTo = p.old || x.old ? '#ffffff' : mix(hcol, '#c87a52', .62);
  const mass = (a, c, rx, ry, col, grain = .5) => { for (let j = -ry; j <= ry; j++) { const w = rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .4)) ** 2)); for (let i = -w; i < w; i++) { const n = hash((i + 60) / 2 | 0, 3); px(a + i, c + j, shadeOf(col, glow(i / rx * .9, j / ry * .9) + (n - .5) * grain, Math.round(a + i), Math.round(c + j))); } } };
  const lock = (x0, y0, ang, len, r, curve, col = hcol) => part(g, s => tube(s, x0, y0 + dy, ang, len, t => r * Math.pow(Math.sin(Math.min(1, .22 + t * .8) * Math.PI), .6) + .4, col, curve, (t, u) => Math.abs(u + .1) < .12 ? lt(col, .22) : Math.abs(u - .5) < .1 ? dk(col, .2) : 0), .62);
  const tuft = (x0, y0, ang, len, r, curve) => part(g, s => tube(s, x0, y0 + dy, ang, len, t => r * Math.pow(1 - t, .7) + .3, hcol, curve, (t, u) => Math.abs(u + .1) < .14 ? mix(hcol, shineTo, .3) : 0), .4);
  const curl = (a, c, r) => part(g, s => { orb(s, a, c + dy, r, r, hcol); for (let q = 0; q < 5; q += .25) box(s, Math.round(a + Math.cos(q) * r * .5), Math.round(c + dy + Math.sin(q) * r * .5), 1, 1, q < 2.4 ? dk(hcol, .3) : lt(hcol, .3)); }, .6);
  if (!p.scarf) {
    if (style === 'bun') { part(g, s => { orb(s, cx + 3, 15 + dy, 14, 12, hcol); for (let q = 0; q < 6; q += .1) box(s, Math.round(cx + 3 + Math.cos(q) * 8), Math.round(15 + dy + Math.sin(q) * 6), 1, 1, dk(hcol, .24)); }); if (p.flower) for (const [a, c] of [[14, 6], [19, 12], [16, 19], [9, 3]]) { for (let k = 0; k < 5; k++) oval(g, Math.round(cx + a + Math.cos(k * 1.26) * 3), Math.round(c + dy + Math.sin(k * 1.26) * 3), 2, 2, p.flower); oval(g, cx + a, c + dy, 1, 1, '#f2c14a'); } }
    if (style === 'tails') for (const s of [-1, 1]) { part(g, q => tube(q, cx + s * (W + 5), 50 + dy, s < 0 ? 1.95 : 1.19, 42, t => 4 + Math.sin(t * 2.7) * 6.5, hcol, s * 1.1, (t, u) => (Math.round(u * 4) & 1) ? dk(hcol, .12) : 0)); part(g, q => { orb(q, cx + s * (W + 5), 50 + dy, 6, 5, p.tails); box(q, cx + s * (W + 5) - 3, 47 + dy, 3, 1, '#ffffff'); }); }
    if (style === 'bob' || style === 'long') part(g, s => { for (let y = 16; y < (style === 'long' ? 124 : 96); y++) { const w = y < 48 ? 37 * Math.sqrt(1 - ((48 - y) / 34) ** 2) : 37 + (y - 48) * .1 - Math.max(0, y - (style === 'long' ? 116 : 88)) * 1.4; for (let i = -w; i < w; i++) box(s, Math.round(cx + i), y, 1, 1, shadeOf(hcol, glow(i / 40, (y - 50) / 60) + Math.sin(i * .7) * .16, Math.round(cx + i), y)); } });
    if (style === 'pony') { part(g, q => tube(q, cx + W - 2, 22 + dy, .5, 62, t => 5 + Math.sin(t * 2.7) * 7, hcol, 1.35, (t, u) => (Math.round(u * 4) & 1) ? dk(hcol, .12) : 0)); part(g, q => orb(q, cx + W - 1, 24 + dy, 6, 6, p.tie || '#f2c14a')); }
    if (!['shaved', 'bob', 'long'].includes(style) && !p.bald) mass(cx, 47 + dy, W + 4, 30, style === 'recede' || style === 'comb' ? dk(hcol, .06) : hcol);
  }

  shineTo = '#fff3cf';

  /* neck, ears and face */
  const y0 = 27 + dy, half = y => { const t = (y - y0) / (chin - y0); return t < .46 ? W * Math.sqrt(Math.max(0, 1 - Math.pow((.46 - t) / .49, 2))) : W * Math.pow(Math.max(0, 1 - Math.pow((t - .46) / .54, jn)), je); };
  const collarCol = x.collar || p.top === '#5a8fb0' || p.top === '#a8c4e8';
  if (!p.scarf) {
    const nw = girl ? 9 : p.small ? 9 : x.shape === 'thin' || x.shape === 'long' ? 11 : 15; for (let y = 72 + dy; y < sy + 10; y++) { const h = nw + Math.max(0, y - sy + 2) * (collarCol ? .1 : .9); for (let i = -h; i < h; i++) px(cx + i, y, y < chin + 5 - Math.abs(i) * .1 ? dk(S, .28) : tone(S, -i / h * .5 - .1)); }
    if (collarCol) for (const s of [-1, 1]) for (let i = 0; i < 17; i++) b(cx + s * (4 + i) - 1, sy + 14 - i, 3, 6, i % 6 ? lt(top, .3) : top);
    const er = x.ears || 5; for (const s of [-1, 1]) { const ex = cx + s * (W + (er > 5 ? 2 : 0)); oval(g, ex, 58 + dy, er, er + 2, s < 0 ? lt(S, .1) : dk(S, .12)); oval(g, ex + s, 58 + dy, er >> 1, er - 1, mix(dk(S, .22), '#c8504a', .2)); if (x.earring) { oval(g, ex, 67 + dy, 2, 2, '#f2c14a'); b(ex - 2, 69 + dy, 4, 3, '#f2c14a'); oval(g, ex, 74 + dy, 2, 2, '#d8433f'); } if (x.stud) { oval(g, ex, 67 + dy, 2, 2, x.stud); b(ex - 1, 66 + dy, 1, 1, '#ffffff'); } }
  }
  for (let y = y0; y <= chin; y++) { const h = half(y); for (let i = -h; i < h; i++) { const e = i / W, f = (y - 56 - dy) / 46; px(cx + i, y, tone(S, -e * .5 - f * .8 + (Math.abs(e) > .82 ? -.25 : .1) + (hash(cx + i, y) - .5) * .06)); } }
  if (x.shape === 'plump' || x.jowl) for (let i = -13; i <= 15; i++) px(cx + 2 + i, chin - 5 + Math.round((1 - (i / 15) ** 2) * 2), dk(S, .14));
  const blush = (a, c, r) => { for (let j = -r; j <= r; j++) for (let i = -r - 2; i <= r + 2; i++) { const d = Math.hypot(i / (r + 2), j / r); if (d < 1 && (d < .6 || (Math.round(a + i) + c + j & 1)) && Math.abs(a + i - cx) < half(c + j) - 1) px(a + i, c + j, mix(warm, S, d < .6 ? .1 : .4)); } };
  const R = Math.max(3, W * .16 | 0); if (!x.tan) { blush(cx - W * .56, 69 + dy, R); blush(cx + W * .7, 69 + dy, R - 1); } else blush(cx + 4, 64 + dy, 6);
  if (x.freckles) for (const [a, c] of [[-16, 65], [-12, 67], [-18, 69], [-9, 65], [-14, 71], [15, 65], [18, 68], [21, 66], [17, 71]]) px(cx + a, c + dy, dk(mix(S, '#a5502a', .5), .1));
  if (x.mole) oval(g, cx + x.mole[0], x.mole[1] + dy, 1, 1, '#3a2024');
  if (x.dimples) for (const s of [[-9, -1], [18, 1]]) for (let i = 0; i < 4; i++) px(cx + s[0] + s[1] * (i & 1), 74 + i + dy, dk(S, .26));

  /* eyes. Each kind is a width, a height, how far the lid comes down, and which way the corners tip */
  const [ew, eh, lid, tip] = { round: [5, 4, 0, 0], big: [6, 6, 0, 0], almond: [6, 4, 0, -.16], narrow: [6, 3, 1, -.1], droop: [6, 4, 1.4, .24], sleepy: [6, 4, 2.6, .06], happy: [6, 4, 0, 0] }[x.eyes || 'round'], ey = 57 + dy, gap = W > 28 ? 1 : W < 23 ? -1 : 0, iris = x.iris || '#5a3424';
  const eyes = [[cx - 9 - gap, ew, -1], [cx + 14 + gap, ew - 1, 1]], lashes = '#2a1826';
  for (const [a, w, s] of eyes) {
    const shut = mood === 2, smile = x.eyes === 'happy' && mood !== 1;
    if (shut || smile) { for (let i = -w; i <= w; i++) b(a + i, Math.round(ey + (smile ? -2 + (i / w) ** 2 * 3.4 : 2 - (i / w) ** 2 * 2)), 1, 2, lashes); if (smile) for (let i = -w + 1; i < w; i++) px(a + i, ey + 5 - Math.round((i / w) ** 2 * 1.5), dk(S, .18)); }
    else {
      for (let i = -w; i <= w; i++) {
        const q = Math.sqrt(Math.max(0, 1 - (i / (w + .7)) ** 2)), off = Math.round(tip * i * s), t = Math.round(Math.max(-eh * q, -eh + lid)) + off, u = Math.round(eh * q) + off;
        for (let y = t; y <= u; y++) px(a + i, ey + y, y <= t + 1 ? '#d4cad8' : '#fffdf8');
        b(a + i, ey + t - (girl || x.big ? 2 : 1), 1, girl || x.big ? 2 : 1, lashes); if (i > -w && i < w) px(a + i, ey + u + 1, dk(S, .26));
      }
      const ir = eh > 5 ? 4 : 3, t0 = Math.round(-eh + lid); for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) if (Math.hypot(i, j) <= ir + .2 && j >= t0 && Math.abs(j) <= eh - (eh < 4 ? 0 : 1)) px(a + 1 + i, ey + j, Math.hypot(i, j) < ir * .48 ? '#170d18' : j > 0 ? lt(iris, .3) : j < -1 ? dk(iris, .4) : iris); b(a - 1, ey + Math.max(t0 + 1, -2), 2, 2, '#ffffff'); if (eh > 3) px(a + 3, ey + 2, '#ffffff');
      if (x.lash) { const o = a + s * w, y = ey - eh + 2 + Math.round(tip * w); for (let k = 0; k < 3; k++) b(o + s * k, y - k + 1, 2, 1, lashes); px(a + s * (w - 2), ey - eh - 2, lashes); }
      if (lid > 1) for (let i = -w; i <= w; i++) px(a + i, ey - eh + Math.round(tip * i * s) - 1, dk(S, .2));
    }
    if (x.bags || x.old) { for (let i = -w + 1; i < w; i++) px(a + i, ey + eh + 3 + Math.round((1 - (i / w) ** 2) * 1.4), dk(S, .18)); if (x.old) for (let i = -w + 3; i < w - 2; i++) px(a + i, ey + eh + 6, dk(S, .12)); }
    // brows: thickness, height, how much they bend, and how much the inner end drops
    const [bt, by, bend, inner] = { thin: [1, 11, 2.4, 0], arch: [2, 12, 4, -.6], flat: [2, 10, .8, 0], thick: [3, 11, 2, .5], bushy: [4, 11, 2.4, 0], frown: [3, 9, 1.4, 2.4], raised: [2, s > 0 ? 15 : 11, s > 0 ? 4 : 1.6, 0], worry: [2, 12, 1.4, -3] }[x.brow || 'flat'], bc = p.scarf ? (x.old ? '#a59ca8' : '#3f2c2a') : p.old || x.old ? lt(hair || '#a8a2b0', .12) : dk(H, .05);
    for (let i = -w - 1; i <= w + 1; i++) { const v = i / (w + 1), Y = ey - by - (eh > 5 ? 2 : 0) + bend * v * v + inner * (-s * v + 1) * .5, th = Math.max(1, Math.round(bt * (1 - Math.max(0, s * v) * .45))); b(a + i, Math.round(Y), 1, th, bc); if (bt > 3 && i % 3 === 0) { px(a + i, Math.round(Y) - 1, lt(bc, .2)); px(a + i + 1, Math.round(Y) + th, bc); } }
  }
  if (x.old) { for (const [a, d] of [[-W + 5, -1], [W - 3, 1]]) for (let k = -1; k < 2; k++) for (let i = 0; i < 4; i++) px(cx + a + i * d, ey + k * 3 + k * i * .5, dk(S, .2)); if (!p.scarf) for (const y of [39, 43]) for (let i = -10; i < 14; i++) px(cx + 2 + i, y + dy + Math.round(Math.sin(i / 6)), dk(S, .13)); for (const [a, d] of [[-10, -1], [18, 1]]) for (let i = 0; i < 9; i++) if (Math.abs(a + d * i * .5) < half(69 + i + dy) - 3) px(cx + a + d * i * .5, 69 + i + dy, dk(S, .18)); }
  if (x.bindi) { oval(g, cx + 3, 46 + dy, 2, 2, '#c8203c'); }

  /* nose */
  const nx = cx + 4, ny = 67 + dy, bridge = (h, w) => { for (let i = 0; i < h; i++) { px(nx + 2 + i * w, ny - h + i, dk(S, .14)); px(nx + 3 + i * w, ny - h + i, dk(S, .08)); px(nx - 1, ny - h + i, lt(S, .22)); } }, ball2 = (r, q, c) => { for (let j = -q; j <= q; j++) { const w = r * Math.sqrt(1 - (j / (q + .4)) ** 2); for (let i = -w; i < w; i++) px(nx + i, ny + j, shadeOf(c, glow(i / r, j / q) - .06, Math.round(nx + i), ny + j)); } }, holes = d => { b(nx - d, ny + 3, 2, 1, dk(S, .46)); b(nx + d - 1, ny + 3, 2, 1, dk(S, .46)); };
  switch (x.nose || 'small') {
    case 'small': bridge(5, 0); b(nx - 3, ny + 2, 6, 1, dk(S, .34)); b(nx - 2, ny - 1, 2, 2, lt(S, .4)); break;
    case 'button': ball2(4, 3, mix(S, '#ef6a5a', .16)); b(nx - 3, ny + 4, 6, 1, dk(S, .3)); break;
    case 'broad': bridge(5, 0); ball2(5, 4, S); for (const d of [-6, 5]) { oval(g, nx + d, ny + 1, 2, 2, d < 0 ? lt(S, .06) : dk(S, .14)); } holes(4); b(nx - 5, ny + 4, 11, 1, dk(S, .3)); break;
    case 'bulb': bridge(6, 0); ball2(6, 5, mix(S, '#e8503e', .24)); for (const d of [-6, 6]) oval(g, nx + d, ny + 2, 2, 2, mix(S, '#d8503e', .2)); b(nx - 4, ny + 6, 9, 1, dk(S, .3)); break;
    case 'long': bridge(12, .08); ball2(4, 3, S); holes(3); b(nx - 4, ny + 4, 9, 1, dk(S, .3)); break;
    case 'hook': bridge(11, .1); for (let i = 0; i < 5; i++) px(nx + 4, ny - 9 + i, dk(S, .22)); ball2(4, 4, mix(S, '#d8604a', .16)); b(nx - 1, ny + 4, 5, 2, dk(S, .18)); holes(4); break;
  }
  if (x.ring) b(nx + 5, ny + 1, 2, 2, '#ffd75a');
  if (x.plaster) { for (let i = -7; i < 8; i++) b(nx + i, ny - 7 + Math.round(i * -.2), 1, 5, Math.abs(i) < 3 ? '#fbe8d0' : '#e8b48a'); b(nx - 1, ny - 5, 1, 1, '#c98a5e'); b(nx + 1, ny - 5, 1, 1, '#c98a5e'); }

  /* beard, then the mouth on top of it */
  const my = (x.shape === 'long' ? 78 : x.shape === 'kid' ? 73 : 77) + dy, bc = x.beardCol || hcol, hairy = (a, y, n = 0) => px(a, y, shadeOf(bc, glow((a - cx) / (W + 4), (y - my) / 22) + (hash(Math.round(a) >> 1, y >> 2) - .5) * .6 + n, Math.round(a), Math.round(y)));
  shineTo = x.old || p.old ? '#ffffff' : mix(bc, '#c87a52', .5);
  if (x.beard === 'full' || x.beard === 'trim') { const ext = x.beard === 'full' ? 9 : 2; for (let y = 58 + dy; y < chin + ext; y++) { const h = y < chin - 8 ? half(y) + (ext > 5 ? Math.min(3, (y - 58 - dy) / 6) : 0) : Math.max(half(Math.min(chin, y - ext * .6)), (half(chin - 8) + 3) * Math.sqrt(Math.max(0, 1 - ((y - chin + 8) / (ext + 8.5)) ** 2))); for (let i = -h; i < h; i++) { const e = Math.abs(i - 2) / W; if (y > my - 6 + 5 * (1 - e * e) - Math.pow(e, 3.4) * 24 && !(((i - 4) / 9) ** 2 + ((y - my - 1) / 4.6) ** 2 < 1)) hairy(cx + i, y); } } }
  if (x.beard === 'goatee') for (let y = my + 4; y < chin + 9; y++) { const h = 9 * Math.sqrt(Math.max(0, 1 - ((y - my - 6) / (chin + 9 - my - 5)) ** 2)); for (let i = -h; i < h; i++) hairy(cx + 3 + i, y); }
  if (x.beard === 'wisp') for (let k = 0; k < 7; k++) for (let i = 0; i < 13 - Math.abs(k - 3) * 2; i++) hairy(cx + k + Math.sin(i / 4) * 1.4, chin - 6 + i, .1);
  if (x.beard === 'chin') for (let i = 0; i < 70; i++) { const a = hash(i, 5) * 26 - 11, c = my + 5 + hash(i, 6) * 9; if (c < chin - 1) px(cx + a, c, mix(S, H, .55)); }
  if (x.cleft) b(cx + 3, chin - 5, 1, 4, dk(S, .22));
  const lip = x.lips || dk(mix(S, '#b0403a', .4), .16), M = cx + 4, line = parseInt(S.slice(1, 3), 16) < 130 ? '#1c0a12' : dk(S, .56), teeth = (w, h, o = {}) => { for (let i = -w; i <= w; i++) { const q = 1 - (i / (w + .6)) ** 2, t = my - 2 + Math.round(-q * .6 + (i / w) ** 2 * -1.4), u = my - 1 + Math.round(q * h); b(M + i, t - 1, 1, 1, line); if (u > t) { b(M + i, t, 1, u - t + 1, '#5a1c28'); b(M + i, t, 1, Math.min(u - t + 1, o.t || 3), i % 4 === 0 && o.braces ? '#c4ccd8' : '#fffaf2'); } b(M + i, u + 1, 1, girl ? 2 : 1, girl ? lip : dk(S, .4)); } if (o.gap) b(M - 1, my - 2, 3, 3, '#5a1c28'); if (o.braces) for (let i = -w + 2; i < w - 1; i += 3) b(M + i, my - 1, 2, 2, '#8a9ab4'); };
  if (mood === 1) { const w = W > 28 ? 9 : p.small ? 6 : 7; teeth(w, p.small ? 5 : 6, { t: 2, gap: x.mouth === 'gap', braces: x.mouth === 'braces' }); oval(g, M, my + (p.small ? 3 : 4), w - 3, 1, '#e0707a'); }
  else switch (x.mouth || 'smile') {
    case 'grin': teeth(W > 28 ? 10 : 8, 4); break;
    case 'gap': teeth(8, 4, { gap: 1 }); break;
    case 'braces': teeth(7, 3, { braces: 1 }); break;
    case 'open': oval(g, M, my + 1, 4, 4, '#5a1c28'); oval(g, M, my + 3, 2, 1, '#e0707a'); b(M - 2, my - 2, 5, 1, '#fffaf2'); break;
    case 'tongue': b(M - 1, my + 1, 6, 6, line); b(M, my + 1, 4, 5, '#f07a86'); b(M + 2, my + 2, 1, 2, '#c84a5e'); for (let i = -8; i <= 8; i++) b(M + i, my + Math.round(1.6 - (i / 8) ** 2 * 3.4), 1, 2, line); break;
    default: { const [w, up, side] = { smile: [8, 3.4, 0], soft: [6, 1.8, 0], smirk: [8, 2, 2.4], flat: [7, -.6, 0], wobble: [7, 0, 0] }[x.mouth || 'smile']; for (let i = -w; i <= w; i++) { const y = Math.round(my + up * (1 - (i / w) ** 2) - side * Math.max(0, i / w) + (x.mouth === 'wobble' ? Math.sin(i * 1.1) : 0) - 1); if (girl && Math.abs(i) < w - 2) { b(M + i, y - 1, 1, 1, lip); b(M + i, y + 1, 1, Math.abs(i) < w - 4 ? 3 : 2, lt(lip, .16)); if (i === -2 || i === -1) px(M + i, y + 2, lt(lip, .5)); } b(M + i, y, 1, 1, girl ? dk(lip, .3) : line); } if (!girl && !x.beard) b(M - 3, my + 5, 7, 1, dk(S, .16)); }
  }
  const T = x.tache, ty = my - 5, tw = W > 28 ? 14 : 12; if (T) part(g, s => { const put = (i, y, h) => { for (let k = 0; k < h; k++) box(s, Math.round(M + i), Math.round(y + k), 1, 1, shadeOf(bc, .3 - k / h * .7 + (hash(i + 40 | 0, 7) - .5) * .5, i + 60 | 0, k)); }; for (let i = -tw; i <= tw; i++) { const e = Math.abs(i) / tw; if (T === 'thin') { if (e < .8) put(i, ty + 1 + e * e * 2, 2); } else if (T === 'chevron') { if (e < .84) put(i, ty - 1 + e * e * 4, 4 - e); } else if (T === 'walrus') put(i, ty - 1 + e * e * 4 - (i === 0 ? -1 : 0), 6 - e * 3); else put(i, ty + (e < .6 ? e * 4 : 2.4 - (e - .6) * 17), 5 - e * 3); } }, .5);

  shineTo = '#fff3cf';

  /* glasses */
  if (specs) {
    const c = specs, lens = x.lens || 'square'; for (const [a, w, s] of eyes) {
      const r = w + 4, h = lens === 'slim' ? 5 : lens === 'round' ? r : 8; for (let j = -h - 1; j <= h + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = lens === 'round' ? Math.hypot(i / r, j / h) : Math.max(Math.abs(i) / r, Math.abs(j) / h, (Math.abs(i) / r + Math.abs(j) / h) * .55), rim = 1 / (lens === 'round' && c === '#c9a24a' ? 7 : 4.4); if (d <= 1 && d > 1 - rim) px(a + i, ey + j, j < 0 && i < 0 ? lt(c, .25) : c); else if (d <= 1 - rim && (i - j === -2 || i - j === -3) && j < -1) px(a + i, ey + j, '#ffffffbb');
      } if (lens === 'cat') for (let k = 0; k < 4; k++) b(a + s * (r - 1) + s * k - 1, ey - h - k + 1, 3, 3, c);
    } const l = eyes[0], q = eyes[1]; b(l[0] + l[1] + 4, ey - 2, q[0] - q[1] - l[0] - l[1] - 7, 2, c); if (!p.scarf) { b(cx - W, ey - 3, l[0] - l[1] - 4 - cx + W, 2, c); b(q[0] + q[1] + 4, ey - 3, Math.max(0, cx + W - q[0] - q[1] - 4), 2, c); }
  }
  if (x.sweat) part(g, (s, q) => { q(cx + W - 4, 36, 2, 3, '#a9e0f4'); oval(s, cx + W - 3, 41, 2, 3, '#7fc8ec'); q(cx + W - 4, 40, 1, 2, '#ffffff'); }, .4);

  /* hair in front, scarves and hats */
  shineTo = p.old || x.old ? '#ffffff' : mix(hcol, '#c87a52', .62);
  if (p.scarf) {
    const c = p.scarf, f = p.fold;
    for (let y = 12; y < 122; y++) {
      const O = W + 9, out = y < 50 ? O * Math.sqrt(1 - ((50 - y) / 39) ** 2) : y < 84 ? O - (y - 50) * .06 : O - 2 + Math.pow((y - 84) / 38, .8) * 17 - Math.max(0, y - 108) * 1.7;
      for (let i = -out; i < out; i++) {
        const e = (i - 1) / (W - 1), q = (y - 58) / (y < 58 ? 27 : chin - 57.5); if (y < 58 ? e * e + q * q < 1 : Math.abs(i - 1) < half(y) - .6 && y < chin) continue;           // the opening for the face
        const d = Math.hypot(i - 4, (y - 62) * .92), wrap = y > 80 ? Math.sin(d * .62 + i * .05) : Math.sin(Math.atan2(y - 60, i) * 5 + d * .16) * .5, v = -i / 34 * .55 - (y - 46) / 85 + wrap * .5;
        px(cx + i, y, d % 10 < 1.1 && y > 82 ? f : tone(c, v));
      }
    }
    for (let a = 3.5; a < 6; a += .02) { const X = cx + 1 + Math.cos(a) * W, Y = 58 + Math.sin(a) * 27.5; b(X | 0, Y | 0, 2, 3, f); px(X, Y - 1, lt(c, .4)); }
    for (let i = 0; i < 40; i++) { const X = cx - 24 + i * 1.3, Y = 88 + Math.sin(i / 40 * 3.1) * 9; b(X | 0, Y | 0, 2, 2, i % 9 ? f : dk(f, .15)); } oval(g, cx + 25, 90, 2, 2, '#f6d88a');
  } else if (p.bald) { for (const s of [-1, 1]) for (const [a, c, r] of [[W, 48, 6], [W + 1, 55, 5], [W - 2, 41, 5]]) part(g, q => orb(q, cx + s * a, c, r - 1, r, hcol), .5); oval(g, cx - 9, 35, 8, 3, lt(S, .5)); oval(g, cx + 5, 33, 2, 1, lt(S, .4)); }
  else if (p.helmet) {
    const c = p.helmet; for (let y = 6; y < 46; y++) { const w = 35 * Math.sqrt(1 - ((44 - y) / 40) ** 2); for (let i = -w; i < w; i++) px(cx + i, y, Math.abs(i - 1) < 4 ? tone('#ffffff', -y / 60 + .3) : tone(c, -i / 35 * .6 - (y - 24) / 26)); } for (const s of [-1, 1]) for (let y = 44; y < 68; y++) b(cx + s * 30 - 4 + (s < 0 ? 0 : 1), y, 8 - (y - 44 >> 3), 1, tone(c, s < 0 ? .3 : -.5));
    b(cx - 34, 40, 68, 6, dk(c, .3)); b(cx - 34, 40, 68, 1, lt(c, .3)); oval(g, cx - 16, 18, 7, 4, lt(c, .6)); for (let i = 0; i < 24; i++) { b(cx - 27 + i, 68 + (i * .85 | 0), 2, 2, '#33283f'); b(cx + 27 - i, 68 + (i * .85 | 0), 2, 2, '#33283f'); }
  } else {
    const cap = (line, side) => { const Q = W + 4; for (let i = -Q; i <= Q; i++) { const y2 = Math.min(line(i), side || 99), t = 17 + 31 - 31 * Math.sqrt(Math.max(0, 1 - (i / (Q + 1)) ** 2)); for (let y = t; y < y2; y++) { const n = hash((i + 40) >> 1, 9), v = glow(i / Q * .9, (y - 44) / 30) + (n - .5) * .6 + (Math.abs(y - 25 - i * i * .012) < 1.6 ? .35 : 0); px(cx + i, y + dy, shadeOf(hcol, v, Math.round(cx + i), Math.round(y))); } if (side && Math.abs(i) > Q - 5) for (let y = 38; y < side; y++) px(cx + i, y + dy, shadeOf(hcol, -i / 60, Math.round(cx + i), y)); } };
    switch (style) {
      case 'bun': cap(i => 35 + Math.abs(i + 4) * .5 - (Math.abs(i + 4) < 2 ? 4 : 0), 52); break;
      case 'tails': cap(i => 44 - Math.abs((i + 34) % 11 - 5) * .7 + (Math.abs(i) > W - 5 ? 9 : 0), 60); break;
      case 'crop': cap(i => 34 + (i * i) * .008, 50); break;
      case 'recede': cap(i => 24 + Math.pow(Math.abs(i) / W, 3) * 24 - (Math.abs(i) < 8 ? -3 : 0), 56); break;
      case 'comb': cap(i => 20 + Math.pow(Math.abs(i) / W, 5) * 28, 56); for (let k = 0; k < 5; k++) for (let i = -W + 3; i < W - 6; i++) if ((i + k * 7) % 9) px(cx + i, 27 + k * 2.4 + (i / W) ** 2 * 5 - i * .06 + dy, k % 2 ? hcol : dk(hcol, .2)); break;
      case 'shaved': for (let i = -W - 1; i <= W + 1; i++) for (let y = 24 + (i / W) ** 2 * 12; y < 46 + (Math.abs(i) > W - 5 ? 14 : -10 + (i / W) ** 2 * 10); y++) if (hash(cx + i, y | 0) > .34 && Math.abs(i) < half(y + dy) + 1) px(cx + i, y + dy, mix(S, H, .34)); oval(g, cx - 8, 34, 7, 3, lt(S, .34)); break;
      case 'quiff': cap(i => 34 + (i > 14 ? 2 : 0) + Math.abs(i) * .08, 56); for (const [a, y, n, l, r, c] of [[-27, 45, -1.35, 26, 6, .9], [-22, 36, -1.1, 34, 8, 1.1], [-14, 33, -.95, 38, 8, 1], [-4, 32, -.7, 34, 8, .9], [8, 32, -.45, 26, 7, .9]]) lock(cx + a, y, n, l, r, c); break;
      case 'messy': cap(i => 34 + ((i + 40) % 9 > 5 ? 3 : 0), 58); for (const [a, y, n, l, r, c] of [[-22, 30, -2.6, 16, 7, .8], [-14, 22, -2.2, 17, 7, .8], [-2, 20, -1.9, 17, 7, .8], [12, 21, -.9, 16, 7, .8], [22, 29, -.4, 15, 7, .8], [-24, 30, 1.9, 22, 7, -.6], [-13, 26, 2, 23, 8, -.9], [0, 25, 1.9, 22, 8, -.8], [12, 25, 1.1, 22, 8, .5], [24, 30, 1.2, 22, 7, .3]]) tuft(cx + a, y, n, l, r, c); break;
      case 'spiky': cap(i => 36 + ((i + 33) % 9 > 5 ? 4 : 0) - Math.abs(i) * .1, 54); if (!p.cap) for (const [a, y, n, l] of [[-24, 34, -2.7, 13], [-19, 28, -2.35, 16], [-9, 24, -1.95, 18], [2, 23, -1.5, 19], [12, 24, -1.1, 18], [21, 29, -.7, 15], [26, 35, -.4, 12]]) tuft(cx + a, y, n, l, 8, 0); break;
      case 'curly': cap(i => 34, 50); if (p.cap) for (const [a, c] of [[-W - 1, 48], [-W - 2, 56], [W + 1, 48], [W + 2, 56], [-W + 5, 43], [W - 5, 43]]) curl(cx + a, c, 5); else for (const [a, c, r] of [[-26, 48, 6], [27, 48, 6], [-29, 38, 7], [30, 38, 7], [-24, 27, 8], [25, 27, 8], [-13, 19, 8], [14, 19, 8], [0, 16, 8], [-16, 33, 7], [-5, 30, 7], [6, 31, 7], [17, 33, 7], [-9, 25, 6], [10, 25, 6]]) curl(cx + a, c, r); break;
      case 'pony': cap(i => 34 + Math.abs(i + 4) * .5 - (Math.abs(i + 4) < 2 ? 4 : 0), 54); break;
      case 'long': case 'bob': cap(i => 36 + (i < -8 ? 16 - (i + 30) * .5 : (i + 8) * .26), 0); lock(cx - 6, 22, 2.5, 40, 8, -.95); lock(cx - 6, 21, .5, 44, 8, 1); for (const s of [-1, 1]) part(g, q => tube(q, cx + s * (W + 4), 42, 1.57, 50, t => 5 + Math.sin(t * 3) * 2, hcol, s * .5, (t, u) => Math.abs(u) < .14 ? lt(hcol, .2) : 0), .6); break;
      default: cap(i => 36 + (i < -4 ? (i + 30) * .2 : 5 - (i + 4) * .2) + ((i + 40) % 7 > 4 ? 2 : 0), 57);
    }
    shineTo = '#fff3cf';
    if (p.songkok) { const c = p.songkok; for (let y = 5; y < 37; y++) { const w = 24 + (y - 5) * .2; for (let i = -w; i < w; i++) px(cx + i, y, y < 9 ? lt(c, .24) : tone(c, -i / 30 + Math.sin(i * .5) * .12)); } b(cx - 30, 34, 60, 3, lt(c, .16)); oval(g, cx, 6, 23, 3, lt(c, .32)); }
    if (p.cap) { const c = p.cap; for (let y = 7; y < 40; y++) { const w = 31 * Math.sqrt(1 - ((40 - y) / 35) ** 2); for (let i = -w; i < w; i++) px(cx + i, y + dy, i % 15 === 0 ? dk(c, .22) : tone(c, -i / 34 * .5 - (y - 24) / 30)); } for (let i = -30; i < 38; i++) { const h = Math.round(7 * Math.sqrt(1 - ((i - 4) / 35) ** 2)); b(cx + i, 37 + dy, 1, h + 2, i < 0 ? c : dk(c, .16)); b(cx + i, 37 + dy, 1, 1, lt(c, .4)); b(cx + i, 38 + h + dy, 1, 1, dk(c, .4)); } oval(g, cx, 7 + dy, 3, 2, lt(c, .3)); }
    if (p.hat) { const c = p.hat; for (let y = 1; y < 32; y++) { const w = Math.min(29, 15 + y * 1.1); for (let i = -w; i < w; i++) px(cx + i, y, (i + y) % 5 === 0 || (i - y + 60) % 5 === 0 ? dk(c, .16) : tone(c, -i / 30 * .6 - (y - 14) / 40)); } b(cx - 30, 25, 60, 6, '#a5483e'); b(cx - 30, 25, 60, 1, '#d87a6a'); for (let j = -9; j <= 9; j++) { const w = 57 * Math.sqrt(1 - (j / 9.5) ** 2); for (let i = -w; i < w; i++) if (j > -2 || Math.abs(i) > 29) px(cx + i, 35 + j, j > 5 ? dk(c, .32) : (i + j * 3) % 6 === 0 ? dk(c, .18) : tone(c, -i / 57 * .6 - j / 14)); } }
    if (p.band) { for (let i = -27; i < 27; i++) for (let y = 0; y < 8; y++) px(cx + i, 36 + y + Math.round((i / 27) ** 2 * 3), y ? tone(p.band, -i / 30) : '#fff'); }
  }
  shineTo = '#fff3cf';
  if (p.towel) { for (let y = sy + 2; y < FH; y++) { const w = 15; for (let i = 0; i < w; i++) px(cx + 24 + i + (y - sy) * .1, y, y % 11 < 2 && y > sy + 12 ? '#d8433f' : tone('#fffaf0', .3 - i / 14 + Math.sin(y * .5) * .1)); } }
  return finish(g, .1, .16);
}

// Oyen and Comel get portraits too, of course
function catFace(c, d, mood, iris = '#3f9a3e') {
  const g = sheet(FW, FH), px = (a, y, col) => box(g, Math.round(a), Math.round(y), 1, 1, col), cx = 62, cream = '#fdeed8', at = (col, v, x, y) => shadeOf(col, v, Math.round(x), Math.round(y));
  // chest, shoulders and front legs
  for (let y = 88; y < FH; y++) { const h = 25 + Math.sqrt(y - 88) * 3.6; for (let i = -h; i < h; i++) { const e = Math.abs(i), bib = e < 19 - (y - 90) * .28 + (y % 6 < 3 ? 1.5 : 0), band = !bib && (y + e * .5) % 14 < 4.5 && e > 20; px(cx + i, y, y < 95 ? dk(bib ? cream : c, .22) : at(bib ? cream : band ? d : c, glow(i / h, (y - 112) / 46), cx + i, y)); } } for (const s of [-1, 1]) for (let y = 108; y < FH; y++) px(cx + s * (17 + (y - 108) * .06), y, dk(d, .35));
  // ears
  for (const s of [-1, 1]) for (let j = 0; j < 36; j++) { const h = 1.5 + j * .46, m = cx + s * (38 - j * .22); for (let i = -h; i < h; i++) { const e = s * i; px(m + i, 6 + j, Math.abs(i) < h - 4 && j > 7 ? j < 14 || e > h - 7 ? '#d88a88' : '#f6bcb4' : at(c, e < 0 ? .1 : .3, m + i, j)); } if (j > 22) for (let k = 0; k < 4; k++) px(m - s * (k + 2), 6 + j - k, cream); }
  // a wide head with soft cheeks
  for (let y = 25; y < 97; y++) { const t = y < 60 ? (60 - y) / 36 : (y - 60) / 37.5, h = 50 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), .5); for (let i = -h; i < h; i++) {
    const e = Math.abs(i), muzzle = (i / 24) ** 2 + ((y - 84) / 15) ** 2 < 1 || e < 5 && y > 62 && y < 76, top = y < 47 && (e < 3 || Math.abs(e - 11) < 2.4 && y < 44 || Math.abs(e - 20) < 2 && y < 38), side = e > 31 && [58, 68, 78].some(q => Math.abs(y - q - (e - 31) * .16) < 2.4 - (43 - Math.min(43, e)) * .1);
    px(cx + i, y, at(muzzle ? cream : top || side ? d : c, glow(i / 54, (y - 60) / 44) + (muzzle ? .1 : 0), cx + i, y)); } }
  for (const s of [-1, 1]) {
    const a = cx + s * 22, y0 = 63; if (mood >= 2) for (let i = -10; i <= 10; i++) box(g, a + i, Math.round(y0 - 3 + (i / 10) ** 2 * 5), 1, 3, '#2a1826');
    else { for (let j = -11; j <= 10; j++) { const w = 11.4 * Math.sqrt(1 - (j / 11.6) ** 2); for (let i = -w; i < w; i++) { const e = Math.hypot(i / 11.4, j / 11.6), pupil = Math.hypot(i / 5.6, j / 8.4) < 1; px(a + i, y0 + j, j < -7 || e > .88 ? '#20121e' : pupil ? '#140c16' : j < -2 ? dk(iris, .34) : j < 4 ? iris : lt(iris, .42)); } } box(g, a - 5, y0 - 7, 5, 5, '#ffffff'); box(g, a + 3, y0 + 4, 2, 2, '#ffffff'); for (let k = 0; k < 4; k++) box(g, a + s * (9 + k), y0 - 7 - k, 3, 2, '#20121e'); }
    for (const [y, q] of [[79, -.1], [84, .04], [89, .18]]) for (let i = 0; i < 25; i++) px(a + s * (14 + i), y + q * i, i % 9 ? '#fffaf0' : '#e4d8cc');
    for (const [q, r] of [[11, 82], [15, 85], [12, 88]]) px(cx + s * q, r, '#b88a6a'); oval(g, cx + s * 33, 80, 4, 2, mix(c, '#f07a6a', .45));
  }
  for (let j = 0; j < 6; j++) box(g, cx - 6 + j, 74 + j, 12 - j * 2, 1, j < 2 ? '#f6a8a4' : '#e07a7e'); box(g, cx, 80, 1, 4, '#6b3430');
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) box(g, cx + s * i, 83 + Math.round(Math.sin(i / 10 * 3.14) * 3), 1, 2, '#6b3430'); if (mood === 1) { oval(g, cx, 90, 5, 4, '#5a1c28'); oval(g, cx, 92, 3, 2, '#f08a90'); }
  for (let i = -26; i < 26; i++) box(g, cx + i, Math.round(98 + 5 - (i / 26) ** 2 * 5), 1, 5, i % 7 ? '#d8433f' : '#b02a34'); oval(g, cx, 109, 6, 6, '#c8901e'); oval(g, cx, 109, 5, 5, '#f6c94e'); oval(g, cx - 2, 107, 2, 2, '#fff0b0'); box(g, cx - 3, 110, 7, 1, '#8a5a20'); box(g, cx, 111, 1, 3, '#8a5a20');
  return finish(g, .08, .14, .84);
}
// The tiny people on the street borrow the same features
for (const id in FACES) if (LOOKS[id]) LOOKS[id].face = FACES[id];

const faceCache = {};
function faceFor(id, mood) {
  const key = id + mood; if (faceCache[key]) return faceCache[key];
  return faceCache[key] = id === 'cat' ? catFace('#f2a146', '#c8702c', mood) : id === 'comel' ? catFace('#b8b4c4', '#7f7a94', mood, '#c8a02e') : LOOKS[id] ? portrait(id, mood) : null;
}

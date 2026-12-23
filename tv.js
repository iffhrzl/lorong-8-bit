// Nek Som's TV. Every channel is a little show drawn in code: draw(g, t) paints one picture at t seconds.

const TW = 184, TH = 116;          // the size of the picture
const face2 = (g, id, x, y, mood) => g.drawImage(faceFor(id, mood), x, y);
const small = {}, tvPerson = (id, dir, f) => small[id + dir + f] ||= person(dir, f, LOOKS[id]);
const twice = (g, im, x, y, flip, k = 2) => { g.save(); g.translate(Math.round(x) + (flip ? im.width * k : 0), Math.round(y)); g.scale(flip ? -k : k, k); g.drawImage(im, 0, 0); g.restore(); };
const banner = (g, text, c, ink = '#ffffff') => { box(g, 0, TH - 13, TW, 13, OUT); box(g, 0, TH - 12, TW, 12, c); box(g, 0, TH - 12, TW, 1, lt(c, .4)); sign(g, text, TW / 2, TH - 9, ink); };
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- Bola ---------- */

// Where the ball goes in one round: x, y, and the second it gets there. The last one is the goal.
const PASSES = [[30, 74, 0], [62, 92, 1.1], [84, 62, 2.2], [112, 86, 3.4], [136, 66, 4.5], [148, 78, 5.3], [175, 60, 6]];
const REDS = [[30, 74], [62, 92], [84, 62], [112, 86], [136, 66], [54, 60]], BLUES = [[48, 82], [76, 78], [100, 70], [124, 92], [150, 84], [166, 66]], ROUND = 11;
function footballer(g, x, y, c, run, kick, flip) {
  x = Math.round(x); y = Math.round(y); g.fillStyle = '#1c4a2a66'; g.fillRect(x - 3, y, 7, 1); const s = flip ? -1 : 1, l = run % 2;
  box(g, x - 2, y - 12, 4, 4, '#c98a5e'); box(g, x - 2, y - 13, 4, 2, '#2b1d28'); box(g, x - 3, y - 8, 6, 5, c); box(g, x - 3, y - 8, 1, 5, lt(c, .4)); box(g, x - 2, y - 3, 4, 1, '#ffffff'); box(g, x - 2 - l * s, y - 2, 2, 2, '#33283f'); box(g, x + 1 + (kick ? 2 : l) * s, y - 2 - (kick ? 1 : 0), 2, 2, '#33283f');
}
function bola(g, t) {
  const q = t % ROUND, n = t / ROUND | 0, goal = q > 6 && q < 9.6, shake = goal && q < 6.4 ? Math.round(Math.sin(t * 60)) : 0;
  // the stands, full of people who jump when it goes in
  box(g, 0, 0, TW, 32, '#4a4a6e'); for (let r = 0; r < 4; r++) for (let i = 0; i < 38; i++) { const up = goal ? Math.round(Math.abs(Math.sin(t * 9 + i * 1.7 + r)) * 3) : Math.round(hash(i, r + (t * 2 | 0)) * .6); box(g, i * 5 + r % 2 * 2, 4 + r * 7 - up, 3, 3, ['#e8b78a', '#a5683f', '#c98a5e'][(i + r) % 3]); box(g, i * 5 + r % 2 * 2 - 1, 7 + r * 7 - up, 5, 4, ['#d8433f', '#d8433f', '#fbf3e4', '#4a86c8', '#f2c14a'][(i * 3 + r) % 5]); }
  box(g, 0, 32, TW, 8, '#33405e'); ['KOPI UNCLE', 'KEDAI KEK', 'CENDOL'].forEach((s, i) => sign(g, s, [32, 94, 154][i], 33, ['#ffd75a', '#f8b8c8', '#ffffff'][i]));
  for (let i = 0; i < 10; i++) box(g, i * 19, 40, 19, TH - 40, i % 2 ? '#5fa84a' : '#6cb856'); box(g, 0, 44, TW, 1, '#ffffff'); box(g, 0, TH - 4, TW, 1, '#ffffff'); box(g, 91, 44, 1, 70, '#ffffff'); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; box(g, Math.round(91 + Math.cos(a) * 20), Math.round(78 + Math.sin(a) * 13), 1, 1, '#ffffff'); }
  box(g, 150, 56, 1, 42, '#ffffff'); box(g, 150, 56, 34, 1, '#ffffff'); box(g, 150, 98, 34, 1, '#ffffff'); for (let x = 174; x < 184; x += 3) box(g, x, 50, 1, 36, '#ffffff66'); for (let y = 52; y < 86; y += 4) box(g, 172, y, 12, 1, '#ffffff66'); box(g, 171 + shake, 49, 2, 38, '#ffffff'); box(g, 171, 49, 13, 2, '#ffffff');
  let k = PASSES.findIndex(p => p[2] > q); if (k < 0) k = PASSES.length - 1; const [x0, y0, t0] = PASSES[Math.max(0, k - 1)], [x1, y1, t1] = PASSES[k], u = Math.min(1, Math.max(0, (q - t0) / (t1 - t0 || 1))), bx = lerp(x0, x1, u), by = lerp(y0, y1, u), hop = Math.sin(u * Math.PI) * (k === 6 ? 5 : k % 2 ? 9 : 3);
  const run = (list, c, flip) => list.map(([x, y], i) => { const near = !goal && Math.hypot(x - bx, y - by) < 30, X = goal ? lerp(x, c === '#d8433f' ? 120 + i * 9 : x, Math.min(1, (q - 6) / 2)) : x + Math.sin(t * .8 + i * 2) * 5 + (near ? (bx - x) * .2 : 0), Y = goal && c === '#d8433f' ? lerp(y, 96 + i % 2 * 8, Math.min(1, (q - 6) / 2)) - Math.abs(Math.sin(t * 8 + i)) * 4 : y + Math.cos(t * .7 + i * 3) * 3; return { y: Y, go: () => footballer(g, X, Y, c, Math.floor(t * 6 + i), near && Math.hypot(x - bx, y - by) < 7, flip) }; });
  [...run(REDS, '#d8433f'), ...run(BLUES, '#4a86c8', 1), { y: 74, go: () => footballer(g, 168, 72 + Math.sin(t * 2) * 5 + (q > 5.3 && q < 7 ? 8 : 0), '#f2c14a', Math.floor(t * 4), 0, 1) }].sort((a, b) => a.y - b.y).forEach(p => p.go());
  if (!goal) { g.fillStyle = '#1c4a2a66'; g.fillRect(Math.round(bx) - 1, Math.round(by), 4, 1); } box(g, Math.round(goal ? 176 : bx) - 1, Math.round(goal ? 82 : by - hop) - 3, 4, 4, OUT); box(g, Math.round(goal ? 176 : bx), Math.round(goal ? 82 : by - hop) - 2, 2, 2, '#ffffff');
  const red = n + (q > 6 ? 1 : 0), sec = t * 7 | 0; box(g, 4, 4, 82, 12, OUT); box(g, 5, 5, 26, 10, '#d8433f'); box(g, 31, 5, 24, 10, '#fbf3e4'); box(g, 55, 5, 30, 10, '#4a86c8'); sign(g, 'L.7', 18, 7, '#ffffff'); sign(g, `${red % 10}-${(n / 2 | 0) % 10}`, 43, 7, OUT); sign(g, 'L.8', 70, 7, '#ffffff'); box(g, 88, 4, 34, 12, OUT); sign(g, `${String(sec / 60 % 90 | 0).padStart(2, '0')}.${String(sec % 60).padStart(2, '0')}`, 105, 7, '#ffd75a');
  if (goal) { for (let i = 0; i < 40; i++) box(g, (hash(i, 3) * TW + Math.sin(t * 3 + i) * 5) | 0, (hash(i, 4) * TH + (q - 6) * 40) % TH | 0, 2, 3, ['#ffd75a', '#d8433f', '#ffffff', '#5fae6c'][i % 4]); const w = 96; if ((t * 6 | 0) % 6) { box(g, 92 - w / 2, 46, w, 30, OUT); box(g, 94 - w / 2, 48, w - 4, 26, '#ffd75a'); g.save(); g.translate(92, 52); g.scale(3, 3); sign(g, 'GOL!', 0, 0, '#c0283a'); g.restore(); } }
}

/* ---------- Masak ---------- */

const INTO_WOK = [['BAWANG', '#a03a68'], ['CILI PADI', '#e23020'], ['UDANG', '#f08a50'], ['MEE', '#f6c43e']];
function masak(g, t) {
  const q = t % 12, k = q / 3 | 0, u = q % 3, [name, c] = INTO_WOK[k];
  box(g, 0, 0, TW, 80, '#a9d8cc'); for (let y = 0; y < 60; y += 10) for (let x = (y / 10 & 1) * 8 - 8; x < TW; x += 16) { box(g, x, y, 15, 9, '#c4e8de'); box(g, x, y, 15, 1, '#e4f8f2'); } box(g, 104, 8, 74, 3, '#8a5a3c'); [['#d8433f', 9], ['#f2c14a', 12], ['#5fae6c', 8], ['#fbf3e4', 11], ['#7a62b4', 9]].forEach(([w, h], i) => { box(g, 108 + i * 14, 8 - h + 1, 9, h, OUT); box(g, 109 + i * 14, 9 - h + 1, 7, h - 1, w); });
  const talk = Math.floor(t * 7) % 2 && u < 1.9; face2(g, 'makcik', -10, -12 + (talk ? 1 : 0), talk ? 1 : Math.floor(t * 3) % 11 === 0 ? 2 : 0);
  box(g, 0, 82, TW, 22, '#8a5236'); box(g, 0, 80, TW, 5, '#e8b478'); box(g, 0, 80, TW, 1, '#ffe2b4');
  // the wok, with something new dropping in every three seconds
  for (let i = 0; i < 9; i++) { const h = 5 + Math.sin(t * 12 + i * 2) * 3 | 0; box(g, 116 + i * 5, 81 - h, 4, h, i % 2 ? '#ff8a2a' : '#ffc84a'); } const toss = u > 1.7 ? Math.sin((u - 1.7) / 1.3 * Math.PI) : 0;
  part(g, s => { for (let y = 0; y < 15; y++) { const w = 32 * Math.sqrt(1 - (y / 16) ** 2); box(s, Math.round(136 - w), 60 + y, Math.round(w * 2), 1, y < 2 ? '#6a6a86' : '#33324a'); } box(s, 166, 59, 16, 4, '#6b4028'); });
  for (let i = 0; i < 26; i++) { const l = i % (k + 1), a = hash(i, 11) * 46 - 23, up = toss * (14 + hash(i, 12) * 22); box(g, Math.round(136 + a + toss * Math.sin(i) * 6), Math.round(59 - up - hash(i, 13) * 4), l === 3 ? 7 : 4, l === 3 ? 1 : 3, i % 3 ? INTO_WOK[l][1] : lt(INTO_WOK[l][1], .35)); }
  if (u < .9) for (let i = 0; i < 6; i++) box(g, 122 + i * 5, Math.round(12 + Math.min(1, u * 1.4 - i * .06) * 44), 4, 4, i % 2 ? c : lt(c, .3)); for (let i = 0; i < 8; i++) { const w = (t * .5 + i / 8) % 1; g.globalAlpha = (1 - w) * .6; pill(g, Math.round(118 + i * 5 + Math.sin(t * 2 + i) * 4), Math.round(52 - w * 40), 7, 7, 2, '#ffffff'); } g.globalAlpha = 1;
  if (u < 2.2) { const w = name.length * 6 + 8; box(g, 178 - w, 20, w, 13, OUT); box(g, 179 - w, 21, w - 2, 11, '#fff6d0'); sign(g, name, 178 - w / 2, 23, '#b8323a'); } banner(g, 'MASAK DENGAN MAK CIK', '#c8506a');
}

/* ---------- Kartun ---------- */

// The cat chases a fish that is smarter than he is
function kartun(g, t) {
  const q = t % 14, back = q > 7, s = t * 60; box(g, 0, 0, TW, TH, '#8fd8f0'); oval(g, 154, 20, 11, 11, '#fff0a0'); oval(g, 154, 20, 8, 8, '#ffd75a');
  for (let i = 0; i < 4; i++) { const x = ((i * 62 - s * .3) % 250 + 250) % 250 - 40; pill(g, x | 0, 14 + i % 2 * 12, 30, 9, 4, '#ffffff'); pill(g, (x + 7) | 0, 9 + i % 2 * 12, 14, 9, 4, '#ffffff'); }
  for (let x = 0; x < TW; x += 2) { const h = 20 + Math.sin((x + s * .5) / 26) * 9; box(g, x, 84 - h | 0, 2, h + 2, '#7fd08a'); } for (let i = 0; i < 5; i++) { const x = ((i * 52 - s) % 260 + 260) % 260 - 36; box(g, x + 9 | 0, 66, 5, 20, '#8a5236'); oval(g, x + 12 | 0, 58, 12, 12, '#4fa85a'); oval(g, x + 9 | 0, 54, 6, 5, '#7fd07a'); }
  box(g, 0, 84, TW, TH, '#f2c98a'); box(g, 0, 84, TW, 3, '#5fae5a'); for (let i = 0; i < 14; i++) box(g, ((i * 19 - s * 1.6) % 266 + 266) % 266 - 20 | 0, 92 + i % 3 * 7, 9, 2, '#d8a868');
  const cx = back ? 104 - Math.sin(q * 2) * 8 : 40 + Math.sin(q * 2) * 8, fx = back ? 34 + Math.sin(q * 3) * 6 : 130 + Math.sin(q * 3) * 10, f = Math.floor(t * 10) % 4;
  // the fish on little legs. After the ad break it is much bigger
  const F = back ? 30 : 15, fy = 84 - F * .7 - Math.abs(Math.sin(t * 9)) * 5; part(g, z => { for (let i = -F; i < F; i++) { const h = Math.sin((i + F) / (F * 2) * Math.PI) * F * .62; box(z, Math.round(fx + i), Math.round(fy - h), 1, Math.round(h * 2), i > F * .3 ? '#8fc4e8' : (i + 99) % 7 < 2 ? '#4a86c0' : '#5f9fd8'); } const d = back ? 1 : 1; for (let i = 0; i < F * .6; i++) box(z, Math.round(fx - F - i * d), Math.round(fy - i * .7), 1, Math.round(i * 1.4), '#f08a3a'); oval(z, Math.round(fx + F * .5), Math.round(fy - F * .14), F * .16 + 2 | 0, F * .16 + 2 | 0, '#ffffff'); oval(z, Math.round(fx + F * .5) + 1, Math.round(fy - F * .14), 1 + F / 16 | 0, 1 + F / 12 | 0, OUT); });
  for (const l of [0, 1]) box(g, Math.round(fx - 4 + l * 8 + Math.sin(t * 16 + l * 3) * 3), 82, 3, 6, '#f08a3a'); if (back) { for (let i = 0; i < 4; i++) box(g, Math.round(fx + F * .4) + i * 3, Math.round(fy + F * .2), 2, 3, '#ffffff'); }
  // the cat: a running body with four fast legs
  part(g, z => { const y = 66 - Math.abs(Math.sin(t * 12)) * 4 | 0, d = back ? 1 : 1, c = '#f2a146', k = '#c8702c'; for (let i = 0; i < 12; i++) box(z, Math.round(cx - 18 - i), Math.round(y - i * .5 + Math.sin(t * 9 + i * .5) * 2), 2, 4, i > 8 ? '#fff3e0' : c); pill(z, cx - 18 | 0, y, 32, 13, 4, c); for (const x of [-11, -4, 3]) box(z, cx + x | 0, y, 3, 6, k); for (let i = 0; i < 4; i++) { const w = Math.sin(t * 18 + i * 1.6) * 7; box(z, Math.round(cx - 14 + i * 8 + w), y + 11, 4, 8 - Math.abs(w) / 3 | 0, i % 2 ? c : k); } pill(z, cx + 8 | 0, y - 11, 20, 17, 4, c); for (const x of [9, 22]) { box(z, cx + x | 0, y - 15, 5, 5, c); box(z, cx + x + 1 | 0, y - 13, 2, 2, '#f3b0a8'); } box(z, cx + 14 | 0, y - 11, 2, 4, k); box(z, cx + 19 | 0, y - 11, 2, 4, k); for (const x of [13, 21]) { box(z, cx + x | 0, y - 6, 4, back ? 7 : 5, '#ffffff'); box(z, cx + x + (back ? 0 : 2) | 0, y - 5, 2, 3, OUT); } pill(z, cx + 15 | 0, y, 10, 5, 2, '#fff3e0'); box(z, cx + 19 | 0, y, 3, 2, '#e87a7a'); });
  if (back) for (let i = 0; i < 3; i++) box(g, cx + 34 + i * 6 | 0, 46 + (i * 7 + t * 20 | 0) % 14, 2, 4, '#a9e4ff'); for (let i = 0; i < 4; i++) { const w = (t * 2 + i / 4) % 1; g.globalAlpha = 1 - w; pill(g, Math.round(cx - 24 - w * 22), Math.round(80 - w * 9), 5 + w * 6 | 0, 5 + w * 6 | 0, 2, '#fbe8c8'); } g.globalAlpha = 1;
  if (q < 2) { box(g, 34, 26, 116, 22, OUT); box(g, 36, 28, 112, 18, '#ffd75a'); sign(g, 'OYEN DAN IKAN', 92, 33, '#c0283a'); } else if (back && q < 9) { box(g, 60, 26, 62, 18, OUT); box(g, 62, 28, 58, 14, '#ffffff'); sign(g, 'ALAMAK!', 91, 31, '#c0283a'); }
}

/* ---------- Alam ---------- */

const reef = [], reefFish = (i, f) => (reef[i] ||= [['#f4803a', '#fff6ee'], ['#5f8fc0', '#a9d4ea'], ['#f0c03a', '#fff0c0'], ['#c86ab8', '#f8d0f0']].map(([a, b]) => [0, 1].map(k => fish(k, a, b)))[i])[f];
function alam(g, t) {
  for (let y = 0; y < TH; y += 2) box(g, 0, y, TW, 2, mix('#5fc8dc', '#17456e', y / TH)); for (let i = 0; i < 5; i++) { g.globalAlpha = .1 + .05 * Math.sin(t + i); for (let y = 0; y < 90; y += 2) box(g, Math.round(16 + i * 38 + y * .35 + Math.sin(t * .4 + i) * 6), y, 12, 2, '#ffffff'); } g.globalAlpha = 1;
  for (let x = 0; x < TW; x += 2) { const h = 14 + Math.sin(x / 17) * 4 + Math.sin(x / 7) * 2; box(g, x, TH - 13 - h | 0, 2, h + 2, '#e0c890'); } for (const [x, c, h] of [[12, '#e8607a', 26], [34, '#f0903a', 18], [128, '#b86ad0', 24], [150, '#e8607a', 30], [172, '#f0b03a', 18]]) for (let k = -2; k < 3; k++) for (let i = 0; i < h - Math.abs(k) * 5; i++) box(g, Math.round(x + k * 4 + Math.sin(i / 5 + k) * 1.4), 94 - i, 3, 1, i % 6 ? c : lt(c, .3));
  for (const x of [58, 70, 100, 112]) for (let i = 0; i < 34 + x % 9; i++) box(g, Math.round(x + Math.sin(i / 7 + t * 1.6 + x) * (i / 9)), 94 - i, 3, 1, i % 5 ? '#3f9a5a' : '#6fc87a');
  for (let i = 0; i < 9; i++) { const w = i % 2 ? 1 : -1, x = ((i * 47 + t * w * (12 + i * 2)) % 220 + 220) % 220 - 24, y = 18 + i * 8 % 56 + Math.sin(t * 1.4 + i) * 4; twice(g, reefFish(i % 4, Math.floor(t * 5 + i) & 1), x, y, w < 0, i % 3 ? 1 : 2); }
  // an old turtle, in no hurry
  const X = (t * 14) % 270 - 60, Y = 50 + Math.sin(t * .8) * 7, flap = Math.sin(t * 2.4) * 8; part(g, s => { for (const [a, d] of [[14, 1], [-12, .6]]) for (let i = 0; i < 17 * d; i++) box(s, Math.round(X + a - i * .5), Math.round(Y + 6 + i * flap / 17), 6 * d + 1 | 0, 3, i % 5 ? '#7fae5a' : '#5a8a42'); pill(s, X + 24 | 0, Y - 4 | 0, 13, 10, 3, '#8fbe6a'); box(s, X + 32 | 0, Y - 1 | 0, 2, 2, OUT); }); part(g, s => { orb(s, X | 0, Y | 0, 25, 12, '#8a6a3a', (a, b) => (Math.round(a / 8) + Math.round(b / 7)) & 1 ? '#6b4e2a' : Math.abs(a % 8) < 1 ? '#5a3f22' : 0); box(s, X - 22 | 0, Y + 9 | 0, 44, 3, '#c8b078'); });
  for (let i = 0; i < 12; i++) { const y = TH - ((t * 16 + i * 31) % 120); pill(g, Math.round(20 + i * 14 + Math.sin(t * 2 + i) * 3), y | 0, 3 + i % 3, 3 + i % 3, 1, '#d8f6ff'); } banner(g, ['PENYU TUA', 'UMUR 90 TAHUN', 'TAK KISAH APA-APA'][(t / 4 | 0) % 3], '#1f5f7a');
}

/* ---------- Konsert ---------- */

function konsert(g, t) {
  const beat = Math.abs(Math.sin(t * 4.4)); box(g, 0, 0, TW, TH, '#2a1c4a'); for (let i = 0; i < 7; i++) for (let y = 0; y < 74; y += 2) { box(g, i * 28 + Math.sin(y / 14 + i) * 2 | 0, y, 28, 2, i % 2 ? '#5a2a6a' : '#6b3278'); }
  [['#ff6a9a', 20, 0], ['#6ad4ff', 92, 2], ['#ffd75a', 160, 4]].forEach(([c, x, p]) => { const a = Math.sin(t * 1.5 + p) * .5; g.globalAlpha = .28; for (let y = 0; y < 84; y += 2) { const w = 4 + y * .28; box(g, Math.round(x + a * y - w / 2), y, w | 0, 2, c); } g.globalAlpha = 1; box(g, x - 4, 0, 9, 5, '#33283f'); box(g, x - 2, 4, 5, 2, c); });
  box(g, 0, 80, TW, 24, '#7a4a34'); box(g, 0, 80, TW, 2, '#d89a6a'); for (const x of [8, 152]) { box(g, x, 44, 24, 38, OUT); box(g, x + 1, 45, 22, 36, '#33283f'); for (const y of [54, 70]) { oval(g, x + 12, y, 7 + (beat > .8 ? 1 : 0), 7 + (beat > .8 ? 1 : 0), '#5a5a76'); oval(g, x + 12, y, 3, 3, '#1c1428'); } }
  // a singer, a drummer and somebody very serious on the keyboard
  twice(g, tvPerson('muthu', 'd', 0), 38, 24 + beat * 2, 0, 1.5 | 0 || 1); box(g, 44, 60, 26, 12, OUT); box(g, 45, 61, 24, 10, '#d8433f'); box(g, 45, 61, 24, 2, '#fbf3e4'); for (const s of [0, 1]) spar(g, 50 + s * 12, 52, 48 + s * 16, 58 - (Math.sin(t * 9 + s * 3) > 0 ? 5 : 0), 1, '#e8c890');
  twice(g, tvPerson('jia', 'd', 0), 118, 28 - beat * 2, 0, 1); box(g, 116, 60, 40, 7, OUT); box(g, 117, 61, 38, 3, '#ffffff'); for (let i = 0; i < 12; i++) box(g, 119 + i * 3, 61, 1, 2, OUT);
  const sway = Math.sin(t * 2.2) * 6; twice(g, tvPerson('devi', 'd', Math.floor(t * 4) % 2 ? 2 : 6), 56 + sway, 6 - beat * 2, 0, 2); box(g, Math.round(94 + sway), 40, 3, 9, '#33283f'); oval(g, Math.round(95 + sway), 39, 3, 3, '#c4ccd8');
  for (let i = 0; i < 6; i++) { const q = (t * .5 + i / 6) % 1, x = 40 + i * 21, y = 70 - q * 60; g.globalAlpha = 1 - q; box(g, x, y | 0, 1, 8, '#ffd75a'); box(g, x, y | 0, 5, 2, '#ffd75a'); oval(g, x - 1, (y | 0) + 8, 2, 2, '#ffd75a'); } g.globalAlpha = 1;
  for (let i = 0; i < 16; i++) { const y = 98 - Math.abs(Math.sin(t * 4.4 + i * .8)) * 5 | 0; oval(g, 6 + i * 12, y, 6, 6, '#160e22'); if (i % 3 === 0) box(g, 10 + i * 12, y - 13, 3, 12, '#160e22'); }
  // follow the bouncing ball
  const words = ['LA', 'LA', 'LA', 'DU', 'DI', 'DAM'], now = Math.floor(t * 2.2) % 6; box(g, 0, TH - 14, TW, 14, '#160e22'); words.forEach((w, i) => sign(g, w, 22 + i * 28, TH - 10, i <= now ? '#ffd75a' : '#ffffff')); oval(g, 22 + now * 28, Math.round(TH - 15 - Math.abs(Math.sin(t * 6.9)) * 7), 2, 2, '#ff6a9a');
}

/* ---------- Cuaca ---------- */

const DAYS = ['ISNIN', 'SELASA', 'RABU', 'KHAMIS', 'JUMAAT'];
function cuaca(g, t) {
  box(g, 0, 0, TW, TH, '#3a78b8'); for (let i = 0; i < 12; i++) box(g, 0, i * 9 + (t * 4 | 0) % 9, TW, 1, '#4a88c8'); const d = Math.floor(t / 3.2) % 5; for (let i = 0; i < 5; i++) {
    const x = 78 + (i % 3) * 35, y = 8 + (i / 3 | 0) * 44, on = i === d; box(g, x, y, 32, 40, OUT); box(g, x + 1, y + 1, 30, 38, on ? '#fff6d0' : '#a9d0ec'); sign(g, DAYS[i].slice(0, 3), x + 16, y + 3, on ? '#c0283a' : '#23486e'); const c = y + 22;
    if (i === 4) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + (on ? t : 0); box(g, Math.round(x + 15 + Math.cos(a) * 11), Math.round(c + Math.sin(a) * 11), 2, 2, '#f08a2a'); } oval(g, x + 16, c, 7, 7, '#f6b83a'); oval(g, x + 14, c - 2, 3, 3, '#ffe690'); }
    else { pill(g, x + 5, c - 5, 22, 9, 4, '#ffffff'); pill(g, x + 9, c - 10, 12, 10, 4, '#ffffff'); pill(g, x + 6, c, 20, 4, 2, '#c4d4e4'); for (let k = 0; k < 5; k++) box(g, x + 7 + k * 4, c + 6 + (on ? (t * 14 + k * 5 | 0) % 8 : k % 2 * 3), 1, 4, '#3a78c8'); }
  }
  const talk = Math.floor(t * 7) % 2; face2(g, 'razak', -26, 0, talk ? 1 : 0); const line = ['ISNIN HUJAN', 'SELASA HUJAN', 'RABU MASIH HUJAN', 'KHAMIS PUN HUJAN', 'JUMAAT PANAS! MUNGKIN'][d]; banner(g, line, '#23486e', '#ffd75a');
}

/* ---------- The channel list ---------- */

const CHANNELS = [
  { name: 'Bola', note: 'Lorong 7 against Lorong 8', draw: bola, says: ['Someone in red has been running for a very long time.', 'Nek Som shouts at the referee. He can\'t hear her. She does not care.', 'The goalkeeper jumped the wrong way again.'] },
  { name: 'Masak', note: 'cooking with Mak Cik', draw: masak, says: ['Is that... Mak Cik? She never told anyone she has a TV show!', 'She says "a little chilli". That was not a little.', 'You are hungry now. That is how they get you.'] },
  { name: 'Kartun', note: 'Oyen and the fish', draw: kartun, says: ['The cat almost has it. The cat always almost has it.', 'Wait for the second half. The fish has a plan.', 'Nek Som laughs at the same part every time.'] },
  { name: 'Alam', note: 'under the sea', draw: alam, says: ['The turtle is ninety years old and in no hurry at all.', 'So calm. Nek Som is asleep already.', 'Pak Din says he knows that turtle personally.'] },
  { name: 'Konsert', note: 'sing along', draw: konsert, says: ['Aunty Devi! And Uncle Muthu on the drums! Since when?', 'Follow the bouncing ball. La, la, la.', 'The whole sofa is dancing. It squeaks on the beat.'] },
  { name: 'Cuaca', note: 'will it rain?', draw: cuaca, says: ['Rain on Monday, Tuesday, Wednesday and Thursday. What a surprise.', 'Encik Razak reads the weather too? How many jobs does he have?', 'Sunny on Friday, maybe. Bring the umbrella anyway.'] },
];
const SCREEN = [28, 22];           // where the picture sits inside the close-up
ZOOMS.tv = { back(g) {
  // the living room wall, the cabinet, and the set itself
  plaster(g, 0, 0, ZW, ZH, '#e8d8b4', 2); box(g, 0, 164, ZW, 26, '#8a5a3c'); box(g, 0, 164, ZW, 3, '#d8a070'); for (const x of [10, 124]) { box(g, x, 172, 106, 18, '#6f4630'); box(g, x, 172, 106, 1, '#b57e58'); box(g, x + 46, 179, 14, 3, '#f2c14a'); }
  part(g, (s, b) => { b(100, 146, 40, 12, '#33283f'); pill(s, 76, 156, 88, 9, 2, '#4a4a66'); b(78, 157, 84, 1, '#7a7a98'); }); part(g, s => { pill(s, 16, 10, 208, 140, 5, '#33283f'); pill(s, 18, 11, 204, 2, 1, '#6a6480'); }); box(g, SCREEN[0] - 3, SCREEN[1] - 3, TW + 6, TH + 6, '#120c1a');
  box(g, 204, 143, 3, 2, '#5fe07a'); sign(g, 'NEK VISION', 120, 142, '#8a84a4');
} };
// The menu: six little screens to choose from
const tileAt = i => [SCREEN[0] + 6 + (i % 3) * 59, SCREEN[1] + 17 + (i / 3 | 0) * 49], TILE_W = 54, TILE_H = 34;
const still2 = sheet(TW, TH);
function tvMenu(g, t, hot) {
  const [x0, y0] = SCREEN; box(g, x0, y0, TW, TH, '#23305a'); for (let i = 0; i < 8; i++) box(g, x0, y0 + i * 16, TW, 8, '#28366a'); sign(g, 'PILIH SALURAN', x0 + TW / 2, y0 + 5, '#ffd75a');
  CHANNELS.forEach((c, i) => { const [x, y] = tileAt(i), on = i === hot; still2.clearRect(0, 0, TW, TH); c.draw(still2, on ? t : i * 1.7 + 2.3); box(g, x - 2, y - 2, TILE_W + 4, TILE_H + 4, on ? '#ffd75a' : OUT); g.drawImage(still2.canvas, 0, 0, TW, TH, x, y, TILE_W, TILE_H); box(g, x, y + TILE_H + 2, TILE_W, 9, on ? '#ffd75a' : '#16203e'); sign(g, c.name.toUpperCase(), x + TILE_W / 2, y + TILE_H + 3, on ? OUT : '#ffffff'); });
}

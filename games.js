// Three more games for Arked Lorong 8: Teh Tarik, Lompat Longkang and Hoki Angin.
// They work like the ones in arked.js: step(dt, keys) moves the game along, draw(g) paints it, and beeps collects the sounds to play.
// For two players, state() is what your friend needs to see, hear(message) takes in what they send, and out holds anything that can't wait.

const MORE = (() => {
  const rand = (a, b) => a + Math.random() * (b - a), pickOne = l => l[Math.random() * l.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), safe = (v, a, b) => clamp(+v || 0, a, b);
  const drawn = {}, once = (k, w, h, f) => drawn[k] ||= (() => { const g = sheet(w, h); f(g); return g.canvas; })();
  const at = (g, im, x, y) => g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
  const mirrored = (k, im) => once(k + 'flip', im.width, im.height, g => { g.translate(im.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); });
  const num = n => String(n).padStart(5, '0'), bar = g => { box(g, 0, 0, AW, 13, '#120c26'); box(g, 0, 13, AW, 1, '#3a3058'); };
  const card = (g, note, y, c) => { const w = note.length * 6 + 11; box(g, 108 - (w >> 1), y, w, 15, OUT); box(g, 109 - (w >> 1), y + 1, w - 2, 13, '#fff4dc'); sign(g, note, 108, y + 4, c); };
  const portrait2 = (g, id, mood, x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(faceFor(id, mood), x - w * .07, y + 1, w * 1.14, h * 1.16); g.imageSmoothingEnabled = false; g.restore(); };
  // A steady set of "random" numbers, so two friends get the same road
  const dice = s => () => { s = s + 0x6D2B79F5 | 0; let n = Math.imul(s ^ s >>> 15, 1 | s); n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n; return ((n ^ n >>> 14) >>> 0) / 4294967296; };

  /* ---------- Teh Tarik ---------- */

  const MOUTH = 117;       // how high the lower cup is
  const stall = () => once('stall', AW, AH, g => {
    for (let y = 0; y < AH; y++) box(g, 0, y, AW, 1, mix('#2c3f5c', '#4f6a78', y / AH)); for (let x = 0; x < AW; x += 18) { box(g, x, 26, 1, 100, '#24344e'); box(g, x + 1, 26, 1, 100, '#5f7c8c'); }
    // shelves with tins and glasses
    for (const x0 of [6, 158]) for (const y0 of [58, 88]) { box(g, x0, y0, 52, 4, OUT); box(g, x0, y0, 52, 3, '#c98a4e'); box(g, x0, y0, 52, 1, '#f0c088'); for (let i = 0; i < 6; i++) { const x = x0 + 3 + i * 8, k = (i + (y0 === 88 ? 1 : 0) + (x0 > 90 ? 2 : 0)) % 3; if (k === 2 && y0 === 88) { box(g, x, y0 - 10, 6, 10, '#d8f0f866'); box(g, x, y0 - 10, 1, 10, '#ffffffaa'); box(g, x + 5, y0 - 10, 1, 10, '#ffffff55'); } else { const c = ['#f4efe4', '#e8b23a', '#d8584a'][k]; box(g, x - 1, y0 - 12, 8, 12, OUT); box(g, x, y0 - 11, 6, 11, c); box(g, x, y0 - 11, 6, 1, '#ffffff'); box(g, x, y0 - 7, 6, 4, k ? '#fff4dc' : '#4f86c8'); box(g, x + 5, y0 - 11, 1, 11, dk(c, .25)); } } }
    // the awning and its bulbs
    for (let i = 0; i < 18; i++) { const c = i % 2 ? '#fff4dc' : '#d8484a'; box(g, i * 12, 13, 12, 11, c); box(g, i * 12 + 1, 24, 10, 2, c); box(g, i * 12 + 3, 26, 6, 1, dk(c, .1)); } box(g, 0, 21, AW, 1, '#00000022'); for (const x of [30, 186]) { box(g, x, 26, 1, 8, OUT); oval(g, x, 38, 13, 13, '#ffe45a22'); oval(g, x, 38, 8, 8, '#ffe45a33'); oval(g, x, 37, 3, 4, '#fff6c0'); }
    // the counter
    box(g, 0, 130, AW, 20, OUT); box(g, 0, 131, AW, 6, '#dfe6ec'); box(g, 0, 131, AW, 1, '#ffffff'); box(g, 0, 137, AW, 13, '#8a5a3a'); for (let x = 0; x < AW; x += 24) box(g, x, 137, 1, 13, '#6a3f2a'); box(g, 0, 137, AW, 1, '#5a3424');
  });
  // The cup on top lies on its side, and the one below stands up
  const mugUp = () => once('mugup', 30, 24, g => part(g, s => { for (let x = 0; x < 16; x++) { const h = 6 + (x < 3 ? 1 : 0); for (let y = -h; y < h; y++) box(s, 5 + x, 11 + y, 1, 1, shadeOf('#c4ced8', -y / 9, x, y + 20)); } oval(s, 5, 11, 2, 6, '#7a4a28'); for (let i = 0; i < 9; i++) box(s, 9 + i, 20 - (i > 6 ? 1 : 0), 1, 2, '#8a94a6'); box(s, 8, 17, 2, 4, '#8a94a6'); box(s, 17, 17, 2, 4, '#8a94a6'); }));
  const mugDown = () => once('mugdown', 34, 24, g => part(g, s => { for (let y = 0; y < 16; y++) { const w = 10 - (y > 13 ? 1 : 0); for (let x = -w; x < w; x++) box(s, 14 + x, 5 + y, 1, 1, shadeOf('#c4ced8', -x / 12 + .1, x + 20, y)); } box(s, 4, 8, 20, 1, '#eef4f8'); for (let y = 0; y < 9; y++) box(s, 27, 8 + y, 2, 1, '#8a94a6'); box(s, 24, 8, 4, 2, '#a9b4c2'); box(s, 24, 15, 4, 2, '#8a94a6'); oval(s, 14, 5, 10, 3, '#eef4f8'); oval(s, 14, 5, 8, 2, '#7a4a28'); }));
  const gelas = () => once('gelas', 12, 15, g => part(g, (s, b) => { b(2, 2, 8, 11, '#c8803e'); b(2, 2, 8, 3, '#fbe8c8'); b(3, 1, 6, 1, '#fff6e4'); b(2, 5, 1, 8, '#f0b878'); b(9, 5, 1, 8, '#9a5a2a'); }));
  function limb(g, x0, y0, x1, y1, bend, w, c1, c2) {
    const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2 + Math.abs(bend) * .3, dots = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = 1 - u; dots.push([a * a * x0 + 2 * a * u * mx + u * u * x1, a * a * y0 + 2 * a * u * my + u * u * y1, u < .42]); }
    for (const [x, y] of dots) oval(g, Math.round(x), Math.round(y), w + 1, w + 1, OUT); for (const [x, y, s] of dots) oval(g, Math.round(x), Math.round(y), w, w, s ? c1 : c2); for (const [x, y, s] of dots) box(g, Math.round(x - w * .5), Math.round(y - w * .5), 1, 1, lt(s ? c1 : c2, .4));
  }

  // vs: a friend pulls their own tea at the same time. A clean glass shakes their arm.
  function tarikGame({ vs = null } = {}) {
    const G = { score: 0, over: false, beeps: [], out: [], glasses: 0, vs, sent: 0, junk: 0, other: null, won: false };
    let t = 0, top = 108, vt = 0, h = 0, cup = 108, cv = 0, fill = 0, spill = 0, missed = 0, wait = 1.1, drops = [], bits = [], note = 'TARIK!', noteAt = 0, drip = 0, a1 = rand(0, 6), a2 = rand(0, 6), grab = null, shaky = 0, high = 0, sad = 0;
    const level = () => 1 + G.glasses * .8, least = () => Math.min(.6, G.glasses * .055), topY = () => 80 - h * 50, say2 = s => { note = s; noteAt = t; }, times = () => 1 + Math.round(h * 4);
    G.peek = () => ({ top, vt, h, cup, drops, spill, least: least() });
    // Aim for where the lowest drops are going to land
    G.demo = () => { const d = drops.filter(d => d.y < MOUTH).sort((a, b) => b.y - a.y)[4], x = d ? d.x + d.vx * .1 : top; return { l: x < cup - 3, r: x > cup + 3, a: Math.sin(t * .9) > .2 }; };
    G.step = (dt, k) => {
      t += dt; for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 200 * dt; b.t -= dt; } bits = bits.filter(b => b.t > 0); if (G.over) return; sad -= dt;
      if (G.junk && shaky <= 0) { G.junk--; shaky = 4; say2('GOYANG!'); G.beeps.push('spit'); } shaky = Math.max(0, shaky - dt);
      // the top arm never stays still, and moves more with every glass
      const L = level(), quick = 1 + (shaky > 0 ? .8 : 0), wide = Math.min(56, 18 + L * 5.5); a1 += dt * Math.min(2.1, .75 + L * .1) * quick; a2 += dt * Math.min(3.2, 1.25 + L * .16) * quick; const was = top; top = 108 + wide * (Math.sin(a1) * .66 + Math.sin(a2) * .34); vt = (top - was) / dt;
      if (k.drag) { grab ||= { cup, h }; cup += clamp(grab.cup + k.drag.x - cup, -190 * dt, 190 * dt); cv = 0; h += clamp(clamp(grab.h - k.drag.y / 60, least(), 1) - h, -1.4 * dt, 1.4 * dt); }
      else { grab = null; const go = ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * 128; cv += clamp(go - cv, -900 * dt, 900 * dt); cup += cv * dt; h += k.a || k.u ? .9 * dt : -.75 * dt; }
      cup = clamp(cup, 24, AW - 24); h = clamp(h, least(), 1);
      if (wait > 0) { wait -= dt; } else for (drip += dt * 36; drip >= 1; drip--) { drops.push({ x: top + rand(-.6, .6), y: topY() + 5, vx: vt * .35, vy: 24, m: times() }); if (Math.floor(t * 7) !== Math.floor((t - dt) * 7)) G.beeps.push('pour'); }
      for (const d of drops) {
        d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 300 * dt; if (d.gone) continue;
        if (d.y >= MOUTH && !d.low) { d.low = 1; if (Math.abs(d.x - cup) < 11.5) { d.gone = 1; fill += 1 / 130; high += d.m / 130; G.score += d.m; } }
        else if (d.y > 131) { d.gone = 1; missed++; spill += 1 / 110; sad = .3; if (missed % 5 === 0) G.beeps.push('plop'); bits.push({ x: d.x, y: 130, vx: rand(-34, 34), vy: rand(-60, -20), t: .35 }); }
      }
      drops = drops.filter(d => !d.gone);
      if (fill >= 1) { const clean = missed <= 8; G.glasses++; G.score += clean ? 200 : 100; spill = Math.max(0, spill - (clean ? .22 : .1)); say2(clean ? 'KAW!' : 'SIAP!'); G.beeps.push(clean ? 'chain' : 'clear'); if (vs && clean) G.sent += high > 3.2 ? 2 : 1; fill = 0; high = 0; missed = 0; wait = .85; }
      if (spill >= 1) { spill = 1; G.over = true; note = 'TUMPAH!'; noteAt = t; G.beeps.push('boom'); }
    };
    G.state = () => ({ sc: G.score, n: G.glasses, b: Math.round(spill * 100), h: Math.round(h * 100) }); G.hear = d => { G.other = { score: safe(d.sc, 0, 999999), n: safe(d.n, 0, 999), spill: safe(d.b, 0, 100) / 100 }; };
    G.draw = g => {
      const ty = Math.round(topY()), X = Math.round(top), C = Math.round(cup), L = LOOKS.you, sleeve = L.jacket || L.top || '#d9343c', skin = L.skin || '#e6ad84'; g.drawImage(stall(), 0, 0);
      for (let i = 0; i < Math.min(16, G.glasses); i++) g.drawImage(gelas(), 4 + (i % 8) * 11 + (i > 7 ? 116 : 0), 119);
      // one arm goes up behind your head, the other one holds the cup in front
      const across = X < 112 && ty > 56, arm = () => limb(g, 126, across ? 120 : 104, X + 14, ty + 8, across ? 10 : X > 100 ? 14 : 26, 4, sleeve, skin); if (!across) arm(); g.save(); g.beginPath(); g.rect(0, 0, AW, 131); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(faceFor('you', G.over || sad > 0 ? 2 : t - noteAt < 1.2 && G.glasses ? 1 : 0), 72, 48, 72, 84); g.imageSmoothingEnabled = false; g.restore();
      if (across) arm(); g.fillStyle = '#dfe6ec'; g.fillRect(60, 131, 96, 2);
      const line = drops.filter(d => d.y < 131).sort((a, b) => a.y - b.y); for (let i = 0; i < line.length; i++) { const a = line[i], b = line[i + 1]; const n = b && b.y - a.y < 16 ? Math.max(1, Math.round(b.y - a.y)) : 2; for (let q = 0; q < n; q++) { const x = Math.round(b && n > 2 ? a.x + (b.x - a.x) * q / n : a.x), y = Math.round(a.y + q); if (y > 130) break; box(g, x - 2, y, 5, 1, '#8a4a22'); box(g, x - 1, y, 3, 1, '#d08a48'); box(g, x - 1, y, 1, 1, '#ffd8a0'); } }
      at(g, mugUp(), X + 10, ty + 1); oval(g, X + 15, ty + 8, 4, 3, OUT); oval(g, X + 15, ty + 8, 3, 2, skin);
      limb(g, 88, 122, C - 9, 129, -6, 4, sleeve, skin); at(g, mugDown(), C + 3, 125); if (fill > .04) { const f = Math.round(fill * 6); oval(g, C, 117 - (f >> 2), 8, 2 + (f >> 1), '#fff0d4'); oval(g, C, 116 - (f >> 2), 7, 1 + (f >> 1), '#fffaf0'); } oval(g, C - 8, 128, 4, 3, OUT); oval(g, C - 8, 128, 3, 2, skin);
      for (const b of bits) box(g, Math.round(b.x), Math.round(b.y), 2, 2, '#d08a48');
      // how full the glass is, and how much is on the floor
      bar(g); sign(g, num(G.score), 20, 3, '#ffe45a'); sign(g, 'X' + times(), 52, 3, h > .7 ? '#ff9ac0' : '#8fe0f8'); g.drawImage(gelas(), 64, 0, 10, 13); box(g, 76, 4, 42, 6, OUT); box(g, 77, 5, 40, 4, '#3a3058'); box(g, 77, 5, Math.round(fill * 40), 4, '#e0a05a'); sign(g, 'TUMPAH', 145, 3, spill > .7 && Math.floor(t * 6) & 1 ? '#ffffff' : '#ff8a7a'); box(g, 166, 4, 46, 6, OUT); box(g, 167, 5, 44, 4, '#3a3058'); box(g, 167, 5, Math.round(spill * 44), 4, spill > .7 ? '#ff4a3a' : '#e0705a');
      if (vs) { box(g, 176, 28, 36, 47, OUT); box(g, 177, 29, 34, 45, '#fff4dc'); portrait2(g, vs.face, (G.other?.spill || 0) > .7 ? 2 : 0, 178, 30, 32, 30); box(g, 179, 62, 30, 4, '#3a3058'); box(g, 179, 62, Math.round((G.other?.spill || 0) * 30), 4, '#e0705a'); tiny(g, String(G.other?.n || 0) + ' GELAS', 194, 68, '#6a3a2a'); }
      if (t - noteAt < 1.2 && !G.hush) sign(g, note, 108, 33, '#ffffff', '#8a2a3a'); if (shaky > 0 && !G.hush) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) box(g, X + 10 + q * (15 + i * 3), ty - 4 + ((i + Math.floor(t * 10)) % 3) * 4, 2, 3, '#ffe45a');
    };
    return G;
  }

  /* ---------- Lompat Longkang ---------- */

  const ROW = 15, TOP = 15, TABLES = [24, 66, 108, 150, 192];
  // You, very small, carrying a kopi bungkus
  const mini = (L, f, back) => { const head = L.scarf || L.cap || L.songkok || L.hair || '#2b1d28', skin = L.skin || '#e6ad84', shirt = L.top || '#d9343c', legs = L.long || L.legs || '#f8f4ec'; return once(['mini', head, skin, shirt, legs, f, back].join(), 20, 22, g => {
    part(g, (s, b) => { b(6, 16 - (f === 1 ? 1 : 0), 3, 4, legs); b(10, 16 - (f === 2 ? 1 : 0), 3, 4, legs); pill(s, 5, 10, 9, 7, 2, shirt); b(5, 11, 1, 4, lt(shirt, .4)); orb(s, 9, 6, 5, 5, head); if (!back) { oval(s, 9, 7, 3, 3, skin); b(7, 7, 1, 2, OUT); b(11, 7, 1, 2, OUT); } }); b2(g, 15, 9); }); };
  const b2 = (g, x, y) => { box(g, x, y - 2, 1, 3, '#e0404a'); box(g, x - 1, y + 1, 4, 5, OUT); box(g, x, y + 1, 2, 4, '#c8803e'); };
  const RIDES = {
    motor: [28, g => { part(g, s => { for (const x of [6, 21]) { oval(s, x, 17, 4, 4, '#33283f'); oval(s, x, 17, 1, 1, '#dfe5ee'); } }); part(g, (s, b) => { b(4, 11, 13, 4, '#33283f'); pill(s, 7, 12, 11, 4, 1, '#3f8fd8'); b(18, 9, 3, 7, '#f4f0ea'); b(20, 9, 3, 2, '#ffe45a'); }); part(g, (s, b) => { pill(s, 7, 5, 7, 8, 2, '#f0a03a'); b(12, 8, 7, 2, '#f0a03a'); orb(s, 11, 3, 3, 3, '#e0404a'); b(12, 2, 3, 2, '#8fe0f8'); }); }],
    kereta: [38, g => { part(g, s => { for (const x of [9, 28]) { oval(s, x, 18, 4, 4, '#33283f'); oval(s, x, 18, 1, 1, '#dfe5ee'); } }); part(g, (s, b) => { pill(s, 8, 4, 19, 9, 3, '#f0c03a'); b(10, 6, 7, 5, '#a9e0f0'); b(18, 6, 7, 5, '#a9e0f0'); b(10, 6, 7, 1, '#ffffff'); pill(s, 2, 10, 33, 8, 2, '#f0c03a'); b(3, 10, 30, 1, '#fff0a0'); b(33, 12, 2, 2, '#fffbd0'); b(2, 12, 2, 2, '#e0404a'); b(4, 16, 30, 1, '#b8861e'); }); }],
    lori: [56, g => { part(g, s => { for (const x of [9, 20, 44]) { oval(s, x, 19, 4, 4, '#33283f'); oval(s, x, 19, 1, 1, '#dfe5ee'); } }); part(g, (s, b) => { pill(s, 2, 3, 35, 14, 1, '#4fae7a'); b(3, 3, 33, 1, '#c0f0d0'); for (let i = 0; i < 5; i++) b(7 + i * 7, 5, 1, 11, '#2f7a52'); pill(s, 38, 5, 14, 12, 2, '#f4f0ea'); b(44, 7, 6, 5, '#a9e0f0'); b(44, 7, 6, 1, '#ffffff'); b(50, 14, 3, 2, '#ffe45a'); b(2, 16, 50, 1, '#2a5a42'); }); }],
    basikal: [24, g => { part(g, s => { for (const x of [5, 18]) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; box(s, Math.round(x + Math.cos(a) * 4), Math.round(16 + Math.sin(a) * 4), 1, 1, '#33283f'); } box(s, x, 16, 1, 1, '#dfe5ee'); } for (let i = 0; i < 9; i++) box(s, 6 + i, 15 - (i >> 1), 2, 1, '#e0607a'); box(s, 16, 9, 1, 7, '#e0607a'); }); part(g, (s, b) => { pill(s, 7, 5, 6, 7, 2, '#8a6ac0'); b(11, 7, 6, 2, '#8a6ac0'); b(9, 11, 3, 5, '#33496a'); orb(s, 10, 3, 3, 3, '#f0d08a'); }); }],
  };
  const ride = (k, left) => { const im = once('ride' + k, RIDES[k][0], 24, RIDES[k][1]); return left ? mirrored('ride' + k, im) : im; };
  // Things that float down the longkang
  const float = (k, w) => once('float' + k + w, w + 4, 15, g => { if (k === 'papan') part(g, (s, b) => { pill(s, 2, 3, w, 9, 1, '#c98a4e'); b(3, 3, w - 2, 1, '#f0c088'); b(3, 7, w - 2, 1, '#8a5a34'); for (let i = 8; i < w; i += 13) { b(i, 4, 1, 1, '#6a3f2a'); b(i, 9, 1, 1, '#6a3f2a'); } }); else part(g, s => { const c = k === 'daun' ? '#6fb84a' : '#e0607a'; for (let i = 0; i * 17 + 8 < w; i++) { orb(s, 10 + i * 17, 7, 8, 5, c); if (k === 'daun') box(s, 4 + i * 17, 7, 12, 1, '#a8e07a'); else { oval(s, 10 + i * 17, 6, 6, 3, '#8a3048'); box(s, 5 + i * 17, 3, 9, 1, '#ffb0c0'); } } }); });
  const oyen = (f, left) => { const im = once('minioyen' + f, 24, 20, g => { const c = '#f09a3a'; part(g, (s, b) => { b(2, 4 - f, 2, 7, c); b(2 - f, 3 - f, 2, 2, '#fff0d8'); b(3, 10, 3, 2, c); }); part(g, (s, b) => { b(5, 14, 2, 4 - f, dk(c, .15)); b(8 + f, 14, 2, 4, c); b(12, 14, 2, 4, dk(c, .15)); b(15 - f, 14, 2, 4 - (f ? 0 : 1), c); pill(s, 4, 9, 13, 6, 2, c); for (const x of [6, 9, 12]) b(x, 9, 1, 3, '#c86a1e'); b(6, 14, 9, 1, '#fff0d8'); }); part(g, (s, b) => { b(13, 2, 2, 3, c); b(19, 2, 2, 3, c); pill(s, 12, 4, 10, 8, 2, '#f4a444'); b(16, 4, 1, 2, '#c86a1e'); b(18, 4, 1, 2, '#c86a1e'); b(15, 9, 5, 2, '#fff0d8'); }); box(g, 14, 7, 1, 2, OUT); box(g, 19, 7, 1, 2, OUT); box(g, 16, 9, 2, 1, '#e0607a'); }); return left ? mirrored('minioyen' + f, im) : im; };
  const street = () => once('street', AW, AH, g => {
    const y = r => TOP + r * ROW, tiles = (r, a, b) => { box(g, 0, y(r), AW, ROW, a); for (let x = 0; x < AW; x += 12) { box(g, x, y(r), 1, ROW, b); box(g, x + 6, y(r) + 7, 1, 8, b); } box(g, 0, y(r) + 7, AW, 1, b); box(g, 0, y(r), AW, 1, '#fff4dc'); };
    tiles(0, '#d8b890', '#c09a70'); for (const x of TABLES) { oval(g, x, y(0) + 8, 14, 6, '#00000033'); } for (const r of [1, 5, 6, 7]) { box(g, 0, y(r), AW, ROW, r % 2 ? '#5a566c' : '#54506a'); for (let i = 0; i < 30; i++) box(g, hash(i, r) * AW | 0, y(r) + (hash(i, r + 9) * ROW | 0), 1, 1, '#6c6880'); }
    for (const r of [6, 7]) for (let x = 4; x < AW; x += 24) box(g, x, y(r), 12, 1, '#e8d8a0'); for (const r of [2, 3]) { for (let q = 0; q < ROW; q++) box(g, 0, y(r) + q, AW, 1, mix('#3f8fa8', '#2f7490', (r - 2) * .5 + q / 30)); } for (const q of [y(2), y(4) - 2]) { box(g, 0, q, AW, 2, '#a9a4b0'); box(g, 0, q, AW, 1, '#dcd8e0'); }
    tiles(4, '#a9a4b0', '#8f8a9a'); for (const x of [30, 88, 150, 200]) { oval(g, x, y(4) + 9, 6, 3, '#4a8a4a'); oval(g, x, y(4) + 7, 5, 3, '#6fb84a'); } tiles(8, '#c8a4a0', '#a9807e');
  });
  // vs: a friend crosses the same road at the same time. The first one with five deliveries wins.
  function lompatGame({ vs = null, seed = Math.random() * 1e9 | 0 } = {}) {
    const G = { score: 0, over: false, beeps: [], out: [], level: 1, vs, other: null, won: false, few: !!vs }; let t = 0, lanes = [], done = [0, 0, 0, 0, 0], lives = 3, p, clock2, best, note = 'HANTAR KOPI!', noteAt = 0, bits = [], hold = 0, cat = { x: 60, v: 16 }, meow = 0, calls = 0;
    const say2 = s => { note = s; noteAt = t; }, yOf = r => TOP + r * ROW + 8, LONG = 300, place = (L, o) => ((o.x + L.v * t) % LONG + LONG) % LONG - 42, home2 = () => { p = { x: 108, r: 8, fx: 108, fr: 8, hop: 1, dir: 'u', next: null, stun: 0, dead: 0 }; clock2 = 32; best = 8; };
    function build() {
      const roll = dice(seed + G.level * 7919), n = 1 + (G.level - 1) * .14, kinds = [[7, 'motor', 26], [6, 'kereta', -20], [5, pickBy(roll, ['lori', 'motor']), 30], [1, 'basikal', -34]]; lanes = kinds.map(([r, k, v]) => { const many = Math.min(4, { motor: 3, kereta: 3, lori: 2, basikal: 3 }[k] + (G.level > 3 ? 1 : 0) - (r === 1 && G.level < 2 ? 1 : 0)), off = roll() * 60; return { r, k, v: v * n * (.9 + roll() * .3), items: Array.from({ length: many }, (_, i) => ({ x: off + i * LONG / many + roll() * 16, w: RIDES[k][0] - 6 })) }; });
      for (const [r, v] of [[3, -21], [2, 25]]) { const k = r === 3 ? 'papan' : pickBy(roll, ['daun', 'baldi']), w = Math.max(34, (r === 3 ? 58 : 51) - (G.level - 1) * 5), off = roll() * 60, W = k === 'papan' ? w : Math.max(2, Math.round((w - 4) / 17)) * 17 + 1; lanes.push({ r, k, v: v * Math.min(1.9, n), wet: 1, items: Array.from({ length: 3 }, (_, i) => ({ x: off + i * 100 + roll() * 12, w: W })) }); }
    }
    const pickBy = (roll, l) => l[roll() * l.length | 0]; build(); home2();
    const lane = r => lanes.find(L => L.r === r), under = (L, x, slack) => L.items.find(o => Math.abs(place(L, o) + o.w / 2 - x) < o.w / 2 + slack);
    function fall(how) {
      if (p.dead) return; p.dead = .9; p.how = how; G.beeps.push(how === 'wet' ? 'plop' : 'boom'); say2(how === 'wet' ? 'BASAH!' : how === 'late' ? 'LAMBAT!' : 'ALAMAK!'); const c = how === 'wet' ? ['#bff0ff', '#ffffff', '#6fc0d8'] : ['#c8803e', '#ffe45a', '#ffffff']; for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, v = rand(15, 60); bits.push({ x: p.x, y: yOf(p.r), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: rand(.3, .6), c: pickOne(c) }); }
      if (!vs) lives--;
    }
    function jump(d) {
      if (p.dead || p.stun > 0) return; if (p.hop < .75) { p.next = d; return; } let { x, r } = p; if (d === 'u') r--; if (d === 'd') r++; if (d === 'l') x -= 15; if (d === 'r') x += 15; p.dir = d; if (r > 8 || x < 6 || x > AW - 6) return;
      if (r === 0) { const i = TABLES.findIndex((q, i) => Math.abs(q - x) < 17 && !done[i]); if (i < 0) { if (TABLES.some(q => Math.abs(q - x) < 17)) say2('DAH ADA!'); G.beeps.push('land'); return; } return deliver(i); }
      Object.assign(p, { fx: p.x, fr: p.r, x, r, hop: 0 }); calls++; G.beeps.push('turn'); if (r < best) { best = r; if (!vs) G.score += 10; }
    }
    function deliver(i) {
      done[i] = 1; const all = done.every(Boolean); G.beeps.push(all ? 'done' : 'coin'); if (vs) { G.score = done.filter(Boolean).length; if (all) { G.won = true; G.over = true; } } else G.score += 100 + Math.ceil(clock2) * 5; say2(pickOne(['SEDAP!', 'TERIMA KASIH!', 'KOPI SAMPAI!'])); home2();
      if (all && !vs) { G.score += 300; G.level++; done = [0, 0, 0, 0, 0]; build(); say2(`TAHAP ${G.level}`); }
    }
    G.peek = () => ({ p, lanes, done, lives, place, cat, t });
    // Look before you hop: is the next row clear for a moment, or is there something to stand on?
    G.fine = (r, x, after = .16) => { const L = lane(r); if (!L) return r > 0 && !(r === 4 && Math.abs(cat.x - x) < 14) || r === 0 && TABLES.some((q, i) => Math.abs(q - x) < 15 && !done[i]); const shift = L.v * after, o = L.items.find(o => { const m = place(L, o) + o.w / 2 + shift; return L.wet ? Math.abs(m - x) < o.w / 2 - 5 : Math.abs(m - x) < o.w / 2 + 9 + Math.abs(L.v) * .25; }); return L.wet ? !!o : !o; };
    G.demo = () => { const T = {}; if (p.hop >= 1 && Math.random() < .08) { if (G.fine(p.r - 1, p.x)) T.u = 1; else if (p.r === 1 || lane(p.r) && !lane(p.r).wet) { const q = TABLES.filter((_, i) => !done[i]).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0]; if (p.r > 1) T.d = 1; else if (Math.abs(q - p.x) > 9) T[q < p.x ? 'l' : 'r'] = 1; } } return { tap: T }; };
    G.step = (dt, k) => {
      t += dt; for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 120 * dt; b.t -= dt; } bits = bits.filter(b => b.t > 0); if (G.over) return; meow -= dt; if (G.other) { G.other.x += (G.other.tx - G.other.x) * Math.min(1, dt * 12); G.other.y += (G.other.ty - G.other.y) * Math.min(1, dt * 12); }
      cat.x += cat.v * dt; if (cat.x < 12 || cat.x > AW - 12) { cat.x = clamp(cat.x, 12, AW - 12); cat.v = -cat.v; }
      if (p.dead) { p.dead -= dt; if (p.dead <= 0) { if (lives <= 0) { p.dead = 9; G.over = true; } else home2(); } return; }
      p.stun = Math.max(0, p.stun - dt); p.hop = Math.min(1, p.hop + dt * 8); clock2 -= dt; if (!vs && clock2 <= 0) return fall('late'); if (vs) clock2 = Math.max(0, clock2);
      for (const d of ['u', 'd', 'l', 'r']) if (k.tap[d]) { jump(d); hold = -.22; break; } if (k.tap.a) { jump('u'); hold = -.22; }
      // hold a direction to keep hopping
      const way = ['u', 'd', 'l', 'r'].find(d => k[d]) || (k.a ? 'u' : ''); if (way) { hold += dt; if (hold > .14) { hold = 0; jump(way); } } if (p.hop >= .75 && p.next) { const d = p.next; p.next = null; jump(d); }
      const L = lane(p.r); if (L?.wet) { p.x += L.v * dt; p.fx += L.v * dt; if (p.x < 3 || p.x > AW - 3) return fall('wet'); if (p.hop > .8 && !under(L, p.x, 1)) return fall('wet'); }
      else if (L) { if (p.hop > .55 && under(L, p.x, 3)) return fall('crash'); }
      else if (p.r === 4 && Math.abs(cat.x - p.x) < 10 && p.hop > .6 && meow <= 0) { meow = 2.2; p.stun = .8; cat.v = -cat.v; say2('MEOW!'); G.beeps.push('meow'); }
    };
    G.state = () => ({ x: Math.round(p.x), r: p.r, f: p.dir === 'u' ? 1 : 0, z: p.dead ? 1 : 0, n: done.filter(Boolean).length }); G.hear = d => { const o = G.other ||= { x: 108, y: yOf(8) }; Object.assign(o, { tx: safe(d.x, 0, AW), ty: yOf(safe(d.r, 0, 8) | 0), back: !!d.f, dead: !!d.z, score: safe(d.n, 0, 5) | 0 }); if (Math.abs(o.ty - o.y) > ROW * 2.5) { o.x = o.tx; o.y = o.ty; } };
    G.draw = (g, calm2) => {
      g.drawImage(street(), 0, 0); const y = r => TOP + r * ROW; for (const r of [2, 3]) for (let i = 0; i < 9; i++) { const v = lane(r).v, x = ((i * 27 + r * 9 + (calm2 ? 0 : t * v)) % (AW + 10) + AW + 10) % (AW + 10) - 6; box(g, Math.round(x), y(r) + 3 + i % 4 * 3, 6, 1, i % 3 ? '#6fb8cc' : '#a9e4f0'); }
      TABLES.forEach((x, i) => { box(g, x - 1, y(0) + 8, 3, 6, OUT); oval(g, x, y(0) + 6, 12, 5, OUT); oval(g, x, y(0) + 5, 11, 4, '#fbf6ea'); oval(g, x, y(0) + 4, 9, 2, '#ffffff'); if (done[i]) { box(g, x - 4, y(0), 8, 6, OUT); box(g, x - 3, y(0) + 1, 6, 4, '#ffffff'); box(g, x - 3, y(0) + 1, 6, 1, '#6b3a22'); box(g, x - 3, y(0) + 3, 6, 1, '#3f9a6c'); } else if (calm2 || t * 2 % 2 < 1.4) { box(g, x - 2, y(0) + 3, 5, 1, '#e0a03a'); box(g, x - 1, y(0) + 4, 3, 1, '#e0a03a'); box(g, x, y(0) + 5, 1, 1, '#e0a03a'); } });
      const things = []; for (const L of lanes) for (const o of L.items) { const x = Math.round(place(L, o)); if (x > AW + 8 || x + o.w < -8) continue; if (L.wet) at(g, float(L.k, o.w), x + o.w / 2, y(L.r) + 8 + (calm2 ? 0 : Math.round(Math.sin(t * 2 + o.x) * .6))); else things.push([L.r, () => { oval(g, x + (o.w >> 1), y(L.r) + 14, o.w >> 1, 2, '#00000044'); at(g, ride(L.k, L.v < 0), x + o.w / 2, y(L.r) + 3); }]); }
      things.push([4, () => { at(g, oyen(Math.floor(t * 6) & 1, cat.v < 0), cat.x, y(4) + 4); }]); if (G.other && !G.other.dead) things.push([(G.other.y - TOP) / ROW, () => { const o = G.other; oval(g, Math.round(o.x), Math.round(o.y) + 6, 6, 2, '#00000044'); g.globalAlpha = .82; at(g, mini(LOOKS[vs.face] || {}, 0, o.back), o.x, o.y - 3); g.globalAlpha = 1; tiny(g, vs.name.slice(0, 8), Math.round(o.x), Math.round(o.y) - 20, '#ffffff'); }]);
      if (!p.dead) things.push([p.r + .1, () => { const u = p.hop, x = p.fx + (p.x - p.fx) * u, Y = yOf(p.fr) + (yOf(p.r) - yOf(p.fr)) * u, up = Math.sin(u * Math.PI) * 6; oval(g, Math.round(x), Math.round(Y) + 6, 6, 2, '#00000055'); at(g, mini(LOOKS.you, u < 1 ? 1 + (calls & 1) : 0, p.dir === 'u'), x + (p.stun > 0 ? Math.sin(t * 40) : 0), Y - 3 - up); if (p.stun > 0) for (let i = 0; i < 3; i++) box(g, Math.round(x + Math.cos(t * 7 + i * 2.1) * 7), Math.round(Y - 15 + Math.sin(t * 7 + i * 2.1) * 2), 2, 2, '#ffe45a'); }]);
      things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); for (const b of bits) box(g, Math.round(b.x), Math.round(b.y), 2, 2, b.c);
      bar(g); if (vs) { sign(g, 'AWAK', 16, 3, '#ffb0d0'); for (let i = 0; i < 5; i++) { oval(g, 36 + i * 8, 7, 3, 3, i < G.score ? '#ffe45a' : '#3a3058'); oval(g, AW - 6 - i * 8, 7, 3, 3, i < (G.other?.score || 0) ? '#ffe45a' : '#3a3058'); } const n = vs.name.slice(0, 11); sign(g, n, AW - 48 - n.length * 3, 3, '#ffffff'); }
      else { sign(g, num(G.score), 20, 3, '#ffe45a'); sign(g, 'T' + G.level, 48, 3, '#8fe0f8'); box(g, 64, 4, 92, 6, OUT); box(g, 65, 5, 90, 4, '#3a3058'); box(g, 65, 5, Math.round(90 * clamp(clock2 / 32, 0, 1)), 4, clock2 < 8 ? '#ff5a4a' : '#6fd08a'); for (let i = 0; i < 3; i++) { const x = 172 + i * 14; oval(g, x, 7, 4, 4, i < lives ? LOOKS.you.scarf || LOOKS.you.cap || LOOKS.you.songkok || LOOKS.you.hair : '#3a3058'); if (i < lives) oval(g, x, 8, 2, 2, LOOKS.you.skin); } }
      if (t - noteAt < 1.3 && !G.hush) card(g, note, y(4), '#c8343c');
    };
    return G;
  }

  /* ---------- Hoki Angin ---------- */

  const X0 = 8, X1 = 208, Y0 = 21, Y1 = 143, MID = 82, GOAL = 28, PR = 5, MR = 10;
  const RIVALS = [['xinyi', 'XIN YI', 36, 34, 84], ['kavin', 'KAVIN', 50, 27, 108], ['amir', 'ABANG AMIR', 68, 20, 134], ['uncle', 'UNCLE', 88, 14, 162]];     // who, name, speed, how far off they aim, how hard they hit
  const rink = () => once('rink', AW, AH, g => {
    box(g, 0, 0, AW, AH, '#2f56a0'); pill(g, 2, 15, 212, 134, 5, '#3f6ab8'); box(g, 6, 15, 204, 1, '#a9c8f8'); box(g, X0 - 2, Y0 - 2, X1 - X0 + 4, Y1 - Y0 + 4, OUT); for (let y = Y0; y < Y1; y++) box(g, X0, y, X1 - X0, 1, mix('#f4faff', '#dcecf8', (y - Y0) / 122)); for (let y = Y0 + 5; y < Y1; y += 8) for (let x = X0 + 4; x < X1; x += 8) { box(g, x, y, 1, 1, '#a9cce0'); box(g, x, y + 1, 1, 1, '#ffffff'); }
    const ring = (x, y, r, c, half) => { for (let i = 0; i < 160; i++) { const a = i / 160 * TAU; if (half && Math.cos(a) * half < 0) continue; box(g, Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2, c); } }; box(g, 107, Y0, 2, Y1 - Y0, '#f0607a'); ring(107, MID, 20, '#f0607a'); oval(g, 108, MID, 3, 3, '#f0607a'); ring(X0, MID, 30, '#5a9ae0', 1); ring(X1 - 1, MID, 30, '#5a9ae0', -1);
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const d = Math.hypot(22 - x - .5, 22 - y - .5); if (d > 22) for (const [a, q] of [[X0 + x, Y0 + y], [X1 - 1 - x, Y0 + y], [X0 + x, Y1 - 1 - y], [X1 - 1 - x, Y1 - 1 - y]]) box(g, a, q, 1, 1, d < 23.6 ? OUT : '#3f6ab8'); }
    for (const [x, c] of [[0, '#ffc62e'], [X1, '#4fae7a']]) { box(g, x, MID - GOAL - 2, 8, GOAL * 2 + 4, OUT); box(g, x, MID - GOAL, 8, GOAL * 2, '#1a1238'); box(g, x ? X1 : X0 - 2, MID - GOAL, 2, GOAL * 2, c); } for (let i = 0; i < 9; i++) for (const y of [17, 145]) box(g, 16 + i * 23, y, 3, 2, i % 2 ? '#ffe45a' : '#ff8ac0');
  });
  const mallet = (c, k) => once('mallet' + k, 26, 26, g => part(g, s => { orb(s, 13, 14, 10, 10, c); oval(s, 13, 13, 7, 7, dk(c, .22)); orb(s, 13, 11, 5, 5, lt(c, .2)); box(s, 10, 8, 3, 2, '#ffffff'); }));
  const puckArt = () => once('puck', 14, 14, g => part(g, s => { orb(s, 7, 7, 5, 5, '#e8404a'); oval(s, 7, 6, 3, 3, '#ff8a8a'); box(s, 5, 4, 2, 1, '#ffffff'); }));
  // Playing alone you meet four neighbours, one after the other. With a friend, you both see yourself on the left.
  // Whoever has the puck on their side decides what it does, so your own hits always feel right.
  function hokiGame({ vs = null, host = true } = {}) {
    const GOALS2 = vs ? 5 : 3, G = { score: 0, over: false, beeps: [], out: [], vs, other: vs && { score: 0 }, won: false, few: !!vs, rank: 0 }; let t = 0, ours = 0, theirs = 0, grab = null, wait = vs ? 1.6 : 2.4, note = '', noteAt = -9, bits = [], side = 0, trail = [], own = !vs || host, tock = 0, mood = 0, plan = { x: 180, y: MID }, think = 0, off = 0, moved = 0; const ready = [0, 0]; let sway = 0;
    const me2 = { x: 44, y: MID, vx: 0, vy: 0 }, foe = { x: 172, y: MID, vx: 0, vy: 0, to: null }, puck = { x: vs && !host ? 146 : 70, y: MID, vx: 0, vy: 0 }, say2 = s => { note = s; noteAt = t; }, serve = left => { Object.assign(puck, { x: left ? 72 : 144, y: MID, vx: 0, vy: 0 }); side = 0; trail = []; };
    G.peek = () => ({ me: me2, foe, puck, ours, theirs, own }); G.demo = () => { if (Math.random() < .02) sway = rand(-1, 1); const was = off; off = sway; const m = brain(me2, 1, puck, 22); off = was; return { l: m.x < me2.x - 2, r: m.x > me2.x + 2, u: m.y < me2.y - 2, d: m.y > me2.y + 2 }; };
    // Where to go next. It is written for the left side, and the other side uses it in a mirror.
    function brain(m, who, q, miss) {
      if (q.x < 106 && q.x < m.x + 4) return { x: Math.max(18, q.x - 15), y: q.y + (Math.abs(q.y - m.y) < 13 && q.x < m.x ? (m.y > MID ? -20 : 20) : 0), fast: 1 };
      if (q.x < 104 && q.vx > -70) { // line up behind the puck, then push it towards the goal
        const a = Math.atan2(MID + off * miss * 1.5 - q.y, X1 - q.x), x = Math.max(X0 + MR, q.x - Math.cos(a) * 18), y = clamp(q.y - Math.sin(a) * 18, Y0 + MR, Y1 - MR); if (Math.hypot(x - m.x, y - m.y) < 7) ready[who] = t + .24;
        return ready[who] > t ? { x: q.x + Math.cos(a) * 14, y: q.y + Math.sin(a) * 14, hit: 1 } : { x, y, fast: 1 };
      }
      let y = q.vx < -10 ? q.y + q.vy * (q.x - 28) / -q.vx : MID + (q.y - MID) * .45; for (let i = 0; i < 4; i++) { if (y < Y0 + PR) y = 2 * (Y0 + PR) - y; if (y > Y1 - PR) y = 2 * (Y1 - PR) - y; } return { x: 28, y: clamp(y + off * miss, MID - 32, MID + 32) };
    }
    const spark = (x, y, c) => { for (let i = 0; i < 6; i++) { const a = Math.random() * TAU; bits.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, t: rand(.12, .3), c }); } };
    function bump(m) {
      const dx = puck.x - m.x, dy = puck.y - m.y, d = Math.hypot(dx, dy) || .01, R = PR + MR; if (d >= R) return; const nx = dx / d, ny = dy / d; puck.x = m.x + nx * R; puck.y = m.y + ny * R; const vn = (puck.vx - m.vx) * nx + (puck.vy - m.vy) * ny; if (vn < 0) { puck.vx -= 1.95 * vn * nx; puck.vy -= 1.95 * vn * ny; if (t - tock > .07 && vn < -14) { tock = t; G.beeps.push('tock'); spark(puck.x - nx * PR, puck.y - ny * PR, '#ffffff'); } }
      // squeezed against the edge: it slips out sideways
      const x = puck.x, y = puck.y; puck.y = clamp(puck.y, Y0 + PR, Y1 - PR); if (Math.abs(puck.y - MID) > GOAL - 3) puck.x = clamp(puck.x, X0 + PR, X1 - PR); if (x !== puck.x) puck.vy += (puck.y < MID ? 60 : -60); if (y !== puck.y) puck.vx += puck.x > m.x ? 50 : -50;
    }
    function slide(dt) {
      puck.x += puck.vx * dt; puck.y += puck.vy * dt; const f = Math.exp(-.2 * dt); puck.vx *= f; puck.vy *= f; const v = Math.hypot(puck.vx, puck.vy), most = 330; if (v > most) { puck.vx *= most / v; puck.vy *= most / v; }
      const wall = () => { if (t - tock > .05 && v > 25) { tock = t; G.beeps.push('tick'); } }; if (puck.y < Y0 + PR) { puck.y = Y0 + PR; puck.vy = Math.abs(puck.vy) * .94; wall(); } if (puck.y > Y1 - PR) { puck.y = Y1 - PR; puck.vy = -Math.abs(puck.vy) * .94; wall(); }
      // round corners, and the air from the table nudges a tired puck away from the edge
      const cx = puck.x < 108 ? X0 + 22 : X1 - 22, cy = puck.y < MID ? Y0 + 22 : Y1 - 22, ax = puck.x - cx, ay = puck.y - cy, far = Math.hypot(ax, ay); if (ax * (cx - 108) > 0 && ay * (cy - MID) > 0 && far > 22 - PR) { const nx = ax / far, ny = ay / far, out = puck.vx * nx + puck.vy * ny; puck.x = cx + nx * (22 - PR); puck.y = cy + ny * (22 - PR); if (out > 0) { puck.vx -= 1.94 * out * nx; puck.vy -= 1.94 * out * ny; wall(); } }
      if (v < 26) { if (Math.abs(puck.x - 108) > 78) puck.vx += (puck.x < 108 ? 40 : -40) * dt; if (Math.abs(puck.y - MID) > 40) puck.vy += (puck.y < MID ? 40 : -40) * dt; }
      if (Math.abs(puck.y - MID) > GOAL - 3) { if (puck.x < X0 + PR) { puck.x = X0 + PR; puck.vx = Math.abs(puck.vx) * .94; wall(); } if (puck.x > X1 - PR) { puck.x = X1 - PR; puck.vx = -Math.abs(puck.vx) * .94; wall(); } }
    }
    function goal(us) {
      if (us) { ours++; if (vs) G.score = ours; else G.score += 50; say2(pickOne(['GOL!', 'CANTIK!', 'MASUK!'])); G.beeps.push('chain'); mood = 1; } else { theirs++; if (vs) G.other.score = theirs; say2('ADUH!'); G.beeps.push('lost'); mood = 2; } for (let i = 0; i < 22; i++) bits.push({ x: us ? X1 - 4 : X0 + 4, y: MID + rand(-14, 14), vx: rand(20, 120) * (us ? -1 : 1), vy: rand(-70, 70), t: rand(.3, .8), c: pickOne(['#ffe45a', '#ff8ac0', '#8fe0f8', '#ffffff']) }); serve(!us); wait = .9;
      if (ours < GOALS2 && theirs < GOALS2) return; if (vs) { G.won = ours >= GOALS2; G.over = true; return; } if (theirs >= GOALS2) { G.over = true; return; }
      G.rank++; G.score += G.rank * 500 + (ours - theirs) * 100; G.beeps.push('win'); if (G.rank >= RIVALS.length) { G.score += 1000; G.won = true; G.over = true; note = 'JUARA!'; noteAt = t; return; } ours = theirs = 0; wait = 3; Object.assign(foe, { x: 172, y: MID, vx: 0, vy: 0 }); serve(true);
    }
    const go = (m, x, y, most, dt, a, b) => { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy), s = Math.min(d, most * dt), ox = m.x, oy = m.y; if (d > .01) { m.x += dx / d * s; m.y += dy / d * s; } m.x = clamp(m.x, a, b); m.y = clamp(m.y, Y0 + MR, Y1 - MR); const e = Math.min(1, dt * 40); m.vx += ((m.x - ox) / dt - m.vx) * e; m.vy += ((m.y - oy) / dt - m.vy) * e; };
    G.step = (dt, k) => {
      t += dt; for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; } bits = bits.filter(b => b.t > 0); if (G.over) return;
      if (k.drag) { grab ||= { x: me2.x, y: me2.y }; go(me2, grab.x + k.drag.x, grab.y + k.drag.y, 420, dt, X0 + MR, 108 - MR); } else { grab = null; const x = (k.r ? 1 : 0) - (k.l ? 1 : 0), y = (k.d ? 1 : 0) - (k.u ? 1 : 0), n = x && y ? .72 : 1; moved = x || y ? Math.min(1, moved + dt * 7) : 0; go(me2, me2.x + x * 40, me2.y + y * 40, 190 * (.4 + .6 * moved) * (x || y ? n + (1 - n) * .7 : 0), dt, X0 + MR, 108 - MR); }
      if (vs) { if (foe.to) { const ox = foe.x, oy = foe.y, e = Math.min(1, dt * 16); foe.x += (foe.to[0] - foe.x) * e; foe.y += (foe.to[1] - foe.y) * e; foe.vx = (foe.x - ox) / dt; foe.vy = (foe.y - oy) / dt; } }
      else { const [, , speed, miss, hard] = RIVALS[G.rank]; if ((think -= dt) < 0) { think = rand(.1, .26); off = rand(-1, 1); const m = brain({ x: 216 - foe.x, y: foe.y }, 0, { x: 216 - puck.x, y: puck.y, vx: -puck.vx, vy: puck.vy }, miss); plan = { x: 216 - m.x, y: m.y, v: m.hit ? hard : m.fast ? speed * 1.3 : speed }; } if (wait <= 0) go(foe, plan.x, plan.y, plan.v || speed, dt, 108 + MR, X1 - MR); }
      mood = t - noteAt < 1.2 ? mood : 0; if (wait > 0) { wait -= dt; return; }
      if (own) { slide(dt); bump(me2); if (!vs) bump(foe); } else { slide(dt); if (puck.x < 100) puck.x = 100; }
      trail.push([puck.x, puck.y]); if (trail.length > 9) trail.shift();
      if (own && puck.x < X0 - 1) { goal(false); if (vs) G.out.push({ k: 'goal', n: theirs }); return; } if (!vs && puck.x > X1 + 1) return goal(true); if (vs) puck.x = Math.min(puck.x, X1 + 3);
      if (vs && own && puck.x > 109 && puck.vx > 0) { own = false; G.out.push({ k: 'pass', b: over2() }); }
      // a puck that never leaves one side goes to the other player
      const s = puck.x < 108 ? -1 : 1; if (Math.sign(side) !== s) side = 0; side += s * dt; if (Math.abs(side) > 9) { if (!vs || own) { say2('LAMA SANGAT!'); serve(s > 0); wait = .6; if (vs) { own = false; G.out.push({ k: 'pass', b: over2(), w: 1 }); } } side = 0; }
    };
    const R1 = v => Math.round(v * 10) / 10, over2 = () => [R1(216 - puck.x), R1(puck.y), R1(-puck.vx), R1(puck.vy)], take = b => { if (!Array.isArray(b)) return; puck.x = safe(b[0], X0 - 4, X1 + 4); puck.y = safe(b[1], Y0, Y1); puck.vx = safe(b[2], -340, 340); puck.vy = safe(b[3], -340, 340); };
    G.state = () => ({ x: R1(216 - me2.x), y: R1(me2.y), b: own ? over2() : 0 });
    G.hear = d => {
      if (d.k === 's') { foe.to = [safe(d.x, 108, X1), safe(d.y, Y0, Y1)]; if (!own && d.b) { const x = puck.x, y = puck.y; take(d.b); if (Math.hypot(puck.x - x, puck.y - y) < 26) { puck.x = x + (puck.x - x) * .5; puck.y = y + (puck.y - y) * .5; } } }
      if (d.k === 'pass' && !own) { own = true; side = 0; take(d.b); if (d.w) { wait = .6; say2('LAMA SANGAT!'); } } if (d.k === 'goal' && !own && !G.over) { ours = Math.max(ours, safe(d.n, 0, 5) - 1); goal(true); }
    };
    G.draw = g => {
      g.drawImage(rink(), 0, 0); trail.forEach(([x, y], i) => { g.globalAlpha = i / 30; oval(g, Math.round(x), Math.round(y), 4, 4, '#e8404a'); }); g.globalAlpha = 1;
      const shade = (m, r) => oval(g, Math.round(m.x) + 1, Math.round(m.y) + 3, r, r - 1, '#5a80a044'); shade(puck, 6); shade(me2, 11); shade(foe, 11); at(g, puckArt(), puck.x, puck.y); at(g, mallet('#ffc62e', 'a'), me2.x, me2.y); at(g, mallet('#4fae7a', 'b'), foe.x, foe.y); for (const b of bits) box(g, Math.round(b.x), Math.round(b.y), 2, 2, b.c);
      const him = vs ? [vs.face, vs.name] : RIVALS[Math.min(G.rank, 3)], name = him[1].slice(0, 11); bar(g); sign(g, vs ? 'AWAK' : num(G.score), vs ? 16 : 20, 3, vs ? '#ffb0d0' : '#ffe45a'); sign(g, name, AW - 4 - name.length * 3, 3, '#a8f0c0'); box(g, 84, 1, 48, 12, '#2a2248'); sign(g, `${ours} - ${theirs}`, 108, 3, '#ffffff');
      // meet the next player
      if (!vs && wait > .9 && !G.over && !G.hush && !ours && !theirs) { box(g, 62, 36, 92, 88, OUT); box(g, 63, 37, 90, 86, '#fff4dc'); box(g, 63, 37, 90, 1, '#ffffff'); sign(g, G.rank ? 'SETERUSNYA' : 'LAWAN', 108, 42, '#c8343c'); box(g, 85, 53, 46, 48, OUT); box(g, 86, 54, 44, 46, '#a4dccc'); portrait2(g, him[0], 0, 86, 54, 44, 46); sign(g, name, 108, 106, '#3a2a4a'); for (let i = 0; i < 4; i++) oval(g, 96 + i * 8, 118, 2, 2, i <= G.rank ? '#ffc62e' : '#d8c4a4'); }
      else if (vs && wait > .6 && !ours && !theirs) sign(g, 'SEDIA...', 108, 46, '#c8343c', '#ffffff'); if (t - noteAt < 1.2 && !G.hush) card(g, note, 48, mood === 2 ? '#3f6ab8' : '#c8343c');
    };
    return G;
  }
  return { tarikGame, lompatGame, hokiGame, RIVALS, gelas, mini, ride, oyen, float, mallet, puckArt, mugUp, mugDown };
})();

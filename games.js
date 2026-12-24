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
      if (across) arm(); g.fillStyle = '#dfe6ec'; g.fillRect(60, 131, 96, 2); if (G.pets?.[0]) petAt(g, G.pets[0].sit[Math.floor(t * 1.4) & 1], 17, 148);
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

  // You run by yourself, and the road never ends. Seen from the side: jump over the drains, land on things, duck under the pigeons.
  const GY = 126, HX = 52;                       // where the ground is, and how far from the left you run
  const PALE = '#bfe3ee';
  // Three layers behind you. Each one is drawn twice as wide as the screen, so it can go round and round.
  const loop = (g, im, x, y) => { const w = im.width, q = ((x % w) + w) % w; for (let a = -q; a < AW; a += w) g.drawImage(im, Math.round(a), y); };
  const farHills = () => once('farhills', 360, 60, g => { for (let x = 0; x < 360; x++) { const h = 20 + Math.sin(x / 360 * TAU * 2) * 9 + Math.sin(x / 360 * TAU * 5 + 1) * 5; box(g, x, Math.round(60 - h), 1, 60, '#8cc6bf'); box(g, x, Math.round(60 - h), 1, 2, '#b4e0d2'); const k = 11 + Math.sin(x / 360 * TAU * 3 + 2) * 6; box(g, x, Math.round(60 - k), 1, 60, '#74b5a8'); } });
  const kampungRow = () => once('kampungrow', 324, 64, g => {
    for (let i = 0; i < 6; i++) { const x = i * 54, c = ['#e8b49a', '#a9cfe0', '#f0d79a', '#c8b4dc', '#b4d8a8', '#f0b8c4'][i], r = ['#b87a68', '#8a7a8a', '#a8705a'][i % 3];
      for (let q = 0; q < 14; q++) box(g, x + 20 - q, 18 + q, 14 + q * 2, 1, q % 4 === 3 ? dk(r, .14) : r); box(g, x + 9, 32, 36, 32, c); box(g, x + 9, 32, 36, 2, dk(c, .16)); for (const w of [14, 32]) { box(g, x + w, 38, 8, 10, '#6f8a9c'); box(g, x + w, 38, 8, 1, '#ffffff'); box(g, x + w + 3, 38, 1, 10, '#ffffff'); } box(g, x + 24, 44, 7, 20, dk(c, .3)); for (let q = 0; q < 9; q++) { box(g, x + q * 6, 54, 4, 10, '#e8ece6'); } box(g, x, 57, 54, 2, '#d4dcd4');
      if (i % 2) { box(g, x + 1, 18, 3, 46, '#9a7a62'); for (const [a, b] of [[-10, 5], [-7, 1], [7, 1], [10, 5], [0, -4]]) for (let q = 0; q < 9; q++) box(g, x + 2 + Math.round(a * q / 9), 18 + Math.round(b * q / 9 * (.4 + q / 9)), 4, 2, q % 3 ? '#74a878' : '#94c48c'); } else { oval(g, x + 2, 46, 9, 9, '#7cae78'); oval(g, x, 42, 6, 5, '#9ac890'); } }
  });
  const shopRow = () => once('shoprow', 640, 98, g => {
    const S = [['KOPI', '#e58f8a', '#d8484a', '#b84a3a'], ['BUKU', '#8fbbd8', '#3f7ab0', '#a8583e'], ['BUNGA', '#a9d6a8', '#3f9a62', '#6f8a9c'], ['KEK', '#f4b6cc', '#c8567e', '#b84a3a'], ['RUNCIT', '#f3cf86', '#e0933a', '#8a6a9a'], ['ARKED', '#b8a6de', '#6a4ab0', '#a8583e']];
    // between the shops you can see the kampung and the hills
    for (const x of [156, 398]) { for (let q = 0; q < 86; q += 7) { box(g, x + q, 80, 5, 18, '#f4f0e6'); box(g, x + q, 80, 5, 1, '#ffffff'); box(g, x + q + 4, 81, 1, 17, '#cfc8bc'); } box(g, x, 85, 86, 2, '#e4ded0'); box(g, x, 92, 86, 2, '#e4ded0'); for (const [a, c] of [[14, '#5fae5a'], [66, '#6fb85a']]) part(g, s => { orb(s, x + a, 84, 11, 9, c); for (let k = 0; k < 5; k++) box(s, x + a - 7 + k * 3, 80 + k % 3 * 3, 2, 2, k % 2 ? '#ff9ac0' : '#ffe07a'); }); }
    part(g, (s, b) => { b(196, 36, 5, 62, '#a5714a'); b(196, 36, 2, 62, '#c8946a'); for (let y = 40; y < 96; y += 6) b(196, y, 5, 1, '#7a4e34'); }); for (const [a, c, l] of [[2.7, .9, 24], [3.5, .9, 25], [.4, -.9, 24], [-.35, -.9, 25], [-1.2, .6, 18], [-2, -.6, 18]]) part(g, s => { let q = a, x = 198, y = 36; for (let i = 0; i < l; i++) { const w = Math.round(4 * Math.sin(Math.min(1, (i + 3) / l) * 3)) + 1; for (let k = -w; k <= w; k++) box(s, Math.round(x), Math.round(y + k * .8), 2, 1, k < 0 ? '#7cc45a' : k % 2 ? '#4a9a48' : '#5fae50'); x += Math.cos(q); y += Math.sin(q); q += (a > 1.5 || a < -1.57 ? -1 : 1) * .045; } });
    part(g, (s, b) => { b(438, 60, 6, 38, '#8a5a3a'); b(438, 60, 2, 38, '#b07a50'); }); part(g, s => { for (const [x, y, q] of [[428, 52, 13], [452, 54, 13], [440, 40, 15], [436, 60, 12]]) orb(s, x, y, q, q - 2, '#5fae50', (a, b) => hash(a + x, b + y) > .84 ? '#8fd06a' : hash(a, b + x) > .88 ? '#3f8a46' : 0); });
    S.forEach(([name, wall, col, roof], i) => { const x = [0, 78, 242, 320, 484, 562][i], b = (a, y, w, h, c) => box(g, x + a, y, w, h, c); b(0, 14, 78, 84, wall); b(0, 14, 2, 84, lt(wall, .4)); b(76, 14, 2, 84, dk(wall, .2)); for (let y = 0; y < 14; y++) { b(0, y, 78, 1, y % 4 === 3 ? dk(roof, .24) : roof); if (y % 4 === 1) for (let q = 0; q < 13; q++) b(q * 6 + (y % 8 > 4 ? 3 : 0), y, 1, 2, dk(roof, .18)); } b(0, 0, 78, 1, lt(roof, .5)); b(0, 14, 78, 2, dk(wall, .3));
      for (const w of [8, 31, 54]) { b(w, 21, 16, 18, '#ffffff'); b(w + 1, 22, 14, 16, '#5f8296'); b(w + 1, 22, 14, 5, '#9cc8d8'); b(w + 7, 22, 2, 16, '#ffffff'); b(w - 3, 22, 3, 16, col); b(w + 16, 22, 3, 16, col); b(w - 1, 39, 18, 2, dk(wall, .24)); }
      b(3, 45, 72, 12, dk(col, .45)); b(4, 46, 70, 10, col); b(4, 46, 70, 1, lt(col, .5)); sign(g, name, x + 39, 48, '#fff6dc'); for (let q = 0; q < 13; q++) { const c = q % 2 ? '#fff4e0' : col; b(q * 6, 59, 6, 8, c); b(q * 6 + 1, 67, 4, 1, c); } b(0, 59, 78, 1, '#ffffff');
      b(6, 71, 40, 21, '#4a3a52'); b(7, 72, 38, 19, '#ffe2a4'); for (let q = 0; q < 5; q++) { b(10 + q * 7, 84 - (q + i) % 3 * 2, 5, 7 + (q + i) % 3 * 2, ['#d8584a', '#4f9a6a', '#e8a33a', '#5a8ac8', '#c86aa0'][(q + i) % 5]); } b(7, 78, 38, 1, '#c89a5e'); b(52, 71, 18, 27, dk(col, .5)); b(53, 72, 16, 26, dk(col, .2)); b(55, 74, 12, 11, '#a9d8e4'); b(66, 86, 2, 3, '#ffe45a'); b(0, 93, 50, 5, dk(wall, .3)); });
  });
  const pave = () => once('pave', 48, 24, g => { box(g, 0, 0, 48, 24, '#8a7466'); box(g, 0, 0, 48, 7, '#e4c9a8'); box(g, 0, 0, 48, 1, '#fff0d4'); for (const x of [0, 16, 32]) box(g, x, 1, 1, 6, '#c8a888'); box(g, 0, 7, 48, 2, '#a98a72'); for (let y = 9; y < 24; y += 5) for (let x = 0; x < 48; x += 12) { box(g, x + (y % 2 ? 6 : 0), y, 11, 4, '#9a8272'); box(g, x + (y % 2 ? 6 : 0), y, 11, 1, '#b49a86'); } });
  const THINGS2 = {
    kon: [16, 20, g => part(g, (s, b) => { for (let y = 0; y < 15; y++) { const w = 1 + (y * .36 | 0); b(8 - w, 2 + y, w * 2, 1, y > 4 && y < 7 || y > 9 && y < 12 ? '#ffffff' : '#f0803a'); b(8 - w, 2 + y, 1, 1, '#ffc08a'); } b(1, 17, 14, 2, '#d8602a'); })],
    peti: [22, 22, g => part(g, (s, b) => { b(2, 2, 18, 18, '#c98a4e'); for (const y of [2, 8, 14]) { b(2, y, 18, 5, '#d89a5a'); b(2, y, 18, 1, '#f4c88a'); b(2, y + 5, 18, 1, '#8a5630'); } for (let i = 0; i < 14; i++) b(4 + i, 17 - i, 2, 2, '#a86a3a'); b(2, 2, 2, 18, '#e8b070'); b(18, 2, 2, 18, '#a86a3a'); })],
    pasu: [24, 28, g => { part(g, s => { for (const [x, y] of [[6, 9], [17, 8], [12, 5], [9, 13], [15, 13]]) orb(s, x, y, 5, 5, '#5aa850'); for (const [x, y] of [[8, 6], [16, 10], [11, 11]]) box(s, x, y, 2, 2, '#ff9ac0'); }); part(g, (s, b) => { for (let y = 0; y < 10; y++) b(5 + (y >> 2), 17 + y, 14 - (y >> 2) * 2, 1, shadeOf('#c8683e', .1 - y * .04, 9, y)); b(4, 16, 16, 3, '#e08a5a'); }); }],
    oyen: [28, 22, null], ayam: [22, 20, null], burung: [24, 18, null],
  };
  const catSit = f => once('catsit' + f, 28, 22, g => { const c = '#f09a3a'; part(g, (s, b) => { for (let i = 0; i < 8; i++) b(2 + (i < 3 ? 0 : i < 6 ? 1 : 2) - (f && i < 3 ? 1 : 0), 6 + i, 3, 2, c); }); part(g, (s, b) => { pill(s, 5, 9, 15, 11, 4, c); for (const x of [8, 11, 14]) b(x, 9, 1, 4, '#c86a1e'); b(8, 17, 9, 2, '#fff0d8'); }); part(g, (s, b) => { b(14, 2, 3, 4, c); b(22, 2, 3, 4, c); pill(s, 13, 4, 13, 10, 3, '#f4a444'); b(18, 4, 1, 2, '#c86a1e'); b(20, 4, 1, 2, '#c86a1e'); b(17, 10, 6, 3, '#fff0d8'); }); box(g, 16, 8, 2, 1, OUT); box(g, 22, 8, 2, 1, OUT); box(g, 19, 10, 2, 1, '#e0607a'); });
  const hen = f => once('hen' + f, 22, 20, g => { part(g, (s, b) => { b(9 + f * 2, 15, 1, 4, '#f0a02a'); b(13 - f * 2, 15, 1, 4, '#f0a02a'); b(16, 3, 4, 6, '#f4e8d4'); pill(s, 5, 7, 14, 9, 4, '#fff8ec'); pill(s, 3, 3, 8, 9, 3, '#fffdf6'); b(4, 1, 5, 3, '#e0404a'); b(0, 6, 3, 2, '#f6a82a'); b(3, 9, 2, 3, '#e0404a'); b(10, 9, 6, 4, '#ecdcc0'); }); box(g, 5, 6, 1, 1, OUT); });
  const pigeon = f => once('pigeon' + f, 26, 20, g => { part(g, (s, b) => { pill(s, 6, 7, 14, 7, 3, '#8a98b8'); pill(s, 2, 5, 8, 7, 3, '#5f7a9c'); b(0, 8, 2, 2, '#f0a02a'); b(20, 8, 5, 3, '#6a789a'); b(7, 8, 3, 3, '#7ac0a0'); }); part(g, (s, b) => { if (f) for (let i = 0; i < 6; i++) b(9 + i, 8 - i, 6, 2, i % 2 ? '#c4d0e4' : '#a9b6d0'); else for (let i = 0; i < 6; i++) b(9 + i, 10 + i, 6, 2, i % 2 ? '#c4d0e4' : '#a9b6d0'); }); box(g, 4, 7, 1, 1, OUT); });
  const thing2 = (k, f) => k === 'oyen' ? catSit(f) : k === 'ayam' ? hen(f) : k === 'burung' ? pigeon(f) : once('road' + k, ...THINGS2[k]);
  const token = f => once('syiling' + f, 12, 12, g => part(g, s => { const w = [5, 4, 2, 4][f]; oval(s, 6, 6, w, 5, '#e8a01e'); oval(s, 6, 6, Math.max(1, w - 1), 4, '#ffd84a'); if (w > 3) box(s, 5, 3, 2, 6, '#fff2a8'); }));
  const packKopi = () => once('packkopi', 16, 22, g => { part(g, (s, b) => { b(10, 0, 1, 8, '#ffffff'); b(11, 0, 1, 8, '#f07a86'); b(5, 3, 1, 4, '#f0609a'); }); part(g, (s, b) => { pill(s, 2, 7, 12, 13, 2, '#a5683c'); b(3, 8, 2, 9, '#d8a070'); b(3, 7, 10, 2, '#f0dcc0'); }); });
  // Somewhere to land: a stall with a striped roof, or a few planks on poles
  const deck = (kind, w) => once('deck' + kind + w, w + 4, 64, g => {
    if (kind) { for (const x of [6, w - 5]) { box(g, x, 8, 4, 56, OUT); box(g, x + 1, 8, 2, 56, '#a86a3a'); } part(g, (s, b) => { b(2, 2, w, 8, '#c98a4e'); b(2, 2, w, 1, '#ffdca4'); b(2, 5, w, 1, '#8a5630'); for (let x = 12; x < w; x += 14) { b(x, 3, 1, 6, '#8a5630'); } }); return; }
    for (const x of [6, w - 5]) { box(g, x, 10, 3, 54, OUT); box(g, x + 1, 10, 1, 54, '#dfe5ec'); } box(g, 5, 42, w - 6, 22, OUT); box(g, 6, 43, w - 8, 21, '#c98a4e'); box(g, 6, 43, w - 8, 2, '#f0c088'); for (let x = 9; x < w - 8; x += 8) { oval(g, x + 2, 41, 3, 3, OUT); oval(g, x + 2, 41, 2, 2, ['#f07a3a', '#6fb84a', '#ffd23e', '#e0506a'][(x >> 3) % 4]); }
    part(g, (s, b) => { for (let x = 0; x < w; x++) { const c = x / 8 & 1 ? '#fff6e4' : '#e0484e'; b(2 + x, 2, 1, 9 + (x % 8 > 1 && x % 8 < 6 ? 2 : 0), c); b(2 + x, 2, 1, 1, '#ffffff'); b(2 + x, 9, 1, 1, dk(c, .12)); } });
  });
  // The road is the same for the same seed, so two friends can race on it
  const speedAt = x => Math.min(176, 92 + x * .0125);
  function roadMaker(seed) {
    const roll = dice(seed), R = (a, b) => a + roll() * (b - a), one = l => l[roll() * l.length | 0], gaps = [], foes = [], decks = [], coins = [], packs = []; let end = 300, n = 0, last = '';
    const arc = (x, w, h, count) => { for (let i = 0; i < count; i++) { const u = count > 1 ? i / (count - 1) : .5; coins.push({ x: x + w * u, y: GY - 14 - Math.sin(u * Math.PI) * h }); } }, line = (x, w, y) => { for (let a = 8; a < w - 4; a += 16) coins.push({ x: x + a, y }); };
    const low = () => one(n < 5 ? ['kon', 'peti', 'oyen'] : ['kon', 'peti', 'oyen', 'pasu', 'ayam']), foe = (kind, x, y = GY) => foes.push({ kind, x, y, go: 0 });
    function more() {
      n++; const v = speedAt(end), x = end + v * R(.62, 1.05) + 30; let kinds = ['drain', 'thing', 'thing', 'coins']; if (n > 3) kinds.push('two', 'deck', 'deck', 'drain'); if (n > 6) kinds.push('bird', 'steps', 'bird'); if (n > 10) kinds.push('drainthing', 'steps', 'high'); kinds = kinds.filter(k => k !== last); const k = last = n === 1 ? 'thing' : n === 2 ? 'drain' : one(kinds);
      if (k === 'thing') { foe(low(), x); if (roll() < .5) arc(x - v * .32, v * .64, 40, 5); end = x + 16; }
      if (k === 'drain') { const w = v * R(.26, .46); gaps.push({ x, w }); arc(x - 10, w + 20, 34, 5); end = x + w; }
      if (k === 'coins') { line(x, 80, GY - 14); end = x + 60; }
      if (k === 'two') { const d = v * R(.98, 1.2); foe(low(), x); foe(low(), x + d); end = x + d + 16; }
      if (k === 'deck') { const w = Math.round(v * R(1, 1.7) / 8) * 8; decks.push({ x, w, y: GY - 40, kind: 0 }); line(x, w, GY - 54); if (w > 110) foe(one(['kon', 'oyen']), x + w * .62); if (n > 8 && roll() < .4) packs.push({ x: x + w - 18, y: GY - 56 }); end = x + w; }
      if (k === 'bird') { foe('burung', x + 20, GY - 23); if (roll() < .5) line(x - 20, 64, GY - 9); end = x + 30; }
      if (k === 'steps') { const w = Math.round(v * .5 / 8) * 8, g1 = v * .36, wide = g1 * 2 + w; gaps.push({ x, w: wide }); decks.push({ x: x + g1, w, y: GY - 12, kind: 1 }); arc(x - 6, g1 + 20, 32, 4); line(x + g1, w, GY - 26); end = x + wide + 10; }
      if (k === 'drainthing') { const w = v * R(.24, .36); gaps.push({ x, w }); foe(low(), x + w + v * .95); end = x + w + v * .95 + 16; }
      if (k === 'high') { const w = Math.round(v * .9 / 8) * 8, x2 = x + w + v * .22; decks.push({ x, w, y: GY - 38, kind: 0 }, { x: x2, w, y: GY - 60, kind: 1 }); line(x, w, GY - 52); line(x2, w, GY - 74); packs.push({ x: x2 + w - 16, y: GY - 78 }); foe(low(), x2 + w * .3); end = x2 + w; }
    }
    return { gaps, foes, decks, coins, packs, upTo(x) { while (end < x) more(); }, tidy(x) { for (const L of [gaps, decks]) while (L[0] && L[0].x + L[0].w < x) L.shift(); for (const L of [foes, coins, packs]) while (L[0] && L[0].x < x - 60) L.shift(); } };
  }
  // vs: a friend runs on the same road at the same time. The last one still running wins.
  function lompatGame({ vs = null, seed = Math.random() * 1e9 | 0 } = {}) {
    const G = { score: 0, over: false, beeps: [], out: [], vs, other: null, won: false }, road = roadMaker(seed); let t = 0, dist = 0, slow = 0, lives = 3, y = GY, vy = 0, feet = true, air = 0, want = 0, duck = false, safe = 1.2, swim = 0, swimTo = 0, coins = 0, note = 'LARI!', noteAt = 0, bits = [], step2 = 0, party = 0, mark = 0, sprites = null, who2 = null;
    const say2 = s => { note = s; noteAt = t; }, at2 = () => dist + HX, gapAt = x => road.gaps.find(q => x > q.x + 2 && x < q.x + q.w - 2), dust = (x, yy, n, c, up = 30) => { for (let i = 0; i < n; i++) bits.push({ x: x + rand(-5, 5), y: yy, vx: rand(-34, 24), vy: rand(-up, 0), t: rand(.18, .45), c: pickOne(c) }); };
    function ouch(how) {
      lives--; safe = 1.7; slow = 1; G.beeps.push(how === 'wet' ? 'plop' : how === 'oyen' ? 'meow' : 'boom'); say2(how === 'wet' ? 'BASAH!' : how === 'oyen' ? 'MEOW!' : how === 'burung' ? 'TUNDUK!' : 'ADUH!'); if (lives <= 0) { G.over = true; }
    }
    function hop() { vy = -228; feet = false; air = 9; want = 0; G.beeps.push('turn'); dust(HX, y, 4, ['#fff0d4', '#d8bc98']); }
    G.peek = () => ({ road, dist, y, vy, feet, lives, at: at2(), v: speedAt(dist), safe, swim });
    // Look ahead and decide: used by the demo screen
    G.demo = () => { const x = at2(), v = speedAt(dist), ahead = road.foes.filter(f => f.x > x - 6 && f.kind !== 'burung' && Math.abs(f.y - y) < 20).map(f => f.x - 10), gap = road.gaps.map(q => q.x).filter(q => q > x - 4), next = Math.min(...ahead, ...gap, 1e9), bird = road.foes.find(f => f.kind === 'burung' && f.x > x - 24 && f.x < x + v * .4); const go = feet && next - x < v * .2; if (go) hold2 = t + .3; return { tap: go ? { a: 1 } : {}, a: t < hold2, d: !!bird && feet }; }; let hold2 = 0;
    G.step = (dt, k) => {
      t += dt; for (const b of bits) { b.x += b.vx * dt - (b.stay ? 0 : speedAt(dist) * dt * .6); b.y += b.vy * dt; b.vy += 190 * dt; b.t -= dt; } bits = bits.filter(b => b.t > 0); if (G.other) G.other.d += (G.other.v || 0) * dt; if (G.over) return;
      safe -= dt; party -= dt; slow = Math.max(0, slow - dt * .9); const v = speedAt(dist) * (1 - slow * .5);
      if (swim > 0) { // out of the drain on the other side
        swim -= dt; dist += (swimTo - dist) * Math.min(1, dt * 7); y = GY + 14; if (swim <= 0) { dist = swimTo; y = GY - 1; vy = -205; feet = false; air = 9; safe = 1.7; dust(HX, GY + 4, 12, ['#bff0ff', '#ffffff', '#6fc0d8'], 90); } road.upTo(dist + 420); return;
      }
      dist += v * dt; road.upTo(dist + 420); road.tidy(dist - 60); const x = at2();
      for (const f of road.foes) if (f.x < dist + AW + 30) { if (f.kind === 'ayam') f.x -= 16 * dt; if (f.kind === 'burung') f.x -= 26 * dt; }
      const jump = k.tap.a || k.tap.u, held2 = k.a || k.u; if (jump) want = .13; want -= dt; air = feet ? 0 : air + dt; duck = !!k.d && feet; if (want > 0 && air < .09) hop();
      if (!feet) { vy += (held2 && vy < 0 ? 400 : k.d ? 1300 : 760) * dt; if (!held2 && vy < -90) vy += 900 * dt; }
      const was = y; if (feet) { const D = road.decks.find(q => Math.abs(q.y - y) < 1 && x > q.x - 5 && x < q.x + q.w + 5); if (!D && (y < GY - 1 || gapAt(x))) { feet = false; air = 0; vy = 0; } } else {
        y += vy * dt; if (vy > 0) { const D = road.decks.find(q => was <= q.y + 1 && y >= q.y && x > q.x - 5 && x < q.x + q.w + 5); if (D) land(D.y); else if (y >= GY && was <= GY + 3 && !gapAt(x)) land(GY); }
        if (y > GY + 15) { const q = road.gaps.find(q => x < q.x + q.w + 30 && x > q.x - 20) || { x, w: 0 }; dust(HX, GY + 8, 16, ['#bff0ff', '#ffffff', '#6fc0d8'], 110); ouch('wet'); if (!G.over) { swim = .55; swimTo = q.x + q.w + 14 - HX; } return; }
      }
      step2 += v * dt; if (feet && Math.floor(step2 / 34) !== Math.floor((step2 - v * dt) / 34)) dust(HX - 6, y, 1, ['#fff0d4']);
      const tall = duck ? 17 : 30; if (safe <= 0) for (const f of road.foes) { const [w, h] = THINGS2[f.kind], W = w / 2 - 4; if (Math.abs(f.x - x) < W + 5 && y > f.y - h + 5 && y - tall < f.y - 3) { ouch(f.kind); dust(HX + 6, y - 12, 8, ['#ffe45a', '#ffffff', '#ff9a8a'], 70); break; } }
      for (const c of road.coins) if (!c.got && Math.abs(c.x - x) < 12 && c.y > y - tall - 6 && c.y < y + 5) { c.got = 1; coins++; G.beeps.push('coin'); bits.push({ x: c.x - dist, y: c.y, vx: 0, vy: -50, t: .3, c: '#fff2a8' }); }
      for (const p of road.packs) if (!p.got && Math.abs(p.x - x) < 14 && p.y > y - tall - 10 && p.y < y + 6) { p.got = 1; coins += 5; G.beeps.push('chain'); if (lives < 3) { lives++; say2('KOPI! +1'); } else say2('KOPI! +5'); }
      G.score = Math.floor(dist / 10) + coins * 10; if (Math.floor(dist / 5000) > mark) { mark++; say2(`${mark * 500} M!`); G.beeps.push('clear'); }
    };
    function land(at) { if (vy > 150) dust(HX, at, 3, ['#fff0d4', '#d8bc98']); y = at; vy = 0; feet = true; air = 0; }
    G.state = () => ({ x: Math.round(dist), y: Math.round(y), z: lives, q: duck ? 1 : feet ? 0 : 2, sc: G.score, v: Math.round(swim > 0 ? 0 : speedAt(dist) * (1 - slow * .5)) }); G.hear = d => { const o = G.other ||= { d: safe2(d.x), y: GY }; const n = safe2(d.x); o.d += (n - o.d) * (Math.abs(n - o.d) > 60 ? 1 : .5); Object.assign(o, { y: clamp(+d.y || 0, 0, GY + 20), lives: clamp(d.z | 0, 0, 3), pose: d.q | 0, score: clamp(+d.sc || 0, 0, 999999), v: clamp(+d.v || 0, 0, 200) }); }; const safe2 = v => clamp(+v || 0, 0, 1e6);
    const runner = (L, x, yy, pose, f) => { const F = pose === 2 ? 3 : pose === 1 ? 1 + f % STEPS : 1 + f % STEPS, im = L('r', F); if (pose === 1) { g2.drawImage(im, 0, 0, im.width, im.height, Math.round(x - 19), Math.round(yy - 25), 38, 27); } else g2.drawImage(im, Math.round(x - 18), Math.round(yy - 43)); }; let g2 = null;
    // The day goes by while you run: noon, sunset, night, and round again
    const SKY = [['#7fd0ee', '#e4f6f0'], ['#e87a6a', '#ffd89a'], ['#1c1a4a', '#5a4a8a']], TINT = [['#ffffff', 0], ['#ff9a5a', .2], ['#1a1650', .46]];
    G.draw = (g, calm2) => {
      g2 = g; sprites ||= frames(LOOKS.you); const day = dist / 5200 % 3, a = Math.floor(day), b = (a + 1) % 3, u = clamp((day - a - .72) / .28, 0, 1), top = mix(SKY[a][0], SKY[b][0], u), low = mix(SKY[a][1], SKY[b][1], u), night = a === 2 ? 1 - u : a === 1 ? u : 0, q = calm2 ? 1 : 1, D = Math.round(dist * q);
      for (let yy = 13; yy < 100; yy += 3) box(g, 0, yy, AW, 3, mix(top, low, (yy - 13) / 87)); if (night > .3) { g.globalAlpha = night; for (let i = 0; i < 34; i++) box(g, hash(i, 61) * AW | 0, 15 + hash(i, 62) * 34 | 0, 1, 1, '#ffffff'); oval(g, 178, 28, 8, 8, '#fff4cc'); g.globalAlpha = 1; } else { oval(g, 178, a === 1 || u > .5 ? 44 : 27, 9, 9, a === 1 ? '#ffe08a' : '#fff6c8'); }
      for (let i = 0; i < 4; i++) { const x = ((i * 74 - D * .06) % 296 + 296) % 296 - 40, yy = 19 + i % 3 * 7; g.globalAlpha = .75; oval(g, Math.round(x), yy, 13, 4, '#ffffff'); oval(g, Math.round(x) + 5, yy - 3, 7, 4, '#ffffff'); g.globalAlpha = 1; }
      loop(g, farHills(), D * .1, 28); loop(g, kampungRow(), D * .22, 34); g.fillStyle = low; g.globalAlpha = .22; g.fillRect(0, 26, AW, 72); g.globalAlpha = 1; loop(g, shopRow(), D * .48, GY - 98); const [tc, ta] = TINT[a], tb = TINT[b][1]; g.globalAlpha = ta + (tb - ta) * u; g.fillStyle = u > .5 ? TINT[b][0] : tc; g.fillRect(0, 13, AW, GY - 13); g.globalAlpha = .2; g.fillStyle = '#fff4dc'; g.fillRect(0, 13, AW, GY - 13); g.globalAlpha = 1;
      loop(g, pave(), D, GY);
      for (const p of road.gaps) { const x = Math.round(p.x - dist), w = Math.round(p.w); if (x > AW || x + w < 0) continue; box(g, x, GY, w, 24, '#3a4a5c'); box(g, x, GY, 3, 24, '#c4beb8'); box(g, x + w - 3, GY, 3, 24, '#8e8892'); box(g, x + 3, GY + 11, w - 6, 13, '#3f93ae'); for (let i = 0; i < w - 8; i += 7) box(g, x + 4 + i, GY + 11 + ((i / 7 + (calm2 ? 0 : t * 4 | 0)) & 1), 4, 1, '#a9e4f0'); box(g, x - 4, GY, 4, 3, '#ffd23e'); box(g, x - 4, GY + 3, 4, 3, OUT); box(g, x + w, GY, 4, 3, '#ffd23e'); box(g, x + w, GY + 3, 4, 3, OUT); }
      for (const p of road.decks) { const x = Math.round(p.x - dist); if (x < AW && x + p.w > -4) { const im = deck(p.kind, p.w); g.drawImage(im, 0, 0, im.width, Math.min(64, (p.kind && p.y > GY - 20 ? GY + 14 : GY) - p.y + 2), x - 2, p.y - 2, im.width, Math.min(64, (p.kind && p.y > GY - 20 ? GY + 14 : GY) - p.y + 2)); } }
      for (const c of road.coins) if (!c.got) { const x = c.x - dist; if (x > -8 && x < AW + 8) at(g, token(calm2 ? 0 : Math.floor(t * 8 + c.x / 30) & 3), x, c.y); } for (const p of road.packs) if (!p.got && p.x - dist < AW + 10) at(g, packKopi(), p.x - dist, p.y + (calm2 ? 0 : Math.sin(t * 5) * 1.5));
      for (const f of road.foes) { const x = f.x - dist; if (x < -20 || x > AW + 20) continue; const im = thing2(f.kind, Math.floor(t * (f.kind === 'oyen' ? 2 : 9)) & 1); if (f.kind !== 'burung') oval(g, Math.round(x), f.y, im.width / 2 - 2, 2, '#00000033'); g.drawImage(im, Math.round(x - im.width / 2), Math.round(f.y - im.height + 1)); }
      if (G.other && G.other.lives !== 0) { const o = G.other, x = HX + o.d - dist; who2 ||= frames(LOOKS[vs.face] || LOOKS.you); if (x > -12 && x < AW + 10) { g.globalAlpha = .62; runner(who2, x, o.y, o.pose, Math.floor(t * 13)); g.globalAlpha = 1; tiny(g, vs.name.slice(0, 8), clamp(Math.round(x), 18, AW - 18), Math.max(17, Math.round(o.y) - 50), '#ffffff'); } else { const m = Math.round((o.d - dist) / 10); sign(g, x > 0 ? `+${m} M` : `${m} M`, x > 0 ? AW - 22 : 22, 40, '#ffffff', OUT); } }
      if (swim <= 0 && (safe <= 0 || G.over || Math.floor(t * 14) & 1 || t < 1.2)) { if (feet) oval(g, HX, Math.round(y), 9, 2, '#00000044'); runner(sprites, HX, y, duck ? 1 : feet ? 0 : 2, Math.floor(step2 / 7)); const pet = G.pets?.[0]; if (pet) petAt(g, feet ? pet.walk[Math.floor(step2 / 6) & 1] : pet.jump[0], HX - 19, y); } for (const b2 of bits) box(g, Math.round(b2.x), Math.round(b2.y), 2, 2, b2.c);
      bar(g); sign(g, num(G.score), 20, 3, '#ffe45a'); g.drawImage(token(0), 40, 1); sign(g, String(coins), 54 + String(coins).length * 3, 3, '#ffffff'); const m = Math.floor(dist / 10) + ' M'; sign(g, m, 108, 3, '#8fe0f8'); const hearts = (n, x, c, y2 = 0) => { for (let i = 0; i < 3; i++) { const X = x + i * 11, q2 = i < n ? c : '#3a3058'; oval(g, X - 2, y2 + 6, 2, 2, q2); oval(g, X + 2, y2 + 6, 2, 2, q2); for (let r = 0; r < 4; r++) box(g, X - 4 + r, y2 + 7 + r, 8 - r * 2, 1, q2); if (i < n) box(g, X - 3, y2 + 5, 1, 1, '#ffffff'); } }; hearts(lives, 184, '#ff5a6a');
      if (vs) { box(g, 164, 15, 50, 21, OUT); box(g, 165, 16, 48, 19, '#fff4dc'); portrait2(g, vs.face, G.other?.lives === 0 ? 2 : 0, 166, 17, 17, 17); hearts(G.other ? G.other.lives : 3, 186, '#ff8a4a', 13); tiny(g, String(G.other?.score || 0), 197, 28, '#6a3a2a'); }
      if (t - noteAt < 1.1 && !G.hush) card(g, note, 40, '#c8343c');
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
  return { tarikGame, lompatGame, hokiGame, RIVALS, gelas, mallet, puckArt, mugUp, mugDown };
})();

// Arked Lorong 8: the first three games, the plushies you can win, every machine, and the furniture in the arcade. More games are in games.js.
// Each game is a small machine of its own: step(dt, keys) moves it along, draw(g) paints it, and beeps collects the sounds to play.

const AW = 216, AH = 150, AT = [12, 11];      // the size of the picture, and where it sits inside the cabinet
const ARKED = (() => {
  const rand = (a, b) => a + Math.random() * (b - a), pickOne = l => l[Math.random() * l.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const near2 = (a, b, r) => Math.abs(a.x - b.x) < r[0] && Math.abs(a.y - b.y) < r[1];
  const drawn = {}, once = (k, w, h, f) => drawn[k] ||= (() => { const g = sheet(w, h); f(g); return g.canvas; })();
  const at = (g, im, x, y) => g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
  const num = n => String(n).padStart(5, '0');

  /* ---------- Kapten Kapcai ---------- */

  // The rider and the flying kapcai, facing right. The cape and the flame have two frames.
  const kapcaiArt = (f, k = 0) => once('kapcai' + f + k, 48, 34, g => {
    const C = k ? ['#3f8fd8', '#9ad0f8', '#ff9ac0', '#e05a8a', '#ffc0d8', '#d85a92'] : ['#d8343c', '#ff9a8a', '#ffd23e', '#d89a1e', '#ffb08a', '#ffb02a'];
    part(g, s => { for (let i = 0; i < 19; i++) { const h = 3 + i * .24, w = Math.round(Math.sin(i * .5 + f * 2.2) * 1.6); for (let y = 0; y < h * 2; y++) box(s, 21 - i, Math.round(6 - i * .1 + y + w), 1, 1, y < 2 ? C[4] : i % 6 > 3 ? dk(C[5], .16) : C[5]); } });
    for (const x of [14, 36]) part(g, s => { oval(s, x, 26, 6, 6, '#33283f'); oval(s, x, 26, 3, 3, '#c4ccd8'); box(s, x - 1, 25, 2, 2, '#ffffff'); box(s, x - 4, 22, 3, 1, '#6a5f7a'); });
    part(g, (s, b) => { for (let i = 0; i < 10; i++) { b(34 + (i * .35 | 0), 15 + i, 3, 1, '#a9b2c0'); } pill(s, 11, 17, 17, 6, 2, C[0]); b(12, 17, 14, 1, C[1]); pill(s, 9, 14, 17, 4, 2, '#3a2c38'); b(10, 14, 13, 1, '#7a6474'); for (let i = 0; i < 11; i++) b(29 + (i * .2 | 0), 13 + i, 4, 1, i % 11 < 2 ? '#ffffff' : '#f4f0ea'); b(20, 22, 13, 3, '#8a94a6'); b(20, 22, 13, 1, '#dfe5ee'); b(32, 9, 3, 5, '#33283f'); b(33, 12, 5, 4, '#ffe45a'); b(37, 12, 1, 4, '#fffbd0'); });
    part(g, (s, b) => { b(19, 13, 9, 4, '#33496a'); b(25, 15, 4, 6, '#33496a'); b(26, 20, 5, 2, '#2b2338'); pill(s, 18, 6, 8, 9, 2, '#3f8fc8'); b(19, 7, 2, 6, '#8fd0f0'); b(24, 9, 8, 2, '#3f8fc8'); b(31, 8, 2, 3, '#e6ad84'); });
    part(g, s => { orb(s, 23, 4, 5, 4, C[2]); box(s, 24, 3, 5, 3, '#5ab8d8'); box(s, 24, 3, 5, 1, '#d8f4ff'); box(s, 19, 6, 9, 1, C[3]); });
    for (let i = 0; i < 5 + f * 3; i++) { const h = Math.max(1, 3 - (i >> 1)); box(g, 8 - i, 24 - (h >> 1), 1, h, i < 3 ? '#fff6c0' : i < 6 ? '#ffb02a' : '#ff6a3a'); }
  });
  const saucer = f => once('saucer' + f, 30, 22, g => { part(g, s => { orb(s, 15, 8, 6, 6, '#a9ecf4'); orb(s, 15, 9, 3, 3, '#7fd05a'); box(s, 13, 8, 1, 2, OUT); box(s, 16, 8, 1, 2, OUT); }); part(g, s => { orb(s, 15, 13, 13, 4, '#c49ae8'); for (let i = 0; i < 5; i++) box(s, 5 + i * 5, 14, 2, 2, (i + f) % 2 ? '#fff6a0' : '#f0607a'); }); });
  const sotong = f => once('sotong' + f, 26, 28, g => { part(g, s => { for (let i = 0; i < 5; i++) for (let y = 0; y < 8; y++) box(s, 5 + i * 4 + Math.round(Math.sin(y * .7 + i + f * 2.4) * 1.3), 16 + y, 3, 1, y % 3 ? '#e07ab0' : '#f8a8cc'); orb(s, 13, 10, 9, 9, '#ee88b8'); }); for (const x of [9, 17]) { oval(g, x, 11, 3, 3, '#ffffff'); box(g, x - 1, 10 + f, 2, 2, OUT); } box(g, 11, 16, 4, 1, '#8a2a5a'); });
  const thief = f => once('thief' + f, 38, 26, g => { part(g, s => { orb(s, 19, 9, 8, 7, '#7a6ab0'); }); part(g, s => { orb(s, 19, 15, 17, 5, '#4a4078'); for (let i = 0; i < 6; i++) box(s, 5 + i * 5, 16, 3, 2, (i + f) % 3 ? '#ffb02a' : '#fff6a0'); }); box(g, 11, 6, 16, 5, '#201830'); for (const x of [13, 21]) { box(g, x, 7, 4, 3, '#ffffff'); box(g, x + 1 + f, 8, 2, 2, '#d8343c'); } });
  const bossArt = f => once('boss' + f, 66, 62, g => { part(g, s => { for (let i = 0; i < 7; i++) for (let y = 0; y < 20; y++) { const w = y < 14 ? 6 : 4; box(s, 8 + i * 8 + Math.round(Math.sin(y * .35 + i * 1.3 + f * 1.6) * 3), 36 + y, w, 1, y % 5 ? '#6a4ab0' : '#a98ae0'); } orb(s, 33, 25, 25, 20, '#8a62d0', (x, y) => hash(x + 30 >> 2, y + 30 >> 2) > .88 ? '#a98ae8' : 0); }); part(g, (s, b) => { for (let i = 0; i < 5; i++) { b(20 + i * 5, 4 - (i % 2 ? 0 : 3), 5, 7, '#ffc62e'); b(20 + i * 5, 4 - (i % 2 ? 0 : 3), 5, 1, '#fff0a0'); } b(32, 6, 3, 3, '#e0405a'); }); for (const x of [23, 43]) { oval(g, x, 25, 7, 7, OUT); oval(g, x, 25, 6, 6, '#ffffff'); oval(g, x - 1, 26 + f, 3, 3, '#d8343c'); box(g, x - 3, 23, 2, 2, '#ffffff'); } for (let i = 0; i < 8; i++) { box(g, 16 + i, 15 + (i >> 1), 3, 2, OUT); box(g, 47 - i, 15 + (i >> 1), 3, 2, OUT); } box(g, 26, 36, 15, 4, OUT); for (const x of [28, 32, 36]) box(g, x, 36, 2, 2, '#ffffff'); });
  const durian = once('durian', 22, 24, g => { part(g, s => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = 11 + Math.cos(a) * 8.6, y = 14 + Math.sin(a) * 7.6; box(s, Math.round(x) - 1, Math.round(y) - 1, 2, 2, '#8aa03a'); } orb(s, 11, 14, 8, 7, '#a4b83e', (x, y) => { const q = (x + 40) % 4 + ((y + 40) >> 2 & 1) * 2; return q % 4 === 1 && (y + 40) % 4 < 2 ? '#dce07a' : (y + 40) % 4 === 3 ? '#76892c' : 0; }); }); part(g, (s, b) => { b(10, 2, 3, 5, '#8a5a34'); b(9, 2, 5, 1, '#c08a54'); }); });
  const teh = once('teh', 16, 20, g => { part(g, (s, b) => { b(4, 5, 9, 12, '#d89a5a'); b(4, 5, 9, 3, '#fbe8c8'); b(4, 5, 1, 12, '#fff0d4'); b(11, 6, 2, 11, '#b87a40'); b(6, 9, 3, 3, '#f0c890'); b(9, 12, 2, 2, '#f0c890'); b(9, 0, 1, 6, '#e0404a'); b(10, 0, 3, 1, '#e0404a'); }); });
  const topi = once('topi', 18, 16, g => { part(g, s => { orb(s, 9, 9, 7, 6, '#5fc8e8'); box(s, 2, 10, 14, 3, '#2f8ab0'); box(s, 5, 5, 3, 2, '#ffffff'); }); });
  // The lorong at night, in two layers that move at different speeds
  const skyline = once('skyline', AW * 2, AH, g => {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const x = k * AW + i * 24, h = 26 + hash(i, 3) * 26 | 0, c = ['#352a66', '#2f2560', '#3c3070'][i % 3]; box(g, x, 132 - h, 24, h, c); box(g, x, 132 - h, 24, 1, '#5a4a94'); if (i % 3 === 1) { box(g, x + 8, 126 - h, 9, 6, c); box(g, x + 12, 118 - h, 1, 8, '#5a4a94'); } for (let a = 0; a < 3; a++) for (let b = 0; b < h / 9 - 1; b++) if (hash(i * 9 + a, b) > .45) box(g, x + 4 + a * 7, 137 - h + b * 9, 3, 4, hash(i + a, b * 3) > .5 ? '#ffd27a' : '#e89a5a'); }
  });
  const kampung = once('kampungline', AW * 2, 40, g => {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const x = k * AW + i * 36; if (i % 2) { for (let r = 0; r < 12; r++) box(g, x + 14 - r, 12 + r, r * 2 + 4, 1, '#5a2c54'); box(g, x + 5, 24, 23, 14, '#4a3a6a'); box(g, x + 9, 27, 5, 6, '#ffcf6a'); box(g, x + 19, 27, 5, 6, '#ffcf6a'); } else { box(g, x + 15, 14, 3, 24, '#3a2450'); for (const [a, b] of [[-9, 4], [-6, 1], [6, 1], [9, 4], [0, -2]]) for (let q = 0; q < 8; q++) box(g, x + 16 + Math.round(a * q / 8), 14 + Math.round(b * q / 8 * (q / 5)), 3, 2, '#2f6a5a'); } }
  });
  const nightSky = once('nightsky', AW, AH, g => { for (let y = 0; y < AH; y++) box(g, 0, y, AW, 1, mix('#160f38', '#5a3a80', Math.min(1, y / 130))); for (let i = 0; i < 70; i++) box(g, hash(i, 5) * AW | 0, hash(i, 6) * 96 | 0, 1, 1, i % 4 ? '#a99ad8' : '#ffffff'); oval(g, 176, 26, 12, 12, '#fff0c0'); oval(g, 171, 23, 10, 11, '#241a50'); });

  // two: a friend flies along. guest: the friend's screen decides what happens, and this one shows it.
  function kapcaiGame({ two = false, guest = false, names = [] } = {}) {
    const P = [0, 1].slice(0, two ? 2 : 1).map(i => ({ i, x: 40, y: two ? 50 + i * 34 : 66, safe: 1.5, lives: 3, cool: 0, twin: 0, shield: 0, fire: false })), mine = P[guest ? 1 : 0], G = { score: 0, over: false, beeps: [], out: [], wave: 0, two, P, mine };
    let t = 0, shots = [], foes = [], bombs = [], bits = [], gifts = [], next = 1.2, queue = [], note = 'JAGA DURIAN!', noteAt = 0, shake = 0, boss = null, drag = null, ids = 0, news = [];
    const trees = [34, 72, 110].map(x => ({ x, y: 126, home: 126, by: null, gone: false })), up = () => P.filter(p => p.lives > 0);
    const boom = (x, y, c = '#ffb02a', n = 12) => { news.push(['b', Math.round(x), Math.round(y), c, n]); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(12, 60); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rand(.25, .6), c: pickOne([c, '#fff6c0', '#ff6a4a']) }); } };
    const say2 = s => { news.push(['n', s]); note = s; noteAt = t; }, beep = b => { news.push(['s', b]); G.beeps.push(b); }, pts = n => { G.score += n; }, enter = f => { f.id = ++ids; foes.push(f); return f; };
    // Every wave brings a few more visitors, a bit faster. Every fourth one is led by the boss.
    function newWave() {
      const n = ++G.wave, hard = 1 + n * .07, more = two ? 1 : 0; say2(n % 4 === 0 ? 'IBU SOTONG!' : `GELOMBANG ${n}`); beep('wave');
      if (n > 1) { const left = trees.filter(d => !d.gone).length; pts(left * 50); }
      const add = (at, f) => queue.push({ at: t + at, f });
      if (n % 4 === 0) { const hp = (14 + n * 2) * (two ? 1.7 : 1) | 0; add(1.2, () => boss = enter({ kind: 'boss', x: AW + 40, y: 60, hp, max: hp, t: 0, r: [26, 22], fire: 1.5 })); }
      const groups = Math.min(5, 2 + (n >> 1)) + more;
      for (let i = 0; i < groups; i++) {
        const base = 1 + i * 2.6 / Math.min(1.5, hard);
        if ((i + n) % 3 === 0) { const y = rand(24, 70); for (let k = 0; k < 3 + (n > 3); k++) add(base + k * .32, () => enter({ kind: 'sotong', x: AW + 14, y: y + (k % 2) * 16, hp: 1, t: k, v: 26 * hard, r: [10, 11], fire: rand(1, 4) })); }
        else { const y = rand(22, 96), am = rand(8, 22); for (let k = 0; k < 4; k++) add(base + k * .38, () => enter({ kind: 'saucer', x: AW + 14, y, y0: y, am, hp: 1, t: k * .4, v: 40 * hard, r: [13, 8] })); }
      }
      for (let i = 0; i < 1 + (n > 2) + (n > 6) + more; i++) add(2.4 + i * 3.4 / (1 + more), () => enter({ kind: 'thief', x: AW + 18, y: 30, hp: 2, t: 0, v: 34 * Math.min(1.8, hard), r: [17, 10], goal: null }));
    }
    function hurt(p) {
      if (p.safe > 0 || p.lives <= 0) return; if (p.shield) { p.shield = 0; p.safe = 1.2; beep('hit'); return; }
      p.lives--; p.safe = 2.2; p.twin = 0; if (p === mine) shake = .3; boom(p.x, p.y, '#e0404a', 20); beep('boom'); if (!up().length) G.over = true;
    }
    function kill(f) {
      f.dead = 1; boom(f.x, f.y, f.kind === 'sotong' ? '#ee88b8' : '#c49ae8', f.kind === 'boss' ? 50 : 12); beep('boom'); pts({ saucer: 50, sotong: 80, thief: 150, boss: 800 }[f.kind]);
      if (f.goal && f.goal.by === f) { f.goal.by = null; } if (f.kind === 'boss') { boss = null; say2('SEDAP!'); }
      if (f.kind === 'boss' || Math.random() < (f.kind === 'thief' ? .4 : .07)) gifts.push({ x: f.x, y: f.y, kind: Math.random() < .62 ? 'teh' : 'topi' });
    }
    const aim2 = f => { const p = up().sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0] || mine; return Math.atan2(p.y - f.y, p.x - f.x); };
    // You fly your own kapcai on your own screen, so it never feels slow
    function fly(dt, k) {
      const p = mine; p.fire = p.lives > 0 && !!(k.a || k.drag); if (p.lives <= 0) return;
      if (k.drag) { drag ||= { x: p.x, y: p.y }; p.x += clamp(drag.x + k.drag.x - p.x, -170 * dt, 170 * dt); p.y += clamp(drag.y + k.drag.y - p.y, -170 * dt, 170 * dt); } else { drag = null; const v = 92 * dt * ((k.l || k.r) && (k.u || k.d) ? .74 : 1); p.x += ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * v; p.y += ((k.d ? 1 : 0) - (k.u ? 1 : 0)) * v; }
      p.x = clamp(p.x, 20, AW - 40); p.y = clamp(p.y, 26, 116);
    }
    const drift = dt => { for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 60 * dt; b.t -= dt; } bits = bits.filter(b => b.t > 0); };
    G.peek = () => ({ me: mine, foes, bombs, gifts, trees });
    G.step = (dt, k) => {
      t += dt; if (G.over) return; shake = Math.max(0, shake - dt); fly(dt, k); for (const p of P) { p.safe -= dt; p.twin = Math.max(0, p.twin - dt); } drift(dt);
      const other = P[guest ? 0 : 1]; if (other?.to) { other.x += (other.to[0] - other.x) * Math.min(1, dt * 12); other.y += (other.to[1] - other.y) * Math.min(1, dt * 12); }
      if (guest) { // between two pictures from the friend's screen, things keep moving the way they were going
        for (const s of shots) s.x += 240 * dt; for (const b of bombs) { b.x += b.vx * dt; b.y += b.vy * dt; } for (const p of gifts) p.x -= 22 * dt; for (const f of foes) { f.t += dt; f.flash = Math.max(0, (f.flash || 0) - dt); f.nx += f.vx * dt; f.ny += f.vy * dt; f.x += (f.nx - f.x) * Math.min(1, dt * 16); f.y += (f.ny - f.y) * Math.min(1, dt * 16); } shots = shots.filter(s => s.x < AW + 8); return;
      }
      for (const p of up()) { p.cool -= dt; if (p.fire && p.cool <= 0) { p.cool = .19; for (const dy of p.twin ? [-4, 4] : [0]) shots.push({ x: p.x + 18, y: p.y + dy }); beep('shoot'); } }
      if (!queue.length && !foes.length) { next -= dt; if (next <= 0) { newWave(); next = 1.4; } }
      queue = queue.filter(q => t < q.at || (q.f(), false));
      for (const s of shots) s.x += 240 * dt;
      for (const f of foes) {
        f.t += dt; f.flash = Math.max(0, (f.flash || 0) - dt);
        if (f.kind === 'saucer') { f.x -= f.v * dt; f.y = f.y0 + Math.sin(f.t * 2.6) * f.am; }
        else if (f.kind === 'sotong') { f.x -= f.v * dt; f.y += Math.sin(f.t * 3) * 10 * dt; if ((f.fire -= dt) < 0 && f.x > mine.x + 30) { f.fire = rand(2.4, 4.6); const a = aim2(f); bombs.push({ x: f.x - 8, y: f.y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62 }); beep('spit'); } }
        else if (f.kind === 'boss') { f.x += (168 - f.x) * dt * 1.2; f.y = 62 + Math.sin(f.t * .9) * 32; if ((f.fire -= dt) < 0) { f.fire = Math.max(.9, 1.7 - G.wave * .05); for (const a of [-.35, 0, .35]) { const b = aim2(f) + a; bombs.push({ x: f.x - 20, y: f.y + 8, vx: Math.cos(b) * 70, vy: Math.sin(b) * 70 }); } beep('spit'); } }
        else {
          // the thief picks a durian, hovers over it, and pulls it up
          if (!f.goal || f.goal.gone || f.goal.by && f.goal.by !== f) f.goal = trees.find(d => !d.gone && !d.by) || null;
          const d = f.goal; if (!d) { f.x -= f.v * dt; f.y -= 8 * dt; }
          else if (d.by !== f) { const dx = d.x - f.x, dy = d.y - 44 - f.y, m = Math.hypot(dx, dy); if (m < 2) { d.by = f; beep('beam'); } else { f.x += dx / m * Math.min(m, f.v * dt); f.y += dy / m * Math.min(m, f.v * dt); } }
          else if (d.y > f.y + 22) d.y -= 13 * dt; else { f.y -= 26 * dt; d.y = f.y + 20; if (f.y < -14) { d.gone = true; f.dead = 1; say2('HILANG SATU!'); beep('lost'); if (trees.every(d => d.gone)) G.over = true; } }
        }
        if (f.x < -24) f.dead = 1;
        for (const s of shots) if (!s.dead && !f.dead && Math.abs(s.x - f.x) < f.r[0] && Math.abs(s.y - f.y) < f.r[1] + 2) { s.dead = 1; f.flash = .08; if (--f.hp <= 0) kill(f); else beep('hit'); }
        for (const p of up()) if (!f.dead && Math.abs(f.x - p.x) < f.r[0] + 9 && Math.abs(f.y - p.y) < f.r[1] + 6) { const was = p.safe; hurt(p); if (was <= 0 && f.kind !== 'boss') kill(f); }
      }
      for (const d of trees) if (!d.by && !d.gone && d.y < d.home) { d.y = Math.min(d.home, d.y + 60 * dt); if (d.y === d.home) { pts(30); beep('coin'); say2('SELAMAT!'); } }
      for (const b of bombs) { b.x += b.vx * dt; b.y += b.vy * dt; for (const p of up()) if (!b.dead && near2(b, p, [12, 9])) { b.dead = 1; hurt(p); } }
      for (const q of gifts) { q.x -= 22 * dt; for (const p of up()) if (!q.dead && near2(q, p, [18, 16])) { q.dead = 1; pts(20); beep('coin'); if (q.kind === 'teh') { p.twin = 9; say2('TEH AIS!'); } else { p.shield = 1; say2('TOPI KELEDAR!'); } } }
      shots = shots.filter(s => !s.dead && s.x < AW + 8); foes = foes.filter(f => !f.dead); bombs = bombs.filter(b => !b.dead && b.x > -8 && b.x < AW + 8 && b.y > -8 && b.y < 134); gifts = gifts.filter(p => !p.dead && p.x > -10);
    };
    // The whole picture in a few numbers, for the friend's screen, and the way back
    const KINDS = ['saucer', 'sotong', 'thief', 'boss'], R = Math.round;
    G.snap = () => { const m = { sc: G.score, w: G.wave, o: G.over ? 1 : 0, p: P.map(p => [R(p.x), R(p.y), R(p.safe * 10), p.lives, R(p.twin * 10), p.shield]), f: foes.map(f => [f.id, KINDS.indexOf(f.kind), R(f.x), R(f.y), f.flash > 0 ? 1 : 0, f.hp, f.max || 0]), s: shots.map(s => [R(s.x), R(s.y)]), b: bombs.map(b => [R(b.x), R(b.y), R(b.vx), R(b.vy)]), d: trees.map(d => d.gone ? 0 : [R(d.y), d.by ? d.by.id : 0]), g: gifts.map(q => [R(q.x), R(q.y), q.kind === 'teh' ? 0 : 1]), n: news.slice(-14) }; news = []; return m; };
    G.show = m => {
      const gap = Math.max(.05, Math.min(.4, t - (G.at || t - .09))); G.at = t; G.score = m.sc; G.wave = m.w; m.p.forEach((q, i) => { const p = P[i]; if (p !== mine) p.to = [q[0], q[1]]; else if (q[3] < p.lives) shake = .3; Object.assign(p, { safe: q[2] / 10, lives: q[3], twin: q[4] / 10, shield: q[5] }); });
      foes = m.f.map(([id, k, x, y, flash, hp, max]) => { const f = foes.find(f => f.id === id) || { id, x, y, nx: x, ny: y, vx: 0, vy: 0, t: Math.random() * 3, fresh: 1 }; const vx = f.fresh ? 0 : (x - f.lx) / gap, vy = f.fresh ? 0 : (y - f.ly) / gap; return Object.assign(f, { kind: KINDS[k], nx: x, ny: y, lx: x, ly: y, vx, vy, hp, max, fresh: 0, flash: flash ? .1 : f.flash }); }); boss = foes.find(f => f.kind === 'boss') || null;
      shots = m.s.map(([x, y]) => ({ x, y })); bombs = m.b.map(([x, y, vx, vy]) => ({ x, y, vx, vy })); gifts = m.g.map(([x, y, k]) => ({ x, y, kind: k ? 'topi' : 'teh' })); m.d.forEach((q, i) => { const d = trees[i]; d.gone = !q; if (q) { d.y = q[0]; d.by = q[1] ? foes.find(f => f.id === q[1]) || null : null; } });
      for (const [k, a, b, c, n] of m.n) { if (k === 'b') boom(a, b, c, n); if (k === 'n') say2(a); if (k === 's') G.beeps.push(a); } news = []; if (m.o) G.over = true;
    };
    // What the other screen needs from this one, and what to do with what comes back
    G.state = () => guest ? { x: R(mine.x), y: R(mine.y), a: mine.fire ? 1 : 0 } : { m: G.snap() };
    G.hear = d => { if (guest) return G.show(d.m); P[1].to = [clamp(+d.x || 0, 20, AW - 40), clamp(+d.y || 0, 26, 116)]; P[1].fire = !!d.a; };
    G.draw = (g, calm2) => {
      const f = Math.floor(t * 8) & 1, slow = calm2 ? 0 : 1, q = Math.round(t * 14 * slow) % AW, q2 = Math.round(t * 34 * slow) % AW; g.save(); if (shake > 0 && slow) g.translate(Math.round(rand(-2, 2)), Math.round(rand(-2, 2)));
      g.drawImage(nightSky, 0, 0); g.drawImage(skyline, -q, 0); g.drawImage(kampung, -q2, 96); box(g, 0, 132, AW, 18, '#3a5a3e'); box(g, 0, 132, AW, 1, '#7fae5a'); for (let i = 0; i < 20; i++) box(g, (i * 23 - q2 * 1 + AW * 3) % (AW + 8) - 4, 136 + i % 4 * 3, 4, 1, '#55804c');
      for (const d of trees) { box(g, d.x - 9, 137, 18, 3, OUT); box(g, d.x - 8, 137, 16, 2, '#c08a54'); box(g, d.x - 7, 139, 2, 6, '#8a5a34'); box(g, d.x + 5, 139, 2, 6, '#8a5a34'); if (d.by) { const y0 = Math.round(d.by.y + 8); g.globalAlpha = .34 + f * .12; for (let y = y0; y < 136; y += 2) { const w = 5 + (y - y0) * .12; box(g, Math.round(d.x - w), y, Math.round(w * 2), 1, '#fff6a0'); } g.globalAlpha = 1; } if (!d.gone) at(g, durian, d.x, d.y); }
      for (const s of shots) { box(g, Math.round(s.x) - 5, Math.round(s.y) - 1, 9, 3, '#ff9a3a'); box(g, Math.round(s.x) - 3, Math.round(s.y), 8, 1, '#fff6c0'); }
      for (const e of foes) { const im = { saucer, sotong, thief, boss: bossArt }[e.kind](Math.floor(e.t * 6) & 1); at(g, im, e.x, e.y); if (e.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; at(g, im, e.x, e.y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
      for (const b of bombs) { oval(g, Math.round(b.x), Math.round(b.y), 4, 4, OUT); oval(g, Math.round(b.x), Math.round(b.y), 3, 3, '#6a2a8a'); box(g, Math.round(b.x) - 1, Math.round(b.y) - 2, 2, 2, '#f0a8ff'); }
      for (const p of gifts) { const y = p.y + Math.sin(t * 5) * 2; oval(g, Math.round(p.x), Math.round(y), 12, 12, '#fff6a033'); at(g, p.kind === 'teh' ? teh : topi, p.x, y); }
      for (const p of [...P].sort(a => a === mine ? 1 : -1)) if (p.lives > 0 && (p.safe <= 0 || Math.floor(t * 12) & 1)) { at(g, kapcaiArt(f, p.i), p.x, p.y); const pet = G.pets?.[p.i]; if (pet) petAt(g, pet.sit[f], p.x - 13, p.y); if (p.shield) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t; box(g, Math.round(p.x + Math.cos(a) * 24), Math.round(p.y + Math.sin(a) * 18), 2, 2, i % 3 ? '#8fe0f8' : '#ffffff'); } if (two && t < 6) sign(g, names[p.i] || '', p.x, p.y - 26, '#ffffff', OUT); }
      for (const b of bits) box(g, Math.round(b.x), Math.round(b.y), b.t > .3 ? 3 : 2, b.t > .3 ? 3 : 2, b.c); g.restore();
      box(g, 0, 0, AW, 13, '#120c26'); sign(g, num(G.score), 20, 3, '#ffe45a'); P.forEach((p, n) => { for (let i = 0; i < 3; i++) { const x = AW - 36 + i * 12 - (two ? (1 - n) * 42 : 0); oval(g, x, 7, 4, 4, i < p.lives ? n ? '#ff9ac0' : '#ffd23e' : '#3a3058'); box(g, x, 6, 4, 2, i < p.lives ? '#5ab8d8' : '#2a2248'); } });
      for (let i = 0; i < 3; i++) if (!trees[i].gone) { const x = (two ? 104 : 142) + i * 9; oval(g, x, 7, 3, 3, '#a4b83e'); box(g, x, 3, 1, 2, '#8a5a34'); } if (mine.twin) box(g, 42, 11, Math.round(mine.twin / 9 * 56), 1, '#f0c890');
      if (boss) { box(g, 58, 17, 102, 5, OUT); box(g, 59, 18, Math.round(100 * boss.hp / boss.max), 3, '#e0404a'); }
      if (t - noteAt < 1.5 && !G.hush) sign(g, note, AW / 2, 34, '#ffffff', '#3a1a5a'); if (two && mine.lives <= 0 && !G.over) sign(g, 'TENGOK KAWAN MAIN', AW / 2, 50, '#8fe0f8', '#1a1238');
    };
    return G;
  }

  /* ---------- Susun Kuih ---------- */

  const CELL = 14, COLS = 7, ROWS2 = 10, BX = 59, BY = 6;
  const square = (s, a, b) => { pill(s, 1, 1, 12, 12, 2, a); if (b) box(s, 1, 7, 12, 6, b); box(s, 2, 1, 9, 1, lt(a, .6)); box(s, 12, 3, 1, 9, dk(b || a, .22)); };
  const KUIH = [
    ['Onde-onde', s => { orb(s, 7, 7, 6, 6, '#6fb84a'); specks(s, 16, 7, 6, 5, 5, ['#ffffff', '#f4f8e4'], 5); }],
    ['Kuih angku', s => { orb(s, 7, 7, 6, 5, '#e0383e'); for (const [x, y, w] of [[5, 5, 4], [4, 7, 6], [6, 3, 2], [6, 9, 2]]) box(s, x, y, w, 1, '#ff9a8a'); box(s, 2, 12, 10, 1, '#4f9a4a'); }],
    ['Kuih lapis', s => { square(s, '#f8a0bc'); for (const y of [3, 7, 11]) box(s, 1, y, 12, 2, '#fff4f4'); box(s, 1, 1, 12, 2, '#e8507a'); }],
    ['Karipap', s => { for (let y = 0; y < 9; y++) { const w = Math.round(6.2 * Math.sqrt(1 - ((8 - y) / 9) ** 2)); for (let x = -w; x < w; x++) box(s, 7 + x, 3 + y, 1, 1, shadeOf('#eeaa42', -x / 9 + .2 - y * .03, x + 9, y)); } box(s, 1, 11, 12, 1, '#c87a24'); for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; box(s, Math.round(6.5 + Math.cos(a) * 5.4), Math.round(10 + Math.sin(a) * 8), 2, 2, i % 2 ? '#c87a24' : '#ffe0a0'); } box(s, 5, 6, 3, 1, '#ffe0a0'); }],
    ['Talam keladi', s => { square(s, '#fff8ee', '#9a6ac8'); box(s, 3, 9, 2, 1, '#c8a4e8'); box(s, 8, 10, 2, 1, '#c8a4e8'); }],
    ['Pulut tai tai', s => { square(s, '#fbf6ea'); specks(s, 14, 7, 7, 5, 5, ['#3f7ad0', '#6fa4e8'], 9, 3, 2); }],
  ];
  const BURNT = 6, SMALLS = ['#6fb84a', '#e0383e', '#f8a0bc', '#eeaa42', '#9a6ac8', '#6fa4e8', '#4a3a3e'];
  const kuihPic = k => once('kuih' + k, CELL, CELL, g => part(g, s => k === BURNT ? (orb(s, 7, 7, 6, 5, '#4a3a3e'), specks(s, 7, 7, 7, 4, 3, ['#8a5a3a', '#e07a3a'], 3)) : KUIH[k][1](s), .84));
  const dapur = once('dapurback', AW, AH, g => {
    box(g, 0, 0, AW, AH, '#7fc4b4'); for (let y = 0; y < AH; y += 12) for (let x = 0; x < AW; x += 12) { box(g, x, y, 11, 11, (x + y) / 12 & 1 ? '#a4dccc' : '#94d2c2'); box(g, x, y, 11, 1, '#c8f0e4'); }
    box(g, BX - 5, 0, COLS * CELL + 10, AH, OUT); box(g, BX - 4, 0, COLS * CELL + 8, AH - 1, '#c98a4e'); box(g, BX - 4, 0, 1, AH - 1, '#f0c088'); box(g, BX - 1, 0, COLS * CELL + 2, BY + ROWS2 * CELL + 1, OUT); for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS2 + 1; r++) box(g, BX + c * CELL, BY + (r - 1) * CELL, CELL, CELL, (c + r) % 2 ? '#3a2c4c' : '#42335a');
    for (const [x, y, w, h] of [[4, 8, 46, 40], [4, 54, 46, 26], [4, 86, 46, 36], [166, 8, 46, 46], [166, 60, 46, 62]]) { box(g, x, y, w, h, OUT); box(g, x + 1, y + 1, w - 2, h - 2, '#fff4dc'); box(g, x + 1, y + 1, w - 2, 1, '#ffffff'); box(g, x + 1, y + h - 3, w - 2, 2, '#e4c89a'); }
  });
  // vs: a friend plays at the same time. Good moves send burnt kuih to their tray.
  function kuihGame({ vs = null } = {}) {
    const G = { score: 0, over: false, beeps: [], out: [], level: 1, cleared: 0, vs, sent: 0, junk: 0, other: null, won: false }, B = Array.from({ length: ROWS2 }, () => Array(COLS).fill(-1));
    let t = 0, piece, coming, state = 'fall', at2 = 0, chain = 0, gone = [], pops = [], drop = 0, wait = 0, slide = 0, count = 0, note = '', noteAt = -9; const falls = {};
    const kinds = () => Math.min(6, 4 + (G.level > 2) + (G.level > 5)), one = () => count > 8 && Math.random() < Math.min(.16, .04 + G.level * .015) ? BURNT : Math.random() * kinds() | 0;
    // r is where the second kuih sits: right, below, left or above
    const TURN = [[1, 0], [0, 1], [-1, 0], [0, -1]], cells = (p, x = p.x, y = p.y, r = p.r) => [[x, y, p.a], [x + TURN[r][0], y + TURN[r][1], p.b]];
    const fits = (p, x, y, r) => cells(p, x, y, r).every(([c, q]) => c >= 0 && c < COLS && q < ROWS2 && (q < 0 || B[q][c] < 0));
    const fresh = () => ({ a: one(), b: one() }), speed = () => Math.max(.1, .74 - G.level * .062);
    // burnt kuih from your friend land on top
    function burn() { let n = Math.min(5, G.junk), did = 0; G.junk -= n; while (n-- > 0) { const open = [...Array(COLS).keys()].filter(c => B[2][c] < 0); if (!open.length) break; const c = pickOne(open); let y = ROWS2 - 1; while (B[y][c] >= 0) y--; B[y][c] = BURNT; did++; } if (did) { G.beeps.push('lost'); note = 'HANGUS!'; noteAt = t; } }
    function spawn() { if (G.junk) burn(); count++; piece = { ...coming, x: 3, y: 0, r: 3 }; coming = fresh(); drop = 0; wait = 0; if (!fits(piece, 3, 0, 3)) { G.over = true; } }
    function groups() {
      const seen2 = new Set(), out = []; for (let y = 0; y < ROWS2; y++) for (let x = 0; x < COLS; x++) {
        const k = B[y][x]; if (k < 0 || k === BURNT || seen2.has(y * 9 + x)) continue; const list = [], todo = [[x, y]]; seen2.add(y * 9 + x);
        while (todo.length) { const [a, b] = todo.pop(); list.push([a, b]); for (const [i, j] of TURN) { const c = a + i, d = b + j; if (c >= 0 && c < COLS && d >= 0 && d < ROWS2 && B[d][c] === k && !seen2.has(d * 9 + c)) { seen2.add(d * 9 + c); todo.push([c, d]); } } }
        if (list.length >= 3) out.push(...list);
      } return out;
    }
    function settle2() {
      gone = groups(); if (!gone.length) { state = 'fall'; if (chain > 1) { note = `KOMBO x${chain}`; noteAt = t; } chain = 0; return spawn(); }
      chain++; state = 'pop'; at2 = 0; const extra = [];
      for (const [x, y] of gone) for (const [i, j] of TURN) if (B[y + j]?.[x + i] === BURNT && !extra.some(e => e[0] === x + i && e[1] === y + j)) extra.push([x + i, y + j]);
      const pts = (gone.length * 10 + (gone.length - 3) * 10 + extra.length * 30) * chain * (1 + (G.level - 1) * .25) | 0; G.score += pts; G.cleared += gone.length; if (vs) { let n = (chain - 1) * 2 + Math.max(0, gone.length - 3); const block = Math.min(n, G.junk); G.junk -= block; G.sent += n - block; } G.level = 1 + (G.cleared / 18 | 0); gone.push(...extra); G.beeps.push(chain > 1 ? 'chain' : 'clear'); pops.push({ x: gone[0][0], y: gone[0][1], n: pts, t: 0 });
    }
    function lock() { let out = false; for (const [x, y, k] of cells(piece)) { if (y < 0) out = true; else B[y][x] = k; } piece = null; G.beeps.push('land'); gravity(); if (out && !groups().length) G.over = true; }
    function gravity() { let moved = false; for (let x = 0; x < COLS; x++) { let w = ROWS2 - 1; for (let y = ROWS2 - 1; y >= 0; y--) if (B[y][x] >= 0) { if (w !== y) { B[w][x] = B[y][x]; B[y][x] = -1; falls[w * 9 + x] = w - y; moved = true; } w--; } } state = 'drop'; at2 = moved ? 0 : .3; }
    G.tray = () => B.map(r => r.map(k => k < 0 ? '.' : k).join('')).join('');
    G.state = () => ({ b: G.tray(), sc: G.score }); G.hear = d => { G.other = { tray: String(d.b).slice(0, 70).replace(/[^.0-6]/g, '.'), score: +d.sc || 0 }; };
    coming = fresh(); spawn(); G.peek = () => ({ B, piece, coming, state, fits, COLS, ROWS2 });
    G.step = (dt, k) => {
      t += dt; for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1); if (G.over) return; at2 += dt;
      if (state === 'pop') { if (at2 > .32) { for (const [x, y] of gone) B[y][x] = -1; gone = []; gravity(); } return; }
      if (state === 'drop') { if (at2 > .2) { for (const q in falls) delete falls[q]; settle2(); } return; }
      const p = piece, shift = d => { if (fits(p, p.x + d, p.y, p.r)) { p.x += d; G.beeps.push('tick'); wait = Math.min(wait, .25); return true; } };
      // hold left or right to keep sliding
      const way = (k.r ? 1 : 0) - (k.l ? 1 : 0); if (k.tap.l) { shift(-1); slide = -.17; } else if (k.tap.r) { shift(1); slide = -.17; } else if (way) { slide += dt; if (slide > .06) { slide = 0; shift(way); } }
      if (k.tap.u || k.tap.a) { const r = (p.r + 1) % 4, kick = [[0, 0], [-1, 0], [1, 0], [0, -1]].find(([a, b]) => fits(p, p.x + a, p.y + b, r)); if (kick) { p.x += kick[0]; p.y += kick[1]; p.r = r; G.beeps.push('turn'); } }
      drop += dt * (k.d ? Math.max(1, speed() / .045) : 1); while (drop >= speed()) { drop -= speed(); if (fits(p, p.x, p.y + 1, p.r)) { p.y++; wait = 0; if (k.d) G.score++; } else { drop = 0; break; } }
      if (!fits(p, p.x, p.y + 1, p.r)) { wait += dt * (k.d ? 4 : 1); if (wait > .42) lock(); }
    };
    G.draw = (g, calm2) => {
      g.drawImage(dapur, 0, 0); if (G.pets?.[0]) petAt(g, G.pets[0].sit[Math.floor(t * 1.4) & 1], 189, 148); const put2 = (k, x, y) => g.drawImage(kuihPic(k), Math.round(BX + x * CELL), Math.round(BY + y * CELL)); g.save(); g.beginPath(); g.rect(BX, 0, COLS * CELL, BY + ROWS2 * CELL); g.clip();
      if (piece && state === 'fall' && !G.over) { let y = piece.y; while (fits(piece, piece.x, y + 1, piece.r)) y++; g.globalAlpha = .28; for (const [c, r, k] of cells(piece, piece.x, y)) put2(k, c, r); g.globalAlpha = 1; }
      for (let y = 0; y < ROWS2; y++) for (let x = 0; x < COLS; x++) { const k = B[y][x]; if (k < 0) continue; const pop = state === 'pop' && gone.some(e => e[0] === x && e[1] === y), fall = state === 'drop' && falls[y * 9 + x] ? falls[y * 9 + x] * Math.max(0, 1 - at2 / .2) : 0; if (pop && Math.floor(at2 * 16) & 1) { box(g, BX + x * CELL + 1, BY + y * CELL + 1, 12, 12, '#fff6c0'); continue; } put2(k, x, y - fall); }
      if (piece && state === 'fall') for (const [c, r, k] of cells(piece)) put2(k, c, r); g.restore();
      for (const p of pops) sign(g, '+' + p.n, clamp(BX + p.x * CELL + 7, BX + 14, BX + 84), Math.round(BY + p.y * CELL - p.t * 12), '#ffe45a', '#5a2a1a');
      sign(g, 'MARKAH', 27, 13, '#8a4a2a'); sign(g, String(G.score), 27, 27, '#c8343c'); if (!vs) { sign(g, 'TAHAP', 27, 58, '#8a4a2a'); sign(g, String(G.level), 27, 68, '#2f8a6a'); } sign(g, 'LEPAS', 189, 13, '#8a4a2a'); g.drawImage(kuihPic(coming.b), 182, 23); g.drawImage(kuihPic(coming.a), 182, 37);
      if (!vs) { tiny(g, '3 SAMA', 27, 90, '#8a4a2a'); for (let i = 0; i < 3; i++) g.drawImage(kuihPic(1), 5 + i * 15, 99); }
      else { // your friend's tray, small
        box(g, 4, 54, 46, 92, OUT); box(g, 5, 55, 44, 90, '#fff4dc'); tiny(g, vs.name.slice(0, 11), 27, 58, '#c8343c'); box(g, 5, 66, 44, 62, OUT); box(g, 6, 67, 42, 60, '#3a2c4c'); const T = G.other?.tray || ''; for (let i = 0; i < T.length; i++) if (T[i] !== '.') { const x = 6 + i % COLS * 6, y = 67 + (i / COLS | 0) * 6, c = SMALLS[T[i]]; box(g, x, y, 6, 6, dk(c, .3)); box(g, x, y, 5, 5, c); box(g, x, y, 5, 1, lt(c, .5)); } sign(g, String(G.other?.score || 0), 27, 133, '#2f8a6a');
        for (let i = 0; i < Math.min(8, G.junk); i++) { box(g, BX + 2 + i * 12, 1, 9, 5, OUT); box(g, BX + 3 + i * 12, 2, 7, 3, '#e07a3a'); }
      }
      // Nek Som keeps an eye on your work
      g.save(); g.beginPath(); g.rect(167, 61, 44, 59); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(faceFor(vs ? vs.face : 'neksom', G.over ? 2 : t - noteAt < 1.4 || state === 'pop' ? 1 : 0), 164, 62, 58, 60); g.imageSmoothingEnabled = false; g.restore();
      if (t - noteAt < 1.4) sign(g, note, BX + 49, 40, '#ffffff', '#3a1a5a');
    };
    return G;
  }

  /* ---------- Plushies and the claw ---------- */

  const eyes = (s, x, y, d = 4) => { for (const q of [-d, d]) { box(s, x + q - 1, y, 2, 3, OUT); box(s, x + q - 1, y, 1, 1, '#ffffff'); } };
  const PLUSH = [
    { id: 'oyen', name: 'Oyen', col: ['#f09a3a', '#fff0d8'], say: 'Looks exactly like him, but this one lets you hug him.', art: s => { for (const x of [6, 18]) for (let i = 0; i < 6; i++) box(s, x - (i >> 1), 2 + i, 2 + i, 1, '#f09a3a'); orb(s, 13, 18, 8, 6, '#f09a3a'); orb(s, 12, 10, 9, 7, '#f4a444', (x, y) => y < -2 && (x + 20) % 4 < 2 ? '#c86a1e' : 0); orb(s, 12, 13, 4, 3, '#fff4e0'); eyes(s, 12, 9); box(s, 11, 12, 2, 1, '#e0607a'); orb(s, 13, 20, 4, 3, '#fff4e0'); } },
    { id: 'ikan', name: 'Ikan kembung', col: ['#5a9ad8', '#e8f4fc'], say: 'Soft, blue, and it never smells like a fish.', art: s => { for (let i = 0; i < 7; i++) box(s, 18 + i, 12 - i, 1, 1 + i * 2, '#3f7ac0'); orb(s, 11, 12, 9, 7, '#5a9ad8', (x, y) => y > 2 ? '#e8f4fc' : (x + y + 40) % 5 === 0 && x > -3 ? '#8ac0f0' : 0); box(s, 9, 3, 6, 3, '#3f7ac0'); oval(s, 6, 10, 2, 2, '#ffffff'); box(s, 5, 10, 2, 2, OUT); box(s, 3, 14, 3, 1, '#2a5a94'); } },
    { id: 'durian', name: 'Durian', col: ['#a4b83e', '#e8e88a'], say: 'The spikes are made of felt. The smell is made of nothing, thank goodness.', art: s => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; box(s, Math.round(12 + Math.cos(a) * 10) - 1, Math.round(14 + Math.sin(a) * 9) - 1, 3, 3, '#8aa03a'); } orb(s, 12, 14, 9, 8, '#a4b83e', (x, y) => (x + 40) % 4 === 1 && (y + 40) % 4 === 1 ? '#e8e88a' : 0); box(s, 11, 2, 3, 5, '#8a5a34'); eyes(s, 12, 12); box(s, 11, 16, 3, 1, OUT); } },
    { id: 'hantu', name: 'Hantu comel', col: ['#f4f0ff', '#c8b8f0'], say: 'A tiny ghost. It is more scared of you.', art: s => { orb(s, 12, 11, 9, 9, '#f6f2ff'); box(s, 3, 11, 18, 9, '#f0eaff'); for (let i = 0; i < 4; i++) box(s, 4 + i * 5, 20, 3, 3, '#d8ccf4'); eyes(s, 12, 9); oval(s, 12, 15, 2, 2, '#e0607a'); box(s, 5, 13, 3, 1, '#f8b0c8'); box(s, 17, 13, 3, 1, '#f8b0c8'); } },
    { id: 'penyu', name: 'Penyu', col: ['#4f9a5a', '#a8d87a'], say: 'Ninety years old in turtle years. Brand new in plushie years.', art: s => { for (const [x, y] of [[4, 18], [16, 19], [6, 7], [17, 8]]) orb(s, x, y, 3, 3, '#a8d87a'); orb(s, 20, 13, 4, 4, '#a8d87a'); box(s, 21, 11, 2, 2, OUT); orb(s, 11, 13, 9, 7, '#4f9a5a', (x, y) => (Math.abs(x) + Math.abs(y) * 1.4 + 1 | 0) % 6 === 0 ? '#2f6a3e' : 0); } },
    { id: 'ayam', name: 'Ayam', col: ['#fff6e8', '#e0404a'], say: 'One of the kampung chickens. Kak Lina says it is not hers either.', art: s => { box(s, 9, 1, 3, 3, '#e0404a'); box(s, 12, 0, 3, 4, '#e0404a'); orb(s, 12, 14, 9, 8, '#fff6e8'); orb(s, 12, 8, 6, 5, '#fffaf0'); orb(s, 18, 15, 3, 4, '#f0dcc0'); eyes(s, 11, 6, 3); box(s, 10, 9, 3, 2, '#f6a82a'); box(s, 10, 11, 2, 2, '#e0404a'); for (const x of [8, 14]) box(s, x, 21, 3, 2, '#f6a82a'); } },
    { id: 'kopi', name: 'Cawan kopi', col: ['#fffdf6', '#3f9a6c'], say: 'A cup of kopi you can squeeze. Uncle has three of these.', art: s => { orb(s, 19, 14, 4, 4, '#fffdf6'); box(s, 18, 13, 2, 3, '#6b4a5a'); for (let y = 0; y < 14; y++) { const w = 8 - (y > 9 ? y - 9 : 0); for (let x = -w; x < w; x++) box(s, 10 + x, 7 + y, 1, 1, y === 6 || y === 7 ? (x + 20) % 4 < 2 ? '#3f9a6c' : '#e0404a' : shadeOf('#fffaf0', -x / 9 + .1, x + 20, y)); } oval(s, 10, 7, 8, 3, '#fffdf6'); oval(s, 10, 7, 6, 2, '#6b3a22'); eyes(s, 10, 10, 3); } },
    { id: 'bintang', name: 'Bintang', col: ['#ffd23e', '#fff6b0'], say: 'A little star. It looks very proud of itself.', art: s => { for (let y = 0; y < 22; y++) for (let x = 0; x < 24; x++) { const a = Math.atan2(y - 12, x - 12) + Math.PI / 2, r = Math.hypot(x - 12, y - 12), q = Math.abs(((a / TAU * 5 % 1) + 1) % 1 - .5) * 2; if (r < 6 + q * 5.4) box(s, x, y, 1, 1, shadeOf('#ffd23e', glow((x - 12) / 11, (y - 12) / 11), x, y)); } eyes(s, 12, 10, 3); box(s, 11, 14, 3, 1, OUT); } },
  ];
  // Uncle's old token, for beating his score. It isn't in the claw machine.
  const GOLD = { id: 'emas', name: 'Uncle\'s lucky token', col: ['#ffc62e', '#fff0a0'], say: 'It is a bit scratched. It still works.', art: s => { orb(s, 12, 12, 10, 10, '#f0b02a'); oval(s, 12, 12, 7, 7, '#d8901a'); oval(s, 12, 12, 6, 6, '#ffd050'); sign(s, '8', 12, 9, '#a85a14'); } };
  const plushPic = p => once('plush' + p.id, 26, 26, g => part(g, s => p.art(s), .82));
  const charmOf = id => [...PLUSH, GOLD].find(p => p.id === id);

  const RAIL = 24, FLOOR = 134, CHUTE = 30;
  const glass = once('glassback', AW, AH, g => {
    for (let y = 0; y < AH; y++) box(g, 0, y, AW, 1, mix('#4ac0d0', '#f8a8d0', y / AH)); for (let i = 0; i < 40; i++) { const x = hash(i, 41) * AW | 0, y = hash(i, 42) * 100 | 0; box(g, x, y, 1, 3, '#ffffff88'); box(g, x - 1, y + 1, 3, 1, '#ffffff88'); }
    for (let i = 0; i < 9; i++) { const c = ['#f0607a', '#ffd23e', '#6fd08a', '#6fb4f0'][i % 4]; for (let k = 0; k < 8; k++) box(g, i * 24 + (k >> 1) + 2, 14 + k, 20 - (k >> 1) * 2 - k, 1, c); } box(g, 0, 13, AW, 2, '#ffffff'); box(g, 0, FLOOR + 5, AW, 12, '#c8508a'); box(g, 0, FLOOR + 5, AW, 1, '#ffb0d8');
  });
  function clawGame(luck = 0) {
    const G = { score: 0, over: false, beeps: [], won: null, claw: 1 }, toys = [];
    // two rows of toys, the back one a little higher
    const pile = [...PLUSH, ...PLUSH].map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]); for (let i = 0; i < 6; i++) toys.push({ p: pile[i], x: 80 + i * 23 + rand(-2, 2), y: FLOOR - 21, back: 1, lean: rand(-1, 1) }); for (let i = 0; i < 6; i++) toys.push({ p: pile[i + 6], x: 70 + i * 24 + rand(-2, 2), y: FLOOR - 8, lean: rand(-1, 1) });
    let t = 0, x = CHUTE, y = RAIL + 16, v = 0, sway = 0, sv = 0, phase = 'move', at2 = 0, left = 30, open = 1, held2 = null, slip = false, note = 'PILIH SATU!'; const low = () => FLOOR - 24;
    // The toy nearest under the claw, and whether it is lined up well enough to be sure
    const aim = () => { const cx = x + sway, o = toys.filter(o => !o.fall && Math.abs(o.x - cx) < 13).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0]; return o && { o, off: Math.abs(o.x - cx), sure: Math.abs(o.x - cx) < 4 + luck * 1.5 }; };
    let target = null; G.peek = () => ({ x, phase, toys });
    G.step = (dt, k) => {
      t += dt; at2 += dt; const want = phase === 'move' ? ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * 46 : phase === 'home' ? Math.sign(CHUTE - x) * Math.min(52, Math.abs(CHUTE - x) * 8) : 0, was = v; v += clamp(want - v, -260 * dt, 260 * dt); x = clamp(x + v * dt, CHUTE, AW - 18);
      sv += (-(v - was) / Math.max(dt, .001) * .005 - sway * 26 - sv * 7) * dt; sway = clamp(sway + sv * dt * 8, -2, 2);
      if (phase === 'move') { left -= dt; if (Math.abs(v) > 20 && Math.floor(t * 9) !== Math.floor((t - dt) * 9)) G.beeps.push('motor'); if (left <= 0 || (k.tap.a || k.tap.d) && x > 58) { phase = 'down'; at2 = 0; note = ''; v = 0; sv = 0; target = aim(); G.beeps.push('beam'); } }
      else if (phase === 'down') {
        y += 44 * dt; const hit = target?.o, stop = hit ? hit.y - 14 : low(); if (y >= stop) { y = stop; phase = 'grab'; at2 = 0; if (hit) { held2 = hit; hit.dx = hit.x - (x + sway); slip = !target.sure && Math.random() > .35 + luck * .2; } }
      } else if (phase === 'grab') { open = Math.max(0, 1 - at2 * 3); if (at2 > .5) { phase = 'up'; at2 = 0; G.beeps.push('turn'); } }
      else if (phase === 'up') { y -= 38 * dt; if (slip && held2 && y < 62) { held2.vy = 0; held2.fall = 1; held2 = null; note = 'ALAMAK!'; G.beeps.push('lost'); open = .4; } if (y <= RAIL + 16) { y = RAIL + 16; phase = 'home'; at2 = 0; } }
      else if (phase === 'home') { if (Math.abs(x - CHUTE) < 1) { phase = 'let'; at2 = 0; if (held2) { held2.vy = 0; held2.fall = 2; G.won = held2.p; held2 = null; } } }
      else if (phase === 'let') { open = Math.min(1, open + dt * 4); if (at2 > (G.won ? .9 : .4)) { G.over = true; if (G.won) G.beeps.push('win'); } }
      if (held2) { held2.x = x + sway + (held2.dx || 0); held2.y = y + 15; } for (const o of toys) if (o.fall) { o.vy += 260 * dt; o.y += o.vy * dt; if (o.fall === 1 && o.y > FLOOR - 12) { o.y = FLOOR - 12; o.fall = 0; } }
    };
    G.draw = g => {
      g.drawImage(glass, 0, 0); const draw2 = o => at(g, plushPic(o.p), o.x, o.y + 1); toys.filter(o => o.back && o !== held2 && !o.fall).forEach(draw2); toys.filter(o => !o.back && o !== held2 && !o.fall).forEach(draw2);
      // where the claw will land, and what it will catch: green is a sure grab, yellow might slip
      if (phase === 'move') { const t2 = aim(); if (t2) { const c = t2.sure ? '#7cf06a' : '#ffd23e', X = Math.round(t2.o.x), Y = Math.round(t2.o.y) - 19 - (Math.floor(t * 4) & 1); for (let i = 0; i < 5; i++) box(g, X - 5 + i, Y + i, 11 - i * 2, 1, c); if (!G.hush) sign(g, t2.sure ? 'PAS!' : 'HAMPIR...', 128, 50, c, OUT); } }
      if (phase === 'move') for (let q = y + 16; q < FLOOR; q += 5) box(g, Math.round(x + sway), q, 1, 2, '#ffffffaa');
      box(g, 0, RAIL - 4, AW, 4, OUT); box(g, 0, RAIL - 3, AW, 2, '#dfe5ee'); const X = Math.round(x), S = Math.round(x + sway); box(g, X - 9, RAIL - 7, 18, 9, OUT); box(g, X - 8, RAIL - 6, 16, 7, '#ffc62e'); box(g, X - 8, RAIL - 6, 16, 1, '#fff0a0'); for (let q = RAIL + 2; q < y; q++) box(g, Math.round(X + (S - X) * (q - RAIL) / (y - RAIL)), q, 2, 1, q % 4 < 2 ? '#6a7488' : '#c4ccd8');
      if (held2) draw2(held2);
      part2(g, S, Math.round(y), open); toys.filter(o => o.fall).forEach(draw2);
      // the chute where prizes come out
      box(g, 4, 98, 52, 52, OUT); box(g, 5, 99, 50, 51, '#ffd23e'); box(g, 5, 99, 50, 2, '#fff6b0'); box(g, 9, 104, 42, 46, '#7a2a5a'); box(g, 9, 104, 42, 5, '#4a1838'); sign(g, 'HADIAH', 30, 114, '#ffe45a'); for (let i = 0; i < 3; i++) box(g, 25 + i * 2, 126 + i * 2, 11 - i * 4, 2, '#ffe45a'); if (G.pets?.[0]) petAt(g, G.pets[0].sit[Math.floor(t * 1.4) & 1], 30, 99);
      for (let i = 0; i < 60; i++) { g.fillStyle = '#ffffff22'; g.fillRect(200 - i, 18 + i * 2, 9, 2); } if (phase === 'move') { box(g, AW - 26, 20, 22, 13, OUT); sign(g, String(Math.max(0, Math.ceil(left))), AW - 15, 23, left < 5 ? '#ff6a5a' : '#ffe45a'); } if (note && !G.hush) sign(g, note, 128, 78, '#ffffff', '#8a2a6a');
    };
    return G;
  }
  function part2(g, x, y, open) { const w = Math.round(4 + open * 5); box(g, x - 6, y - 2, 13, 7, OUT); box(g, x - 5, y - 1, 11, 5, '#c4ccd8'); box(g, x - 5, y - 1, 11, 1, '#ffffff'); for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const o = i < 7 ? 3 + i / 6 * w : 3 + w - (i - 6) * 1.1; const X = Math.round(x + s * o); box(g, X - 1, y + 4 + i, 4, 1, OUT); box(g, X, y + 4 + i, 2, 1, i < 2 ? '#8a94a6' : '#eef2f6'); } }

  /* ---------- The screens before and after a game ---------- */

  const TITLES = { kapcai: ['KAPTEN KAPCAI', '#ffe45a', '#c8343c'], kuih: ['SUSUN KUIH', '#ffffff', '#c8507a'], capit: ['CAPIT SAYANG', '#ffe45a', '#a83a7a'], tarik: ['TEH TARIK', '#ffe8c0', '#a85a24'], lompat: ['LOMPAT LONGKANG', '#c0f8ff', '#2a5a94'], hoki: ['HOKI ANGIN', '#ffffff', '#c8343c'] };
  const big = (g, text, cx, y, c, u) => { const im = once('big' + text + c, text.length * 6 + 4, 12, s => sign(s, text, (text.length * 6 + 4) / 2, 2, c, u)); const w = im.width * 2; g.drawImage(im, Math.round(cx - w / 2), y, w, 24); };
  const demos = {}, fresh = id => { delete demos[id]; };     // each time you walk up, the demo starts over
  // While nobody plays, the machine plays by itself behind its title
  function attract(g, id, t, rows, calm2) {
    const d = demos[id] ||= { G: null, t: 0 }; const dt = Math.min(.05, Math.max(0, t - d.t)); d.t = t;
    if (!d.G || d.G.over) { d.G = { kapcai: kapcaiGame, kuih: kuihGame, capit: clawGame, tarik: MORE.tarikGame, lompat: MORE.lompatGame, hoki: MORE.hokiGame }[id](); d.G.hush = 1; d.n = 0; } d.n += dt; const n = d.n, T = {}; if (id === 'kuih' && Math.floor(n * 1.6) !== Math.floor((n - dt) * 1.6)) T[pickOne(['l', 'r', 'a', 'l', 'r'])] = 1; if (id === 'capit' && n > 2.6 && n - dt <= 2.6) T.a = 1;
    if (!calm2 || n < .1) d.G.step(calm2 ? .8 : dt, d.G.demo ? { tap: T, ...d.G.demo() } : { tap: T, a: id === 'kapcai', u: id === 'kapcai' && Math.sin(n * 1.3) > .5, d: id === 'kapcai' ? Math.sin(n * 1.3) < -.5 : id === 'kuih' && n % 3 > 2.2, r: id === 'capit' && n < 2.4 }); d.G.beeps.length = 0;
    d.G.draw(g, calm2); g.globalAlpha = .68; box(g, 0, 0, AW, AH, '#160f30'); g.globalAlpha = 1; const [name, c, u] = TITLES[id]; big(g, name, AW / 2, 24, c, u); sign(g, 'DEMO', AW / 2, 50, '#c8b8f0');
    if (id === 'capit') { sign(g, 'MENANG SATU HADIAH', AW / 2, 62, '#ffffff'); PLUSH.forEach((p, i) => at(g, plushPic(p), 27 + i * 23, 90)); } else table(g, rows);
    if (calm2 || t % 1.2 < .8) sign(g, 'MASUKKAN TOKEN', AW / 2, 128, '#ffe45a');
  }
  // rows: [{ name, n, mine }], best first
  const plain = t => t.toUpperCase().replace(' + ', '+').slice(0, 12).replace(/[^A-Z0-9 .,'!?&+-]/g, '?');
  function table(g, rows, y = 62) { sign(g, 'MARKAH TERTINGGI', AW / 2, y, '#8fe0f8'); rows.slice(0, 4).forEach((r, i) => { const n = plain(r.name), c = r.mine ? '#ffb0d0' : '#ffffff'; sign(g, String(i + 1), 48, y + 15 + i * 12, '#ffe45a'); sign(g, n, 62 + n.length * 3, y + 15 + i * 12, c); sign(g, num(r.n), 158, y + 15 + i * 12, c); }); }
  function results(g, G, id, rows, t) {
    G.draw(g, 1); g.globalAlpha = .66; box(g, 0, 0, AW, AH, '#160f30'); g.globalAlpha = 1;
    if (id === 'capit') { if (G.won) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .4; for (let r = 26; r < 58; r += 4) box(g, Math.round(AW / 2 + Math.cos(a) * r), Math.round(80 + Math.sin(a) * r * .8), 3, 3, i % 2 ? '#ffe45a' : '#f8a8d0'); } const im = plushPic(G.won); g.drawImage(im, AW / 2 - 39, 42, 78, 78); big(g, 'MENANG!', AW / 2, 12, '#ffe45a', '#a83a7a'); } else big(g, 'ALAMAK!', AW / 2, 60, '#ffffff', '#a83a7a'); return; }
    if (G.vs) { big(g, G.won ? 'AWAK MENANG!' : 'KALAH!', AW / 2, 22, G.won && Math.floor(t * 4) & 1 ? '#ffffff' : '#ffe45a', '#c8343c'); [['AWAK', G.score, '#ffb0d0'], [plain(G.vs.name), G.other?.score || 0, '#ffffff']].forEach(([n, v, c], i) => { sign(g, n, 62 + n.length * 3, 66 + i * 16, c); sign(g, G.few ? String(v) : num(v), 158, 66 + i * 16, c); }); return; }
    big(g, G.won ? 'JUARA!' : G.record ? 'REKOD BARU!' : G.two ? 'TAMAT, KAWAN!' : 'TAMAT', AW / 2, 14, G.record && Math.floor(t * 4) & 1 ? '#ffffff' : '#ffe45a', '#c8343c'); sign(g, 'MARKAH ' + G.score, AW / 2, 44, '#ffffff'); table(g, rows, 66);
  }
  return { plain, kapcaiGame, kuihGame, clawGame, PLUSH, GOLD, plushPic, charmOf, attract, fresh, results, KUIH, kuihPic, kapcaiArt, saucer, sotong, thief, bossArt, durian };
})();
const charmCols = id => ARKED.charmOf(id)?.col || ['#ffffff', '#c0c0c0'];
const PRIZES = [...ARKED.PLUSH, ARKED.GOLD];
// Uncle's scores, and how each machine is played
const CABINETS = {
  kapcai: { name: 'Kapten Kapcai', uncle: 5000, body: '#d8343c', make: () => ARKED.kapcaiGame(), two: o => ARKED.kapcaiGame({ two: true, guest: !o.host, names: o.names }), team: true, every: [.085, .09], drag: true, pair: 'You fly together and share the score.', how: 'Protect the three durians. Shoot the aliens before they carry them off.', keys: 'Arrow keys to fly, hold Space to shoot', touch: 'Drag on the screen to fly and shoot, or use the buttons', pad: ['l', 'u', 'd', 'r', 'a'], act: 'Shoot' },
  kuih: { name: 'Susun Kuih', uncle: 2000, body: '#3f9a7c', make: () => ARKED.kuihGame(), two: o => ARKED.kuihGame(o), every: [.22, .22], best: true, win: n => `${n}'s tray is full. Yours looks delicious.`, lose: () => 'So many burnt kuih! Ask for a rematch.', pair: 'You each get a tray. Big matches send burnt kuih to the other one, and the last one with space wins.', how: 'Put three or more of the same kuih together. Burnt ones only go when you clear a kuih beside them.', keys: 'Left and right to move, Up or Space to turn, Down to drop', touch: 'Use the buttons to move, turn and drop', pad: ['l', 'd', 'r', 'a'], act: 'Turn' },
  tarik: { name: 'Teh Tarik', uncle: 5000, body: '#e0893a', make: () => MORE.tarikGame(), two: o => MORE.tarikGame(o), every: [.12, .12], best: true, drag: true, win: n => `${n} spilled everything. You are the tea master!`, lose: () => 'Tea on the table, tea on the floor. Ask for a rematch.', pair: 'You each pull your own tea. A clean glass shakes the other one\'s arm, and the last one still pouring wins.', how: 'Catch the tea with the cup below. Pull higher for more points, but don\'t spill.', keys: 'Left and right to move the cup, hold Space to pull higher', touch: 'Drag on the screen to move the cup, and drag up to pull higher', pad: ['l', 'r', 'a'], act: 'Pull' },
  lompat: { name: 'Lompat Longkang', uncle: 1500, body: '#3f8fd8', make: () => MORE.lompatGame(), two: o => MORE.lompatGame(o), every: [.1, .1], best: true, tap: true, win: n => `${n} ran out of hearts. You are still running!`, lose: () => 'Too many wet socks. Ask for a rematch.', pair: 'Same road, same time. The last one still running wins.', how: 'You run by yourself. Jump over the drains, land on the stalls, and duck under the pigeons.', keys: 'Space to jump, hold it to jump higher, Down to duck', touch: 'Tap the screen to jump, hold to jump higher, or use the buttons', pad: ['d', 'a'], act: 'Jump' },
  hoki: { name: 'Hoki Angin', uncle: 2500, body: '#3f6ab8', table: true, make: () => MORE.hokiGame(), two: o => MORE.hokiGame(o), every: [.06, .06], drag: true, win: n => `The puck went straight past ${n}. Nice shots!`, lose: n => `${n} was too quick this time. Ask for a rematch.`, pair: 'You both see yourself on the left. The first one with five goals wins.', how: 'Hit the puck into the goal on the right. Win with three goals, then meet the next neighbour.', keys: 'Arrow keys to move, or drag with your mouse', touch: 'Drag anywhere on the screen to move', pad: [], act: '' },
  capit: { name: 'Capit Sayang', body: '#e07ab0', make: luck => ARKED.clawGame(luck), how: 'Line the claw up over a plushie, wait for it to stop swinging, then drop it.', keys: 'Left and right to move, Space to drop', touch: 'Hold the arrows to move, then drop', pad: ['l', 'r', 'a'], act: 'Drop' },
};

// The machine up close: a coloured frame around the screen, and the controls below it
for (const id in CABINETS) ZOOMS[id] = { back(g) {
  const c = CABINETS[id].body, b = (...a) => box(g, ...a); b(0, 0, ZW, ZH, dk(c, .1)); b(0, 0, ZW, 2, lt(c, .5)); b(0, 0, 2, ZH, lt(c, .3)); b(ZW - 2, 0, 2, ZH, dk(c, .4)); for (let i = 0; i < 24; i++) { b(4 + i * 10, 4, 3, 3, dk(c, .45)); }
  b(AT[0] - 5, AT[1] - 3, AW + 10, AH + 7, OUT); b(AT[0] - 4, AT[1] - 2, AW + 8, AH + 5, '#3a3048'); b(AT[0] - 1, AT[1] - 1, AW + 2, AH + 2, '#120c1a'); for (let i = 0; i < 22; i++) b(0, 167 + i, ZW, 1, mix(lt(c, .3), dk(c, .2), i / 22)); b(0, 166, ZW, 1, '#ffffff'); b(0, 188, ZW, 2, dk(c, .5)); if (CABINETS[id].table) return;
  oval(g, 52, 180, 14, 6, dk(c, .45)); oval(g, 52, 179, 12, 5, '#33283f'); for (const x of [168, 196]) { oval(g, x, 180, 11, 6, dk(c, .45)); }
} };

/* ---------- Furniture ---------- */

// An upright cabinet: a lit sign, a screen with something moving on it, a joystick and two buttons
function cabinetArt(kind, f) {
  const g = sheet(50, 84), b = (...a) => box(g, ...a), c = CABINETS[kind].body, d = dk(c, .3);
  slab(g, 4, 3, 42, 6, 72, d); b(5, 9, 40, 12, OUT); b(6, 10, 38, 10, lt(c, .1)); b(6, 10, 38, 1, '#ffffff'); tiny(g, { kapcai: 'KAPCAI', kuih: 'KUIH', tarik: 'TEH TARIK', lompat: 'LOMPAT' }[kind], 25, 13, f % 2 ? '#ffffff' : '#ffe45a'); for (let i = 0; i < 9; i++) b(7 + i * 4, 21, 2, 1, (i + f) % 3 ? '#8a6a2a' : '#fff0a0');
  b(8, 23, 34, 25, OUT); b(9, 24, 32, 23, '#33283f'); b(11, 26, 28, 19, '#1a1238'); const p = (x, y, w, h, q) => b(11 + x, 26 + y, w, h, q);
  if (kind === 'kapcai') { p(0, 0, 28, 19, '#2a1f5a'); p(0, 15, 28, 4, '#3f6a44'); for (const [x, y] of [[3, 2], [12, 4], [20, 1], [25, 6]]) p(x, y, 1, 1, '#ffffff'); const y = 7 + (f % 4 < 2 ? 0 : 1); p(3, y, 7, 2, '#e0404a'); p(5, y - 2, 3, 2, '#ffd23e'); p(3, y + 2, 2, 2, '#c4ccd8'); p(8, y + 2, 2, 2, '#c4ccd8'); p(12 + f * 3 % 9, y, 3, 1, '#fff6c0'); p(20 - f, 5 + f % 2, 6, 2, '#c49ae8'); p(22 - f, 3 + f % 2, 2, 2, '#a9ecf4'); p(7, 14, 3, 3, '#a4b83e'); p(17, 14, 3, 3, '#a4b83e'); }
  else if (kind === 'tarik') { p(0, 0, 28, 19, '#3a5068'); for (let i = 0; i < 7; i++) p(i * 4, 0, 4, 3, i % 2 ? '#fff4dc' : '#d8484a'); p(0, 16, 28, 3, '#c98a4e'); const x = [9, 12, 16, 18, 18, 15, 12, 9][f % 8]; p(x, 4, 6, 3, '#dfe5ee'); for (let i = 0; i < 7; i++) p(Math.round(x + (13 - x) * i / 14), 6 + i, 2, 1, i % 3 ? '#d08a48' : '#ffd8a0'); p(10, 12, 8, 1, '#fff6e4'); p(10, 13, 7, 3, '#c4ced8'); p(17, 13, 2, 2, '#8a94a6'); p(3, 12, 3, 4, '#c8803e'); p(3, 12, 3, 1, '#fff6e4'); p(23, 12, 3, 4, '#c8803e'); p(23, 12, 3, 1, '#fff6e4'); }
  else if (kind === 'lompat') { p(0, 0, 28, 19, '#8fd4ee'); for (let i = 0; i < 5; i++) { const x = (i * 9 - f % 9 + 36) % 45 - 9, w = Math.min(28, x + 8) - Math.max(0, x); if (w > 0) { p(Math.max(0, x), 4, w, 11, ['#e58f8a', '#8fbbd8', '#a9d6a8', '#f3cf86', '#b8a6de'][i]); p(Math.max(0, x), 9, w, 1, '#ffffff'); } } p(0, 15, 28, 4, '#d8bc98'); p(0, 15, 28, 1, '#fff0d4'); const g1 = 27 - f * 4; for (let x = g1; x < g1 + 6; x++) if (x >= 0 && x < 28) p(x, 15, 1, 4, '#3f93ae'); const y = [9, 9, 7, 4, 3, 4, 7, 9][f % 8]; p(8, y, 3, 3, '#8a9446'); p(8, y + 3, 3, 2, '#d9343c'); p(f % 2 ? 8 : 9, y + 5, 2, 1, '#ffffff'); p(20 - f, 6, 2, 2, '#ffd84a'); }
  else { p(0, 0, 28, 19, '#7fc4b4'); p(7, 0, 14, 19, '#33284a'); const C = ['#6fb84a', '#e0383e', '#f8a0bc', '#eeaa42', '#9a6ac8']; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) if (r || i !== 2) p(8 + i * 3, 9 + r * 3, 3, 3, C[(i * 2 + r) % 5]); p(14, f % 4 * 2, 3, 3, C[1]); p(14, f % 4 * 2 + 3, 3, 3, C[3]); p(1, 3, 5, 4, '#fff4dc'); p(22, 3, 5, 7, '#fff4dc'); }
  for (let i = 0; i < 9; i++) b(30 - i, 26 + i, 3, 1, '#ffffff2a');
  // the control panel leans out towards you
  for (let i = 0; i < 9; i++) b(5 - (i >> 2), 49 + i, 40 + (i >> 2) * 2, 1, i ? lt(c, .25 - i * .02) : '#ffffff'); b(3, 58, 44, 3, dk(c, .4)); b(13, 47, 2, 7, '#33283f'); oval(g, 14, 47, 3, 3, '#e0404a'); b(12, 45, 2, 1, '#ffb0a8'); for (const [x, q] of [[29, '#ffe45a'], [37, '#5fc8e8']]) { oval(g, x, 53, 3, 2, OUT); oval(g, x, 52, 3, 2, q); b(x - 1, 51, 2, 1, '#ffffff'); }
  b(18, 65, 14, 10, '#33283f'); b(20, 67, 4, 5, '#c4ccd8'); b(27, 67, 3, 5, '#c4ccd8'); b(22, 68, 1, 3, OUT); b(28, 68, 1, 3, OUT); b(27, 66, 3, 1, f % 2 ? '#ff6a5a' : '#8a2a2a'); return finish(g, .06, .16, .82);
}
function clawArt(f) {
  const g = sheet(62, 94), b = (...a) => box(g, ...a), c = '#e07ab0'; slab(g, 4, 3, 54, 7, 80, c); b(6, 11, 50, 12, OUT); b(7, 12, 48, 10, '#a83a7a'); sign(g, 'CAPIT', 31, 14, f % 2 ? '#ffffff' : '#ffe45a'); b(6, 24, 50, 38, OUT); for (let y = 0; y < 36; y++) b(7, 25 + y, 48, 1, mix('#6fd0dc', '#fbc0dc', y / 36));
  const T = ['#f4a444', '#5a9ad8', '#a4b83e', '#f6f2ff', '#4f9a5a', '#fffaf0', '#ffd23e', '#f088aa']; for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - r; i++) { const x = 13 + i * 8 + r * 4, y = 57 - r * 6, q = T[(i * 3 + r * 5) % 8]; oval(g, x, y, 5, 4, OUT); oval(g, x, y, 4, 3, q); b(x - 2, y - 1, 1, 2, OUT); b(x + 1, y - 1, 1, 2, OUT); }
  const x = [18, 22, 28, 34, 38, 34, 28, 22][f % 8]; b(7, 27, 48, 2, '#dfe5ee'); b(x - 3, 26, 7, 4, '#ffc62e'); b(x, 30, 1, 7, '#6a7488'); b(x - 2, 36, 5, 2, '#c4ccd8'); b(x - 4, 38, 2, 4, '#eef2f6'); b(x + 3, 38, 2, 4, '#eef2f6'); for (let i = 0; i < 24; i++) b(48 - i, 26 + i, 4, 1, '#ffffff33');
  for (let i = 0; i < 6; i++) b(4, 63 + i, 54, 1, lt(c, .3 - i * .04)); b(38, 61, 2, 5, '#33283f'); oval(g, 39, 61, 3, 3, '#5fc8e8'); oval(g, 48, 66, 3, 2, '#e0404a'); b(10, 71, 20, 13, OUT); b(11, 72, 18, 11, '#4a1838'); b(11, 72, 18, 3, '#7a2a5a'); tiny(g, 'HADIAH', 43, 75, '#ffffff'); return finish(g, .06, .16, .82);
}
// Air hockey: Kavin and Xin Yi play all day
function hockeyTable(f) {
  const g = sheet(110, 58), b = (...a) => box(g, ...a); for (const x of [10, 94]) b(x, 40, 7, 15, '#4a4078'); slab(g, 3, 4, 104, 34, 11, '#3f6ab8', '#f0f6fc'); b(8, 8, 94, 26, '#dff0fa'); for (let y = 10; y < 34; y += 4) for (let x = 10; x < 102; x += 4) b(x, y, 1, 1, '#a9cce0'); b(54, 8, 2, 26, '#f0607a'); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; b(Math.round(55 + Math.cos(a) * 9), Math.round(21 + Math.sin(a) * 7), 2, 1, '#f0607a'); } b(5, 14, 4, 14, OUT); b(101, 14, 4, 14, OUT);
  const q = f / 12, x = Math.round(q < .5 ? 22 + q * 2 * 66 : 88 - (q - .5) * 2 * 66), y = Math.round(21 + Math.sin(q * TAU * 1.5) * 8); oval(g, x + 1, y + 1, 3, 2, '#7a98b0'); oval(g, x, y, 3, 2, '#e0404a'); for (const [X, Y, c] of [[15, 21 + Math.round(Math.sin(q * TAU) * 6), '#ffd23e'], [95, 21 + Math.round(Math.sin(q * TAU + 2) * 6), '#4fae7a']]) { oval(g, X, Y + 1, 5, 3, OUT); oval(g, X, Y, 4, 3, c); oval(g, X, Y - 1, 2, 1, lt(c, .5)); } return finish(g, .05, .16);
}
function tokenCounter(f) {
  const g = sheet(118, 50), b = (...a) => box(g, ...a); slab(g, 2, 18, 114, 9, 21, '#5a3f98', '#ffd23e'); for (let i = 6; i < 112; i += 18) { b(i, 30, 15, 11, '#483080'); b(i, 30, 15, 1, '#8a6ad0'); oval(g, i + 7, 35, 3, 3, '#ffc62e'); b(i + 6, 34, 2, 3, '#a87a14'); }
  // a jar of tokens, the change machine and a bell
  for (let i = 0; i < 12; i++) oval(g, 16 + i % 4 * 4, 19 - (i >> 2) * 3, 2, 1, i % 2 ? '#ffc62e' : '#e0a020'); b(12, 7, 20, 15, '#d8f0f844'); b(12, 6, 20, 2, '#e0404a'); b(12, 8, 1, 13, '#ffffff'); b(31, 8, 1, 13, '#a9c8d8'); b(48, 5, 24, 18, '#e0404a'); b(48, 5, 24, 2, '#ff9a8a'); b(51, 9, 18, 7, '#1a1238'); tiny(g, 'TOKEN', 60, 10, f ? '#ffe45a' : '#ff9a3a'); b(56, 18, 8, 3, OUT); oval(g, 90, 21, 6, 2, '#a87a14'); oval(g, 90, 18, 5, 4, '#ffc62e'); b(89, 12, 2, 3, '#ffc62e'); return finish(g, .05, .16);
}
// A little sampan that rocks when you put a token in
// A machine that isn't ready yet, under a dust sheet with a tag on it. wide is a table instead of a cabinet.
function coveredArt(c, wide, seed) {
  const W = wide ? 112 : 54, H = wide ? 60 : 86, g = sheet(W, H), top = wide ? 8 : 4, mid = W / 2;
  for (let y = top; y < H - 4; y++) {
    const t = (y - top) / (H - 4 - top), round = y - top < 6 ? (6 - (y - top)) ** 1.6 * .55 : 0, half = mid - 6 + t * 4 - round, bump = wide ? 0 : t > .5 && t < .62 ? 1 : 0;
    for (let x = Math.ceil(-half - bump); x <= half + bump; x++) {
      if (y > H - 9 + Math.sin(x * .55 + seed) * 2.6) continue;
      const fold = Math.sin(x * (wide ? .22 : .36) + seed + Math.sin(y * .05 + seed) * 1.4) * (.25 + t), v = fold + x / half * .35 - (y - top < 8 || wide && y < 26 ? .5 : 0); box(g, Math.round(mid + x), y, 1, 1, v < -.42 ? lt(c, .42) : v < .2 ? c : v < .62 ? dk(c, .16) : dk(c, .32));
    }
  }
  for (const x of wide ? [14, W - 18] : [10, W - 14]) box(g, x, H - 6, 4, 4, '#33283f');
  const ty = wide ? 34 : 42; for (let x = 7; x < W - 7; x++) box(g, x, ty - 8 + Math.round(Math.sin((x - 7) / (W - 14) * Math.PI) * 5), 1, 2, '#c89a4a');
  box(g, mid - 16, ty, 32, 14, OUT); box(g, mid - 15, ty + 1, 30, 12, '#fff4dc'); box(g, mid - 15, ty + 1, 30, 2, '#e0404a'); sign(g, 'SOON', mid, ty + 4, '#8a2a3a'); return finish(g, .04, .12);
}
const flipArt = im => { const g = sheet(im.width, im.height); g.translate(im.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); return g.canvas; };
function rideArt(f) { const g = sheet(66, 56), o = [0, 1, 0, -1][f % 4]; part(g, (s, b) => { b(22, 42, 22, 10, '#4a4078'); b(16, 50, 34, 4, '#33283f'); b(24, 44, 6, 4, '#ffc62e'); }); part(g, s => { for (let i = 0; i < 52; i++) { const u = (i - 26) / 26, y = Math.round(24 - u * u * -0 - Math.abs(u) ** 3 * 10 + o * u * 3), h = Math.round(16 - Math.abs(u) * 6); for (let k = 0; k < h; k++) box(s, 7 + i, y + k, 1, 1, k < 2 ? '#fff0c0' : k < 6 ? '#e0404a' : k < 8 ? '#ffffff' : '#3f8fc8'); } box(s, 24, 20, 18, 4, '#8a5a34'); }); part(g, s => { orb(s, 12, 12 - o * 2, 6, 5, '#ffd23e'); box(s, 8, 10 - o * 2, 2, 2, OUT); box(s, 13, 10 - o * 2, 2, 2, OUT); box(s, 9, 14 - o * 2, 5, 1, '#a85a14'); }); return finish(g, .04, .1); }
// The gold cup on the last card
function trophyArt() { const g = sheet(76, 84); part(g, (s, b) => { b(20, 68, 38, 12, '#6a3a2a'); b(20, 68, 38, 2, '#a86a4a'); b(28, 72, 22, 5, '#ffc62e'); b(34, 56, 10, 12, '#e0a020'); b(28, 64, 22, 4, '#ffc62e'); }); part(g, s => { for (const q of [-1, 1]) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI; box(s, Math.round(39 + q * (22 + Math.sin(a) * 11)) - 1, Math.round(20 + i * .55), 4, 3, q < 0 ? '#ffd860' : '#d8941a'); } }); part(g, s => { for (let y = 0; y < 42; y++) { const w = Math.round(24 * Math.sqrt(Math.max(.03, 1 - Math.pow(Math.max(0, y - 8) / 36, 2)))); for (let x = -w; x < w; x++) box(s, 39 + x, 14 + y, 1, 1, shadeOf('#ffc62e', glow(x / 25, .1), x + 50, y)); } oval(s, 39, 14, 24, 6, '#fff0a0'); oval(s, 39, 14, 20, 4, '#6b3a22'); oval(s, 35, 13, 8, 1, '#a5683c'); }); sign(g, '1', 39, 28, '#a85a14'); for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) box(g, 31 + i * 8 + (k & 1), 8 - k - (i & 1), 1, 1, '#ffffff'); return g.canvas; }

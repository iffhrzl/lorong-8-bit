// Frames, button icons and the map scroll

/* ---------- Conversation frame ---------- */

// A small picture whose corners stay put while its sides stretch to fit the box
function frameArt(fill, line, small) {
  const g = sheet(48, 48), b = (...a) => box(g, ...a), gold = line, deep = dk(line, .45), pale = lt(line, .5);
  pill(g, 0, 0, 48, 48, 3, '#17111f'); pill(g, 2, 2, 44, 44, 2, gold); pill(g, 2, 2, 44, 43, 2, pale); pill(g, 3, 3, 43, 43, 2, gold); pill(g, 5, 5, 38, 38, 1, deep); pill(g, 6, 6, 36, 36, 1, '#17111f'); b(7, 7, 34, 34, fill);
  if (!small) { b(8, 8, 32, 1, gold); b(8, 39, 32, 1, gold); b(8, 8, 1, 32, gold); b(39, 8, 1, 32, gold); b(9, 9, 30, 30, fill); }
  // little knots in the corners
  if (!small) for (const [x, y] of [[1, 1], [36, 1], [1, 36], [36, 36]]) { pill(g, x, y, 11, 11, 2, '#17111f'); pill(g, x + 1, y + 1, 9, 9, 2, gold); b(x + 2, y + 1, 7, 1, pale); pill(g, x + 3, y + 3, 5, 5, 1, '#17111f'); b(x + 4, y + 4, 3, 3, '#e0504a'); b(x + 4, y + 4, 1, 1, '#ffc0b0'); }
  return g.canvas.toDataURL();
}

/* ---------- Buttons, keys and panels ---------- */

// A chunky button: cut corners, a shine along the top, and a lip underneath. down is the same button pushed in.
function buttonArt(c, down) {
  const g = sheet(18, 18), b = (...a) => box(g, ...a), y = down ? 2 : 0, edge = mix(c, '#1e1230', .78);
  pill(g, 0, y, 18, 18 - y, 2, edge); pill(g, 1, y + 1, 16, 16 - y, 1, dk(c, .42)); pill(g, 1, y + 1, 16, 12, 1, c);
  b(2, y + 1, 14, 1, lt(c, .62)); b(1, y + 2, 1, 9, lt(c, .42)); b(2, y + 2, 2, 1, lt(c, .62)); b(5, y + 1, 1, 1, c); b(16, y + 3, 1, 9, dk(c, .14)); b(2, y + 12, 14, 1, dk(c, .16));
  if (!down) { b(2, 13, 14, 1, dk(c, .28)); b(2, 14, 1, 2, dk(c, .26)); }
  return g.canvas.toDataURL();
}
// Parchment in a wooden frame
function panelArt() {
  const g = sheet(24, 24), b = (...a) => box(g, ...a), w = '#a5683c';
  pill(g, 0, 0, 24, 24, 2, '#2b1a33'); pill(g, 1, 1, 22, 22, 1, w); b(2, 1, 20, 1, lt(w, .4)); b(1, 2, 1, 20, lt(w, .25)); b(2, 22, 20, 1, dk(w, .35)); b(22, 2, 1, 20, dk(w, .25));
  b(4, 4, 16, 16, '#2b1a33'); b(5, 5, 14, 14, '#fbeac6'); b(5, 5, 14, 1, '#d8b884'); b(5, 6, 1, 13, '#ecd4a4');
  for (const [x, y] of [[4, 4], [19, 4], [4, 19], [19, 19]]) b(x, y, 1, 1, w); for (const [x, y] of [[2, 2], [21, 2], [2, 21], [21, 21]]) b(x, y, 1, 1, '#f2c14a');
  return g.canvas.toDataURL();
}
function uiArt() {
  const out = { frame: frameArt('#25304e', '#dcb468'), plate: frameArt('#3a2846', '#dcb468', 1), panel: panelArt() };
  for (const [n, c] of Object.entries({ green: '#6cc493', cream: '#f7e2b6', gold: '#f8bf52', red: '#cf4a48', key: '#93c3d8', wood: '#c9a478' })) { out[n] = buttonArt(c); out[n + '-down'] = buttonArt(c, 1); }
  return out;
}

/* ---------- Icons for the buttons ---------- */

function icon(kind) {
  const g = sheet(14, 14), b = (...a) => box(g, ...a), K = OUT;
  if (kind === 'rain') { pill(g, 1, 2, 12, 6, 3, K); pill(g, 2, 3, 10, 5, 2, '#3e8fb0'); b(3, 3, 3, 1, '#a9e0f0'); b(2, 7, 2, 1, '#2f6f90'); b(6, 7, 2, 1, '#2f6f90'); b(10, 7, 2, 1, '#2f6f90'); b(6, 1, 2, 2, K); b(6, 8, 2, 4, K); b(8, 12, 2, 1, K); b(10, 10, 1, 2, K); b(1, 10, 1, 3, '#4a98d0'); b(3, 11, 1, 3, '#4a98d0'); b(12, 9, 1, 3, '#4a98d0'); }
  if (kind === 'dry') { for (let i = 0; i < 9; i++) { b(3 + i, 11 - i, 4, 2, K); } for (let i = 0; i < 8; i++) { b(4 + i, 10 - i, 2, 2, i % 3 ? '#3e8fb0' : '#7fc4dc'); } b(11, 0, 2, 2, K); b(2, 11, 2, 1, K); b(1, 10, 1, 1, K); b(7, 8, 3, 1, '#f2c14a'); }
  if (kind === 'day') { for (const [x, y, w, h] of [[6, 0, 2, 2], [6, 12, 2, 2], [0, 6, 2, 2], [12, 6, 2, 2], [2, 2, 1, 1], [11, 2, 1, 1], [2, 11, 1, 1], [11, 11, 1, 1]]) b(x, y, w, h, '#d8822a'); pill(g, 3, 3, 8, 8, 2, K); pill(g, 4, 4, 6, 6, 1, '#f6b83a'); b(5, 4, 2, 2, '#fff0a0'); }
  if (kind === 'sunset') { for (const [x, y, w, h] of [[6, 0, 2, 2], [1, 3, 2, 2], [11, 3, 2, 2]]) b(x, y, w, h, '#e8703a'); pill(g, 2, 3, 10, 8, 3, K); pill(g, 3, 4, 8, 7, 2, '#f08a3a'); b(4, 5, 4, 1, '#ffd08a'); b(3, 8, 8, 1, '#d8503a'); b(0, 9, 14, 2, K); b(1, 10, 12, 1, '#a04a7a'); b(2, 12, 10, 2, K); b(3, 12, 8, 1, '#f08a3a'); }
  if (kind === 'night') { oval(g, 7, 7, 6, 6, K); oval(g, 7, 7, 5, 5, '#f6d88a'); b(4, 4, 2, 3, '#fff6cc'); g.globalCompositeOperation = 'destination-out'; oval(g, 10, 5, 4, 5, K); g.globalCompositeOperation = 'source-over'; for (const [x, y] of [[6, 2], [5, 4], [5, 5], [6, 7], [7, 9], [9, 10]]) b(x, y, 1, 2, K); b(10, 2, 3, 1, '#d8822a'); b(11, 1, 1, 3, '#d8822a'); }
  if (kind === 'map') { b(1, 2, 12, 10, K); b(2, 3, 10, 8, '#f0c98a'); b(0, 1, 14, 3, K); b(1, 2, 12, 1, '#d8a05a'); b(0, 10, 14, 3, K); b(1, 11, 12, 1, '#d8a05a'); b(3, 5, 2, 1, '#8a5a30'); b(5, 6, 2, 1, '#8a5a30'); b(7, 7, 2, 1, '#8a5a30'); b(9, 5, 1, 1, '#d8433f'); b(11, 5, 1, 1, '#d8433f'); b(10, 6, 1, 1, '#d8433f'); b(9, 7, 1, 1, '#d8433f'); b(11, 7, 1, 1, '#d8433f'); }
  if (kind === 'pals') { for (const [x, c, h] of [[7, '#e8772e', '#5a3626'], [0, '#4a86c8', '#8a9446']]) { pill(g, x, 0, 7, 8, 2, K); pill(g, x + 1, 1, 5, 6, 1, h); b(x + 2, 3, 3, 3, '#f0c49a'); pill(g, x, 7, 7, 7, 2, K); b(x + 1, 8, 5, 5, c); b(x + 1, 8, 5, 1, lt(c, .4)); } }
  if (kind === 'say') { pill(g, 0, 1, 14, 10, 3, K); pill(g, 1, 2, 12, 8, 2, '#ffffff'); b(3, 10, 4, 1, K); b(3, 11, 3, 2, K); b(4, 9, 2, 3, '#ffffff'); for (const x of [3, 6, 9]) b(x, 5, 2, 2, '#d8433f'); }
  if (kind === 'album') { b(0, 1, 14, 11, K); b(1, 2, 12, 9, '#fffaf0'); b(2, 3, 10, 6, '#8fd0f0'); b(2, 7, 10, 2, '#5fae6c'); b(4, 5, 3, 2, '#5fae6c'); b(9, 4, 2, 2, '#ffd23e'); }
  if (kind === 'help') { pill(g, 1, 0, 12, 11, 2, K); pill(g, 2, 1, 10, 9, 1, '#d8433f'); b(3, 1, 7, 1, '#f49a8a'); b(3, 11, 3, 1, K); b(3, 12, 2, 1, K); b(5, 2, 4, 1, '#fff'); b(8, 3, 2, 2, '#fff'); b(4, 3, 2, 1, '#fff'); b(6, 5, 2, 1, '#fff'); b(6, 6, 2, 1, '#fff'); b(6, 8, 2, 1, '#fff'); }
  if (kind === 'gear') { for (const [x, y, w, h] of [[5, 0, 4, 14], [0, 5, 14, 4], [2, 2, 10, 10]]) b(x, y, w, h, K); for (const [x, y, w, h] of [[6, 1, 2, 12], [1, 6, 12, 2], [3, 3, 8, 8]]) b(x, y, w, h, '#8a9ab8'); b(3, 3, 6, 1, '#d4deee'); b(3, 3, 1, 6, '#d4deee'); b(5, 5, 4, 4, K); b(6, 6, 2, 2, '#fff1d6'); }
  if (kind === 'look') { b(3, 1, 8, 12, K); b(0, 2, 14, 5, K); b(4, 2, 6, 10, '#d9343c'); b(1, 3, 12, 3, '#d9343c'); b(1, 3, 3, 1, '#f49a8a'); b(4, 2, 1, 9, '#f07a70'); b(5, 1, 4, 2, K); b(5, 2, 4, 1, '#8a9446'); b(6, 3, 2, 2, '#8a9446'); b(4, 11, 6, 1, '#a02838'); }
  if (kind === 'music') { b(4, 1, 9, 4, K); b(4, 1, 3, 10, K); b(10, 1, 3, 9, K); pill(g, 1, 8, 6, 5, 1, K); pill(g, 7, 7, 6, 5, 1, K); b(5, 2, 7, 2, '#7a62b4'); b(5, 2, 1, 8, '#7a62b4'); b(11, 2, 1, 7, '#7a62b4'); b(2, 9, 4, 3, '#9a82d4'); b(8, 8, 4, 3, '#9a82d4'); b(2, 9, 2, 1, '#d4c4f8'); b(8, 8, 2, 1, '#d4c4f8'); }
  if (kind === 'sound') { b(0, 4, 5, 6, K); for (let i = 0; i < 4; i++) b(4 + i, 4 - i, 1, 6 + i * 2, K); b(8, 0, 1, 14, K); b(1, 5, 4, 4, '#4a9ac0'); for (let i = 0; i < 3; i++) b(5 + i, 4 - i, 1, 6 + i * 2, '#4a9ac0'); b(1, 5, 3, 1, '#b4e0f0'); b(10, 5, 1, 4, K); b(12, 3, 1, 8, K); b(11, 2, 1, 1, K); b(11, 11, 1, 1, K); }
  if (kind === 'dice') { pill(g, 0, 0, 14, 14, 2, K); pill(g, 1, 1, 12, 12, 1, '#fff6e4'); b(2, 12, 10, 1, '#d8c4a8'); for (const [x, y] of [[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]]) b(x, y, 2, 2, '#d8433f'); }
  if (kind === 'tap') { b(4, 0, 4, 9, K); b(1, 6, 12, 5, K); b(2, 10, 10, 4, K); b(5, 1, 2, 10, '#fff6e4'); b(8, 7, 1, 4, '#fff6e4'); b(10, 7, 2, 4, '#fff6e4'); b(2, 7, 2, 3, '#fff6e4'); b(3, 9, 8, 4, '#fff6e4'); b(7, 7, 1, 2, K); b(9, 7, 1, 2, K); b(3, 12, 8, 1, '#d8c4a8'); }
  for (const [n, k] of [['up', 0], ['right', 1], ['down', 2], ['left', 3]]) if (kind === n) { for (let i = 0; i < 4; i++) { const put = (x, y, c) => { const [X, Y] = [[x, y], [13 - y, x], [x, 13 - y], [y, x]][k]; b(X, Y, 1, 1, c); }; for (let j = -i; j <= i + 1; j++) put(6 + j, 3 + i, '#1f4258'); if (i > 1) for (const x of [6, 7]) for (let z = 0; z < 2; z++) put(x, 7 + (i - 2) * 2 + z, '#1f4258'); } }
  if (kind === 'redo') ['......KK......', '..KKKKaKK.....', '.KKaaaaaaKK...', '.KaaKKaKKaaK..', 'KKaK.KKK.KaaK.', 'KaaK......KaK.', 'KaK........KaK', 'KaK........KaK', 'KaK........KaK', 'KaaK......KaaK', '.KaK......KaK.', '.KaaKK..KKaaK.', '..KKaaaaaaKK..', '....KKKKKK....'].forEach((r, y) => { for (let x = 0; x < 14; x++) if (r[x] !== '.') b(x, y, 1, 1, r[x] === 'K' ? K : y < 6 ? '#6fc98a' : '#3f9a62'); });
  if (kind === 'close') { for (let i = 0; i < 8; i++) { b(3 + i, 3 + i, 2, 1, '#fff3d8'); b(9 - i, 3 + i, 2, 1, '#fff3d8'); } }
  return g.canvas.toDataURL();
}

/* ---------- The map scroll ---------- */

const ROLL = 28;                   // how thick the rolled-up ends are
// Old paper with worn, torn edges. Drawn at half size so its pixels look chunky.
function paperArt(w, h) {
  const g = sheet(w, h), P = '#efe9dc', ink = '#6e6258';
  for (let y = 0; y < h; y++) {
    const l = 4 + (hash(y >> 2, 1) > .8 ? 2 : 0) + (hash(y >> 1, 2) > .9 ? 1 : 0), r = w - 4 - (hash(y >> 2, 3) > .8 ? 2 : 0) - (hash(y >> 1, 4) > .9 ? 1 : 0);
    box(g, l, y, r - l, 1, P); box(g, l, y, 1, 1, ink); box(g, r - 1, y, 1, 1, ink);
    for (const [x, d] of [[l + 1, 1], [r - 2, -1]]) for (let i = 0; i < 7; i++) if (hash(x + i * 3, y >> 1) > .3 + i * .1) box(g, x + i * d, y, 1, 1, i < 2 ? '#c4b8a6' : '#ddd4c4');
  }
  for (let i = 0; i < w * h / 260; i++) { const x = 8 + hash(i, 5) * (w - 20) | 0, y = hash(i, 6) * h | 0; box(g, x, y, 1 + i % 3, 1, i % 3 ? '#e2dac9' : '#fbf8f0'); }
  for (let i = 0; i < 9; i++) { let x = 10 + hash(i, 7) * (w - 40) | 0, y = 8 + hash(i, 8) * (h - 16) | 0; for (let k = 0; k < 7; k++) { box(g, x + k, y + (k * (i % 2 ? 1 : -1) >> 1), 1, 1, '#d3c8b5'); } }
  return g.canvas;
}
// One rolled-up end, with the curl showing on the right
function rollArt(w) {
  const h = ROLL / 2, g = sheet(w, h), ink = '#4f463f', shade = ['#fbf8f0', '#f4efe4', '#e8e1d2', '#d9d0bf', '#c4b9a6', '#a99d8b', '#8b8072'];
  pill(g, 0, 0, w, h, 2, ink); for (let y = 1; y < h - 1; y++) box(g, 1, y, w - 2, 1, shade[Math.min(6, Math.max(0, Math.round(Math.abs(y - 4) * .75)))]);
  for (let i = 0; i < w / 5; i++) box(g, 3 + hash(i, 11) * (w - 24) | 0, 2 + hash(i, 12) * (h - 5) | 0, 2 + i % 4, 1, i % 2 ? '#c4b9a6' : '#ffffff');
  box(g, 1, h - 3, w - 2, 1, '#7a7064');
  // the curl
  pill(g, w - 15, 0, 15, h, 3, ink); pill(g, w - 14, 1, 13, h - 2, 3, '#e8e1d2'); pill(g, w - 12, 3, 9, h - 6, 2, ink); pill(g, w - 11, 4, 7, h - 8, 2, '#c4b9a6'); pill(g, w - 9, 5, 4, h - 10, 1, ink); box(g, w - 13, 2, 8, 1, '#ffffff');
  return g.canvas;
}
// The town in its real colours, with crumbly edges where the paint stops
function inkMap(mini) {
  const g = sheet(mini.width, mini.height), w = mini.width, h = mini.height; g.drawImage(mini, 0, 0);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w; i += 3) for (const s of [0, 1]) { const d = 3 + hash(i, s + 20) * 10 | 0; g.fillRect(i, s ? h - d : 0, 3, d); }
  for (let i = 0; i < h; i += 3) for (const s of [0, 1]) { const d = 3 + hash(i, s + 30) * 10 | 0; g.fillRect(s ? w - d : 0, i, d, 3); }
  return g.canvas;
}
// Draws the scroll. open runs from 0 (rolled up) to 1 (flat).
function drawScroll(g, S, open, now) {
  const { w, h, map, pan } = S, shown = Math.round(h * open / 2) * 2, y0 = Math.round((h - shown) / 2);
  g.clearRect(0, 0, w + 16, h + ROLL * 2);
  g.fillStyle = '#17111f55'; g.fillRect(16, y0 + 12, w - 8, shown + ROLL * 2);
  if (shown > 0) {
    g.save(); g.beginPath(); g.rect(8, y0 + ROLL, w, shown); g.clip(); g.translate(8, ROLL);
    g.drawImage(S.paper, 0, 0, w, h);
    const mx = 26, my = 14, mw = w - 52, mh = h - 28;
    g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip();
    g.drawImage(map, mx - pan.x, my - pan.y);
    for (const [t, x, y, shop] of S.labels) { const tw = t.length * 12 + 8, X = Math.round(mx - pan.x + x - tw / 2), Y = Math.round(my - pan.y + y - 10); pill(g, X, Y, tw, 21, 2, shop ? '#8a2a2f' : '#33283f'); pill(g, X + 1, Y + 1, tw - 2, 19, 2, shop ? '#c8453c' : '#ffffff'); g.save(); g.translate(X + 5, Y + 4); g.scale(2, 2); sign(g, t, (t.length * 6 - 1) / 2, 0, shop ? '#ffffff' : '#33283f'); g.restore(); }
    // how many friends are inside
    for (const [t, x, y, , , n] of S.labels) if (n) { const X = Math.round(mx - pan.x + x), Y = Math.round(my - pan.y + y - 15); oval(g, X, Y, 10, 10, '#ffffff'); oval(g, X, Y, 8, 8, '#2f9458'); g.save(); g.translate(X - 5, Y - 7); g.scale(2, 2); sign(g, String(n), 2.5, 0, '#ffffff'); g.restore(); }
    const pin = (X, Y, ground, col) => { oval(g, X, ground, 5, 2, '#3a201855'); pill(g, X - 9, Y - 25, 18, 17, 6, '#3a2018'); pill(g, X - 7, Y - 23, 14, 13, 5, col); for (let i = 0; i < 9; i++) box(g, X - Math.round((8 - i) * .8), Y - 10 + i, Math.max(2, Math.round((8 - i) * 1.6)), 1, i < 1 ? col : '#3a2018'); pill(g, X - 3, Y - 20, 6, 6, 2, '#fff6e4'); };
    // friends first, so that your own pin and the next place to go stay on top
    const pals = (S.pals || []).filter(p => p.on).map(p => ({ ...p, X: Math.round(mx - pan.x + p.x), Y: Math.round(my - pan.y + p.y) }));
    pals.forEach((p, i) => { p.X += 12 * pals.slice(0, i).filter(q => Math.abs(q.x - p.x) < 8 && Math.abs(q.y - p.y) < 8).length; pin(p.X, p.Y, p.Y, p.col); });
    for (const [x, y, col, hop] of S.pins) pin(Math.round(mx - pan.x + x), Math.round(my - pan.y + y) - (hop ? Math.round(Math.abs(Math.sin(now * 3)) * 5) : 0), Math.round(my - pan.y + y), col);
    // then their names, each in the first spot that doesn't cover a sign or another name
    const taken = S.labels.map(([t, x, y]) => ({ x: mx - pan.x + x - t.length * 6 - 4, y: my - pan.y + y - 10, w: t.length * 12 + 8, h: 21 }));
    g.font = '19px Jersey, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of pals) {
      const w = Math.ceil(g.measureText(p.name).width) + 12, h = 19, tries = [[p.X - w / 2, p.Y + 3], [p.X - w / 2, p.Y - 46], [p.X + 12, p.Y - 26], [p.X - w - 12, p.Y - 26], [p.X - w / 2, p.Y + 25], [p.X - w / 2, p.Y - 68], [p.X + 12, p.Y - 4], [p.X - w - 12, p.Y - 4]];
      const free = ([x, y]) => !taken.some(r => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y), [X, Y] = (tries.find(free) || tries[0]).map(Math.round);
      taken.push({ x: X, y: Y, w, h }); pill(g, X - 1, Y - 1, w + 2, h + 2, 3, '#ffffff'); pill(g, X, Y, w, h, 2, p.col); g.fillStyle = '#ffffff'; g.fillText(p.name, X + w / 2, Y + h / 2 + 1);
    }
    // darker where the paper curls into the rolls
    g.restore(); for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(60,48,44,${.3 - i * .03})`; g.fillRect(8, y0 - 0 + i, w - 16, 1); g.fillRect(8, y0 + shown - 1 - i, w - 16, 1); }
    g.restore();
  }
  g.drawImage(S.roll, 0, y0, w + 16, ROLL); g.drawImage(S.roll, 0, y0 + ROLL + shown, w + 16, ROLL);
}

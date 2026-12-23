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

/* ---------- Icons for the buttons ---------- */

function icon(kind) {
  const g = sheet(14, 14), b = (...a) => box(g, ...a), K = OUT;
  if (kind === 'rain') { pill(g, 1, 2, 12, 6, 3, K); pill(g, 2, 3, 10, 5, 2, '#3e8fb0'); b(3, 3, 3, 1, '#a9e0f0'); b(2, 7, 2, 1, '#2f6f90'); b(6, 7, 2, 1, '#2f6f90'); b(10, 7, 2, 1, '#2f6f90'); b(6, 1, 2, 2, K); b(6, 8, 2, 4, K); b(8, 12, 2, 1, K); b(10, 10, 1, 2, K); b(1, 10, 1, 3, '#4a98d0'); b(3, 11, 1, 3, '#4a98d0'); b(12, 9, 1, 3, '#4a98d0'); }
  if (kind === 'dry') { for (let i = 0; i < 9; i++) { b(3 + i, 11 - i, 4, 2, K); } for (let i = 0; i < 8; i++) { b(4 + i, 10 - i, 2, 2, i % 3 ? '#3e8fb0' : '#7fc4dc'); } b(11, 0, 2, 2, K); b(2, 11, 2, 1, K); b(1, 10, 1, 1, K); b(7, 8, 3, 1, '#f2c14a'); }
  if (kind === 'day') { for (const [x, y, w, h] of [[6, 0, 2, 2], [6, 12, 2, 2], [0, 6, 2, 2], [12, 6, 2, 2], [2, 2, 1, 1], [11, 2, 1, 1], [2, 11, 1, 1], [11, 11, 1, 1]]) b(x, y, w, h, '#d8822a'); pill(g, 3, 3, 8, 8, 2, K); pill(g, 4, 4, 6, 6, 1, '#f6b83a'); b(5, 4, 2, 2, '#fff0a0'); }
  if (kind === 'night') { oval(g, 7, 7, 6, 6, K); oval(g, 7, 7, 5, 5, '#f6d88a'); b(4, 4, 2, 3, '#fff6cc'); oval(g, 10, 5, 4, 4, '#fff1d6'); b(10, 4, 1, 3, K); b(9, 5, 3, 1, K); b(12, 10, 1, 1, K); }
  if (kind === 'map') { b(1, 2, 12, 10, K); b(2, 3, 10, 8, '#f0c98a'); b(0, 1, 14, 3, K); b(1, 2, 12, 1, '#d8a05a'); b(0, 10, 14, 3, K); b(1, 11, 12, 1, '#d8a05a'); b(3, 5, 2, 1, '#8a5a30'); b(5, 6, 2, 1, '#8a5a30'); b(7, 7, 2, 1, '#8a5a30'); b(9, 5, 1, 1, '#d8433f'); b(11, 5, 1, 1, '#d8433f'); b(10, 6, 1, 1, '#d8433f'); b(9, 7, 1, 1, '#d8433f'); b(11, 7, 1, 1, '#d8433f'); }
  if (kind === 'help') { pill(g, 1, 0, 12, 11, 2, K); pill(g, 2, 1, 10, 9, 1, '#d8433f'); b(3, 1, 7, 1, '#f49a8a'); b(3, 11, 3, 1, K); b(3, 12, 2, 1, K); b(5, 2, 4, 1, '#fff'); b(8, 3, 2, 2, '#fff'); b(4, 3, 2, 1, '#fff'); b(6, 5, 2, 1, '#fff'); b(6, 6, 2, 1, '#fff'); b(6, 8, 2, 1, '#fff'); }
  if (kind === 'close') { for (let i = 0; i < 8; i++) { b(3 + i, 3 + i, 2, 1, '#fff3d8'); b(9 - i, 3 + i, 2, 1, '#fff3d8'); } }
  return g.canvas.toDataURL();
}

/* ---------- The map scroll ---------- */

const ROLL = 28;                   // how thick the rolled-up ends are
// Old paper with worn, torn edges. Drawn at half size so its pixels look chunky.
function paperArt(w, h) {
  const g = sheet(w, h), P = '#efc27e', ink = '#8a4a2a';
  for (let y = 0; y < h; y++) {
    const l = 4 + (hash(y >> 2, 1) > .8 ? 2 : 0) + (hash(y >> 1, 2) > .9 ? 1 : 0), r = w - 4 - (hash(y >> 2, 3) > .8 ? 2 : 0) - (hash(y >> 1, 4) > .9 ? 1 : 0);
    box(g, l, y, r - l, 1, P); box(g, l, y, 1, 1, ink); box(g, r - 1, y, 1, 1, ink);
    for (const [x, d] of [[l + 1, 1], [r - 2, -1]]) for (let i = 0; i < 7; i++) if (hash(x + i * 3, y >> 1) > .3 + i * .1) box(g, x + i * d, y, 1, 1, i < 2 ? '#c98a4e' : '#dca866');
  }
  for (let i = 0; i < w * h / 260; i++) { const x = 8 + hash(i, 5) * (w - 20) | 0, y = hash(i, 6) * h | 0; box(g, x, y, 1 + i % 3, 1, i % 3 ? '#e4b36e' : '#f8d69a'); }
  for (let i = 0; i < 9; i++) { let x = 10 + hash(i, 7) * (w - 40) | 0, y = 8 + hash(i, 8) * (h - 16) | 0; for (let k = 0; k < 7; k++) { box(g, x + k, y + (k * (i % 2 ? 1 : -1) >> 1), 1, 1, '#d8a05c'); } }
  return g.canvas;
}
// One rolled-up end, with the curl showing on the right
function rollArt(w) {
  const h = ROLL / 2, g = sheet(w, h), ink = '#7a3f24', shade = ['#f8d69a', '#f3c98a', '#e8b872', '#dca45e', '#c98a4a', '#b57439', '#9a5c2e'];
  pill(g, 0, 0, w, h, 2, ink); for (let y = 1; y < h - 1; y++) box(g, 1, y, w - 2, 1, shade[Math.min(6, Math.max(0, Math.round(Math.abs(y - 4) * .75)))]);
  for (let i = 0; i < w / 5; i++) box(g, 3 + hash(i, 11) * (w - 24) | 0, 2 + hash(i, 12) * (h - 5) | 0, 2 + i % 4, 1, i % 2 ? '#c98a4a' : '#ffe6b4');
  box(g, 1, h - 3, w - 2, 1, '#8a4e28');
  // the curl
  pill(g, w - 15, 0, 15, h, 3, ink); pill(g, w - 14, 1, 13, h - 2, 3, '#e8b872'); pill(g, w - 12, 3, 9, h - 6, 2, ink); pill(g, w - 11, 4, 7, h - 8, 2, '#c98a4a'); pill(g, w - 9, 5, 4, h - 10, 1, ink); box(g, w - 13, 2, 8, 1, '#ffe6b4');
  return g.canvas;
}
// The town, drawn in ink on the paper, with crumbly edges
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
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = .93; g.drawImage(map, mx - pan.x, my - pan.y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const [t, x, y, shop] of S.labels) { const tw = t.length * 12 + 8, X = Math.round(mx - pan.x + x - tw / 2), Y = Math.round(my - pan.y + y - 10); pill(g, X, Y, tw, 21, 2, shop ? '#a5342f' : '#5a3220'); pill(g, X + 1, Y + 1, tw - 2, 19, 2, shop ? '#c8453c' : '#fbe4b4'); g.save(); g.translate(X + 5, Y + 4); g.scale(2, 2); sign(g, t, (t.length * 6 - 1) / 2, 0, shop ? '#fff3d8' : '#5a3220'); g.restore(); }
    for (const [x, y, col, hop] of S.pins) {
      const X = Math.round(mx - pan.x + x), Y = Math.round(my - pan.y + y) - (hop ? Math.round(Math.abs(Math.sin(now * 3)) * 5) : 0);
      oval(g, X, Math.round(my - pan.y + y), 5, 2, '#3a201855'); pill(g, X - 9, Y - 25, 18, 17, 6, '#3a2018'); pill(g, X - 7, Y - 23, 14, 13, 5, col); for (let i = 0; i < 9; i++) box(g, X - Math.round((8 - i) * .8), Y - 10 + i, Math.max(2, Math.round((8 - i) * 1.6)), 1, i < 1 ? col : '#3a2018'); pill(g, X - 3, Y - 20, 6, 6, 2, '#fff6e4');
    }
    // darker where the paper curls into the rolls
    g.restore(); for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(122,63,36,${.32 - i * .032})`; g.fillRect(8, y0 - 0 + i, w - 16, 1); g.fillRect(8, y0 + shown - 1 - i, w - 16, 1); }
    g.restore();
  }
  g.drawImage(S.roll, 0, y0, w + 16, ROLL); g.drawImage(S.roll, 0, y0 + ROLL + shown, w + 16, ROLL);
}

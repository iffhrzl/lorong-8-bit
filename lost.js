// The picture for when there is nothing to find: an empty lorong at night, every shop shut, and a lost cat under a street lamp.
// It is used by the "no such lorong" card in the game and by 404.html, so it needs only art.js and map.js.

function emptyLorong(name, lit) {
  const g = sheet(200, 108), b = (...a) => box(g, ...a), front = 62, lights = GLOWS.length;
  shophouse(g, -26, front, 3, ''); shophouse(g, 98, front, 10, ''); GLOWS.length = lights;   // these shops are only in the picture, so the lorong gets no extra lights
  // a tiled pavement, the kerb, and the road with its dashes
  b(0, front, 200, 17, '#c9b8ae'); for (let y = 0; y < 17; y += 6) { b(0, front + y, 200, 1, '#a8968e'); for (let x = y % 12 ? 0 : 8; x < 200; x += 16) b(x, front + y, 1, 6, '#a8968e'); } b(0, front, 200, 3, '#8a7a80');
  b(0, 79, 200, 2, '#ece0d4'); b(0, 81, 200, 1, '#6e6470'); b(0, 82, 200, 26, '#5e5c76'); for (let i = 0; i < 90; i++) b(hash(i, 3) * 200 | 0, 83 + hash(i, 4) * 25 | 0, 2, 1, i % 2 ? '#6a6884' : '#54526a'); for (let x = 6; x < 200; x += 34) b(x, 96, 18, 2, '#e8dcb0');
  // night falls on all of it
  g.globalCompositeOperation = 'multiply'; b(0, 0, 200, 108, '#4a4f9c'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .22; b(0, 0, 200, 108, '#120e30'); g.globalAlpha = 1;
  // somebody upstairs is still awake
  b(152, 5, 16, 11, '#3a2c4a'); b(153, 6, 14, 9, '#ffd98a'); b(153, 6, 14, 2, '#fff0b8'); b(159, 6, 1, 9, '#7a5a4a'); b(153, 10, 14, 1, '#7a5a4a');
  // the light of the lamp on the ground, and a sign that has no name to show
  if (!lit) { g.globalAlpha = .34; b(0, 0, 200, 108, '#0c0a26'); g.globalAlpha = 1; b(152, 5, 16, 11, '#3a2c4a'); b(153, 6, 14, 9, '#ffd98a'); b(153, 6, 14, 2, '#fff0b8'); b(159, 6, 1, 9, '#7a5a4a'); b(153, 10, 14, 1, '#7a5a4a'); }
  else { g.globalAlpha = .34; g.drawImage(glowSprite(62, 17, '#ffe08a'), 60, 68); g.globalAlpha = .3; g.drawImage(glowSprite(36, 11, '#fff0b8'), 88, 75); g.globalAlpha = 1; }
  const s = roadSign(name), dim = sheet(s.width, s.height); dim.drawImage(s, 0, 0); dim.globalCompositeOperation = 'source-atop'; dim.globalAlpha = lit ? .3 : .62; box(dim, 0, 0, s.width, s.height, '#1c1c5c'); b(70 - (s.width >> 1), 86, s.width - 8, 2, '#1c183c88'); g.drawImage(dim.canvas, 66 - (s.width >> 1), 57);
  return g.canvas;
}

// Draws it on a canvas and keeps it moving for as long as you can see it. calm: nothing moves
function showEmptyLorong(canvas, name, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const night = c => { const s = sheet(c.width, c.height); s.drawImage(c, 0, 0); s.globalCompositeOperation = 'source-atop'; s.globalAlpha = .7; box(s, 0, 0, c.width, c.height, '#17143c'); return s.canvas; };
  const back = [emptyLorong(name, false), emptyLorong(name, true)], posts = [night(lamp()), lamp()], bright = [2, 3, 4, 5].map(f => cat(f)), cats = [bright.map(night), bright], halo = glowSprite(17, 17, '#ffe9a0'), g = canvas.getContext('2d'), b = (...a) => box(g, ...a); canvas.width = 200; canvas.height = 108; g.imageSmoothingEnabled = false;
  const paint = t => {
    // every twelve seconds the lamp stutters, goes out, and comes back on. It never blinks more than twice in a second
    const u = t % 12, out = !calm && (u > 4 && u < 4.15 || u > 4.6 && u < 7.4 || u > 7.6 && u < 8), lit = out ? 0 : 1;
    g.globalAlpha = 1; g.drawImage(back[lit], 0, 0); g.drawImage(posts[lit], 104, 18); if (lit) { g.globalAlpha = .4; g.drawImage(halo, 96, 11); g.globalAlpha = 1; }
    // two moths go round the light
    if (!calm && lit) for (const k of [0, 1]) { const a = t * (2.1 + k * .7) + k * 3; b(Math.round(113 + Math.cos(a) * (9 + k * 4)), Math.round(28 + Math.sin(a * 1.6) * 7), Math.floor(t * 12 + k) & 1 ? 2 : 1, 1, '#fff6dc'); }
    // the cat looks at you, swings its tail and blinks. In the dark you only see its eyes. It wonders where everybody is, and is surprised when the light comes back
    oval(g, 139, 91, 13, 3, '#1c183c66'); const shut = !calm && t % 3.7 > 3.55, wag = calm ? 0 : Math.floor(t * 2.4) & 1; g.drawImage(cats[lit][(shut ? 2 : 0) + wag], 122, 58); if (!lit && !shut) for (const x of [132, 143]) { b(x, 69, 3, 4, '#8fe86a'); b(x, 69, 1, 1, '#f4ffe0'); b(x + 1, 70, 1, 3, '#1c3a24'); }
    const says = calm || u < 3.6 || u > 10 ? '?' : u > 8 && u < 9.4 ? '!' : ''; if (says) { b(153, 45, 13, 13, '#2b1a33'); b(154, 46, 11, 11, '#ffffff'); b(152, 58, 3, 2, '#2b1a33'); sign(g, says, 160, 48, '#b8323a'); }
    // a page of yesterday's newspaper blows down the road
    const p = t % 11; if (!calm && p < 5) { const x = Math.round(210 - p * 46), y = Math.round(100 - Math.abs(Math.sin(p * 4)) * 7), f = Math.floor(p * 7) & 1; b(x, 105, 7, 1, '#1c183c66'); b(x, y, f ? 7 : 5, f ? 4 : 6, '#b8b6cc'); b(x + 1, y + 1, f ? 5 : 3, 1, '#6a6888'); b(x + 1, y + 3, f ? 3 : 2, 1, '#6a6888'); }
  };
  const start = performance.now(); let last = -1; const id = canvas.dataset.run = String(start);
  (function run(now) { if (canvas.dataset.run !== id || !canvas.getClientRects().length) return; const t = Math.max(0, now - start) / 1000, n = Math.floor(t * 14); if (n !== last) { last = n; paint(n / 14); } if (!calm) requestAnimationFrame(run); })(start);
}

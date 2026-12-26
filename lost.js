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

// The lost cat from the side, walking to the right. Four pictures make one round of its paws
function strayWalk(f) {
  const c = '#f0a04a', d = '#c4702e', w = '#fff3e0', g = sheet(56, 37), b = (...a) => box(g, ...a), turn = f / 4 * 6.283, up = f & 1;
  for (let i = 0; i < 13; i++) { const x = 12 - Math.round(Math.sin(i / 12 * 2.6) * 5 + Math.sin(turn) * i / 9), y = 19 - up - Math.round(i * 1.25); b(x, y, 3, 3, i > 10 ? w : i % 4 === 2 ? d : c); }
  // the two far legs are darker. A paw that swings forward is off the ground
  for (const [x, far, at] of [[17, 1, 3.14], [33, 1, 0], [13, 0, 0], [29, 0, 3.14]]) { const go = Math.round(Math.sin(turn + at) * 3), lift = Math.cos(turn + at) > .5 ? 2 : 0; b(x + (go >> 1), 25, 5, 5 - lift, far ? d : c); b(x + go, 28 - lift, 5, 4, far ? d : c); b(x + go, 31 - lift, 6, 3, far ? dk(w, .18) : w); }
  pill(g, 11, 17 - up, 28, 12, 4, c); for (const x of [16, 21, 26]) b(x, 17 - up, 2, 5, d); b(16, 27 - up, 16, 2, lt(c, .3));
  const y = 4 - up; pill(g, 29, y + 1, 22, 16, 5, c); for (const [x, s] of [[30, 1], [49, -1]]) for (let i = 0; i < 6; i++) b(s > 0 ? x : x - i, y - 2 + i, i + 1, 1, c); b(31, y + 1, 2, 3, '#f3b0a8'); b(47, y + 1, 2, 3, '#f3b0a8'); for (const x of [38, 42, 46]) b(x, y + 1, 2, 3 + (x === 42), d); for (const n of [8, 11]) b(29, y + n, 3, 1, d);
  for (const x of [36, 45]) { b(x, y + 5, 4, 6, OUT); b(x + 1, y + 8, 3, 2, '#5fbe4e'); b(x + 2, y + 6, 1, 2, '#ffffff'); }
  pill(g, 39, y + 11, 8, 5, 2, w); b(42, y + 11, 2, 1, '#e87a7a'); b(41, y + 13, 1, 1, '#6b3430'); b(44, y + 13, 1, 1, '#6b3430'); b(42, y + 12, 2, 1, '#6b3430'); b(33, y + 16, 13, 2, '#d8433f'); b(40, y + 17, 2, 2, '#f6c94e');
  return finish(g, .1, .18, .84);
}

// Draws it on a canvas and keeps it moving for as long as you can see it. calm: nothing moves
function showEmptyLorong(canvas, name, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const night = c => { const s = sheet(c.width, c.height); s.drawImage(c, 0, 0); s.globalCompositeOperation = 'source-atop'; s.globalAlpha = .7; box(s, 0, 0, c.width, c.height, '#17143c'); return s.canvas; };
  const back = [emptyLorong(name, false), emptyLorong(name, true)], posts = [night(lamp()), lamp()], bright = [2, 3, 4, 5].map(f => cat(f)), cats = [bright.map(night), bright], steps = [0, 1, 2, 3].map(strayWalk), halo = glowSprite(17, 17, '#ffe9a0'), g = canvas.getContext('2d'), b = (...a) => box(g, ...a); canvas.width = 200; canvas.height = 108; g.imageSmoothingEnabled = false;
  // The cat walks right out of the picture, so it has a wide clear canvas of its own on top of the card. When nothing moves, it just sits in the picture
  const veil = canvas.closest('.lost'), FAR = 130, HOME = 139, PACE = 44; veil.querySelector('.lost-cat')?.remove();
  const wide = calm ? canvas : veil.appendChild(document.createElement('canvas')), k = calm ? g : wide.getContext('2d'), off = calm ? 0 : FAR; if (!calm) { wide.className = 'lost-cat'; wide.setAttribute('aria-hidden', 'true'); wide.width = 200 + FAR * 2; wide.height = 108; k.imageSmoothingEnabled = false; }
  let edge = FAR - 28;                                         // how far past the picture the cat goes: into the night, or off a small screen
  const place = () => {                                        // the .62 is the picture's object-position in style.css
    const r = canvas.getBoundingClientRect(), v = veil.getBoundingClientRect(), body = canvas.parentElement.getBoundingClientRect(), size = Math.max(canvas.clientWidth / 200, canvas.clientHeight / 108), left = r.left + r.width / 2 - (100 + FAR) * size - v.left, top = r.top + canvas.clientTop + (canvas.clientHeight - 108 * size) * .62 - v.top;
    const css = `left:${left}px;top:${top}px;width:${wide.width * size}px;height:${108 * size}px;clip-path:inset(${Math.max(0, body.top - v.top - top)}px 0 0)`; if (css !== place.was) wide.style.cssText = place.was = css;
    return Math.min(FAR - 28, Math.ceil((v.width / 2) / size - 100 + 30));
  };
  // One round: in from the left and out on the right, back to the lamp, a sit in the dark, then off to the left
  const paint = (t, at) => {
    const all = (200 + edge * 2) / PACE, home = (200 + edge - HOME) / PACE, gone = (HOME + edge) / PACE, REST = .7, SIT = 10; let u = at % (all + REST + home + SIT + gone + REST), x = null, flip = true, u2 = -1;
    if (calm) u2 = 0; else if (u < all) { x = -edge + u * PACE; flip = false; } else if ((u -= all + REST) < 0) ; else if (u < home) x = 200 + edge - u * PACE; else if ((u -= home) < SIT) u2 = u; else if ((u -= SIT) < gone) x = HOME - u * PACE;
    const sits = u2 >= 0; u = u2;
    // while the cat sits there, the lamp stutters, goes out, and comes back on. It never blinks more than twice in a second
    const out = !calm && (u > 3.6 && u < 3.75 || u > 4.2 && u < 7.2 || u > 7.4 && u < 7.8), lit = out ? 0 : 1;
    g.globalAlpha = 1; g.drawImage(back[lit], 0, 0); g.drawImage(posts[lit], 104, 18); if (lit) { g.globalAlpha = .4; g.drawImage(halo, 96, 11); g.globalAlpha = 1; }
    // two moths go round the light
    if (!calm && lit) for (const n of [0, 1]) { const a = t * (2.1 + n * .7) + n * 3; b(Math.round(113 + Math.cos(a) * (9 + n * 4)), Math.round(28 + Math.sin(a * 1.6) * 7), Math.floor(t * 12 + n) & 1 ? 2 : 1, 1, '#fff6dc'); }
    // a page of yesterday's newspaper blows down the road
    const p = t % 11; if (!calm && p < 5) { const x = Math.round(210 - p * 46), y = Math.round(100 - Math.abs(Math.sin(p * 4)) * 7), f = Math.floor(p * 7) & 1; b(x, 105, 7, 1, '#1c183c66'); b(x, y, f ? 7 : 5, f ? 4 : 6, '#b8b6cc'); b(x + 1, y + 1, f ? 5 : 3, 1, '#6a6888'); b(x + 1, y + 3, f ? 3 : 2, 1, '#6a6888'); }
    if (!calm) k.clearRect(0, 0, wide.width, 108);
    if (x !== null) { // walking. Far from the picture it fades into the night, a step at a time
      const past = Math.max(-x, x - 200), cx = Math.round(x) + off; k.globalAlpha = Math.max(0, Math.min(1, Math.ceil((FAR - 28 - past) / 7) / 5)); oval(k, cx, 91, 16, 3, '#1c183c66'); const im = steps[Math.floor((flip ? 999 - x : x + 999) / 6) & 3];
      if (!flip) k.drawImage(im, cx - 28, 58); else { k.save(); k.translate(cx + 28, 58); k.scale(-1, 1); k.drawImage(im, 0, 0); k.restore(); } k.globalAlpha = 1;
    }
    if (!sits) return;
    // it looks at you, swings its tail and blinks. In the dark you only see its eyes. It wonders where everybody is, and is surprised when the light comes back
    const q = (x, ...a) => box(k, x + off, ...a), shut = !calm && t % 3.7 > 3.55, wag = calm ? 0 : Math.floor(t * 2.4) & 1; oval(k, HOME + off, 91, 13, 3, '#1c183c66'); k.drawImage(cats[lit][(shut ? 2 : 0) + wag], 122 + off, 58); if (!lit && !shut) for (const x of [132, 143]) { q(x, 69, 3, 4, '#8fe86a'); q(x, 69, 1, 1, '#f4ffe0'); q(x + 1, 70, 1, 3, '#1c3a24'); }
    const says = calm || u > .7 && u < 3.4 ? '?' : u > 7.9 && u < 9.5 ? '!' : ''; if (says) { q(153, 45, 13, 13, '#2b1a33'); q(154, 46, 11, 11, '#ffffff'); q(152, 58, 3, 2, '#2b1a33'); sign(k, says, 160 + off, 48, '#b8323a'); }
  };
  const start = performance.now(); let last = -1; const id = canvas.dataset.run = String(start); if (!calm) edge = place(); const early = (edge - 6) / PACE;   // the cat is on its way in when the card opens
  (function run(now) { if (canvas.dataset.run !== id || !canvas.getClientRects().length) return; if (!calm) place(); const t = Math.max(0, now - start) / 1000, n = Math.floor(t * 22); if (n !== last) { last = n; paint(n / 22, n / 22 + early); } if (!calm) requestAnimationFrame(run); })(start);
}

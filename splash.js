// The "mission complete" splash: a banner, a big tick and a shower of stars. Tap it, or press Enter or Space, to carry on.
// Finishing the last mission gets the bigger one, with trophies.
let splashing = null; const splashQueue = [];

function splashArt(g, m, f) {
  const b = (...a) => box(g, ...a), C = ['#ffd23e', '#ff6a8a', '#5fd07a', '#5fc8e8', '#c08aff']; g.clearRect(0, 0, 200, 124);
  for (let i = 0; i < 46; i++) {
    const x = 4 + hash(i, 21) * 190 | 0, y = 2 + hash(i, 22) * 118 | 0, c = C[i % 5], big = (i + f) % 3 === 0;
    if (i % 3 === 0) { b(x, y - (big ? 2 : 1), 1, big ? 5 : 3, c); b(x - (big ? 2 : 1), y, big ? 5 : 3, 1, c); } else b(x, y, big ? 3 : 2, big ? 3 : 2, c);
  }
  b(6, 20, 188, 44, OUT); b(8, 22, 184, 40, '#2a1c40'); b(8, 22, 184, 2, '#5a4a8c');
  const word = (t, y, k) => { g.save(); g.translate(100, y); g.scale(k, k); sign(g, t, 1, 1, '#3f6ae0'); sign(g, t, 0, 0, '#ffd23e'); g.restore(); };
  word(m.all ? 'ALL MISSIONS' : 'MISSION', 27, 2); word('COMPLETE!', 45, 2);
  const tick = [[0, 8], [3, 11], [6, 14], [9, 11], [12, 8], [15, 5], [18, 2]], tx = m.all ? 90 : 89, ty = 72;
  for (const [x, y] of tick) b(tx + x - 1, ty + y - 1, 7, 7, OUT); for (const [x, y] of tick) b(tx + x, ty + y, 5, 5, '#3fc060'); for (const [x, y] of tick) b(tx + x, ty + y, 5, 2, '#8ff0a0');
  if (m.all) for (const [x, c] of [[24, '#e0404a'], [52, '#3fc060'], [136, '#3f8fd8'], [164, '#ffc62e']]) { b(x, 74, 14, 9, c); b(x + 2, 83, 10, 3, c); b(x - 3, 75, 3, 6, c); b(x + 14, 75, 3, 6, c); b(x + 5, 86, 4, 6, '#c4ccd8'); b(x + 1, 92, 12, 4, '#8a5a34'); b(x + 3, 75, 2, 6, '#ffffff'); }
  sign(g, `${m.n}/${m.of}`, 100, 100, '#ffffff', OUT);
}
function celebrate(m) { splashQueue.push(m); if (!splashing) nextSplash(); }
function nextSplash() {
  const m = splashQueue.shift(); if (!m) return;
  const veil = document.createElement('div'), pic = document.createElement('canvas'), name = document.createElement('p'), ok = document.createElement('button');
  veil.id = 'splash'; veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-label', `${m.all ? 'All missions' : 'Mission'} complete: ${m.name}, ${m.n} of ${m.of}`);
  pic.width = 200; pic.height = 124; const g = pic.getContext('2d'); let f = 0; splashArt(g, m, f);
  name.textContent = m.name; ok.textContent = 'Carry on'; veil.append(pic, name, ok); document.body.append(veil);
  splashing = { veil, at: performance.now(), back: document.activeElement, timer: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(() => splashArt(g, m, ++f), 320) };
  veil.onclick = closeSplash; ok.focus({ preventScroll: true }); play(m.all ? 'cheer' : 'done');
}
function closeSplash() {
  // a moment's grace, so a tap meant for something else doesn't skip it
  if (!splashing || performance.now() - splashing.at < 600) return;
  const s = splashing; splashing = null; clearInterval(s.timer); s.veil.remove(); if (s.back?.isConnected) s.back.focus({ preventScroll: true }); nextSplash();
}
function clearSplashes() { splashQueue.length = 0; if (splashing) { clearInterval(splashing.timer); splashing.veil.remove(); splashing = null; } }
// while it is up, keys belong to it and nothing underneath
addEventListener('keydown', e => {
  if (!splashing || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation();
  if (!e.repeat && ['Enter', 'Space', 'Escape'].includes(e.code)) closeSplash();
}, true);

// A little picture for each mission, in the order they are listed
const MISSION_ICONS = [
  b => { b(3, 6, 9, 8, '#fffaf0'); b(12, 8, 3, 4, '#fffaf0'); b(12, 9, 1, 2, '#2a1826'); b(4, 7, 7, 2, '#7a4a2a'); b(2, 14, 11, 1, '#c8343c'); b(5, 2, 1, 3, '#b59a86'); b(8, 1, 1, 4, '#b59a86'); },
  b => { b(2, 6, 12, 4, '#fffaf0'); b(2, 10, 12, 4, '#4f9a4a'); b(2, 6, 12, 1, '#ffffff'); b(2, 10, 12, 1, '#7fc46a'); b(2, 13, 12, 1, '#2f6a34'); },
  b => { b(7, 8, 2, 7, '#3f9a5a'); b(9, 11, 3, 2, '#5fc06a'); for (const [x, y] of [[6, 1], [3, 4], [9, 4], [6, 7]]) b(x, y, 4, 4, '#f0708a'); b(6, 5, 4, 2, '#ffd23e'); },
  b => { b(2, 9, 12, 6, '#f0a0b8'); b(2, 7, 12, 3, '#fffaf0'); for (const x of [3, 7, 11]) b(x, 10, 2, 2, '#fffaf0'); b(7, 3, 2, 4, '#5fc8e8'); b(7, 0, 2, 3, '#ffc62e'); },
  b => { b(4, 2, 8, 6, '#ffc62e'); b(5, 8, 6, 2, '#ffc62e'); b(2, 3, 2, 3, '#ffc62e'); b(12, 3, 2, 3, '#ffc62e'); b(7, 10, 2, 3, '#e0a020'); b(4, 13, 8, 2, '#8a5a34'); b(5, 3, 1, 4, '#fff4b0'); },
  b => { b(1, 5, 14, 9, '#4a3a6a'); b(4, 3, 5, 2, '#4a3a6a'); b(5, 6, 6, 7, '#c4ccd8'); b(6, 7, 4, 5, '#5fc8e8'); b(7, 8, 1, 1, '#ffffff'); b(12, 6, 2, 2, '#ffd23e'); },
  b => { for (const [x, c, s] of [[1, '#e0404a', '#e8b084'], [9, '#3f8fd8', '#c0824f']]) { b(x + 1, 2, 4, 5, s); b(x + 1, 1, 4, 2, '#2a1826'); b(x, 8, 6, 7, c); } },
  b => { b(1, 1, 14, 14, '#d0342c'); b(2, 2, 12, 12, '#fffaf0'); for (let i = 0; i < 6; i++) b(7 - i, 5 + i, 2 + i * 2, 1, i < 2 ? '#f0a49c' : '#d0342c'); b(11, 3, 2, 2, '#d0342c'); b(3, 12, 10, 1, '#d0342c'); },
  b => { b(1, 1, 14, 14, '#2a6a8c'); b(2, 2, 12, 12, '#fffaf0'); b(6, 5, 4, 8, '#2a6a8c'); b(7, 3, 2, 2, '#2a6a8c'); b(7, 6, 2, 2, '#fffaf0'); b(3, 12, 10, 1, '#2a6a8c'); b(11, 9, 2, 3, '#d0342c'); },
  b => { b(1, 1, 14, 14, '#c8742c'); b(2, 2, 12, 12, '#fffaf0'); for (let i = 0; i < 7; i++) { b(8 - i, 4 + i, i + 1, 1, '#e8a84a'); b(9, 4 + i, i, 1, '#c8742c'); } b(3, 12, 10, 1, '#c8742c'); b(3, 3, 2, 2, '#d0342c'); },
];
function missionIcon(i) { const g = sheet(16, 16); MISSION_ICONS[i]((...a) => box(g, ...a)); return g.canvas; }

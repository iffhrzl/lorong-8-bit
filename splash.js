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

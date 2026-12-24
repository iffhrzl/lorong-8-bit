// Your cat: a small one that follows you around and comes along to the arcade. It is only for company, and never changes how a game goes.

const petOut = a => a?.pet === 'cat' && a.petOut !== 'no';   // you have a cat, and it is coming with you

function petPaint(a, pose, f) {
  const c = a.petCol, d = dk(c, .28), w = '#fff6e8', eye = a.petEye, coat = a.petCoat, sit = pose === 'sit';
  const g = sheet(24, 22), b = (...r) => box(g, ...r), paw = coat === 'socks' ? w : c;
  const patch = c === '#fbf6ee' ? '#e8913c' : w;
  if (sit) {
    for (let i = 0; i < 7; i++) b(17 + (i > 3 ? i - 3 : 0), 19 - i - (f && i > 3 ? 1 : 0), 2, 2, i % 3 === 2 && coat === 'stripes' ? d : c);
    pill(g, 6, 11, 12, 10, 3, c); if (coat === 'socks') pill(g, 9, 12, 6, 7, 2, w); if (coat === 'patches') { b(6, 14, 4, 4, patch); b(15, 17, 3, 3, '#4a3a44'); }
    b(8, 19, 3, 2, paw); b(13, 19, 3, 2, paw); b(11, 17, 2, 4, d);
    pill(g, 4, 3, 16, 11, 3, c); for (let i = 0; i < 4; i++) { b(4, 3 - i + 1, 4 - i, 1, c); b(16 + i, 3 - i + 1, 4 - i, 1, c); } b(5, 2, 1, 2, '#f3b0a8'); b(18, 2, 1, 2, '#f3b0a8');
    if (coat === 'stripes') for (const x of [9, 11, 13]) b(x, 3, 1, x === 11 ? 3 : 2, d); if (coat === 'patches') { b(4, 3, 6, 4, patch); b(15, 10, 5, 3, '#4a3a44'); } if (coat === 'socks') pill(g, 8, 9, 8, 5, 2, w);
    for (const x of [7, 14]) { b(x, 6, 3, 4, OUT); b(x, 8, 3, 2, eye); b(x, 6, 1, 1, '#ffffff'); }
    b(11, 10, 2, 1, '#e87a7a'); b(10, 12, 1, 1, '#6b3430'); b(13, 12, 1, 1, '#6b3430'); b(11, 11, 2, 1, '#6b3430');
  } else {
    const jump = pose === 'jump';
    for (let i = 0; i < 8; i++) b(4 - (i > 3 ? i - 3 : 0), 14 - i + (f && i > 4 ? 1 : 0), 2, 2, i % 3 === 2 && coat === 'stripes' ? d : c);
    const legs = jump ? [[2, 17], [6, 18], [16, 18], [19, 17]] : f ? [[5, 18], [8, 17], [13, 18], [16, 17]] : [[4, 17], [9, 18], [12, 17], [17, 18]];
    legs.forEach(([x, y], i) => { b(x, 16, 2, y - 15, i % 2 ? c : d); b(x, y + 1, 2, 2, paw); });
    pill(g, 4, 11, 15, 8, 3, c); if (coat === 'stripes') for (const x of [7, 10, 13]) b(x, 11, 1, 4, d); if (coat === 'patches') { b(6, 11, 5, 4, patch); b(13, 15, 3, 3, '#4a3a44'); }
    pill(g, 13, 5, 10, 10, 3, c); for (let i = 0; i < 3; i++) { b(13, 5 - i, 3 - i, 1, c); b(20 + i, 5 - i, 3 - i, 1, c); } if (coat === 'patches') b(13, 5, 4, 3, patch); if (coat === 'socks') b(18, 11, 5, 3, w);
    b(18, 8, 3, 3, OUT); b(18, 9, 3, 2, eye); b(18, 8, 1, 1, '#ffffff'); b(22, 11, 1, 1, '#e87a7a');
  }
  return finish(g, .1, .18, .84);
}
const petSets = new Map();
// The pictures for one cat, drawn once: walking, sitting and jumping. null when there is no cat to show.
function petArt(a) {
  if (!petOut(a)) return null; const id = [a.petCol, a.petCoat, a.petEye].join();
  if (!petSets.has(id)) { if (petSets.size > 40) petSets.clear(); petSets.set(id, { walk: [petPaint(a, 'walk', 0), petPaint(a, 'walk', 1)], sit: [petPaint(a, 'sit', 0), petPaint(a, 'sit', 1)], jump: [petPaint(a, 'jump', 0)] }); }
  return petSets.get(id);
}
// Stand a picture with its feet on (x, y)
function petAt(g, im, x, y, flip) { x = Math.round(x - im.width / 2); y = Math.round(y - im.height + 1); if (!flip) return g.drawImage(im, x, y); g.save(); g.translate(x + im.width, y); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); }

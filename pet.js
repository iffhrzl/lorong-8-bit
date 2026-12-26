// Your pet, a cat or a dog: a small one that follows you around and comes along to the arcade. It is only for company, and never changes how a game goes.

const petOut = a => (a?.pet === 'cat' || a?.pet === 'dog') && a.petOut !== 'no';   // you have a pet, and it is coming with you
const dogPic = (a, pose, f = 0, k) => dogArt({ fur: a.dogCol, coat: a.dogCoat, tag: a.dogTag }, pose, f, k);   // drawn in safari.js, with the other animals

function petPaint(a, pose, f) {
  const c = a.petCol, d = dk(c, .28), w = '#fff6e8', eye = a.petEye, coat = a.petCoat, rest = pose === 'rest', step = pose === 'up' || pose === 'down', sit = pose === 'sit' || pose === 'down' || rest, back = pose === 'back' || pose === 'up';
  const g = step ? sheet(20, 19) : back || rest ? sheet(24, 17) : sit ? sheet(20, 17) : sheet(24, 22), b = (...r) => box(g, ...r), paw = coat === 'socks' ? w : c;
  const patch = c === '#fbf6ee' ? '#e8913c' : w;
  // eight frames of a wiggling tail: the swing starts at the base and runs out to the tip, which moves the most
  const wagging = () => { let x = 12.5, y = 14; for (let n = 0; n < 7; n++) { const turn = -(n / 6) * (1.1 + Math.sin(f / 8 * 6.283 - n * .4) * 1.2), col = n > 4 && coat === 'socks' ? w : n > 4 && coat === 'patches' ? '#4a3a44' : n > 5 && coat === 'stripes' || n % 3 === 2 && coat === 'stripes' ? d : c; b(Math.round(x), Math.round(y), 2, 2, col); x += Math.cos(turn) * 1.25; y += Math.sin(turn) * 1.25; } };
  // walking away from you or towards you: two paws that take turns
  const paws = () => { for (const [x, k] of [[6, f], [12, 1 - f]]) { b(x, 14, 2, 3 + k, k ? c : d); b(x, 16 + k, 2, 2, paw); } };
  if (sit) { // small and neat, about the size of the walking cat
    if (rest) wagging(); else if (step) for (let n = 0; n < 6; n++) b(14 + (n > 2 ? 1 : 0) + (f && n > 3 ? 1 : 0), 11 - n * 2, 2, 2, n > 3 && coat === 'socks' ? w : n % 3 === 2 && coat === 'stripes' ? d : c); else for (let n = 0; n < 6; n++) b(13 + (n > 2 ? n - 2 : 0), 14 - n - (f && n > 2 ? 1 : 0), 2, 2, n % 3 === 2 && coat === 'stripes' ? d : c);
    pill(g, 5, 9, 10, 8, 2, c); if (coat === 'socks') pill(g, 8, 10, 4, 5, 1, w); if (coat === 'patches') { b(5, 11, 3, 3, patch); b(12, 13, 3, 3, '#4a3a44'); }
    if (step) paws(); else { b(6, 15, 3, 2, paw); b(11, 15, 3, 2, paw); b(9, 14, 2, 3, d); }
    pill(g, 4, 3, 12, 8, 2, c); for (let n = 0; n < 3; n++) { b(4, 3 - n, 3 - n, 1, c); b(13 + n, 3 - n, 3 - n, 1, c); } b(5, 2, 1, 1, '#f3b0a8'); b(14, 2, 1, 1, '#f3b0a8');
    if (coat === 'stripes') for (const x of [7, 9, 11]) b(x, 3, 1, x === 9 ? 2 : 1, d); if (coat === 'patches') { b(4, 3, 4, 3, patch); b(12, 8, 4, 2, '#4a3a44'); } if (coat === 'socks') pill(g, 7, 8, 6, 3, 1, w);
    for (const x of [6, 12]) { b(x, 5, 2, 3, OUT); b(x, 7, 2, 1, eye); b(x, 5, 1, 1, '#ffffff'); }
    b(9, 8, 2, 1, '#e87a7a'); b(9, 9, 2, 1, '#6b3430'); b(8, 10, 1, 1, '#6b3430'); b(11, 10, 1, 1, '#6b3430');
  } else if (back) { // sitting with its back to you: no face, the same markings, and a tail that swings beside it
    pill(g, 5, 8, 10, 9, 2, c); if (step) { g.clearRect(8, 15, 4, 4); g.clearRect(5, 16, 10, 3); paws(); } else { b(6, 15, 2, 2, paw); b(12, 15, 2, 2, paw); } if (coat === 'patches') { b(5, 10, 4, 4, patch); b(11, 12, 4, 3, '#4a3a44'); } if (coat === 'stripes') for (const y of [10, 12]) { b(6, y, 3, 1, d); b(11, y, 3, 1, d); }
    pill(g, 4, 3, 12, 7, 2, c); for (let n = 0; n < 3; n++) { b(4, 3 - n, 3 - n, 1, c); b(13 + n, 3 - n, 3 - n, 1, c); } b(5, 2, 1, 1, d); b(14, 2, 1, 1, d); b(6, 9, 8, 1, d);
    if (coat === 'stripes') for (const x of [7, 9, 11]) b(x, 3, 1, x === 9 ? 4 : 3, d); if (coat === 'patches') { b(4, 3, 5, 4, patch); b(12, 5, 4, 3, '#4a3a44'); }
    if (step) for (let n = 0; n < 6; n++) { const x = 9 + (n > 2 ? f ? 1 : -1 : 0) + (n > 4 ? f ? 1 : -1 : 0); b(x - 1, 13 - n * 2, 4, 2, d); b(x, 13 - n * 2, 2, 2, n > 3 && coat === 'socks' ? w : n > 3 && coat === 'patches' ? '#4a3a44' : lt(c, .16)); } else wagging();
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
// The pictures for one pet, drawn once: walking, sitting, jumping, resting beside you with a wiggling tail, and the same with its back to you. null when there is no pet to show.
function petArt(a, small) {   // small is for the arcade, where a whole dog would hide the player
  if (!petOut(a)) return null; const dog = a.pet === 'dog', k = small ? .46 : .6, id = dog ? ['dog', k, a.dogCol, a.dogCoat, a.dogTag].join() : [a.petCol, a.petCoat, a.petEye].join(), two = p => [dogPic(a, p, 0, k), dogPic(a, p, 1, k)], eight = p => Array.from({ length: 8 }, (_, f) => dogPic(a, p, f, k));
  if (dog && !petSets.has(id)) { if (petSets.size > 40) petSets.clear(); petSets.set(id, { dog, walk: two('walk'), sit: two('sit'), jump: [dogPic(a, 'jump', 0, k)], up: two('up'), down: two('down'), rest: eight('rest'), back: eight('back') }); }
  if (!petSets.has(id)) { if (petSets.size > 40) petSets.clear(); petSets.set(id, { walk: [petPaint(a, 'walk', 0), petPaint(a, 'walk', 1)], sit: [petPaint(a, 'sit', 0), petPaint(a, 'sit', 1)], jump: [petPaint(a, 'jump', 0)], up: [petPaint(a, 'up', 0), petPaint(a, 'up', 1)], down: [petPaint(a, 'down', 0), petPaint(a, 'down', 1)], rest: Array.from({ length: 8 }, (_, f) => petPaint(a, 'rest', f)), back: Array.from({ length: 8 }, (_, f) => petPaint(a, 'back', f)) }); }
  return petSets.get(id);
}
// Stand a picture with its feet on (x, y)
function petAt(g, im, x, y, flip) { x = Math.round(x - im.width / 2); y = Math.round(y - im.height + 1); if (!flip) return g.drawImage(im, x, y); g.save(); g.translate(x + im.width, y); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); }

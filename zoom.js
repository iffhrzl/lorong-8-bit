// Close-ups: what you see when you look closely at a bookshelf, a fridge, a snack counter or your table.
// Each close-up is a 240 by 190 picture with things in it that you can pick.

const ZW = 240, ZH = 190;

/* ---------- Books ---------- */

// Every book in the shop. spine is the short word on its side, art picks the picture on the cover.
const BOOKS = [
  { title: 'The Umbrella That Came Back', by: 'R. Hujan', spine: 'RAIN', col: '#3f6fa8', art: () => umbrella('#f6bc3a', 1), text: 'A detective story about one yellow umbrella and eleven people who all swear it is theirs.' },
  { title: '101 Ways to Order Kopi', by: 'Uncle, probably', spine: 'KOPI', col: '#a5483e', art: () => dish('kopi', 0), text: 'Page 74 is just the word "kosong", very big. Critics call it brave.' },
  { title: 'Cats Who Own Fishermen', by: 'Din & Oyen', spine: 'OYEN', col: '#e8953a', art: () => cat(2), text: 'A business guide. Chapter one: sit near the fish. There is no chapter two.' },
  { title: 'How to Finish Your Side Projects', by: 'Anonymous', spine: 'HALF', col: '#7a68b8', art: () => { const g = sheet(58, 108); g.drawImage(gazebo(), 0, 0); return g.canvas; }, text: 'Very good until page 112, where it stops in the middle of a' },
  { title: 'Last Boat to the Jetty', by: 'Laila Ombak', spine: 'BOAT', col: '#2f7f8f', art: () => sampan('#e0903f'), text: 'A love story in twelve tides. Bring tissues, and maybe a life jacket.' },
  { title: 'Palm Trees Don\'t Gossip', by: 'Kak Aina', spine: 'PALM', col: '#e07a8a', art: () => palm(0), text: 'Kak Aina\'s own poems. She says she has no idea how it got on this shelf.' },
  { title: 'My Neighbour the Chicken', by: 'Lina K.', spine: 'AYAM', col: '#5a9a62', art: () => chicken(0), text: 'She moved in without asking. She has never paid rent. She is my best friend.' },
  { title: 'Trees of the Lorong', by: 'Dr. Daun', spine: 'DAUN', col: '#c4a03f', art: () => smallTree('#5fae50', 2), text: 'A pocket guide to every tree within walking distance of a good roti canai.' },
  { title: 'Fast Bikes, Slow Roads', by: 'Arif Z.', spine: 'BIKE', col: '#33405e', art: () => motorbike('#e0404a'), text: 'A delivery rider\'s diary. Mostly about traffic lights, and somehow very exciting.' },
  { title: 'The Koi Know', by: 'P. Kolam', spine: 'KOI', col: '#3a8fb0', art: () => fish(0, '#f4803a', '#fff6ee', 18), text: 'Nobody in the park keeps a secret for long. A mystery with a lot of bubbles.' },
  { title: 'Swing Higher', by: 'Cikgu Farid', spine: 'JUMP', col: '#d8604a', art: () => swing(0), text: 'Thirty playground exercises for people who said they would start on Monday.' },
  { title: 'Ghost of the Back Lane', by: 'Mei', spine: 'HANTU', col: '#2f2a50', art: () => lamp(), text: 'Handwritten and stapled together. The ghost is a plastic bag. It is still scary.' },
];

const wrapText = (t, n) => t.split(' ').reduce((l, w) => { if ((l[l.length - 1] + ' ' + w).trim().length > n) l.push(w); else l[l.length - 1] = (l[l.length - 1] + ' ' + w).trim(); return l; }, ['']);

function drawSpine(g, x, y, b, h) {
  const w = 17, t = y + 50 - h; box(g, x, t, w, h, OUT); box(g, x + 1, t + 1, w - 2, h - 1, b.col); box(g, x + 1, t + 1, 2, h - 1, lt(b.col, .35)); box(g, x + w - 3, t + 1, 2, h - 1, dk(b.col, .28));
  for (const q of [3, h - 5]) { box(g, x + 1, t + q, w - 2, 1, '#f6d88a'); } [...b.spine].forEach((c, i) => sign(g, c, x + 8.5, t + Math.round((h - b.spine.length * 8) / 2) + 1 + i * 8, '#fff6e0', dk(b.col, .45)));
}
function drawCover(g, b) {
  const x = 62, y = 6, w = 116, h = 176, L = lt(b.col, .22);
  g.fillStyle = '#00000044'; g.fillRect(x + 8, y + 8, w + 6, h); box(g, x + 4, y + 4, w + 3, h - 1, OUT); for (let i = 0; i < 4; i++) box(g, x + w - 1 + i, y + 3 + i, 1, h - 3, i % 2 ? '#fff6e4' : '#d8ccb8'); for (let i = 0; i < 4; i++) box(g, x + 4, y + h - 1 + i, w, 1, i % 2 ? '#fff6e4' : '#d8ccb8');
  box(g, x - 1, y - 1, w + 2, h + 2, OUT); box(g, x, y, w, h, b.col); for (let j = 0; j < h; j += 8) for (let i = (j / 8 % 2) * 4 + 10; i < w; i += 8) box(g, x + i, y + j + 3, 1, 1, L);
  box(g, x, y, 7, h, dk(b.col, .2)); box(g, x + 7, y, 1, h, dk(b.col, .42)); box(g, x + 8, y, 1, h, lt(b.col, .3)); box(g, x, y, w, 1, lt(b.col, .5));
  const lines = wrapText(b.title.toUpperCase(), 15), th = lines.length * 10 + 7;
  pill(g, x + 14, y + 9, w - 22, th, 2, '#fff3d8'); lines.forEach((t, i) => sign(g, t, x + 11 + (w - 14) / 2, y + 14 + i * 10, dk(b.col, .5)));
  // the picture sits in its own round window
  const cy = y + 16 + th + (h - th - 42) / 2 | 0, ry = Math.min(48, (h - th - 44) / 2 | 0), cx = x + 62; oval(g, cx, cy, 45, ry + 2, dk(b.col, .35)); oval(g, cx, cy, 43, ry, b.spine === 'HANTU' ? '#4a4680' : lt(b.col, .62));
  const im = b.pic || (b.pic = b.art()), k = Math.max(1, Math.min(3, Math.floor(Math.min(80 / im.width, ry * 1.9 / im.height)))), s = im.height > ry * 2 + 6 ? (ry * 2 + 6) / im.height : k; g.drawImage(im, Math.round(cx - im.width * s / 2), Math.round(cy - im.height * s / 2), Math.round(im.width * s), Math.round(im.height * s));
  sign(g, b.by.toUpperCase(), x + 11 + (w - 14) / 2, y + h - 14, '#fff3d8', dk(b.col, .5));
}

/* ---------- Drinks and snacks ---------- */

function bottle(col, o = {}) {
  const g = sheet(26, 50), b = (...a) => box(g, ...a);
  if (o.can) { pill(g, 4, 14, 18, 33, 2, col); b(4, 12, 18, 3, '#d5dbe4'); b(6, 11, 14, 2, '#eef2f6'); b(6, 16, 3, 28, lt(col, .5)); b(18, 16, 3, 30, dk(col, .25)); b(4, 45, 18, 2, '#a9b2c0'); }
  else if (o.carton) { b(4, 14, 18, 33, col); b(4, 14, 3, 33, lt(col, .4)); b(18, 14, 4, 33, dk(col, .22)); for (let i = 0; i < 8; i++) b(4 + i, 14 - i, 18 - i * 2, 1, i % 2 ? '#fff' : lt(col, .5)); b(15, 3, 2, 10, '#fff'); b(15, 2, 6, 2, '#fff'); }
  else { pill(g, 4, 17, 18, 30, 3, col); b(9, 7, 8, 11, col); b(8, 3, 10, 5, o.cap || '#d8433f'); b(8, 3, 10, 1, lt(o.cap || '#d8433f', .5)); b(6, 19, 3, 25, lt(col, .6)); b(18, 20, 2, 25, dk(col, .25)); b(10, 8, 2, 9, lt(col, .6)); }
  const y = o.can || o.carton ? 22 : 25; b(4, y, 18, 14, '#fffaf0'); b(4, y, 18, 1, '#fff'); oval(g, 13, y + 7, 5, 4, o.dot || dk(col, .1)); oval(g, 12, y + 5, 2, 1, lt(o.dot || col, .6)); if (o.leaf) { b(15, y + 1, 4, 2, '#5fa84a'); }
  if (o.q) { b(4, y, 18, 14, col); sign(g, '?', 13, y + 3, '#fff'); }
  return finish(g, .1, .18);
}
const DRINKS_COLD = [
  { name: 'Air soya', art: () => bottle('#f3e4bc', { carton: 1, dot: '#c49a5a', leaf: 1 }), text: 'Sweet, cold and a tiny bit beany. A classic.' },
  { name: 'Sirap bandung', art: () => bottle('#f590b0', { cap: '#ffffff', dot: '#f0608a' }), text: 'Rose syrup and milk. As pink as Mak Cik\'s tudung.' },
  { name: 'Teh bunga', art: () => bottle('#f0c040', { carton: 1, dot: '#ffffff', leaf: 1 }), text: 'Chrysanthemum tea. Every kenduri in a box.' },
  { name: 'Air kelapa', art: () => bottle('#cfeedd', { cap: '#5fa84a', dot: '#7fbc62' }), text: 'Coconut water. Tastes like the beach, minus the sand.' },
  { name: 'Oren', art: () => bottle('#f08a30', { can: 1, dot: '#ffa840', leaf: 1 }), text: 'Very orange. The bubbles go straight up your nose.' },
  { name: 'Laici', art: () => bottle('#f4f0f4', { can: 1, dot: '#e86a7a', leaf: 1 }), text: 'Lychee, with one real lychee at the bottom if you are lucky.' },
  { name: 'Air mineral', art: () => bottle('#8fd0ee', { cap: '#3e7fc0', dot: '#4a98d8' }), text: 'Water. Responsible. Your mother would be proud.' },
  { name: 'Mystery bottle', art: () => bottle('#6a4a90', { cap: '#33283f', q: 1 }), text: 'No label. Uncle shakes his head slowly from behind the counter. You pick it anyway?' },
];
function snack(kind, col) {
  const g = sheet(34, 40), b = (...a) => box(g, ...a);
  if (kind === 'pack') { b(5, 6, 24, 30, col); for (let i = 5; i < 29; i += 2) { b(i, 4, 1, 3, lt(col, .3)); b(i, 35, 1, 3, dk(col, .2)); } b(5, 6, 3, 30, lt(col, .4)); b(26, 6, 3, 30, dk(col, .22)); b(8, 10, 18, 7, '#fff3c0'); b(10, 13, 14, 1, dk(col, .2)); for (const [x, y] of [[12, 22], [18, 26], [22, 21]]) { oval(g, x, y, 4, 3, '#ffd88a'); b(x - 2, y - 1, 3, 1, '#fff3c0'); } }
  else { pill(g, 4, 9, 26, 28, 3, '#d8eef2'); const C = kind === 'coin' ? ['#f2c14a', '#e0a030', '#ffe08a'] : kind === 'gem' ? ['#f090b0', '#8fd0a0', '#fff0b0', '#8fc4f0'] : [col, dk(col, .16), lt(col, .3)]; for (let y = 16; y < 34; y += 5) for (let x = 7; x < 27; x += 5) { const c = C[(x + y * 3) % C.length]; oval(g, x + 2, y + 1, 2, 2, c); b(x + 1, y - 1, 2, 1, lt(c, .6)); } b(6, 12, 2, 22, '#ffffff'); b(5, 5, 24, 5, '#d8433f'); b(5, 5, 24, 1, '#f49a8a'); }
  return finish(g, .08, .16);
}
const SNACKS = [
  { name: 'Keropok udang', art: () => snack('pack', '#e8604a'), text: 'Prawn crackers. Impossible to eat quietly.' },
  { name: 'Coklat syiling', art: () => snack('coin'), text: 'Chocolate coins. Mak Cik does not accept them as payment. Danial has tried.' },
  { name: 'Biskut ais gem', art: () => snack('gem'), text: 'Tiny biscuits with sugar hats. You eat the hats first, like everybody.' },
  { name: 'Kacang tumbuk', art: () => snack('jar', '#d8a868'), text: 'Crumbly peanut candy. Half of it will end up on your shirt.' },
  { name: 'Gula-gula asam', art: () => snack('jar', '#9a4a5a'), text: 'Sour plum sweets. Your whole face joins in.' },
  { name: 'Maruku', art: () => snack('pack', '#f0b030'), text: 'Aunty Devi\'s recipe. Crunchy, spicy, gone in one minute.' },
];

/* ---------- Food for your table ---------- */

// n is how much has been eaten: 0 is untouched, 3 is finished
function dish(kind, n) {
  const g = sheet(84, 60), f = sheet(84, 60), b = (...a) => box(f, ...a), P = (c, rx = 36) => { oval(g, 42, 42, rx, 14, dk(c, .22)); oval(g, 42, 39, rx, 14, c); oval(g, 42, 38, rx - 4, 11, lt(c, .5)); oval(g, 42, 38, rx - 6, 10, c); };
  const drink = kind === 'kopi' || kind === 'teh';
  if (kind === 'kopi') { P('#f3f0f4', 30); pill(g, 24, 16, 34, 25, 6, '#fbf9fb'); box(g, 26, 20, 3, 15, '#ffffff'); box(g, 52, 19, 5, 18, '#d5ccd8'); for (let i = 0; i < 13; i++) { box(g, 58 + Math.round(Math.sin(i / 12 * 3.14) * 6), 20 + i, 3, 1, '#e4dce6'); } box(g, 26, 29, 30, 1, '#4f8a7a'); box(g, 26, 31, 30, 1, '#4f8a7a'); oval(g, 41, 17, 17, 6, '#e4dce6'); oval(g, 41, 17, 15, 5, n > 2 ? '#fbf9fb' : dk('#fbf9fb', .1)); if (n < 3) { oval(g, 41, 17 + n, 14 - n, 4, '#5a2f1c'); oval(g, 37, 16 + n, 5, 1, '#a5683c'); } else oval(g, 41, 19, 7, 2, '#8a5a40'); box(g, 60, 42, 14, 2, '#c4ccd4'); }
  if (kind === 'teh') { pill(g, 26, 8, 30, 42, 3, '#d8eef4'); const top = 14 + n * 9; if (n < 3) { box(g, 28, top, 26, 47 - top, '#c98448'); box(g, 28, top, 4, 47 - top, '#e0a468'); box(g, 28, top, 26, 6, '#f6e0c0'); for (let i = 0; i < 7; i++) oval(g, 30 + i * 4, top, 2, 2, '#fff3e0'); } box(g, 29, 10, 2, 36, '#ffffff'); for (let i = 0; i < 22; i++) box(g, 56 + Math.round(Math.sin(i / 21 * 3.14) * 8), 16 + i, 4, 1, '#bfdfe8'); box(g, 26, 48, 30, 2, '#a9ccd8'); }
  if (kind === 'roti') { P('#cfe6ea'); for (const [x, y] of [[14, 28], [38, 24], [24, 34], [48, 32]]) { pill(f, x, y, 24, 12, 2, '#a86a34'); pill(f, x + 1, y, 22, 9, 2, '#e0a050'); b(x + 3, y + 1, 18, 1, '#f8d890'); b(x + 2, y + 7, 20, 2, '#8fbf5a'); b(x + 8, y + 2, 7, 3, '#fff0b0'); } }
  if (kind === 'telur') { P('#e88a7a', 30); oval(f, 42, 37, 24, 8, '#fffaf4'); for (const x of [32, 52]) { oval(f, x, 36, 7, 5, '#f09a20'); oval(f, x, 35, 6, 4, '#ffb830'); b(x - 3, 33, 3, 1, '#fff0a0'); } for (let i = 0; i < 16; i++) b(24 + hash(i, 7) * 36 | 0, 32 + hash(i, 8) * 10 | 0, 1, 1, '#5a3a2a'); b(36, 42, 14, 2, '#7a4a28'); }
  if (kind === 'nasi') { P('#5fa04a', 39); for (let i = 0; i < 9; i++) box(g, 10 + i * 8, 34 + i % 2, 6, 1, '#8fc46a'); oval(f, 36, 31, 17, 12, '#e8e0d4'); oval(f, 36, 29, 16, 11, '#fffaf0'); for (let i = 0; i < 26; i++) b(23 + hash(i, 1) * 26 | 0, 21 + hash(i, 2) * 16 | 0, 2, 1, '#e4dacb'); oval(f, 57, 39, 11, 6, '#a5281e'); oval(f, 56, 38, 9, 4, '#d8482e'); b(52, 36, 4, 1, '#ff9a6a'); oval(f, 60, 28, 8, 6, '#fff'); oval(f, 60, 28, 4, 3, '#ffb830'); for (const x of [18, 24, 30]) { oval(f, x, 44, 4, 3, '#4f9a44'); oval(f, x, 44, 3, 2, '#c4e8a8'); } for (let i = 0; i < 6; i++) { b(38 + i * 3, 46 - i % 2, 3, 2, '#b5763c'); b(66 - i % 3 * 3, 34 + i, 4, 1, '#8a93a0'); } }
  if (kind === 'mee') { P('#f3ead8', 37); oval(f, 42, 36, 29, 11, '#c86a20'); for (let i = 0; i < 46; i++) { const x = 17 + hash(i, 3) * 44 | 0, y = 26 + hash(i, 4) * 18 | 0; for (let k = 0; k < 10; k++) b(x + k, y + Math.round(Math.sin(k / 2.4 + i) * 1.6), 1, 1, i % 3 ? '#f0a83a' : '#ffd070'); } for (const [x, y, c] of [[28, 31, '#5fa84a'], [50, 40, '#5fa84a'], [38, 42, '#d8402e'], [56, 30, '#fff4e4'], [32, 38, '#f6b0a0']]) { pill(f, x, y, 8, 4, 1, c); b(x + 1, y, 4, 1, lt(c, .5)); } b(60, 24, 10, 6, '#a5d860'); b(62, 25, 6, 2, '#d8f4a0'); }
  if (kind === 'karipap') { P('#cfe6ea', 34); for (const [x, y] of [[14, 24], [40, 29]]) { for (let i = 0; i < 28; i++) { const h = Math.round(Math.sin((i + .5) / 28 * 3.14) * 12); b(x + i, y + 13 - h, 1, h + 1, i < 9 ? '#f0b860' : i > 20 ? '#c07c30' : '#e0a048'); b(x + i, y + 13 - h, 1, 1, '#ffe0a0'); } for (let i = 0; i < 28; i += 3) { b(x + i, y + 13, 2, 3, '#c88a3c'); b(x + i, y + 13, 2, 1, '#f6cc80'); } } }
  if (kind === 'cendol') { oval(g, 42, 44, 27, 11, '#8fb4c0'); oval(g, 42, 38, 30, 13, '#d8eef4'); oval(g, 42, 35, 30, 11, '#f0fafc'); oval(f, 42, 35, 26, 9, '#c4a078'); oval(f, 42, 28, 18, 10, '#f6fbff'); oval(f, 37, 24, 9, 4, '#ffffff'); for (let i = 0; i < 14; i++) b(23 + hash(i, 5) * 34 | 0, 28 + hash(i, 6) * 12 | 0, 6, 2, i % 2 ? '#6fb83a' : '#8fd050'); for (let i = 0; i < 12; i++) b(40 + Math.round(Math.sin(i / 2) * 5), 19 + i, 3, 1, '#7a4220'); for (const [x, y] of [[26, 38], [32, 41], [52, 40], [58, 37]]) oval(f, x, y, 2, 2, '#8a2f2a'); }
  if (!drink) {
    // bites taken out of the food
    [[66, 26, 20, 17], [16, 32, 20, 16], [42, 34, 40, 26]].slice(0, n).forEach(([x, y, rx, ry]) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2) + (hash(j, x) - .5) * 3); f.clearRect(x - w, y + j, w * 2, 1); } });
    g.drawImage(finish(f, .06, .14), 0, 0); if (n > 2) for (let i = 0; i < 7; i++) box(g, 26 + hash(i, 9) * 30 | 0, 34 + hash(i, 10) * 9 | 0, 2, 1, '#c49a6a');
  }
  return finish(g, .05, .14);
}
const MENU = [
  { id: 'kopi', name: 'Kopi', note: 'thick and sweet', say: ['The first sip is always the best one.', 'Half gone already. Uncle is watching your face.', 'Finished. You feel like you could run to the jetty and back.'] },
  { id: 'teh', name: 'Teh tarik', note: 'extra foam', say: ['You have a foam moustache now.', 'So smooth. Pulled at least a metre high.', 'Last drop. You tip the glass, just in case.'] },
  { id: 'roti', name: 'Roti bakar kaya', note: 'charcoal toast', say: ['Crunch. The butter is still cold. Perfect.', 'Kaya on your thumb. Nobody saw.', 'Only crumbs left, and no regrets.'] },
  { id: 'telur', name: 'Telur separuh masak', note: 'pepper and soy sauce', say: ['You stir it like everybody\'s grandfather does.', 'Drinking straight from the plate is allowed here.', 'Gone. Breakfast at any hour.'] },
  { id: 'nasi', name: 'Nasi lemak', note: 'sambal on the side', say: ['Rice, sambal, egg, one bite. Wah.', 'The sambal is fighting back.', 'Nothing left but banana leaf. Pak Abu nods with respect.'] },
  { id: 'mee', name: 'Mee goreng', note: 'with lime', say: ['Squeeze the lime first. Always.', 'A prawn! There were only two. Lucky.', 'You chase the last noodle around the plate.'] },
  { id: 'karipap', name: 'Karipap', note: 'two pieces', say: ['Hot! Too hot! Worth it.', 'There is a bit of egg inside. The best kind.', 'You were going to save one. You did not.'] },
  { id: 'cendol', name: 'Cendol', note: 'gula melaka', say: ['Brain freeze. Beautiful.', 'The green ones slip off the spoon, as usual.', 'You drink the last bit from the bowl.'] },
];

/* ---------- What is in Nek Som's fridge ---------- */

const pot3 = (c, inside) => { const g = sheet(50, 34); pill(g, 5, 10, 40, 21, 3, c); box(g, 7, 13, 3, 14, lt(c, .5)); box(g, 1, 14, 5, 4, dk(c, .3)); box(g, 44, 14, 5, 4, dk(c, .3)); oval(g, 25, 10, 20, 5, lt(c, .3)); oval(g, 25, 10, 17, 4, inside); oval(g, 20, 9, 5, 1, lt(inside, .5)); return finish(g); };
const tub = (c, label) => { const g = sheet(44, 34); pill(g, 4, 10, 36, 21, 2, c); box(g, 2, 5, 40, 7, lt(c, .35)); box(g, 2, 5, 40, 1, '#ffffff'); box(g, 9, 15, 26, 11, '#fff'); sign(g, label, 22, 17, dk(c, .4)); return finish(g); };
const FRIDGE = [
  { name: 'Asam pedas', x: 24, y: 40, art: () => pot3('#d8584a', '#c8401e'), text: 'Mak Cik\'s asam pedas. So this is where your fish ends up.' },
  { name: 'Ice cream?', x: 80, y: 40, art: () => tub('#f4a0b8', 'AIS'), text: 'You open the ice cream tub. It is sambal. It is always sambal.' },
  { name: 'More ice cream?', x: 130, y: 40, art: () => tub('#8fc4e0', 'AIS'), text: 'This one must be ice cream. No. Frozen curry leaves.' },
  { name: 'Kuih seri muka', x: 24, y: 92, art: () => { const g = sheet(50, 34); oval(g, 25, 26, 23, 6, '#eef4f6'); for (const x of [6, 19, 32]) { box(g, x, 10, 12, 8, '#7fc050'); box(g, x, 10, 12, 1, '#b8e88a'); box(g, x, 18, 12, 7, '#fffaf0'); box(g, x + 10, 10, 2, 15, '#00000022'); } return finish(g); }, text: 'Kuih seri muka. Nek Som\'s voice from the sofa: "Take, take!" How did she know?' },
  { name: 'Eggs', x: 80, y: 94, art: () => { const g = sheet(44, 32); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { oval(g, 7 + i * 10, 12 + r * 6, 4, 5, '#f0c49a'); box(g, 5 + i * 10, 9 + r * 6, 2, 2, '#fff0dc'); } pill(g, 1, 19, 42, 10, 1, '#a9a4b0'); for (let i = 3; i < 42; i += 10) box(g, i, 20, 7, 3, '#8a8494'); return finish(g); }, text: 'Kampung eggs. The chickens outside look very proud of themselves.' },
  { name: 'Watermelon', x: 128, y: 92, art: () => { const g = sheet(50, 34); for (let i = 0; i < 44; i++) { const h = Math.round(Math.sqrt(1 - ((i - 21.5) / 22) ** 2) * 21); box(g, 3 + i, 9, 1, h, '#3f8a44'); if (h > 4) box(g, 3 + i, 9, 1, h - 3, '#e8f4c8'); if (h > 6) box(g, 3 + i, 9, 1, h - 5, '#f0485a'); } for (const [x, y] of [[14, 14], [22, 19], [30, 14], [24, 12], [36, 13], [18, 21]]) box(g, x, y, 2, 3, '#3a1c24'); return finish(g); }, text: 'Half a watermelon with one spoon standing in it. No explanation.' },
  { name: 'Santan', x: 30, y: 142, art: () => bottle('#fbf8f0', { carton: 1, dot: '#7fbc62' }), text: 'Coconut milk. If this runs out, the whole house stops.' },
  { name: 'Cili padi', x: 74, y: 154, art: () => { const g = sheet(44, 30); pill(g, 2, 12, 40, 15, 3, '#7fb4d8'); for (let i = 0; i < 9; i++) { const c = i % 3 ? '#e03a2e' : '#4fa03e'; for (let k = 0; k < 9; k++) box(g, 5 + i * 4 + (k >> 2), 14 - k + i % 2 * 2, 3, 2, c); } box(g, 2, 15, 40, 1, '#c4e2f4'); return finish(g); }, text: 'Small but dangerous. Like Nek Som.' },
  { name: 'Teh bunga', x: 132, y: 142, art: () => bottle('#f0c040', { cap: '#5fa84a', dot: '#fff' }), text: 'Homemade chrysanthemum tea, sweet enough to wake the whole street.' },
];

/* ---------- The backgrounds ---------- */

function coldBox(g, frame, light, glass) {
  box(g, 0, 0, ZW, ZH, '#2a2038'); pill(g, 8, 2, 176, 188, 3, OUT); pill(g, 10, 4, 172, 188, 3, frame); box(g, 10, 4, 3, 186, lt(frame, .5));
  box(g, 18, 12, 156, 178, OUT); box(g, 20, 14, 152, 176, light); for (let i = 0; i < 40; i++) box(g, 20, 14 + i, 152, 1, mix('#ffffff', light, i / 40)); box(g, 20, 14, 152, 4, '#fffbe0'); box(g, 20, 14, 5, 176, dk(light, .12)); box(g, 167, 14, 5, 176, dk(light, .16));
  // the open door, swung out towards you
  for (let i = 0; i < 50; i++) { const o = Math.round(i * .16); box(g, 184 + i, 2 + o * -1 + 0, 1, 188 + o, i < 3 ? OUT : i > 46 ? lt(frame, .4) : glass ? '#9ccbd8' : lt(frame, .5)); } if (glass) { for (let i = 0; i < 90; i++) box(g, 224 - (i >> 1), 20 + i, 4, 1, '#d8f0f6'); for (const y of [0, 182]) box(g, 186, y, 46, 8, frame); } else for (const y of [38, 92, 146]) { box(g, 188, y, 42, 14, '#ffffff'); box(g, 188, y, 42, 2, '#c4dce4'); box(g, 188, y + 12, 42, 2, '#a9c4d0'); for (let i = 0; i < 3; i++) { const c = GOODS[(i + y) % 7]; box(g, 192 + i * 13, y - 14, 9, 15, dk(c, .2)); box(g, 192 + i * 13, y - 14, 7, 15, c); box(g, 194 + i * 13, y - 18, 4, 4, '#fff'); } }
}
const rack = (g, y, c) => { box(g, 20, y, 152, 4, c || '#c4dce4'); box(g, 20, y, 152, 1, '#ffffff'); box(g, 20, y + 4, 152, 2, '#7fa4b4'); for (let i = 26; i < 170; i += 8) box(g, i, y + 1, 1, 3, '#8ab0c0'); };

const ZOOMS = {
  shelf: {
    title: 'Pick a book', text: 'Tap a book to take it off the shelf.', done: 'Step back',
    items: BOOKS.map((b, i) => ({ ...b, name: b.title, i, x: 22 + (i % 4) * 50 + [4, 12, 0, 8][(i + (i / 4 | 0)) % 4], y: 8 + (i / 4 | 0) * 61, w: 17, h: 50 })),
    back(g) {
      box(g, 0, 0, ZW, ZH, '#8a5a3c'); for (let i = 0; i < ZH; i += 5) box(g, 0, i, ZW, 1, i % 10 ? '#7f5236' : '#96664a'); box(g, 8, 4, ZW - 16, ZH - 8, '#3f2822');
      for (let r = 0; r < 3; r++) { const y = 58 + r * 61; g.fillStyle = '#00000033'; g.fillRect(8, y - 54, ZW - 16, 8); box(g, 8, y, ZW - 16, 7, '#a8724c'); box(g, 8, y, ZW - 16, 1, '#dca880'); box(g, 8, y + 5, ZW - 16, 2, '#6b4030');
        const taken = this.items.filter(b => b.y === 8 + r * 61).map(b => b.x); for (let x = 11, k = 0; x < ZW - 14; k++) { const n = hash(k, r + 60), w = 6 + (n * 6 | 0), next = taken.find(t => t < x + w + 1 && t + 18 > x); if (next !== undefined) { x = next + 18; continue; } const h = 34 + (hash(k, r + 70) * 15 | 0), c = dk(mix(GOODS[(n * 91 | 0) % 7], '#8a7a80', .35), .22); box(g, x, y - h, w, h, OUT); box(g, x + 1, y - h + 1, w - 2, h - 1, c); box(g, x + 1, y - h + 1, 1, h - 1, lt(c, .25)); box(g, x + 1, y - h + 5, w - 2, 2, lt(c, .35)); x += w; } }
    },
    item(g, b, up) { drawSpine(g, b.x, b.y - up, b, 44 + b.i % 3 * 3); },
  },
  chiller: {
    title: 'Drinks chiller', text: 'So cold! Pick something to drink.', done: 'Close the chiller', take: 'Take it', cold: 1,
    items: DRINKS_COLD.map((d, i) => ({ ...d, x: 30 + (i % 4) * 34, y: 32 + (i / 4 | 0) * 78, w: 26, h: 50 })),
    back(g) { coldBox(g, '#d8393c', '#d8f0f6', 1); rack(g, 82); rack(g, 160); for (const [x, y] of [[36, 170], [70, 168], [104, 172], [138, 169]]) { for (let i = 0; i < 3; i++) { oval(g, x + i * 8, y + 8, 5, 6, '#a9d4e4'); oval(g, x + i * 8 - 1, y + 6, 3, 3, '#e4f6fc'); } } },
  },
  snacks: {
    title: 'Mak Cik\'s snack shelf', text: '"Pick one, dik. Today I treat you."', done: 'Maybe later', take: 'Take it',
    items: SNACKS.map((d, i) => ({ ...d, x: 28 + (i % 3) * 70, y: 32 + (i / 3 | 0) * 78, w: 34, h: 40 })),
    back(g) { planks(g, 0, 0, ZW, ZH, '#c08a5a', 3); box(g, 10, 8, ZW - 20, ZH - 16, '#6b4030'); box(g, 13, 11, ZW - 26, ZH - 22, '#e8c08a'); for (let r = 0; r < 2; r++) { const y = 72 + r * 78; g.fillStyle = '#6b403030'; g.fillRect(13, y - 60, ZW - 26, 8); box(g, 10, y, ZW - 20, 8, '#a5683c'); box(g, 10, y, ZW - 20, 1, '#e8b888'); for (let i = 0; i < 3; i++) { box(g, 30 + i * 70, y + 1, 30, 9, '#fff3c8'); box(g, 30 + i * 70, y + 1, 30, 1, '#ffffff'); sign(g, 'RM' + [2, 3, 2, 1, 1, 2][i + r * 3], 45 + i * 70, y + 2, '#c0343c'); } } },
  },
  fridge: {
    title: 'Nek Som\'s fridge', text: 'The door swings open. It is very full.', done: 'Close the fridge', cold: 1,
    items: FRIDGE.map(d => ({ ...d, w: 0, h: 0 })),
    back(g) { coldBox(g, '#e0be92', '#eef8fa', 0); rack(g, 74); rack(g, 126); box(g, 22, 176, 148, 14, '#d5e8ee'); box(g, 22, 176, 148, 1, '#ffffff'); },
  },
};
// The table you sit at in Kedai Kopi
function tableTop(g) {
  g.save(); g.scale(2, 2); floorTiles(g, 0, 0, 120, 96, 'mosaic'); g.restore(); g.fillStyle = '#2a1c4833'; g.fillRect(0, 0, ZW, 90);
  const w = '#8a5236'; for (const x of [88, 144]) { box(g, x, 6, 9, 62, OUT); box(g, x + 1, 7, 7, 60, w); box(g, x + 1, 7, 2, 60, lt(w, .3)); } pill(g, 84, 0, 73, 16, 5, OUT); pill(g, 85, 0, 71, 14, 5, lt(w, .12)); box(g, 90, 2, 58, 2, lt(w, .45)); for (const x of [108, 128]) box(g, x, 14, 6, 50, dk(w, .1)); pill(g, 78, 56, 85, 22, 6, OUT); pill(g, 79, 56, 83, 19, 6, lt(w, .26));
  oval(g, 120, 142, 119, 68, OUT); oval(g, 120, 141, 118, 67, '#8a5230'); oval(g, 120, 136, 118, 66, '#b87a4a'); oval(g, 120, 134, 114, 63, '#fbf8f6'); oval(g, 112, 128, 96, 50, '#ffffff');
  for (let i = 0; i < 26; i++) { let x = 20 + hash(i, 21) * 190, y = 84 + hash(i, 22) * 96; for (let k = 0; k < 22; k++) { x += 1; y += (hash(i * 40 + k, 23) - .45) * 1.6; if (((x - 120) / 108) ** 2 + ((y - 134) / 57) ** 2 < 1) box(g, x | 0, y | 0, 2, 1, i % 3 ? '#e6e0ea' : '#d4ccda'); } }
  // spoon, fork and a tissue box
  for (const [x, c] of [[88, 0], [99, 1]]) { box(g, x, 98, 3, 26, '#a4aebc'); box(g, x, 98, 1, 26, '#e4eaf0'); if (c) { oval(g, x + 1, 94, 4, 7, '#b0bac8'); oval(g, x, 92, 2, 4, '#eef2f6'); } else for (const d of [-3, 0, 3]) box(g, x + d, 86, 2, 13, '#b0bac8'); }
  box(g, 184, 84, 30, 18, OUT); box(g, 185, 85, 28, 9, '#8fd0c0'); box(g, 185, 94, 28, 7, '#5fa898'); pill(g, 193, 78, 13, 11, 2, '#ffffff');
}

/* ---------- Fish leaping out of the sea ---------- */

// A fish drawn along a bent spine. angle is where its head points, bend is how much its body curls.
function bentFish(angle, bend, col) {
  const S = 60, g = sheet(S, S), L = 38, pts = []; let x = 0, y = 0;
  for (let i = 0; i <= L; i++) { const a = angle + bend * (i / L - .45); pts.push([x, y, a]); x -= Math.cos(a); y -= Math.sin(a); }
  const mx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, my = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2;
  const up = Math.cos(angle) >= 0 ? 1 : -1, dot = (px, py, c, s = 1) => box(g, Math.round(S / 2 + px - mx), Math.round(S / 2 + py - my), s, s, c), fin = dk(col, .24);
  const side = (i, d) => { const [px, py, a] = pts[Math.max(0, Math.min(L, i))]; return [px + Math.sin(a) * d * up, py - Math.cos(a) * d * up]; };   // d above the spine is the back
  // tail, back fin and belly fins go behind the body
  for (let k = 0; k < 9; k++) for (let d = -k; d <= k; d += .5) { if (Math.abs(d) < k - 5) continue; const [px, py] = side(L, d * .95), a = pts[L][2]; dot(px - Math.cos(a) * k * .9, py - Math.sin(a) * k * .9, (Math.round(d * 2) & 3) ? fin : lt(col, .2), 2); }
  for (let k = 0; k < 8; k++) for (let d = 0; d < 9 - k; d += .6) { const [px, py] = side(16 + k, 5 + d * .8); dot(px, py, d > 5 - k * .5 ? dk(fin, .15) : fin, 1); }
  for (const [at, n] of [[22, 6], [30, 5]]) for (let k = 0; k < n; k++) for (let d = 0; d < n + 1 - k * .5; d += .6) { const [px, py] = side(at + k, -4 - d); dot(px, py, fin); }
  for (let i = 0; i <= L; i++) { const t = i / L, h = Math.max(1.4, 7.2 * Math.pow(Math.sin(Math.min(1, t * 1.02 + .1) * Math.PI * .93), .75)); for (let d = -h; d <= h; d += .5) { const v = d / h, [px, py] = side(i, d); dot(px, py, v > .55 ? dk(col, .12) : v > .1 ? col : v > -.35 ? lt(col, .22) : lt(col, .56)); if (v > .2 && hash(i, Math.round(d)) > .84) dot(px, py, dk(col, .34)); } }
  for (let d = -4; d <= 4; d += .5) { const [px, py] = side(9 + Math.round(Math.abs(d) * -.4), d); dot(px, py, dk(col, .3)); }
  for (let k = 0; k < 5; k++) for (let d = 0; d < 4 - k * .5; d += .6) { const [px, py] = side(12 + k, -1 - d); dot(px, py, fin); }
  const [ex, ey] = side(4, 2.4); dot(ex - 1, ey - 1, '#fff6c0', 3); dot(ex, ey, '#241a33', 2); for (let i = 0; i < 4; i++) { const [px, py] = side(i, -1.6); dot(px, py, dk(col, .5)); }
  return finish(g, .06, .12);
}
// Nine poses from the jump to the dive, with the body whipping from side to side
const leapPoses = col => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return bentFish(-1.35 + t * 2.7, Math.cos(t * 9.4) * 2.1 * (1 - Math.abs(t - .5) * .3) + (t - .5) * -.4, col); });

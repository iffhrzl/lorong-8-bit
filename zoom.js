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
  { title: 'Last Boat to the Jetty', by: 'Laila Ombak', spine: 'BOAT', col: '#2f7f8f', art: () => { const g = sheet(100, 76); g.drawImage(oarBoat(), 0, 0); return g.canvas; }, text: 'A love story in twelve tides. Bring tissues, and maybe a life jacket.' },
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

/* ---------- Snacks ---------- */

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

/* ---------- What is in Nek Som's fridge ---------- */

const pot3 = (c, inside) => { const g = sheet(50, 34); pill(g, 5, 10, 40, 21, 3, c); box(g, 7, 13, 3, 14, lt(c, .5)); box(g, 1, 14, 5, 4, dk(c, .3)); box(g, 44, 14, 5, 4, dk(c, .3)); oval(g, 25, 10, 20, 5, lt(c, .3)); oval(g, 25, 10, 17, 4, inside); oval(g, 20, 9, 5, 1, lt(inside, .5)); return finish(g); };
const tub = (c, label) => { const g = sheet(44, 34); pill(g, 4, 10, 36, 21, 2, c); box(g, 2, 5, 40, 7, lt(c, .35)); box(g, 2, 5, 40, 1, '#ffffff'); box(g, 9, 15, 26, 11, '#fff'); sign(g, label, 22, 17, dk(c, .4)); return finish(g); };
// An open box of eggs
function eggBox() {
  const g = sheet(46, 45), b = (...a) => box(g, ...a), c = '#f0a090'; pill(g, 3, 2, 40, 21, 3, c); pill(g, 7, 5, 32, 15, 2, dk(c, .16)); pill(g, 8, 6, 30, 13, 2, lt(c, .12)); b(15, 9, 16, 6, lt(c, .4)); b(19, 11, 8, 2, c);
  for (const [r, y] of [[0, 23], [1, 28]]) for (let i = 0; i < 3; i++) lump(g, 11 + i * 12 + r, y, 5, 7, i % 2 === r ? '#fbf4ec' : '#f0cfae');
  pill(g, 2, 30, 42, 11, 2, c); b(3, 31, 40, 2, lt(c, .4)); for (let i = 0; i < 3; i++) { pill(g, 4 + i * 13, 33, 12, 9, 3, lt(c, .1)); b(6 + i * 13, 34, 2, 5, lt(c, .5)); b(13 + i * 13, 34, 2, 6, dk(c, .16)); } return finish(g, .08, .16, .84);
}
const FRIDGE = [
  { name: 'Asam pedas', x: 24, y: 40, art: () => pot3('#d8584a', '#c8401e'), text: 'Mak Cik\'s asam pedas. So this is where your fish ends up.' },
  { name: 'Ice cream?', x: 80, y: 40, art: () => tub('#f4a0b8', 'AIS'), text: 'You open the ice cream tub. It is sambal. It is always sambal.' },
  { name: 'More ice cream?', x: 130, y: 40, art: () => tub('#8fc4e0', 'AIS'), text: 'This one must be ice cream. No. Frozen curry leaves.' },
  { name: 'Kuih talam', x: 22, y: 77, art: () => talam(.8), text: 'Kuih talam: salty santan on top, pandan below. Nek Som\'s voice from the sofa: "Take, take!" How did she know?' },
  { name: 'Eggs', x: 79, y: 82, art: eggBox, text: 'Kampung eggs. The chickens outside look very proud of themselves.' },
  { name: 'Watermelon', x: 119, y: 82, art: () => melon(), text: 'Cold watermelon, already cut. The bigger slice is for guests. That is you.' },
  { name: 'Santan', x: 30, y: 142, art: () => carton('#6fb084', { text: 'SAN', art: (g, b) => { lump(g, 10, 29, 6, 6, '#8a5a3c'); oval(g, 10, 29, 4, 4, '#ffffff'); b(8, 27, 3, 1, '#e4f0e8'); } }), text: 'Coconut milk. If this runs out, the whole house stops.' },
  { name: 'Cili padi', x: 72, y: 139, art: () => chillies(), text: 'Small but dangerous. Like Nek Som.' },
  { name: 'Teh bunga', x: 132, y: 142, art: () => flask('#f0c040', { cap: '#5fa84a', text: 'TEH' }), text: 'Homemade chrysanthemum tea, sweet enough to wake the whole street.' },
];

/* ---------- The backgrounds ---------- */

function coldBox(g, frame, light, glass) {
  box(g, 0, 0, ZW, ZH, '#2a2038'); pill(g, 8, 2, 176, 188, 3, OUT); pill(g, 10, 4, 172, 188, 3, frame); box(g, 10, 4, 3, 186, lt(frame, .5));
  box(g, 18, 12, 156, 178, OUT); box(g, 20, 14, 152, 176, light); for (let i = 0; i < 40; i++) box(g, 20, 14 + i, 152, 1, mix('#ffffff', light, i / 40)); box(g, 20, 14, 152, 4, '#fffbe0'); box(g, 20, 14, 5, 176, dk(light, .12)); box(g, 167, 14, 5, 176, dk(light, .16));
  // the open door, swung out towards you
  for (let i = 0; i < 50; i++) { const o = Math.round(i * .16); box(g, 184 + i, 2 + o * -1 + 0, 1, 188 + o, i < 3 ? OUT : i > 46 ? lt(frame, .4) : glass ? '#9ccbd8' : lt(frame, .5)); } if (glass) { for (let i = 0; i < 90; i++) box(g, 224 - (i >> 1), 20 + i, 4, 1, '#d8f0f6'); for (const y of [0, 182]) box(g, 186, y, 46, 8, frame); } else for (const y of [38, 92, 146]) { box(g, 188, y, 42, 14, '#ffffff'); box(g, 188, y, 42, 2, '#c4dce4'); box(g, 188, y + 12, 42, 2, '#a9c4d0'); for (let i = 0; i < 3; i++) { const c = GOODS[(i + y) % 7], X = 196 + i * 13, tall = (i + y) % 3; box(g, X - 6, y - 15 - tall * 3, 12, 16 + tall * 3, OUT); turned(g, X, y - 14 - tall * 3, y - 1, () => 5, q => q > y - 10 && q < y - 4 ? '#fffaf0' : c); box(g, X - 3, y - 19 - tall * 3, 6, 5, OUT); turned(g, X, y - 18 - tall * 3, y - 15 - tall * 3, () => 2, () => lt(c, .3)); box(g, X - 2, y - 8, 4, 2, c); } }
}
const rack = (g, y, c) => { box(g, 20, y, 152, 4, c || '#c4dce4'); box(g, 20, y, 152, 1, '#ffffff'); box(g, 20, y + 4, 152, 2, '#7fa4b4'); for (let i = 26; i < 170; i += 8) box(g, i, y + 1, 1, 3, '#8ab0c0'); };

const ZOOMS = {
  shelf: {
    title: 'Pick a book', text: 'Tap a book to take it off the shelf.', done: 'Step back',
    items: BOOKS.map((b, i) => ({ ...b, name: b.title, i, x: 22 + (i % 4) * 50 + [4, 12, 0, 8][(i + (i / 4 | 0)) % 4], y: 8 + (i / 4 | 0) * 61, w: 17, h: 50 })),
    back(g) {
      const W = '#c98550'; box(g, 0, 0, ZW, ZH, W); for (let i = 0; i < ZH; i += 7) for (let x = 0; x < ZW; x += 40) box(g, x + hash(i, x) * 20 | 0, i, 14, 1, dk(W, .12)); box(g, 0, 0, ZW, 1, lt(W, .5)); box(g, 1, 0, 2, ZH, lt(W, .3)); box(g, ZW - 3, 0, 3, ZH, dk(W, .25)); box(g, 6, 2, ZW - 12, ZH - 4, dk(W, .5)); box(g, 8, 4, ZW - 16, ZH - 8, '#2e1a1e');
      for (let r = 0; r < 3; r++) {
        const y = 58 + r * 61; g.fillStyle = '#00000040'; g.fillRect(8, y - 54, ZW - 16, 7); box(g, 6, y, ZW - 12, 7, W); box(g, 6, y, ZW - 12, 1, lt(W, .55)); box(g, 6, y + 5, ZW - 12, 2, dk(W, .34));
        const taken = this.items.filter(b => b.y === 8 + r * 61).map(b => b.x);
        for (let x = 11, k = 0; x < ZW - 14; k++) {
          const n = hash(k, r + 60), w = 6 + (n * 7 | 0), next = taken.find(t => t < x + w + 1 && t + 18 > x); if (next !== undefined) { x = next + 18; continue; }
          const h = 33 + (hash(k, r + 70) * 16 | 0), c = dk(mix(INKS[(n * 97 | 0) % INKS.length], '#7a6a78', .3), .16), t = y - h, lean = hash(k, r + 80) > .55 && w < 10 && x < ZW - 30 && !taken.some(q => q < x + w + 9 && q + 18 > x) ? 7 : 0;
          for (let j = 0; j < h; j++) { const s = Math.round(lean * j / h); box(g, x + s, t + j, w, 1, OUT); box(g, x + s + 1, t + j, w - 2, 1, j ? j === 4 || j === 6 || j === h - 6 ? lt(c, .55) : j > h - 14 && j < h - 9 && k % 3 === 0 ? '#e8d8b0' : c : OUT); if (j) { box(g, x + s + 1, t + j, 1, 1, lt(c, .35)); box(g, x + s + w - 2, t + j, 1, 1, dk(c, .25)); } }
          if (k % 4 === 1 && !lean) for (let j = 14; j < h - 12; j += 5) box(g, x + (w >> 1) - 1, t + j, 2, 2, lt(c, .5));
          x += w + lean;
        }
      }
    },
    item(g, b, up) { drawSpine(g, b.x, b.y - up, b, 44 + b.i % 3 * 3); },
  },
  chiller: {
    title: 'Drinks chiller', text: 'So cold! Pick something to drink.', done: 'Close the chiller', cold: 1,
    items: DRINKS_COLD.map((d, i) => ({ ...d, mid: 36 + (i % 5) * 30, base: 66 + (i / 5 | 0) * 58 })),   // they stand on the racks
    back(g) { coldBox(g, '#d8393c', '#d8f0f6', 1); for (const y of [66, 124, 182]) { rack(g, y); for (let i = 0; i < 5; i++) { g.fillStyle = '#5f8a9a44'; g.fillRect(25 + i * 30, y - 2, 24, 3); } } },
  },
  snacks: {
    title: 'Mak Cik\'s snack shelf', text: '"Pick one, dik. Today I treat you."', done: 'Maybe later',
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
  // a marble top big enough for six dishes; it runs past both sides of the picture
  oval(g, 120, 150, 164, 92, OUT); oval(g, 120, 149, 163, 91, '#8a5230'); oval(g, 120, 143, 163, 88, '#b87a4a'); oval(g, 120, 142, 158, 84, '#fbf8f6'); oval(g, 112, 134, 132, 68, '#ffffff');
  for (let i = 0; i < 40; i++) { let x = -6 + hash(i, 21) * 232, y = 70 + hash(i, 22) * 116; for (let k = 0; k < 22; k++) { x += 1; y += (hash(i * 40 + k, 23) - .45) * 1.6; if (((x - 120) / 152) ** 2 + ((y - 142) / 78) ** 2 < 1) box(g, x | 0, y | 0, 2, 1, i % 3 ? '#e6e0ea' : '#d4ccda'); } }
  box(g, 142, 56, 28, 18, OUT); box(g, 143, 57, 26, 9, '#8fd0c0'); box(g, 143, 66, 26, 7, '#5fa898'); pill(g, 150, 50, 13, 11, 2, '#ffffff');   // tissues
}
// The tin the fork and spoon stand in, at the back of the table
function cutleryTin(g) { box(g, 97, 47, 38, 29, OUT); box(g, 98, 48, 36, 27, '#a9b8c8'); box(g, 98, 48, 5, 27, '#dfe8f0'); box(g, 127, 48, 7, 27, '#7a8a9e'); box(g, 98, 48, 36, 2, '#eef4f8'); box(g, 98, 55, 36, 8, '#d8433f'); box(g, 98, 55, 36, 1, '#f08a7a'); box(g, 98, 62, 36, 1, '#a02c34'); }

// Fork and spoon, with warm wooden handles. kind 0 is the fork, 1 is the spoon
function cutlery(kind) {
  const g = sheet(18, 58), b = (...a) => box(g, ...a), m = '#b4a6bc', hi = '#ffffff', lo = '#6a5a74';
  if (kind) { orb(g, 9, 11, 6, 9, '#c4bccc'); oval(g, 9, 11, 4, 7, '#9a8ea6'); oval(g, 10, 12, 3, 5, '#d8d0de'); b(6, 6, 1, 7, hi); b(11, 15, 1, 3, hi); }
  else { for (const x of [3, 8, 13]) { b(x, 2, 2, 12, m); b(x, 2, 1, 11, hi); b(x + 1, 10, 1, 3, lo); } b(3, 13, 12, 4, m); b(4, 17, 10, 2, m); b(6, 19, 6, 1, m); b(4, 14, 1, 3, hi); b(7, 16, 6, 1, hi); b(5, 18, 8, 1, lo); }
  b(7, 20, 4, 9, m); b(7, 20, 1, 9, hi); b(10, 20, 1, 9, lo); b(8, 23, 1, 3, lo); b(6, 28, 6, 2, hi); b(6, 30, 6, 1, lo); b(6, 31, 6, 2, '#dcd4e4'); b(7, 33, 4, 1, lo);
  for (let y = 34; y < 55; y++) { const o = y > 52 ? 1 : 0; b(5 + o, y, 8 - o * 2, 1, '#e8a452'); b(5 + o, y, 1, 1, '#b8702c'); b(7, y, 1, 1, '#a55f28'); b(8, y, 2, 1, '#fff2c8'); b(10, y, 1, 1, '#ffd890'); b(12 - o, y, 1, 1, '#9a5524'); } b(6, 53, 6, 2, '#5a2f24');
  return finish(g, .05, .1, .9);
}
const cutleryArt = [], fork = k => cutleryArt[k] ||= cutlery(k);

/* ---------- Fish leaping out of the sea ---------- */

// A fish drawn along a bent spine. angle is where its head points, bend is how much its body curls, L is its length.
function bentFish(angle, bend, col, L) {
  const S = Math.ceil(L * 1.3) + 10 & ~1, g = sheet(S, S), k0 = L / 38, big = L > 24, pts = []; let x = 0, y = 0;
  for (let i = 0; i <= L; i++) { const a = angle + bend * (i / L - .45); pts.push([x, y, a]); x -= Math.cos(a); y -= Math.sin(a); }
  const mx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, my = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2;
  const up = Math.cos(angle) >= 0 ? 1 : -1, dot = (px, py, c, s = 1) => box(g, Math.round(S / 2 + px - mx), Math.round(S / 2 + py - my), s, s, c), fin = dk(col, .24);
  const side = (i, d) => { const [px, py, a] = pts[Math.max(0, Math.min(L, Math.round(i)))]; return [px + Math.sin(a) * d * up, py - Math.cos(a) * d * up]; };   // d above the spine is the back
  // the tail and fins go behind the body
  const T = Math.max(3, 8 * k0); for (let k = 0; k < T; k += .5) for (let d = -k; d <= k; d += .5) { if (Math.abs(d) < k - T * .55) continue; const [px, py] = side(L, d * .95), a = pts[L][2]; dot(px - Math.cos(a) * k * .9, py - Math.sin(a) * k * .9, big && !(Math.round(d * 2) & 3) ? lt(col, .2) : fin); }
  const F = 7 * k0; for (let k = 0; k < F; k += .7) for (let d = 0; d < F - k + 1; d += .6) { const [px, py] = side(L * .42 + k, 5 * k0 + d * .8); dot(px, py, fin); }
  if (L > 16) for (let k = 0; k < F * .8; k += .7) for (let d = 0; d < F - k * .5; d += .6) { const [px, py] = side(L * .6 + k, -4 * k0 - d); dot(px, py, fin); }
  const H = 7 * k0 + (L < 16 ? .6 : 0);
  for (let i = 0; i <= L; i++) { const t = i / L, h = Math.max(.9, H * Math.pow(Math.sin(Math.min(1, t * 1.02 + .1) * Math.PI * .93), .75)); for (let d = -h; d <= h; d += .5) { const v = d / h, [px, py] = side(i, d); dot(px, py, v > .55 ? dk(col, .12) : v > .1 ? col : v > -.35 ? lt(col, .22) : lt(col, .56)); if (big && v > .2 && hash(i, Math.round(d)) > .84) dot(px, py, dk(col, .34)); } }
  if (big) for (let d = -3; d <= 3; d += .5) { const [px, py] = side(L * .24 - Math.abs(d) * .4, d); dot(px, py, dk(col, .3)); }
  const [ex, ey] = side(L * .12, 2.2 * k0); if (big) { dot(ex - 1, ey - 1, '#fff6c0', 3); dot(ex, ey, '#241a33', 2); } else dot(ex, ey, '#241a33', L > 16 ? 2 : 1);
  return finish(g, .06, .12);
}
// Thirteen poses from the jump to the dive, with the body whipping from side to side
const leapPoses = (col, L) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return bentFish(-1.35 + t * 2.7, Math.cos(t * 9.4) * 2.1 * (1 - Math.abs(t - .5) * .3) + (t - .5) * -.4, col, L); });
// Mostly small fish in little groups, some medium ones, and now and then a big one on its own. high and far are how it jumps.
const LEAPERS = [
  { size: 12, high: 20, far: 26, secs: .72, group: [3, 6], often: 5, cols: ['#8fa9c4', '#e8a04a', '#5f9ac0'] },
  { size: 18, high: 32, far: 42, secs: .92, group: [1, 3], often: 3.4, cols: ['#e8765a', '#5f9ac0', '#d8b04a'] },
  { size: 27, high: 48, far: 60, secs: 1.12, group: [1, 1], often: 1.6, cols: ['#e8765a', '#6f8fb0'] },
];
const leapArt = {};                // poses are drawn the first time a fish like that jumps
const leaper = (kind, col) => leapArt[kind.size + col] ||= leapPoses(col, kind.size);
// the photo booth paints its own picture every frame
ZOOMS.booth = { back() {} };

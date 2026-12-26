// The trip to Kenya: Nairobi on the left with a national park right beside it, a safari lodge in the middle, a waterhole and
// a lion rock on the right, and Kilimanjaro far away at the back. The animals themselves are drawn in safari.js.

const KE = {
  grass: '#dcbc6c', green: '#a8b85c', dirt: '#c8764c', sky: ['#4aa0e0', '#fbeed0'], cloud: ['#ffffff', '#fdf0e0', '#d8d0dc'],
  water: ['#2f7c98', '#4a9cae', '#8cccc8', '#ecf8f0'], hills: ['#b8b0c8', '#a8b098'], under: '#b08c50', shrub: ['#a4b85c', '#6c8c48'], bits: ['#ffffff'],
};
const KW = 1840, KH = 800, KE_LAND = [560, 512];
const KE_MARKS = [['drive', 'Safari drive', 'Photograph all nine animals from the jeep'], ['rescue', 'Rescue centre', 'Give every animal its favourite food'], ['kito', 'Baby Kito', 'Find the lost baby elephant and take him home'], ['beads', 'Market', 'Choose a souvenir at the bead stall']];
const KE_GIFTS = [['Bead bracelet', 'Red, blue, white and orange, threaded one by one. Naserian made you pick your own colours.'], ['Wooden giraffe', 'Carved by hand and very tall. It will have to sit sideways on the plane.'], ['Kikoi', 'A soft striped cloth from the coast. It is a scarf, a towel, a picnic mat and a cape.']];
const KE_CHATS = {
  wanjiru: ['Karibu! Welcome! Please stay on the paths. The lions have already had lunch, but still.', 'An elephant can smell water from very far away. Asali can smell a biscuit from even further.', 'That is the mountain at the back, Kilimanjaro. It stands in Tanzania, but the best view of it is from our side. We don\'t mention this to them. Much.'],
  kamau: ['Twende! That means "let\'s go". It is my favourite word.', 'Pole pole means slowly, slowly. That is how we drive when there is a giraffe on the road.', 'I have driven this jeep for twenty years. It has never once started on the first try.'],
  naserian: ['Every colour means something. Red is for bravery, blue is for the sky, white is for milk.', 'My grandmother taught me beading. I teach my niece. My niece teaches me how to take payments by phone.', 'Try it on! No? Look with your hands, then.'],
  amina: ['I am from Lamu, on the coast. We put coconut in everything there. You too? I knew I liked you.', 'Mandazi! Hot mandazi! It tastes like a doughnut that went to university.', 'You cook with coconut milk AND pandan? Please sit down. Tell me everything.'],
  otieno: ['Some of them came here hurt, and some were alone. When they are strong enough, they go back to the wild.', 'The ostrich ate my watch. It still works. I can hear it when she walks past.', 'Never stand between a warthog and its lunch. That is not a proverb. That was Tuesday.'],
};
// The waterhole: an uneven pool with a muddy edge
const POOLS_KE = [[1420, 574, 128, 42], [1508, 590, 66, 28], [1340, 584, 60, 24]];
const inHole = (x, y, m = 0) => POOLS_KE.some(([a, b, r, q]) => ((x - a) / (r + m + Math.sin(y / 9) * 3)) ** 2 + ((y - b) / (q + m * .7 + Math.sin(x / 17) * 2.4)) ** 2 < 1);
const KE_STALLS = [[112, 612], [226, 618], [340, 612]], PADDOCK = [600, 556, 270, 92], KOPJE = [1684, 404];
const KE_ACACIAS = [[1000, 372, 5], [1790, 560, 6], [470, 420, 4], [1392, 366, 7], [900, 772, 8], [1650, 742, 9], [30, 742, 3]];
const KE_TREES = [[60, 420, 0], [150, 392, 1], [262, 418, 0], [404, 394, 1], [690, 372, 0], [36, 548, 1], [424, 556, 0], [500, 640, 1], [96, 736, 0], [250, 768, 1], [384, 726, 0]];                     // round city trees: 0 green, 1 purple jacaranda
const KE_MOUNDS = [[1564, 716, 0], [1604, 730, 1], [1090, 560, 1], [1770, 700, 0], [1476, 740, 1]], KE_HUTS = [[60, 556, 0], [170, 540, 1], [284, 548, 0]], KE_TENTS = [[1130, 376], [1262, 352]];
const KE_LAMPS = [[640, 486], [776, 452], [1042, 456], [420, 640], [474, 480]];
// Where the baby elephant might be hiding, and the way there from the ranger's post, for the dog
const KITO_SPOTS = [
  { at: [1100, 694], way: [[985, 520], [980, 600], [1016, 700], [1066, 728], [1120, 724]], says: 'Behind the baobab, two big ears and one very small tail.' },
  { at: [1534, 710], way: [[1010, 520], [1150, 530], [1166, 600], [1204, 664], [1300, 682], [1440, 676], [1500, 726]], says: 'Something is hiding behind the termite mounds. It thinks it is hiding.' },
  { at: [1196, 370], way: [[1010, 516], [1180, 526], [1196, 470], [1190, 420]], says: 'Between the tents, someone has pulled all the socks off the washing line.' },
];
const KITO_HOME = [1396, 514];
function kenyaPlace() {
  const r = { id: 'kenya', name: 'Kenya', w: KW, h: KH, exit: null, props: [], smoke: [], windows: [], steam: [], things: [], folk: [] };
  r.mw = KW >> 1; r.mh = KH >> 1; r.walls = new Uint8Array(r.mw * r.mh); const [px, py, pw, ph] = PADDOCK;
  const near = [[0, 0, KW, 292], [766, 292, 230, 128], [488, 440, 140, 38], [px - 4, py - 12, pw + 8, ph + 12], ...KE_STALLS.map(([x, y]) => [x - 38, y - 24, 76, 20]), ...KE_HUTS.map(([x, y]) => [x - 30, y - 34, 60, 30]), ...KE_TENTS.map(([x, y]) => [x - 58, y - 30, 116, 30]), [1056, 478, 110, 22],
    [1600, 330, 180, 72], [1036, 676, 52, 22], ...KE_ACACIAS.map(([x, y]) => [x - 8, y - 9, 13, 6]), ...KE_TREES.map(([x, y]) => [x - 9, y - 9, 18, 7]), ...KE_MOUNDS.map(([x, y]) => [x - 18, y - 13, 36, 10]), ...KE_LAMPS.map(([x, y]) => [x - 4, y - 5, 8, 4]), [1316, 430, 222, 80], [1436, 386, 52, 9], [1206, 606, 52, 8], [1016, 372, 50, 8], [1534, 548, 92, 10], [1538, 356, 36, 8], [1752, 762, 66, 7], [708, 478, 36, 9], [1262, 418, 58, 8], [306, 330, 40, 6], [292, 692, 40, 6]];
  for (let j = 0; j < r.mh; j++) for (let i = 0; i < r.mw; i++) { const x = i * 2 + 1, y = j * 2 + 1; r.walls[j * r.mw + i] = x < 12 || x > KW - 12 || y > KH - 12 || inHole(x, y, 10) || near.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && y > b - 1 && y < b + h + 1) ? 1 : 0; }
  r.solid = [];
  r.things.push({ id: 'jeep', x: 1112, y: 498, h: 100, label: 'Go on a safari drive', hit: [1044, 394, 1182, 504], spot: { x: 1112, y: 514 } },
    { id: 'feeding', x: 735, y: 646, h: 50, label: 'Feed the animals', hit: [596, 520, 874, 654], spot: { x: 735, y: 666 } },
    { id: 'family', x: 1410, y: 500, h: 80, label: 'Watch the elephants', hit: [1310, 394, 1540, 516], spot: { x: 1288, y: 520 } },
    { id: 'beads', x: KE_STALLS[0][0], y: KE_STALLS[0][1], h: 70, label: 'Choose a souvenir', hit: [70, 532, 154, 616], spot: { x: KE_STALLS[0][0], y: 626 } },
    { id: 'kikoi', x: KE_STALLS[1][0], y: KE_STALLS[1][1], h: 70, label: 'Look at the cloth', hit: [184, 538, 268, 622], spot: { x: KE_STALLS[1][0], y: 632 } },
    { id: 'chai', x: KE_STALLS[2][0], y: KE_STALLS[2][1], h: 70, label: 'Eat something', hit: [298, 532, 382, 616], spot: { x: KE_STALLS[2][0], y: 626 } },
    { id: 'skyline', x: 326, y: 336, h: 34, label: 'Look at the city', hit: [300, 300, 352, 342], spot: { x: 326, y: 350 } },
    { id: 'lookout', x: 1291, y: 426, h: 50, label: 'Take a photo with the mountain', hit: [1256, 372, 1326, 432], spot: { x: 1291, y: 440 } },
    { id: 'lions', x: 1600, y: 440, h: 60, label: 'Look at the lions', hit: [1590, 300, 1790, 412], spot: { x: 1650, y: 426 } },
    { id: 'hippos', x: 1440, y: 660, h: 40, label: 'Look at the waterhole', hit: [1290, 530, 1580, 636], spot: { x: 1440, y: 648 } },
    { id: 'baobab', x: 1062, y: 700, h: 90, label: 'Touch the baobab', hit: [1000, 540, 1130, 704], spot: { x: 1062, y: 712 } },
    { id: 'fire', x: 726, y: 486, h: 34, label: 'Sit by the fire', hit: [704, 450, 748, 492], spot: { x: 726, y: 500 } },
    { id: 'asali', x: 0, y: -900, h: 26, label: 'Pat Asali', spot: { x: 0, y: -900 } }, { id: 'baby', x: 0, y: -900, h: 40, label: 'Say hello to Kito', spot: { x: 0, y: -900 } },
    { id: 'matatu', x: 558, y: 476, h: 98, label: 'Fly home', hit: [488, 376, 628, 480], spot: { x: 558, y: 492 } });
  r.folk.push({ id: 'wanjiru', name: 'Wanjiru', extra: 1, x: 962, y: 470, h: 38 }, { id: 'kamau', name: 'Kamau', extra: 1, x: 1190, y: 506, h: 38 }, { id: 'naserian', name: 'Naserian', extra: 1, x: 172, y: 630, h: 38 }, { id: 'amina', name: 'Amina', extra: 1, x: 400, y: 628, h: 37 }, { id: 'otieno', name: 'Otieno', extra: 1, x: 892, y: 654, h: 38 });
  return r;
}

/* ---------- The mountain and the land ---------- */

// Kilimanjaro: a wide mountain with a flat, snowy top, and a smaller, jagged peak on its shoulder. k is its size
function kilimanjaro(g, cx, base, k) {
  const b = (x, y, w, h, c) => box(g, Math.round(x), Math.round(y), w, Math.round(h), c), H = 118 * k, HALF = 430, T = ['#c4c0dc', '#aeaacc', '#9894bc', '#827fac', '#6e6c9c', '#5c5c8c'];
  const main = X => { const u = Math.abs(X) / HALF; return Math.min(.97 + Math.sin(X * .09) * .012 + (X < -40 ? .02 : 0), (1 - u) ** 1.75 * 1.22); }, side = X => { const v = Math.abs(X - 186) / 92; return v > 1 ? 0 : .22 + (1 - v) ** 1.3 * .5 + (haze(X * .16, 3, 80) - .5) * .09 * (1 - v); }, tall = X => Math.max(main(X), side(X));
  for (let x = Math.round(-HALF * k); x < HALF * k; x++) {
    const X = x / k, h = tall(X), two = side(X) > main(X), mid = two ? 186 : 0, top = base - h * H;
    for (let y = Math.round(top); y < base; y++) {
      // valleys run down from the top and spread out, so they are measured as an angle. The left side of every ridge is in the sun
      const v = (base - y) / H, down = 1.06 - v, away = (X - mid) / (.16 + down) / 100, ridge = Math.sin(away * 9 + haze(away * 2.4 + 40, v * 5, 81) * 3.4 + (two ? 2 : 0)), rough = haze(X * .09 + 90, v * 16, 82) - .5; let q = 2.4 + Math.max(-.6, Math.min(.8, away * 1.5)) - ridge * 1.15 + rough * 1.5; const snow = !two && v > .76 - ridge * .1 - (haze(away * 5 + 70, 1, 85) - .5) * .3 + rough * .08;
      b(cx + x, y, 1, 1, snow ? q < 2.3 ? '#ffffff' : q < 3.3 ? '#e4eaf8' : '#b8c4e6' : mix(T[Math.max(0, Math.min(5, Math.round(q)))], '#c8ccd4', Math.max(0, .5 - v * 1.7)));
    }
  }
  // a band of cloud across its middle
  for (const [x, y, w] of [[-210, 44, 150], [60, 36, 190], [-60, 28, 120], [230, 24, 130]]) for (let i = 0; i < w * k; i++) { const u = i / (w * k), h = Math.sin(u * 3.14) * 5 * k + haze(i * .12, x, 83) * 5 * k; b(cx + x * k + i, base - y * k - h, 1, h * 1.5, '#fdf6ecd8'); }
}
const KE_ROADS = [[[[20, 646], [120, 640], [230, 646], [350, 640], [450, 612], [520, 540], [560, 508]], 14], [[[560, 508], [640, 506], [726, 512], [860, 498], [960, 500], [1060, 522], [1180, 526], [1290, 516]], 17], [[[560, 508], [470, 470], [410, 400], [330, 356]], 12], [[[860, 498], [900, 560], [900, 640], [820, 676], [735, 676], [640, 676], [560, 640], [520, 560]], 13], [[[1180, 526], [1166, 600], [1204, 664], [1300, 682], [1440, 668], [1570, 660], [1644, 560], [1640, 440]], 17], [[[1180, 526], [1232, 466], [1290, 440], [1390, 408], [1500, 406], [1580, 424], [1640, 434]], 13], [[[985, 520], [980, 600], [1016, 700], [1060, 728], [1180, 724], [1300, 682]], 13], [[[1180, 526], [1160, 440], [1190, 408]], 11], [[[1570, 660], [1540, 740], [1590, 758]], 11], [[[884, 430], [884, 500]], 22]];
function paintKenya(place) {
  if (place.floor) return place;
  const S = KE, g = sheet(KW, KH), b = (...a) => box(g, ...a); Object.assign(place, { sky: {}, land: {}, S, high: 194, sun: [1120, 118], moon: [900, 40], pools: [[1260, 510, 330, 130]] });
  place.clouds = [[160, 50, 120, 31, 'bank'], [560, 34, 110, 32, 'wisp'], [900, 72, 130, 33, 'bank'], [1320, 40, 100, 34, 'puff'], [1620, 78, 130, 35, 'bank'], [380, 92, 90, 36, 'puff'], [1130, 26, 140, 37, 'streak']].map(([x, y, w, k, kind]) => ({ x, y, w, kind, pace: ({ streak: 1.4, wisp: 1.7 })[kind] || 3, pics: {}, k }));
  hills(g, KW, 192, [[120, 22, 170], [420, 30, 210], [700, 20, 150], [1780, 26, 150]], '#a4a8cc', 4); kilimanjaro(g, 1240, 194, 1); hills(g, KW, 196, [[60, 9, 160], [380, 12, 220], [860, 14, 190], [1130, 9, 240], [1500, 13, 230], [1800, 10, 160]], '#a8b498', 7);
  // grass: green near the city, golden out on the plains, in soft patches with darker blades
  for (let y = 192; y < KH; y += 2) for (let x = 0; x < KW; x += 2) {
    const wild = Math.max(0, Math.min(1, (x - 420) / 380)), near = Math.min(1, Math.max(0, 1 - Math.abs(Math.hypot((x - 1420) / 1.9, y - 580) - 40) / 70)), v = haze(x * .011, y * .022, 84), w = haze(x * .05, y * .09, 85), n = hash(x, y), far = Math.max(0, 1 - (y - 192) / 90);
    let c = mix(mix('#94b454', '#a8c064', v), v > .6 ? '#ecd084' : v < .34 ? '#c8a45c' : S.grass, wild); if (near) c = mix(c, '#a4b45c', near * .7); if (far) c = mix(c, mix('#b0c488', '#ecd8a0', wild), far * .6); c = w > .7 ? lt(c, .16) : w < .3 ? dk(c, .07) : c; b(x, y, 2, 2, n > .93 ? lt(c, .28) : n < .05 ? dk(c, .16) : c);
  }
  for (let i = 0; i < 2600; i++) { const x = hash(i, 501) * KW | 0, y = 204 + hash(i, 502) * (KH - 212) | 0, k = hash(i, 503), city = x < 500 + hash(i, 504) * 180, h = 3 + (k * 5 | 0); for (let q = 0; q < 3; q++) b(x + q * 2, y - (q & 1), 1, h - (q & 1) * 2, city ? k > .5 ? '#6c9c44' : '#b8d070' : k > .62 ? '#b08a48' : k > .3 ? '#f4dc98' : '#9ca054'); }
  for (let i = 0; i < 240; i++) { const x = hash(i, 511) * KW | 0, y = 300 + hash(i, 512) * 490 | 0; if (x < 520) { b(x, y, 2, 2, ['#ffffff', '#ffe27a', '#f0a0c0'][i % 3]); b(x, y + 2, 1, 2, '#5c8c44'); } else { b(x, y, 3 + (i & 1), 2, '#b4825c'); b(x, y, 2, 1, '#f0c8a0'); } }
  // red earth roads, with the tracks of jeeps
  const road = []; for (const [pts, w] of KE_ROADS) for (let k = 0; k < pts.length - 1; k++) { const P = [pts[k - 1] || pts[k], pts[k], pts[k + 1], pts[k + 2] || pts[k + 1]], n = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) / 3 | 0; for (let q = 0; q <= n; q++) { const t = q / n, c = [0, 1].map(d => .5 * (2 * P[1][d] + (P[2][d] - P[0][d]) * t + (2 * P[0][d] - 5 * P[1][d] + 4 * P[2][d] - P[3][d]) * t * t + (3 * P[1][d] - P[0][d] - 3 * P[2][d] + P[3][d]) * t ** 3)); road.push([c[0], c[1], w + (haze(c[0] * .06, c[1] * .06, 86) - .5) * 7]); } }
  for (const [more, c] of [[3, '#a8784c'], [1, '#b4643f'], [0, S.dirt]]) for (const [x, y, w] of road) oval(g, Math.round(x), Math.round(y), Math.round(w + more), Math.round(w * .74 + more), c);
  road.forEach(([x, y, w], i) => { const [x2, y2] = road[i + 1] || road[i - 1], L = Math.hypot(x2 - x, y2 - y) || 1, u = (x2 - x) / L, v = (y2 - y) / L; if (w > 14 && L < 9) for (const s of [-.42, .42]) b(Math.round(x - v * w * s), Math.round(y + u * w * s * .8), 3, 2, i % 3 ? '#b86840' : '#a85c3a'); if (i % 2) return; const q = (hash(i, 521) - .5) * w * 1.5, d = (hash(i, 522) - .5) * w; b(Math.round(x + q), Math.round(y + d), 4 + (i & 3), 1, i % 3 ? '#d88a5c' : '#b4683f'); if (i % 14 === 0) { b(Math.round(x + q), Math.round(y + d) + 3, 3, 2, '#94523a'); b(Math.round(x + q), Math.round(y + d) + 3, 2, 1, '#f0b088'); } });
  // swept earth in front of the lodge and the market, and sandy ground in the paddock
  const yard = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y++) for (let x = -rx; x < rx; x += 2) { const e = (x / rx) ** 2 + (y / ry) ** 2, n = haze((cx + x) * .08, (cy + y) * .1, 87); if (e < .82 + n * .3) b(cx + x, cy + y, 2, 1, n > .7 ? lt(c, .18) : n < .3 ? dk(c, .07) : c); } }; yard(880, 440, 150, 34, '#dca878'); yard(224, 616, 220, 38, '#d8a070'); yard(726, 494, 46, 20, '#d8a070'); { const [x, y, w, h] = PADDOCK; b(x, y, w, h, '#e0b888'); for (let i = 0; i < 700; i++) b(x + hash(i, 531) * (w - 5) | 0, y + hash(i, 532) * h | 0, 4, 1, i % 3 ? '#cc9c6c' : '#f4d4a8'); for (let i = 0; i < 60; i++) { const X = x + 6 + hash(i, 533) * (w - 14) | 0, Y = y + hash(i, 534) * h | 0; b(X, Y, 1, 4, '#94a854'); b(X + 2, Y + 1, 1, 3, '#b8c870'); } }
  // the waterhole, with cracked mud and footprints all round it
  for (let y = 508; y < 650; y++) for (let x = 1240; x < 1610; x++) { if (inHole(x, y)) { if (!inHole(x, y - 1)) b(x, y, 1, 4, '#8a5c40'); g.clearRect(x, y, 1, 1); if (!inHole(x, y - 3)) b(x, y, 1, 1, '#8a5c40'); else if (!inHole(x, y - 6)) b(x, y, 1, 1, '#1c5a70aa'); } else if (inHole(x, y, 3)) b(x, y, 1, 1, '#a87450'); else if (inHole(x, y, 13 + haze(x * .06, y * .06, 88) * 12)) { const n = hash(x >> 2, y >> 1); b(x, y, 1, 1, n > .8 ? '#d8a47c' : n < .16 ? '#ac7852' : '#c48e68'); } }
  for (let i = 0; i < 70; i++) { const a = hash(i, 541) * 6.283, d = 1.1 + hash(i, 542) * .14, x = 1420 + Math.cos(a) * 146 * d | 0, y = 578 + Math.sin(a) * 50 * d | 0; if (!inHole(x, y, 2)) { oval(g, x, y, 2, 1, '#9c6a48'); b(x - 1, y - 2, 1, 1, '#9c6a48'); b(x + 1, y - 2, 1, 1, '#9c6a48'); } }
  place.floor = g.canvas; place.props = []; const put = (img, x, y, o) => { const p = { img: Array.isArray(img) ? img[0] : img, frames: Array.isArray(img) ? img : 0, fps: 3, x, y, ...o }; place.props.push(p); return p; };
  const lit = (c, x, y, o) => put(c, x, y, { glow: c.glow, halo: c.halo, ...o }), dry = (x, y) => x > 20 && x < KW - 20 && !place.walls[(y >> 1) * place.mw + (x >> 1)];
  // Nairobi, in three rows, each behind the next, then the trees at the edge of the city
  // kind, x, which one. The city ends at the round red tower: after that it is all grass
  [['flat', 32, 0], ['bands', 108, 0], ['bands', 212, 0], ['flat', 258, 1], ['glass', 336, 0], ['flat', 354, 2], ['slant', 424, 0], ['flat', 456, 3]].forEach(([k, x, n], i) => lit(shrink(nairobiArt(k, n), k === 'glass' ? .86 : k === 'slant' ? .94 : .74), x, k === 'glass' || k === 'slant' ? 226 : 216, { z: -170 + i * .01 }));
  [['bands', 66, 0], ['flat', 60, 3], ['glass', 172, 0], ['glass', 268, 0], ['flat', 262, 2], ['crown', 300, 0], ['homes', 336, 0], ['flat', 392, 0], ['homes', 418, 1]].forEach(([k, x, n], i) => lit(shrink(nairobiArt(k, n), k === 'crown' ? 1 : k === 'homes' && !n ? .74 : .88), x, 232 + (k === 'homes' ? 4 : 0), { z: -160 + i * .01 }));
  lit(nairobiArt('gold'), 116, 246, { z: -150 }); lit(nairobiArt('round'), 486, 246, { z: -150 }); lit(shrink(nairobiArt('flat', 3), .9), 197, 243, { z: -152 }); lit(nairobiArt('flat', 1), 224, 244, { z: -151 }); lit(nairobiArt('bands'), 384, 244, { z: -151 }); lit(nairobiArt('clock'), 232, 246, { z: -149 }); lit(nairobiArt('dome'), 444, 246, { z: -151 }); lit(shrink(nairobiArt('flat', 0), .9), 24, 244, { z: -152 });
  const small = {}, city = (k, n) => small[[k, n]] ||= shrink(bigTree(k ? '#a88ad8' : ['#5f9a4a', '#6ca850', '#4f8a4a'][n], n + 3, 'round'), .52); for (let i = 0; i < 18; i++) put(city(i % 5 === 2 ? 1 : 0, i % 3), 6 + i * 29 + hash(i, 551) * 12 | 0, 262 + (hash(i, 552) * 24 | 0), { z: -60, sway: 1 });
  for (let i = 0; i < 26; i++) { const x = 800 + i * 42 + hash(i, 553) * 26 | 0; put(shrink(acaciaArt(i % 4 + 2), .34 + hash(i, 554) * .1), x, 212 + (hash(i, 555) * 14 | 0), { z: -100 }); } for (const [x, y, s] of [[812, 262, 3], [1040, 270, 6], [1180, 288, 1], [1420, 276, 4], [1520, 292, 8], [1816, 282, 2]]) put(shrink(acaciaArt(s), .62), x, y, { z: -40, sway: 1 });
  KE_TREES.forEach(([x, y, k], i) => put(k ? bigTree('#a88ad8', i, 'round', '#d8c0f4') : bigTree('#6ca850', i, 'round'), x, y, { sway: 1 })); KE_ACACIAS.forEach(([x, y, s]) => put(acaciaArt(s), x, y, { sway: 1 }));
  [[180, 716, 2], [214, 744, 5], [318, 766, 3], [452, 762, 7], [40, 688, 4], [230, 330, 6], [540, 380, 3], [606, 352, 2], [566, 404, 8]].forEach(([x, y, k]) => put(bush(['#5f9a4a', '#74a850', '#4f8a4a'][k % 3], k, k & 1 ? '#f08aa0' : k % 4 ? '#ffd75a' : ''), x, y, {}));
  put(bench(), 326, 338, {}); put(bench(), 312, 700, {}); KE_LAMPS.forEach(([x, y]) => put(lampPostArt(), x, y, { glow: [[9, 6, 9, 12]], halo: [[13, 12]] }));
  // the market
  KE_HUTS.forEach(([x, y, k]) => lit(roundHutArt(k), x, y));
  [[['#d8433f', '#2f4a8a'], beadGoods], [['#e8a03a', '#fbf0dc'], kikoiGoods], [['#3f9a6a', '#fbf0dc'], mandaziGoods]].forEach(([[a, c], goods], i) => put(soukStall(a, c, goods), KE_STALLS[i][0], KE_STALLS[i][1], { glow: [[8, 38, 68, 20]], halo: [[24, 48], [60, 48]] }));
  // the matatu, the lodge, the tents and the jeep
  lit(matatuArt(), 558, 478); lit(lodgeArt(), 880, 422); KE_TENTS.forEach(([x, y], i) => lit(safariTentArt(i), x, y)); put(jeepArt(), 1112, 500); put([0, 1, 2, 3].map(campfireArt), 726, 488, { fps: 8, glow: [[8, 4, 22, 22]], halo: [[19, 14], [19, 18]] });
  { const p = sheet(4, 88); box(p, 1, 0, 2, 88, '#d8dce4'); box(p, 0, 0, 4, 2, '#f2c14a'); put(p.canvas, 1022, 430, {}); const w = wavingFlag(24, 14, kenyaFlag); put(w, 1036, 366, { fps: 9, z: 65 }); }
  // the photo spot: a wooden frame to stand in front of
  { const f = sheet(66, 60), q = (...a) => box(f, ...a), c = '#a4744c'; for (const x of [4, 57]) { q(x, 6, 5, 50, c); q(x, 6, 2, 50, lt(c, .4)); } q(2, 4, 62, 6, c); q(2, 4, 62, 2, lt(c, .4)); q(2, 40, 62, 5, c); q(2, 40, 62, 1, lt(c, .4)); q(12, 44, 42, 10, dk(c, .3)); sign(f, 'PHOTO', 33, 46, '#fff0c0'); put(finish(f, .03, .1), 1291, 428, {}); }
  // the rescue centre: a hut, a fence all round, and three patients who are nearly well
  const [px, py, pw, ph] = PADDOCK; put(logFenceArt(pw), px + pw / 2, py + 4, {}); lit(shrink(roundHutArt(1), .8), px + 38, py + 26, {}); put(logFenceArt(pw), px + pw / 2, py + ph + 2, {}); put(postSignArt('RESCUE CENTRE'), px + pw / 2, py + 2, { z: -3 }); { const f = sheet(8, ph + 18); for (const x of [px + 2, px + pw - 1]) { const s = sheet(9, ph + 8), c = '#a4744c'; for (let y = 2; y < ph + 4; y++) { box(s, 3, y, 3, 1, y % 22 < 2 ? dk(c, .25) : c); box(s, 3, y, 1, 1, lt(c, .4)); } for (let y = 2; y < ph; y += 22) { box(s, 2, y, 5, 9, dk(c, .14)); box(s, 2, y, 5, 2, lt(c, .5)); } put(finish(s, .03, .1), x, py + ph - 4, { z: -ph + 6 }); } }
  const pen = (rest, walk, x, y, o) => put(rest, x, y, { roams: 1, rests: rest, walk, hx: x, hy: y, tx: x, ty: y, r: 30, v: 12, rest: hash(x, y) * 4, slow: 1.4, ok: (a, c) => a > px + 34 && a < px + pw - 34 && c > py + 34 && c < py + ph - 8, ...o }), F = [0, 1, 2, 3];
  place.herd = [pen([rhinoArt({ baby: 1 }), rhinoArt({ baby: 1, tail: 1 })], F.map(f => rhinoArt({ baby: 1, walk: f })), 800, py + 60), pen([ostrichArt({ k: .74 }), ostrichArt({ k: .74, down: 1 })], F.map(f => ostrichArt({ k: .74, walk: f })), 710, py + 52), pen([warthogArt(), warthogArt({ down: 1 })], F.map(f => warthogArt({ walk: f })), 756, py + 73)]; put([monkeyArt(0), monkeyArt(1)], px + 54, py + 44, { fps: .8, roams: 1 });
  // the waterhole: an elephant family, hippos, flamingos
  const slow = (list, x, y, o) => put(list, x, y, { fps: 1.4, roams: 1, ...o }), E = elephantArt;
  slow([E(), E({ ear: 1, tail: 1 }), E(), E({ trunk: 'sway', tail: 1 }), E({ ear: 1, trunk: 'sway' }), E({ tail: 1 })], 1476, 506); slow([E({ k: .86, trunk: 'eat' }), E({ k: .86, trunk: 'eat', ear: 1 }), E({ k: .86, tail: 1 }), E({ k: .86 }), E({ k: .86, trunk: 'up', ear: 1 }), E({ k: .86, trunk: 'up' })], 1366, 501, { flip: true, fps: 1 }); place.kito = put([E({ baby: 1 }), E({ baby: 1, tail: 1, ear: 1 })], ...KITO_HOME, { fps: 2, roams: 1 });
  for (const [x, y, f] of [[1370, 586, 0], [1474, 568, 1]]) { const calmly = [0, 1, 2, 3].map(i => hippoArt(i, 0, .72)), big = [0, 1, 2, 3].map(i => hippoArt(i, 1, .72)); put(f ? [...calmly, ...big, ...calmly, ...calmly, ...calmly] : [...calmly, ...calmly, ...calmly, ...big, ...calmly], x, y, { fps: 3, flip: !!f, roams: 1, z: -30, bob: f + 1 }); }
  for (let i = 0; i < 9; i++) { const x = 1510 + (i % 5) * 17 + (i > 4 ? 8 : 0), y = 586 + (i > 4 ? 14 : 0) + (i * 5) % 7, up = i % 3, A = [flamingoArt(0), flamingoArt(0, 1), flamingoArt(1), flamingoArt(1, 1), flamingoArt(1), flamingoArt(0)]; put([...A.slice(up * 2), ...A.slice(0, up * 2)], x, y, { fps: .8 + (i % 4) * .12, flip: i % 4 === 1, roams: 1 }); }
  // giraffes at the acacias, a rhino, zebras, ostriches and warthogs out on the plain
  const G1 = giraffeArt; slow([G1(), G1({ up: .7, tail: 1 }), G1({ up: .4, chew: 1 }), G1({ up: .4, chew: 0 }), G1({ up: .4, chew: 1 }), G1({ up: .7 })], 1462, 396, { flip: true }); slow([G1({ k: .9, up: .6, chew: 1 }), G1({ k: .9, up: .6 }), G1({ k: .9, up: .6, chew: 1 }), G1({ k: .9, tail: 1 })], 1050, 380, { flip: true, z: -10 }); slow([G1({ up: -.6 }), G1({ up: -.6, tail: 1 })], 1244, 614, { fps: .7 });
  const roam = (rests, walk, x, y, o) => { const p = put(rests, x, y, { roams: 1, rests, walk, hx: x, hy: y, tx: x, ty: y, r: 74, v: 20, rest: hash(x, y) * 5, slow: 1, ok: dry, shy: 1, ...o }); place.herd.push(p); return p; }, ZR = [zebraArt({ graze: 1 }), zebraArt({ graze: 1, tail: 1 }), zebraArt()], ZW4 = F.map(f => zebraArt({ walk: f })), ZR2 = [zebraArt({ small: 1 }), zebraArt({ small: 1, tail: 1 })], ZS = F.map(f => zebraArt({ small: 1, walk: f }));
  for (const [x, y] of [[1330, 740], [1392, 768], [1270, 720], [1452, 762]]) roam(ZR, ZW4, x, y); roam(ZR2, ZS, 1300, 762, { v: 26 }); for (const [x, y] of [[1700, 480], [1750, 520]]) roam(ZR, ZW4, x, y);
  for (const [x, y] of [[960, 700], [920, 740]]) roam([ostrichArt(), ostrichArt({ down: 1 }), ostrichArt()], F.map(f => ostrichArt({ walk: f })), x, y, { v: 34 }); for (const [x, y] of [[1700, 700], [1726, 712], [680, 740]]) roam([warthogArt({ down: 1 }), warthogArt()], F.map(f => warthogArt({ walk: f })), x, y, { v: 30, r: 50 });
  roam([rhinoArt({ graze: 1 }), rhinoArt({ graze: 1, tail: 1 }), rhinoArt()], F.map(f => rhinoArt({ walk: f })), 1734, 616, { shy: 0, v: 9, r: 40, flip: true });
  slow([hippoStandArt(), hippoStandArt({ tail: 1 }), hippoStandArt({ chew: 1 }), hippoStandArt(), hippoStandArt({ chew: 1 })], 1580, 560, { flip: true, fps: 1.6 }); slow([giraffeFrontArt(), giraffeFrontArt({ ear: 1 }), giraffeFrontArt(), giraffeFrontArt({ chew: 1 }), giraffeFrontArt(), giraffeFrontArt({ chew: 1 })], 1556, 366, { fps: 1.5 }); slow([cheetahArt(), cheetahArt({ tail: 1 })], 1786, 770, { flip: true, fps: .8 }); place.dash = put(F.map(f => cheetahArt({ run: f, k: .72 })), 760, -200, { roams: 1, fps: 12, wait: 4, way: 1 });
  // the lion rock: a pride having a very long nap
  const [kx, ky] = KOPJE; put(rockArt('kopje', 1), kx, ky, {}); const LN = lionArt; slow([LN(), LN({ tail: 1 }), LN({ shut: 1 }), LN({ shut: 1, tail: 1 })], kx - 8, ky - 60, { z: 61, fps: .8 }); slow([LN({ king: 0, shut: 1, k: .8 }), LN({ king: 0, shut: 1, tail: 1, k: .8 })], kx + 57, ky - 25, { z: 27, flip: true, fps: .6 }); slow([LN({ king: 0, k: .8 }), LN({ king: 0, tail: 1, k: .8 })], kx - 60, ky - 19, { z: 21, fps: .9 }); slow([LN({ king: 0, cub: 1, k: .46 }), LN({ king: 0, cub: 1, k: .46, tail: 1 })], kx + 6, ky - 9, { z: 11, fps: 1.6 });
  put(baobabArt(), 1062, 702, { sway: 0 }); KE_MOUNDS.forEach(([x, y, k]) => put(moundArt(k), x, y, {})); for (let i = 0; i < 74; i++) { const x = 540 + hash(i, 561) * 1290 | 0, y = 330 + hash(i, 562) * 460 | 0; if (inHole(x, y, 26) || road.some(([a, c]) => Math.abs(a - x) < 34 && Math.abs(c - y + 4) < 22) || x < 900 && y < 700 && y > 420 || !dry(x, y)) continue; put(tallGrassArt(i % 6), x, y, {}); } for (let i = 0; i < 52; i++) put(tallGrassArt(i % 6), 470 + i * 27 + (i * 7) % 11, 798 + (i % 3), {});
  for (const [x, y, k] of [[1816, 372, 1], [1500, 676, 0], [1240, 640, 1], [640, 700, 0], [1820, 440, 0]]) put(rockArt('stone', k), x, y, {});
  // far away: gnus crossing the plain in a line, and two balloons
  place.gnus = Array.from({ length: 9 }, (_, i) => put([gnuArt(0), gnuArt(1)], 1000 + i * 21 + (i * 7) % 9, 210 + (i % 3) * 3, { roams: 1, fps: 3 + (i % 3) * .4, z: -170 })); place.balloons = [[940, 92, 2, .6], [1560, 74, 0, .74]].map(([x, y, k, s]) => put(shrink(balloonArt(k), s), x, y, { roams: 1, z: -400, hy: y, v: 2 }));
  // Asali waits beside the ranger
  place.dog = put([0, 1, 2, 3].map(f => retrieverArt('sit', f, 1, .84)), 1000, 474, { roams: 1, fps: 6, flip: true }); place.dogs = { sit: place.dog.frames, walk: F.map(f => retrieverArt('walk', f, 1, .84)), stand: F.map(f => retrieverArt('stand', f, 1, .84)) }; place.kitoWalk = F.map(f => E({ baby: 1, walk: f })); place.kitoRest = place.kito.frames; return place;
}
const kenyaFlag = g => { box(g, 0, 0, 24, 4, '#2a2632'); box(g, 0, 4, 24, 1, '#ffffff'); box(g, 0, 5, 24, 4, '#c8303a'); box(g, 0, 9, 24, 1, '#ffffff'); box(g, 0, 10, 24, 4, '#2f7a4a'); oval(g, 12, 7, 3, 6, '#c8303a'); box(g, 11, 2, 2, 10, '#2a2632'); box(g, 11, 5, 2, 4, '#ffffff'); };
const gnuArt = f => { const g = sheet(20, 16), b = (...a) => box(g, ...a), c = '#7a6a78'; b(4, 5, 10, 4, c); b(4, 5, 10, 1, '#a898a0'); b(13, 3, 4, 4, '#54485c'); b(16, 5, 2, 3, '#54485c'); b(14, 2, 1, 1, '#d8ccc0'); b(3, 6, 1, 4, '#54485c'); for (const x of f ? [5, 8, 11, 13] : [4, 7, 12, 14]) b(x, 9, 1, 4, '#54485c'); return finish(g, 0, .06, .5); };
// What the market sells: beads and carvings, striped cloth, and snacks
const beadGoods = (g, b) => { for (let i = 0; i < 6; i++) { const x = 15 + i * 11, C = [['#d8433f', '#ffffff', '#2f62b0'], ['#f28a2c', '#2f62b0', '#ffffff'], ['#3f9a6a', '#ffd64a', '#d8433f']][i % 3]; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; b(Math.round(x + Math.cos(a) * 4), Math.round(45 + Math.sin(a) * 5), 2, 2, C[k % 3]); } } for (let i = 0; i < 4; i++) { const x = 11 + i * 17; if (i & 1) { oval(g, x + 5, 61, 6, 3, '#c8904c'); oval(g, x + 5, 60, 5, 2, '#8a5a34'); for (let k = 0; k < 5; k++) b(x + 1 + k * 2, 62, 1, 2, '#d8433f'); } else { b(x + 3, 52, 2, 11, '#c87c3c'); b(x + 3, 51, 5, 2, '#c87c3c'); b(x + 1, 58, 7, 2, '#a45c30'); b(x + 1, 60, 1, 4, '#a45c30'); b(x + 7, 60, 1, 4, '#a45c30'); } } };
const kikoiGoods = (g, b) => { for (let i = 0; i < 5; i++) { const x = 13 + i * 12, [c, d] = [['#3f9ac8', '#ffffff'], ['#f28a2c', '#ffe27a'], ['#d8437a', '#ffffff'], ['#4a9a6a', '#ffd64a'], ['#7a5aa8', '#f8c8e0']][i]; b(x, 40, 10, 18, c); b(x, 40, 10, 1, lt(c, .5)); for (const k of [2, 7]) b(x + k, 40, 1, 18, d); for (let k = 0; k < 5; k++) b(x + k * 2, 58, 1, 2, d); } for (let i = 0; i < 4; i++) for (const k of [0, 1]) { const c = [['#d8433f', '#2f62b0'], ['#ffd64a', '#f28a2c'], ['#3f9ac8', '#ffffff'], ['#6fae55', '#d8437a']][i][k]; b(9 + i * 17, 62 - k * 4, 14, 4, c); b(9 + i * 17, 62 - k * 4, 14, 1, lt(c, .5)); } };
const mandaziGoods = (g, b) => { oval(g, 24, 59, 14, 5, '#8a94a4'); oval(g, 24, 58, 13, 4, '#e4e8ee'); for (let i = 0; i < 11; i++) { const x = 13 + (i % 5) * 4 + (i > 4 ? 2 : 0), y = 56 - (i / 5 | 0) * 3; b(x, y, 5, 4, '#c8803c'); b(x, y, 4, 2, '#f0b870'); } b(46, 47, 13, 15, '#c4ccd4'); b(46, 47, 3, 15, '#ffffff'); b(48, 44, 9, 3, '#8a94a4'); b(59, 51, 4, 2, '#c4ccd4'); b(62, 50, 2, 3, '#c4ccd4'); for (const x of [66, 71]) { b(x, 56, 4, 6, '#ffffff'); b(x, 56, 4, 2, '#b8784c'); } for (let i = 0; i < 5; i++) { b(14 + i * 11, 40, 1, 3, '#a87c50'); oval(g, 14 + i * 11, 45, 2, 2, i & 1 ? '#f2b03a' : '#e8d040'); } };

/* ---------- Every frame ---------- */

function kenyaMove(place, dt, t, people, calm2) {
  const you = people[0], Q = place.quest ||= { step: 0 }, dog = place.dog, kito = place.kito;
  // Asali runs ahead along the way to the baby, and waits for you at every bend
  if (Q.step === 1) { const [x, y] = Q.hide.way[Q.leg] || Q.hide.way.at(-1), d = Math.hypot(x - dog.x, y - dog.y), wait = Math.hypot(you.x - dog.x, you.y - dog.y) > 150; if (d > 3 && !wait) { const go = Math.min(d, 118 * dt); dog.x += (x - dog.x) / d * go; dog.y += (y - dog.y) / d * go; dog.flip = x < dog.x; dog.moving = true; } else { dog.moving = false; if (d <= 3 && Q.leg < Q.hide.way.length - 1) Q.leg++; else dog.flip = you.x < dog.x; } dog.frames = dog.moving ? place.dogs.walk : place.dogs.stand; dog.fps = dog.moving ? 10 : 7; }
  const follow = (c, m, gap, walk, rest) => { const d = Math.hypot(m.x - c.x, m.y - c.y); c.moving = d > (c.moving ? gap : gap + 12); if (c.moving) { const go = Math.min(d - gap + 2, (d > 90 ? 175 : 112) * dt), k = Math.max(0, go) / d; c.x += (m.x - c.x) * k; c.y += (m.y - c.y) * k; if (Math.abs(m.x - c.x) > 3) c.flip = m.x < c.x; } if (d > 260) { c.x = m.x - 20; c.y = m.y; } c.frames = c.moving ? walk : rest; c.fps = c.moving ? 8 : 2; };
  if (Q.step === 2) { follow(kito, you, 34, place.kitoWalk, place.kitoRest); follow(dog, you, 58, place.dogs.walk, place.dogs.sit); } else if (Q.step !== 1) { const d = Math.hypot(1000 - dog.x, 474 - dog.y); if (d > 2) { const go = Math.min(d, 110 * dt); dog.flip = dog.x > 1000; dog.x += (1000 - dog.x) / d * go; dog.y += (474 - dog.y) / d * go; dog.frames = place.dogs.walk; dog.fps = 10; } else { dog.frames = place.dogs.sit; dog.fps = 6; dog.flip = you.x < dog.x; } }
  if (Q.step === 3) { const [x, y] = KITO_HOME, d = Math.hypot(x - kito.x, y - kito.y); if (d > 2) { const go = Math.min(d, 60 * dt); kito.flip = x < kito.x; kito.x += (x - kito.x) / d * go; kito.y += (y - kito.y) / d * go; kito.frames = place.kitoWalk; kito.fps = 8; } else { kito.frames = place.kitoRest; kito.fps = 2; } }
  if (calm2) return;
  for (const p of place.herd) {
    // wild animals keep their distance: come too near and they trot off a little way
    if (p.shy && (p.fright = (p.fright || 0) - dt) < 0) { const a = people.find(q => Math.hypot(q.x - p.x, (q.y - p.y) * 1.3) < 50); if (a) { const s = p.x < a.x ? -1 : 1; for (const [dx, dy] of [[s * 70, 10], [s * 60, -26], [s * 44, 34], [-s * 80, 24]]) if (p.ok(p.x + dx, p.y + dy)) { p.tx = p.x + dx; p.ty = p.y + dy; break; } p.fright = 1.1; } }
    const v = p.v; if (p.fright > 0) p.v = v * 3.4; amble(p, dt); p.v = v; p.frames = p.moving ? p.walk : p.rests; p.fps = p.moving ? p.fright > 0 ? 13 : 7 : .5 + hash(p.hx, p.hy) * .4;
  }
  // a cheetah crosses the far side of the plain at full speed, then has a long rest before it comes back
  { const c = place.dash; if ((c.wait -= dt) < 0) { c.x += c.way * 230 * dt; c.flip = c.way < 0; if (c.x < 700 || c.x > KW + 80) { c.way = c.x < 700 ? 1 : -1; c.x = c.way > 0 ? 701 : KW + 79; c.wait = 9 + Math.random() * 9; c.y = -200; } else c.y = 316; } }
  for (const p of place.gnus) { p.x += 9 * dt; if (p.x > KW + 20) p.x = 790; } for (const p of place.balloons) { p.x += p.v * dt; p.y = p.hy + Math.sin(t * .4 + p.hy) * 3; if (p.x > KW + 40) p.x = -40; }
}
// Birds over the plain in the day, fireflies at night
function kenyaAir(g, cx, cy, vw, vh, t, { raining, late, dark }) {
  if (!t) return; g.save(); g.beginPath(); g.rect(-cx, -cy, KW, KH); g.clip();
  if (dark > .4) for (let i = 0; i < 46; i++) { if (Math.sin(t * 1.8 + i * 1.7) < 0) continue; box(g, hash(i, 571) * KW - cx + Math.sin(t + i) * 10 | 0, 330 + hash(i, 572) * 440 - cy + Math.cos(t * .7 + i) * 8 | 0, 2, 2, i & 1 ? '#fff6a0' : '#c8f08a'); }
  else if (!raining) for (let n = 0; n < 2; n++) for (let i = 0; i < 7; i++) { const x = Math.round((t * (26 + n * 9) + n * 900 + i * 13 * (i & 1 ? 1 : -1)) % (KW + 200) - 100 - cx), y = Math.round(250 + n * 260 + Math.abs(i - 3) * 9 + Math.sin(t + i) * 4 - cy), up = Math.floor(t * 6 + i * 1.3) & 1; box(g, x, y, 3, 1, '#4a4060'); box(g, x - 3, y - (up ? 2 : -1), 3, 1, '#4a4060'); box(g, x + 3, y - (up ? 2 : -1), 3, 1, '#4a4060'); }
  g.restore();
}

/* ---------- Passport stamps ---------- */

const KE_INK = { drive: '#a8502c', rescue: '#3a7a4c', kito: '#4a5a94', beads: '#b8303c' }, keStamps = {};
const keStamp = id => keStamps[id] ||= (() => {
  const g = sheet(72, 72), ink = KE_INK[id], b = (x, y, w, h) => box(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), ink), cut = (x, y, w, h) => g.clearRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  const disc = (cx, cy, rx, ry, f) => { for (let y = Math.ceil(-ry); y <= ry; y++) { const l = Math.round(Math.sqrt(1 - (y / ry) ** 2) * rx); f(cx - l, cy + y, l * 2, 1); } }, word = (t, y) => { cut(36 - t.length * 3 - 3, y - 2, t.length * 6 + 5, 11); sign(g, t, 36, y, ink); };
  ({
    // a photo with an acacia, the sun and a giraffe on it
    drive() { b(4, 5, 64, 62); cut(6, 7, 60, 58); b(9, 10, 54, 40); cut(10, 11, 52, 38); disc(24, 26, 8, 8, b); for (let x = 10; x < 62; x += 3) b(x, 45 + (x % 2), 2, 1); b(10, 47, 52, 1); b(47, 26, 2, 20); disc(48, 22, 12, 4, b); b(42, 27, 2, 3); b(53, 26, 2, 4); b(26, 34, 12, 5); for (const x of [26, 29, 34, 37]) b(x, 38, 1, 9); for (let i = 0; i < 14; i++) b(37 + i * .3, 34 - i, 2, 2); b(41, 19, 5, 2); b(41, 17, 1, 2); for (const x of [28, 32, 35]) cut(x, 35, 1, 2); word('SAFARI', 55); },
    // a heart with a paw in it
    rescue() { const heart = (r, f) => { for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) { const X = (x - 35.5) / r, Y = (34 - y) / r, q = X * X + Y * Y - 1; if (q ** 3 - X * X * Y ** 3 < 0) f(x, y, 1, 1); } }; heart(27.4, b); heart(25, cut); heart(23.6, b); heart(22.7, cut); disc(36, 33, 8, 6, b); for (const [x, y] of [[24, 27], [31, 21], [41, 21], [48, 27]]) disc(x, y, 3, 4, b); word('RESCUE', 43); },
    // a big round footprint, with a small one inside
    kito() { disc(36, 34, 34, 32, b); disc(36, 34, 31, 29, cut); for (const x of [22, 31, 41, 50]) disc(x, 9 + Math.abs(x - 36) * .22, 4, 3, b); disc(36, 32, 24, 19, b); disc(36, 32, 22, 17, cut); b(26, 26, 18, 9); disc(42, 27, 6, 6, b); b(47, 28, 3, 9); b(49, 36, 3, 2); for (const x of [27, 32, 38, 42]) b(x, 34, 3, 7); b(24, 27, 2, 6); cut(43, 25, 1, 1); disc(38, 28, 3, 4, cut); b(37, 26, 2, 4); word('KITO', 54); },
    // rings of beads
    beads() { for (const [r, n] of [[33, 34], [26, 26], [19, 18]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = 36 + Math.cos(a) * r, y = 36 + Math.sin(a) * r; if (i % 3) disc(x, y, 2.6, 2.6, b); else { disc(x, y, 2.6, 2.6, b); disc(x, y, 1.4, 1.4, cut); } } cut(8, 28, 56, 16); b(8, 28, 56, 1); b(8, 43, 56, 1); word('MARKET', 33); },
  })[id]();
  for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) if (haze(x * .14, y * .14, 53) > .72 && hash(x + 13, y + id.length) > .74) cut(x, y, 1, 1);
  return g.canvas;
})();

/* ---------- The safari drive ---------- */

// The plain is one long strip. x is where an animal stands on it, foot how far down, look the point a photo is centred on.
const DRIVE = 1860, JEEP_Y = 182;
const SAFARI = [
  { id: 'zebra', name: 'Zebra', x: 330, foot: 128, look: [2, 39], text: 'No two zebras have the same stripes. This one says hers are the best, and she has a point.' },
  { id: 'giraffe', name: 'Giraffe', x: 540, foot: 126, look: [30, 100], text: 'It looks down at you, still chewing. You feel very short. The jeep feels very short.' },
  { id: 'elephant', name: 'Elephant', x: 770, foot: 128, look: [27, 55], text: 'She lifts her trunk to smell you from here. Verdict: kopi, and a little bit of durian.' },
  { id: 'flamingo', name: 'Flamingos', x: 960, foot: 126, look: [0, 26], text: 'They are pink because of what they eat. You have eaten a lot of kuih and are not pink yet.' },
  { id: 'hippo', name: 'Hippo', x: 1080, foot: 146, look: [8, 44], text: 'It looks sleepy and round and friendly. It is only two of those. Kamau keeps the engine running.' },
  { id: 'rhino', name: 'Rhino', x: 1300, foot: 128, look: [8, 41], text: 'Built like a lorry, eats only leaves. It cannot see very well, so everybody stays quiet. Even Kamau.' },
  { id: 'ostrich', name: 'Ostrich', x: 1510, foot: 126, look: [6, 41], text: 'The biggest bird in the world, and it runs faster than this jeep. It knows this. It keeps looking back.' },
  { id: 'cheetah', name: 'Cheetah', x: 150, foot: 140, look: [0, 35], text: 'The fastest animal on land. You got it! Kamau looks at the photo, then at you, then at the photo again.' },
  { id: 'lion', name: 'Lion', x: 1720, foot: 118, look: [4, 30], text: 'The king of the animals, asleep in the middle of the day. Uncle at the kopitiam has the same schedule.' },
];
const safPics = {}, safPic = (id, f) => safPics[id + f] ||= ({
  zebra: () => zebraArt({ k: .78, tail: f & 1, graze: f >> 1 }), giraffe: () => giraffeArt({ up: .36, chew: f & 1, tail: f >> 1, k: .78 }), elephant: () => elephantArt({ k: .9, ...[{}, { ear: 1, tail: 1 }, { trunk: 'up', ear: 1 }, { trunk: 'up' }][f] }), hippo: () => hippoArt(f, f > 1 ? 1 : 0, .84), rhino: () => rhinoArt({ graze: f > 1 ? 1 : 0, tail: f & 1, k: 1 }), ostrich: () => ostrichArt({ down: f === 2 ? 1 : 0, k: .78 }), cheetah: () => cheetahArt({ k: f > 9 ? .9 : .62, run: f % 10 === 9 ? null : f % 10 }), lion: () => lionArt({ tail: f & 1, shut: f > 1 ? 1 : 0, k: .78 }),
  flamingo: () => { const g = sheet(76, 52); [[0, 0, 0], [20, 6, 1], [38, 1, 0], [10, 10, 1], [46, 9, 0]].forEach(([x, y, d], i) => g.drawImage(flamingoArt(f > 1 ? 1 - d : d, f + i), x, y)); return g.canvas; },
})[id](), safSmall = {}, safIcon = id => safSmall[id] ||= (() => { const im = safPic(id, 0), k = Math.min(20 / im.width, 16 / im.height); const c = shrink(im, k), d = sheet(c.width, c.height); d.drawImage(c, 0, 0); d.globalCompositeOperation = 'source-in'; box(d, 0, 0, c.width, c.height, '#6a5a78'); return [d.canvas, c]; })();
const driveViews = {}, driveView = hour => driveViews[hour] ||= (() => {
  const S = KE, sky = sheet(240, 116), C = (HOURS[hour] || S).cloud; sky.drawImage(skyPic(S, hour || 'day', 240, 116, hour === 'dusk' ? [56, 66] : [40, 30]), 0, 0); cloud(sky, 60, 40, 90, 31, C, 'bank'); cloud(sky, 196, 30, 80, 36, C, 'wisp');
  const far = sheet(500, 120), f = (...a) => box(far, ...a); hills(far, 500, 112, [[30, 16, 90], [430, 18, 120]], '#a4a8cc', 4); kilimanjaro(far, 250, 112, .5); hills(far, 500, 114, [[60, 8, 100], [220, 6, 140], [400, 10, 120]], '#a8b498', 7); f(0, 111, 500, 9, '#c8c090');
  const W2 = 240 + DRIVE * .5 | 0, mid = sheet(W2, 60), m = (...a) => box(mid, ...a); for (let x = 0; x < W2; x += 2) { const h = 8 + haze(x * .04, 2, 91) * 5 | 0; m(x, 60 - h, 2, h, '#d4c084'); m(x, 60 - h, 2, 1, '#f0e0a8'); } for (let i = 0; i < 20; i++) { const im = shrink(acaciaArt(i % 5 + 1), .3 + hash(i, 581) * .16); mid.drawImage(im, i * 58 + hash(i, 582) * 26 | 0, 56 - im.height); }
  const W = 240 + DRIVE, near = sheet(W, 100), b = (...a) => box(near, ...a); for (let y = 0; y < 100; y += 2) for (let x = 0; x < W; x += 2) { const v = haze(x * .014, y * .05, 92), n = hash(x, y), c = v > .62 ? '#ecd084' : v < .32 ? '#c8a858' : '#dcbc6c'; if (y < 4 && n > .5) continue; b(x, y, 2, 2, n > .92 ? lt(c, .3) : n < .06 ? dk(c, .16) : c); }
  for (let i = 0; i < 900; i++) { const x = hash(i, 591) * W | 0, y = 6 + hash(i, 592) * 90 | 0; if (y > 54 && y < 86) continue; for (let q = 0; q < 3; q++) b(x + q * 2, y - (q & 1), 1, 5, i % 3 ? '#f4dc98' : '#b08a48'); } for (let x = 0; x < W; x += 2) { const t = haze(x * .03, 1, 93) * 5 | 0; b(x, 58 + t, 2, 28, '#c8764c'); b(x, 57 + t, 2, 1, '#a8583a'); b(x, 86 + t, 2, 1, '#a8583a'); for (const y of [65, 78]) b(x, y + t, 2, 3, x % 6 ? '#b4643f' : '#9c5236'); if (hash(x, 7) > .8) b(x, 71 + t + (x % 5), 4, 1, '#e09468'); }
  // a lake for the flamingos and the hippo
  const lake = x => { const u = (x - 1160) / 170, h = Math.sqrt(Math.max(0, 1 - u * u)) * 19 + Math.sin(x * .1) * 1.4; return [28 - h * .7, 28 + h]; };
  for (let x = 990; x < 1330; x++) { const [top, foot] = lake(x); for (let y = Math.round(top); y < foot; y++) b(x, y, 1, 1, y < top + 1 ? '#8a5c40' : y < top + 5 ? '#5cacb8' : y < 26 + haze(x * .05, 3, 94) * 4 ? '#4a9cae' : '#3a8ca4'); b(x, foot | 0, 1, 2, '#a87450'); }
  // little oval ripples all over it
  for (let i = 0; i < 46; i++) { const x = 1000 + hash(i, 611) * 320, [top, foot] = lake(x), y = top + 5 + hash(i, 612) * (foot - top - 9), r = 4 + hash(i, 613) * 7; for (let a = 0; a < 6.283; a += .09) { const X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r * .26), [u, v] = lake(X); if (Y > u + 2 && Y < v - 1 && Math.sin(a * 2 + i) > -.3) b(X, Y, 1, 1, i % 3 ? '#8cccc890' : '#c4ecec90'); } }
  const trees = sheet(W, 160), rock = rockArt('kopje', 1); trees.drawImage(rock, 1846 - (rock.width >> 1), 152 - rock.height); for (const [x, s] of [[230, 2], [452, 4], [690, 1], [1200, 5], [1420, 3], [1620, 7]]) trees.drawImage(acaciaArt(s), x + 120 - 66, 32); for (const [x, k] of [[395, 0], [1390, 1]]) trees.drawImage(moundArt(k), x + 120, 78); const lit = c => hour ? shade(c.canvas, hour) : c.canvas; return { sky: sky.canvas, far: lit(far), mid: lit(mid), near: lit(near), trees: lit(trees) };
})();
// Everybody stays where they are, except the cheetah, who runs the whole length of the plain, rests out of sight, and comes back past you
const DASH = 210, animalAt = (s, t) => s.id !== 'cheetah' || !t ? s.x : -160 + (t * DASH) % (DRIVE + 900);
const hourly = (im, hour) => hour ? hourPic({}, im, hour) : im;
// Everything outside the jeep, as the camera sees it from cam
// The cheetah looks small when it runs past, and big in its own photo
function drawPlain(g, cam, t, without, close) {
  const hour = skyHour, V = driveView(hour), X = Math.round(cam); g.drawImage(V.sky, 0, 0); g.drawImage(V.far, -Math.round(cam * .11) - 20, -12); g.drawImage(V.mid, -Math.round(cam * .5), 48); g.drawImage(V.near, -X, 96); g.drawImage(V.trees, -X, -16);
  SAFARI.forEach((s, i) => { const x = animalAt(s, t) + 120 - X; if (x < -90 || x > 330 || without?.includes(s.id)) return; const fast = s.id === 'cheetah', f = fast ? (t ? Math.floor(t * 12) & 3 : 9) + (close ? 10 : 0) : Math.floor(t * 1.4 + i * 1.7) & 3, im = hourly(safPic(s.id, s.id === 'hippo' ? (Math.sin(t * .7) > .5 ? 2 : 0) + (f & 1) : f), hour); if (s.id !== 'hippo' && s.id !== 'flamingo' && s.id !== 'lion') oval(g, x, s.foot - 3, im.width * .34 | 0, 4, '#6a4a3040'); g.drawImage(im, x - (im.width >> 1), s.foot - im.height + (s.id === 'lion' ? -40 : 0)); });
}
const jeepFrames = {}, jeepPic = (f, you, driver, hour) => { const key = [f, hour, jeepLook].join(); return jeepFrames[key] ||= (() => { const full = jeepArt({ turn: f * .31, lights: hour ? 1 : 0, inside: g => { const put = (im, x, y) => { g.save(); g.beginPath(); g.rect(20, 0, 76, 52); g.clip(); g.drawImage(im, x, y); g.restore(); }; put(you, 36, 15); put(driver, 66, 17); } }), c = shrink(full, .74); return hour ? shade(c, hour) : c; })(); }; let jeepLook = 0;
const newDrive = () => { jeepLook++; for (const k in jeepFrames) delete jeepFrames[k]; return { x: 40, v: 0, way: 1, cam: 0, keys: {}, seen: new Set(), roll: 0, shot: null, near: '' }; };
// One step of driving. Hold a key and the jeep speeds up slowly, pole pole
function stepDrive(D, dt) {
  const go = (D.keys.r ? 1 : 0) - (D.keys.l ? 1 : 0); D.v += (go * 118 - D.v) * Math.min(1, dt * (go ? 2.2 : 3.4)); if (Math.abs(D.v) < 1 && !go) D.v = 0; if (go) D.way = go; const was = D.x; D.x = Math.max(20, Math.min(DRIVE - 40, D.x + D.v * dt)); if (D.x === was) D.v *= .5; D.roll += (D.x - was) / 9;
  const want = Math.max(0, Math.min(DRIVE - 8, D.x + (D.way > 0 ? 60 : -60))); D.cam += (want - D.cam) * Math.min(1, dt * 2.6);
}
const inView = (D, t) => SAFARI.filter(s => Math.abs(animalAt(s, t) - D.cam) < 104);
function drawDrive(g, D, you, driver, t) {
  drawPlain(g, D.cam, t); const X = Math.round(D.x + 120 - D.cam), f = ((Math.floor(D.roll * 3) % 5) + 5) % 5, im = jeepPic(f, you, driver, skyHour), bump = Math.abs(D.v) > 8 ? Math.round(Math.sin(D.x * .21) * 1.2) : 0; oval(g, X, JEEP_Y - 2, 46, 5, '#4a2a2050'); g.save(); g.translate(X, JEEP_Y - im.height + 2 + bump); if (D.way < 0) g.scale(-1, 1); g.drawImage(im, -(im.width >> 1), 0); g.restore();
  if (Math.abs(D.v) > 40) for (let i = 0; i < 9; i++) { const q = (t * 1.7 + i / 9) % 1; g.globalAlpha = (1 - q) * .6; const r = 2 + q * 6 | 0; oval(g, Math.round(X - D.way * (42 + q * 34)), Math.round(JEEP_Y - 5 - q * 12 + (i % 3) * 2), r, r, '#e8b48c'); } g.globalAlpha = 1;
  // brackets round the animals you can photograph now
  for (const s of inView(D, t)) { const p = safPic(s.id, 0), x = Math.round(animalAt(s, t)) + 120 - Math.round(D.cam), w = (p.width >> 1) + 3, y1 = s.foot + 2 - (s.id === 'lion' ? 40 : 0), y0 = y1 - p.height - 4, c = D.seen.has(s.id) ? '#ffffff88' : '#ffe45a'; for (const [a, k] of [[x - w, 1], [x + w, -1]]) for (const [q, v] of [[y0, 1], [y1, -1]]) { box(g, k > 0 ? a : a - 8, q, 8, 2, c); box(g, k > 0 ? a : a - 2, v > 0 ? q : q - 6, 2, 8, c); } }
  // the list along the top: a shadow until you have its photo
  SAFARI.forEach((s, i) => { const x = 3 + i * 26, got = D.seen.has(s.id), im = safIcon(s.id)[got ? 1 : 0]; box(g, x, 3, 25, 21, OUT); box(g, x + 1, 4, 23, 19, got ? '#fff0c8' : '#c8b8a8'); g.drawImage(im, x + 12 - (im.width >> 1), 22 - im.height); if (got) { box(g, x + 17, 17, 7, 6, '#3f9a5a'); for (const [a, b2] of [[18, 19], [19, 20], [20, 19], [21, 18], [22, 17]]) box(g, x + a, b2, 1, 2, '#ffffff'); } });
}
// A photo of one animal, twice as big, without the jeep in it
function snapAnimal(s, t) { const p = sheet(ZW, ZH), wide = sheet(ZW, 260), out = sheet(ZW, ZH), at = animalAt(s, t), cam = Math.max(0, Math.min(DRIVE - 8, at)); drawPlain(p, cam, t, s.id === 'cheetah' ? [] : s.id === 'giraffe' ? ['giraffe', 'cheetah'] : ['cheetah'], true);   // the cheetah may not run through anybody else's photo, and the giraffe puts her whole face in the picture
  wide.drawImage(p.canvas, 0, 0, 240, 1, 0, 0, 240, 70); wide.drawImage(p.canvas, 0, 40); const lift = s.id === 'lion' ? 40 : 0, x = Math.max(0, Math.min(132, 120 + Math.round(at - cam) + s.look[0] - 54)), y = Math.max(0, 40 + s.foot - lift - s.look[1] - 38); out.imageSmoothingEnabled = false; out.drawImage(wide.canvas, x, y, 108, 76, 12, 36, 216, 152); if (s.id === 'giraffe') { const im = hourly(giraffeHeadArt({ k: .82 }), skyHour); out.drawImage(im, 58, 188 - im.height); } return out.canvas; }
ZOOMS.safari = { items: [], back(g) { box(g, 0, 0, 240, 190, '#dcbc6c'); } };

/* ---------- The rescue centre ---------- */

const FOODS_KE = {
  leaves: ['Acacia leaves', g => { for (let i = 0; i < 9; i++) { box(g, 5 + i * 2, 17 - i, 2, 2, '#8a5a3a'); oval(g, 4 + i * 2, 13 - i, 3, 2, '#7cb04c'); oval(g, 9 + i * 2, 18 - i, 3, 2, '#5c9440'); box(g, 3 + i * 2, 12 - i, 2, 1, '#b8dc78'); } }],
  hay: ['Hay', g => { pill(g, 3, 7, 24, 13, 2, '#e0b450'); for (let i = 0; i < 22; i++) box(g, 4 + hash(i, 5) * 19 | 0, 8 + hash(i, 6) * 10 | 0, 4, 1, i & 1 ? '#fbe08c' : '#b88a38'); box(g, 9, 7, 2, 13, '#c8604a'); box(g, 19, 7, 2, 13, '#c8604a'); }],
  milk: ['Bottle of milk', g => { box(g, 11, 9, 9, 13, '#ffffff'); box(g, 11, 9, 2, 13, '#d8ecf8'); box(g, 11, 13, 9, 1, '#a8c8e0'); box(g, 11, 17, 9, 1, '#a8c8e0'); box(g, 12, 6, 7, 3, '#f0a0b0'); box(g, 14, 2, 3, 4, '#e8c49a'); }],
  seeds: ['Seeds', g => { oval(g, 15, 16, 12, 6, '#8a5a40'); oval(g, 15, 14, 11, 4, '#e8c878'); for (let i = 0; i < 26; i++) box(g, 6 + hash(i, 15) * 18 | 0, 11 + hash(i, 16) * 6 | 0, 2, 1, i % 3 ? '#b8863c' : '#fff0b8'); }],
  roots: ['Roots', g => { for (const [x, l, c] of [[8, 14, '#d8905a'], [15, 16, '#c87848'], [22, 13, '#e0a06c']]) { for (let i = 0; i < l; i++) box(g, x - (3 - i / l * 3 | 0), 6 + i, 1 + (3 - i / l * 3 | 0) * 2, 1, i % 4 === 3 ? dk(c, .25) : c); for (const q of [-2, 0, 2]) box(g, x + q, 2, 1, 4, '#6fae55'); } }],
  fruit: ['Fruit', g => { oval(g, 10, 14, 6, 6, '#e8503a'); box(g, 7, 10, 2, 2, '#ffb0a0'); box(g, 10, 6, 1, 3, '#6a4a34'); oval(g, 20, 15, 6, 6, '#f2a03a'); box(g, 17, 11, 2, 2, '#ffe0a0'); for (let i = 0; i < 12; i++) box(g, 10 + i, 20 - Math.round(Math.sin(i / 11 * 3.14) * -2) - 1, 2, 3, '#ffe04a'); }],
}, FOOD_IDS = Object.keys(FOODS_KE), foodPicsKe = {}, foodPicKe = id => foodPicsKe[id] ||= (() => { const g = sheet(31, 25); FOODS_KE[id][1](g); return finish(g, .03, .1); })();
// Who is hungry: the pictures (waiting, waiting, eating, eating), where its mouth is, what it likes, a hint, a thank you, and what it does with the wrong thing
const PATIENTS = [
  { id: 'giraffe', name: 'Tausi the giraffe', food: 'leaves', big: 1, mouth: [134, 100], art: f => giraffeHeadArt({ chew: f > 1 ? f & 1 : 0, tongue: f === 3 ? 1 : 0, blink: f === 1 ? 1 : 0 }), hint: 'Tausi had a sore leg. She eats from the tops of thorny trees, where nobody else can reach.', yes: 'Her tongue is as long as your arm, and purple. The leaves are gone. So is part of the branch.', no: 'She sniffs it from a great height, then looks at the trees behind you.' },
  { id: 'zebra', name: 'Milia the zebra', food: 'hay', mouth: [98, 29], art: f => zebraArt({ tail: f & 1, k: 1.2 }), hint: 'Milia came in with a cough. Out on the plain she eats grass all day long. Dry grass is fine too.', yes: 'Munch, munch, munch. It sounds like somebody walking on gravel.', no: 'She blows air through her nose. That is zebra for "no, thank you".' },
  { id: 'rhino', name: 'Kiko the baby rhino', food: 'milk', mouth: [84, 41], art: f => rhinoArt({ baby: 1, k: .84, tail: f & 1 }), hint: 'Kiko is only four months old and has no mother. He is much too small for leaves.', yes: 'He empties it in nine seconds, burps, and falls asleep on your shoe.', no: 'He pushes it with his nose, very seriously, and squeaks. Rhinos squeak. Now you know.' },
  { id: 'ostrich', name: 'Malkia the ostrich', food: 'seeds', mouth: [75, 76], art: f => ostrichArt({ k: 1.1, down: f > 1 ? 1 : 0 }), hint: 'Malkia pecks at everything. What she really wants is small, dry and crunchy, by the bowl.', yes: 'Peck peck peck peck peck. She also takes one button from your shirt.', no: 'She picks it up, thinks about it, and drops it on Otieno.' },
  { id: 'warthog', name: 'Bruno the warthog', food: 'roots', mouth: [102, 60], art: f => warthogArt({ k: 1.4, down: f > 1 ? 1 : 0 }), hint: 'Bruno kneels down and digs with his nose. He is looking for something that grows under the ground.', yes: 'He eats on his knees, with his tail straight up, very happy and very loud.', no: 'He turns it over with his tusks and looks underneath it. Nothing there either.' },
  { id: 'monkey', name: 'Pili the monkey', food: 'fruit', mouth: [46, 34], art: f => monkeyArt(f & 1, f > 1 ? 1 : 0, 1.7), hint: 'Pili was found in a hotel kitchen. She likes things that are sweet, juicy and belong to somebody else.', yes: 'She eats one and hides two behind her back. You both pretend you did not see.', no: 'She holds it, smells it, and hands it back to you like a waiter.' },
], patientPics = {}, patientPic = (p, f) => patientPics[p.id + f] ||= p.art(f);
const trayAt = i => 3 + i * 39.4 | 0;
ZOOMS.feeding = { items: [], back(g) {
  const b = (...a) => box(g, ...a); jSky(g, 240, 70, KE); cloud(g, 176, 40, 90, 31, KE.cloud, 'bank'); hills(g, 240, 74, [[40, 10, 90], [190, 14, 110]], '#a8b498', 7); for (let y = 70; y < 190; y += 2) for (let x = 0; x < 240; x += 2) { const v = haze(x * .03, y * .06, 94), n = hash(x, y), c = y < 92 ? v > .5 ? '#d4c47c' : '#c4b468' : v > .6 ? '#ecca9c' : v < .34 ? '#d0a474' : '#e0b888'; b(x, y, 2, 2, n > .93 ? lt(c, .3) : n < .05 ? dk(c, .14) : c); }
  g.drawImage(shrink(acaciaArt(3), .8), -26, 6); const hut = roundHutArt(1); g.drawImage(hut, 166, 26); g.drawImage(logFenceArt(250), -4, 80); for (let i = 0; i < 18; i++) b(hash(i, 595) * 230 | 0, 108 + hash(i, 596) * 30 | 0, 5, 1, '#c8a058');
  // a long table for the bowls
  b(0, 146, 240, 44, '#6a4432'); b(0, 146, 240, 3, '#e0b07c'); b(0, 149, 240, 20, '#b4804f'); for (let x = 0; x < 240; x += 40) b(x, 149, 1, 20, '#8a5a3c'); b(0, 169, 240, 2, '#7a4c36'); for (let i = 0; i < 30; i++) b(hash(i, 597) * 236 | 0, 151 + hash(i, 598) * 16 | 0, 7, 1, '#a06c42');
} };
function drawFeeding(g, F, t, hot, calm) {
  const p = F.who, f = calm ? 0 : p.big && !F.ate ? +(t % 3.4 > 3.25) : Math.floor(t * (F.ate ? 5 : 1.6)) & 1, im = patientPic(p, (F.ate ? 2 : 0) + f), shake = F.no && t - F.no < .7 && !calm ? Math.round(Math.sin((t - F.no) * 26) * 3) : 0, x = (p.big ? 100 : 116) - (im.width >> 1) + shake, y = p.big ? 6 : 142 - im.height; if (!p.big) oval(g, 116, 138, im.width * .4 | 0, 5, '#6a4a3050'); g.drawImage(im, 0, 0, im.width, Math.min(im.height, 146 - y), x, y, im.width, Math.min(im.height, 146 - y));
  if (F.ate) { const q = Math.min(1, (t - F.at) / 1.6), pic = foodPicKe(p.food); if (q < 1) { const bite = Math.ceil(pic.width * (1 - q)); g.drawImage(pic, 0, 0, bite, pic.height, x + p.mouth[0] - 4, y + p.mouth[1] - 6, bite, pic.height); } for (let i = 0; i < 5; i++) { const h = ((t - F.at) * .5 + i / 5) % 1; if (calm && i > 1) continue; const X = Math.round(x + p.mouth[0] - 26 + i * 11 + Math.sin(t * 3 + i) * 3), Y = Math.round(y + p.mouth[1] - 8 - h * 34); if (Y < 2) continue; g.globalAlpha = 1 - h; for (const [a, b, w, k] of [[1, 0, 2, 1], [5, 0, 2, 1], [0, 1, 8, 3], [1, 4, 6, 1], [2, 5, 4, 1], [3, 6, 2, 1]]) box(g, X + a, Y + b, w, k, '#f0607a'); g.globalAlpha = 1; } }
  FOOD_IDS.forEach((id, i) => { const X = trayAt(i), up = hot === i && !F.ate ? 2 : 0, given = F.done.has(id); oval(g, X + 18, 176, 17, 7, '#4a2c28'); oval(g, X + 18, 174, 17, 7, given ? '#8a7468' : '#c8604a'); oval(g, X + 18, 173, 14, 5, given ? '#6a5650' : '#8a3a34'); if (!given) { const pic = foodPicKe(id); g.drawImage(pic, X + 18 - (pic.width >> 1), 178 - pic.height - up); } });
}

/* ---------- Photos ---------- */

const kenyaViews = {};
function kenyaBackdrop(g) { g.drawImage(kenyaViews[skyHour] ||= kenyaView(skyHour), 0, 0); }
function kenyaView(hour) {
  const S = KE, back = sheet(240, 190), g = sheet(240, 190), b = (...a) => box(g, ...a), C = (HOURS[hour] || S).cloud; back.drawImage(skyPic(S, hour || 'day', 240, 130, hour === 'dusk' ? [40, 74] : [206, 40]), 0, 0); cloud(back, 40, 44, 90, 31, C, 'bank'); cloud(back, 210, 60, 70, 36, C, 'wisp');
  hills(g, 240, 124, [[20, 14, 70], [220, 16, 80]], '#a4a8cc', 4); kilimanjaro(g, 122, 126, .56); hills(g, 240, 130, [[60, 7, 80], [190, 9, 90]], '#a8b498', 7); for (let y = 126; y < 190; y += 2) for (let x = 0; x < 240; x += 2) { const v = haze(x * .02, y * .05, 92), n = hash(x, y), c = v > .62 ? '#ecd084' : v < .32 ? '#c8a858' : '#dcbc6c'; b(x, y, 2, 2, n > .92 ? lt(c, .3) : n < .06 ? dk(c, .16) : c); }
  const pic = (im, x, foot) => g.drawImage(im, x, Math.round(foot - im.height)); pic(shrink(acaciaArt(2), .6), 96, 138); pic(shrink(acaciaArt(4), .5), 34, 134);  pic(elephantArt({ trunk: 'up', ear: 1, k: .8 }), -14, 162); pic(zebraArt({ k: .52 }), 109, 146); for (const [x, s] of [[6, 1], [198, 2], [222, 3], [150, 4]]) pic(tallGrassArt(s), x, 190); pic(mirrored(giraffeHeadArt({ k: .8 })), 143, 191);
  back.drawImage(hour ? shade(g.canvas, hour) : g.canvas, 0, 0); return back.canvas;
}

// What the rest of the game needs to know
LANDS.kenya = {
  name: 'Kenya', marks: KE_MARKS, inks: KE_INK, art: keStamp, keepsakes: KE_GIFTS, hint: 'Look for the bead stall in the market.', home: 'matatu', gaze: 640, k: .375,
  signs: [['MARKET', 226, 590, 'beads', 'the market'], ['CITY VIEW', 326, 330, 'skyline', 'the bench with the view of the city'], ['AIRPORT', 558, 470, 'matatu', 'the matatu, to fly home'], ['RESCUE', 735, 610, 'feeding', 'the rescue centre'], ['SAFARI', 1112, 480, 'jeep', 'the safari jeep'], ['PHOTO', 1291, 410, 'lookout', 'the photo spot'], ['WATERHOLE', 1420, 600, 'hippos', 'the waterhole'], ['LIONS', 1684, 350, 'lions', 'the lion rock'], ['BAOBAB', 1062, 650, 'baobab', 'the baobab tree']],
  labels: [['NAIROBI', 270, 190], ['KILIMANJARO', 1240, 150]], stops: { drive: 'jeep', rescue: 'feeding', kito: 'family', beads: 'beads' }, chats: KE_CHATS,
  look: () => '', wet: (x, y) => inHole(x, y), rainy: () => true, falls: () => 'Rain', air: kenyaAir, move: kenyaMove,
};

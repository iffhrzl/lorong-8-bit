// Movement, talking and drawing. The map and all the art live in art.js.
{
const $ = id => document.getElementById(id);
const canvas = $('game'), g = canvas.getContext('2d');
const art = makeArt();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- The story: edit the words here ---------- */

const GOALS = [
  'Find the kopitiam uncle on Lorong 8 and order a kopi',
  'Get a tin of susu pekat from the kedai runcit on Lorong 6',
  'Bring the susu pekat back to the uncle on Lorong 8',
  'Kopi settled. Now go and meet the rest of the neighbours',
  'You know everyone on the lorong now. Stay as long as you like',
];

const DRINKS = [
  { name: 'Kopi', note: 'with condensed milk', col: '#a5683c', reply: 'The classic. Thick, sweet, and thanks to you, it has milk.' },
  { name: 'Kopi O', note: 'black, with sugar', col: '#3a1c14', reply: 'Black with sugar. You carried that milk all the way here for me, and you order no milk?' },
  { name: 'Kopi C', note: 'evaporated milk and sugar', col: '#8a5230', reply: 'Evaporated milk, a bit lighter. You know your kopi.' },
  { name: 'Kopi O kosong', note: 'black, no sugar', col: '#24100c', reply: 'Kosong means empty. No milk, no sugar. Very brave.' },
];

async function talkUncle() {
  if (stage === 0) {
    await say('Uncle', 'Eh, you come out at this hour? Sit, sit. You want kopi?');
    await say('Uncle', 'Aiyo. No more susu pekat. No condensed milk, how to make kopi?');
    await say('Uncle', 'Help me, can? Go to the kedai runcit on Lorong 6, two streets up, and ask Mak Cik for one tin.', 'Okay, uncle');
    setStage(1);
  } else if (stage === 1) {
    await say('Uncle', 'Kedai runcit is on Lorong 6. Take the back lane and go up two streets. Yellow signboard.');
  } else if (stage === 2) {
    await say('Uncle', 'Wah, so fast! Okay, now I make for you. How do you want it?');
    const i = await ask('Uncle', 'Tell me the kopitiam way.', DRINKS);
    drink = DRINKS[i];
    drinkArt = bungkus(drink.col);
    await say('Uncle', drink.reply);
    await say('Uncle', 'Bungkus for you, so you can walk. This one on the house.', 'Terima kasih, uncle');
    setStage(3);
    showCard('end');
  } else {
    await say('Uncle', `How is the ${drink.name}? Come again tomorrow, ya.`);
  }
}

async function talkMakcik() {
  if (stage === 0) {
    await say('Mak Cik', 'Looking for kopi? Not here, dik. Try the uncle on Lorong 8, under the red signboard.');
  } else if (stage === 1) {
    await say('Mak Cik', 'Susu pekat? Let me guess. Uncle ran out again.');
    await say('Mak Cik', 'Here, one tin. Tell him this goes on his tab. His very long tab.', 'Take the tin');
    setStage(2);
  } else if (stage === 2) {
    await say('Mak Cik', 'Quick, take it to him before he starts making kopi with ice cream.');
  } else {
    await say('Mak Cik', 'You got your kopi? Good. Careful, the road is slippery.');
  }
}

async function patCat() {
  catAwake = clock + 4;
  await say('Oyen', stage >= 3 ? 'Meow. (He looks at your kopi, then at you.)' : 'Meow. (He allows one pat.)', 'Pat him');
  catAwake = clock + 4;
}

// What each neighbour says to you. They go through their lines in order, then start again.
const CHATS = {
  pakmat: ['Assalamualaikum, dik. Taking a walk? Good, good for the heart.', 'I have lived on Lorong 7 for forty years. The roti canai got smaller, the price got bigger.', 'If you see Oyen, tell him I still have his fish.'],
  ahma:   ['You eat already or not? So thin! Go and eat.', 'I walk three rounds every night. The doctor is very impressed with me.', 'That uncle still owes me one kopi, you know. Since 1998.'],
  devi:   ['Hello, dear! I like your red shirt. Very festive.', 'I am picking up my blouse from the tailor on Lorong 7. She said tomorrow. She always says tomorrow.', 'Get flowers from Bunga before they close. The jasmine smells so good tonight.'],
  arif:   ['Sorry, sorry! Three orders and the app says I am already late.', 'Someone ordered one kopi O to Lorong 6. We are in Lorong 6. They can walk!', 'My bike is somewhere here. It is red. Everybody\'s bike is red.'],
  mei:    ['Oh, hi! I am waiting for my laundry. Forty minutes left.', 'The bookshop on Lorong 6 has a whole shelf of comics. Don\'t tell my mum.', 'Nice spectacles! I need new ones too.'],
  danial: ['Kakak! Did you see my ball? It is in the padang. I am just resting.', 'My mak said use an umbrella. But rain is free shower!', 'When I grow up I want to be a goalkeeper. Or a cat.'],
};
const FULL = { pakmat: 'Pak Mat', ahma: 'Ah Ma', devi: 'Aunty Devi', arif: 'Arif', mei: 'Mei', danial: 'Danial' };

// What neighbours say when they bump into each other: the first one speaks, the second replies.
const BUMPS = {
  'pakmat+ahma':  [['Ah Ma! Still walking?', 'Third round already!'], ['Slippery, careful.', 'You be careful!']],
  'pakmat+devi':  [['Devi, apa khabar?', 'Khabar baik, Pak Mat!']],
  'pakmat+arif':  [['Slow down, Arif!', 'Sorry, Pak Mat!']],
  'pakmat+mei':   [['Home before ten, Mei.', 'Yes, Pak Mat...']],
  'pakmat+danial':[['Danial, homework?', 'Um. Almost!']],
  'ahma+devi':    [['Wah, new saree?', 'From the sale, Ah Ma!']],
  'ahma+arif':    [['Boy, eat already?', 'After this one, Ah Ma!']],
  'ahma+mei':     [['Ah girl, so thin!', 'Ah Ma, I just ate!']],
  'ahma+danial':  [['Don\'t run!', 'I\'m walking fast!']],
  'devi+arif':    [['Is that my tosai?', 'Two minutes, Aunty!']],
  'devi+mei':     [['Tell your mum I said hi.', 'Okay, Aunty Devi!']],
  'devi+danial':  [['Where is your umbrella?', 'It\'s a secret!']],
  'arif+mei':     [['Did you order kopi?', 'Not me!']],
  'arif+danial':  [['Eh, watch out!', 'Can I ride your bike?']],
  'mei+danial':   [['Your ball hit my window.', 'It was the cat!']],
};

/* ---------- State ---------- */

let stage = 0, drink = null, drinkArt = null, catAwake = 0;
let mode = 'card';                 // 'card', 'walk' or 'talk'
let raining = true, brolly = 1, clock = 0, last = 0, near = null;
let path = [], goalPerson = null;  // set when you tap to walk
const met = new Set();
const START = { x: 100, y: 446 };
const me = { id: 'you', ...START, dir: 'd', flip: false, walked: 0, moving: false };

// People who stay in one place
const fixed = [
  { id: 'uncle',  x: shopX(1) + 56, y: ROWS[2] + 7, h: 28, label: 'Talk to Uncle',   run: talkUncle },
  { id: 'makcik', x: shopX(2) + 34, y: ROWS[0] + 7, h: 28, label: 'Talk to Mak Cik', run: talkMakcik },
  { id: 'cat',    x: shopX(3) + 20, y: ROWS[1] + 8, h: 14, label: 'Pat Oyen',        run: patCat },
];
// Neighbours who wander. at and to are [lane, lorong] crossings, counted from 0; pace is their speed.
const walkers = [
  { id: 'pakmat', at: [1, 2], to: [0, 2], pace: 20, off: 2 },
  { id: 'ahma',   at: [0, 2], to: [1, 2], pace: 17, off: 8, start: .45 },
  { id: 'devi',   at: [0, 1], to: [1, 1], pace: 22, off: 0, start: .3 },
  { id: 'arif',   at: [2, 0], to: [2, 1], pace: 44, off: -3 },
  { id: 'mei',    at: [0, 0], to: [1, 0], pace: 25, off: 12, start: .3 },
  { id: 'danial', at: [2, 2], to: [1, 2], pace: 36, off: 5, start: .2 },
].map((w, i) => {
  const from = crossing(w.at, w.off), to = crossing(w.to, w.off), s = w.start || 0;
  return { ...w, x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s, h: 28, dir: 'r', flip: false, walked: 0, moving: false,
    label: 'Talk to ' + FULL[w.id], said: 0, ignoreMe: 0, busy: 0, seed: i * 7 + 3, run: () => talkWalker(w.id) };
});
function crossing([lane, row], off) { return { x: LANES[lane] + off * .6, y: ROWS[row] + 32 + off }; }

async function talkWalker(id) {
  const w = walkers.find(w => w.id === id);
  await say(FULL[id], CHATS[id][w.said++ % CHATS[id].length], 'Bye bye');
}
const people = [...fixed, ...walkers];

const props = [
  ...LAMPS.map(([x, y]) => ({ img: art.lamp, x, y, ox: 6, r: 2 })),
  ...[[74, 0], [200, 0], [424, 0], [130, 1], [212, 1], [438, 1], [130, 2], [220, 2], [362, 2]].map(([x, r], i) => ({ img: art.plants[i % 2], x, y: ROWS[r] + 5, ox: 9, r: 6 })),
  { img: art.bike, x: 100, y: ROWS[2] + 19, ox: 18, r: 15 }, { img: art.bike, x: 382, y: ROWS[1] + 19, ox: 18, r: 15 }, { img: art.bike, x: 540, y: ROWS[0] + 19, ox: 18, r: 15 },
  { img: art.cars[0], x: 470, y: ROWS[2] + 21, ox: 24, r: 22 }, { img: art.cars[1], x: 108, y: ROWS[0] + 21, ox: 24, r: 22 }, { img: art.cars[1], x: 234, y: ROWS[1] + 21, ox: 24, r: 22 },
  { img: art.signs[0], x: 386, y: ROWS[0] + 61, ox: 29, r: 22 }, { img: art.signs[1], x: 254, y: ROWS[1] + 61, ox: 29, r: 22 }, { img: art.signs[2], x: 92, y: ROWS[2] + 64, ox: 29, r: 22 },
  ...[[30, 500], [66, 532], [128, 506], [176, 538], [470, 504], [520, 536], [566, 500], [612, 530]].map(([x, y], i) => ({ img: art.trees[i % 2], x, y, ox: 19, r: 5 })),
  { img: art.bench, x: 150, y: 482, ox: 14, r: 13 }, { img: art.bench, x: 500, y: 482, ox: 14, r: 13 },
  { img: art.ball, x: 352, y: 520, ox: 4, r: 0 },
];

function setStage(n) {
  stage = n;
  if (stage === 3 && met.size === people.length) stage = 4;
  $('goal').textContent = GOALS[stage];
  $('met').textContent = `Neighbours met ${met.size}/${people.length}`;
}

/* ---------- Dialogue ---------- */

function openTalk(who, text, buttons, many) {
  mode = 'talk'; path = []; $('prompt').hidden = true; clearBubbles();
  $('who').textContent = who; $('line').textContent = text;
  const list = $('choices');
  list.className = many ? 'many' : '';
  return new Promise(done => {
    list.replaceChildren(...buttons.map((b, i) => {
      const el = document.createElement('button');
      el.textContent = b.name;
      if (b.note) { const s = document.createElement('small'); s.textContent = b.note; el.append(s); }
      el.onclick = () => done(i);
      return el;
    }));
    $('talk').hidden = false;
    list.firstChild.focus();
  });
}
const say = (who, text, reply = 'Next') => openTalk(who, text, [{ name: reply }]);
const ask = (who, text, options) => openTalk(who, text, options, true);

function face(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) > Math.abs(dy) * .8) { a.dir = 'r'; a.flip = dx < 0; } else a.dir = dy > 0 ? 'd' : 'u';
  a.moving = false;
}
// Stand next to people when you talk, so your umbrella doesn't hide them.
let standAt = null, talkingTo = null;
function beside(p) {
  const side = me.x < p.x ? -20 : 20;
  return [side, -side].map(d => ({ x: p.x + d, y: p.y + 2 })).find(s => [-4, 0, 4].every(d => !blocked(s.x + d, s.y) && !blocked(s.x, s.y + d / 2))) || { x: me.x, y: me.y };
}
function settle(dt) {
  if (!standAt) return;
  const dx = standAt.x - me.x, dy = standAt.y - me.y, d = Math.hypot(dx, dy);
  if (d < 1) { standAt = null; face(me, talkingTo); if (talkingTo.pace) face(talkingTo, me); return; }
  step(me, dx, dy, Math.min(d, 74 * dt), () => false);
}
async function interact(p) {
  if (mode !== 'walk') return;
  goalPerson = null; path = []; held.clear();
  face(me, p); if (p.pace) face(p, me);
  standAt = beside(p); talkingTo = p;
  met.add(p.id); setStage(stage);
  await p.run();
  $('talk').hidden = true;
  p.ignoreMe = clock + 3; p.busy = 0;
  standAt = null; me.moving = false;
  if (mode === 'talk') { mode = 'walk'; canvas.focus(); }
}

/* ---------- Speech bubbles between neighbours ---------- */

let bubbles = [];
function bubble(who, text, secs) {
  const el = document.createElement('p');
  el.textContent = text; $('bubbles').append(el);
  bubbles.push({ who, el, until: clock + secs });
}
function clearBubbles() { bubbles.forEach(b => b.el.remove()); bubbles = []; }

const talks = [];                  // conversations going on right now
const lastTalk = {};               // when each pair last spoke, so they don't repeat themselves
function bumpNeighbours() {
  for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) {
    const a = walkers[i], b = walkers[j], key = a.id + '+' + b.id;
    if (a.busy > clock || b.busy > clock || Math.hypot(a.x - b.x, (a.y - b.y) * 1.1) > 27) continue;
    const seen = lastTalk[key];
    if (seen && clock - seen.at < 30) continue;
    const n = seen ? seen.n + 1 : 0, lines = BUMPS[key][n % BUMPS[key].length];
    lastTalk[key] = { at: clock, n };
    a.busy = b.busy = clock + 5.2;
    face(a, b); face(b, a);
    bubble(a, lines[0], 2.5);
    talks.push({ at: clock + 2.6, b, line: lines[1] });
  }
  for (let i = talks.length - 1; i >= 0; i--) if (clock >= talks[i].at) { const t = talks.splice(i, 1)[0]; if (t.b.busy > clock) bubble(t.b, t.line, 2.5); }
}

/* ---------- Start, help and end card ---------- */

function showCard(kind) {
  mode = 'card'; path = []; held.clear();
  $('talk').hidden = $('prompt').hidden = true; clearBubbles();
  const end = kind === 'end';
  $('card-title').textContent = end ? `${drink.name}, bungkus!` : 'Lorong 8-Bit';
  $('card-text').textContent = end
    ? `One errand, one ${drink.name} (${drink.note}). You've met ${met.size} of ${people.length} neighbours, so keep exploring if you like.`
    : GOALS[stage] + '.';
  $('keys').hidden = end;
  $('go').textContent = 'Keep walking';
  $('again').hidden = !end;
  $('card').hidden = false;
  $('go').focus();
}
$('go').onclick = () => { $('card').hidden = true; $('hud').hidden = false; mode = 'walk'; canvas.focus(); };
$('again').onclick = () => {
  Object.assign(me, START, { dir: 'd', flip: false }); drink = drinkArt = null; met.clear(); setStage(0); $('go').onclick();
};
$('help').onclick = () => { if (mode === 'walk') showCard('help'); };
$('rain').onclick = toggleRain;
function toggleRain() {
  raining = !raining;
  $('rain').textContent = raining ? 'Rain on' : 'Rain off';
  $('rain').setAttribute('aria-pressed', raining);
  if (mode === 'walk') canvas.focus();
}

/* ---------- Input ---------- */

const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
const held = new Set();

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.code], onButton = document.activeElement?.matches('button, a');
  if (mode === 'walk') {
    if (k) { held.add(k); path = []; goalPerson = null; e.preventDefault(); }
    else if (e.code === 'KeyR') toggleRain();
    else if ((e.code === 'Space' || e.code === 'Enter') && !(onButton && document.activeElement.id !== 'prompt')) {
      e.preventDefault();
      if (near && !e.repeat) interact(near);
    }
    return;
  }
  // holding a key down must not skip through the conversation
  if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); return; }
  if (mode === 'talk') {
    const all = [...$('choices').children], i = all.indexOf(document.activeElement);
    if (k) { e.preventDefault(); if (!e.repeat) all[(i + (k === 'l' || k === 'u' ? all.length - 1 : 1)) % all.length].focus(); }
    if (/^Digit[1-9]$/.test(e.code)) all[e.code.slice(5) - 1]?.click();
  } else if (e.code === 'Escape') $('go').click();
});
addEventListener('keyup', e => held.delete(KEYS[e.code]));
addEventListener('blur', () => held.clear());

let pressing = false, lastPath = 0;
const point = e => ({ x: e.clientX * dpr / scale + cam.x, y: e.clientY * dpr / scale + cam.y });
canvas.addEventListener('pointerdown', e => {
  if (mode !== 'walk') return;
  canvas.setPointerCapture(e.pointerId);
  const p = point(e);
  goalPerson = people.find(s => Math.abs(p.x - s.x) < 14 && p.y < s.y + 6 && p.y > s.y - s.h - 6) || null;
  pressing = !goalPerson;
  if (goalPerson?.pace) goalPerson.busy = Math.max(goalPerson.busy, clock + 9);   // they wait for you
  path = route(goalPerson ? beside(goalPerson) : p);
});
canvas.addEventListener('pointermove', e => {
  if (pressing && mode === 'walk' && clock - lastPath > .15) { lastPath = clock; path = route(point(e)); }
});
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => pressing = false);
$('prompt').onclick = () => near && interact(near);

/* ---------- Walking ---------- */

const solid = [...props.filter(p => p.r).map(p => ({ x: p.x, y: p.y, rx: p.r + 4, ry: 4 })), ...fixed.map(s => ({ x: s.x, y: s.y, rx: 9, ry: 4 }))];
const inShop = (x, y) => ROWS.some(f => y > f - SHOP_H - 1 && y < f + 4) && BLOCKS.some(b => x > b - 5 && x < b + SHOP_W * 3 + 5);
const blocked = (x, y) => x < 10 || x > WORLD_W - 10 || y < 28 || y > WORLD_H - 4 || inShop(x, y) ||
  solid.some(s => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry);

// A planned path keeps a small gap from walls, so you never catch on a corner.
const tight = (x, y) => [[-2, -2], [2, -2], [-2, 2], [2, 2]].some(([a, b]) => blocked(x + a, y + b));

// Finds a way around the shops: spread out over a grid from where you stand, then walk back from the closest point reached.
const CELL = 6, GW = Math.ceil(WORLD_W / CELL), GH = Math.ceil(WORLD_H / CELL);
const open = Array.from({ length: GW * GH }, (_, i) => !tight((i % GW + .5) * CELL, ((i / GW | 0) + .5) * CELL));
function clear(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
  for (let i = 1; i <= n; i++) if (tight(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
  return true;
}
function route(goal) {
  if (!blocked(goal.x, goal.y) && clear(me, goal)) return [goal];
  const from = Math.floor(me.y / CELL) * GW + Math.floor(me.x / CELL);
  const prev = new Int32Array(GW * GH).fill(-1), queue = [from];
  prev[from] = from;
  const at = i => ({ x: (i % GW + .5) * CELL, y: ((i / GW | 0) + .5) * CELL });
  let best = from, bestD = Infinity;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q], c = at(i), d = Math.hypot(c.x - goal.x, c.y - goal.y);
    if (d < bestD) { bestD = d; best = i; }
    for (const n of [i - 1, i + 1, i - GW, i + GW]) if (open[n] && prev[n] < 0) { prev[n] = i; queue.push(n); }
  }
  const cells = [];
  for (let i = best; i !== from; i = prev[i]) cells.unshift(at(i));
  // straighten the staircase
  const out = [];
  let here = me;
  for (let i = 0; i < cells.length;) {
    let j = Math.min(cells.length - 1, i + 60);
    while (j > i && !clear(here, cells[j])) j--;
    out.push(here = cells[j]); i = j + 1;
  }
  return out;
}

function step(who, dx, dy, dist, test) {
  const len = Math.hypot(dx, dy) || 1, mx = dx / len * dist, my = dy / len * dist, ox = who.x, oy = who.y;
  if (!test(who.x + mx, who.y + my)) { who.x += mx; who.y += my; }
  else {
    // slide along whatever is in the way
    if (!test(who.x + mx, who.y)) who.x += mx;
    if (!test(who.x, who.y + my)) who.y += my;
  }
  const went = Math.hypot(who.x - ox, who.y - oy);
  if (Math.abs(dx) >= Math.abs(dy)) { who.dir = 'r'; who.flip = dx < 0; } else who.dir = dy > 0 ? 'd' : 'u';
  who.moving = went > dist * .15; who.walked += went;
  return went;
}

function walk(dt) {
  let dx = 0, dy = 0, dist = 74 * dt;
  if (held.size) { dx = held.has('r') - held.has('l'); dy = held.has('d') - held.has('u'); }
  else if (path.length) {
    dx = path[0].x - me.x; dy = path[0].y - me.y;
    const d = Math.hypot(dx, dy);
    if (d < 1) { path.shift(); return; }
    dist = Math.min(dist, d);
  } else if (goalPerson) {
    const p = goalPerson; goalPerson = null;
    if (Math.hypot(p.x - me.x, p.y - me.y) < 30) return void interact(p);
  }
  me.moving = false;
  if (!dx && !dy) return;
  // walking into someone starts a conversation
  const ahead = p => (p.x - me.x) * dx + (p.y - me.y) * dy > 0;
  const bumped = people.find(p => (p.ignoreMe || 0) < clock && ahead(p) && Math.abs(p.x - me.x) < 13 && Math.abs(p.y - me.y) < 8);
  if (bumped) return void interact(bumped);
  if (step(me, dx, dy, dist, blocked) < dist * .1 && path.length) path = [];
}

function stroll(dt) {
  for (const w of walkers) {
    w.moving = false;
    if (w.busy > clock) continue;
    // stop and look at you when you are right in front of them
    if (mode === 'walk' && w.ignoreMe < clock && Math.hypot(me.x - w.x, me.y - w.y) < 17) { face(w, me); continue; }
    const t = crossing(w.to, w.off), dx = t.x - w.x, dy = t.y - w.y, d = Math.hypot(dx, dy);
    if (d < 1) {
      // pick the next crossing, without turning straight back
      const [l, r] = w.to, next = [[l - 1, r], [l + 1, r], [l, r - 1], [l, r + 1]]
        .filter(([a, b]) => a >= 0 && b >= 0 && a < 3 && b < 3 && !(a === w.at[0] && b === w.at[1]));
      w.seed = (w.seed * 73 + 41) % 997;
      w.at = w.to; w.to = next[w.seed % next.length];
    } else step(w, dx, dy, Math.min(d, w.pace * dt), () => false);
  }
}

function findNear() {
  near = null; let best = 27;
  for (const s of people) { const d = Math.hypot(s.x - me.x, (s.y - me.y) * 1.2); if (d < best) { best = d; near = s; } }
}

/* ---------- Drawing ---------- */

let dpr = 1, scale = 3, vw = 320, vh = 200;
const cam = { x: 0, y: 0 };

function resize() {
  dpr = window.devicePixelRatio || 1;
  const W = innerWidth * dpr, H = innerHeight * dpr;
  // whole-number scaling keeps every art pixel square; never show past the sides of the map
  scale = Math.max(1, Math.floor(Math.min(H / 230, W / 190)), Math.ceil(W / WORLD_W));
  vw = Math.ceil(W / scale); vh = Math.ceil(H / scale);
  canvas.width = vw; canvas.height = vh;
  canvas.style.width = vw * scale / dpr + 'px'; canvas.style.height = vh * scale / dpr + 'px';
  aim(1);
}
// Follow the player, and slide up during conversations so the dialogue box never covers them.
function aim(ease) {
  const talking = mode === 'talk';
  const mid = talking ? Math.min(vh / 2, $('talk').offsetTop * dpr / scale - 22) : vh / 2;
  const x = Math.max(0, Math.min(WORLD_W - vw, me.x - vw / 2));
  const y = Math.max(0, Math.min(Math.max(0, WORLD_H + (talking ? 88 : 0) - vh), me.y - 10 - mid));
  cam.x += (x - cam.x) * ease; cam.y += (y - cam.y) * ease;
}
addEventListener('resize', resize);
resize();

const drops = Array.from({ length: 110 }, (_, i) => ({ x: i * 73 % 700, y: i * 137 % 500, v: 210 + i * 31 % 90 }));

function sprite(img, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) return g.drawImage(img, x, y);
  g.save(); g.translate(x + img.width, y); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore();
}
function shadow(x, y, w) { box(g, Math.round(x - w / 2), Math.round(y - 1), w, 2, '#1a102066'); }

function drawPerson(p, x, y, idle) {
  const f = p.moving ? Math.floor(p.walked / 6) % 4 : idle, up = art.brolly[p.id];
  shadow(x, y, 12);
  sprite(art.people[p.id][p.dir || 'd'][f], x - 10, y - 28, p.flip);
  if (p === me) {
    const hold = stage === 2 ? art.tin : drinkArt;
    if (hold && me.dir !== 'u') sprite(hold, me.dir === 'd' ? x - 14 : x + (me.flip ? -13 : 3), y - 13);
  }
  if (up && brolly > .15) sprite(up[brolly > .6 ? 1 : 0], x - 15 + (p.flip ? -1 : 1), y - 40 + (p.moving ? f % 2 : 0), p.flip);
}

// Points at whoever you need next, and waits at the edge of the screen when they are far away.
function drawMarker() {
  const want = [fixed[0], fixed[1], fixed[0]][stage];
  if (!want || mode !== 'walk' || near === want) return;
  const bob = calm ? 0 : Math.round(Math.sin(clock * 4) * 2), top = 26;
  const tx = want.x - cam.x, ty = want.y - cam.y - 40;
  const x = Math.round(Math.max(12, Math.min(vw - 12, tx))), y = Math.round(Math.max(top, Math.min(vh - 14, ty)));
  let dir = 'd';
  if (ty < top) dir = 'u'; else if (tx < 12) dir = 'l'; else if (tx > vw - 12) dir = 'r';
  for (const [grow, col] of [[1, OUT], [0, '#ffc65c']]) for (let i = 0; i < 5; i++) {
    const w = 9 - i * 2 + grow * 2, k = i * 2 - 4;
    if (dir === 'd' || dir === 'u') { const yy = y + bob + (dir === 'd' ? k : -k - 2); box(g, x - (w >> 1), yy - grow, w, 2 + grow * 2, col); }
    else { const xx = x + bob + (dir === 'r' ? k : -k - 2); box(g, xx - grow, y - (w >> 1), 2 + grow * 2, w, col); }
  }
}

function draw() {
  const cx = Math.round(cam.x), cy = Math.round(cam.y);
  g.imageSmoothingEnabled = false;
  box(g, 0, 0, vw, vh, '#2f4a44');
  g.drawImage(art.town, -cx, -cy);

  // people and things, back to front
  const items = props.map(p => ({ y: p.y, go: () => { if (p.r) shadow(p.x - cx, p.y - cy, p.r * 2); sprite(p.img, p.x - p.ox - cx, p.y - cy - p.img.height + 1); } }));
  fixed.slice(0, 2).forEach((s, i) => items.push({ y: s.y, go: () => {
    if (Math.hypot(me.x - s.x, me.y - s.y) < 60) face(s, me); else s.dir = 'd';
    drawPerson(s, s.x - cx, s.y - cy, calm ? 0 : Math.floor(clock * 1.2 + i) % 2 * 2);
  } }));
  const c = fixed[2];
  items.push({ y: c.y, go: () => { shadow(c.x - cx, c.y - cy, 15); sprite(art.cat[clock < catAwake ? 1 : 0], c.x - 10 - cx, c.y - cy - 12, me.x < c.x); } });
  for (const p of [me, ...walkers]) items.push({ y: p.y, go: () => drawPerson(p, p.x - cx, p.y - cy, 0) });
  items.sort((a, b) => a.y - b.y).forEach(i => i.go());

  if (path.length && !goalPerson) { const p = path[path.length - 1], x = Math.round(p.x) - cx, y = Math.round(p.y) - cy; box(g, x - 4, y, 9, 1, '#ffc65c'); box(g, x - 2, y - 1, 5, 3, '#ffc65c'); }
  drawMarker();

  if (raining) {
    for (const d of drops) {
      const t = calm ? 0 : clock;
      const y = (((d.y + t * d.v - cy) % (vh + 20)) + vh + 20) % (vh + 20) - 10, x = (((d.x - t * d.v * .22 - cx) % vw) + vw) % vw;
      g.fillStyle = '#b9c4e855';
      g.fillRect(x | 0, y | 0, 1, 4); g.fillRect((x | 0) - 1, (y | 0) + 4, 1, 3);
    }
    // splashes on the roads
    for (let i = 0; i < 90; i++) {
      const t = (calm ? .3 : clock * 1.6) + i * .37, n = Math.floor(t), p = t - n;
      const x = 24 + (i * 83 + n * 47) % (WORLD_W - 48) - cx, y = ROWS[i % 3] + 16 + (i * 29 + n * 13) % 33 - cy, w = 1 + Math.floor(p * 4);
      if (p < .8) { box(g, x - w, y, 1, 1, '#a9b4de99'); box(g, x + w, y, 1, 1, '#a9b4de99'); }
    }
  }
}

// Page elements that sit over a spot in the world
function pin(el, x, y) {
  const k = scale / dpr, w = el.offsetWidth;
  const px = Math.max(8, Math.min(innerWidth - w - 8, (x - cam.x) * k - w / 2));
  el.style.transform = `translate(${Math.round(px)}px, ${Math.round((y - cam.y) * k - el.offsetHeight)}px)`;
}
const overhead = p => p.y - p.h - (brolly > .5 && art.brolly[p.id] ? 14 : 5);
function placeLabels() {
  const el = $('prompt'), show = near && mode === 'walk' && !bubbles.some(b => b.who === near);
  el.hidden = !show;
  if (show) { if (el.textContent !== near.label) el.textContent = near.label; pin(el, near.x, overhead(near)); }
  bubbles = bubbles.filter(b => {
    if (clock > b.until) { b.el.remove(); return false; }
    const x = b.who.x - cam.x, y = b.who.y - cam.y;
    b.el.style.visibility = x > 0 && x < vw && y > 20 && y < vh + 20 ? '' : 'hidden';
    pin(b.el, b.who.x, overhead(b.who) - 2);
    return true;
  });
  const row = ROWS.findIndex(f => me.y > f - 20 && me.y < f + 64), place = row >= 0 ? NAMES[row] : me.y > 470 ? 'Padang' : 'Back lane';
  if ($('place').textContent !== place) $('place').textContent = place;
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now; clock += dt;
  brolly = calm ? +raining : Math.max(0, Math.min(1, brolly + (raining ? dt : -dt) * 5));
  if (mode === 'walk') { walk(dt); findNear(); } else if (mode === 'talk') settle(dt);
  if (mode === 'walk') { stroll(dt); bumpNeighbours(); }
  aim(calm ? 1 : Math.min(1, dt * 9));
  draw(); placeLabels();
  requestAnimationFrame(frame);
}

setStage(0);
$('go').focus();
requestAnimationFrame(frame);
}

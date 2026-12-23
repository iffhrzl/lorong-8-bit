// Movement, talking and drawing. The street art lives in art.js.
{
const $ = id => document.getElementById(id);
const canvas = $('game'), g = canvas.getContext('2d');
const art = makeArt();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- The story: edit the words here ---------- */

const GOALS = [
  'Find the kopitiam uncle and order a kopi',
  'Get a tin of susu pekat from the kedai runcit',
  'Bring the susu pekat back to the uncle',
  'Kopi settled. Stay and wander as long as you like',
];

const DRINKS = [
  { name: 'Kopi', note: 'with condensed milk', col: '#a5683c', reply: 'The classic. Thick, sweet, and thanks to you, it has milk.' },
  { name: 'Kopi O', note: 'black, with sugar', col: '#3a1c14', reply: 'Black with sugar. You carried that milk all the way here for me, and you order no milk?' },
  { name: 'Kopi C', note: 'evaporated milk and sugar', col: '#8a5230', reply: 'Evaporated milk, a bit lighter. You know your kopi.' },
  { name: 'Kopi O kosong', note: 'black, no sugar', col: '#24100c', reply: 'Kosong means empty. No milk, no sugar. Very brave.' },
];

const UNCLE = 'Uncle', MAKCIK = 'Mak Cik';

async function talkUncle() {
  if (stage === 0) {
    await say(UNCLE, 'Eh, still raining and you come out? Sit, sit. You want kopi?');
    await say(UNCLE, 'Aiyo. No more susu pekat. No condensed milk, how to make kopi?');
    await say(UNCLE, 'Help me, can? Go to the kedai runcit down the road and ask Mak Cik for one tin.', 'Okay, uncle');
    setStage(1);
  } else if (stage === 1) {
    await say(UNCLE, 'The kedai runcit is on the right, past the back lane. Yellow signboard.');
  } else if (stage === 2) {
    await say(UNCLE, 'Wah, so fast! Okay, now I make for you. How do you want it?');
    const i = await ask(UNCLE, 'Tell me the kopitiam way.', DRINKS);
    drink = DRINKS[i];
    drinkArt = bungkus(drink.col);
    await say(UNCLE, drink.reply);
    await say(UNCLE, 'Bungkus for you, so you can walk. This one on the house.', 'Terima kasih, uncle');
    setStage(3);
    showCard('end');
  } else {
    await say(UNCLE, `How is the ${drink.name}? Come again tomorrow, ya.`);
  }
}

async function talkMakcik() {
  if (stage === 0) {
    await say(MAKCIK, 'Looking for kopi? Not here, dik. Try the uncle on the left, under the red signboard.');
  } else if (stage === 1) {
    await say(MAKCIK, "Susu pekat? Let me guess. Uncle ran out again.");
    await say(MAKCIK, 'Here, one tin. Tell him this goes on his tab. His very long tab.', 'Take the tin');
    setStage(2);
  } else if (stage === 2) {
    await say(MAKCIK, 'Quick, take it to him before he starts making kopi with ice cream.');
  } else {
    await say(MAKCIK, 'You got your kopi? Good. Careful, the road is slippery.');
  }
}

async function patCat() {
  catAwake = clock + 4;
  await say('Oyen', stage === 3 ? 'Meow. (He looks at your kopi, then at you.)' : 'Meow. (He allows one pat.)', 'Pat him');
  catAwake = clock + 4;
}

/* ---------- State ---------- */

let stage = 0, drink = null, drinkArt = null, catAwake = 0;
let mode = 'card';                 // 'card', 'walk' or 'talk'
let raining = true, clock = 0, last = 0, near = null, target = null;
const START = { x: 60, y: 30 };
const me = { ...START, dir: 'd', flip: false, walked: 0, moving: false };

// y is depth: 0 is the shop front, bigger is closer to you
const spots = [
  { id: 'uncle',  x: 206, y: 9, h: 28, label: 'Talk to Uncle',   run: talkUncle },
  { id: 'makcik', x: 430, y: 9, h: 28, label: 'Talk to Mak Cik', run: talkMakcik },
  { id: 'cat',    x: 300, y: 8, h: 14, label: 'Pat the cat',      run: patCat },
];
const props = [
  { img: art.lamp, x: 38, y: 19, ox: 6, r: 3 },
  { img: art.lamp, x: 506, y: 19, ox: 6, r: 3 },
  { img: art.bike, x: 134, y: 36, ox: 18, r: 16 },
  { img: art.plants[0], x: 120, y: 5, ox: 9, r: 7 },
  { img: art.plants[1], x: 226, y: 5, ox: 9, r: 7 },
  { img: art.plants[1], x: 348, y: 5, ox: 9, r: 7 },
  { img: art.plants[0], x: 466, y: 5, ox: 9, r: 7 },
  { img: art.roadSign, x: 566, y: 14, ox: 29, r: 24 },
];

function setStage(n) { stage = n; $('goal').textContent = GOALS[n]; }

/* ---------- Dialogue ---------- */

function openTalk(who, text, buttons, many) {
  mode = 'talk'; target = null; $('prompt').hidden = true;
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

async function interact(s) {
  if (mode !== 'walk') return;
  me.moving = false;
  if (s.x !== me.x) { me.dir = 'r'; me.flip = s.x < me.x; }
  await s.run();
  $('talk').hidden = true;
  if (mode === 'talk') { mode = 'walk'; canvas.focus(); }
}

/* ---------- Start, help and end card ---------- */

function showCard(kind) {
  mode = 'card'; target = null;
  $('talk').hidden = $('prompt').hidden = true;
  const end = kind === 'end';
  $('card-title').textContent = end ? `${drink.name}, bungkus!` : 'Lorong 8-Bit';
  if (kind !== 'start') $('card-text').textContent = end
    ? `One errand, one ${drink.name} (${drink.note}). Now you can order like a regular.`
    : GOALS[stage] + '.';
  $('keys').hidden = end;
  $('go').textContent = 'Keep walking';
  $('again').hidden = !end;
  $('card').hidden = false;
  $('go').focus();
}
$('go').onclick = () => { $('card').hidden = true; $('hud').hidden = false; mode = 'walk'; canvas.focus(); };
$('again').onclick = () => {
  Object.assign(me, START, { dir: 'd', flip: false }); drink = drinkArt = null; setStage(0); $('go').onclick();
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
    if (k) { held.add(k); target = null; e.preventDefault(); }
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
    if (k) { e.preventDefault(); all[(i + (k === 'l' || k === 'u' ? all.length - 1 : 1)) % all.length].focus(); }
    if (/^Digit[1-9]$/.test(e.code)) all[e.code.slice(5) - 1]?.click();
  } else if (e.code === 'Escape') $('go').click();
});
addEventListener('keyup', e => held.delete(KEYS[e.code]));
addEventListener('blur', () => held.clear());

let pressing = false;
function point(e) {
  const x = e.clientX * dpr / scale + cam.x, y = e.clientY * dpr / scale - groundY;
  return { x, y };
}
canvas.addEventListener('pointerdown', e => {
  if (mode !== 'walk') return;
  pressing = true; canvas.setPointerCapture(e.pointerId);
  const p = point(e);
  const hit = spots.find(s => Math.abs(p.x - s.x) < 14 && p.y < s.y + 6 && p.y > s.y - s.h - 6);
  target = hit ? { x: hit.x + (me.x < hit.x ? -16 : 16), y: hit.y + 6, then: hit } : p;
});
canvas.addEventListener('pointermove', e => { if (pressing && mode === 'walk' && !target?.then) target = point(e); });
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => pressing = false);
$('prompt').onclick = () => near && interact(near);

/* ---------- Walking ---------- */

const solid = [...props.map(p => ({ x: p.x, y: p.y, rx: p.r + 4, ry: 4 })), ...spots.map(s => ({ x: s.x, y: s.y, rx: 10, ry: 4 }))];
const blocked = (x, y) => x < 14 || x > WORLD_W - 14 || y < 5 || y > 60 ||
  solid.some(s => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry);

function walk(dt) {
  let dx = 0, dy = 0;
  if (held.size) { dx = held.has('r') - held.has('l'); dy = held.has('d') - held.has('u'); }
  else if (target) {
    dx = target.x - me.x; dy = target.y - me.y;
    if (Math.hypot(dx, dy) < 1.5) { arrive(); dx = dy = 0; }
  }
  const len = Math.hypot(dx, dy);
  me.moving = false;
  if (!len) return;
  const step = Math.min(72 * dt, target && !held.size ? len : 99);
  const mx = dx / len * step, my = dy / len * step * (held.size ? .8 : 1);
  const ox = me.x, oy = me.y;
  if (!blocked(me.x + mx, me.y)) me.x += mx;
  if (!blocked(me.x, me.y + my)) me.y += my;
  const went = Math.hypot(me.x - ox, me.y - oy);
  if (Math.abs(dx) >= Math.abs(dy)) { me.dir = 'r'; me.flip = dx < 0; } else me.dir = dy > 0 ? 'd' : 'u';
  if (went > step * .15) { me.moving = true; me.walked += went; }
  else if (target && !held.size) {
    // something is in the way: step around it on the road side, or stop
    if (Math.abs(dx) > 3 && !blocked(me.x, me.y + step)) { me.y += step; me.moving = true; me.walked += step; }
    else arrive();
  }
}
function arrive() {
  const s = target.then;
  target = null;
  if (s && Math.hypot(s.x - me.x, s.y - me.y) < 34) interact(s);
}
function findNear() {
  near = null; let best = 32;
  for (const s of spots) { const d = Math.hypot(s.x - me.x, (s.y - me.y) * 1.2); if (d < best) { best = d; near = s; } }
}

/* ---------- Drawing ---------- */

let dpr = 1, scale = 4, vw = 320, vh = 200, groundY = 140, sky;
const cam = { x: 0 };
let lift = 0;                      // how far the street slides up to make room for the dialogue box

function resize() {
  dpr = window.devicePixelRatio || 1;
  const W = innerWidth * dpr, H = innerHeight * dpr;
  // whole-number scaling keeps every art pixel square; never show past the end of the street
  scale = Math.max(1, Math.floor(Math.min(H / 190, W / 175)), Math.ceil(W / WORLD_W));
  vw = Math.ceil(W / scale); vh = Math.ceil(H / scale);
  canvas.width = vw; canvas.height = vh;
  canvas.style.width = vw * scale / dpr + 'px'; canvas.style.height = vh * scale / dpr + 'px';
  groundY = Math.round(Math.min(vh - 66, Math.max(136, vh * .56)));
  sky = skyArt(vw, groundY);
}
addEventListener('resize', resize);
resize();

const drops = Array.from({ length: 90 }, (_, i) => ({ x: i * 73 % 600, y: i * 137 % 400, v: 210 + i * 31 % 90 }));

function sprite(img, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) return g.drawImage(img, x, y);
  g.save(); g.translate(x + img.width, y); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore();
}
function shadow(x, y, w) { box(g, Math.round(x - w / 2), Math.round(y - 1), w, 2, '#1a102066'); }

function drawPerson(who, x, y, dir, frame, flip) {
  shadow(x, y, 12);
  sprite(art.people[who][dir][frame], x - 10, y - 28, flip);
}

function draw() {
  const cx = Math.round(cam.x), G = groundY - Math.round(lift);
  g.imageSmoothingEnabled = false;
  g.drawImage(sky, 0, -Math.round(lift));
  const moonX = Math.round(vw * .8), moonY = Math.max(4, groundY - 170) - Math.round(lift);
  for (const [i, w] of [6, 10, 12, 12, 10, 6].entries()) box(g, moonX - w / 2, moonY + i * 2, w, 2, '#fff1d6');
  box(g, moonX - 3, moonY + 3, 3, 2, '#e6cfb4'); box(g, moonX + 1, moonY + 7, 2, 2, '#e6cfb4');
  g.drawImage(art.skyline, Math.round(-cx * .2) - 30, G - 178);
  g.drawImage(art.ground, -cx, G);
  g.drawImage(art.street, -cx, G - SHOP_H);

  // string lights along the shops
  for (let x = 30; x < 556; x += 9) {
    const t = (x - 30) % 90 / 90, y = G - 73 + Math.round(Math.sin(t * Math.PI) * 5);
    box(g, x - cx, y - 1, 9, 1, '#2a2030');
    const on = calm || (Math.floor(clock * 1.5) + x / 9) % 4;
    box(g, x - cx + 3, y, 2, 3, on ? ['#ffe39a', '#ff9a7a', '#9ae0c8'][(x - 30) / 9 % 3] : '#7a5a5a');
  }

  // people and things, back to front
  const items = props.map(p => ({ y: p.y, go: () => { shadow(p.x - cx, G + p.y, p.r * 2); sprite(p.img, p.x - p.ox - cx, G + p.y - p.img.height + 1); } }));
  const idle = i => calm ? 0 : Math.floor(clock * 1.2 + i) % 2 * 2;
  for (const [i, who] of ['uncle', 'makcik'].entries()) {
    const s = spots[i], look = Math.abs(me.x - s.x) < 60 && Math.abs(me.x - s.x) > 12;
    items.push({ y: s.y, go: () => drawPerson(who, s.x - cx, G + s.y, look ? 'r' : 'd', idle(i), look && me.x < s.x) });
  }
  const c = spots[2];
  items.push({ y: c.y, go: () => { shadow(c.x - cx, G + c.y, 15); sprite(art.cat[clock < catAwake ? 1 : 0], c.x - 10 - cx, G + c.y - 12, me.x < c.x); } });
  items.push({ y: me.y, go: () => {
    drawPerson('you', me.x - cx, G + me.y, me.dir, me.moving ? Math.floor(me.walked / 7) % 4 : 0, me.flip);
    const hold = stage === 2 ? art.tin : drinkArt;
    if (hold && me.dir !== 'u') sprite(hold, me.x - cx + (me.flip ? -13 : 3), G + me.y - 13);
  } });
  items.sort((a, b) => a.y - b.y).forEach(i => i.go());

  // bouncing marker over whoever you need next
  const want = [0, 1, 0][stage];
  if (want !== undefined && mode === 'walk' && near !== spots[want]) {
    const s = spots[want], bob = calm ? 0 : Math.round(Math.sin(clock * 4) * 2);
    const mx = Math.max(8, Math.min(vw - 9, s.x - cx)), my = G + s.y - 42 + bob;
    [7, 5, 3, 1].forEach((w, i) => { box(g, Math.round(mx - w / 2 - 1), my + i * 2 - 1, w + 2, 3, OUT); });
    [7, 5, 3, 1].forEach((w, i) => { box(g, Math.round(mx - w / 2), my + i * 2, w, 2, '#ffc65c'); });
  }

  if (raining) {
    for (const d of drops) {
      const t = calm ? 0 : clock, y = (d.y + t * d.v) % (vh + 20) - 10, x = ((d.x - t * d.v * .22 - cx * .6) % vw + vw) % vw;
      g.fillStyle = '#b9c4e855';
      g.fillRect(x | 0, y | 0, 1, 4); g.fillRect((x | 0) - 1, (y | 0) + 4, 1, 3);
    }
    for (let i = 0; i < 26; i++) {
      const t = (calm ? .3 : clock * 1.6) + i * .37, n = Math.floor(t), p = t - n;
      const x = (i * 83 + n * 47) % WORLD_W - cx, y = G + 24 + (i * 29 + n * 13) % 80, w = 1 + Math.floor(p * 5);
      if (p < .8) { box(g, Math.round(x - w), y, 1, 1, '#a9b4de99'); box(g, Math.round(x + w), y, 1, 1, '#a9b4de99'); }
    }
  }
}

function placePrompt() {
  const el = $('prompt'), show = near && mode === 'walk';
  el.hidden = !show;
  if (!show) return;
  if (el.textContent !== near.label) el.textContent = near.label;
  const k = scale / dpr, w = el.offsetWidth;
  const x = Math.max(8, Math.min(innerWidth - w - 8, (near.x - cam.x) * k - w / 2));
  el.style.transform = `translate(${Math.round(x)}px, ${Math.round((groundY + near.y - near.h - 6) * k - el.offsetHeight)}px)`;
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now; clock += dt;
  if (mode === 'walk') walk(dt);
  if (mode === 'walk') findNear();
  cam.x = Math.max(0, Math.min(WORLD_W - vw, me.x - vw / 2));
  const room = mode === 'talk' ? Math.max(0, groundY + 40 - $('talk').offsetTop * dpr / scale) : 0;
  lift = calm ? room : lift + (room - lift) * Math.min(1, dt * 10);
  draw(); placePrompt();
  requestAnimationFrame(frame);
}

setStage(0);
$('go').focus();
requestAnimationFrame(frame);
}

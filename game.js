// Movement, talking, animals, weather and drawing. Sprites are in art.js, the map is in map.js.
{
const $ = id => document.getElementById(id);
const canvas = $('game'), view = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- The story: edit the words here ---------- */

const GOALS = [
  'Go inside Kedai Kopi on Lorong 8 and order a kopi from uncle',
  'Do uncle\'s shopping at Mak Cik\'s kedai runcit on Lorong 6',
  'Collect Mak Cik\'s fish from Pak Din at the end of the jetty',
  'Bring the fish to Mak Cik on Lorong 6',
  'Bring the susu pekat back to uncle in Kedai Kopi on Lorong 8',
  'Visit Nek Som in her house, at the far end of Lorong 6',
  'Make a bouquet for Nek Som at Kedai Bunga on Lorong 7',
  'Bring the bouquet to Nek Som at the far end of Lorong 6',
  'Find everything for the kuih talam in Nek Som\'s house',
  'Cook the kuih talam at Nek Som\'s stove',
  'Take the kuih talam to Pak Din at the end of the jetty',
  'Kak Melur at Kedai Bunga needs help. Go to Lorong 7',
  'Deliver the flowers',
  'Go back to Kak Melur at Kedai Bunga on Lorong 7',
  'Get a cake for Nek Som\'s tea from Kedai Kek on Lorong 6',
  'Take the cake to Nek Som at the far end of Lorong 6',
  'Find out why uncle missed the tea. Ask at Arked Lorong 8, next to Kedai Kopi',
  'Beat uncle\'s high score on any game at Arked Lorong 8',
  'Tell uncle about your score, in Kedai Kopi on Lorong 8',
  '', '',   // after the missions there are errands
];

// Where the story is up to when each mission ends, and the two stages after the last one
const MISSIONS = [[4, 'One kopi, please'], [10, 'Kuih talam for Nek Som'], [13, 'Flowers for everyone'], [15, 'Cake for Friday tea'], [18, 'Beat uncle\'s high score']], FREE = 19, ALL = 20;
const HOW = [
  'Order a kopi at Kedai Kopi, then run uncle\'s errand: shop at the runcit, fetch the fish from Pak Din and bring back the milk.',
  'Visit Nek Som, bring her a bouquet, find the ingredients, cook the kuih and take it to Pak Din on the jetty.',
  'Help Kak Melur at Kedai Bunga deliver her bouquets, then go back to her.',
  'Decorate a cake at Kedai Kek and take it to Nek Som.',
  'Find out at the arcade why uncle missed the tea, beat his score on any game, then tell him.',
];
// The missions card, opened from the badge
function showMissions() {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.append(text); return e; };
  const list = missionList(), n = list.filter(m => m.done).length, now = list.slice(0, MISSIONS.length).findIndex(m => !m.done);
  $('quest-count').textContent = n === list.length ? `All ${n} done. Orang lorong!` : `${n} of ${list.length} done`;
  $('quest-stars').replaceChildren(...list.map(m => el('span', m.done ? 'on' : '', '★')));
  $('missions').replaceChildren(...list.map((m, i) => {
    const li = el('li', m.done ? 'got' : i === now ? 'now' : m.locked ? 'locked' : ''), words = el('div'), title = el('h3', '', m.name), pic = missionIcon(i);
    pic.setAttribute('aria-hidden', 'true');
    title.append(el('small', '', m.done ? 'Done' : i === now ? 'Now' : m.locked ? `After mission ${i}` : 'Any time'));
    words.append(title, el('p', '', m.how));
    const note = m.done ? '' : i === now ? `Next: ${$('goal').textContent}` : m.note; if (note) words.append(el('p', 'note', note));
    li.append(pic, words); return li;
  }), ...stage >= FREE ? [el('li', 'extra', `Errands for the neighbours: ${errandsDone} done. There is always one more.`)] : []);
  openPanel('quest-book');
}
// Who you have met and who is left, opened from the badge. Take me there walks you to them.
const laneOf = room => { const d = DOORS.find(d => d.room === doorFor(room)); return placeName(d.x, d.y + 9); };
const foundAt = p => !p.room ? p.id === 'pakdin' ? 'At the end of the jetty' : p.pace ? `Out walking, near ${placeName(p.x, p.y)}` : placeName(p.x, p.y) : LANDS[p.room] ? `In ${LANDS[p.room].name}. Fly from the airport` : p.room === 'airport' ? 'At the airport. Take the teksi on Lorong 8' : p.room === 'arked' ? 'Arked Lorong 8' : p.room === 'arkedatas' ? 'Upstairs at Arked Lorong 8' : `${p.room === 'rumah' || p.room === 'atas' ? 'The big house' : rooms[p.room].name}, ${laneOf(p.room)}`;
function showNeighbours() {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.append(text); return e; }, left = crew.filter(p => !met.has(p.id)), done = crew.filter(p => met.has(p.id));
  // whoever is here comes first, and other countries last
  const far = p => (p.room || 'town') === here.id ? 0 : LANDS[p.room] ? 3 : p.room === 'airport' ? 2 : 1; left.sort((a, b) => far(a) - far(b) || foundAt(a).localeCompare(foundAt(b)));
  const row = (p, ok) => {
    const li = el('li', ok ? 'got' : ''), c = document.createElement('canvas'), words = el('div'), name = p.id === 'cat' ? 'Oyen the cat' : nameOf(p.id); c.width = 54; c.height = 46; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(faceFor(p.id, 0), 8, 0, 108, 92, 0, 0, 54, 46); c.setAttribute('aria-hidden', 'true');
    words.append(el('h4', '', name), el('p', '', foundAt(p))); li.append(c, words);
    if (ok) li.append(el('small', '', 'Met')); else if (abroad() ? p.room === here.id : !LANDS[p.room]) { const b = el('button', '', 'Go'); b.setAttribute('aria-label', `Walk to ${name}`); b.onclick = () => { closePanel(); seek = p; }; li.append(b); } return li;
  };
  $('folks-count').textContent = met.size >= ENOUGH ? `Mission done! You have met ${met.size} of all ${crew.length}.` : `${met.size} met. ${ENOUGH - met.size} more to finish the mission, and anyone counts.`;
  $('folks-list').replaceChildren(...left.length ? [el('li', 'head', `Not met yet (${left.length})`), ...left.map(p => row(p))] : [], ...done.length ? [el('li', 'head', `Met (${done.length})`), ...done.map(p => row(p, 1))] : []);
  openPanel('folks'); $('folks-list').scrollTop = 0;
}
// Five missions tell the story, in order. The rest can be done at any time.
let side = {}, cheered = new Set();   // side: your booth photo, and whether Nek Som has seen it
function missionList() {
  return [...MISSIONS.map(([last, name], i) => ({ name, how: HOW[i], done: stage > last, locked: i > 0 && stage <= MISSIONS[i - 1][0] })),
    { name: 'Say cheese', how: 'Take a photo in one of the photo booths upstairs at Arked Lorong 8, then show it to Nek Som in her house on Lorong 6.', note: side.snapped ? 'Photo taken. Now show Nek Som.' : '', done: !!side.cheese },
    { name: 'Hello, neighbour!', how: `Say hello to ${ENOUGH} people. Everybody counts: neighbours, shopkeepers and customers. Tap Neighbours at the top to see who is left and where they are.`, note: `${met.size} of ${ENOUGH} met`, done: met.size >= ENOUGH },
    ...Object.values(LANDS).map(L => ({ name: `Stamps of ${L.the || L.name}`, how: `Take the teksi on Lorong 8 to the airport and fly to ${L.the || L.name} with Kak Farah. Collect a passport stamp at each of the four landmarks.`, note: `${stamped(L)} of ${L.marks.length} stamps`, done: stamped(L) === L.marks.length }))];
}
// the badge by the goal, and a splash for anything newly finished
function checkMissions() {
  const list = missionList(), n = list.filter(m => m.done).length; $('quests').textContent = `Missions ${n}/${list.length}`;
  const fresh = list.filter(m => m.done && !cheered.has(m.name));
  fresh.forEach((m, i) => { cheered.add(m.name); const at = n - fresh.length + 1 + i; held.clear(); celebrate({ name: m.name, n: at, of: list.length, all: at === list.length }); });
}
async function showPhoto() {
  await say('Nek Som', 'What is that? A photo? Come, come, bring it closer. My glasses.');
  await say('Nek Som', 'Look at you! So happy. We only had one camera on this lorong, and Din always had his thumb on it.');
  await say('Nek Som', 'Keep it somewhere nice. One day you will be glad you did.', 'I will, Nek');
  side.cheese = true; setStage(stage);
}

const DRINKS = [
  { name: 'Kopi', note: 'with condensed milk', col: '#a5683c', reply: 'The classic. Thick, sweet, and thanks to you, it has milk.' },
  { name: 'Kopi O', note: 'black, with sugar', col: '#3a1c14', reply: 'Black with sugar. You carried that milk all the way here for me, and you order no milk?' },
  { name: 'Kopi C', note: 'evaporated milk and sugar', col: '#8a5230', reply: 'Evaporated milk, a bit lighter. You know your kopi.' },
  { name: 'Kopi O kosong', note: 'black, no sugar', col: '#24100c', reply: 'Kosong means empty. No milk, no sugar. Very brave.' },
];

async function talkUncle() {
  if (cart?.items.length) { await pay('Uncle'); if (stage > 0 && stage !== 4 && stage !== 18) return; }
  if (stage === 0) {
    await say('Uncle', 'Eh, come, come. Sit first. You want kopi?');
    await say('Uncle', 'Aiyo. No more susu pekat. No condensed milk, how to make kopi?');
    await say('Uncle', 'Help me, can? Go to the kedai runcit on Lorong 6, two streets up, and ask Mak Cik for one tin.');
    await say('Uncle', 'And since you are going, here is my shopping list. Take RM50, bring me the receipt, ya.', 'Take the list');
    setStage(1);
  } else if (stage < 4) {
    await say('Uncle', ['', 'Kedai runcit is on Lorong 6. Take the back lane and go up two streets. Yellow signboard.', 'Mak Cik sent you to the jetty? Aiyo, that woman. Go down to the sea, Pak Din is right at the end.', 'I can smell that fish from here. Quick, give it to Mak Cik on Lorong 6.'][stage]);
  } else if (stage === 4) {
    await say('Uncle', 'Wah, the susu pekat, and all my shopping! Okay, now I make for you. How do you want it?');
    const i = await ask('Uncle', 'Tell me the kopitiam way.', DRINKS);
    drink = DRINKS[i];
    drinkArt = bungkus(drink.col);
    await say('Uncle', drink.reply);
    await say('Uncle', 'Bungkus for you, so you can walk. This one on the house.', 'Terima kasih, uncle');
    setStage(5);
    showCard('end');
  } else if (stage === 16) {
    await say('Uncle', 'Tea? What tea? Aiyo, that was TODAY?');
    await say('Uncle', 'I was busy. Very busy. Don\'t go next door and ask Amir.');
  } else if (stage === 17) {
    await say('Uncle', 'Beat my score? Ha! You need strong fingers. Thirty years I have been stirring kopi.');
  } else if (stage === 18) {
    const [id, n] = topScore() || ['kapcai', CABINETS.kapcai.uncle + 10];
    await say('Uncle', 'Why are you smiling like that? What did you do?');
    await say('Uncle', `${n} on ${CABINETS[id].name}?! It took me three weeks to get ${CABINETS[id].uncle}! I told my wife I was fixing the drain!`);
    await say('Uncle', 'Okay, okay. I missed Som\'s birthday for a video game. I will bring her kopi every morning for one week. Two weeks.');
    await say('Uncle', 'This is for you. My lucky token. Don\'t put it in the machine. Hang it on your bag, let everybody see.', 'Terima kasih, uncle');
    winPrize('emas'); dress({ ...saved.look, charm: 'emas' }); setStage(FREE); showCard('arked');
  } else {
    await say('Uncle', stage >= FREE && who('uncle').said++ % 2 ? 'Tonight I am going for a new record. Don\'t tell Som.' : `How is the ${drink.name}? Come again tomorrow, ya.`);
  }
}

async function talkMakcik() {
  const missing = stillToBuy();
  if (stage !== 1 && needShop()) {
    if (!cart) return void await say('Mak Cik', `Shopping for ${nameOf(errand.from)}? So kind. Take a basket by the door, dik.`, 'Okay, Mak Cik');
    if (missing.length) return void await say('Mak Cik', `Let me see the list. Still missing: ${missing.join(', ')}.`, 'Keep looking');
    await pay('Mak Cik'); return void fetched();
  }
  if (stage !== 1 && cart?.items.length) { await pay('Mak Cik'); return; }
  if (stage === 0) {
    await say('Mak Cik', 'Looking for kopi? Not here, dik. Try the uncle in Kedai Kopi on Lorong 8. Red signboard, just walk in.');
  } else if (stage === 1) {
    if (!cart) {
      await say('Mak Cik', 'Susu pekat? Let me guess. Uncle ran out again.');
      return void await say('Mak Cik', 'And he gave you a list too! Take a basket by the door, dik. Fill it up, then come and pay.', 'Okay, Mak Cik');
    }
    if (missing.length) return void await say('Mak Cik', `Not finished yet, dik. Still missing: ${missing.join(', ')}.`, 'Keep looking');
    await pay('Mak Cik');
    await say('Mak Cik', 'All packed in one bag. Now, the susu pekat. I have one last tin.');
    await say('Mak Cik', 'But I can\'t leave the shop, and my ikan kembung is still with Pak Din.');
    await say('Mak Cik', 'You fetch my fish from the jetty, I give you the tin. Deal?', 'Deal');
    setStage(2);
  } else if (stage === 2) {
    await say('Mak Cik', 'Pak Din is at the end of the jetty. Go all the way down to the sea, dik.');
  } else if (stage === 3) {
    await say('Mak Cik', 'Amboi, so fresh! Asam pedas tonight.');
    await say('Mak Cik', 'Here, your tin. Tell uncle this goes on his tab. His very long tab.', 'Take the tin');
    setStage(4);
  } else if (stage === 4) {
    await say('Mak Cik', 'Quick, take it to him before he starts making kopi with ice cream.');
  } else {
    await say('Mak Cik', 'You got your kopi? Good. Come back for asam pedas.');
  }
}

async function talkPakdin() {
  if (stage > 14 && here === rooms.rumah) {
    await say('Pak Din', stage === 15 ? 'I came early. I am waiting for the cake. And for Som. Mostly for Som.' : 'Another slice? Don\'t tell her this is my third.');
  } else if (stage === 10) {
    await say('Pak Din', 'Kuih talam? (He opens the box and goes very quiet.)');
    await say('Pak Din', 'Only one person puts this much santan on top. We sold this at the school canteen in 1972. She told everybody mine was too salty.');
    const i = await ask('Pak Din', 'Who sent you?', [{ name: 'I promised not to say' }, { name: 'Nek Som. Obviously' }]);
    await say('Pak Din', i ? 'Ha! I knew it. She still ties the box the same way.' : 'You don\'t have to. She still ties the box the same way.');
    await say('Pak Din', 'Tell her I am coming for tea on Friday. I will even wear shoes.', 'I will tell her');
    setStage(11); showCard('talam');
  } else if (stage < 2) {
    await say('Pak Din', 'Shh. The fish are listening.');
    await say('Pak Din', 'Forty years I sit here. Best office in the world.', 'I believe you');
  } else if (stage === 2) {
    await say('Pak Din', 'Mak Cik\'s ikan kembung? Caught it this morning. It fought like a shark.');
    await say('Pak Din', 'Okay, it did not. Here, hold it with two hands. And watch out for that cat.', 'Take the fish');
    setStage(3);
  } else if (stage === 3) {
    await say('Pak Din', 'Still here? Fish waits for nobody. Lorong 6, go!');
  } else {
    await say('Pak Din', 'Sit, look at the water. See the small ones? They always swim together.');
  }
}

async function talkNeksom(p) {
  if (stage === 5) {
    await say('Nek Som', 'There you are! Uncle says you can find anything on this lorong.');
    await say('Nek Som', 'My old school friends are coming for tea. Fifty years I have known them, and look at my table. So empty!');
    await say('Nek Som', 'Get me a bouquet from Kedai Bunga on Lorong 7. ' + oneOfEach(want.wish) + ' The rest, you choose.');
    await say('Nek Som', 'Here is RM50. Make it pretty, ya.', 'Leave it to me');
    setStage(6);
  } else if (stage === 6) {
    await say('Nek Som', 'Kedai Bunga is on Lorong 7, the green signboard. ' + oneOfEach(want.wish) + ' And whatever else you like.');
  } else if (stage === 7) {
    await say('Nek Som', 'Wah. You made this yourself? The colours!');
    rooms.rumah.props.push({ img: vaseOf(gift), x: 190, y: 162, z: 20, vase: 1 }); play('drop');
    await say('Nek Som', 'I put it here on the coffee table, where nobody can miss it.');
    await say('Nek Som', 'Now, the kuih talam. My hands are slow already, so today you are my hands.');
    await say('Nek Som', 'Santan is in the fridge. Pandan grows in the pot by the front door. Flour and sugar are in the big jars, on the right side of the kitchen.', 'Okay, Nek');
    setStage(8);
  } else if (stage === 8) {
    await say('Nek Som', `Still missing: ${TALAM.filter(([n]) => !kit.some(k => k.name === n)).map(([n]) => n.toLowerCase()).join(', ')}. Fridge, front door, big jars.`, 'Keep looking');
  } else if (stage === 9) {
    await say('Nek Som', 'Everything is here? Then come to the stove. I will tell you when.');
  } else if (stage === 10) {
    await say('Nek Som', 'Pak Din is at the end of the jetty. Go before it gets cold. The kuih, I mean.');
  } else if (stage === 15) {
    treat = null;
    await say('Nek Som', 'A cake! Put it on the table. Careful, careful! Wah, so pretty.');
    rooms.rumah.props.push({ img: littleCake(feast), x: 352, y: 283, z: 60, vase: 1 }); play('drop');
    await say('Pak Din', 'I am early. I brought fish. And I wore shoes.');
    await say('Nek Som', 'I can see that. They are on the wrong feet.');
    await say('Pak Din', '(He lights the candle, very seriously.) Happy birthday, Som.');
    await say('Nek Som', 'Fifty years, and he still remembers. Hmph. (She is smiling so much.) You, sit! You get the biggest slice.', 'Happy birthday, Nek!');
    await say('Nek Som', 'But where is uncle? He promised to come. He is always at that new arcade, next to his own shop. At his age!', 'I will find out');
    setStage(16); showCard('kek');
  } else if (stage > 10 && stage < 14 && p.said % 3 === 0) {
    p.said++; await say('Nek Som', 'He is coming on Friday? In shoes? Hmph. (She is already looking for the good cups.)', 'Bye bye, Nek');
  } else await chat(p);
}
// On Friday Pak Din leaves the jetty and comes to tea
function moveDin(home) {
  const d = who('pakdin'), folk = rooms.rumah.folk; if (home === (d.room === 'rumah')) return;
  if (home) { Object.assign(d, { x: 300, y: 262, room: 'rumah' }); folk.push(d); } else { Object.assign(d, { x: 972, y: 1294 }); delete d.room; folk.splice(folk.indexOf(d), 1); }
  gather();
}

// Abang Amir sells the tokens. The first three are free.
async function talkAmir(p) {
  if (!greeted) { greeted = true; await say('Abang Amir', 'New face! Welcome to Arked Lorong 8. First-timers get three tokens for free.', 'Thank you!'); addTokens(3); if (stage !== 16) return; }
  if (stage === 16) {
    await say('Abang Amir', 'Uncle from next door? He comes every night after closing time. "Just one game," he says. Then it is 2 a.m.');
    await say('Abang Amir', 'Look at the machines. Every high score says UNCLE. Nobody has beaten him, not even the kids.');
    if (topScore()) { await say('Abang Amir', 'Wait. That new score at the top. That is YOU? You have to tell him. Please. I want to see his face.', 'With pleasure'); return setStage(18); }
    await say('Abang Amir', 'If somebody beats him, maybe he will go home. Any game with a score, you choose. Here, five tokens. On the house.', 'Leave it to me'); addTokens(5); return setStage(17);
  }
  if (stage === 17 && !tokens) { await say('Abang Amir', 'Finished already? Take five more. I really want to see this.', 'One more try'); return addTokens(5); }
  if (p.said++ % 2 === 0 || !tokens) {
    const i = await ask('Abang Amir', `You have ${tokens} ${tokens === 1 ? 'token' : 'tokens'}. Want some more?`, [{ name: '5 tokens', note: 'RM5' }, { name: '12 tokens', note: 'RM10' }, { name: 'No, thanks', note: 'just looking' }]);
    if (i < 2) { addTokens(i ? 12 : 5); await say('Abang Amir', i ? 'Twelve! Somebody is serious today.' : 'Five tokens. Good luck, and don\'t kick the machine.', 'Thanks!'); }
  } else await say('Abang Amir', AMIR[(p.said >> 1) % AMIR.length], 'Bye bye');
}
const AMIR = ['Three new games this week! I carried the machines in myself. My back is also new now.', 'Hoki Angin? Win against Xin Yi first, then Kavin, then me, then uncle. Uncle cheats with his eyebrows.', 'For Teh Tarik, don\'t watch the cup on top. Watch where the tea is landing.', 'Lompat Longkang gets faster and faster. Hold the button for a big jump, tap it for a small one. And Oyen does not move for anybody.', 'Tip for the claw: wait until it stops swinging. Everybody rushes.', 'Teh ais in Kapten Kapcai gives you double shots. In real life it only makes you want more teh ais.', 'In Susun Kuih, burnt kuih only go away if you clear something beside them. Same as my oven at home.'];

async function talkZul(p) {
  if (cart?.items.length) {
    const made = cart.items.some(i => i.cake); await pay('Abang Zul');
    if (stage === 14 && made) { feast = cake; await say('Abang Zul', 'Tell her happy birthday from me. She thinks nobody knows. Everybody knows.', 'I will'); moveDin(true); setStage(15); }
    if (made && needCake()) fetched(cake); if (made) cake = null; return;
  }
  if (stage === 14) {
    await say('Abang Zul', 'For Nek Som\'s tea? She has called me three times already.');
    await say('Abang Zul', 'The sponge is ready, but my helper is busy "checking the donuts". So today, you decorate!');
    await say('Abang Zul', `She wants a ${cakeWords(want.cake)}. Everything else, up to you. The table is over there.`, 'Best mission so far');
  } else await chat(p);
}

async function talkMelur(p) {
  if (cart?.items.length) {
    await pay('Kak Melur');
    if (stage === 6) { gift = bunch; await say('Kak Melur', 'For Nek Som? She will cry a little. Don\'t tell her I said so.', 'Off I go'); setStage(7); }
    if (needFlowers()) { await say('Kak Melur', `For ${nameOf(errand.to)}? Hold it the right way up, ya.`, 'I will'); fetched(bunch); }
    bunch = null; return;
  }
  if (stage === 6) {
    await say('Kak Melur', 'A bouquet for Nek Som? She already called me. ' + oneOfEach(want.wish) + ' Next year it will be something else.');
    await say('Kak Melur', 'Pick them from the flower wall. Add anything else you like, then choose the paper and the ribbon.', 'Fun!');
  } else if (stage === 11) {
    await say('Kak Melur', 'You came! Three orders, and I only have two hands.');
    await say('Kak Melur', want.post.map(p => `${cap1(MANY[p.main])} for ${nameOf(p.id)}, ${whereIs(p.id)}.`).join(' '));
    await say('Kak Melur', 'Every one has a card. No peeking!', 'I will not peek');
    given.clear(); for (const k in carried) delete carried[k]; setStage(12);
  } else if (stage === 12) {
    await say('Kak Melur', `Still to go: ${undelivered().map(nameOf).join(', ')}. Hold them the right way up, ya.`);
  } else if (stage === 13) {
    await say('Kak Melur', 'All three? Already? You are faster than Arif, and he has a motorbike.');
    await say('Kak Melur', 'I made you something. It is a flower pin, for your scarf. Or your hair, or anywhere.', 'It is so pretty!');
    remember({ pinned: 1 }); dress({ ...saved.look, pin: saved.look.pin || '#f27a9c' }); play('done');
    await say('Kak Melur', 'You can change the colour in your wardrobe, under Extras.', 'Thank you, kak');
    await say('Kak Melur', 'Oh! Nek Som\'s tea is today, and she forgot the cake. She left RM50 with me. Can you go to Kedai Kek on Lorong 6?', 'On my way');
    setStage(14); showCard('bunga');
  } else await chat(p);
}

// Handing over one of Kak Melur's orders. The words are in CARDS, in orders.js.
const undelivered = () => want.post.map(p => p.id).filter(id => !given.has(id));
async function handOver(id) {
  if (stage !== 12 || cart?.items.length || !undelivered().includes(id)) return false;
  const { main } = want.post.find(p => p.id === id), name = nameOf(id), [a, card, c] = CARDS[id].map(t => t.replace(/^FLOWERS/, cap1(MANY[main])).replace('FLOWERS', MANY[main]));
  await say(name, a, 'Give the flowers'); given.add(id); who(id).holds = bouquetFor(id); play('pick'); showGoal();
  await say('Card', card); await say(name, c, 'Bye bye');
  if (!undelivered().length) setStage(13);
  return true;
}
const carried = {}, bouquetFor = id => carried[id] ||= handBunch(want.post.find(p => p.id === id)?.bunch || readyBunch('matahari'));

/* What people want right now. want is for the missions, and errand is for afterwards. */
let want = newWants(), errand = null, errandsDone = 0;
const nameOf = id => FULL[id] || { pakdin: 'Pak Din', raju: 'Uncle Raju', cat: 'Oyen' }[id] || who(id).name;
const whereIs = id => { const p = who(id); return p.room ? 'in ' + (p.room === 'rumah' ? 'the big house on Lorong 6' : rooms[p.room].name) : { pakdin: 'at the end of the jetty', raju: 'at the park' }[id] || 'out walking'; };
const oneOfEach = l => l.map(k => `One ${FLOWERS[k].name.toLowerCase()}.`).join(' '), cakeWords = c => `${SPONGE[c.sponge][0]} cake with ${inWords(c.tops.filter(k => k !== 'lilin').map(k => TOPS[k].name.toLowerCase()))}, and one candle`;
const doing = kind => stage >= FREE && errand?.kind === kind && errand.step === 1;
const needShop = () => stage === 1 ? want.shop : doing('shop') ? errand.want : null, needFlowers = () => stage === 6 ? want.wish : doing('bunga') ? errand.want : null, needCake = () => stage === 14 ? want.cake : doing('kek') ? errand.want : null;
const asker = () => stage === 1 ? 'Uncle' : stage < FREE ? 'Nek Som' : nameOf(errand.from), stillToBuy = () => (needShop() || []).filter(n => !cart?.items.some(i => i.name === n));
function fetched(got) { errand.step = 2; if (got) errand.got = got; play('done'); showGoal(); showBag(); saveGame(); }
// Somebody always needs a hand. Everybody asks for something else, and it is never the same list twice.
async function errandTalk(p) {
  if (stage < FREE || !errand || cart?.items.length) return false; const E = ERRANDS[errand.kind], name = nameOf(p.id), other = id => t => t.replace(/NAME/g, nameOf(id));
  if (errand.step === 0 && errand.from === p.id) {
    const i = await ask(name, other(errand.to)(E.ask[errand.line]), [{ name: 'Leave it to me', note: 'three tokens' }, { name: 'Maybe later', note: 'somebody else will ask' }]);
    if (i) { errand = newErrand(errand); showGoal(); await say(name, 'No problem. Another time, ya.', 'Bye bye'); return true; }
    await say(name, errand.kind === 'shop' ? `Here is the list: ${errand.want.join(', ')}. Kedai Runcit is on Lorong 6.` : errand.kind === 'bunga' ? `${oneOfEach(errand.want)} The rest, you choose. Kak Melur has everything, on Lorong 7.` : `A ${cakeWords(errand.want)}. You can make it at Kedai Kek, on Lorong 6.`, 'On my way');
    errand.step = 1; showGoal(); saveGame(); return true;
  }
  if (errand.step === 2 && errand.to === p.id) {
    treat = null; const e = errand; if (e.kind === 'bunga') p.holds = handBunch(e.got); play('pick');
    await say(name, other(e.from)(E.thanks[e.line])); if (e.kind === 'kek') { play('done'); await say(name, '(You sing the birthday song together. Oyen joins in from outside.)'); }
    await say(name, `And this is for you. Three tokens for the arcade${e.from === p.id ? '' : `, ${nameOf(e.from)} left them with me`}.`, 'Thank you!');
    errandsDone++; errand = newErrand(e); addTokens(3); showGoal(); news(`Errand done! ${errandsDone} so far`); return true;
  }
  return false;
}

async function talkRaju() {
  await say('Uncle Raju', ['Ais krim, ais krim! Rain or shine, I am here.', 'Sirap, coklat or pandan? Trick question. Take all three.', 'Go over the red bridge. If you stand still, the koi come and look at you.'][rajuSaid++ % 3], 'Thank you, uncle');
}
let rajuSaid = 0;

async function patCat() {
  catAwake = clock + 60;
  await say('Oyen', stage === 3 ? 'MEOW. (He has noticed the fish. He has never loved anyone more.)' : stage > 4 ? 'Meow. (He looks at your kopi, then at you.)' : 'Meow. (He allows one pat.)', stage === 3 ? 'Back away slowly' : 'Pat him');
  if (stage !== 3) loveCat(who('cat')); catAwake = clock + 4.5;
}
// A pat gets you a purr, a little meow and some hearts
let loved = null;
function loveCat(c) { play('purr'); loved = { c, at: clock }; }
function drawHearts(cx, cy) {
  if (!loved || clock - loved.at > 4.5) return; for (let i = 0; i < 6; i++) { const t = (clock - loved.at) * .55 - i * .3; if (t < 0 || t > 1) continue; const x = Math.round(loved.c.x - cx + [-9, 6, -2, 11, -13, 2][i] + (calm ? 0 : Math.sin(t * 7 + i) * 3)), y = Math.round(loved.c.y - cy - 34 - t * 26); g.globalAlpha = Math.min(1, (1 - t) * 2.4); for (const [a, b, w, h, k] of [[0, 1, 9, 5, OUT], [1, 0, 3, 8, OUT], [5, 0, 3, 8, OUT], [2, 5, 5, 3, OUT], [3, 7, 3, 2, OUT], [1, 1, 3, 4, '#f0607a'], [5, 1, 3, 4, '#f0607a'], [1, 2, 7, 3, '#f0607a'], [2, 5, 5, 1, '#f0607a'], [3, 6, 3, 1, '#f0607a'], [4, 7, 1, 1, '#f0607a'], [2, 2, 1, 1, '#ffffff']]) box(g, x + a - 4, y + b, w, h, k); } g.globalAlpha = 1;
}

// What each neighbour says to you. They go through their lines in order, then start again.
const CHATS = {
  pakmat: ['Assalamualaikum, dik. Taking a walk? Good, good for the heart.', 'I have lived on Lorong 7 for forty years. The roti canai got smaller, the price got bigger.', 'If you see Oyen, tell him I still have his fish.'],
  ahma:   ['You eat already or not? So thin! Go and eat.', 'I walk three rounds every day. The doctor is very impressed with me.', 'That uncle still owes me one kopi, you know. Since 1998.'],
  devi:   ['Hello, dear! I like your red shirt. Very festive.', 'I am picking up my blouse from the tailor on Lorong 6. She said tomorrow. She always says tomorrow.', 'Get flowers from Kedai Bunga before they close. The jasmine smells so good.'],
  arif:   ['Sorry, sorry! Three orders and the app says I am already late.', 'Someone at the jetty ordered ikan bakar. They are sitting beside the sea!', 'My bike is somewhere here. It is red. Everybody\'s bike is red.'],
  mei:    ['Oh, hi! I am waiting for my laundry. Forty minutes left.', 'The bookshop on Lorong 6 has a whole shelf of comics. Don\'t tell my mum.', 'Nice spectacles! I need new ones too.'],
  danial: ['Kakak! Did you see my ball? It is on the padang. I am just resting.', 'My mak said use an umbrella. But rain is free shower!', 'When I grow up I want to be a goalkeeper. Or a cat.'],
  pakabu: ['The paper says rain until Friday. The paper also said that last Friday.', 'This table is mine since 1987. Uncle never put my name on it, but everybody knows.', 'Uncle\'s kopi is so thick, your spoon can stand up by itself.'],
  aina:   ['Welcome! Read as long as you like. Nobody here has ever been chased out.', 'Mei comes after school and reads comics behind the big shelf. She thinks I don\'t know.', 'I started with one shelf. Now I have to climb a ladder to find my own books.'],
  neksom: ['Come in, come in! Shoes on the rack, ya. You want tea?', 'My late husband made that sofa. It squeaks, but I would never change it.', 'There is kuih under the cover on the table. Take two. I am not counting. I am counting a little.'],
  lim:    ['Shh. Three moves and he is finished. He has been finished since Tuesday.', 'Loser pays for the kopi. I have not paid since March.'],
  muthu:  ['I let him win. It keeps him happy.', 'You see that move? No? Good, he also did not see it.'],
  hana:   ['We are studying. The toast is part of the studying.', 'Exam next week. Kopi now, panic later.'],
  sofea:  ['She has read the same page for one hour. I am timing it.', 'The table near the door has the best view. You can sit there, it is free!'],
  razak:  ['Working from kopitiam. Best office, free gossip.', 'My boss thinks that is the sound of a meeting room. It is Uncle Lim shouting about dam.'],
  faiz:   ['Sit anywhere, kak! I will come and take your order.', 'I can carry six cups. Seven, if nobody talks to me.'],
  irfan:  ['I am at the good part. The chicken is about to move in.', 'Kak Aina says I can live here if I sweep the floor.'],
  zati:   ['I came for one onion. Look at my basket.', 'Mak Cik knows what I need before I do. It is a little bit scary.'],
  johan:  ['I have two ringgit. This is the most important decision of my life.', 'Chocolate coins or ais gem? You choose. No, wait, I choose.'],
  farid:  ['Morning! Or evening! I lost count of my rounds.', 'I teach PJ. Today I am teaching myself not to stop at the cendol stall.', 'Run to the end of the jetty and back. Best view, free of charge.'],
  melur:  ['Welcome to Kedai Bunga! Take what you like from the wall and make your own bouquet.', 'My name means jasmine. My mother had a plan, and it worked.', 'Bunga raya is the national flower, but it only lasts one day. So enjoy it today.'],
  zul:    ['Welcome, welcome! Everything here is fresh. Even me, I just had a shower.', 'People see the beard and expect rock music. No, no. Buttercream.', 'The secret is to wait until the cake is cool. Nobody waits. That is why nobody\'s cake is nice.'],
  zaki:   ['New machines! Not ready yet, dik. I am still looking for one screw. It is very small and very important.', 'Don\'t lift the sheets. Okay, you can peek a bit.', 'The photo booths are working. I tested all five. My mother has all the pictures.'],
  kavin:  ['Shh! Match point. It has been match point for twenty minutes.', 'Loser buys ais krim. I am very full of ais krim.'],
  xinyi:  ['He always looks at the puck. I look at his face. That is my secret.', 'I won the ghost from the claw machine! It took me nine tokens.'],
  jia:    ['I told myself one slice only. That was three slices ago.', 'I came to buy a cake for the office. The office can have the box.'],
  haikal: ['I am checking the donuts. It is a very important job.', 'If I look at it long enough, maybe it will become mine.'],
  syafiq: ['First anniversary. She said "don\'t get me anything". That is a trap, right?', 'Roses or tulips? Roses. No, tulips. Kak, please choose for me.'],
  alya:   ['I want one flower for my teacher. One only. It must be the best one.', 'This one has a small ant on it. It is his house. I will take another one.'],
  lina:   ['Hi, dik! I moved into the yellow house by the sea last month.', 'My zinc roof is so loud when it rains. But I sleep like a baby.', 'The chickens in the kampung? Not mine. I think they pay rent, though.'],
};
const FULL = { pakmat: 'Pak Mat', ahma: 'Ah Ma', devi: 'Aunty Devi', arif: 'Arif', mei: 'Mei', danial: 'Danial', farid: 'Cikgu Farid', lina: 'Kak Lina' };

// Things you can look at indoors. They also go through their lines in order.
const THINGS = {
  covered:  ['Coming soon', ['You lift one corner. A blinking light, a joystick, and a sticky note that says "not yet".', 'Something under here goes beep. You put the sheet back very quickly.', 'A new game is sleeping under this one. Abang Zaki says soon.', 'You find a screw on the floor. It looks very small and very important.'], 'Can\'t wait'],
  menu:     ['Menu', ['Kopi, teh, cendol, roti, kaya, telur. Prices last changed in 2009. Someone has drawn a smiley face next to the kaya.'], 'Good to know'],
  machine:  ['Coffee machine', ['Shiny, orange, and very loud. Uncle still makes the best kopi with his old cloth sock.', 'It hisses at you. Uncle says that means it likes you.'], 'Smells so good'],
  ready:    ['Ready-made bouquets', ['Five little bouquets, wrapped and ready. Or you can make your own at the flower wall.', 'One has a card that says "Sorry about the cat". You would like to know more.'], 'So sweet'],
  cactus:   ['Plant stand', ['Tiny cactus, tiny pots. One of them has a flower for a hat.', 'You touch a cactus, very gently. It is still a cactus.'], 'Ouch'],
  cooler:   ['Flower fridge', ['Roses, lilies, tulips and orchids, keeping cool. Best spot in the shop on a hot day.', 'A bottle of sirap is hiding behind the tulips. Kak Melur\'s, probably.'], 'So fresh'],
  pandan:   ['Pandan', ['It smells like every kuih you ever loved.', 'Nek Som waters it with leftover rice water. That is the secret.'], 'Mmm'],
  jars:     ['Big jars', ['One is flour, one is sugar. Neither has a label. Nek Som says you should just know.'], 'Close the lid'],
  stove:    ['Stove', ['The kettle is humming. It has been on that stove longer than you have been alive.'], 'Leave it'],
  newbooks: ['New arrivals', ['A stack of cookbooks, a stack of comics, and a poetry book with a Post-it: "Read this one first. Aina."'], 'Nice'],
  ride:     ['Little boat', ['RM1 for one minute. The sign says "Under 12 only". You look around. You think about it.', 'It rocks by itself, very slowly. The captain has seen everything.'], 'Ahoy'],
  tower:    ['Three floors of cake', ['For display only. You poke it. It is made of plaster. Your finger hurts now.', 'Somebody has already taken a bite. There are tooth marks. In plaster.'], 'Poor person'],
  oven:     ['Oven', ['Butter, vanilla, and a little bit of burnt sugar. If this was a perfume, you would buy it.', 'Ding! Something is ready. Abang Zul does not even look up. He just knows.'], 'Mmm'],
  kuih:     ['Tudung saji', ['Kuih lapis! You take one and peel it layer by layer, the correct way.', 'You take a second one. Nek Som smiles and pretends to look at the TV.', 'You reach for a third. Nek Som coughs.'], 'Put the cover back'],
  album:    ['Photo album', ['Black and white weddings, birthday cakes, a very small Nek Som on a very big bicycle.', 'One photo is of the jetty. The young man holding the fish looks a lot like Pak Din.'], 'Close it gently'],
  sea:      ['Window', ['You can see the whole jetty from here. Pak Din has not moved.', 'A seagull lands outside, looks at you, and leaves.'], 'So pretty'],
  sewing:   ['Sewing machine', ['Half a baju kurung, in your size. You decide not to say anything.'], 'Smile'],
  comel:    ['Comel', ['Prrr. (She is Oyen\'s sister. She does not talk about him.)', 'Prrr. (She rolls over. It might be a trap.)', 'Prrr. (She knows she is not allowed on the counter. She does not care.)'], 'Pat her'],
};
// Five more minutes: a nap upstairs takes you from day to sunset, to night, to morning
async function nap() {
  await say('Bed', 'Every square of the quilt is from an old baju. So soft. Just five minutes...', 'Take a nap');
  $('talk').hidden = true; play('sleep');
  if (calm) toggleNight(); else await new Promise(done => { mode = 'door'; fade = { t: 0, swap: toggleNight, done }; });
  await say('Bed', { sunset: 'You wake up and the whole room is orange. That was not five minutes.', night: 'You wake up and it is already dark. That was definitely not five minutes.', day: 'Good morning! The whole house smells like nasi lemak.' }[skyNow()], 'Get up');
}
const looked = {};
async function lookAt(id) {
  // things for the kuih talam go on your tray
  const need = stage === 8 ? TALAM.filter(([n, at]) => at === id && !kit.some(k => k.name === n)) : [];
  if (need.length) { need.forEach(([n]) => takeForKuih(n)); await say(THINGS[id][0], id === 'jars' ? 'Two scoops of flour and two scoops of sugar. A little goes on your sleeve.' : 'You cut a few long leaves. Your hands smell amazing now.', 'Got it'); return ready(); }
  const [name, lines, reply] = THINGS[id];
  if (id === 'comel') comelAwake = clock + 60;
  await say(name, lines[(looked[id] = (looked[id] || 0) + 1, looked[id] - 1) % lines.length], reply);
  if (id === 'comel') { loveCat(stops.find(s => s.id === 'comel')); comelAwake = clock + 4.5; }
}
const takeForKuih = n => { kit.push({ name: n, pic: KIT[n]() }); bagAt = calm ? 1 : 0; play('pick'); showGoal(); };
async function ready() { if (stage === 8 && kit.length === TALAM.length) { await say('Nek Som', 'That is everything! Come, come. To the stove.', 'Coming, Nek'); setStage(9); } }
let comelAwake = 0;

// What neighbours say when they bump into each other: the first one speaks, the second replies.
const BUMPS = {
  'pakmat+ahma':  [['Ah Ma! Still walking?', 'Third round already!'], ['Slippery, careful.', 'You be careful!']],
  'pakmat+devi':  [['Devi, apa khabar?', 'Khabar baik, Pak Mat!']],
  'pakmat+arif':  [['Slow down, Arif!', 'Sorry, Pak Mat!']],
  'pakmat+mei':   [['Home before ten, Mei.', 'Yes, Pak Mat...']],
  'pakmat+danial':[['Danial, homework?', 'Um. Almost!']],
  'pakmat+farid': [['Cikgu, still running?', 'Two more rounds!']],
  'pakmat+lina':  [['How is the new house?', 'So breezy, Pak Mat!']],
  'ahma+devi':    [['Wah, new saree?', 'From the sale, Ah Ma!']],
  'ahma+arif':    [['Boy, eat already?', 'After this one, Ah Ma!']],
  'ahma+mei':     [['Ah girl, so thin!', 'Ah Ma, I just ate!']],
  'ahma+danial':  [['Don\'t run!', 'I\'m walking fast!']],
  'ahma+farid':   [['I walk faster than you.', 'I believe it, Ah Ma!']],
  'ahma+lina':    [['I bring you soup later.', 'Ah Ma, you\'re the best!']],
  'devi+arif':    [['Is that my tosai?', 'Two minutes, Aunty!']],
  'devi+mei':     [['Tell your mum I said hi.', 'Okay, Aunty Devi!']],
  'devi+danial':  [['Where is your umbrella?', 'It\'s a secret!']],
  'devi+farid':   [['Cikgu, my son did his homework?', 'He said the cat ate it.']],
  'devi+lina':    [['Come for tea on Sunday!', 'I\'ll bring kuih!']],
  'arif+mei':     [['Did you order kopi?', 'Not me!']],
  'arif+danial':  [['Eh, watch out!', 'Can I ride your bike?']],
  'arif+farid':   [['Race you, Cikgu!', 'You have a motorbike!']],
  'arif+lina':    [['Delivery for Kak Lina?', 'Finally! I\'m starving.']],
  'mei+danial':   [['Your ball hit my window.', 'It was the cat!']],
  'mei+farid':    [['Hi, Cikgu!', 'Mei! PJ kit tomorrow.']],
  'mei+lina':     [['Kak, your chickens are out!', 'They\'re not mine!']],
  'danial+farid': [['Cikgu! Watch me kick!', 'Aim at the goal this time.']],
  'danial+lina':  [['Kak, got kuih?', 'Only if you wash your hands.']],
  'farid+lina':   [['Join me for a run?', 'I\'ll cheer from here!']],
};

/* ---------- State ---------- */

furnish();
const town = groundArt();
buildWalls();
LOOKS.you = wear(saved.look = safeLook(saved.look)); FACES.you = LOOKS.you.face;
const art = makeArt();
// Put on whatever you picked in the wardrobe
function dress(look, lent) {
  // a look the game picked for you is only for this visit, so it never replaces the one you made yourself
  if (lent) { ownLook ||= saved.look; saved.look = look; } else { ownLook = null; remember({ look, bodies: { ...saved.bodies, [look.body]: look } }); }
  LOOKS.you = wear(look); FACES.you = LOOKS.you.face; art.people.you = frames(LOOKS.you); for (const k of [0, 1, 2]) delete faceCache['you' + k];
  art.seat.you = [seated(LOOKS.you, 0), seated(LOOKS.you, 1)]; art.brolly.you = [umbrella(look.brolly, 0), umbrella(look.brolly, 1)];
}
dress(saved.look);
const rooms = makeRooms();
// The place you are in right now: the town, or one of the rooms
const TOWN = { id: 'town', w: WORLD_W, h: WORLD_H, walls: WALLS, mw: MW, mh: MH };
let here = TOWN, cameIn = null, fade = null;

let stage = 0, drink = null, drinkArt = null, treat = null, catAwake = 0;
let cake = null, feast = null, onAir = 0;   // the cake on the table, the one for the tea, and what is on Nek Som's TV
let bunch = null, gift = null, kit = [], pan = null;   // the bouquet you are making, the one for Nek Som, what you found for the kuih, and what is cooking
const given = new Set();           // whose flowers you have delivered
let mode = 'card';                 // 'card', 'walk' or 'talk'
let newFace = false;               // your very first visit: you get a surprise look, and the wardrobe opens so you can change it
let raining = true, brolly = 1, night = false, dusk = false, dark = 0, glowing = 0, clock = 0, last = 0, near = null;
let seek = null;                   // somebody you asked to be taken to
let path = [], goalPerson = null;  // set when you tap to walk
const met = new Set();
const START = { x: 420, y: 716 };
const me = { id: 'you', get h() { return LOOKS.you.small ? 33 : 37; }, ...START, dir: 'd', flip: false, walked: 0, moving: false };

// People who stay in one place
const fixed = [
  { id: 'pakdin', x: 972, y: 1294, h: 40, label: 'Talk to Pak Din',   run: talkPakdin },
  { id: 'raju',   x: 1642, y: 536, h: 40, label: 'Talk to Uncle Raju', run: talkRaju },
  { id: 'cat',    x: 886, y: 1298, h: 22, label: 'Pat Oyen',          run: patCat },
];
// Neighbours who wander between the points in map.js. pace is their speed.
const walkers = [
  { id: 'pakmat', at: '12', to: '02', pace: 26, off: 3, start: .56 },
  { id: 'ahma',   at: '02', to: '12', pace: 22, off: 9, start: .22 },
  { id: 'devi',   at: '00', to: '10', pace: 27, off: 0, start: .5 },
  { id: 'arif',   at: '22', to: 'south', pace: 60, off: -5 },
  { id: 'mei',    at: '21', to: 'pLeft', pace: 30, off: 8 },
  { id: 'danial', at: '11', to: '21', pace: 46, off: -6, start: .4 },
  { id: 'farid',  at: '13', to: 'pier', pace: 66, off: 6 },
  { id: 'lina',   at: '03', to: '13', pace: 28, off: 0, start: .5 },
].map((w, i) => {
  const from = crossing(w.at, w.off), to = crossing(w.to, w.off), s = w.start || 0;
  return { ...w, x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s, h: w.id === 'danial' ? 33 : w.id === 'pakmat' || w.id === 'arif' ? 40 : 37, dir: 'r', flip: false, walked: 0, moving: false,
    label: 'Talk to ' + FULL[w.id], said: 0, ignoreMe: 0, busy: 0, seed: i * 7 + 3, run: () => talkWalker(w.id) };
});
function crossing(name, off) { return { x: NODES[name][0] + off * .7, y: NODES[name][1] + off }; }

async function talkWalker(id) {
  const w = walkers.find(w => w.id === id);
  await say(FULL[id], CHATS[id][w.said++ % CHATS[id].length], 'Bye bye');
}
const folk = Object.values(rooms).flatMap(r => r.folk.map(f => Object.assign(f, { room: r.id, label: 'Talk to ' + f.name, said: 0, run: { uncle: talkUncle, makcik: talkMakcik, neksom: () => talkNeksom(f), melur: () => talkMelur(f), amir: () => talkAmir(f), zul: () => talkZul(f), }[f.id] || (() => chat(f)) })));
async function chat(p) { await say(p.name, CHATS[p.id][p.said++ % CHATS[p.id].length], 'Bye bye'); }
const crew = [...folk, ...fixed, ...walkers], ENOUGH = 19;   // everybody you say hello to counts, and nineteen of them finish the mission
// Doors, exits and things to look at. You can use them, but they aren't neighbours.
const stops = [
  ...DOORS.map(d => ({ ...d, room: 'town', leads: d.room, spot: { x: d.x, y: d.y + 9 } })),
  ...Object.values(rooms).filter(r => r.stairs).map(r => ({ ...r.stairs, room: r.id, stairs: 1 })),
  ...Object.values(rooms).flatMap(r => [...!r.exit ? [] : [{ room: r.id, leads: 'town', x: r.exit.x, y: r.exit.y, h: -34, label: 'Go outside', spot: { x: r.exit.x, y: r.exit.y - 14 } }], ...r.things.map(t => ({ ...t, room: r.id, thing: 1, run: () => ABROAD[t.id] ? ABROAD[t.id](t) : ZOOMS[t.id] || t.id === 'table' ? closeUp(t) : t.id === 'nap' ? nap() : t.id === 'wardrobe' ? openPanel('look') : t.id === 'basket' ? useBasket() : t.id === 'stove' && stage === 9 ? cookWith(t) : lookAt(t.id) }))]),
];
let crowd = [], spots = [];
function gather() { here.lazy?.(); here.lazy = null; crowd = crew.filter(p => (p.room || 'town') === here.id); spots = [...crowd, ...stops.filter(p => p.room === here.id)]; }
gather();
for (const f of fixed) block(f.x - 5, f.y - 4, 10, 5);
buildWalls();

// While you shop, the goal follows what you still need
function showGoal() {
  const list = needShop(), left = stillToBuy().length; let text = GOALS[stage];
  if (errand && stage >= FREE) { const by = nameOf(errand.from), to = nameOf(errand.to); text = errand.step === 0 ? `${by} needs a hand, ${whereIs(errand.from)}` : errand.step === 1 ? { shop: `Shop for ${by} at Kedai Runcit on Lorong 6`, bunga: `Make a bouquet for ${to} at Kedai Bunga on Lorong 7`, kek: `Make a cake for ${to} at Kedai Kek on Lorong 6` }[errand.kind] : `Bring the ${{ shop: 'shopping', bunga: 'bouquet', kek: 'cake' }[errand.kind]} to ${to}, ${whereIs(errand.to)}`; }
  if (list && here === rooms.runcit) text = !cart ? 'Take a basket by the door' : left ? `Find everything on ${asker()}'s list, ${list.length - left} of ${list.length} so far` : 'Pay Mak Cik at the counter';
  if (needFlowers() && here === rooms.bunga) text = cart ? 'Pay Kak Melur at the counter' : 'Make a bouquet at the flower wall';
  if (needCake() && here === rooms.kek) text = cart?.items.some(i => i.cake) ? 'Pay Abang Zul at the counter' : 'Decorate a cake at the table';
  if (stage === 8) text += `, ${kit.length} of ${TALAM.length} so far`;
  showStamps();
  if (stage === 12) text += ': ' + undelivered().map(id => `${nameOf(id)} (${whereIs(id).replace('in ', '')})`).join(', ');
  if (stage === 17 && here === rooms.arked && !tokens) text = 'Get more tokens from Abang Amir';
  if ($('goal').textContent !== text && !calm) { $('goal').classList.remove('new'); void $('goal').offsetWidth; $('goal').classList.add('new'); }
  $('goal').textContent = text; $('coins').hidden = here !== rooms.arked; $('coins').textContent = `Tokens ${tokens}`;
}
function setStage(n) {
  if (n > stage) play('done');
  stage = n;
  if (stage === FREE && met.size >= ENOUGH) stage = ALL;
  if (stage >= FREE) errand ||= newErrand();
  showGoal();
  $('met').textContent = `Neighbours ${Math.min(met.size, ENOUGH)}/${ENOUGH}`; $('met').setAttribute('aria-label', `Neighbours met, ${met.size} of ${ENOUGH}. See who is left`); checkMissions(); saveGame();
}

/* ---------- Dialogue ---------- */

function openTalk(who, text, buttons, many) {
  mode = 'talk'; path = []; $('prompt').hidden = true; clearBubbles();
  $('who').textContent = who; $('full').textContent = text; speak(who, text);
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
// The words appear letter by letter while the portrait moves its mouth. Screen readers get the whole line at once.
let speech = null;
const portraitOf = who => who === 'Oyen' ? 'cat' : who === 'Comel' ? 'comel' : (crew.find(p => (p.name || FULL[p.id] || p.label.replace('Talk to ', '')) === who) || {}).id;
function speak(who, text) {
  const id = portraitOf(who), face = $('face').getContext('2d');
  if (id === 'cat' || id === 'comel') play('meow');
  speech = { id, pitch: id && LOOKS[id] ? (LOOKS[id].small ? 420 : LOOKS[id].scarf || LOOKS[id].bun || LOOKS[id].tails ? 330 : 210) + id.length * 9 : 0, text, at: performance.now(), shown: -1, mood: -1, blink: 1500 + Math.random() * 2500 };
  $('talk').classList.toggle('plain', !id); $('face').hidden = !id; face.imageSmoothingEnabled = false;
  tellOn();
}
function tellOn() {
  if (!speech || mode !== 'talk') return;
  const t = performance.now() - speech.at, n = calm ? speech.text.length : Math.min(speech.text.length, Math.floor(t / 13)), talking = n < speech.text.length;
  if (n !== speech.shown) { if (speech.id && talking && !/cat|comel/.test(speech.id) && (n >> 2) !== (speech.shown >> 2)) play('talk', speech.pitch); speech.shown = n; $('typed').textContent = speech.text.slice(0, n); $('rest').textContent = speech.text.slice(n); }
  if (!speech.id) return;
  const mood = talking ? Math.floor(t / 110) % 2 : !calm && (t + speech.blink) % 3400 < 140 ? 2 : 0;
  if (mood !== speech.mood) { speech.mood = mood; const f = $('face').getContext('2d'); f.clearRect(0, 0, FW, FH); f.drawImage(faceFor(speech.id, mood), 0, 0); }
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
  if (p.spot) return p.spot;
  const side = me.x < p.x ? -30 : 30, roomy = s => [-6, 0, 6].every(d => !blocked(s.x + d, s.y) && !blocked(s.x, s.y + d / 2));
  const spots = [[side, 2], [-side, 2], [side * .7, 4], [-side * .7, 4], [0, me.y < p.y ? -24 : 24], [0, me.y < p.y ? 24 : -24]].map(([a, b]) => ({ x: p.x + a, y: p.y + b }));
  return spots.find(roomy) || { x: p.x, y: p.y };
}
function settle(dt) {
  if (!standAt) return;
  const dx = standAt.x - me.x, dy = standAt.y - me.y, d = Math.hypot(dx, dy);
  if (d < 1) { standAt = null; face(me, talkingTo); if (talkingTo.pace) face(talkingTo, me); return; }
  step(me, dx, dy, Math.min(d, 118 * dt), () => false);
}
async function interact(p) {
  if (mode !== 'walk') return;
  if (p.leads) return goThrough(p);
  if (p.pal) { goalPerson = null; path = []; face(me, p); return sayIt(0); }
  goalPerson = null; path = []; held.clear();
  face(me, p); if (p.pace) face(p, me);
  standAt = beside(p); talkingTo = p;
  if (!p.thing && crew.includes(p)) { met.add(p.id); setStage(stage); }
  if (p.id === 'neksom' && side.snapped && !side.cheese) await showPhoto();
  else if (p.thing || p.extra || !(await handOver(p.id) || await errandTalk(p))) await p.run();
  $('talk').hidden = true;
  p.ignoreMe = clock + 4; p.busy = 0;
  standAt = null; me.moving = false; saveGame();
  if (mode === 'talk') { mode = 'walk'; canvas.focus(); }
}

// Going through a door: the picture closes in a circle, then opens on the other side
function goThrough(door) {
  if (stage > 15 && here === rooms.rumah && door.leads === 'town') moveDin(false);
  if (cart && door.leads === 'town') { if (cart.items.length) return void unpaid(door); cart = null; }
  play(door.stairs ? 'stairs' : 'door'); goalPerson = null; path = []; me.moving = false; near = null; $('prompt').hidden = true; clearBubbles();
  const swap = () => {
    me.climb = null;
    if (door.arrive) { here = rooms[door.leads]; Object.assign(me, { x: door.arrive[0], y: door.arrive[1], dir: 'r', flip: !!door.right, moving: false }); }
    else if (door.leads === 'town') { here = TOWN; Object.assign(me, { x: cameIn.x, y: cameIn.y + 13, dir: 'd', flip: false }); }
    else { cameIn = door; here = rooms[door.leads]; Object.assign(me, { x: here.exit.x, y: here.h - 46, dir: 'u', flip: false }); }
    gather(); showGoal(); showBag(); aim(1); saveGame(); if (here === rooms.arkedatas) askBooths();
  };
  if (calm) return swap();
  mode = 'door'; fade = { t: door.climb ? -.9 : 0, swap }; me.climb = door.climb && { x: door.climb[0], y: door.climb[1] };
}

/* ---------- Shopping: the basket, the list, paying ---------- */

// cart is what you are holding but haven't paid for. In Kedai Runcit it is a basket, in Kedai Kopi a tray.
let cart = null, bagAt = 1;
const total = () => cart.items.reduce((n, i) => n + i.price, 0);
async function useBasket() {
  if (!cart) { cart = { items: [] }; play('drop'); showGoal(); showBag(); }
  else if (cart.items.length) await say('Basket', 'There are still things in it. Pay Mak Cik first, or put them back.', 'Okay');
  else { cart = null; play('drop'); showGoal(); showBag(); }
}
function addToCart(i, plate) {
  cart ||= { items: [] }; cart.items.push({ name: i.name, price: i.price, pic: plate ? dish(i.id, 0) : pic(i), plate }); bagAt = calm ? 1 : 0; showGoal(); showBag();
}
// The thing you picked jumps from the shelf into the basket
function flyToCart(i) {
  const from = $('close').getBoundingClientRect(), to = $('basket').getBoundingClientRect(); if (calm || !to.width) return void play('drop');
  const c = document.createElement('canvas'), p = pic(i), k = from.width / ZW * 2; c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); c.className = 'flying'; c.style.width = p.width * k + 'px'; document.body.append(c);
  const x0 = from.left + from.width / 2 - p.width * k / 2, y0 = from.top + from.height / 2 - p.height * k / 2, x1 = to.left + to.width / 2 - p.width * k / 2, y1 = to.top + to.height * .4 - p.height * k / 2, at = (x, y, s) => ({ transform: `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${s})` });
  c.animate([at(x0, y0, 1), at((x0 + x1) / 2, Math.min(y0, y1) - 60, .9), at(x1, y1, .5)], { duration: 460, easing: 'ease-in' }).onfinish = () => { c.remove(); play('drop'); };
}
// Everything on the paper and in the basket
let bagKey = '';
// What goes on the panel: a title, a list to tick off, the things you have, and a picture of them
function bagView() {
  if (here === TOWN || zoom && (!zoom.Z || zoom.id === 'cook' || zoom.id === 'tv') || innerWidth < 900 && mode === 'talk') return null;
  if (stage === 8 && (here === rooms.rumah || here === rooms.atas)) return { title: 'For the kuih talam', list: TALAM.map(t => t[0]), items: kit, tray: 1, sum: `${kit.length} of ${TALAM.length} found` };
  if (here === rooms.bunga) {
    const making = zoom?.id === 'stems', list = needFlowers() ? [...needFlowers().map(k => FLOWERS[k].name), 'Paper', 'Ribbon'] : [], items = making ? bill().filter(i => list.includes(i.name)) : cart?.items || [];
    if (making && innerWidth < 900) return null;   // small screens need the room for the flowers
    return list.length || cart ? { title: list.length ? asker() + '\'s list' : 'To pay', list, items, bunch: !making && cart ? bunch : 0, none: making || !cart, sum: cart ? 'RM' + rm(total()) : '' } : null;
  }
  if (here === rooms.kek && (needCake() || zoom?.id === 'decor' || cart?.items.some(i => i.cake))) {
    const making = zoom?.id === 'decor', wish = needCake(), list = wish ? [cakeName(wish.sponge), ...wish.tops.map(k => TOPS[k].name)] : [], items = making ? cakeBill().filter(i => list.includes(i.name)) : [...cart?.items || []], made = items.some(i => i.cake); if (making && innerWidth < 900) return null;
    // just for fun, the whole cake is one line; the receipt has every topping
    if (!list.length && made) items.splice(0, items.length, ...[{ name: 'Your cake', price: items.filter(i => i.cake).reduce((t, i) => t + i.price, 0) }, ...items.filter(i => !i.cake)]);
    return list.length || made && !making ? { title: list.length ? `${asker()}'s cake` : 'To pay', list, items, bunch: !making && made ? cake : 0, none: making || !cart?.items.length, tray: 1, sum: cart ? 'RM' + rm(total()) : '', undo: !making && !!cart?.items.some(i => !i.cake) } : null;
  }
  const tray = here === rooms.kopi || here === rooms.kek, n = cart?.items.length; if (!cart || tray && !n) return null;
  return { title: !tray && needShop() ? `${asker()}'s list` : tray ? 'To pay' : 'Your basket', list: !tray && needShop() || [], items: cart.items, tray, sum: n ? `${n} ${n > 1 ? 'things' : 'thing'}, RM${rm(total())}` : 'Empty', undo: cart.items.some(i => !i.plate && !i.cake) };
}
function showBag() {
  const V = bagView(), key = V ? JSON.stringify([V.title, V.list, V.items.map(i => i.name), V.none, V.bunch && JSON.stringify(V.bunch), stage, innerWidth < 900]) : '';
  if (key !== bagKey) {
    bagKey = key; $('bag').hidden = !V; document.body.classList.toggle('has-bag', !!V);
    if (V) {
      const { list, items } = V, rows = [], extra = [...items], last = items[items.length - 1]?.name;
      for (const n of list) { const k = extra.findIndex(i => i.name === n), hit = k >= 0 && extra.splice(k, 1)[0]; rows.push([n, hit && hit.price, hit]); }
      for (const i of extra) { const same = rows.slice(list.length).find(q => q[3] === i.name); if (same) { same[4]++; same[0] = `${i.name} x${same[4]}`; same[1] += i.price; } else rows.push([i.name, i.price, 0, i.name, 1]); }
      $('bag-title').textContent = V.title;
      $('list').replaceChildren(...rows.map(([n, p, done], i) => { const li = document.createElement('li'), a = document.createElement(done ? 's' : 'span'), b = document.createElement('span'); a.textContent = n; b.textContent = p ? rm(p) : ''; if (i < list.length) li.className = done ? 'got' + (n === last && bagAt < 1 ? ' new' : '') : 'need'; if (done) a.setAttribute('aria-label', n + ', done'); li.append(a, b); return li; }));
      if (!rows.length) { const li = document.createElement('li'); li.textContent = 'Nothing yet'; $('list').append(li); }
      if (!list.length) $('list').scrollTop = $('list').scrollHeight;
      $('bag').querySelector('.hold').hidden = !!V.none; $('sum').textContent = V.sum; $('undo').hidden = !V.undo;
      const c = $('basket'), big = !!V.bunch; const im = big && (V.bunch.tops ? iced(V.bunch) : wrapped(V.bunch)); c.width = big ? im.width : BW; c.height = big ? im.height : BH; c.classList.toggle('tall', big); if (big) c.getContext('2d').drawImage(im, 0, 0);
      c.setAttribute('aria-label', items.length ? 'Holding ' + items.map(i => i.name).join(', ') : V.tray ? 'An empty tray' : 'An empty basket');
      document.documentElement.style.setProperty('--bag-h', $('bag').offsetHeight + 'px');
    }
    fitZoom();
  }
  if (V && !V.bunch && !V.none) { const g = $('basket').getContext('2d'); g.imageSmoothingEnabled = false; drawBasket(g, V.items.map(i => i.pic), V.tray, bagAt); }
}
$('undo').onclick = () => { const k = cart.items.findLastIndex(i => !i.plate && !i.cake); if (k >= 0) cart.items.splice(k, 1); if (!cart.items.length && here !== rooms.runcit) cart = null; showGoal(); showBag(); if (mode === 'walk') canvas.focus(); };
// Who takes your money in each shop
const TILLS = { kopi: { who: 'Uncle', id: 'uncle', at: 'Lorong 8' }, runcit: { who: 'Mak Cik', id: 'makcik', at: 'Lorong 6' }, bunga: { who: 'Kak Melur', id: 'melur', at: 'Lorong 7' }, kek: { who: 'Abang Zul', id: 'zul', at: 'Lorong 6' } };
// Nobody leaves without paying
async function unpaid(door) {
  goalPerson = null; path = []; held.clear(); Object.assign(me, { moving: false, x: here.exit.x, y: here.h - 46, dir: 'u' }); near = null;
  const eaten = cart.items.some(i => i.plate);
  const i = await ask(TILLS[here.id].who, 'Eh, eh! Pay first, ya!', [{ name: 'Oops, sorry', note: 'go back and pay' }, ...eaten ? [] : [{ name: 'Put it all back', note: 'and leave' }]]);
  $('talk').hidden = true; mode = 'walk'; canvas.focus();
  if (i === 1) { cart = null; showGoal(); showBag(); goThrough(door); }
}
// At the counter: everything gets scanned, and the receipt rolls out
async function pay(who) {
  const kopi = here === rooms.kopi, items = cart.items, sum = total(), cash = [5, 10, 20, 50, 100, 200, 500].find(n => n >= (needShop() || needFlowers() || needCake() ? Math.max(50, sum) : sum)) || Math.ceil(sum);
  await say(who, kopi ? 'Finished? Let me count...' : 'Okay, put it here. Let me count...', 'Here you go'); $('talk').hidden = true;
  const rows = []; for (const i of items) { const r = rows.find(r => r.name === i.name); if (r) r.n++; else rows.push({ ...i, n: 1 }); }
  const row = (a, b, cls) => { const tr = document.createElement('tr'), x = document.createElement('td'), y = document.createElement('td'); x.textContent = a; y.textContent = b; if (cls) tr.className = cls; tr.append(x, y); return tr; };
  $('slip-shop').textContent = here.name.toUpperCase(); $('slip-by').textContent = `${TILLS[here.id].at}. Served by ${who}`;
  $('slip-rows').replaceChildren(...rows.map(r => row(r.n > 1 ? `${r.name} x${r.n}` : r.name, rm(r.price * r.n))));
  $('slip-sum').replaceChildren(row('TOTAL', 'RM' + rm(sum), 'big'), row('Cash', rm(cash)), row('Change', rm(cash - sum)));
  const lines = [...$('receipt').querySelectorAll('tr')], roll = $('receipt').querySelector('.till-roll'), ok = $('slip-ok');
  const closed = openPanel('receipt'); roll.scrollTop = 0; ok.style.visibility = calm ? '' : 'hidden';
  if (!calm) {
    lines.forEach(l => l.style.visibility = 'hidden'); const full = roll.scrollHeight; roll.style.maxHeight = '70px';
    lines.forEach((l, i) => setTimeout(() => { l.style.visibility = ''; roll.style.maxHeight = Math.round(70 + (full - 70) * (i + 1) / lines.length) + 'px'; play(i < rows.length ? 'beep' : i === lines.length - 1 ? 'till' : 'step'); if (i === lines.length - 1) { roll.style.maxHeight = ''; ok.style.visibility = ''; ok.focus({ preventScroll: true }); } }, 260 + i * 190));
  }
  await closed;
  const last = items.findLast(i => !i.plate); if (here === rooms.bunga) treat = { name: 'bouquet', art: handBunch(bunch) }; else if (items.some(i => i.cake)) treat = { name: 'cake', art: cakeBox }; else if (last && !needShop()) treat = { name: last.name, art: halfSize(last.pic) };
  cart = null; showGoal(); showBag();
}
$('slip-ok').onclick = () => closePanel();

/* ---------- Speech bubbles between neighbours ---------- */

let bubbles = [];
function bubble(who, text, secs) {
  const el = document.createElement('p');
  if (text instanceof HTMLElement) el.append(text); else el.textContent = text; $('bubbles').append(el);
  bubbles.push({ who, el, until: clock + secs });
}
function clearBubbles() { bubbles.forEach(b => b.el.remove()); bubbles = []; }

const talks = [];                  // conversations going on right now
const lastTalk = {};               // when each pair last spoke, so they don't repeat themselves
function bumpNeighbours() {
  for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) {
    const a = walkers[i], b = walkers[j], key = a.id + '+' + b.id;
    if (a.busy > clock || b.busy > clock || Math.hypot(a.x - b.x, (a.y - b.y) * 1.1) > 40) continue;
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
  // the picture and the words at the end of each mission
  const end = { end: [kopiBag, `${drink?.name}, bungkus!`, `One long shopping list, one fish, one ${drink?.name} (${drink?.note}). Next, Nek Som is asking for you. Her house is at the far end of Lorong 6.`],
    talam: [() => talam(1.3), 'Kuih talam!', 'Two layers, one box, and one old friend coming for tea. Next, Kak Melur has too many orders and only two hands. Find her in Kedai Bunga on Lorong 7.'],
    bunga: [() => wrapped(gift), 'Special delivery!', 'Three bouquets, three smiles, and a flower pin for you. Next, Nek Som\'s tea is today and there is no cake. Kedai Kek is on Lorong 6, the pink one.'],
    kek: [() => iced(feast), 'Happy birthday, Nek!', 'One candle, two old friends, and a very big slice for you. Next, uncle missed the whole party. Somebody at Arked Lorong 8 must know why. It is right next to Kedai Kopi.'],
    arked: [trophyArt, 'Orang lorong!', `That means you are one of us now. Uncle's score is beaten, the story is done, and you've met ${met.size} neighbours. Somebody on the lorong always needs a hand, so there is a new errand every time you come back.`] }[kind];
  $('card-title').textContent = end ? end[1] : 'Lorong 8-Bit';
  $('card-text').textContent = end ? end[2] : $('goal').textContent + '.';
  const pic = $('card-pic'); $('keys').hidden = !!end; pic.hidden = !end;
  if (end) { const im = kind === 'end' ? kopiBag(drink.col) : end[0](), k = kind === 'talam' || kind === 'arked' ? 2 : kind === 'end' ? 1.5 : 1.25; pic.width = im.width; pic.height = im.height; pic.style.width = im.width * k + 'px'; pic.style.height = im.height * k + 'px'; pic.classList.toggle('swing', kind === 'end'); pic.getContext('2d').drawImage(im, 0, 0); pic.setAttribute('aria-label', { end: 'Your drink in a plastic bag, tied at the side, with a straw', talam: 'Two slices of kuih talam on a plate', bunga: 'The bouquet you made for Nek Som', kek: 'The cake you decorated', arked: 'A gold trophy shaped like a cup of kopi' }[kind]); }
  $('card-name').hidden = true; $('go').textContent = 'Keep walking'; $('restyle').hidden = !!end;
  $('again').hidden = false; $('again').textContent = 'Start over';
  $('card').hidden = false;
  $('go').focus();
}
$('go').onclick = () => { wakeAudio(); if (invited) acceptInvite(); else goMain(); $('card').hidden = true; $('hud').hidden = false; mode = 'walk'; canvas.focus(); if (newFace) openPanel('look'); };
// Back to the very beginning. Your clothes and settings stay.
function startOver() {
  here = TOWN; goalPerson = seek = null; path = []; Object.assign(me, START, { dir: 'd', flip: false, moving: false }); drink = drinkArt = treat = cart = bunch = gift = pan = cake = feast = loved = null; onAir = 0; tokens = 0; greeted = false; want = newWants(); errand = null; errandsDone = 0; for (const k in carried) delete carried[k]; remember({ arcade: { prizes: arcade().prizes, best: {} } }); moveDin(false); kit = []; given.clear(); met.clear();
  for (const p of crew) { delete p.holds; if (p.said) p.said = 0; } for (const k in looked) delete looked[k]; rooms.rumah.props = rooms.rumah.props.filter(p => !p.vase);
  side = {}; trip = { stamps: [], keepsakes: [] }; dress(saved.look); cheered = new Set(); clearSplashes(); gather(); setStage(0); showBag(); aim(1); $('go').onclick();
}
$('again').onclick = $('to-redo').onclick = () => openPanel('redo');
$('redo-no').onclick = () => closePanel(); $('redo-yes').onclick = () => { closePanel(); startOver(); };
$('met').onclick = () => { if (mode === 'walk') showNeighbours(); };
$('quests').onclick = () => { if (mode === 'walk') showMissions(); };
$('help').onclick = () => { if (mode === 'walk') showCard('help'); };
$('mapper').onclick = () => { if (mode === 'walk') openMap(); };
function label(id, pic, text) { const im = document.createElement('img'), s = document.createElement('span'); im.src = icon(pic); im.alt = ''; s.textContent = text; $(id).replaceChildren(im, s); $(id).title = text; }
label('mapper', 'map', 'Map'); label('settings', 'gear', 'Settings'); label('help', 'help', 'Help'); label('pals', 'pals', 'Friends'); label('sayer', 'say', 'Chat');
label('restyle', 'look', 'Change your look'); label('to-look', 'look', 'Change your look'); label('to-help', 'help', 'How to play'); label('to-album', 'album', 'Photo album'); label('shuffle', 'dice', 'Surprise me'); label('to-redo', 'redo', 'Start over');
for (const im of document.querySelectorAll('img[data-icon]')) im.src = icon(im.dataset.icon);
for (const [name, pic] of Object.entries({ ...uiArt(), cross: icon('close') })) document.documentElement.style.setProperty('--' + ({ gold: 'gold-art', red: 'red-art' }[name] || name), `url(${pic})`);
// The country you are visiting, if you are in one
const abroad = () => LANDS[here.id], stamped = L => L.marks.filter(([id]) => trip.stamps.includes(id)).length;
// What the rain switch brings where you are. Other countries have their own weather.
const falls = () => abroad()?.falls() || 'Rain';
const rainsHere = () => here === TOWN || !!abroad()?.rainy();
// Say so the first time the weather turns on each visit to the United Kingdom
function skyNews() {
  const [kind] = raining ? ukNow() : ['sun'], R = rooms.uk; if (kind === R.since || mode !== 'walk') return;
  if (R.since && UK_NEWS[kind] && !R.told.has(kind)) { R.told.add(kind); news(UK_NEWS[kind]); } R.since = kind;
}
function toggleRain() {
  raining = !raining;
  switches(); shareWorld();
  if (mode === 'walk') canvas.focus();
}
// The day goes round: day, sunset, night, and day again
const SKIES = { day: 'Day', sunset: 'Sunset', night: 'Night' };
const skyNow = () => night ? 'night' : dusk ? 'sunset' : 'day';
function setSky(to) {
  night = to === 'night'; dusk = to === 'sunset'; skyHour = night ? 'night' : dusk ? 'dusk' : '';
  switches(); shareWorld();
  if (mode === 'walk') canvas.focus();
}
function toggleNight() { setSky({ day: 'sunset', sunset: 'night', night: 'day' }[skyNow()]); }

/* ---------- Settings and wardrobe ---------- */

let panel = null;                  // which one is open, and where to go back to
function openPanel(id) {
  return new Promise(done => {
    const back = panel ? panel.back : mode === 'card' ? 'card' : 'walk'; if (panel) $(panel.id).hidden = true;
    panel = { id, back, done }; mode = 'panel'; path = []; goalPerson = null; held.clear(); near = null; me.moving = false; $('prompt').hidden = $('card').hidden = true; clearBubbles();
    $(id).hidden = false; if (id === 'look') { $('look-hint').hidden = !newFace; showTab(0); } else if (id === 'setup') switches();
    $(id).querySelector('.x, .x-main').focus({ preventScroll: true });
  });
}
function closePanel() {
  const p = panel; if (!p) return; panel = null; $(p.id).hidden = true;
  if (p.id === 'look') { introduce(); newFace = false; remember({ styled: true }); $('look-hint').hidden = true; }
  if (p.back === 'card') { mode = 'card'; $('card').hidden = false; $('go').focus(); } else { mode = 'walk'; canvas.focus(); }
  p.done(); if (p.id === 'lost') leftLost();
}
for (const id of ['setup', 'look', 'redo', 'crowd', 'quest-book', 'passport', 'folks', 'album', 'lost']) { $(id).addEventListener('pointerdown', e => { if (e.target === $(id)) closePanel(); }); $(id).querySelector('.x').onclick = closePanel; }
$('settings').onclick = () => { if (mode === 'walk') openPanel('setup'); };
$('restyle').onclick = $('to-look').onclick = () => openPanel('look');
$('to-help').onclick = () => { closePanel(); if (mode === 'walk') showCard('help'); };
$('done').onclick = closePanel;

const SWITCHES = { 'sw-music': [() => audio.music, () => setAudio('music', !audio.music)], 'sw-sound': [() => audio.sound, () => setAudio('sound', !audio.sound)], 'sw-rain': [() => raining, () => toggleRain()], 'sw-alone': [() => !!saved.alone, () => walkAlone(!saved.alone)] };
function switches() { $('sw-rain').querySelector('span').textContent = falls(); for (const id in SWITCHES) { const on = SWITCHES[id][0](); $(id).setAttribute('aria-checked', on); $(id).querySelector('b').textContent = on ? 'On' : 'Off'; } for (const b of $('skies').children) b.setAttribute('aria-pressed', b.dataset.sky === skyNow()); }
for (const b of $('skies').children) b.onclick = () => { setSky(b.dataset.sky); play('switch', 1); };
for (const id in SWITCHES) $(id).onclick = () => { SWITCHES[id][1](); switches(); play('switch', SWITCHES[id][0]()); };
// Every other button makes a small click
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b) { wakeAudio(); if (!b.matches('[role=switch], [data-sky], #mapper, #unroll, #choices button, #pad button')) play('click'); } }, true);

let tab = 0, turn = 0, stroll2 = 0;
const VIEWS = 'drul';              // the ways you can turn in the mirror
// Which part of you each little picture shows: from the tiny you, or from the big portrait
const CROPS = { body: [0, 0, 36, 46], head: [3, 0, 30, 27], specs: [6, 7, 24, 17], top: [5, 19, 26, 17], bottom: [5, 28, 26, 16], bag: [1, 18, 34, 22] };
const CLOSE = { eyes: [28, 42, 74, 30], brow: [28, 36, 74, 28], nose: [42, 50, 50, 28], mouth: [38, 64, 54, 26], beard: [28, 52, 70, 46], mark: [28, 50, 74, 38] };
// The little face pictures only change one thing at a time, so they can be kept and used again
const PLAIN = { eyes: 'round', brow: 'flat', nose: 'small', mouth: 'smile', beard: 'none', mark: 'none', specs: 'none', bag: 'none', top: 'plain', topCol: '#d9343c', pin: '', charm: '', bottom: 'pants', bottomCol: '', bagCol: '', shoe: '', brolly: '', specsCol: '' }, facePics = new Map();
function portraitWith(look, key) {
  const want = { ...look, ...PLAIN, [key]: look[key] }, id = JSON.stringify(want); if (facePics.size > 260) facePics.clear();
  if (!facePics.has(id)) { LOOKS.trying = wear(want); FACES.trying = LOOKS.trying.face; facePics.set(id, portrait('trying', 0)); } return facePics.get(id);
}
// The outfit for a body: what you wore last time, or a new one that suits it
const bodyLook = (look, body) => saved.bodies?.[body] ? { ...safeLook(saved.bodies[body]), body, charm: look.charm, ...petLook(look) } : { ...FIRST_LOOK, ...petLook(look), skin: look.skin, iris: look.iris, hair: look.hair, charm: look.charm, ...STARTERS[body], body };
function showTab(n) {
  tab = n; const look = saved.look, T = WARDROBE[n], closeUp2 = T.name === 'Face';
  $('tabs').replaceChildren(...WARDROBE.map((t, i) => { const b = document.createElement('button'); b.textContent = t.name; b.setAttribute('aria-pressed', i === n); b.onclick = () => { showTab(i); $('picks').scrollTop = 0; $('tabs').children[i].focus(); }; return b; }));
  $('turns').style.visibility = closeUp2 ? 'hidden' : ''; const M = $('mirror'); M.width = closeUp2 ? 124 : 180; M.height = closeUp2 ? 136 : 198;   // full length has three dots to every art pixel, so the pet can be drawn at two
  const parts = [], put = change => { const y = $('picks').scrollTop, at = [...$('picks').querySelectorAll('button')].indexOf(document.activeElement); dress(change); showTab(n); $('picks').scrollTop = y; $('picks').querySelectorAll('button')[at]?.focus({ preventScroll: true }); };
  const heading = t => { const h = document.createElement('h3'); h.textContent = t; parts.push(h); }, row = cls => { const d = document.createElement('div'); d.className = cls; parts.push(d); return d; };
  const picture = (box2, img, name, on, run, big) => { const b = document.createElement('button'), c = img || document.createElement('canvas'); if (big) c.classList.add('tallpic'); b.append(c, name); b.setAttribute('aria-pressed', !!on); b.onclick = run; box2.append(b); };
  const small = (want, [x, y, w, h]) => { const c = sheet(w, h); c.drawImage(person('d', 0, wear(want)), -x, -y); return c.canvas; }, near3 = (want, key) => { const [x, y, w, h] = CLOSE[key], c = sheet(w, h); c.drawImage(portraitWith(want, key), -x, -y); return c.canvas; };
  if (T.name === 'You') {
    const l = document.createElement('label'), i = document.createElement('input'); l.className = 'namebox'; l.append('Name', i); Object.assign(i, { maxLength: 12, value: saved.name || '', placeholder: 'Your name', autocomplete: 'off', spellcheck: false }); i.oninput = () => setName(i.value); parts.push(l);
  }
  for (const w of T.rows(look)) {
    if (w.gift && !saved.pinned) continue; if (w.title) heading(w.title);
    if (w.styles) {
      const d = row('styles');
      for (const [id, name] of Object.entries(w.styles)) {
        const want = w.key === 'body' ? bodyLook(look, id) : { ...look, [w.key]: id };
        if (T.name === 'Pet') { const c = sheet(34, 32), im = petArt(want); c.translate(4, 4); if (im) petAt(c, im.sit[0], 13, 26); else if (!want.pet) for (let i = 0; i < 12; i++) { box(c, 7 + i, 6 + i, 2, 2, '#c8343c'); box(c, 18 - i, 6 + i, 2, 2, '#c8343c'); } picture(d, c.canvas, name, look[w.key] === id, () => { if (look[w.key] !== id) put(want); }); continue; }
        // a snug scarf in the little pictures, so it doesn't cover the clothes
        const c = CLOSE[w.key] ? near3(want, w.key) : small(w.key === 'top' ? { ...want, head: isScarf(look.head) ? 'sport' : 'short' } : want, CROPS[w.key]);
        picture(d, c, name, look[w.key] === id, () => { if (look[w.key] !== id) put(want); }, w.key === 'body');
      }
    } else {
      const d = row('colours'); w.list.forEach((col, i) => { const b = document.createElement('button'); b.style.setProperty('--c', col || 'repeating-linear-gradient(45deg, #d8433f 0 4px, #fff8e8 4px 12px)'); b.setAttribute('aria-label', col ? `${w.title} ${i + 1}` : `No ${w.title.toLowerCase()}`); b.setAttribute('aria-pressed', look[w.key] === col); b.onclick = () => put({ ...look, [w.key]: col }); d.append(b); });
    }
  }
  if (T.name === 'You') { heading('Ready-made outfits'); const d = row('styles'); for (const [name, f] of Object.entries(READY)) { const want = { ...look, ...f(look) }; picture(d, small(want, CROPS.body), name, false, () => put(want), 1); } }
  // the plushies you have won
  if (T.name === 'Extras' && arcade().prizes.length) {
    heading('Plushie'); const d = row('styles');
    for (const id of ['', ...PRIZES.map(p => p.id).filter(id => arcade().prizes.includes(id))]) { const c = sheet(26, 26), p = id && ARKED.charmOf(id); if (p) c.drawImage(ARKED.plushPic(p), 0, 0); picture(d, c.canvas, p ? p.name : 'None', (look.charm || '') === id, () => put({ ...look, charm: id })); }
  }
  $('picks').replaceChildren(...parts);
}
// Names: letters and numbers in any language, up to twelve of them
const cleanName = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 12);
function setName(t) { remember({ name: cleanName(t).trim() }); }
$('left').onclick = () => turn = (turn + 3) % 4; $('right').onclick = () => turn = (turn + 1) % 4;
// On the Pet tab only the pet changes. Anywhere else you change, and your pet with you.
$('shuffle').onclick = () => { dress(WARDROBE[tab].name === 'Pet' ? surprisePet({ ...saved.look, pet: saved.look.pet || 'cat' }) : surpriseOutfit(saved.look)); showTab(tab); };
$('reset').onclick = () => { const { body, charm } = saved.look; dress({ ...FIRST_LOOK, ...petLook(saved.look), ...STARTERS[body], body, charm }); showTab(tab); };
// The mirror: you, walking on the spot
function drawLook(dt) {
  if (!panel || panel.id !== 'look') return;
  stroll2 += dt * 9; const c = $('mirror').getContext('2d'), v = VIEWS['drul'[turn] === 'l' ? 1 : turn], f = calm ? 0 : 1 + Math.floor(stroll2) % STEPS;
  c.imageSmoothingEnabled = false;
  if ($('mirror').width === 124) { box(c, 0, 0, 124, 136, '#a9d4cc'); for (let i = 0; i < 124; i += 16) box(c, i, 0, 8, 136, '#b8ded6'); c.drawImage(faceFor('you', !calm && clock % 3.6 < .14 ? 2 : 0), 0, 8); return; }
  c.setTransform(3, 0, 0, 3, 0, 0); c.clearRect(0, 0, 60, 66);
  floorTiles(c, 0, 44, 60, 22, 'mosaic'); box(c, 0, 0, 60, 44, '#a9d4cc'); for (let i = 0; i < 60; i += 10) box(c, i, 0, 5, 38, '#b8ded6'); box(c, 0, 38, 60, 5, '#7fb8ac'); box(c, 0, 43, 60, 1, '#4a7a74'); oval(c, 30, 58, 10, 3, '#2a1c4844');
  const im = art.people.you(v, f); c.save(); if (turn === 3) { c.translate(60, 0); c.scale(-1, 1); } c.drawImage(im, 12, 15); c.restore(); const pet = petArt(saved.look); if (pet) { c.setTransform(2, 0, 0, 2, 0, 0); petAt(c, pet.sit[calm ? 0 : Math.floor(clock * 1.5) & 1], 72, 92); }
}

/* ---------- The map: a paper scroll that rolls open and shut ---------- */

let scroll = null, inked, walkTo = null;
const MAP_SIGNS = { KOPI: 'kopi', BUKU: 'buku', RUNCIT: 'runcit', BUNGA: 'bunga', KEK: 'kek', ARKED: 'arked', 'NEK SOM': 'rumah', TEKSI: 'airport' };
function openMap() {
  if (abroad()) return openLandMap();
  const k = 1 / 3;
  if (!inked) {
    const mini = sheet(WORLD_W * k, WORLD_H * k); mini.imageSmoothingEnabled = true; mini.scale(k, k);
    box(mini, 0, 0, WORLD_W, WORLD_H, '#48b0cc'); for (let i = 0; i < 260; i++) box(mini, hash(i, 91) * WORLD_W | 0, 1060 + hash(i, 92) * 360 | 0, 24 + i % 5 * 6, 3, i % 3 ? '#63c2d8' : '#a9e4ee'); mini.drawImage(town, 0, 0);
    [...PROPS].sort((a, b) => a.y - b.y).forEach(p => mini.drawImage(p.img, p.x - p.img.width / 2, p.y - p.img.height + 2));
    inked = inkMap(mini.canvas);
  }
  const labels = [['LORONG 6', 700, 246], ['LORONG 7', 350, 480], ['LORONG 8', 1000, 714], ['TAMAN', 1510, 560], ['PADANG', 850, 361], ['KAMPUNG', 640, 840], ['JETI', 1010, 1220]].map(([t, x, y]) => [t, x * k, y * k]);
  for (const [t, x, y] of [['KOPI', 288, 548], ['BUKU', 744, 76], ['RUNCIT', 412, 76], ['BUNGA', 288, 312], ['KEK', 992, 76], ['ARKED', 158, 548], ['NEK SOM', 1655, 70], ['TEKSI', 575, 716]]) labels.push([t, x * k, y * k, 1, MAP_SIGNS[t]]);
  spreadLabels(labels);
  const want = target(), goal = want && (want.room && want.room !== 'town' ? DOORS.find(d => d.room === want.room) : want), you = here === TOWN ? me : cameIn;
  unrollMap({ k, map: inked, labels }, goal, you);
}
// Away from home, the scroll shows where you are instead. A red sign here walks you there, as there is nothing to look inside.
const inkedLands = {}, inLand = id => stops.find(s => s.room === here.id && s.id === id);
function openLandMap() {
  const L = abroad(), R = here, k = L.k;
  const map = inkedLands[R.id + L.look()] ||= (() => {
    const mini = sheet(R.w * k | 0, R.h * k | 0); mini.imageSmoothingEnabled = true; mini.scale(k, k); outdoors(mini, R, 0, 0, 0, 0, 0);
    [...R.props].filter(p => !p.roams).sort((a, b) => a.y + (a.z || 0) - b.y - (b.z || 0)).forEach(p => mini.drawImage(p.img, p.x - p.img.width / 2, p.y - p.img.height + 2)); return inkMap(mini.canvas);
  })();
  const labels = L.labels.map(([t, x, y]) => [t, x * k, y * k]); for (const [t, x, y, id] of L.signs) labels.push([t, x * k, y * k, 1, id]); spreadLabels(labels);
  const next = L.marks.find(([id]) => !trip.stamps.includes(id));
  unrollMap({ k, map, labels, land: L }, inLand(next ? L.stops[next[0]] : L.home).spot, me);
}
function unrollMap(S, goal, you) {
  play('paper', 1); mode = 'map'; path = []; held.clear(); near = null; $('prompt').hidden = true; clearBubbles(); const k = S.k;
  scroll = { t: 0, dir: 1, ...S, pins: [...goal ? [[goal.x * k, goal.y * k, '#f2a92a', 1]] : [], [you.x * k, you.y * k, '#d9343c']], pan: { x: 0, y: 0 }, you: { x: you.x * k, y: you.y * k } };
  $('maphint').textContent = S.land ? 'Tap a red sign to walk there' : 'Tap a red sign to look inside'; $('signs').setAttribute('aria-label', S.land ? 'Walk to' : 'Look inside');
  $('parchment').setAttribute('aria-label', `Map of ${S.land ? `the place you are visiting in ${S.land.the || S.land.name}` : 'the neighbourhood'} on an old paper scroll. The red pin is you, the yellow pin is where to go next, and your friends have pins with their names.`);
  $('scroll').hidden = false; mapWho = ''; makeSigns(); mapFriends(); fitMap(); $('unroll').focus({ preventScroll: true });
}
// Signs that would sit on top of each other are nudged apart, sideways
const labelWide = t => t.length * 12 + 8;
function spreadLabels(labels) {
  for (let again = 0; again < 4; again++) for (const a of labels) for (const b of labels) {
    if (a === b || a[1] > b[1] || Math.abs(a[2] - b[2]) >= 23) continue; const over = (labelWide(a[0]) + labelWide(b[0])) / 2 + 4 - (b[1] - a[1]); if (over > 0) { const left = Math.max(labelWide(a[0]) / 2 + 3, a[1] - over / 2); b[1] += over - (a[1] - left); a[1] = left; }   // never off the edge of the map
  }
}
// Friends on the map. Someone indoors is pinned at the door.
const PIN_COLS = ['#2f7fd0', '#2f9458', '#8a52c4', '#d14f92', '#178f8a', '#8a6a2a', '#5a62c8'];
let mapWho = '';
function mapFriends() {
  const list = [...friends.values()].sort((a, b) => a.pal - b.pal).map((f, i) => {
    const room = doorFor(f.room), at = room === 'town' ? f : DOORS.find(d => d.room === room) || f, where = f.room === 'town' ? placeName(f.x, f.y) : f.room === 'away' ? 'away on a trip' : rooms[f.room]?.name || 'Lorong 8';
    // in another country, only friends who are there too get a pin
    const on = !scroll.land || f.room === here.id, p = scroll.land ? f : at; return { f, name: f.name, where, on, x: p.x * scroll.k, y: p.y * scroll.k, col: PIN_COLS[i % PIN_COLS.length] };
  });
  scroll.pals = list; for (const l of scroll.labels) if (l[3]) l[5] = list.filter(p => p.f.room !== 'town' && doorFor(p.f.room) === l[4]).length;
  const key = list.map(p => p.f.id + p.name + p.where + p.col + p.on).join();
  if (key === mapWho) return; const was = mapWho.length > 0 !== key.length > 0; mapWho = key;
  const focused = document.activeElement?.dataset?.pal;
  $('mappals').replaceChildren(...list.map(p => {
    const b = document.createElement('button'), dot = document.createElement('i'), who2 = document.createElement('b'), at = document.createElement('span');
    dot.style.background = p.col; who2.textContent = p.name; at.textContent = p.where; b.dataset.pal = p.f.id; if (p.on) b.title = 'Show on the map'; b.append(dot, who2, at);
    b.onclick = () => { const q = scroll?.pals.find(q => q.f.id === p.f.id); if (q?.on) panMap(q.x - (scroll.w - 52) / 2, q.y - (scroll.h - 28) / 2); }; return b;
  }));
  $('mappals').hidden = !list.length; if (focused) $('mappals').querySelector(`[data-pal="${focused}"]`)?.focus({ preventScroll: true }); if (was && scroll.w) fitMap();
}
function fitMap() {
  if (!scroll) return;
  const S = scroll, w = Math.min(676, innerWidth - 32) & ~1, h = Math.min(502, innerHeight - ROLL * 2 - 74 - (scroll.pals?.length ? 64 : 0)) & ~1, q = Math.max(1, Math.round(window.devicePixelRatio || 1)), c = $('parchment');
  Object.assign(S, { w, h, q, paper: paperArt(w / 2, h / 2), roll: rollArt(w / 2 + 8) });
  c.width = (w + 16) * q; c.height = (h + ROLL * 2) * q; c.style.width = w + 16 + 'px'; c.style.height = h + ROLL * 2 + 'px';
  // on a small screen the paper shows part of the map: start around you, then drag
  panMap(S.you.x - (w - 52) / 2, S.you.y - (h - 28) / 2);
}
function panMap(x, y) { const S = scroll; S.pan = { x: Math.round(Math.max(0, Math.min(S.map.width - S.w + 52, x))), y: Math.round(Math.max(0, Math.min(S.map.height - S.h + 28, y))) }; if (S.map.width < S.w - 52) S.pan.x = (S.map.width - S.w + 52) / 2 | 0; if (S.map.height < S.h - 28) S.pan.y = (S.map.height - S.h + 28) / 2 | 0; }
addEventListener('resize', fitMap);
function closeMap() { closePeek(); if (scroll && scroll.dir > 0) { scroll.dir = -1; play('paper'); } }
function rollMap(dt) {
  if (!scroll) return;
  const S = scroll; S.t = calm ? (S.dir > 0 ? 1 : 0) : Math.max(0, Math.min(1, S.t + S.dir * dt * 1.7));
  $('unroll').classList.toggle('ready', S.t > .9);
  if (S.dir < 0 && S.t <= 0) { scroll = null; $('scroll').hidden = true; mode = 'walk'; return canvas.focus(); }
  const e = S.t < .5 ? 4 * S.t ** 3 : 1 - (-2 * S.t + 2) ** 3 / 2, c = $('parchment').getContext('2d');
  mapFriends(); placeSigns(); peekTick(); c.setTransform(S.q, 0, 0, S.q, 0, 0); c.imageSmoothingEnabled = false; drawScroll(c, S, e, calm ? 0 : clock);
}
let dragging = null;
$('parchment').addEventListener('pointerdown', e => { if (scroll) { dragging = { x: e.clientX + scroll.pan.x, y: e.clientY + scroll.pan.y, at: [e.clientX, e.clientY] }; $('parchment').setPointerCapture(e.pointerId); } });
$('parchment').addEventListener('pointermove', e => { if (dragging && scroll) panMap(dragging.x - e.clientX, dragging.y - e.clientY); else if (scroll) $('parchment').classList.toggle('near', !!signAt(e)); });
$('parchment').addEventListener('pointerup', e => { const d = dragging; if (d && scroll && Math.hypot(e.clientX - d.at[0], e.clientY - d.at[1]) < 7) { const room = signAt(e); if (room) useSign(room); } });
for (const t of ['pointerup', 'pointercancel']) $('parchment').addEventListener(t, () => dragging = null);
$('unroll').onclick = closeMap;
$('scroll').addEventListener('pointerdown', e => { if (e.target === $('scroll')) closeMap(); });

function useSign(id) { if (!scroll.land) return openPeek(id); walkTo = inLand(id); closeMap(); }
// Every building you can enter has a red sign. Tap the sign or the building itself.
function signAt(e) {
  if (scroll.t < .9) return null; const r = $('parchment').getBoundingClientRect(), S = scroll, x = e.clientX - r.left - 34 + S.pan.x, y = e.clientY - r.top - ROLL - 14 + S.pan.y;
  const sign = S.labels.find(([t, a, b, shop]) => shop && Math.abs(x - a) < labelWide(t) / 2 + 3 && Math.abs(y - b) < 16); if (sign) return sign[4];
  if (S.land) { const X = x / S.k, Y = y / S.k; return stops.find(s => s.room === here.id && s.id !== 'fuji' && S.land.signs.some(l => l[3] === s.id) && X > s.hit[0] && Y > s.hit[1] && X < s.hit[2] && Y < s.hit[3])?.id || null; }
  return DOORS.find(d => { const taxi = d.room === 'airport'; return Math.abs(x * 3 - d.x) < (taxi ? 40 : 58) && y * 3 < d.y + 8 && y * 3 > d.y - (taxi ? 44 : 130); })?.room || null;
}
// The same signs as real buttons, for keyboards and screen readers
function makeSigns() {
  $('signs').replaceChildren(...scroll.labels.filter(l => l[3]).map(l => { const b = document.createElement('button'); b.onclick = () => useSign(l[4]); b.onfocus = () => { if (scroll) panMap(l[1] - (scroll.w - 52) / 2, l[2] - (scroll.h - 28) / 2); }; l[6] = b; return b; }));
}
function placeSigns() {
  const S = scroll; for (const l of S.labels) if (l[6]) { const w = labelWide(l[0]), text = S.land ? `Walk to ${S.land.signs.find(j => j[3] === l[4])[4]}` : `Look inside ${rooms[l[4]].name}${l[5] ? `, ${l[5]} ${l[5] > 1 ? 'friends' : 'friend'} here` : ''}`; Object.assign(l[6].style, { left: 34 - S.pan.x + l[1] - w / 2 + 'px', top: ROLL + 14 - S.pan.y + l[2] - 10 + 'px', width: w + 'px', height: '21px' }); if (l[6].getAttribute('aria-label') !== text) l[6].setAttribute('aria-label', text); }
}

/* ---------- Looking inside a building from the map ---------- */

let peek = null;
function openPeek(room) {
  const floors = FLOORS[room] || [room], busiest = floors.find(r => here.id === r) || floors.find(r => [...friends.values()].some(f => f.room === r)) || room;
  peek = { room, floors, was: document.activeElement, next: 0, seen: '' }; play('pick'); $('peek').hidden = false; $('peek-title').textContent = rooms[room].name;
  $('floors').hidden = floors.length < 2; $('floors').replaceChildren(...floors.map((r, i) => { const b = document.createElement('button'); b.onclick = () => { play('switch', 1); peekFloor(r); }; b.dataset.r = r; b.dataset.t = i ? 'Upstairs' : 'Ground floor'; return b; }));
  $('peek-go').hidden = doorFor(here.id) === room; peekFloor(busiest); $('unpeek').focus({ preventScroll: true });
}
function peekFloor(r) {
  peek.at = r; peek.next = 0; peek.seen = ''; const R = rooms[r]; R.lazy?.(); R.lazy = null; $('peek-pic').width = R.w; $('peek-pic').height = R.h; $('peek-pic').setAttribute('aria-label', `Inside ${R.name}`);
  for (const b of $('floors').children) b.setAttribute('aria-pressed', b.dataset.r === r);
  $('peek-list').replaceChildren(...ABOUT[r].map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); peekTick(); $('peek-body').scrollTop = 0;
}
function closePeek() { if (!peek) return; const w = peek.was; peek = null; $('peek').hidden = true; if (scroll) (w?.isConnected && w !== document.body ? w : $('unroll')).focus({ preventScroll: true }); }
// The room as it is right now, a few times a second. Neighbours get a small dot, friends and you a pin with a name.
function peekTick() {
  if (!peek || clock < peek.next) return; peek.next = clock + .25; const R = rooms[peek.at], keep = g, was = here, c = $('peek-pic').getContext('2d'), items = []; g = c; c.imageSmoothingEnabled = false;
  const pals = [...friends.values()], inside = pals.filter(f => f.room === R.id), mine = here === R;
  c.drawImage(R.floor, 0, 0);
  for (const p of R.props) items.push({ y: p.y + (p.z || 0), go: () => sprite(p.frames ? p.frames[calm ? 0 : Math.floor(clock * p.fps) % p.frames.length] : p.img, p.x - p.img.width / 2, p.y - p.img.height + 2) });
  for (const p of R.folk) items.push({ y: p.z || p.y, go: () => p.sit ? drawSitting(p, art.seat[p.id], p.sit > 0, 0, 0) : drawPerson(p, p.x, p.y) });
  for (const t of R.things) if (t.cat) items.push({ y: t.z || t.y, go: () => catPose(art.comel, comelAwake, t, 0, 0) });
  for (const p of [...inside, ...mine ? [me] : []]) items.push({ y: p.y, go: () => drawPerson(p, p.x, p.y) });
  here = R; items.sort((a, b) => a.y - b.y).forEach(i => i.go()); here = was;
  for (const p of R.folk) { const x = Math.round(p.x), y = Math.round(p.y) - (p.sit ? 50 : p.h + 8); oval(c, x, y, 4, 4, OUT); oval(c, x, y, 3, 3, '#ffd23e'); } g = keep;
  const who2 = [...inside.map(f => ({ name: f.name, x: f.x, y: f.y - 46, col: scroll?.pals.find(p => p.f === f)?.col || PIN_COLS[0] })), ...mine ? [{ name: 'You', x: me.x, y: me.y - 46, col: '#d9343c' }] : []], pins = $('peek-pins');
  while (pins.children.length > who2.length) pins.lastChild.remove(); while (pins.children.length < who2.length) pins.append(document.createElement('span'));
  who2.forEach((p, i) => { const s = pins.children[i]; s.textContent = p.name; Object.assign(s.style, { left: Math.max(8, Math.min(92, p.x / R.w * 100)) + '%', top: Math.max(10, p.y / R.h * 100) + '%', background: p.col }); });
  for (const b of $('floors').children) { const n = pals.filter(f => f.room === b.dataset.r).length, t = b.dataset.t + (n ? ` (${n})` : ''); if (b.textContent !== t) b.textContent = t; }
  // in words too. Someone who flew off is counted at the airport
  const gone = peek.room === 'airport' ? pals.filter(f => LANDS[f.room]) : [], names = [...mine ? ['You'] : [], ...inside.map(f => f.name)], folks = R.folk.map(p => p.name), key = [names, folks, gone.map(f => f.name + f.room)].join('|');
  if (key !== peek.seen) { peek.seen = key; const el = $('peek-who'); el.replaceChildren(); if (names.length) { const b = document.createElement('b'); b.textContent = `${listNames(names)} ${names.length > 1 || mine ? 'are' : 'is'} here. `; el.append(b); } for (const [id, L] of Object.entries(LANDS)) { const there = gone.filter(f => f.room === id); if (there.length) el.append(`${listNames(there.map(f => f.name))} ${there.length > 1 ? 'are' : 'is'} in ${L.the || L.name}. `); } el.append(folks.length ? `Neighbours here: ${folks.join(', ')}.` : 'No neighbours here right now.'); }
}
$('unpeek').onclick = closePeek;
$('peek').addEventListener('pointerdown', e => { if (e.target === $('peek')) closePeek(); });
// Walk there: out of wherever you are, then along the street to the door
$('peek-go').onclick = () => { walkTo = peek.room; closeMap(); };
function onward() {
  if (seek) {
    const p = seek, room = p.room || 'town', B = doorFor(room);
    if (here.id === room) { seek = null; goalPerson = p; if (p.pace) p.busy = Math.max(p.busy, clock + 9); path = route(beside(p)); return; }
    if (abroad()) return void (seek = null);
    if (cart?.items.length) { seek = null; return news('Pay for your things first, then we can go'); }
    // up or down the stairs in the same building, or along the street to the right door
    const d = here === TOWN ? stops.find(s => s.room === 'town' && s.leads === B) : doorFor(here.id) === B ? stops.find(s => s.room === here.id && s.stairs) : null;
    if (here !== TOWN) return goThrough(d || stops.find(s => s.room === here.id && s.leads === 'town') || stops.find(s => s.room === here.id && s.leads));
    goalPerson = d; path = route(beside(d)); return;
  }
  if (here === TOWN) { const d = stops.find(s => s.room === 'town' && s.leads === walkTo); walkTo = null; path = route(beside(d)); return; }
  if (abroad()) { const p = walkTo; walkTo = null; if (p.spot) path = route(p.spot); return; }
  if (cart?.items.length) return void (walkTo = null);
  goThrough(stops.find(s => s.room === here.id && s.leads === 'town') || stops.find(s => s.room === here.id && s.leads));
}

/* ---------- Input ---------- */

const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
const held = new Set();

// The keys drawn on the instructions go down when you press the real ones
const capsFor = e => document.querySelectorAll(`kbd[data-k="${e.code}"]`);
addEventListener('keydown', e => capsFor(e).forEach(k => k.classList.add('down')));
addEventListener('keyup', e => capsFor(e).forEach(k => k.classList.remove('down')));
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.code], onButton = document.activeElement?.matches('button, a');
  if (mode === 'walk') {
    if (k) { held.add(k); walkTo = seek = null; path = []; goalPerson = null; e.preventDefault(); }
    else if (e.code === 'KeyR') toggleRain(); else if (e.code === 'KeyN') toggleNight(); else if (e.code === 'KeyM') openMap(); else if (e.code === 'KeyC') openPanel('look'); else if (e.code === 'KeyF' && LINE) openPals(); else if ((e.code === 'KeyT' || e.code === 'KeyE' || e.code === 'Enter' && !near && !onButton) && wire.state === 'in' && !$('sayer').hidden) { e.preventDefault(); toggleSayings(); } else if (e.code === 'Escape') openPanel('setup');
    else if ((e.code === 'Space' || e.code === 'Enter') && !(onButton && document.activeElement.id !== 'prompt')) {
      e.preventDefault();
      if (near && !e.repeat) interact(near);
    }
    return;
  }
  if (mode === 'zoom') return;
  if (mode === 'panel') { if (e.code === 'Escape') { e.preventDefault(); closePanel(); } return; }
  if (mode === 'map') {
    if (peek) { if (e.code === 'Escape' || e.code === 'KeyM') { e.preventDefault(); closePeek(); } return; }
    if (e.code === 'Escape' || e.code === 'KeyM') closeMap();
    else if (k) { e.preventDefault(); panMap(scroll.pan.x + ((k === 'r') - (k === 'l')) * 40, scroll.pan.y + ((k === 'd') - (k === 'u')) * 40); }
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
  // tapping anywhere moves a conversation along, unless there is something to choose
  if (mode === 'talk' && $('choices').children.length === 1) return void $('choices').firstChild.click();
  if (mode !== 'walk') return; walkTo = seek = null;
  canvas.setPointerCapture(e.pointerId);
  const p = point(e);
  const inside = ([x0, y0, x1, y1]) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;
  goalPerson = [...spots, ...palsHere()].find(s => s.hit ? inside(s.hit) : Math.abs(p.x - s.x) < (s.sit ? 14 : 20) && p.y < s.y + 8 && p.y > s.y - Math.abs(s.h) - 8) || null;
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

const blocked = (x, y) => x < 0 || x >= here.w || here.walls[(y >> 1) * here.mw + (x >> 1)] !== 0;

// A planned path keeps a small gap from walls, so you never catch on a corner.
const tight = (x, y) => [[-2, -2], [2, -2], [-2, 2], [2, 2]].some(([a, b]) => blocked(x + a, y + b));

// Finds a way around the shops: spread out over a grid from where you stand, then walk back from the closest point reached.
const CELL = 8;
function grid() {
  if (!here.grid) { const GW = Math.ceil(here.w / CELL), GH = Math.ceil(here.h / CELL); here.grid = { GW, GH, open: Array.from({ length: GW * GH }, (_, i) => !tight((i % GW + .5) * CELL, ((i / GW | 0) + .5) * CELL)) }; }
  return here.grid;
}
function clear(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
  for (let i = 1; i <= n; i++) if (tight(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
  return true;
}
function route(goal) {
  if (!blocked(goal.x, goal.y) && clear(me, goal)) return [goal];
  const { GW, GH, open } = grid(), from = Math.floor(me.y / CELL) * GW + Math.floor(me.x / CELL);
  const prev = new Int32Array(GW * GH).fill(-1), queue = [from];
  prev[from] = from;
  const at = i => ({ x: (i % GW + .5) * CELL, y: ((i / GW | 0) + .5) * CELL });
  // in a narrow gap the squares around you can all be too tight, so also start from any open one you can squeeze through to
  const free = b => { const n = Math.ceil(Math.hypot(b.x - me.x, b.y - me.y)); for (let i = 1; i <= n; i++) if (blocked(me.x + (b.x - me.x) * i / n, me.y + (b.y - me.y) * i / n)) return false; return true; };
  if (!open[from]) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const n = from + b * GW + a; if (open[n] && prev[n] < 0 && free(at(n))) { prev[n] = from; queue.push(n); } }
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
    let j = Math.min(cells.length - 1, i + 90);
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
  if (walkTo || seek && !goalPerson && !path.length && !held.size) return void onward();
  let dx = 0, dy = 0, dist = 122 * dt;
  if (held.size) { dx = held.has('r') - held.has('l'); dy = held.has('d') - held.has('u'); }
  else if (path.length) {
    dx = path[0].x - me.x; dy = path[0].y - me.y;
    const d = Math.hypot(dx, dy);
    if (d < 1) { path.shift(); return; }
    dist = Math.min(dist, d);
  } else if (goalPerson) {
    const p = goalPerson; goalPerson = null;
    const q = p.spot || p; if (Math.hypot(q.x - me.x, q.y - me.y) < (p.spot ? 26 : 44)) return void interact(p);
  }
  me.moving = false;
  if (!dx && !dy) return;
  // walking into a doorway takes you through it
  const way = stops.find(d => d.leads && d.room === here.id && (d.stairs ? dx * (d.right ? -1 : 1) < 0 && Math.abs(dx) >= Math.abs(dy) && (me.x - d.x) * (d.right ? -1 : 1) > -4 && (me.x - d.x) * (d.right ? -1 : 1) < 15 && Math.abs(me.y - d.y) < 13 : Math.abs(d.x - me.x) < 13 && Math.abs(dy) >= Math.abs(dx) && (here === TOWN ? dy < 0 && me.y > d.y - 4 && me.y < d.y + 9 : dy > 0 && me.y > d.y - 8)));
  if (way) return void goThrough(way);
  // and walking into a curtain takes you behind it
  if (here === rooms.arkedatas && dy < 0 && -dy >= Math.abs(dx) && me.y < 88) { const c = stops.find(s => s.id === 'booth' && Math.abs(s.x - me.x) < 16); if (c) return void interact(c); }
  greet();
  if (step(me, dx, dy, dist, blocked) < dist * .1 && path.length) path = [];
}

// Brush past a neighbour and they say a quick hello. Nothing to click: to talk properly, tap them or press Space.
const HELLOS = ['Eh, hello!', 'Hi, dik!', 'Oops, sorry!', 'Careful, careful!', 'Hi hi!', 'Nice umbrella!'];
let hellos = 0;
function greet() {
  if (here !== TOWN) return;
  const p = walkers.find(w => Math.hypot(w.x - me.x, w.y - me.y) < 17 && w.busy < clock && (w.hello || 0) < clock);
  if (!p) return;
  let line = HELLOS[hellos++ % HELLOS.length]; if (line === 'Nice umbrella!' && !raining) line = 'Hello, hello!';
  play('hello'); p.hello = clock + 45; bubble(p, line, 1.8);
}

function stroll(dt) {
  for (const w of walkers) {
    w.moving = false;
    if (w.busy > clock) continue;
    // stop and look at you when you are right in front of them
    if (mode === 'walk' && !me.moving && w.ignoreMe < clock && Math.hypot(me.x - w.x, me.y - w.y) < 25) { face(w, me); continue; }
    const t = crossing(w.to, w.off), dx = t.x - w.x, dy = t.y - w.y, d = Math.hypot(dx, dy);
    if (d < 1) {
      // pick the next point, without turning straight back unless it is a dead end
      const all = NEXT[w.to], next = all.length > 1 ? all.filter(n => n !== w.at) : all;
      w.seed = (w.seed * 73 + 41) % 997;
      w.at = w.to; w.to = next[w.seed % next.length];
    } else step(w, dx, dy, Math.min(d, w.pace * dt), () => false);
  }
}

// People who walk around inside a room, like Faiz with his tray
function serve(dt) {
  for (const p of here.folk) if (p.path) {
    p.moving = false; p.leg ||= 0; if ((p.rest = (p.rest || 0) - dt) > 0 || goalPerson === p) continue;
    const [x, y] = p.path[p.leg], d = Math.hypot(x - p.x, y - p.y);
    if (d < 1) { p.leg = (p.leg + 1) % p.path.length; if (p.leg % 2 === 0) { p.rest = 2.4; p.dir = 'd'; } } else { p.walked ||= 0; step(p, x - p.x, y - p.y, Math.min(d, 34 * dt), () => false); }
  }
}

function findNear() {
  near = null; let best = 1;
  for (const s of [...spots, ...palsHere()]) { if (s.pal && wire.main && near) continue;   // in a crowd, doors and things come before waving
    if (s.id === 'loch' && rooms.uk.nessie?.up > .1 || s.id === 'basket' && cart && needShop() || loved && loved.c === s && clock - loved.at < 3.4) continue; const q = s.spot || s, d = Math.hypot(q.x - me.x, (q.y - me.y) * 1.2) / (s.leads ? 24 : s.spot ? 30 : s.pal && wire.main ? 28 : 42); if (d < best) { best = d; near = s; } }
}
const who = id => crew.find(p => p.id === id);
const target = () => who(['uncle', 'makcik', 'pakdin', 'makcik', 'uncle', 'neksom', 'melur', 'neksom', 'neksom', 'neksom', 'pakdin', 'melur', undelivered()[0], 'melur', 'zul', 'neksom', 'amir', 'amir', 'uncle'][stage] || (!errand ? '' : errand.step === 0 ? errand.from : errand.step === 2 ? errand.to : { shop: 'makcik', bunga: 'melur', kek: 'zul' }[errand.kind]));
// Where to go for that from here: the person, the door they are behind, or the way out
function nextStop() {
  if (needShop() && here === rooms.runcit) { const next = !cart ? 'basket' : SHELF[stillToBuy()[0]]; if (next) return stops.find(s => s.room === 'runcit' && s.id === next); }
  if (needFlowers() && here === rooms.bunga && !cart) return stops.find(s => s.id === 'stems');
  if (needCake() && here === rooms.kek && !cart?.items.some(i => i.cake)) return stops.find(s => s.id === 'decor');
  if (stage === 17 && here === rooms.arked && tokens) return stops.find(s => s.id === 'kapcai');
  if (here === rooms.rumah && (stage === 8 || stage === 9)) { const id = stage === 9 ? 'stove' : TALAM.find(([n]) => !kit.some(k => k.name === n))?.[1]; if (id) return stops.find(s => s.room === 'rumah' && s.id === id); }
  if (cart?.items.length) return who(TILLS[here.id].id);   // the counter first, if you owe money
  if (here === rooms.airport && Object.values(LANDS).some(L => stamped(L) < L.marks.length)) return who('farah');
  const L = abroad(); if (L) { // on a trip the arrow shows the way to the next stamp. At the stone circle it helps you find the sheep, once you have read the sign
    if (here === rooms.kenya && here.quest?.step === 1) return near?.id === 'baby' ? near : { x: here.dog.x, y: here.dog.y, h: 30 }; if (here === rooms.kenya && here.quest?.step === 2) return spots.find(s => s.id === 'family');   // looking for Kito: follow the dog, then bring him home
    const next = L.marks.find(([id]) => !trip.stamps.includes(id)); if (!next) return null;
    if (next[0] === 'kito') return spots.find(s => s.id === 'wanjiru'); if (next[0] === 'stones' && here.read) return spots.find(s => s.id === 'sheep' && !here.found.has(s.n)); return spots.find(s => s.id === L.stops[next[0]]);
  }
  const p = target(); if (!p) return null;
  const room = p.room || 'town'; if (room === here.id) return p;
  return stops.find(s => s.room === here.id && s.leads === (here === TOWN ? room : 'town')) || stops.find(s => s.room === here.id && s.leads);
}

/* ---------- Living things that aren't people ---------- */

const rnd = (a, b) => a + Math.random() * (b - a);
// Fish: koi that stay in the pond, and small shoals in the sea
const koi = Array.from({ length: 9 }, (_, i) => ({ x: i % 2 ? 1432 : 1322, y: 385 + i * 3, a: i, v: rnd(8, 15), img: art.koi[i % 3], pond: 1 }));
const shoals = [[200, 1180, 0, 5], [480, 1150, 1, 6], [700, 1260, 2, 4], [760, 1215, 0, 5], [860, 1345, 1, 5], [1060, 1220, 0, 6], [1160, 1320, 2, 5], [1260, 1180, 1, 5], [1400, 1230, 0, 6], [1580, 1250, 2, 4], [1700, 1150, 1, 5], [420, 1300, 2, 4]]
  .map(([x, y, k, n], i) => ({ x, y, v: (i % 2 ? 1 : -1) * rnd(12, 24), k, turn: rnd(4, 12), fish: Array.from({ length: n }, (_, j) => ({ dx: (j % 3) * 22 - 20 + rnd(-5, 5), dy: (j / 3 | 0) * 14 + j % 2 * 7 + rnd(-3, 3), p: rnd(0, 6) })) }));
function swim(dt) {
  for (const f of koi) {
    f.a += Math.sin(clock * .7 + f.v) * dt * .9;
    const nx = f.x + Math.cos(f.a) * 14, ny = f.y + Math.sin(f.a) * 10;
    if (!inPond(nx, ny, -5)) f.a += 2.6 * dt; else { f.x += Math.cos(f.a) * f.v * dt; f.y += Math.sin(f.a) * f.v * .7 * dt; }
  }
  for (const s of shoals) {
    s.x += s.v * dt; s.turn -= dt;
    if (s.x < 60 || s.x > WORLD_W - 60 || s.turn < 0) { s.v = s.x < 60 ? Math.abs(s.v) : s.x > WORLD_W - 60 ? -Math.abs(s.v) : -s.v; s.turn = rnd(8, 18); }
  }
}
// Small animals pick a nearby spot, wander over, then rest
const critter = (kind, x, y, r, v, ok) => ({ kind, hx: x, hy: y, x, y, tx: x, ty: y, r, v, rest: rnd(0, 3), flip: false, moving: false, ok: ok || ((a, b) => !blocked(a, b)) });
const critters = [
  ...[[268, 884], [430, 886], [850, 886], [1014, 884]].flatMap(([x, y], i) => [critter('hen', x, y, 26, 16), critter('chick', x + 9, y + 3, 24, 20), ...(i % 2 ? [] : [critter('chick', x - 9, y + 4, 24, 20)])]),
  ...[[1310, 408], [1336, 390], [1440, 398]].map(([x, y]) => critter('duck', x, y, 30, 9, (a, b) => inPond(a, b, -8))),
  ...[[330, 1040], [560, 1036], [1240, 1034], [1700, 1030]].map(([x, y]) => critter('crab', x, y, 34, 22)),
];
const roam = dt => critters.forEach(c => amble(c, dt));
const gulls = Array.from({ length: 5 }, (_, i) => ({ x: i * 420, y: 1030 + i * 71 % 300, v: 34 + i * 6 }));
const wings = [[1330, 455, '#ffd75a'], [1650, 455, '#f08aa8'], [1640, 585, '#ffffff'], [1410, 508, '#b48ae0'], [390, 880, '#ffd75a'], [890, 880, '#f08aa8']];
const leaps = [];                  // fish jumping out of the sea, often a few in a row

/* ---------- Close-ups ---------- */

let openBox = null, zoom = null, sipping = 0;
const halfSize = im => { const g = sheet(Math.ceil(im.width / 2), Math.ceil(im.height / 2)); g.drawImage(im, 0, 0, im.width / 2, im.height / 2); return g.canvas; };
const picks = {};                  // drawn the first time you see them
const pic = i => picks[i.name] || (picks[i.name] = i.art());
const zg = $('close').getContext('2d');

function closeUp(t) {
  return new Promise(done => {
    const Z = ZOOMS[t.id], first = t.id === 'table';
    path = []; near = null; $('prompt').hidden = true; clearBubbles(); mode = 'zoom';
    if (Z && Z.cold) openBox = t.id;
    if (first) { standAt = null; me.seat = t.seat; me.back = { x: t.spot.x, y: t.spot.y }; }
    zoom = { id: t.id, Z, done, picked: null, plates: [], queue: [], hot: -1, was: document.activeElement }; if (first && meal && cart?.items.some(i => i.plate)) Object.assign(zoom, meal);
    // the camera moves in on the spot first, then the close-up opens
    const k = scale / dpr, x = ((t.hit ? (t.hit[0] + t.hit[2]) / 2 : t.x) - cam.x) * k, y = ((t.hit ? (t.hit[1] + t.hit[3]) / 2 : t.y - 20) - cam.y) * k;
    canvas.style.transformOrigin = `${x}px ${y}px`; canvas.classList.add('near');
    setTimeout(() => { if (!zoom) return; $('zoom').hidden = false; showBag(); fitZoom(); if (first) { if (zoom.plates.length) { eating('Faiz kept everything for you.'); zoom.plates.forEach((p, i) => p.eaten > 2 && nextDish(zoom, i)); } else tableStart(); } else if (t.id === 'stems') { bunch ||= { stems: [], paper: -1, ribbon: -1 }; cart = null; showGoal(); showBag(); makeBunch(); } else if (t.id === 'cook') cooking(); else if (t.id === 'safari') driveStart(); else if (t.id === 'feeding') feedStart(); else if (t.id === 'postcard') postcardStart(); else if (t.id === 'museum') museumStart(); else if (t.id === 'oldmuseum') museumStart(HALL, '', 'It is cool and quiet in here. Five old things to see, and one of them is looking at you.'); else if (t.id === 'tea') teaStart(); else if (t.id === 'eye') eyeStart(); else if (t.id === 'maze') mazeStart(); else if (t.id === 'symbols') signsStart(); else if (t.id === 'sail') sailStart(); else if (t.id === 'tv') tvStart(); else if (t.id === 'booth') boothStart(t.theme); else if (CABINETS[t.id]) machine(t.id); else if (t.id === 'decor') { cake ||= { sponge: 0, icing: 0, drip: 0, tops: [] }; if (cart) { cart.items = cart.items.filter(i => !i.cake); if (!cart.items.length) cart = null; } showGoal(); showBag(); decorate(); } else shelfStart(); }, calm ? 0 : 620);
  });
}
function leaveZoom() {
  const z = zoom; if (!z) return;
  if (arc) endPlay(); if (zoom.id === 'maze' || zoom.id === 'safari') { screenOn(false); $('pad').style.display = ''; } if (zoom.id === 'booth') boothLeave(); if (zoom.id === 'table') meal = { plates: zoom.plates, queue: zoom.queue, last: zoom.last }; zoom = null; openBox = null; sipping = 0; $('zoom').hidden = true; canvas.classList.remove('near');
  if (me.seat) { me.seat = null; Object.assign(me, me.back, { dir: 'd', flip: false }); }
  mode = 'walk'; canvas.focus(); showBag(); z.done(); checkMissions();
}
function fitZoom() {
  if (!zoom) return;
  const area = $('zoom'), room = (area.clientHeight || innerHeight) - $('note').offsetHeight - 40, k = Math.max(1, Math.floor(Math.min(((area.clientWidth || innerWidth) - 24) * dpr / ZW, room * dpr / ZH))) / dpr;
  $('stage').style.width = ZW * k + 'px'; $('stage').style.height = ZH * k + 'px';
}
addEventListener('resize', fitZoom);

// Buttons under the picture, and see-through buttons on top of the things in it
function acts(list, grid) {
  $('acts').className = grid ? grid > 2 ? 'grid six' : grid > 1 ? 'grid five' : 'grid' : '';
  $('acts').replaceChildren(...list.map(([name, run, note, quiet]) => { const el = document.createElement('button'); el.textContent = name; if (note) { const s = document.createElement('small'); s.textContent = note; el.append(s); } if (quiet) el.classList.add('quiet'); el.onclick = run; return el; }));
  fitZoom();
}
function hotspots(list) {
  $('hot').replaceChildren(...list.map(({ name, x, y, w, h, run, label, need }, i) => {
    const el = document.createElement('button'); el.setAttribute('aria-label', name); if (label) { const s = document.createElement('span'); s.textContent = label; if (need) s.className = 'need'; el.append(s); }
    Object.assign(el.style, { left: (x - 3) / ZW * 100 + '%', top: (y - 3) / ZH * 100 + '%', width: (w + 6) / ZW * 100 + '%', height: (h + 6) / ZH * 100 + '%' });
    el.onclick = run; el.onpointerenter = el.onfocus = () => { if (zoom) zoom.hot = i; }; el.onpointerleave = el.onblur = () => { if (zoom && zoom.hot === i) zoom.hot = -1; };
    return el;
  }));
}
function tell(title, text) { $('zoom-title').textContent = title; $('zoom-text').textContent = text; fitZoom(); }

function shelfStart(again) {
  const { Z } = zoom, back = zoom.picked; zoom.picked = null; zoom.hot = -1;
  hotspots(Z.items.map(i => { if (!i.w) { const c = pic(i); i.w = c.width; i.h = c.height; if (i.base) { i.x = i.mid - (c.width >> 1); i.y = i.base - c.height + 2; } } return { ...i, run: () => pickUp(i) }; }));
  acts([[Z.done, leaveZoom, 0, 1]]); tell(Z.title, Z.text);
  $('hot').children[again ? Z.items.indexOf(back) : 0].focus({ preventScroll: true });
}
function pickUp(i) {
  play('pick'); zoom.picked = i; zoom.at = clock; hotspots([]); $('close').setAttribute('aria-label', i.name);
  const list = [], bare = i.price && here === rooms.runcit && !cart, words = (i.price ? `RM${rm(i.price)}. ` : '') + (i.by ? `By ${i.by}. ` : '') + i.text;
  if (i.price && !bare) list.push([here === rooms.runcit ? 'Put it in the basket' : 'Take it', () => { flyToCart(i); addToCart(i); if (here === rooms.runcit) shelfStart(1); else leaveZoom(); }]);
  if (stage === 8 && zoom.id === 'fridge' && i.name === 'Santan' && !kit.some(k => k.name === 'Santan')) list.push(['Take it for the kuih', () => { flyToCart(i); takeForKuih('Santan'); leaveZoom(); }]);
  list.push([zoom.id === 'fridge' ? 'Put it back quietly' : 'Put it back', () => shelfStart(1), 0, list.length]);
  acts(list); tell(i.name, bare ? words + ' You need a basket first. They are by the door.' : words); $('acts').firstChild.focus();
}

// Making a bouquet: tap the buckets, pick the paper and the ribbon, then wrap it
const wraps = {}, wrapped = b => wraps[JSON.stringify([b.stems, b.paper, b.ribbon])] ||= bouquetArt(b);
const bill = () => !bunch ? [] : [...bunch.stems.map(k => ({ name: FLOWERS[k].name, price: FLOWERS[k].price })), ...bunch.paper < 0 ? [] : [{ name: 'Paper', price: PAPER_PRICE }], ...bunch.ribbon < 0 ? [] : [{ name: 'Ribbon', price: RIBBON_PRICE }]];
// What is still missing from the list, the paper and the ribbon included
const flowersLeft = () => (needFlowers() || []).filter(k => !bunch.stems.includes(k)), wrapLeft = () => [...bunch.paper < 0 ? ['paper'] : [], ...bunch.ribbon < 0 ? ['ribbon'] : []];
function makeBunch(text) {
  const n = bunch.stems.length, inHot = [...$('hot').children].indexOf(document.activeElement), inActs = [...$('acts').children].indexOf(document.activeElement), left = flowersLeft(), missing = [...left.map(k => FLOWERS[k].name.toLowerCase()), ...wrapLeft()];
  hotspots(KINDS.map((k, i) => { const [x, y] = bucketAt(i); return { name: `${FLOWERS[k].name}, RM${rm(FLOWERS[k].price)}${left.includes(k) ? ', on the list' : ''}`, label: FLOWERS[k].name, need: left.includes(k), x: x + 3, y: y + 3, w: CELL_W - 6, h: CELL_H - 7, run: () => stem(k) }; }));
  tell(n || bill().length ? `Your bouquet, RM${rm(bill().reduce((t, i) => t + i.price, 0))}` : 'Make a bouquet', text || (needFlowers() && missing.length ? `Still needed: ${missing.join(', ')}.` : n >= 3 && missing.length ? `Now choose the ${missing.join(' and the ')}.` : needFlowers() ? 'Everything on the list is there. Tap Wrap it up.' : n ? n < MOST ? 'Tap a bucket to add another flower.' : 'That is as many as your hand can hold.' : 'Tap a bucket to pick a flower.'));
  const next = (key, list) => () => { bunch[key] = (bunch[key] + 2) % (list.length + 1) - 1; play('paper', 1); makeBunch(); };   // round to none again
  acts([['Paper: ' + (PAPERS[bunch.paper]?.[0].toLowerCase() || 'none'), next('paper', PAPERS)], ['Ribbon: ' + (RIBBONS[bunch.ribbon]?.[0] || 'none'), next('ribbon', RIBBONS)], ...n ? [['Take one out', () => { bunch.stems.pop(); bunch.at = 0; play('drop'); makeBunch(); }], ['Wrap it up', wrapUp]] : [], ['Step back', leaveZoom, 0, 1]], 2);
  (inActs >= 0 ? $('acts').children[Math.min(inActs, $('acts').children.length - 1)] : $('hot').children[Math.max(0, inHot)]).focus({ preventScroll: true });
}
function stem(k) {
  if (bunch.stems.length >= MOST) return makeBunch();
  bunch.stems.push(k); bunch.at = clock; play('pick'); makeBunch();
}
function wrapUp() {
  const left = flowersLeft(), wrap = wrapLeft();
  if (left.length) return makeBunch(`Not yet! ${asker()} also asked for ${left.map(k => FLOWERS[k].name.toLowerCase()).join(', ')}.`);
  if (bunch.stems.length < 3) return makeBunch('A little lonely. Pick at least three flowers.');
  if (wrap.length) return makeBunch(`Almost! Choose the ${wrap.join(' and the ')} first.`);
  cart = { items: bill() }; play('done'); leaveZoom(); showGoal();
}
function drawBench() {
  const n = bunch.stems.length, t = calm || !bunch.at ? 1 : Math.min(1, (clock - bunch.at) * 4), hot = zoom.hot;
  zg.drawImage(wrapped(t < 1 ? { ...bunch, stems: bunch.stems.slice(0, -1) } : bunch), 58, 20);
  if (t < 1) { const k = bunch.stems[n - 1], [x, y] = PLACED[n - 1], [bx, by] = bucketAt(KINDS.indexOf(k)), q = t * t; zg.drawImage(bloom(k), Math.round(bx + (36 + x - bx) * q), Math.round(by + (y - 2 - (FLOWERS[k].tall || 0) - by) * q - Math.sin(t * Math.PI) * 26)); }
  if (hot >= 0) { const [x, y] = bucketAt(hot); for (const [a, b, w, h] of [[0, 0, CELL_W, 2], [0, CELL_H - 3, CELL_W, 2], [0, 0, 2, CELL_H - 1], [CELL_W - 2, 0, 2, CELL_H - 1]]) box(zg, x + a, y + b, w, h, '#ffd75a'); }
}

// Decorating a cake works the same way: tap the bowls, change the cake with the buttons, then box it up
const icings = {}, iced = c => icings[JSON.stringify([c.sponge, c.icing, c.drip, c.tops])] ||= bigCake(c), cap1 = s => s[0].toUpperCase() + s.slice(1);
const cakeBill = () => !cake ? [] : [{ name: cakeName(cake.sponge), price: CAKE_PRICE, cake: 1 }, ...cake.tops.map(k => ({ name: TOPS[k].name, price: TOPS[k].price, cake: 1 }))];
const cakeName = s => cap1(SPONGE[s][0]) + ' cake';
const missingTops = () => { const w = needCake(); return !w ? [] : [...w.sponge === cake.sponge ? [] : [cakeName(w.sponge).toLowerCase()], ...w.tops.filter(k => !cake.tops.includes(k)).map(k => TOPS[k].name.toLowerCase())]; };
function decorate(text) {
  const n = cake.tops.length, left = missingTops(), inHot = [...$('hot').children].indexOf(document.activeElement), inActs = [...$('acts').children].indexOf(document.activeElement);
  hotspots(TOP_KINDS.map((k, i) => { const [x, y] = topAt(i); return { name: `${TOPS[k].name}, RM${rm(TOPS[k].price)}`, x: x + 3, y: y + 3, w: CELL_W - 6, h: CELL_H - 7, run: () => { if (cake.tops.length < MOST_TOPS) { cake.tops.push(k); cake.at = clock; play('pick'); } decorate(); } }; }));
  tell(`Your cake, RM${rm(cakeBill().reduce((t, i) => t + i.price, 0))}`, text || (left.length && innerWidth < 900 ? `Still needed: ${left.join(', ')}.` : n >= MOST_TOPS ? 'No more space! It is perfect. Stop there.' : n ? 'Tap a bowl to add more.' : 'Tap a bowl to put something on top.'));
  const next = (key, list) => () => { cake[key] = (cake[key] + 1) % list.length; cake.at = 0; play('drop'); decorate(); };
  acts([['Cake: ' + SPONGE[cake.sponge][0], next('sponge', SPONGE)], ['Icing: ' + ICING[cake.icing][0], next('icing', ICING)], ['Drip: ' + DRIP[cake.drip][0], next('drip', DRIP)], ['Take one off', () => { cake.tops.pop(); cake.at = 0; play('drop'); decorate(); }], ['Box it up', boxUp], ['Step back', leaveZoom, 0, 1]], 3);
  (inActs >= 0 ? $('acts').children[inActs] : $('hot').children[Math.max(0, inHot)]).focus({ preventScroll: true });
}
function boxUp() {
  const left = missingTops(); if (left.length) return decorate(`Not yet! ${asker()} also wants: ${left.join(', ')}.`);
  if (!cake.tops.length) return decorate('It looks a bit naked. Put something on top first.');
  cart ||= { items: [] }; cart.items.push(...cakeBill()); play('done'); leaveZoom(); showGoal();
}
function drawDecor() {
  const n = cake.tops.length, t = calm || !cake.at ? 1 : Math.min(1, (clock - cake.at) * 4), hot = zoom.hot; zg.drawImage(iced(t < 1 ? { ...cake, tops: cake.tops.slice(0, -1) } : cake), 45, 26);
  if (t < 1) { const k = cake.tops[n - 1], [sx, sy] = SPOTS[n - 1], [bx, by] = topAt(TOP_KINDS.indexOf(k)), q = t * t, x0 = bx + 24, y0 = by + 24; TOPS[k].art(zg, Math.round(x0 + (120 + sx - x0) * q), Math.round(y0 + (92 + sy - y0) * q - Math.sin(t * Math.PI) * 24)); }
  if (hot >= 0) { const [x, y] = topAt(hot); for (const [a, b, w, h] of [[0, 0, CELL_W, 2], [0, CELL_H - 3, CELL_W, 2], [0, 0, 2, CELL_H - 1], [CELL_W - 2, 0, 2, CELL_H - 1]]) box(zg, x + a, y + b, w, h, '#f0607a'); }
}

// Nek Som's TV: pick a channel from the menu, then sit back
const tvClock = () => calm ? Math.floor(clock / 2) * 2 : clock;
function tvStart() {
  delete zoom.ch; hotspots(CHANNELS.map((c, i) => { const [x, y] = tileAt(i); return { name: `${c.name}, ${c.note}`, x, y, w: TILE_W, h: TILE_H + 9, run: () => watch(i) }; }));
  tell('What to watch?', 'Nek Som gives you the remote. This is a big honour.'); acts([['Leave it on', leaveZoom, 0, 1], ['Switch it off', () => { onAir = -1; shareWorld(); play('switch', 0); leaveZoom(); }, 0, 1]]);
  $('hot').children[Math.max(0, onAir)].focus({ preventScroll: true });
}
function watch(i) {
  const c = CHANNELS[i]; onAir = i; shareWorld(); Object.assign(zoom, { ch: i, since: clock, line: 0, loop: 0 }); play('switch', 1); hotspots([]); $('close').setAttribute('aria-label', `${c.name}: ${c.note}`);
  tell(c.name, c.says[0]); acts([['Next channel', () => watch((i + 1) % CHANNELS.length)], ['All channels', tvStart], ['Stop watching', leaveZoom, 0, 1]]); $('acts').firstChild.focus({ preventScroll: true });
}
function drawTv() {
  const t = tvClock(), [x, y] = SCREEN; if (zoom.ch === undefined) return tvMenu(zg, t, zoom.hot);
  const c = CHANNELS[zoom.ch], s = t - zoom.since, line = Math.floor((clock - zoom.since) / 8) % c.says.length; if (line !== zoom.line) { zoom.line = line; tell(c.name, c.says[line]); }
  still2.clearRect(0, 0, TW, TH); c.draw(still2, Math.max(0, s)); zg.drawImage(still2.canvas, x, y);
  if (s < .35 && !calm) for (let i = 0; i < 260; i++) box(zg, x + Math.random() * TW | 0, y + Math.random() * TH | 0, 6, 1, i % 2 ? '#ffffff' : '#33283f');   // a bit of static when you change channel
  zg.globalAlpha = .07; for (let j = 0; j < TH; j += 2) box(zg, x, y + j, TW, 1, '#000000'); zg.globalAlpha = 1;
  // the crowd goes wild, and the cat gets a surprise
  const loop = c.draw === bola ? Math.floor((s + ROUND - 6) / ROUND) : c.draw === kartun ? Math.floor((s + 7) / 14) : 0; if (loop > zoom.loop) play(c.draw === bola ? 'cheer' : 'meow'); zoom.loop = loop;
}
// The same picture, small, on the set in the living room
function drawSet(p, cx, cy) {
  const x = p.x - (p.img.width >> 1) + 23 - cx, y = p.y - p.img.height + 8 - cy; if (onAir < 0) return box(g, x, y, 46, 29, '#1c1826');
  still2.clearRect(0, 0, TW, TH); CHANNELS[onAir].draw(still2, tvClock()); g.drawImage(still2.canvas, 0, 0, TW, TH, x, y, 46, 29);
}

/* ---------- The arcade ---------- */

// arc is the machine you are standing at: which one, the game itself, and whether you are playing, paused or finished
let arc = null, tokens = 0, greeted = false, unlucky = 0;
const arcade = () => saved.arcade ||= { best: {}, prizes: [] };
const addTokens = n => { tokens += n; play('token'); showGoal(); saveGame(); };
const winPrize = id => { const A = arcade(), fresh = !A.prizes.includes(id); if (fresh) A.prizes.push(id); remember({ arcade: A }); return fresh; };
// The score that beats uncle, if you have one
const topScore = () => Object.entries(arcade().best).find(([id, n]) => n > CABINETS[id].uncle);
const thumbs = matchMedia('(pointer: coarse)'), howTo = C => (thumbs.matches ? C.touch : C.keys) + '.', pickLine = l => l[Math.random() * l.length | 0];
function machine(id) {
  const C = CABINETS[id]; ARKED.fresh(id); arc = { id, C, phase: 'title', keys: {}, tap: {}, drag: null, G: null, at: clock }; screenOn(false); $('close').setAttribute('aria-label', C.name + ', waiting for a token');
  if (duel?.state === 'ready') { toPal(duel.to, { k: 'yes' }); tell(C.name, `Getting ready to play with ${duel.name}...`); return acts([['Step back', leaveZoom, 0, 1]]); }
  tell(C.name, `${C.how} ${howTo(C)}`); startButtons('Play', C.pair && friends.size ? [['Play with a friend', chooseFriend]] : []);
}
// The thumb buttons only show while you play on a touch screen
function screenOn(on) { $('stage').classList.toggle('playing', on); $('pad').hidden = !on || !thumbs.matches; }
function startButtons(word, extra = []) {
  const go = tokens ? [word, insert, `1 token, you have ${tokens}`] : ['Get tokens', () => { leaveZoom(); const p = who('amir'); goalPerson = p; path = route(beside(p)); }, 'from Abang Amir']; acts([...word === 'Play' ? [go, ...extra] : [...extra, go], ['Step back', leaveZoom, 0, 1]]); $('acts').firstChild.focus({ preventScroll: true });
}
function insert() {
  if (!tokens) return; tokens--; showGoal(); play('token'); const { C } = arc; Object.assign(arc, { G: C.make(Math.min(3, unlucky)), keys: {}, tap: {}, drag: null, end: 0, at: clock }); arc.G.pets = [petArt(saved.look, 1)];
  ready2(); resumePlay();
}
function ready2() { const { C } = arc; for (const b of $('pad').querySelectorAll('button')) b.hidden = !C.pad.includes(b.dataset.p); $('pad').querySelector('[data-p=a]').textContent = C.act; $('pad').style.display = C.pad.length ? '' : 'none'; $('pad').style.justifyContent = C.pad.includes('a') ? '' : 'center'; }
function resumePlay() {
  const { C } = arc; arc.phase = 'play'; screenOn(true); $('close').setAttribute('aria-label', C.name + ', playing'); tell(C.name, howTo(C) + (thumbs.matches ? '' : duel ? ' Esc to stop.' : ' Esc to pause.')); acts([duel ? ['Stop playing', leaveZoom, 0, 1] : ['Pause', pause, 0, 1]]); $('stage').focus({ preventScroll: true });
}
function pause() {
  if (arc?.phase !== 'play' || duel) return; arc.phase = 'pause'; letGo(); screenOn(false); tell('Paused', 'Take a break. The game waits for you.');
  acts([['Carry on', resumePlay], ['Stop playing', leaveZoom, 0, 1]]); $('acts').firstChild.focus({ preventScroll: true });
}
function endPlay() { if (duel) endDuel(); letGo(); arc = null; audio.quick = false; screenOn(false); }
function letGo() { if (arc) { arc.keys = {}; arc.tap = {}; arc.drag = null; } for (const b of $('pad').querySelectorAll('.down')) b.classList.remove('down'); }
function finished() {
  const { G, C, id } = arc, A = arcade(); arc.phase = 'over'; arc.at = clock; letGo(); screenOn(false); $('close').setAttribute('aria-label', C.name + ', game over'); saveGame();
  if (id === 'capit') {
    if (!G.won) { unlucky++; play('lost'); tell('So close!', pickLine(['It slipped. They always slip.', 'The claw is shy today. Try again.', 'Hold still, then drop. You can do it.'])); return startButtons('Try again'); }
    unlucky = 0; const p = G.won, fresh = winPrize(p.id), n = ARKED.PLUSH.filter(q => A.prizes.includes(q.id)).length; tell(`You won: ${p.name}!`, fresh ? `${p.say} That is ${n} of ${ARKED.PLUSH.length} plushies.` : 'You already have one, so you give this one to Xin Yi. She is very happy.');
    return startButtons('Play again', saved.look.charm === p.id ? [] : [['Hang it on my bag', () => { dress({ ...saved.look, charm: p.id }); play('pick'); tell('So cute!', 'It comes with you everywhere now. You can change it in your wardrobe, under Extras.'); startButtons('Play again'); }]]);
  }
  if (duel) return duelOver();
  const best = A.best[id] || 0, mine = G.score, beat = mine > C.uncle; wire.send({ t: 'score', g: id, n: mine }); G.record = mine > best; if (G.record) { A.best[id] = mine; remember({ arcade: A }); } play(beat ? 'win' : 'lost');
  const text = beat ? `${mine} points! Uncle only has ${C.uncle}.${stage === 17 ? ' Somebody has to tell him.' : ''}` : `${mine} points. Uncle has ${C.uncle}${mine > C.uncle * .6 ? '. So close!' : G.record && best ? ', but this is your best so far.' : '.'}`;
  tell(G.won ? 'Champion of the lorong!' : beat ? 'You beat uncle!' : G.record && best ? 'Your new best!' : 'Game over', text); if (beat && stage === 17) setStage(18); startButtons('Play again');
}
function stepArcade(dt) {
  audio.quick = arc.phase === 'play' && arc.id !== 'capit'; if (arc.phase !== 'play') return; const { G } = arc;
  for (let i = 0; i < 2; i++) { G.step(dt / 2, { ...arc.keys, tap: arc.tap, drag: arc.drag }); arc.tap = {}; }
  if (duel) shareDuel();
  for (const b of new Set(G.beeps)) play(b); G.beeps.length = 0; if (!G.over) return; if (!arc.end) arc.end = clock + .7; else if (clock > arc.end) finished();
}
const crt = sheet(AW, AH);
function drawArcade() {
  const { id, C, G, phase, keys } = arc, t = clock - arc.at, rows = phase === 'play' || phase === 'pause' ? [] : scoreRows(id); crt.globalAlpha = 1;
  if (phase === 'title') ARKED.attract(crt, id, t, rows, calm); else if (phase === 'over') ARKED.results(crt, G, id, rows, calm ? 0 : t); else G.draw(crt, calm);
  if (phase === 'pause') { crt.globalAlpha = .6; box(crt, 0, 0, AW, AH, '#160f30'); crt.globalAlpha = 1; sign(crt, 'BERHENTI SEKEJAP', AW / 2, 70, '#ffe45a', '#8a2a4a'); }
  zg.drawImage(crt.canvas, ...AT); if (!C.table) { zg.globalAlpha = .07; for (let y = 0; y < AH; y += 2) box(zg, AT[0], AT[1] + y, AW, 1, '#000000'); zg.globalAlpha = 1; }
  // the lights chase each other, and the joystick and buttons follow your hands
  const beat = calm ? 0 : Math.floor(clock * (phase === 'play' ? 8 : 4)); for (let i = 0; i < 24; i++) if ((i + beat) % 3 === 0) box(zg, 4 + i * 10, 4, 3, 3, ['#ffe45a', '#ffffff', '#8fe8f8'][i % 3]);
  if (C.table) { // the table has a row of lights for each player instead of a joystick
    const n = duel || G?.vs ? 5 : 3, { ours = 0, theirs = 0 } = G?.peek?.() || {}; for (let i = 0; i < n; i++) for (const [x, on, c] of [[22 + i * 13, i < ours, '#ffd23e'], [ZW - 22 - i * 13, i < theirs, '#6fe0a0']]) { oval(zg, x, 178, 5, 5, dk(C.body, .5)); oval(zg, x, 178, 4, 4, on ? c : '#24407a'); if (on) box(zg, x - 2, 175, 2, 1, '#ffffff'); } const pet = G?.pets?.[0]; if (pet) petAt(zg, pet.sit[calm ? 0 : Math.floor(clock * 1.4) & 1], ZW / 2, ZH - 2); return;
  }
  const x = 52 + ((keys.r ? 1 : 0) - (keys.l ? 1 : 0)) * 6, y = 168 + ((keys.d ? 1 : 0) - (keys.u ? 1 : 0)) * 3; for (let i = 0; i < 10; i++) box(zg, Math.round(52 + (x - 52) * i / 10) - 1, Math.round(178 + (y - 178) * i / 10), 4, 2, '#c4ccd8'); oval(zg, x, y, 7, 6, OUT); oval(zg, x, y, 6, 5, '#e0404a'); box(zg, x - 3, y - 3, 3, 2, '#ffb0a8');
  [[168, '#ffe45a', keys.a || arc.drag], [196, '#5fc8e8', keys.u]].forEach(([bx, c, on]) => { const h = on ? 0 : 3; oval(zg, bx, 178, 9, 5, dk(c, .4)); oval(zg, bx, 178 - h, 9, 5, c); box(zg, bx - 5, 176 - h, 5, 1, '#ffffff'); });
}
// Keyboard, thumbs, or a finger dragged across the screen
const STICK = { ...KEYS, Space: 'a' };
addEventListener('keydown', e => {
  if (!arc || arc.phase !== 'play' && arc.phase !== 'pause' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) duel ? leaveZoom() : arc.phase === 'play' ? pause() : resumePlay(); return; }
  const k = STICK[e.code]; if (arc.phase !== 'play' || !k || k === 'a' && document.activeElement?.matches('#acts button')) return;
  e.preventDefault(); e.stopPropagation(); if (!e.repeat) { arc.keys[k] = 1; arc.tap[k] = 1; }
}, true);
addEventListener('keyup', e => { const k = STICK[e.code]; if (arc && k) delete arc.keys[k]; });
addEventListener('blur', () => pause());
for (const b of $('pad').querySelectorAll('button')) {
  const k = b.dataset.p, up = () => { b.classList.remove('down'); if (arc) delete arc.keys[k]; };
  b.addEventListener('pointerdown', e => { if (arc?.phase !== 'play') return; e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); arc.keys[k] = 1; arc.tap[k] = 1; });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up); b.addEventListener('contextmenu', e => e.preventDefault());
}
let dragFrom = null;
$('zoom').addEventListener('pointerdown', e => { if (arc?.phase !== 'play' || !(arc.C.drag || arc.C.tap) || e.target.closest('button')) return; if (arc.C.tap) { arc.keys.a = 1; arc.tap.a = 1; dragFrom = { id: e.pointerId }; $('zoom').setPointerCapture(e.pointerId); return; } dragFrom = { x: e.clientX, y: e.clientY, id: e.pointerId }; $('zoom').setPointerCapture(e.pointerId); arc.drag = { x: 0, y: 0 }; });
$('zoom').addEventListener('pointermove', e => { if (!dragFrom || e.pointerId !== dragFrom.id || !arc?.drag) return; const k = ZW / $('stage').clientWidth * 1.3; arc.drag = { x: (e.clientX - dragFrom.x) * k, y: (e.clientY - dragFrom.y) * k }; });
for (const t of ['pointerup', 'pointercancel']) $('zoom').addEventListener(t, e => { if (e.pointerId !== dragFrom?.id) return; dragFrom = null; if (arc) { arc.drag = null; if (arc.C.tap) delete arc.keys.a; } });

// Kuih talam, step by step. Steaming is about timing: lift the lid while the needle is in the green.
async function cookWith(t) {
  pan ||= { step: 'mix', stir: 0, go: 0, round: 0 };
  await closeUp({ ...t, id: 'cook' });
  if (pan?.step !== 'done') return;
  await say('Nek Som', '(She closes her eyes and chews.) Salty on top, sweet below. Exactly right.');
  await say('Nek Som', 'I packed one box for Pak Din, at the end of the jetty. Don\'t tell him who sent it. He will know.', 'Take the box');
  pan = null; setStage(10);
}
function cooking(text) {
  const P = pan, go = (title, words, list) => { hotspots([]); tell(title, text || words); acts([...list, ...P.step === 'done' ? [] : [['Step back', leaveZoom, 0, 1]]]); $('acts').firstChild.focus({ preventScroll: true }); };
  if (P.step === 'mix') return go('Mix it', P.stir ? ['', 'Flour, sugar and santan. Keep going.', 'In goes the pandan juice.', 'Almost smooth. Nek Som nods.', 'So green, and no lumps!'][P.stir] : 'Everything is in the bowl. Give it a good stir.', [P.stir < 4 ? ['Stir', () => { P.stir++; P.go = clock + .6; play('sip'); cooking(); }] : ['Pour the green layer', () => pour(0)]]);
  if (P.step === 'pour') return go(P.pour ? 'The white layer' : 'The green layer', P.pour ? 'Thick santan with a little salt. Slowly, slowly.' : 'It spreads out by itself, all the way to the edge.', [['Put it in the steamer', steam]]);
  if (P.step === 'steam') return go(P.round ? 'Steam it again' : 'Steam it', P.round ? 'The white layer cooks faster. Lift the lid in the green!' : 'Watch the needle. Lift the lid when it is in the green part.', [['Lift the lid', lift]]);
  if (P.step === 'cut') return go('Cut it', P.cuts ? 'Now across, so every piece comes out slanted.' : 'Let it cool first. Okay, it is cool enough.', [[P.cuts ? 'Cut across' : 'Cut', () => { P.cuts++; play('switch', 1); if (P.cuts > 1) { const z = zoom; acts([]); setTimeout(() => { P.step = 'done'; play('done'); if (zoom === z) cooking(); }, calm ? 200 : 900); } else cooking(); }]]);
  go('Kuih talam!', 'Two layers, no cracks. Nek Som is very quiet. Good sign!', [['Give Nek Som a taste', leaveZoom]]);
}
function pour(n) { Object.assign(pan, { step: 'pour', pour: n, at: clock }); play('sip'); cooking(); }
function steam() { pan[pan.pour ? 'white' : 'green'] = 1; Object.assign(pan, { step: 'steam', at: clock, secs: (pan.round ? 1.5 : 2) * (calm ? 1.6 : 1), lift: 0, tries: 0 }); play('stairs'); cooking(); }
function lift() {
  if (pan.lift > clock) return;
  const P = pan, z = zoom, at = needleAt(P, clock), good = at >= OKAY[0] && at <= OKAY[1] || ++P.tries > 3;
  P.stop = at; P.lift = clock + (calm ? .3 : .9); play(good ? 'order' : 'drop'); acts([]); tell($('zoom-title').textContent, good ? 'Steady... and done!' : 'Hmm, let me see...');
  setTimeout(() => {
    if (good && !P.round++) { if (zoom === z) return pour(1); return void Object.assign(P, { step: 'pour', pour: 1, at: clock }); }
    if (good) { Object.assign(P, { step: 'cut', cuts: 0 }); delete P.pour; }
    else P.at = clock - at * P.secs;
    if (zoom === z) cooking(good ? '' : P.tries > 2 ? 'Nek Som holds your hand this time. "Any moment now... just lift it."' : at < OKAY[0] ? 'Still wobbly! Close it, close it. Try again.' : 'A bit too long, but Nek Som pretends not to see. Try again.');
  }, calm ? 300 : 900);
}

// Sitting down in Kedai Kopi
const TOOLS = { mee: 0, nasi: 1, telur: 1, laksa: 1, cendol: 1 };   // what you eat it with, if not your hands
const PLACES = [[78, 124], [0, 116], [156, 116], [78, 64], [0, 66], [156, 66]];   // the nearest places first, then the row behind
let meal = null;   // what is left on the table if you get up before you pay
const dishName = m => m.name.toLowerCase(), isDrink = p => p.id === 'kopi' || p.id === 'teh';
function plateSpots(verb) { hotspots(zoom.plates.map((p, i) => ({ name: (verb ? isDrink(p) ? 'Sip your ' : 'Eat your ' : 'Your ') + p.name, x: PLACES[i][0] + 6, y: PLACES[i][1] + 10, w: 72, h: 46, run: () => bite(i) }))); }
const waiting = () => zoom.queue.length ? ` Still in the kitchen: ${zoom.queue.map(dishName).join(', ')}.` : '';
function tableStart() {
  zoom.menu = true; plateSpots(); const n = zoom.plates.length;
  tell(n ? 'Anything else?' : 'Your table', n ? `Faiz has his notebook ready.${waiting()}` : 'Faiz comes over with a notebook. "Yes, kak? What would you like?"');
  acts([...MENU.map(m => [m.name, () => order(m), `RM${rm(m.price)}, ${m.note}`]), [n ? 'Back to my food' : 'Leave the table', n ? eating : leaveZoom, n ? 'no more for now' : 'maybe later', 1]], 1);
  $('acts').firstChild.focus({ preventScroll: true });
}
function order(m) {
  if (m.id === 'kopi' && stage < 5) return tell('No kopi yet', 'Faiz whispers: "Sorry, kak. No susu pekat. Uncle is waiting for somebody very kind to get some."');
  play('order'); const z = zoom; acts([]); hotspots([]); tell(`"Satu ${dishName(m)}!"`, 'Faiz shouts it across the shop. Something sizzles.');
  setTimeout(() => {
    if (zoom !== z) return; addToCart(m, 1);
    // a finished plate gets cleared first. When all six places are taken, the dish waits in the kitchen
    let i = z.queue.length ? -1 : z.plates.findIndex(p => p.eaten > 2); if (i < 0 && z.plates.length < PLACES.length) i = z.plates.length;
    if (i < 0) { z.queue.push(m); return eating(`"Table is full already, kak! Finish one and I bring the ${dishName(m)}."`); }
    serveDish(z, i, m); eating();
  }, calm ? 300 : 1300);
}
function serveDish(z, i, m) { z.plates[i] = { ...m, eaten: 0, at: clock }; z.last = i; }
// Faiz takes an empty plate away and puts the next dish in its place
function nextDish(z, i) {
  setTimeout(() => {
    if (zoom !== z || !z.queue.length || !(z.plates[i]?.eaten > 2)) return; const m = z.queue.shift(), here2 = !z.menu && z.last === i, last = z.last; serveDish(z, i, m); play('order');
    if (here2) eating(`Faiz takes the empty plate away. "And your ${dishName(m)}, kak!"`); else { z.last = last; plateSpots(!z.menu); }
  }, calm ? 600 : 1500);
}
function eating(text) {
  zoom.menu = false; const p = zoom.plates[zoom.last], more = zoom.queue.length;
  plateSpots(1);
  tell(p.name, typeof text === 'string' ? text : p.eaten > 2 ? 'All finished.' : p.eaten ? 'Still good.' : isDrink(p) ? 'Hot! Blow on it first.' : 'Here you go, kak. Careful, it is hot.');
  const next = p.eaten < 3 ? zoom.last : zoom.plates.findIndex(q => q.eaten < 3), list = [], q = zoom.plates[next]; zoom.next = next;
  if (q) list.push([q === p ? isDrink(q) ? 'Take a sip' : 'Take a bite' : `${isDrink(q) ? 'Drink' : 'Eat'} the ${dishName(q)}`, () => bite(next)]);
  list.push(['Order something else', tableStart, 0, q || more], ['Leave the table', leaveZoom, 0, 1]);
  acts(list); $('acts').firstChild.focus({ preventScroll: true });
}
function bite(i) {
  const p = zoom.plates[i]; zoom.last = i;
  if (p.eaten > 2) return eating('All finished. The plate is so clean, Faiz thinks it is new.');
  play(isDrink(p) ? 'sip' : 'bite'); p.eaten++; p.at = clock; if (isDrink(p)) { sipping = 1; const z = zoom; setTimeout(() => { if (zoom === z) sipping = 0; }, 900); }
  eating(p.say[p.eaten - 1]); if (p.eaten > 2 && zoom.queue.length) nextDish(zoom, i);
}
$('zoom').addEventListener('keydown', e => {
  if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); return zoom.picked ? shelfStart(1) : leaveZoom(); }
  const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code]; if (!d) return;
  const all = [...$('zoom').querySelectorAll('button')]; e.preventDefault(); all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus();
});

const zoomBacks = {};
function drawZoom() {
  if (!zoom || $('zoom').hidden) return;
  zg.imageSmoothingEnabled = false; zg.globalAlpha = 1;
  const back = zoomBacks[zoom.id] || (zoomBacks[zoom.id] = (() => { const c = sheet(ZW, ZH); zoom.Z ? zoom.Z.back(c) : tableTop(c); return c.canvas; })());
  zg.drawImage(back, 0, 0);
  const t = calm ? 0 : clock, curl = (x, y, n = 16) => { for (let i = 0; i < 3; i++) for (let k = 0; k < n; k++) { zg.globalAlpha = (1 - k / n) * .55; box(zg, Math.round(x + (i - 1) * 7 + Math.sin(k * .4 - t * 2.6 + i * 2) * 3), y - k * 2, 2 + (k >> 3), 2, '#ffffff'); } zg.globalAlpha = 1; };
  if (zoom.id === 'stems') return drawBench();
  if (arc) return drawArcade();
  if (zoom.id === 'tv') return drawTv();
  if (zoom.id === 'booth') return drawBooth();
  if (zoom.id === 'postcard') { zg.imageSmoothingEnabled = false; return void zg.drawImage(postcard.small, 0, 0); }
  if (zoom.id === 'eye') return void drawEye();
  if (zoom.id === 'maze') return void drawMazeNow();
  if (zoom.id === 'symbols') return void drawSignsNow();
  if (zoom.id === 'sail') return void drawSailNow();
  if (zoom.id === 'safari') return void drawDriveNow();
  if (zoom.id === 'feeding') { if (feed) drawFeeding(zg, feed, clock, zoom.hot < 0 ? -1 : FOOD_IDS.filter(id => !feed.done.has(id) || feed.ate).length === FOOD_IDS.length ? zoom.hot : FOOD_IDS.indexOf(FOOD_IDS.filter(id => !feed.done.has(id))[zoom.hot]), calm); return; }
  if (zoom.id === 'decor') return drawDecor();
  if (zoom.id === 'cook') return drawCook(zg, pan, clock, calm);
  if (!zoom.Z) {
    // the fork or spoon leaves the napkin while you use it
    const busy = !calm && zoom.plates[zoom.last], tool = busy && busy.eaten && clock - busy.at < .6 ? TOOLS[busy.id] : undefined; for (const k of [0, 1]) if (tool !== k) zg.drawImage(fork(k), 98 + k * 17, 14); cutleryTin(zg);
    // steam only while there is something hot left
    const seq = [3, 4, 5, 1, 2, 0].filter(i => zoom.plates[i]);
    for (const i of seq) { const p = zoom.plates[i], [x, y] = PLACES[i], drop = calm ? 0 : Math.max(0, 1 - (clock - p.at) * 6), key = p.id + p.eaten; if (zoom.hot === i && p.eaten < 3) oval(zg, x + 42, y + 42, 41, 17, '#f6c94e'); zg.drawImage(picks[key] || (picks[key] = dish(p.id, p.eaten)), x, y - Math.round((p.eaten ? 3 : 14) * drop)); if (p.eaten < 3 && p.id !== 'cendol') curl(x + 42, y + (isDrink(p) ? 14 : 22)); }
    // an arrow over the dish to eat next, and a slip for what is still in the kitchen
    if (zoom.next >= 0 && zoom.plates.length > 1 && !zoom.menu && zoom.plates[zoom.next]?.eaten < 3 && tool === undefined) { const [x, y] = PLACES[zoom.next], Y = y - 2 + (calm ? 0 : Math.round(Math.sin(clock * 4))); for (const [e, c] of [[2, OUT], [0, '#f6a928']]) for (let k = 0; k < 5; k++) box(zg, x + 42 - (5 - k) - (e >> 1), Y + k - (e >> 1), (5 - k) * 2 + e, 1 + e, c); }
    if (zoom.queue.length) { const m = zoom.queue[0], key = m.id + 'mini', n = zoom.queue.length - 1; box(zg, 5, 5, 58, n ? 58 : 48, OUT); box(zg, 6, 6, 56, n ? 56 : 46, '#fffaf0'); box(zg, 6, 6, 56, 11, '#d8433f'); sign(zg, 'NEXT', 34, 8, '#ffffff'); zg.drawImage(picks[key] ||= halfSize(dish(m.id, 0)), 13, 19); if (n) sign(zg, `+${n} MORE`, 34, 52, '#5e4a42'); }
    if (tool !== undefined) { const [x, y] = PLACES[zoom.last], q = (clock - busy.at) / .6; zg.save(); zg.translate(x + 33, y + 24 - Math.round(Math.sin(q * Math.PI) * -10)); zg.scale(1, -1); zg.drawImage(fork(tool), 0, 0); zg.restore(); }
    return;
  }
  const { Z, picked } = zoom, grow = picked && !calm ? Math.min(1, (clock - zoom.at) * 5) : 1;
  Z.items.forEach((i, n) => { if (i === picked) return; const up = zoom.hot === n && !picked ? 4 : 0; if (Z.item) Z.item(zg, i, up); else { const c = pic(i); if (up) { zg.globalAlpha = .6; oval(zg, i.x + (c.width >> 1), i.y + c.height - 2, (c.width >> 1) + 4, 4, '#f6c94e'); zg.globalAlpha = 1; } zg.drawImage(c, i.x, i.y - up); } });
  if (Z.cold && !calm) for (let i = 0; i < 12; i++) { const q = (clock * .22 + i / 12) % 1; zg.globalAlpha = (1 - q) * .3; pill(zg, Math.round(20 + i * 13 + Math.sin(clock + i) * 6), Math.round(150 + q * 40), 26, 9, 4, '#ffffff'); } zg.globalAlpha = 1;
  if (!picked) return;
  zg.globalAlpha = .66 * grow; box(zg, 0, 0, ZW, ZH, '#1c1428'); zg.globalAlpha = 1;
  if (Z.item) { const c = zoom.cover === picked ? zoom.page : ((zoom.cover = picked), (zoom.page = (() => { const p = sheet(ZW, ZH + 6); drawCover(p, picked); return p.canvas; })())); const w = Math.round(ZW * (.55 + grow * .45)), h = Math.round((ZH + 6) * (.55 + grow * .45)); zg.drawImage(c, (ZW - w) / 2, (ZH - h) / 2 + 1, w, h); }
  else { const c = pic(picked), m = c.height > 44 ? 3 : c.width > 40 ? 3 : 4, k = 1 + (m - 1) * grow, bob = calm ? 0 : Math.round(Math.sin(clock * 2) * 2); for (let i = 0; i < 12; i++) { zg.globalAlpha = .16; for (let q = 30; q < 95; q += 3) box(zg, Math.round(120 + Math.cos(i / 12 * 6.283 + clock * .3) * q), Math.round(94 + Math.sin(i / 12 * 6.283 + clock * .3) * q * .8), 4, 4, '#ffe9a0'); } zg.globalAlpha = 1; zg.drawImage(c, Math.round(120 - c.width * k / 2), Math.round(94 - c.height * k / 2) + bob, Math.round(c.width * k), Math.round(c.height * k)); }
}

/* ---------- Drawing ---------- */

let g = view, dpr = 1, scale = 2, vw = 640, vh = 400;
const cam = { x: 0, y: 0 };
const cast = sheet(1, 1);          // people and things are painted here first, so night can tint them

function resize() {
  dpr = window.devicePixelRatio || 1;
  const W = innerWidth * dpr, H = innerHeight * dpr;
  // whole-number scaling keeps every art pixel square; never show past the sides of the map
  scale = Math.max(1, Math.floor(Math.min(H / 345, W / 285)), Math.ceil(W / WORLD_W));
  vw = Math.ceil(W / scale); vh = Math.ceil(H / scale);
  for (const c of [canvas, cast.canvas]) { c.width = vw; c.height = vh; }
  canvas.style.width = vw * scale / dpr + 'px'; canvas.style.height = vh * scale / dpr + 'px';
  view.imageSmoothingEnabled = cast.imageSmoothingEnabled = false;
  aim(1);
}
// Follow the player, and slide up during conversations so the dialogue box never covers them
function aim(ease) {
  const talking = mode === 'talk', bag = !$('bag').hidden && $('bag').getBoundingClientRect(), wide = innerWidth >= 900;
  // the basket panel takes a piece of the screen, so you are never behind it
  const VW = bag && wide ? vw - (innerWidth - bag.left + 12) * dpr / scale : vw, VH = bag && !wide ? vh - (innerHeight - bag.top + 8) * dpr / scale : vh;
  const mid = talking ? Math.min(VH / 2, ($('talk').offsetTop - (innerWidth < 620 ? 120 : 20)) * dpr / scale - 34) : abroad() ? VH / 2 + Math.max(0, Math.min(110, (abroad().gaze - me.y) * .52)) : here !== TOWN && innerWidth <= 620 ? Math.min(VH * .7, (VH + $('hud').getBoundingClientRect().bottom * dpr / scale) / 2) : VH / 2;   // abroad you look up at the view
  // a place smaller than the screen sits in the middle of it
  const x = here.w < VW ? (here.w - VW) / 2 : Math.max(0, Math.min(here.w - VW, me.x - VW / 2));
  const top = here === TOWN ? 0 : -Math.max(0, $('hud').getBoundingClientRect().bottom + 10) * dpr / scale, out = here === TOWN || abroad(), foot = here.h + (talking ? 170 : out ? 0 : 34) - VH;
  const y = abroad() && !talking && foot < top ? foot : here !== TOWN && !talking && here.h - top + 34 < VH ? (here.h + top - VH) / 2 : Math.max(top, Math.min(Math.max(top, foot), me.y - 16 - mid));
  cam.x += (x - cam.x) * ease; cam.y += (y - cam.y) * ease;
}
addEventListener('resize', resize);
resize();

const drops = Array.from({ length: 150 }, (_, i) => ({ x: i * 73 % 900, y: i * 137 % 700, v: 300 + i * 31 % 130 }));
const seen = (x, y, m = 60) => x > cam.x - m && x < cam.x + vw + m && y > cam.y - m && y < cam.y + vh + m * 2;

function sprite(img, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) return g.drawImage(img, x, y);
  g.save(); g.translate(x + img.width, y); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore();
}
function shadow(x, y, w) { x = Math.round(x); y = Math.round(y); g.fillStyle = '#2a1c4844'; g.fillRect(x - w / 2 + 2, y - 2, w - 4, 1); g.fillRect(x - w / 2, y - 1, w, 2); g.fillRect(x - w / 2 + 2, y + 1, w - 4, 1); }

// Trees lean a little in the wind: the top moves, the trunk stays put
function drawTree(p, x, y, img = p.img) {
  const w = p.img.width, h = p.img.height, t = calm ? 0 : Math.sin(clock * (raining ? 1.9 : 1.2) + p.x * .05 + p.y * .03) * (raining ? 1.5 : 1);
  const cut = [0, h * .2 | 0, h * .42 | 0, h * .66 | 0, h];
  for (let i = 0; i < 4; i++) g.drawImage(img, 0, cut[i], w, cut[i + 1] - cut[i], x + Math.round(t * [1.4, 1, .5, 0][i]), y + cut[i], w, cut[i + 1] - cut[i]);
}

function catPose(set, until, c, cx, cy) { const up = clock < until, f = calm ? 0 : Math.floor(clock * (up ? 3 : .9)) & 1, im = set[up ? (loved && loved.c === c && clock - loved.at < 4.5 ? 4 : 2) + f : f]; sprite(im, c.x - 16 - cx, c.y + 3 - im.height - cy, !up && me.x < c.x); }
const bagArt = shopBag(), boxArt = kuihBox(), cakeBox = kekBox(), hands = new Map(), handOf = b => hands.get(b) || (hands.set(b, handBunch(b)), hands.get(b));
// Your pet walks a few steps behind, and so do your friends' pets
function petStep(dt) {
  for (const p of [me, ...palsHere()]) {
    const look = p === me ? saved.look : p.look; if (!petOut(look)) { p.cat = null; continue; }
    let c = p.cat; const d = c ? Math.hypot(p.x - c.x, p.y - c.y) : 0;
    if (!c || c.room !== here.id || d > 130) { const gap = look.pet === 'dog' ? 24 : 18, x = blocked(p.x - gap, p.y + 2) ? p.x : p.x - gap; c = p.cat = { room: here.id, x, y: p.y + 2, flip: false, walked: 0, rest: 1 }; continue; }
    const near4 = look.pet === 'dog' ? 28 : 22; if (d > near4) { const go = Math.min(d - near4 + 2, (d > 46 ? 190 : 124) * dt); const dx = Math.abs(p.x - c.x), dy = Math.abs(p.y - c.y); if (dy > dx * 1.4) c.way = p.y < c.y ? 'up' : 'down'; else if (dx > dy * 1.1 || !c.way) c.way = 'walk'; c.x += (p.x - c.x) / d * go; c.y += (p.y - c.y) / d * go; c.walked += go; c.rest = 0; if (Math.abs(p.x - c.x) > 3) c.flip = p.x < c.x; } else c.rest += dt;
  }
}
function drawPet(p, cx, cy) {
  const c = p.cat, set = petArt(p === me ? saved.look : p.look); if (!c || !set) return; const x = c.x - cx, y = c.y - cy;
  shadow(x, y, set.dog ? 18 : 14); if (c.rest > .25) { const left = c.x < p.x; petAt(g, (p.dir === 'u' ? set.back : set.rest)[calm ? 0 : Math.floor(clock * 6) & 7], x + (left ? -2 : 2), y, left); }   // it looks where you look, and its tail points away from you
  else petAt(g, set[c.way || 'walk'][Math.floor(c.walked / 6) & 1], x, y, (!c.way || c.way === 'walk') && c.flip);
}
const petItems = (cx, cy) => [me, ...palsHere()].filter(p => p.cat).map(p => ({ y: p.cat.y - .5, at: p.cat, go: () => drawPet(p, cx, cy) }));
function drawPerson(p, x, y) {
  const blink = !calm && (clock + p.id.length * 1.7 + p.id.charCodeAt(1)) % 4.3 < .13, f = p.moving ? 1 + Math.floor(p.walked / 4.6) % STEPS : blink ? 9 : 0, up = rainsHere() && art.brolly[p.id];
  shadow(x, y, 18);
  sprite(art.people[p.id](p.dir || 'd', f), x - 18, y - 44, p.flip);
  if (p === me) {
    const hold = errand?.step === 2 && !cart ? { shop: () => bagArt, bunga: () => handOf(errand.got), kek: () => cakeBox }[errand.kind]() : cart && here === rooms.runcit ? handBasket(cart.items.map(i => GOODS[i.name.length % 7])) : stage === 2 ? bagArt : stage === 3 ? art.fish : stage === 4 ? art.tin : stage === 7 ? handOf(gift) : stage === 10 ? boxArt : stage === 15 ? cakeBox : stage === 12 && undelivered().length ? bouquetFor(undelivered()[0]) : treat ? treat.art : drinkArt;
    if (hold && me.dir !== 'u') sprite(hold, me.dir === 'd' ? x - 9 - hold.width / 2 : x + (me.flip ? -10 : 10) - hold.width / 2, y - 18, me.flip);
  }
  if (p.holds && p.dir !== 'u') sprite(p.holds, (p.dir || 'd') === 'd' ? x - 9 - p.holds.width / 2 : x + (p.flip ? -10 : 10) - p.holds.width / 2, y - 22, p.flip);
  if (p.id === 'pakdin' && here === TOWN) { // fishing rod and a bobbing float
    const bob = calm ? 0 : Math.round(Math.sin(clock * 2.2) * 1.5); for (let i = 0; i < 26; i++) box(g, Math.round(x) + 9 + i, Math.round(y) - 15 - (i * .75 | 0), 2, 1, '#8a5a3a');
    for (let i = 0; i < 59; i += 2) box(g, Math.round(x) + 35, Math.round(y) - 34 + i, 1, 1, '#ffffffaa'); box(g, Math.round(x) + 33, Math.round(y) + 25 + bob, 5, 3, '#e0403c'); box(g, Math.round(x) + 33, Math.round(y) + 28 + bob, 5, 2, '#ffffff'); box(g, Math.round(x) + 29, Math.round(y) + 31, 13, 1, '#d8f4f499');
  }
  if (up && brolly > .15) sprite(up[brolly > .6 ? 1 : 0], x + (p.flip ? -20 : -26), y - 57 + (p.moving && f % 4 === 1 ? 1 : 0) + (p.id === 'pakmat' ? -3 : 0), p.flip);
}

// The water: a repeating tile with twelve frames, fish under the surface, and foam at the shore
function drawWater(cx, cy) {
  const sea = cy + vh > 1030, pond = seen(1380, 400, 140);
  if (!sea && !pond) return;
  const f = art.water[calm ? 0 : Math.floor(clock * 7) % 12], y0 = sea ? Math.max(0, 1030 - cy) : Math.max(0, 345 - cy), y1 = sea && !pond ? vh : pond && !sea ? Math.min(vh, 455 - cy) : vh, top = pond ? Math.max(0, 345 - cy) : y0;
  for (let y = top - (((top + cy) % 96) + 96) % 96; y < y1; y += 96) for (let x = -(cx % 96); x < vw; x += 96) g.drawImage(f, x, y);
  const tail = p => calm ? 0 : Math.floor(clock * 5 + p) & 1;
  if (pond) for (const k of koi) sprite(k.img[tail(k.v)], k.x - 11 - cx, k.y - 5 - cy, Math.cos(k.a) < 0);
  if (sea) for (const s of shoals) for (const q of s.fish) {
    const x = s.x + q.dx + Math.sin(clock * .8 + q.p) * 5, y = s.y + q.dy + Math.sin(clock * 1.1 + q.p) * 4;
    if (seen(x, y, 20)) sprite(art.fishes[s.k][tail(q.p)], x - 9 - cx, y - 5 - cy, s.v < 0);
  }
}
function drawFoam(cx, cy) {
  if (cy + vh < 1030) return;
  for (let x = 0; x < vw; x += 2) {
    const wx = x + cx - (cx & 1), s = shoreY(wx) - cy, a = calm ? 2 : Math.sin(clock * 1.1 + wx / 70) * 4 + Math.sin(clock * .6 + wx / 23) * 1.5, y = Math.round(s + 4 + a);
    if (JETTY.some(([a, b, w]) => b < 1000 && wx >= a - 2 && wx <= a + w)) continue;
    g.fillStyle = '#c9f6ec77'; if (y > s - 6) g.fillRect(x, s - 6, 2, y - s + 6);
    g.fillStyle = '#ffffff'; g.fillRect(x, y, 2, 2 + (hash(wx >> 2, 3) * 2 | 0));
    if (hash(wx >> 3, Math.floor(clock * .8)) > .35) { g.fillStyle = '#e8fbf8aa'; g.fillRect(x, Math.round(s + 14 + a * .6), 2, 1); }
  }
}

function drawCritter(c, x, y) {
  const f = c.moving ? Math.floor(clock * 7) & 1 : 0;
  if (c.kind !== 'duck') shadow(x, y, c.kind === 'chick' ? 8 : 12); else { box(g, Math.round(x) - 12, Math.round(y) + 1, 24, 1, '#d8f4f488'); if (c.moving) box(g, Math.round(x) + (c.flip ? 9 : -17), Math.round(y) - 1, 8, 1, '#d8f4f488'); }
  const peck = !c.moving && Math.floor(clock * 2 + c.hx) % 5 === 0 ? 1 : 0;
  const img = c.kind === 'hen' ? art.hen[peck] : c.kind === 'chick' ? art.chick[c.moving ? 0 : peck] : c.kind === 'duck' ? art.duck[Math.floor(clock * 1.6 + c.hx) & 1] : art.crab[f];
  sprite(img, x - img.width / 2, y - img.height + 2 - (c.moving && c.kind !== 'duck' ? f : 0), c.flip);
}

function puffs(list, cx, cy) {
  for (const [x, y, steam] of list) if (seen(x, y)) for (let i = 0; i < 6; i++) { const t = ((calm ? .4 : clock * .34) + i / 6) % 1, r = Math.round((steam ? 1 : 2) + t * (steam ? 2 : 5)); g.globalAlpha = (1 - t) * (steam ? .55 : .5); pill(g, Math.round(x + Math.sin(t * 5 + i) * 4 + t * 10) - cx - r, Math.round(y - t * (steam ? 24 : 54)) - cy - r, r * 2, r * 2, Math.min(2, r), '#fdf6f0'); }
  g.globalAlpha = 1;
}
function tapMark(cx, cy) {
  if (path.length && !goalPerson) { const p = path[path.length - 1], x = Math.round(p.x) - cx, y = Math.round(p.y) - cy, k = calm ? 0 : Math.round(Math.sin(clock * 6)); box(g, x - 7 - k, y, 4, 2, '#fff6dc'); box(g, x + 4 + k, y, 4, 2, '#fff6dc'); box(g, x - 1, y - 5 - k, 2, 3, '#fff6dc'); box(g, x - 1, y + 4 + k, 2, 3, '#fff6dc'); }
}

// Points at whoever you need next, and waits at the edge of the screen when they are far away
function drawMarker() {
  const want = nextStop();
  if (!want || mode !== 'walk' || near === want) return;
  const bob = calm ? 0 : Math.round(Math.sin(clock * 4) * 2), top = ($('hud').getBoundingClientRect().bottom + 18) * dpr / scale, side = 18;
  const tx = want.x - cam.x, ty = want.y - cam.y - (want.leads ? Math.max(want.h, 18) + 12 : 62);
  const x = Math.round(Math.max(side, Math.min(vw - side, tx))), y = Math.round(Math.max(top, Math.min(vh - 22, ty)));
  let dir = 'd';
  if (ty < top) dir = 'u'; else if (ty < vh - 22) { if (tx < side) dir = 'l'; else if (tx > vw - side) dir = 'r'; }
  for (const [grow, col] of [[2, OUT], [1, '#fff6dc'], [0, '#f6a928']]) for (let i = 0; i < 7; i++) {
    const w = 14 - i * 2 + grow * 2, k = i * 2 - 6;
    if (dir === 'd' || dir === 'u') { const yy = y + bob + (dir === 'd' ? k : -k - 2); box(view, x - (w >> 1), yy - grow, w, 2 + grow * 2, col); }
    else { const xx = x + bob + (dir === 'r' ? k : -k - 2); box(view, xx - grow, y - (w >> 1), 2 + grow * 2, w, col); }
  }
}

// Out of the water, body whipping from side to side, and back in with a splash
const blocked2 = f => PROPS.some(p => p.wet && Math.abs(p.x - f.x - f.way * f.kind.far / 2) < p.img.width / 2 + f.kind.far * .6 + 6 && f.y > p.y - p.img.height && f.y < p.y + 16);
function splash(x, y, t, big) {
  if (t < 0 || t > .75) return;
  const e = t / .75, r = (4 + e * 17) * big + 1 | 0, s2 = big > .6 ? 2 : 1; g.globalAlpha = 1 - e * .8; x = Math.round(x);
  for (const [k, c] of [[1, '#ffffff'], [.6, '#c9f2f8']]) { const q = r * k | 0, l = Math.max(2, 5 * big | 0); g.fillStyle = c; g.fillRect(x - q, y, l, 1); g.fillRect(x + q - l, y, l, 1); g.fillRect(x - q / 2 | 0, y - 1 - q / 5 | 0, q, 1); g.fillRect(x - q / 2 | 0, y + 1 + q / 5 | 0, q, 1); }
  // a crown of drops flying up and out
  const n = Math.round(5 + big * 10); for (let i = 0; i < n; i++) { const s = i / (n - 1) * 2 - 1, h = (15 + hash(i, 3) * 13) * big, u = e * (1 + hash(i, 4) * .3), dy = h * 4 * u * (1 - u), dx = s * (8 + 16 * u) * big; if (u < 1) box(g, Math.round(x + dx), Math.round(y - dy), i % 3 ? s2 : s2 + (big > .8), s2, i % 2 ? '#ffffff' : '#bfeef8'); }
  if (e < .35) for (let i = -3; i <= 3; i++) { const h = (4 - Math.abs(i)) * (1 - e / .35) * 3 * big | 0; box(g, Math.round(x + i * 3 * big), y - h, Math.ceil(3 * big), h, i % 2 ? '#ffffff' : '#d8f6fb'); }
  g.globalAlpha = 1;
}
function drawLeaps(cx, cy) {
  for (let i = leaps.length - 1; i >= 0; i--) {
    const f = leaps[i], K = f.kind, t = (clock - f.at) / K.secs, big = K.size / 27; if (t < 0) continue;
    if (t > 1 + .8 / K.secs) { leaps.splice(i, 1); continue; }
    if (t < 1) {
      const pose = leaper(K, f.col)[Math.min(12, Math.floor(t * 13))], x = Math.round(f.x + f.way * t * K.far - cx), y = Math.round(f.y - Math.sin(t * Math.PI) * K.high - cy), sea = f.y - cy + 2, w = Math.round(18 * big);
      g.save(); g.beginPath(); g.rect(0, 0, vw, sea); g.clip(); sprite(pose, x - pose.width / 2, y - pose.height / 2, f.way < 0); g.restore();                      // the part still under water stays hidden
      g.fillStyle = '#16335a44'; g.fillRect(x - (w >> 1), sea + 1, w, big > .6 ? 2 : 1);
      for (let d = 0; d < 1 + big * 4; d++) { const q = (t * 3 + d / 5) % 1; box(g, x - f.way * Math.round((6 + d * 3) * big), Math.round(y + 12 * big + q * 20 * big), big > .6 ? 2 : 1, big > .6 ? 2 : 1, '#e4fafe'); }
    }
    splash(f.x - cx, f.y - cy, clock - f.at, big); splash(f.x + f.way * K.far - cx, f.y - cy, clock - f.at - K.secs * .96, big);
  }
}

// The same town after dark, with the windows lit. Made the first time it is needed.
let nightTown;
function makeNight() {
  const n = sheet(WORLD_W, WORLD_H); n.drawImage(town, 0, 0);
  n.globalCompositeOperation = 'multiply'; box(n, 0, 0, WORLD_W, WORLD_H, '#5a5aa0');
  n.globalCompositeOperation = 'destination-in'; n.drawImage(town, 0, 0);
  n.globalCompositeOperation = 'source-over';
  for (const [x, y, w, h] of GLOWS) { n.globalAlpha = .8; n.drawImage(town, x, y, w, h, x, y, w, h); n.globalAlpha = .42; box(n, x, y, w, h, '#ffc25a'); }
  n.globalCompositeOperation = 'screen'; n.globalAlpha = .5;
  for (const [x, y] of POOLS) n.drawImage(art.pool, x - 52, y - 26);
  return n.canvas;
}

// Sunset: the sea turns pink and gold, with a path of light where the sun goes down
const SUN_X = 1240;
function sunsetSea(cx, cy) {
  if (cy + vh > 1000) {
    const s = g.createLinearGradient(0, 1000 - cy, 0, 1420 - cy); s.addColorStop(0, '#ffc4a0'); s.addColorStop(.3, '#ff9d8e'); s.addColorStop(.65, '#d987bc'); s.addColorStop(1, '#a884d4');
    g.globalAlpha = glowing * .84; g.fillStyle = s; g.fillRect(0, Math.max(0, 1000 - cy), vw, vh);
    for (let i = 0; i < 90; i++) { const y = 1070 + hash(i, 95) * 350, k = (y - 1040) / 380, x = SUN_X + (hash(i, 96) - .5) * (60 + k * 330) + (calm ? 0 : Math.sin(clock * 1.3 + i) * 6), w = 5 + hash(i, 97) * 22 * (.5 + k), on = calm ? .7 : .45 + .55 * Math.sin(clock * 2.2 + i * 1.9); if (on > 0) { g.globalAlpha = glowing * on; box(g, Math.round(x - w / 2) - cx, Math.round(y) - cy, Math.round(w), 2, i % 3 ? '#ffd98a' : '#fff4d0'); } }
    g.globalAlpha = 1;
  }
}
function sunsetLight(cx, cy) {
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = glowing * .5; box(g, 0, 0, vw, vh, '#ffb08a');
  // a little more purple up in town, more gold by the sea
  const s = g.createLinearGradient(0, -cy, 0, 1420 - cy); s.addColorStop(0, '#c4a4e4'); s.addColorStop(.55, '#ffc8c0'); s.addColorStop(1, '#ffe0b8'); g.globalAlpha = glowing * .42; g.fillStyle = s; g.fillRect(0, 0, vw, vh);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = glowing * .13; box(g, 0, 0, vw, vh, '#ff7a3a');
  for (const [x, y, w, h] of GLOWS) if (seen(x, y, 130)) { g.globalAlpha = glowing * .5; box(g, x - cx, y - cy, w, h, '#c8781e'); }
  for (const p of PROPS) if (p.lamp && seen(p.x, p.y, 80)) { g.globalAlpha = glowing * .5; g.drawImage(art.halo, p.x - 26 - cx, p.y - 80 - cy); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

function draw() {
  const cx = Math.round(cam.x), cy = Math.round(cam.y);
  if (here !== TOWN) return drawRoom(cx, cy);
  g = view; g.globalAlpha = 1;
  box(g, 0, 0, vw, vh, '#45aeca');
  drawWater(cx, cy);
  if (dark > 0) { g.globalAlpha = dark; g.globalCompositeOperation = 'multiply'; box(g, 0, 0, vw, vh, '#4c55a4'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (glowing > 0) sunsetSea(cx, cy);
  g.drawImage(town, cx, cy, vw, vh, 0, 0, vw, vh);
  if (dark > 0) { nightTown ||= makeNight(); g.globalAlpha = dark; g.drawImage(nightTown, cx, cy, vw, vh, 0, 0, vw, vh); g.globalAlpha = 1; }

  // people and things go on their own layer, back to front
  g = cast; g.clearRect(0, 0, vw, vh);
  drawFoam(cx, cy);
  const items = [];
  for (const p of PROPS) {
    const w = p.img.width, h = p.img.height, x = Math.round(p.x - w / 2) - cx, y = p.y - h + 2 - cy;
    if (x > vw || x + w < 0 || y > vh || y + h < -8) continue;
    items.push({ y: p.y, go: () => {
      if (p.sway) return drawTree(p, x, y);
      if (p.bob) { // boats rock on the water
        const b = calm ? 0 : Math.round(Math.sin(clock * 1.3 + p.bob) * 2); if (p.tied) { mooring(p, x, y, b, cy); g.drawImage(p.img, x, y + b); return; }
        oval(g, x + (w >> 1) + 3, y + h - 13, (w >> 1) - 7, 11, '#16335a66');
        g.drawImage(p.img, x, y + b); g.fillStyle = '#e8fbf8cc'; for (let i = 0; i < w - 22; i += 6) g.fillRect(x + 11 + i, y + h - 4 - Math.round((Math.abs(i + 14 - w / 2) / w * 2) ** 3 * 9) + (Math.floor(clock * 2 + i) % 3 ? 1 : 0), 5, 1); return;
      }
      g.drawImage(p.frames ? p.frames[calm ? 0 : Math.floor(clock * p.fps) % p.frames.length] : p.img, x, y);
    } });
  }
  fixed.filter(s => s.id !== 'cat' && !s.room).forEach(s => { if (seen(s.x, s.y)) items.push({ y: s.y, go: () => {
    if (Math.hypot(me.x - s.x, me.y - s.y) < 80) face(s, me); else { s.dir = 'd'; s.flip = false; }
    drawPerson(s, s.x - cx, s.y - cy, 0);
  } }); });
  const c = who('cat');
  items.push({ y: c.y, go: () => { shadow(c.x - cx, c.y - cy, 24); catPose(art.cat, catAwake, c, cx, cy); } });
  for (const p of [me, ...walkers, ...palsHere()]) if (seen(p.x, p.y)) items.push({ y: p.y, go: () => drawPerson(p, p.x - cx, p.y - cy, 0) });
  for (const p of critters) if (seen(p.x, p.y)) items.push({ y: p.y, go: () => drawCritter(p, p.x - cx, p.y - cy) });
  for (const [x, y] of [[942, 1106], [754, 1290], [1560, 1096]]) items.push({ y: y + 1, go: () => sprite(art.gull[3], x - 14 - cx, y - 44 - cy, Math.floor(clock / 5 + x) & 1) });
  items.push({ y: 362, go: () => { shadow(884 - cx, 364 - cy, 8); sprite(art.ball, 878 - cx, 354 - cy); } });
  items.push(...petItems(cx, cy));
  items.sort((a, b) => a.y - b.y).forEach(i => i.go());

  // things in the air: smoke, petals, butterflies, gulls, and the odd jumping fish
  puffs(SMOKE, cx, cy);
  g.globalAlpha = 1;
  if (!calm) {
    for (const [x, y] of [[1694, 634], [1448, 624], [1428, 140]]) if (seen(x, y)) for (let i = 0; i < 7; i++) { const t = (clock * .16 + i / 7) % 1; box(g, Math.round(x - 32 + i * 11 + Math.sin(t * 9 + i) * 7) - cx, Math.round(y - 66 + t * 68) - cy, 2, 1 + (Math.floor(t * 20) & 1), i % 2 ? '#ffc4d4' : '#f48aac'); }
    if (!raining) wings.forEach(([x, y, col], i) => { if (seen(x, y)) sprite(art.wing(col)[Math.floor(clock * 8 + i) & 1], x + Math.sin(clock * .7 + i) * 22 - cx, y - 16 + Math.sin(clock * 1.9 + i * 2) * 8 - cy); });
    drawLeaps(cx, cy);
  }
  if (dark > 0) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = dark * .54; box(g, 0, 0, vw, vh, '#1c1c5c'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  // gulls fly above everything, with their shadow below
  for (const b of gulls) if (seen(b.x, b.y)) { sprite(art.gull[Math.floor(clock * 6 + b.v) % 4 % 3], b.x - 14 - cx, b.y - 40 - cy); g.fillStyle = '#16335a33'; g.fillRect(Math.round(b.x) - 8 - cx, b.y + 20 - cy, 14, 2); }

  g = view; g.drawImage(cast.canvas, 0, 0);
  if (glowing > 0) sunsetLight(cx, cy);
  if (dark > 0) {
    g.globalCompositeOperation = 'screen';
    for (const p of PROPS) if (p.lamp && seen(p.x, p.y, 80)) { g.globalAlpha = dark * .62; g.drawImage(art.halo, p.x - 26 - cx, p.y - 80 - cy); g.globalAlpha = dark * .34; g.drawImage(art.pool, p.x - 52 - cx, p.y - 26 - cy); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawHearts(cx, cy); tapMark(cx, cy);
  if (raining) drawRain(cx, cy);
  drawMarker(); drawFade(cx, cy);
}

// Indoors: the floor and walls, then furniture and people back to front
// The shadow under a tied boat, and the rope that holds it
function mooring(p, x, y, b, cy) {
  const w = p.img.width; pill(g, x + 7, y + 14, w - 9, p.img.height - 11, 8, '#16335a66');
  for (let i = 0, top = p.tied - cy, n = y + b + 4 - top; i < n; i++) box(g, x + (w >> 1) + Math.round(Math.sin(i / n * 3.14) * 2) - 1, top + i, 2, 1, i % 3 ? '#d8bc8c' : '#a5805a');
}
function drawOutside(p, cx, cy, du, ni) {
  const img = p.frames ? p.frames[calm ? 0 : Math.floor(clock * p.fps) % p.frames.length] : p.img, x = Math.round(p.x - p.img.width / 2) - cx, top = Math.round(p.y) - p.img.height + 2 - cy, flip = !!p.flip;
  const b = calm ? 0 : p.bob ? Math.round(Math.sin(clock * 1.3 + p.bob) * 2) : p.hops && p.moving ? -(Math.floor(clock * 7) & 1) : 0, y = top + b; if (p.tied) mooring(p, x, top, b, cy);
  const show = im => p.sway ? drawTree(p, x, y, im) : sprite(im, x, y, flip);   // trees move in the wind, like at home
  show(img); for (const [hour, a] of [['dusk', du], ['night', ni]]) if (a > 0) { g.globalAlpha = a; show(hourPic(p, img, hour)); } g.globalAlpha = 1;
  if (p.wake) { const X = Math.round(p.x) - cx, Y = Math.round(p.y) - cy; box(g, X - 10, Y - 1, 20, 1, '#d8f4f488'); if (p.moving) box(g, X + (p.flip ? 9 : -17), Y - 3, 8, 1, '#d8f4f488'); }
}
function drawRoom(cx, cy) {
  g = view; g.globalAlpha = 1; box(g, 0, 0, vw, vh, '#1c1428');
  const jp = abroad(), over = here.h - cy;
  // during a conversation the view slides up past the bottom of the map, so the ground carries on there, mirrored
  if (jp && over < vh) { g.save(); g.translate(0, over * 2); g.scale(1, -1); outdoors(g, here, cx, cy, glowing, dark, calm ? 0 : clock); g.restore(); }
  if (jp) outdoors(g, here, cx, cy, glowing, dark, calm ? 0 : clock); else g.drawImage(here.floor, -cx, -cy);
  if (dark > 0) for (const [x, y, w, h] of here.windows) { g.globalAlpha = dark * .82; box(g, x - cx, y - cy, w, h, '#1c2a60'); g.globalAlpha = dark; for (const [a, b] of [[.2, .2], [.7, .3], [.45, .15]]) box(g, Math.round(x + w * a) - cx, Math.round(y + h * b) - cy, 1, 1, '#fff6dc'); g.globalAlpha = 1; }
  if (glowing > 0) for (const [x, y, w, h] of here.windows) { g.globalAlpha = glowing * .8; for (let j = 0; j < h; j += 2) box(g, x - cx, y + j - cy, w, 2, mix('#8a5a9c', '#ffb45a', Math.min(1, j / h * 1.2))); g.globalAlpha = glowing; oval(g, Math.round(x + w * .68) - cx, Math.round(y + h * .66) - cy, 5, 5, '#fff0b0'); g.globalAlpha = 1; }
  if (raining && !calm) for (const [x, y, w, h] of here.windows) for (let i = 0; i < 9; i++) box(g, x + (i * 17 + 5) % w - cx, y + Math.floor((clock * 60 + i * 13) % (h - 4)) - cy, 1, 4, '#ffffffaa');
  // out in another country, people take on the colour of the evening. Each one is painted on the spare layer first, so what stands in front still covers them
  const eve = (p, go) => !jp || !(dark > 0 || glowing > 0) ? go : () => { const x = Math.round(p.x) - cx - 80, y = Math.round(p.y) - cy - 100; g = cast; g.clearRect(x, y, 160, 130); go(); g.globalCompositeOperation = 'source-atop'; for (const [a, c] of [[glowing * .24, '#ff8a5c'], [dark * .5, '#1c1c5c']]) if (a > 0) { g.globalAlpha = a; box(g, x, y, 160, 130, c); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g = view; g.save(); g.beginPath(); g.rect(x, y, 160, 130); g.clip(); g.drawImage(cast.canvas, 0, 0); g.restore(); };
  const items = here.props.map(p => ({ y: p.y + (p.z || 0), go: () => jp ? drawOutside(p, cx, cy, glowing, dark) : p.box && p.box === openBox ? (sprite(p.img, p.x - p.img.width / 2 - cx, p.y - p.img.height + 2 - cy), drawOpenBox(p, cx, cy)) : (sprite(p.frames ? p.frames[calm ? 0 : Math.floor(clock * p.fps) % p.frames.length] : p.img, p.x - p.img.width / 2 - cx, p.y - p.img.height + 2 - cy), p.screen && drawSet(p, cx, cy)) }));
  const front = jp ? 5 : 0;         // abroad, somebody right up against a wall or a stall stands in front of it
  for (const p of here.folk) items.push(p.sit ? { y: p.z, go: () => drawSitting(p, art.seat[p.id], p.sit > 0, cx, cy) } : { y: p.y + front, go: eve(p, () => { if (mode === 'talk' && talkingTo === p || Math.hypot(me.x - p.x, me.y - p.y) < 46) face(p, me); else if (!p.path) { p.dir = p.look ? 'r' : p.up ? 'u' : 'd'; p.flip = p.look === 'l'; } drawPerson(p, p.x - cx, p.y - cy, 0); if (p.tray) { const y = Math.round(p.y - cy) - 18, x = Math.round(p.x - cx) + (p.flip ? -12 : 12); oval(g, x, y, 9, 3, '#8a93a0'); oval(g, x, y - 1, 8, 2, '#dfe5ec'); cup(g, x - 6, y - 5); cup(g, x + 1, y - 5, '#c08a5a'); } }) });
  for (const p of palsHere()) items.push({ y: p.y + front, go: eve(p, () => drawPerson(p, p.x - cx, p.y - cy, 0)) });
  for (const t of here.things) if (t.cat) items.push({ y: t.z || t.y, go: () => { shadow(t.x - cx, t.y - cy, 24); catPose(art.comel, comelAwake, t, cx, cy); } });
  items.push(me.seat ? { y: me.seat.z, go: () => drawSitting(me.seat, art.seat.you, true, cx, cy, sipping) } : { y: me.climb ? 999 : me.y + front, go: eve(me, () => drawPerson(me, me.x - cx, me.y - cy, 0)) });
  items.push(...petItems(cx, cy).map(i => ({ y: i.y + front, go: eve(i.at, i.go) })));
  if (jp) { g.save(); g.beginPath(); g.rect(-cx, -cy, here.w, here.h); g.clip(); }   // a bus on its way out goes past the edge, not over it
  items.sort((a, b) => a.y - b.y).forEach(i => i.go()); if (jp) g.restore();
  puffs(here.smoke, cx, cy); wisps(here.steam, cx, cy);
  if (jp && (dark > 0 || glowing > 0)) { // light spilling from lanterns, windows and signs
    g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.max(dark * .5, glowing * .3);
    for (const p of here.props) for (const [x, y] of p.halo || []) g.drawImage(art.halo, Math.round(p.x - p.img.width / 2) + x - 26 - cx, p.y - p.img.height + 2 + y - 26 - cy);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  if (glowing > 0 && !jp) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = glowing * .42; box(g, 0, 0, vw, vh, '#ffc29a'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (here === rooms.arkedatas) boothSigns(cx, cy);
  if (jp) { if (raining && rainsHere()) drawRain(cx, cy); jp.air(g, cx, cy, vw, vh, calm ? 0 : clock, { raining, late: night || dusk, dark }); }
  drawHearts(cx, cy); tapMark(cx, cy); drawMarker(); drawFade(cx, cy);
}
// Everyone lifts their cup now and then, each at their own time
function drawSitting(p, img, flip, cx, cy, up) {
  const sip = up !== undefined ? up : !calm && (clock * .8 + p.x * .37) % 5 < 1.1;
  sprite(img[sip ? 1 : 0], p.x - cx + (flip ? -26 : -16), p.y - 48 - cy, flip);
}
// Thin curls of steam above hot drinks
function wisps(list, cx, cy) {
  for (const [x, y] of list) for (let i = 0; i < 3; i++) for (let k = 0; k < 13; k++) {
    const t = calm ? 0 : clock, a = (1 - k / 13) * (.35 + .3 * Math.sin(t * 1.7 + i * 2 + x)); if (a <= .04) continue;
    g.globalAlpha = a; box(g, Math.round(x + (i - 1) * 3 + Math.sin(k * .55 - t * 3 + i * 1.7) * 1.8) - cx, y - k - cy, k > 7 ? 2 : 1, 1, '#ffffff');
  }
  g.globalAlpha = 1;
}
// The fridge door really opens
function drawOpenBox(p, cx, cy) {
  const w = p.img.width - 10, h = p.img.height - 14, x = Math.round(p.x - w / 2) - cx, y = p.y - p.img.height + 14 - cy, c = openBox === 'fridge' ? '#e4c49a' : '#d8393c';
  box(g, x, y, w, h - 4, OUT); box(g, x + 1, y + 1, w - 2, h - 6, '#eefafc'); box(g, x + 1, y + 1, w - 2, 5, '#fffbd8');
  for (let r = 0; r < 3; r++) { const sy = y + 20 + r * 17; box(g, x + 1, sy, w - 2, 2, '#9cc4d0'); for (let i = 0; i < 4; i++) { farDrink(g, x + 4 + i * (w - 8) / 4 | 0, sy, i * 3 + r * 2); } }
  for (let i = 0; i < 17; i++) { const o = i >> 2; box(g, x - i - 1, y + o, 1, h - 4, i === 16 || !i ? OUT : i > 13 ? lt(c, .4) : dk(c, .1)); }
  g.globalAlpha = .28; for (let i = 0; i < 16; i++) box(g, x - i, y + h - 4 + i, w + i * 2, 1, '#fffbd8'); g.globalAlpha = 1;
}
function drawFade(cx, cy) {
  if (!fade) return;
  const k = Math.min(1, Math.abs(1 - fade.t)), r = k * k * Math.hypot(vw, vh) * .62, x = me.x - cx, y = me.y - 18 - cy;
  g.fillStyle = '#1c1428';
  for (let j = 0; j < vh; j += 2) { const d = r * r - (j - y) * (j - y), h = d > 0 ? Math.round(Math.sqrt(d) / 2) * 2 : -1; if (h < 0) g.fillRect(0, j, vw, 2); else { g.fillRect(0, j, x - h, 2); g.fillRect(x + h, j, vw, 2); } }
}

function drawRain(cx, cy) {
  const t = calm ? 0 : clock, wrap = (v, m) => ((v % m) + m) % m;
  g.fillStyle = dark > .5 ? '#c4ccf466' : '#ffffff7a';
  for (const d of drops) { const y = wrap(d.y + t * d.v - cy, vh + 30) - 15 | 0, x = wrap(d.x - t * d.v * .2 - cx, vw) | 0; g.fillRect(x, y, 1, 5); g.fillRect(x - 1, y + 5, 1, 4); }
  // splashes on the ground and rings on the water
  for (let i = 0; i < 70; i++) {
    const q = (calm ? .3 : clock * 1.5) + i * .37, n = Math.floor(q), p = q - n, x = wrap(i * 83 + n * 47 - cx, vw) | 0, y = wrap(i * 59 + n * 31 - cy, vh) | 0, wx = x + cx, wy = y + cy;
    const wet = abroad() ? abroad().wet(wx, wy) : (wy > shoreY(wx) + 8 && !onJetty(wx, wy, -4)) || inPond(wx, wy, -5);
    if (!wet && blocked(wx, wy)) continue;
    const w = 1 + Math.floor(p * (wet ? 7 : 4)); g.globalAlpha = (1 - p) * .9; g.fillStyle = '#ffffff';
    if (wet) { g.fillRect(x - w, y, 2, 1); g.fillRect(x + w - 1, y, 2, 1); g.fillRect(x - w / 2 | 0, y - 1 - (w >> 2), w, 1); g.fillRect(x - w / 2 | 0, y + 1 + (w >> 2), w, 1); }
    else { g.fillRect(x - w, y - 1, 1, 1); g.fillRect(x + w, y - 1, 1, 1); g.fillRect(x, y - w, 1, 1); }
  }
  g.globalAlpha = 1;
}

// Page elements that sit over a spot in the world
function pin(el, x, y) {
  const k = scale / dpr, w = el.offsetWidth;
  const px = Math.max(8, Math.min(innerWidth - w - 8, (x - cam.x) * k - w / 2));
  el.style.transform = `translate(${Math.round(px)}px, ${Math.round((y - cam.y) * k - el.offsetHeight)}px)`;
}
const overhead = p => p.y - p.h - (rainsHere() && brolly > .5 && art.brolly[p.id] ? 22 : 6);
function placeLabels() {
  const el = $('prompt'), show = near && mode === 'walk' && !bubbles.some(b => b.who === near);
  el.hidden = !show;
  if (show) { const say = near.id === 'basket' && cart ? 'Put the basket back' : near.label; if (el.textContent !== say) el.textContent = say; pin(el, near.x, overhead(near)); }
  bubbles = bubbles.filter(b => {
    if (clock > b.until || b.who.pal && friends.get(b.who.pal) !== b.who) { b.el.remove(); return false; }   // or they have gone home
    const x = b.who.x - cam.x, y = b.who.y - cam.y;
    b.el.style.visibility = x > 0 && x < vw && y > 30 && y < vh + 30 ? '' : 'hidden';
    pin(b.el, b.who.x, overhead(b.who) - 3);
    return true;
  });
  const place = here === TOWN ? placeName(me.x, me.y) : here.name;
  if ($('place').textContent !== place) $('place').textContent = place;
}

let treadWas = -1;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now; clock += dt;
  brolly = calm ? +(raining && rainsHere()) : Math.max(0, Math.min(1, brolly + (raining && rainsHere() ? dt : -dt) * 5));
  dark = calm ? +night : Math.max(0, Math.min(1, dark + (night ? dt : -dt) * 1.6)); glowing = calm ? +dusk : Math.max(0, Math.min(1, glowing + (dusk ? dt : -dt) * 1.3));
  if (mode === 'walk') { walk(dt); findNear(); } else if (mode === 'talk') settle(dt);
  if (me.climb) { const c = me.climb, d = Math.hypot(c.x - me.x, c.y - me.y); if (d > 1) step(me, c.x - me.x, c.y - me.y, Math.min(d, 96 * dt), () => false); }
  if (fade) { fade.t += dt * 2.6; if (fade.swap && fade.t >= 1) { fade.swap(); fade.swap = null; } if (fade.t >= 2) { const f = fade; fade = null; mode = 'walk'; if (f.done) f.done(); } }
  if (mode === 'walk' && here === TOWN) { stroll(dt); bumpNeighbours(); }
  if (here !== TOWN && (mode === 'walk' || mode === 'zoom')) serve(dt);
  if (!calm && here === TOWN) {
    swim(dt); roam(dt);
    for (const b of gulls) { b.x += b.v * dt; if (b.x > WORLD_W + 60) { b.x = -60; b.y = rnd(1010, 1340); } }
    if (!leaps.length && Math.random() < dt / 1.3 && cam.y + vh > 1170) {
      let pick = Math.random() * 10; const K = LEAPERS.find(k => (pick -= k.often) < 0), col = anyOf(K.cols), way = Math.random() < .5 ? 1 : -1, n = K.group[0] + (Math.random() * (K.group[1] - K.group[0] + 1) | 0);
      // look for open water, away from the jetty and the boats
      const open = f => !onJetty(f.x, f.y, -34) && !onJetty(f.x + way * K.far, f.y, -34) && !blocked2(f), low = Math.max(1130, cam.y + 80);
      let at; for (let k = 0; k < 14 && !(at && open(at)); k++) at = { kind: K, way, x: rnd(cam.x + 40, cam.x + vw - 40) | 0, y: rnd(low, Math.max(low + 10, cam.y + vh - 20)) | 0 };
      for (let i = 0; i < n; i++) { const f = { ...at, col, x: at.x + way * i * K.size * 1.3 + rnd(-4, 4) | 0, y: at.y + (i % 3) * K.size * .6 | 0, at: clock + i * .16 + Math.random() * .1 }; if (open(f)) leaps.push(f); }
    }
  }
  abroad()?.move?.(here, dt, clock, [me, ...palsHere()], calm); if (here === rooms.uk) skyNews();
  aim(calm ? 1 : Math.min(1, dt * 9));
  if (arc) stepArcade(dt);
  palsFrame(dt); petStep(dt);
  draw(); drawZoom(); placeLabels(); tellOn(); rollMap(dt); drawLook(dt); bagAt = Math.min(1, bagAt + dt * 2.1); showBag();
  const tread = me.moving ? Math.floor(me.walked / 18.4) : -1; if (tread >= 0 && tread !== treadWas) play('step', raining && rainsHere()); treadWas = tread;
  mixSound({ rain: raining && (!abroad() || rainsHere()), night, dusk, inside: !rainsHere(), sea: Math.max(0, Math.min(1, (me.y - 880) / 220)) });
}

/* ---------- Friends ---------- */

// Everyone else in your private lorong. The talking to the server is in net.js.
const friends = new Map(); let myId = 0, board = null, posted = 0, postedKey = '', worldKey = '', invited = '', quietly = false;
const wire = new Line(() => ({ name: myName(), look: saved.look, p: spotNow() }), hearLine, lineChanged);
/* The main lorong: everybody on the website walks around together. You can chat, but nothing is kept, so you only see what is said while you are there. The weather is your own, and there is no news about who comes and goes.
   Nobody has to give a name. Without one you are called after a kuih or something else nice to eat. */
const NICKS = ['Onde-onde', 'Karipap', 'Cendol', 'Seri Muka', 'Kuih Lapis', 'Apam Balik', 'Cucur', 'Bahulu', 'Dodol', 'Ketayap', 'Kosui', 'Keropok', 'Rojak', 'Laksa', 'Popia', 'Satay', 'Kaya Toast', 'Teh Ais', 'Pandan', 'Pisang'];
const nick = () => { if (!NICKS.includes(saved.nick)) remember({ nick: pickLine(NICKS) }); return saved.nick; }, myName = () => saved.name || (wire?.main ? nick() : 'Friend');
let called = '';                   // what the main lorong calls you, if it is not the name you chose
const inMain = () => wire.main > 0 && wire.state === 'in', shownName = () => inMain() ? called || myName() : saved.name || 'You';
function goMain() { if (!LINE || home && !asked.get('server') || saved.alone || invited || wire.main || wire.code) return; arriving = false; wire.joinMain(); }
function walkAlone(yes) { remember({ alone: yes }); if (!yes) goMain(); else if (wire.main) { wire.leave(); news('You are walking alone now.'); } if (panel?.id === 'crowd') showPals(); }
// A tab nobody is looking at gives its place to somebody else after a minute
let away = 0; document.addEventListener('visibilitychange', () => { clearTimeout(away); if (document.hidden) { if (wire.main) away = setTimeout(() => { if (document.hidden && wire.main) wire.leave(); }, 60000); } else if (mode !== 'card') goMain(); });
let hush = 0;                      // let people read what went wrong first
function mainNews(n) {
  if (clock < hush) return void setTimeout(() => { if (inMain()) mainNews(friends.size); }, 4800);
  const first = !saved.metAll; if (first) remember({ metAll: 1 }); if (called !== myName()) return news(`Names stay friendly here, so people see you as ${called}.`);
  if (first) news(`Everyone on the website walks here together. They see you as ${called}.`); else if (n && $('news').hidden) news(`${n > 1 ? n + ' other people are' : '1 other person is'} on the lorong right now.`);
}
const spotNow = () => [here.id, Math.round(me.x), Math.round(me.y), 'dur'.indexOf(me.dir), me.flip ? 1 : 0, busyNow()];
// What you are busy with: 0 nothing, 1 talking or looking at something, 2 and up the arcade machines
const busyNow = () => abroad() || here === rooms.airport ? AWAY : arc ? 2 + MACHINES.indexOf(arc.id) : zoom?.id === 'booth' ? 8 : mode === 'walk' || mode === 'door' ? 0 : 1, MACHINES = ['kapcai', 'kuih', 'capit', 'tarik', 'lompat', 'hoki'], BUSY = ['', '', ...MACHINES.map(id => CABINETS[id].name), 'Photo Booth', ''];
const palsHere = () => [...friends.values()].filter(f => f.room === here.id);

function hearLine(m) {
  const f = friends.get(m.i), main = wire.main > 0;
  if (m.t === 'in' && main) { boothPals.clear(); friends.clear(); myId = m.i; canType = !!m.chat; $('chatform').hidden = !canType; for (const w of m.friends) meetPal(w); board = null; postedKey = ''; called = cleanName(m.name) || myName(); stepAside(); keepSeat(); palsChanged(); return mainNews(m.friends.length); }
  if (m.t === 'called') { const was = called; called = cleanName(m.name) || myName(); if (called !== myName() && called !== was) mainNews(0); return; }
  if (m.t === 'in') { boothPals.clear(); friends.clear(); myId = m.i; canType = !!m.chat; $('chatform').hidden = !canType; for (const w of m.friends) meetPal(w); board = m.scores; takeWorld(m.world); postedKey = ''; if (m.friends.length) logNote(`${listNames(m.friends.map(w => cleanName(w.name) || 'Friend'))} ${m.friends.length > 1 ? 'are' : 'is'} here`); stepAside(); const changed = standOut(); news((changed ? 'You two looked the same, so here is a new look! ' : '') + (m.friends.length ? `${listNames(m.friends.map(w => w.name))} ${m.friends.length > 1 ? 'are' : 'is'} here!` : 'Your lorong is ready. Send the link to your friends.')); }
  else if (m.t === 'new') { meetPal(m); if (booth && !main) boothTell(m.id); logNote(`${friends.get(m.id).name} joined the lorong`); if (!main) { news(`${friends.get(m.id).name} is here!`); play('hello'); } }
  else if (m.t === 'bye' && f) { boothPals.delete(m.i); friends.delete(m.i); f.tag.remove(); delete LOOKS[f.id]; delete FACES[f.id]; delete art.people[f.id]; delete art.brolly[f.id]; logNote(`${f.name} left the lorong`); if (!main) news(`${f.name} went home`); if (duel?.to === m.i) duelGone(); if (asking?.i === m.i) closeAsk(); }
  else if (m.t === 'p' && f) movePal(f, m.p);
  else if (m.t === 'me' && f) { dressPal(f, m.name, m.look); }
  else if (m.t === 'say' && f && f.room === here.id && ['walk', 'zoom'].includes(mode)) { if (SAY_WORDS[m.n - 6]) logChat(f.name, SAY_WORDS[m.n - 6]); bubble(f, saying(m.n), 3); if (mode === 'walk' && (!main || Math.hypot(f.x - me.x, f.y - me.y) < 260)) play('hello'); }
  else if (m.t === 'chat' && f) hearChat(f, m.text);
  else if (m.t === 'world') takeWorld(m);
  else if (m.t === 'scores') { board = m.scores; if (panel?.id === 'crowd') showPals(); }
  else if (m.t === 'from' && f) hearDuel(f, m.d);
  else if (m.t === 'gone' && duel?.to === m.i) duelGone();
  if (['in', 'new', 'bye', 'me'].includes(m.t)) palsChanged();
}
function lineChanged(why) {
  const on = wire.state === 'in'; if (wire.state !== 'in' && wire.state !== 'lost') { for (const f of friends.values()) f.tag.remove(); friends.clear(); board = null; }
  if (wire.state === 'off') { $('chatlog').replaceChildren(); $('chatbox').value = ''; unread(false); }
  const lost = why === 'none' && ['walk', 'panel'].includes(mode); if (why) hush = clock + 4.6;
  if (panel?.id === 'lost' && (wire.state === 'in' || why && !lost)) closePanel();
  if (why === 'none' && !lost) news('That lorong doesn\'t exist. Check the code?'); if (why === 'full') news('That lorong is full. Eight people is the most.'); if (why === 'lost') news('Couldn\'t reach your friends. You can still play by yourself.');
  if (wire.state === 'lost' && wire.tries === 1) { if (!wire.main) news('Lost the line. Trying again...'); if (duel) duelGone(); }
  const q = new URLSearchParams(location.search); if (wire.code) q.set('lorong', wire.code); else q.delete('lorong'); try { history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); } catch { /* some previews don't allow it */ }
  if (!on) { closeSayings(); called = ''; } palsChanged();
  if (lost) showLost(); else if (why) goMain();              // it was full, or out of reach: back to where everybody is
}
function palsChanged() { const n = friends.size + 1; const main = inMain(), on = wire.state === 'in'; label('pals', 'pals', main && n > 1 ? `People ${n}` : on && !main ? `Friends ${n}` : 'Friends'); $('pals').setAttribute('aria-label', main && n > 1 ? `People, ${n} on the main lorong` : on && !main ? `Friends, ${n} in your lorong` : 'Friends'); $('sayer').hidden = !on; $('chatlog').dataset.empty = main && n < 2 ? 'Nobody else is here right now.' : 'Say hai!'; if (panel?.id === 'crowd') showPals(); }
const listNames = l => l.length < 3 ? l.join(' and ') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);

function meetPal(w) {
  const key = 'f' + w.id, tag = document.createElement('p'); $('tags').append(tag); friends.get(w.id)?.tag.remove();
  const f = { id: key, pal: w.id, extra: 1, pace: 0, tag, trail: [], walked: 0, moving: false, dir: 'd', flip: false, x: w.p[1], y: w.p[2], room: w.p[0], busy: w.p[5], get h() { return LOOKS[key].small ? 33 : 37; }, get label() { return 'Wave to ' + this.name; }, run() {} };
  friends.set(w.id, f); dressPal(f, w.name, w.look); movePal(f, w.p); return f;
}
function dressPal(f, name, look) {
  f.name = cleanName(name) || 'Friend'; f.look = safeLook(look); const L = LOOKS[f.id] = wear(f.look); FACES[f.id] = L.face; art.people[f.id] = frames(L); art.brolly[f.id] = [umbrella(f.look.brolly, 0), umbrella(f.look.brolly, 1)]; for (const k of [0, 1, 2]) delete faceCache[f.id + k];
}
// Friends are drawn a moment in the past, so there is always a next step to walk towards
const BEHIND = 190;
function movePal(f, [room, x, y, dir, flip, busy]) {
  // someone abroad that the server files under the lorong
  if (busy === AWAY && room === 'town') room = 'away';
  const t = performance.now(), last = f.trail.at(-1), q = { t, room, x, y, dir: 'dur'[dir] || 'd', flip: !!flip }; f.busy = busy;
  if (last && last.room === room && Math.hypot(last.x - x, last.y - y) < 160) { if (t - last.t > 260) f.trail.push({ ...last, t: t - 170 }); f.trail.push(q); } else { f.trail = [q]; Object.assign(f, { room, x, y }); }
}
function palsFrame(dt) {
  const now = performance.now(), then = now - BEHIND, on = wire.state === 'in';
  for (const f of friends.values()) {
    const T = f.trail; while (T.length > 1 && T[1].t <= then) T.shift(); const a = T[0], b = T[1]; if (!a) continue; const k = b ? Math.max(0, Math.min(1, (then - a.t) / (b.t - a.t))) : 0, x = b ? a.x + (b.x - a.x) * k : a.x, y = b ? a.y + (b.y - a.y) * k : a.y, d = Math.hypot(x - f.x, y - f.y);
    f.moving = !!b && Math.hypot(b.x - a.x, b.y - a.y) > .6; if (f.moving) f.walked += d; Object.assign(f, { x, y, dir: (b || a).dir, flip: (b || a).flip });
    const show = f.room === here.id && mode !== 'zoom' && f !== near && !bubbles.some(q => q.who === f); f.tag.hidden = !show; if (show) { const text = f.name + BUSY[f.busy]; if (f.tag.dataset.t !== text) { f.tag.dataset.t = text; f.tag.textContent = f.name; if (BUSY[f.busy]) { const i = document.createElement('i'); i.textContent = (f.busy === 8 ? ' in the ' : ' playing ') + BUSY[f.busy]; f.tag.append(i); } } pin(f.tag, f.x, overhead(f) + 3); const off = f.x < cam.x - 20 || f.x > cam.x + vw + 20 || f.y < cam.y || f.y > cam.y + vh + 40; f.tag.style.visibility = off ? 'hidden' : ''; }
  }
  // your own name shows too, so everyone can find each other
  const show = on && friends.size && mode === 'walk' && !bubbles.some(q => q.who === me); myTag.hidden = !show; if (show) { if (myTag.textContent !== shownName()) myTag.textContent = shownName(); pin(myTag, me.x, overhead(me) + 3); }
  if (on && now - posted > 165) { const p = spotNow(), key = p.join(); if (key !== postedKey) { posted = now; postedKey = key; wire.send({ t: 'p', p }); } }
  if (!$('sayings').hidden && mode !== 'walk') closeSayings(); if (asking && clock > asking.until) answer(false); if (duel?.until && duel.state !== 'on' && clock > duel.until) { toPal(duel.to, { k: 'off' }); const n = duel.name; duel = null; machine(arc.id); tell(arc.C.name, `${n} didn't answer. Try again in a bit.`); } if (!$('news').hidden && clock > newsUntil) $('news').hidden = true;
}
const myTag = document.createElement('p'); myTag.className = 'mine'; myTag.hidden = true; $('tags').append(myTag);
let newsUntil = 0; function news(t) { $('news').textContent = t; $('news').hidden = !!asking; newsUntil = clock + 4.5; }
// After you change your clothes or your name
function introduce() { keepSeat(); chip(); wire.send({ t: 'me', name: myName(), look: saved.look }); }

// In a private lorong, the weather, the time of day and Nek Som's TV are the same for everyone
function shareWorld() { if (quietly || wire.main || wire.state !== 'in') return; wire.send({ t: 'world', rain: raining, sky: skyNow(), tv: onAir }); }
function takeWorld(w) { quietly = true; const was = mode; if (typeof w.rain === 'boolean' && w.rain !== raining) toggleRain(); if (SKIES[w.sky] && w.sky !== skyNow()) setSky(w.sky); if (Number.isInteger(w.tv) && (w.tv === -1 || CHANNELS[w.tv])) onAir = w.tv; quietly = false; if (was !== 'walk') return; }

/* Chatting: type a message, or tap one of six little pictures and ten short lines. Nothing typed is kept anywhere. */
const SAY_PICS = ['wave', 'heart', 'laugh', 'music', 'kopi', 'huh'], SAY_WORDS = ['Hai!', 'Jom makan!', 'Tunggu!', 'Sini, sini!', 'Kopi satu!', 'Best lah!', 'Alamak!', 'Jom main arked!', 'Sorry!', 'Bye bye!'];
function sayPic(kind) {
  const g = sheet(14, 14), b = (...a) => box(g, ...a);
  part(g, (s, q) => {
    if (kind === 'wave') { for (const [x, y, h] of [[3, 3, 5], [5, 1, 7], [7, 1, 7], [9, 3, 5]]) q(x, y, 2, h, '#f8c890'); pill(s, 3, 6, 8, 7, 2, '#f8c890'); q(11, 7, 1, 3, '#f8c890'); q(12, 6, 1, 3, '#f8c890'); }
    if (kind === 'heart') { for (const [y, x, w] of [[2, 2, 3], [2, 9, 3], [3, 1, 5], [3, 8, 5], [4, 1, 12], [5, 1, 12], [6, 1, 12], [7, 2, 10], [8, 3, 8], [9, 4, 6], [10, 5, 4], [11, 6, 2]]) q(x, y, w, 1, '#e8405e'); q(3, 4, 2, 2, '#ffb0c0'); }
    if (kind === 'laugh') { q(4, 1, 6, 12, '#ffd23e'); q(3, 2, 8, 10, '#ffd23e'); q(2, 3, 10, 8, '#ffd23e'); q(1, 4, 12, 6, '#ffd23e'); }
    if (kind === 'music') { q(4, 1, 9, 3, '#7a62b4'); q(4, 1, 2, 10, '#7a62b4'); q(11, 1, 2, 9, '#7a62b4'); pill(s, 1, 9, 5, 4, 1, '#7a62b4'); pill(s, 8, 8, 5, 4, 1, '#7a62b4'); }
    if (kind === 'kopi') { pill(s, 2, 5, 8, 7, 2, '#fffaf0'); q(9, 6, 3, 1, '#fffaf0'); q(11, 6, 1, 4, '#fffaf0'); q(9, 9, 3, 1, '#fffaf0'); q(3, 5, 6, 2, '#6b3a22'); q(3, 9, 6, 1, '#3f9a6c'); }
    if (kind === 'huh') { q(4, 1, 6, 2, '#3f8fc8'); q(9, 2, 2, 4, '#3f8fc8'); q(6, 5, 4, 2, '#3f8fc8'); q(6, 6, 2, 3, '#3f8fc8'); q(6, 11, 2, 2, '#3f8fc8'); q(3, 2, 2, 2, '#3f8fc8'); }
  });
  if (kind === 'wave') { for (const [x, y] of [[4, 4], [6, 2], [8, 3]]) b(x, y, 1, 4, '#a8683e'); b(5, 9, 4, 1, '#e0a06a'); b(4, 11, 5, 1, '#e0a06a'); }
  if (kind === 'laugh') { for (const x of [3, 8]) { b(x, 6, 1, 1, OUT); b(x + 1, 5, 1, 1, OUT); b(x + 2, 6, 1, 1, OUT); } b(4, 8, 6, 1, OUT); b(4, 9, 6, 2, '#a8283a'); b(5, 11, 4, 1, '#a8283a'); b(5, 9, 4, 1, '#ffffff'); } if (kind === 'kopi') { b(4, 2, 1, 2, '#c9a48a'); b(7, 1, 1, 3, '#c9a48a'); }
  return g.canvas;
}
const saying = n => n < 6 ? sayPic(SAY_PICS[n]) : SAY_WORDS[n - 6] || 'Hai!';
let saidAt = -9;
function sayIt(n) { closeSayings(); if (clock - saidAt < (wire.main ? 1 : .6)) return; saidAt = clock; if (SAY_WORDS[n - 6]) logChat(shownName(), SAY_WORDS[n - 6], true); bubbles.filter(b => b.who === me).forEach(b => b.until = 0); bubble(me, saying(n), 3); wire.send({ t: 'say', n }); play('hello'); if (mode === 'walk') canvas.focus(); }
const quick = document.createElement('div'); quick.className = 'quick'; $('sayings').append(quick);
quick.append(...[...SAY_PICS.map((k, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', { wave: 'Wave', heart: 'Heart', laugh: 'Laugh', music: 'Music', kopi: 'Kopi', huh: 'Question' }[k]); b.append(sayPic(k)); b.onclick = () => sayIt(i); return b; }), ...SAY_WORDS.map((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => sayIt(i + 6); return b; })]);
function closeSayings() { if ($('sayings').hidden) return; $('sayings').hidden = true; $('sayer').setAttribute('aria-expanded', false); $('chatbox').blur(); }
function toggleSayings() {
  if (!$('sayings').hidden) { closeSayings(); return canvas.focus(); }
  $('sayings').hidden = false; $('sayer').setAttribute('aria-expanded', true); unread(false); held.clear(); path = [];
  $('chatlog').scrollTop = $('chatlog').scrollHeight; (canType ? $('chatbox') : $('sayings').querySelector('.quick button')).focus({ preventScroll: true });
}
$('sayer').onclick = () => { if (mode === 'walk') toggleSayings(); };
// What you type in here never moves your character
$('sayings').addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape') { e.preventDefault(); toggleSayings(); } });
canvas.addEventListener('pointerdown', closeSayings);

// The same tidying the server does, so you see exactly what your friends see
const cleanChat = t => Array.from(String(t ?? '').slice(0, 400).replace(/[\p{Cc}\u200B\u200E\u200F\u2028-\u202E\u2060-\u2069\uFEFF]/gu, ' ').replace(/\s+/g, ' ').trim()).slice(0, 80).join('');
let canType = false;
function logLine(li, mine) {
  const log = $('chatlog'), atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 30;
  log.append(li); while (log.children.length > 40) log.firstChild.remove(); if (mine || atEnd) log.scrollTop = log.scrollHeight;
}
function logChat(name, text, mine) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = name + ': '; if (mine) li.className = 'mine'; li.append(b, text); logLine(li, mine); }
function logNote(text) { const li = document.createElement('li'); li.className = 'note'; li.textContent = text; logLine(li); }
const readTime = t => Math.min(8, 2.5 + t.length / 16);
function chatBubble(who, text) { bubbles.filter(b => b.who === who).forEach(b => b.until = 0); bubble(who, text, readTime(text)); }
function hearChat(f, raw) {
  const text = cleanChat(raw); if (!text) return; logChat(f.name, text); if (!wire.main || f.room === here.id) play('hello'); const seen = f.room === here.id && mode === 'walk';
  if (f.room === here.id && ['walk', 'zoom'].includes(mode)) chatBubble(f, text);
  if ($('sayings').hidden) { unread(true); if (!seen && !wire.main) news(`${f.name}: ${text}`); }
}
function unread(yes) { $('sayer').classList.toggle('unread', yes); $('sayer').setAttribute('aria-label', yes ? 'Chat, new message' : 'Chat'); }
$('chatform').onsubmit = e => {
  e.preventDefault(); const text = cleanChat($('chatbox').value); if (!text) return toggleSayings();
  if (wire.state !== 'in' || clock - saidAt < .6) return;                       // the message stays in the box
  saidAt = clock; $('chatbox').value = ''; wire.send({ t: 'chat', text }); logChat(saved.name || 'You', text, true); chatBubble(me, text);
};

/* The Friends panel */
const link = () => { const q = new URLSearchParams(location.search); q.set('lorong', wire.code); return `${location.origin}${location.pathname}?${q}`; };
$('pals').hidden = !LINE; $('pals').onclick = () => { if (mode === 'walk') openPals(); };
function openPals() { showPals(); openPanel('crowd'); }
function showPals() {
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; }, button = (text, run, cls) => { const b = el('button', cls, text); b.onclick = run; return b; }, body = $('crowd-body'), at = [...body.querySelectorAll('button, input')].indexOf(document.activeElement), parts = [];
  const name = el('label', 'namebox', 'Name'), input = el('input'); Object.assign(input, { maxLength: 12, value: body.querySelector('.namebox input')?.value ?? (saved.name || ''), placeholder: 'Your name', autocomplete: 'off', spellcheck: false }); input.oninput = () => setName(input.value); input.onchange = introduce; name.append(input);
  const people = () => el('ul', 'people', ...[[shownName(), 'you', 'that\'s you'], ...[...friends.values()].map(f => [f.name, f.id, BUSY[f.busy] ? 'playing ' + BUSY[f.busy] : f.room === 'town' ? 'outside' : f.room === 'away' ? 'away on a trip' : LANDS[f.room] ? `in ${LANDS[f.room].the || LANDS[f.room].name}` : rooms[f.room]?.name || ''])].map(([n, id, note]) => { const c = sheet(54, 46); c.drawImage(faceFor(id, 0), 8, 0, 108, 92, 0, 0, 54, 46); return el('li', '', c.canvas, el('span', '', n), el('small', '', note)); }));
  const code = el('input', 'field'); Object.assign(code, { maxLength: 7, placeholder: 'Code', autocomplete: 'off', spellcheck: false }); code.setAttribute('aria-label', 'Code'); const go = () => { const c = goodCode(code.value); if (c) comeIn(c); else { code.value = ''; code.placeholder = '6 letters or numbers'; } }; code.onkeydown = e => { if (e.key === 'Enter') go(); };
  const make = () => el('div', 'centre', button('Make a private lorong', () => { arriving = false; wire.join(newCode(), true); })), gotCode = () => [el('h3', '', 'Got a code from a friend?'), el('div', 'joinrow', code, button('Join', go, 'gold'))];
  $('crowd-title').textContent = wire.main ? 'People' : 'Friends';
  if (inMain()) {
    input.placeholder = nick(); parts.push(el('p', '', friends.size ? 'Everyone on the website walks here together. Press Chat to say hai.' : 'This is the main lorong, where everyone on the website walks together. Nobody else is here right now.'), name, el('p', 'hint', 'Everyone here can see your name and what you type, so use a nickname and keep your phone number to yourself.'));
    parts.push(el('h3', '', 'Here now'), people(), el('h3', '', 'Only you and your friends?'), el('p', '', 'Up to eight people can come into a private lorong, and only with your link or code.'), make(), ...gotCode(), el('div', 'centre', button('Walk alone', () => walkAlone(true), 'quiet')));
  } else if (wire.state === 'in') {
    const copy = button('Copy link', async () => { try { await navigator.clipboard.writeText(link()); copy.textContent = 'Copied!'; } catch { getSelection().selectAllChildren(url); copy.textContent = 'Press Ctrl+C'; } setTimeout(() => copy.textContent = 'Copy link', 2500); }), url = el('p', 'sr', link()), share = navigator.share && thumbs.matches ? [button('Share', () => navigator.share({ title: 'Lorong 8-Bit', text: 'Jom lepak at my lorong!', url: link() }).catch(() => {}), 'gold')] : [];
    parts.push(el('p', '', 'Send the link to your friends, or tell them the code. Up to eight people can be here together.'), el('p', 'bigcode', wire.code), el('div', 'centre', copy, ...share), url, name);
    parts.push(el('h3', '', 'Here now'), people());
    for (const g2 of MACHINES) if (board?.[g2]?.length) parts.push(el('h3', '', CABINETS[g2].name), el('ul', 'people', ...board[g2].map((s, i) => el('li', '', el('small', '', String(i + 1)), el('span', '', s.name), String(s.n)))));
    parts.push(el('div', 'centre', button('Leave this lorong', () => { wire.leave(); keepSeat(); goMain(); showPals(); if (!wire.main) news('You are on your own lorong again.'); }, 'quiet')));
  } else if (wire.state !== 'off' && !wire.main) parts.push(el('p', '', wire.state === 'joining' ? 'Opening the lorong...' : 'Lost the line. Trying again...'), el('div', 'centre', button('Stop trying', () => { wire.leave(); goMain(); showPals(); }, 'quiet')));
  else {
    parts.push(el('p', '', 'Make your own private lorong and walk around it with friends. You can chat, watch TV and play the arcade together. Your missions stay your own.'), name, make(), ...gotCode());
    if (LINE && !(home && !asked.get('server'))) parts.push(el('h3', '', 'The main lorong'), el('p', '', wire.main ? 'Looking for the others...' : saved.alone ? 'You are walking alone. You can go back to where everyone on the website walks together.' : 'The main lorong is closed right now, so you are walking alone.'), ...(wire.main ? [] : [el('div', 'centre', button('Meet everyone', () => { walkAlone(false); showPals(); }))]));
  }
  body.replaceChildren(...parts); if (at >= 0) body.querySelectorAll('button, input')[at]?.focus({ preventScroll: true });
}
// Somebody sent you a link
function openInvite() {
  const c = goodCode(asked.get('lorong')); if (!LINE || !c) return; invited = c; $('card-title').textContent = 'You\'re invited!'; const picked = findSeat(c); $('card-text').textContent = 'A friend is waiting for you on the lorong. ' + (picked ? 'We picked a look for you, but you can change it.' : 'Choose a name and a look, then walk right in.'); chip(); $('again').hidden = true;
  $('card-name').hidden = false; const i = $('card-name').querySelector('input'); i.value = saved.name || ''; i.oninput = () => setName(i.value); i.onkeydown = e => { if (e.key === 'Enter') $('go').click(); }; $('go').textContent = 'Join your friend'; i.focus({ preventScroll: true });
}
function acceptInvite() { const c = invited; invited = ''; comeIn(c); }

/* Everybody looks different. If you never made a look of your own, you get a random one when you visit a friend. */
let arriving = false;       // true until you have met everybody who was already there
const untouched = a => Object.keys(FIRST_LOOK).every(k => k === 'charm' || k === 'pin' || PET_KEYS.includes(k) || a[k] === FIRST_LOOK[k]);
const onHead = a => isScarf(a.head) ? a.scarf : isHat(a.head) ? a.hat : a.hair;
// From above you mostly see what is on somebody's head and what they are wearing
const alike = (a, b) => onHead(a) === onHead(b) && a.topCol === b.topCol || ['body', 'head', 'top', 'topCol', 'bottomCol'].filter(k => a[k] === b[k]).length + (onHead(a) === onHead(b) ? 1 : 0) > 3;
function newLook(others, keep) {
  let a; for (let i = 0; i < 60; i++) {
    const body = keep?.body || pickLine(Object.keys(BODIES)); a = safeLook(surprise({ ...FIRST_LOOK, ...STARTERS[body], body, charm: '' })); if (keep) { for (const k of FACE_KEYS) a[k] = keep[k]; a.charm = keep.charm; Object.assign(a, petLook(keep)); }
    if (!others.some(o => alike(a, o) || i < 40 && (a.topCol === o.topCol || a.brolly === o.brolly || onHead(a) === onHead(o)))) break;
  } return a;
}
/* No lorong has that code: a card with another try, a new lorong of your own, or the main one. Nobody is put among strangers before they choose. */
let tried = '';
function showLost() {
  const again = panel?.id === 'lost'; $('lost-text').textContent = `${again ? 'Still no' : 'There is no'} lorong with the code ${tried}. It might have a typo, or nobody visited for 90 days, so it's gone.`;
  $('lost-code').value = tried; $('lost-try').textContent = 'Try again'; $('lost-main').textContent = saved.alone ? 'Walk alone' : 'Go to the main lorong'; $('lost').classList.remove('again');
  if (again) { void $('lost').offsetWidth; $('lost').classList.add('again'); } else { openPanel('lost'); showEmptyLorong($('lost-pic'), 'Lorong ?', calm); } play('order'); if (!thumbs.matches) $('lost-code').select();
}
function leftLost() { if (wire.state === 'off') goMain(); if (newFace && !panel) openPanel('look'); }
$('lost-form').onsubmit = e => { e.preventDefault(); const c = goodCode($('lost-code').value); if (!c) { $('lost-text').textContent = 'A code has 6 letters or numbers.'; return $('lost-code').focus(); } if (wire.state === 'joining') return; $('lost-try').textContent = 'Looking...'; comeIn(c); };
$('lost-main').onclick = closePanel;
$('lost-make').onclick = () => { newFace = false; arriving = false; wire.join(newCode(), true); closePanel(); openPals(); };
function comeIn(code) { tried = code; if (seat()?.code !== code) { arriving = true; if (untouched(saved.look)) visitorLook(); } wire.join(code); }
function visitorLook() { const g = saved.guest ? safeLook(saved.guest) : newLook([FIRST_LOOK]); saved.guest = g; dress({ ...g, ...petLook(saved.look) }, true); remember({}); }
// The person who was here first keeps their look, and the new one changes
function standOut() {
  keepSeat(); if (!arriving) return false; arriving = false; const others = [...friends.values()].map(f => f.look), visiting = ownLook && untouched(ownLook); if (!others.some(o => alike(o, saved.look))) return false;
  const a = newLook(others, visiting ? null : saved.look); if (visiting) saved.guest = a; dress(a, true); remember({}); introduce(); return !visiting;
}
// Everybody starts at the same spot, so take a few steps to the side if somebody is standing there
function stepAside() {
  const near2 = (x, y, d) => palsHere().some(f => Math.abs(f.x - x) < d && Math.abs(f.y - y) < 20), line = (x, y) => { for (let i = 1; i <= 20; i++) if (blocked(me.x + (x - me.x) * i / 20, me.y + (y - me.y) * i / 20)) return false; return true; }; if (!near2(me.x, me.y, 24)) return;
  for (const [gap, rows] of [[44, [0]], [44, [30, -30]], [30, [0, 24, -24]]]) for (let d = gap; d < 230; d += gap) for (const y of rows) for (const x of [d, -d]) if (!near2(me.x + x, me.y + y, gap - 2) && line(me.x + x, me.y + y)) return void Object.assign(me, { x: me.x + x, y: me.y + y });
}
// This tab remembers who you are in this lorong, so a refresh doesn't change you
const seat = () => { try { return JSON.parse(sessionStorage.getItem('lorong-8-bit')); } catch { return null; } };
function keepSeat() { try { if (wire.code) sessionStorage.setItem('lorong-8-bit', JSON.stringify({ code: wire.code, look: saved.look })); else sessionStorage.removeItem('lorong-8-bit'); } catch { /* it just won't be remembered */ } }
function findSeat(code) { const s = seat(); if (s?.code === code) { const a = safeLook(s.look); if (JSON.stringify(a) !== JSON.stringify(saved.look)) dress(a, true); return false; } if (!untouched(saved.look)) return false; visitorLook(); return true; }
function chip() { const c = $('card-face')?.getContext('2d'); if (!c) return; c.imageSmoothingEnabled = false; c.clearRect(0, 0, 54, 46); c.drawImage(faceFor('you', 0), 8, 0, 108, 92, 0, 0, 54, 46); }

/* ---------- Two players in the arcade ---------- */

// duel is the game you share with a friend. In Kapten Kapcai the one who invited runs the game, and the other one's screen follows.
// In the other games each of you runs your own side, and sends the other one what they need to see.
let duel = null, asking = null;
const scoreRows = id => { const C = CABINETS[id]; if (!C.uncle) return []; const best = arcade().best[id] || 0, mine = saved.name || 'Awak', rows = [{ name: 'Uncle', n: C.uncle }, ...(board?.[id] || []).map(s => ({ ...s, mine: s.name === mine }))], own = rows.find(q => q.mine); if (best && !own) rows.push({ name: mine, n: best, mine: true }); else if (own) own.n = Math.max(own.n, best); return rows.sort((a, b) => b.n - a.n); };
const toPal = (i, d) => wire.send({ t: 'to', to: i, d });
function chooseFriend() {
  const { C } = arc; tell(C.name, `${C.pair} Who do you want to play with?`); acts([...[...friends.values()].sort((a, b) => (b.room === here.id) - (a.room === here.id)).slice(0, 7).map(f => [f.name, () => invite(f)]), ['Back', () => machine(arc.id), 0, 1]]); $('acts').firstChild.focus({ preventScroll: true });
}
function invite(f) {
  if (!tokens) return machine(arc.id); duel = { to: f.pal, g: arc.id, host: true, name: f.name, state: 'asking', until: clock + 32 }; toPal(f.pal, { k: 'ask', g: arc.id }); tell(arc.C.name, `Waiting for ${f.name} to say yes...`); acts([['Cancel', () => { toPal(f.pal, { k: 'off' }); duel = null; machine(arc.id); }, 0, 1]]); $('acts').firstChild.focus({ preventScroll: true });
}
function hearDuel(f, d) {
  if (['booth', 'snap', 'unsnap'].includes(d.k)) return hearBooth(f, d);
  const i = f.pal, mine = duel && duel.to === i;
  if (d.k === 'ask' && CABINETS[d.g]?.pair) { if (duel || asking || arc?.phase === 'play' || f.no > clock) return toPal(i, { k: 'busy' }); asking = { i, g: d.g, until: clock + 30 }; $('news').hidden = true; $('ask-text').textContent = `${f.name} wants to play ${CABINETS[d.g].name} with you!`; $('ask').hidden = false; play('order'); return; }
  if (d.k === 'off' && asking?.i === i) return closeAsk(); if (!mine) return;
  if (duel.state === 'asking' && (d.k === 'no' || d.k === 'busy')) { duel = null; tell(arc.C.name, d.k === 'no' ? `${f.name} can't play right now.` : `${f.name} is busy. Try again in a bit.`); return startButtons('Play', [['Play with a friend', chooseFriend]]); }
  if (duel.state === 'asking' && d.k === 'yes') { tokens = Math.max(0, tokens - 1); showGoal(); const seed = Math.random() * 1e9 | 0; toPal(i, { k: 'go', seed }); return startDuel(seed); }
  if (duel.state === 'ready' && d.k === 'go') return startDuel(d.seed | 0);
  if (duel.state !== 'on' || !arc?.G) return; duel.heard = clock; const { G } = arc;
  if (['s', 'pass', 'goal'].includes(d.k)) try { G.hear(d); } catch { /* a broken picture: wait for the next one */ }
  if (d.k === 'hit' && 'junk' in G) G.junk = Math.min(20, G.junk + Math.max(0, Math.min(12, d.n | 0)));
  // both at the very same moment? Then the one who invited wins
  if (d.k === 'lost') { if (!G.over) G.won = G.over = true; else if (!G.won && duel.host) G.won = true; } if (d.k === 'won') { if (!G.over) { G.won = false; G.over = true; } else if (!duel.host) G.won = false; }
  if (d.k === 'quit') duelGone();
}
function answer(yes) {
  const a = asking; if (!a) return; if (yes && !['walk', 'zoom', 'panel'].includes(mode)) { $('ask-text').textContent = 'Finish this first, then press Join.'; a.until = clock + 30; return; }
  closeAsk(); if (!yes && wire.main && friends.has(a.i)) friends.get(a.i).no = clock + 120;   // a stranger you said no to can't keep asking
  if (!yes || !friends.has(a.i)) return toPal(a.i, { k: 'no' });
  if (mode === 'panel') closePanel(); if (zoom) leaveZoom(); goTo(a.g); duel = { to: a.i, g: a.g, host: false, name: friends.get(a.i).name, state: 'ready', until: clock + 12 };
}
function closeAsk() { asking = null; $('ask').hidden = true; if (mode === 'walk') canvas.focus(); }
$('ask-yes').onclick = () => answer(true); $('ask-no').onclick = () => answer(false);
// Straight to a machine in the arcade, wherever you are
function goTo(id) {
  if (stage > 15 && here === rooms.rumah) moveDin(false); cart = null; fade = null; near = null; path = []; goalPerson = null; const s = stops.find(t => t.id === id && t.room === 'arked');
  if (here !== rooms.arked) { here = rooms.arked; cameIn = stops.find(t => t.room === 'town' && t.leads === 'arked'); gather(); } Object.assign(me, { x: s.spot.x + 12, y: s.spot.y + 4, dir: 'u', flip: false, moving: false }); mode = 'walk'; showGoal(); showBag(); aim(1); closeUp(s);
}
function startDuel(seed) {
  const f = friends.get(duel.to); Object.assign(duel, { state: 'on', heard: clock, sent: 0 }); const names = [saved.name || 'Awak', f.name].map(ARKED.plain); if (!duel.host) names.reverse();
  const G = CABINETS[duel.g].two({ host: duel.host, names, seed, vs: { name: ARKED.plain(f.name), face: f.id } }); G.pets = [petArt(saved.look, 1), petArt(f.look, 1)]; if (!duel.host && duel.g === 'kapcai') G.pets.reverse(); Object.assign(arc, { G, keys: {}, tap: {}, drag: null, end: 0, at: clock }); play('wave'); ready2(); resumePlay();
}
// Send your side of the game, a few times a second
function shareDuel() {
  const { G, C } = arc; if (duel.state !== 'on') return; if (G.sent) { toPal(duel.to, { k: 'hit', n: G.sent }); G.sent = 0; } for (const d of G.out.splice(0)) toPal(duel.to, d);
  if (!C.team && G.over && !duel.told) { duel.told = true; toPal(duel.to, { k: G.won ? 'won' : 'lost' }); }
  if (clock - duel.sent < C.every[duel.host ? 0 : 1] && !(G.over && !duel.last)) return; duel.sent = clock; if (G.over) duel.last = true; toPal(duel.to, { k: 's', ...G.state() });
  if (clock - duel.heard > 7 && !G.over) duelGone();
}
function duelGone() {
  const d = duel; if (!d) return; if (!arc || d.state === 'asking' || d.state === 'ready') { duel = null; if (arc) { machine(arc.id); tell(arc.C.name, `${d.name} left.`); } return; } if (arc.phase === 'over') { duel = null; return; }
  if (!arc.C.team) { arc.G.won = true; arc.G.over = true; d.left = true; } else if (d.host) { arc.G.P[1].lives = 0; arc.G.P[1].fire = false; d.state = 'alone'; news(`${d.name} left. You're flying alone now.`); } else { arc.G.over = true; d.left = true; }
}
function endDuel() { const d = duel; duel = null; if (d.state === 'asking') toPal(d.to, { k: 'off' }); else if (arc?.phase === 'play' || d.state === 'ready') toPal(d.to, { k: 'quit' }); }
function duelOver() {
  const { G, C, id } = arc, d = duel, A = arcade(), again = friends.has(d.to) ? [['Play again together', () => invite(friends.get(d.to))]] : []; duel = null;
  if (!C.team) { play(G.won ? 'win' : 'lost'); if (C.best) { if (G.score > (A.best[id] || 0)) { A.best[id] = G.score; remember({ arcade: A }); } wire.send({ t: 'score', g: id, n: G.score }); } tell(d.left ? `${d.name} left` : G.won ? 'You win!' : `${d.name} wins!`, d.left ? 'So that one counts as yours.' : G.won ? C.win(d.name) : C.lose(d.name)); if (topScore() && stage === 17) setStage(18); }
  else { if (d.host) wire.send({ t: 'score', g: id, n: G.score, with: d.to }); play('done'); tell(d.left ? `${d.name} left` : 'What a team!', `${G.score} points together, up to wave ${G.wave}.`); }
  startButtons('Play alone', again);
}

/* ---------- The photo booth ---------- */

// booth is you behind a curtain: which backdrop, where you stand, your pose and face.
// boothPals holds the same for each friend who is in there.
let booth = null; const boothPals = new Map();
const boothInside = room => [...boothPals].filter(([i, q]) => q.room === room && friends.has(i));
const boothMsg = ask => ({ k: 'booth', room: booth ? booth.room : -1, spot: booth?.spot || 0, pose: booth?.pose || 0, mug: booth?.mug || 0, ...ask ? { ask: 1 } : {} });
const boothTell = i => toPal(i, boothMsg());
let boothLater = 0;
// quick taps are gathered up, so friends get one message and not ten
function boothShare(now) { clearTimeout(boothLater); const send = () => { boothLater = 0; for (const f of nearBooth()) boothTell(f.pal); }; if (now) send(); else boothLater = setTimeout(send, wire.main ? 500 : 180); }
// In the main lorong only the people upstairs need to know. The others ask when they come up
const nearBooth = () => wire.main ? palsHere() : [...friends.values()];
const freeSpot = room => FILL.find(s => !boothInside(room).some(([, q]) => q.spot === s)) ?? 0;
function boothActs(list, grid) { const at = [...$('acts').children].indexOf(document.activeElement); acts(list, grid); ($('acts').children[at] || $('acts').firstChild).focus({ preventScroll: true }); }
function boothStart(i) { booth = { room: i, spot: freeSpot(i), pose: 0, mug: 0, snap: 0, photo: null, frame: 0, seen: '' }; play('switch', 1); for (const f of nearBooth()) toPal(f.pal, boothMsg(true)); boothRoom(); }
function boothLeave() { booth = null; boothShare(true); }
// On your way up, ask which curtains your friends are behind
function askBooths() { for (const f of friends.values()) toPal(f.pal, boothMsg(true)); }
// Above each curtain: the faces of whoever is inside
function boothSigns(cx, cy) {
  if (!friends.size) return;
  for (let i = 0; i < BACKDROPS.length; i++) {
    const list = boothInside(i); if (!list.length) continue; const n = Math.min(4, list.length), w = n * 17 + 5, x = Math.round(56 + i * 86 - w / 2) - cx, y = 24 - cy;
    pill(g, x - 1, y - 1, w + 2, 23, 3, OUT); pill(g, x, y, w, 21, 2, '#3f9a5a'); list.slice(0, n).forEach(([p], k) => g.drawImage(faceFor(friends.get(p).id, 0), x + 3 + k * 17, y + 2, 17, 17));
  }
}
function boothRoom() {
  const B = booth, R = BACKDROPS[B.room], others = boothInside(B.room).map(([i]) => friends.get(i).name);
  tell(R.name, `${others.length ? listNames(others) + (others.length > 1 ? ' are' : ' is') + ' here with you.' : 'Just you in here.'} Tap a spot to stand there. Anyone can press Snap.`);
  hotspots(PLACES8.map(([x, y], s) => ({ name: `Stand in the ${s < 4 ? 'front' : 'back'} row, place ${s % 4 + 1}`, x: x - 20, y: s < 4 ? y - 44 : y - 78, w: 40, h: 44, run: () => { if (boothInside(B.room).some(([, q]) => q.spot === s)) return; B.spot = s; play('pick'); boothShare(); } })));
  const next = (key, list) => () => { B[key] = (B[key] + 1) % list.length; play('pick'); boothShare(); boothRoom(); };
  boothActs([['Pose: ' + POSES[B.pose][1], next('pose', POSES)], ['Face: ' + MUGS[B.mug][1], next('mug', MUGS)], ['Snap!', boothSnap], ['Step back', leaveZoom, 0, 1]], 2);
  B.seen = JSON.stringify(boothInside(B.room).map(([i]) => i));
}
// Three, two, one. Everyone behind the same curtain counts down together, and anyone can stop it.
function boothCount() {
  booth.snap = clock + 3; booth.beep = 4; hotspots([]); tell('Get ready...', 'Hold that pose!');
  boothActs([['Cancel', () => { for (const [i] of boothInside(booth.room)) toPal(i, { k: 'unsnap' }); booth.snap = 0; boothRoom(); }, 0, 1]]);
}
function boothSnap() { if (booth.snap) return; boothShare(true); for (const [i] of boothInside(booth.room)) toPal(i, { k: 'snap' }); boothCount(); }
function boothPeople() {
  const make = (q, look, L, name, key, mine) => ({ spot: q.spot, pose: POSES[q.pose][0], mug: MUGS[q.mug][0], look: L, cat: petArt(look), name: ARKED.plain(name), key, mine });
  return [make(booth, saved.look, LOOKS.you, saved.name || 'Awak', 'you', true), ...boothInside(booth.room).map(([i, q]) => { const f = friends.get(i); return make(q, f.look, LOOKS[f.id], f.name, f.id); })];
}
function boothPrint(kept) {
  const F = FRAMES[booth.frame]; booth.print = printPhoto(booth.photo, booth.frame); tell(kept ? 'Saved!' : 'Nice one!', kept || 'Keep it in your photo album. Each of you saves your own copy.');
  boothActs([kept ? ['Open album', albumFromZoom] : ['Save to album', () => { const say = keepPhoto(booth.print, BACKDROPS[booth.room].name); boothPrint(say); }], ['Frame: ' + F.name, () => { booth.frame = (booth.frame + 1) % FRAMES.length; play('pick'); boothPrint(); }], ['Take another', () => { booth.photo = null; boothRoom(); }], ['Step back', leaveZoom, 0, 1]], 2);
}
// Photos go in the album first. From there you can pick the ones to download.
function keepPhoto(print, name) {
  const how = addPhoto(print.small, name); play(how === 'ok' ? 'done' : 'lost');
  return how === 'ok' ? 'It is in your photo album. You can find it any time in Settings.' : how === 'full' ? `Your album is full. It holds ${ALBUM_MOST} photos, so delete one first.` : 'Your browser would not keep this photo. Is it in private mode, or out of space?';
}
const albumFromZoom = () => { leaveZoom(); setTimeout(showAlbum, 0); };
const chosen = new Set(); let dropping = false;
function showAlbum() { chosen.clear(); if (album.length === 1) chosen.add(album[0].id); drawAlbum(); if (panel?.id !== 'album') openPanel('album'); $('photos').scrollTop = 0; }
function drawAlbum(note) {
  dropping = false; const n = chosen.size, some = album.length > 0;
  $('photos').replaceChildren(...album.map((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), im = new Image(); im.src = p.pic; im.alt = ''; b.append(im, p.name); b.setAttribute('aria-pressed', chosen.has(p.id)); b.setAttribute('aria-label', `Photo ${i + 1}, ${p.name}`);
    b.onclick = () => { if (!chosen.delete(p.id)) chosen.add(p.id); drawAlbum(); $('photos').children[i].firstChild.focus({ preventScroll: true }); }; li.append(b); return li;
  }));
  $('album-note').textContent = note || (some ? n ? `${n} of ${album.length} chosen.` : 'Tap the photos you want, then download them.' : 'No photos yet. Take one in the photo booths upstairs at Arked Lorong 8, or on a trip abroad.');
  $('album').querySelector('.row').hidden = !some; $('album-get').disabled = $('album-drop').disabled = !n; $('album-get').textContent = n ? `Download ${n}` : 'Download'; $('album-drop').textContent = 'Delete'; $('album-all').textContent = n === album.length ? 'Choose none' : 'Choose all';
}
$('to-album').onclick = showAlbum;
$('album-all').onclick = () => { const all = chosen.size === album.length; chosen.clear(); if (!all) for (const p of album) chosen.add(p.id); drawAlbum(); };
$('album-get').onclick = async () => { try { if (await downloadPhotos(album.filter(p => chosen.has(p.id)))) $('album-note').textContent = 'Done! They stay in the album too.'; } catch { $('album-note').textContent = 'That did not work. Try one photo at a time.'; } };
$('album-drop').onclick = () => { if (!dropping) { dropping = true; $('album-drop').textContent = `Really delete ${chosen.size}?`; return; } dropPhotos(chosen); chosen.clear(); play('drop'); drawAlbum(album.length ? 'Deleted.' : ''); };
function hearBooth(f, d) {
  const n = (v, top) => Math.max(0, Math.min(top, v | 0));
  if (d.k === 'snap') { if (booth && booth.room >= 0 && boothPals.get(f.pal)?.room === booth.room && !booth.snap) { booth.photo = null; boothCount(); } return; }
  if (d.k === 'unsnap') { if (booth?.snap && boothPals.get(f.pal)?.room === booth.room) { booth.snap = 0; boothRoom(); news(`${f.name} stopped the countdown`); } return; }
  const q = { room: Number.isInteger(d.room) && d.room >= 0 && d.room < BACKDROPS.length ? d.room : -1, spot: n(d.spot, 7), pose: n(d.pose, POSES.length - 1), mug: n(d.mug, MUGS.length - 1) };
  if (q.room < 0) boothPals.delete(f.pal); else boothPals.set(f.pal, q);
  if (!booth) return; if (d.ask) boothTell(f.pal);
  // two of you on one spot: one moves over
  if (booth.room >= 0 && q.room === booth.room && q.spot === booth.spot && f.pal < myId) { booth.spot = freeSpot(booth.room); boothShare(); }
}
function drawBooth() {
  const B = booth; if (!B) return; zg.imageSmoothingEnabled = false;
  // someone came or went: bring the words and buttons up to date
  if (!B.photo && !B.snap && B.seen !== JSON.stringify(boothInside(B.room).map(([i]) => i))) boothRoom();
  if (B.photo) { box(zg, 0, 0, ZW, ZH, '#2a1c40'); zg.drawImage(B.print.small, 0, 0); if (clock - B.flash < .5 && !calm) { zg.globalAlpha = 1 - (clock - B.flash) * 2; box(zg, 0, 0, ZW, ZH, '#ffffff'); zg.globalAlpha = 1; } return; }
  if (B.snap && clock >= B.snap) { const c = sheet(ZW, ZH); paintPhoto(c, B.room, boothPeople()); B.photo = c.canvas; B.snap = 0; B.flash = clock; play('shutter'); hotspots([]); boothPrint(); if (!side.snapped) { side.snapped = true; saveGame(); if (!side.cheese) news('Nice photo! Now show it to Nek Som'); } return; }
  paintPhoto(zg, B.room, boothPeople(), !B.snap);
  if (!B.snap) { const [x, y] = PLACES8[B.spot], ay = y - 90 - (calm ? 0 : Math.floor(clock * 3) & 1); for (let i = 0; i < 5; i++) box(zg, x - 4 + i, ay + i, 9 - i * 2, 1, '#ffe45a'); }
  else { const left = Math.ceil(B.snap - clock); if (left < B.beep) { B.beep = left; play('token'); } oval(zg, 120, 30, 18, 18, '#1c1428cc'); zg.save(); zg.translate(120, 30); zg.scale(3, 3); sign(zg, String(left), 0, -3, '#ffe45a'); zg.restore(); }
}

/* ---------- Trips abroad ---------- */

// trip is your passport: landmarks stamped and keepsakes bought, in every country. AWAY tells friends you are on a trip.
let trip = { stamps: [], keepsakes: [] }, postcard = null, page = 'japan'; const AWAY = 9;
function stamp(id) {
  if (!trip.stamps.includes(id)) {
    trip.stamps.push(id); play('done'); const L = Object.values(LANDS).find(L => L.marks.some(l => l[0] === id)), n = stamped(L);
    if (n < L.marks.length) news(`Passport stamp: ${L.marks.find(l => l[0] === id)[1]} (${n}/${L.marks.length})`);
  }
  showGoal(); if (!zoom) checkMissions(); saveGame();   // with a close-up open, the splash waits until you step back
}
function showStamps() {
  // what to do on the trip goes beside the place name, so your story goal never changes
  const L = abroad(), left = L && L.marks.find(([id]) => !trip.stamps.includes(id)), away = L || here === rooms.airport, all = L ? [L] : Object.values(LANDS);
  $('side').hidden = !away; $('side').textContent = !L ? 'Talk to Kak Farah to fly' : left ? `Next stamp: ${left[1]}` : 'All four stamps! Fly home when you like';
  const b = $('stamps'), sum = f => all.reduce((n, l) => n + f(l), 0); b.hidden = !away; b.textContent = `Passport ${sum(stamped)}/${sum(l => l.marks.length)}`;
}
// One page of the passport for each country
function showPage(id) {
  page = id; const L = LANDS[id], mine = L.keepsakes.map(k => k[0]).filter(k => trip.keepsakes.includes(k));
  for (const b of $('pages').children) b.setAttribute('aria-pressed', b.dataset.land === id);
  $('stamp-list').setAttribute('aria-label', `Stamps from ${L.the || L.name}`);
  $('stamp-list').replaceChildren(...L.marks.map(([id, name, how]) => { const li = document.createElement('li'), c = document.createElement('canvas'); c.width = c.height = 72; c.getContext('2d').drawImage(L.art(id), 0, 0); li.append(c, name); li.style.setProperty('--ink-col', L.inks[id]); if (trip.stamps.includes(id)) li.className = 'got'; else { const tip = document.createElement('small'); tip.textContent = how; li.append(tip); } li.setAttribute('aria-label', `${name}: ${li.className ? 'stamped' : `not yet. ${how}`}`); return li; }));
  $('keepsakes').textContent = mine.length ? `Souvenirs: ${mine.join(', ')}` : `No souvenirs yet. ${L.hint}`;
}
$('pages').replaceChildren(...Object.entries(LANDS).map(([id, L]) => { const b = document.createElement('button'); b.dataset.land = id; b.textContent = L.name; b.onclick = () => showPage(id); return b; }));
$('stamps').onclick = () => {
  if (mode !== 'walk') return;
  showPage(abroad() ? here.id : page); openPanel('passport');
};
// Jump somewhere far: a flight, then you are standing there
function land(place, x, y) {
  here = place; goalPerson = null; path = []; near = null; clearBubbles(); Object.assign(me, { x, y, dir: 'd', flip: false, moving: false, seat: null });
  // a warm coat for the snow, put away again afterwards
  art.people.you = frames(place === rooms.japan && tripSeason === 'winter' ? { ...LOOKS.you, jacket: '#c8434a' } : LOOKS.you);
  mode = 'walk'; gather(); showGoal(); showBag(); aim(1); saveGame(); canvas.focus();
}
function fly(words, then) { mode = 'door'; held.clear(); path = []; $('prompt').hidden = true; flight(words, then); }
async function checkIn() {
  const where = await ask('Kak Farah', 'Selamat datang! Where are we flying today?', [...Object.values(LANDS).map(L => ({ name: L.name })), { name: 'Not today' }]), id = Object.keys(LANDS)[where];
  if (id === 'uk') {
    await say('Kak Farah', 'One boarding pass to the United Kingdom. Gate 9. Take an umbrella. And sunglasses. And a jacket.', 'Board the plane');
    return void setTimeout(() => fly('Flying to the United Kingdom...', () => { paintUK(rooms.uk); land(rooms.uk, ...UK_LAND); news('Welcome to the United Kingdom!'); }), 0);
  }
  if (id === 'egypt') {
    await say('Kak Farah', 'One boarding pass to Egypt. Gate 10. Bring water, a hat, and be nice to the camels.', 'Board the plane');
    return void setTimeout(() => fly('Flying to Egypt...', () => { paintEgypt(rooms.egypt); land(rooms.egypt, ...EG_LAND); news('Welcome to Egypt!'); }), 0);
  }
  if (id === 'kenya') {
    await say('Kak Farah', 'One boarding pass to Kenya. Gate 11. Window seat, so you can wave at the giraffes.', 'Board the plane');
    return void setTimeout(() => fly('Flying to Kenya...', () => { paintKenya(rooms.kenya); kitoSet(rooms.kenya.quest?.step || 0); land(rooms.kenya, ...KE_LAND); news('Karibu! Welcome to Kenya!'); }), 0);
  }
  if (!id) return say('Kak Farah', 'No problem. The planes are not going anywhere. Well, they are, but there is always another.', 'Bye bye');
  const ids = Object.keys(SEASONS), i = await ask('Kak Farah', 'Lovely. Which season would you like to land in?', ids.map(k => ({ name: SEASONS[k].name, note: SEASONS[k].note })));
  await say('Kak Farah', `One boarding pass to Japan, ${SEASONS[ids[i]].name.toLowerCase()}. Gate 8. Have a good flight!`, 'Board the plane');
  // once the talking is over
  setTimeout(() => fly(`Flying to Japan for ${SEASONS[ids[i]].name.toLowerCase()}...`, () => { paintJapan(rooms.japan, ids[i]); land(rooms.japan, 310, 222 + JY); news(`Welcome to Japan! ${SEASONS[ids[i]].name} it is.`); }), 0);
}
function postcardStart() {
  const c = sheet(ZW, ZH), look = saved.look, uk = here === rooms.uk, eg = here === rooms.egypt, ke = here === rooms.kenya, sight = ke ? 'Kenya' : eg ? 'Egypt' : uk ? 'London' : 'Mount Fuji';
  paintPhoto(c, ke ? kenyaBackdrop : eg ? egyptBackdrop : uk ? londonBackdrop : BACKDROPS.findIndex(r => r.name === 'Japan'), [{ spot: 1, pose: 'peace', mug: '', look: LOOKS.you, cat: petArt(look), name: '', key: 'you' }]);
  let frame = 0; const show = kept => {
    postcard = printPhoto(c.canvas, frame); tell(kept ? 'Saved!' : sight, kept || 'Peace sign, smile, click. A postcard to bring home.');
    acts([kept ? ['Open album', albumFromZoom] : ['Save to album', () => show(keepPhoto(postcard, sight))], ['Frame: ' + FRAMES[frame].name, () => { frame = (frame + 1) % FRAMES.length; show(); }], ['Step back', leaveZoom, 0, 1]], 3);
  };
  play('shutter'); hotspots([]); show(); if (!eg && !ke) stamp(uk ? 'clock' : 'fuji');   // the sphinx and Kilimanjaro give you a photo, not a stamp
}
// What you can do at each spot away from home
const ABROAD = {
  departures: () => say('Departures', 'JAPAN, GATE 8, ON TIME. UNITED KINGDOM, GATE 9, DELAYED BY DRIZZLE. EGYPT, GATE 10, VERY SUNNY. KENYA, GATE 11, GIRAFFE ON THE RUNWAY.', 'Okay'),
  fuji: t => closeUp({ ...t, id: 'postcard' }),
  async shrine() {
    await say('Shrine', 'You toss in a coin, bow twice, clap twice and shake the box. A stick falls out.', 'Read it');
    await say('Fortune', anyOf(['Great blessing. Somebody will share their kuih with you.', 'Good blessing. The thing you lost is under the thing you already checked.', 'Small blessing. Your next claw machine grab will be close. Very close.', 'Blessing. A cat will approve of you.', 'Great blessing. It will not rain on your laundry this week.']), 'Keep it'); stamp('torii');
  },
  async souvenir() {
    const i = await ask('Stall lady', 'Irasshaimase! Something to remember Japan by?', SOUVENIRS.map(([name]) => ({ name })));
    const [name, words] = SOUVENIRS[i]; if (!trip.keepsakes.includes(name)) trip.keepsakes.push(name); await say(name, words, 'Arigatou'); stamp('temple');
  },
  stall: () => ABROAD.souvenir(),
  async gate() { await say('Temple gate', 'A red lantern, taller than you, hangs between the two guard rooms. The big black letters say Kaminarimon. That means Thunder Gate.', 'Wow'); stamp('temple'); },
  async torii() { await say('Torii path', 'You walk under the big red gate. On the other side, even the wind sounds quieter.', 'Keep walking'); stamp('torii'); },
  async crossing() { await say('City crossing', 'The light turns green. Everybody walks at once, from every side, and nobody bumps into anybody.', 'Go, go, go!'); stamp('city'); },
  async ramen() {
    const i = await ask('Ramen shop', 'What would you like? Everything here is made without pork.', [{ name: 'Seafood ramen' }, { name: 'Vegetable ramen' }]);
    await say('Ramen shop', `One ${i ? 'vegetable' : 'seafood'} ramen. You slurp it loudly, which is polite here. Your glasses fog up completely.`, 'Gochisousama'); stamp('city');
  },
  async vending() {
    const i = await ask('Vending machine', 'Hot and cold drinks, side by side.', [{ name: 'Hot milk tea' }, { name: 'Melon soda' }]);
    await say('Vending machine', i ? 'Clunk. A very green, very fizzy can.' : 'Clunk. The bottle is warm enough to hold like a tiny heater.', 'Nice'); stamp('city');
  },
  hut: () => say('Little hut', anyOf(['You knock. Nobody home. A note on the door says "gone fishing", with a drawing of a very small fish.', 'You knock. Something inside says "nyaa". It sounds busy.', 'Through the window you see a kotatsu, a bowl of oranges and one sleeping sock.']), 'Come back later'),
  async busstop() {
    if (await ask(here === rooms.uk ? 'Airport coach' : here === rooms.egypt ? 'Airport minibus' : here === rooms.kenya ? 'Airport matatu' : 'Airport bus', 'Time to fly home to the lorong?', [{ name: 'Fly home' }, { name: 'Stay a while' }])) return;
    setTimeout(() => fly('Flying home to Malaysia...', () => land(rooms.airport, rooms.airport.exit.x, rooms.airport.h - 46)), 0);
  },
};
// The United Kingdom
Object.assign(ABROAD, {
  coach: () => ABROAD.busstop(), clock: t => closeUp({ ...t, id: 'postcard' }), museum: t => closeUp(t), tea: t => closeUp(t),
  eye: t => closeUp(t),
  dino: () => say('Skeleton', anyOf(['A very long neck, a very long tail, and not much in between.', 'Somebody has put a tiny knitted hat on its toe.']), 'Rawr'),
  async phone() {
    await say('Phone box', 'You put in a coin. It rings, and rings, and then somebody shouts "HELLO" from very far away.', 'Hello, Uncle!');
    await say('Uncle', anyOf(['You are calling from UK? Wah! What time is it there? Have you eaten?', 'I cannot hear you, the fan is too loud! Bring back some tea! No, kopi is better! Bring nothing!', 'Is it cold? Wear socks! Mak Cik says wear two socks!']), 'Bye, Uncle');
  },
  async gifts() {
    const i = await ask('Gift cart', 'Hello, love! Something to take home?', UK_GIFTS.map(([name]) => ({ name }))), [name, words] = UK_GIFTS[i];
    if (!trip.keepsakes.includes(name)) trip.keepsakes.push(name); saveGame(); await say(name, words, 'Thank you');
  },
  stones() { rooms.uk.read = true; const n = rooms.uk.found?.size || 0; return say('Stone circle', `Built a very long time ago. Nobody is sure why. ${n === 3 ? 'All three missing sheep have been found.' : `Three of Tom's sheep are hiding behind the stones. You have found ${n} of 3.`}`, 'Okay'); },
  async sheep(t) {
    const R = rooms.uk, been = R.found.has(t.n); R.found.add(t.n); const p = R.sheep[t.n]; if (!been) { const x = t.spot.x + (t.n === 2 ? -28 : 28), y = t.spot.y - 4; Object.assign(p, { x, y, hx: x, hy: y, tx: x, ty: y, out: 1, rest: 5 }); } play('pick');
    await say('Sheep', been ? 'Baa.' : ['Baa? Baa!', 'Baaaa. It thought this was a very good hiding place.', 'Baa. It blinks at you, still chewing.'][t.n], R.found.size < 3 ? `Found ${R.found.size} of 3` : 'That is all three!');
    if (R.found.size === 3) stamp('stones');
  },
  async loch() {
    const seen = trip.stamps.includes('castle'); await say('The lake', 'Dark water, a grey castle, and not a ripple anywhere. You look a little longer.', 'Keep looking'); rooms.uk.rise = clock + 40; play('drop');
    await say('The lake', seen ? 'There it is again! It seems to remember you.' : 'Something big comes up, blinks at you, and looks just as surprised as you are.', 'Wave hello'); rooms.uk.rise = clock + 1.6; await say('The lake', 'It does a small, polite nod and goes back down. Nobody at home is going to believe this.', 'I saw it!'); stamp('castle');
  },
});
// Egypt
Object.assign(ABROAD, {
  minibus: () => ABROAD.busstop(), pyramid: t => closeUp({ ...t, id: 'maze' }), sphinx: t => closeUp({ ...t, id: 'postcard' }), temple: t => closeUp({ ...t, id: 'symbols' }), felucca: t => closeUp({ ...t, id: 'sail' }),
  masjid: () => say('The masjids of the old city', anyOf(['You tip your head back, and back, and the minaret is still going. Every stone up there was carried by somebody.', 'So many minarets that you lose count. The silver domes on the hill flash in the sun, one after another.', 'A pigeon is sitting on the very top of the big dome, looking pleased. It has the best view in the city.']), 'MasyaAllah'),
  oldmuseum: t => closeUp(t),
  camp: () => say('By the fire', anyOf(['Salem pours your tea from very high up. Uncle at the kopitiam would respect this.', 'The fire crackles. The desert is so quiet that you can hear your own thoughts, and they are mostly about snacks.', 'Hot sweet tea with mint. You have one glass, then another. It would be rude not to.']), 'Shukran, Salem'),
  camel: () => say('Mumtaz the camel', anyOf(['He looks at you from a long way up, still chewing. You have been judged.', 'You say hello. He says "Mbrrrrgh". You feel this went well.', 'He sniffs your bag, finds no snacks, and is no longer interested in you.']), 'Bye, Mumtaz'),
  spices: () => say('Spice stall', anyOf(['Cumin, paprika, turmeric, dried hibiscus. You sneeze three times and buy nothing. The uncle is delighted anyway.', 'You close your eyes and breathe in. For one second it smells exactly like Nek Som\'s kitchen.', 'The cones of spice are perfectly smooth. Nobody will tell you how they do it.']), 'Smells so good'),
  cloth: () => say('Scarf stall', anyOf(['So many scarves. You touch one. It is now somehow around your neck.', 'Soft cotton, every colour. The lady says all of them suit you, and she has not looked up yet.']), 'So pretty'),
  async koshari() {
    const i = await ask('Food stall', 'Hungry? Everything is halal and very filling.', [{ name: 'Koshari' }, { name: 'Falafel sandwich' }, { name: 'Iced hibiscus tea' }]);
    await say('Food stall', ['Rice, pasta, lentils, chickpeas, tomato sauce and fried onions, all in one bowl. It should not work. It works.', 'Crunchy outside, green inside, wrapped in warm bread. The first bite goes down your shirt.', 'Deep red, sour, sweet and very cold. Your tongue will be pink until tomorrow.'][i], 'Shukran');
  },
  // Bargaining. Every trick works once, and how well it works depends on what you tried before.
  async souk() {
    const i = await ask('Uncle Samir', 'Ahlan wa sahlan! Welcome, welcome! Something special, only for you?', EG_GIFTS.map(([name]) => ({ name }))), [name, words, first] = EG_GIFTS[i], thing = name.toLowerCase(), round = n => Math.round(n / 5) * 5, done = [];
    let price = first, text = `The ${thing}? You have very good eyes. For you, my friend, ${first} pounds.`;
    const tricks = [
      ['Offer half', () => { price *= done.length ? .8 : .88; return done.length ? 'Half! You are a professional. I am a poor man. Fine, a little less.' : 'He puts a hand on his heart. "Half? My grandfather would cry!" But he does come down a bit.'; }],
      ['Ask about his family', () => { price *= .78; return 'His daughter just started university. He shows you eleven photos. You are practically cousins now, and cousins pay less.'; }],
      ['Walk away slowly', () => { price *= done.length ? .68 : .92; return done.length ? 'You take four slow steps. "Wait, wait, WAIT!" He runs after you with a better price.' : 'You walk away. He lets you. Then he coughs, quite loudly, and says a slightly smaller number.'; }],
    ];
    while (done.length < 3) {
      const left = tricks.filter(t => !done.includes(t)), k = await ask('Uncle Samir', text, [...left.map(([name]) => ({ name })), { name: `Pay ${round(price)} pounds` }]); if (k === left.length) break;
      const said = left[k][1](); done.push(left[k]); text = `${said} "${round(price)} pounds."`; play('pick');
    }
    if (done.length === 3) await say('Uncle Samir', `${text} He shakes your hand. "Last price. Final. You are very dangerous."`, `Pay ${round(price)} pounds`);
    if (!trip.keepsakes.includes(name)) trip.keepsakes.push(name); play('done'); const off = Math.round((1 - round(price) / first) * 100);
    await say(name, `${words} ${off ? `You paid ${round(price)} pounds instead of ${first}. ${off > 55 ? 'Nek Som would be so proud.' : 'Not bad at all!'}` : `You paid the full ${first} pounds. Uncle Samir will talk about you for years.`}`, 'Shukran'); stamp('souk');
  },
});
// Kenya
const kenyaStop = id => stops.find(s => s.room === 'kenya' && s.id === id), standAt2 = (s, x, y) => { Object.assign(s, { x, y, spot: { x, y: y + 14 } }); };
// The search for Kito. 0: he is missing, 1: you are looking for him, 2: he is walking behind you, 3: he is home
function kitoSet(step, hide) {
  const R = rooms.kenya, Q = R.quest = { step, hide: hide || R.quest?.hide || KITO_SPOTS[0], leg: 0 }, k = R.kito, home = trip.stamps.includes('kito') && !step;
  if (step === 0 && !home) k.y = -900; else if (step === 1) { const [x, y] = Q.hide.at; Object.assign(k, { x, y, frames: R.kitoRest, fps: 1.4, moving: false }); } else if (home) { [k.x, k.y] = KITO_HOME; Object.assign(k, { frames: R.kitoRest, fps: 2 }); }
  standAt2(kenyaStop('baby'), step === 1 ? k.x : 0, step === 1 ? k.y + 4 : -900); { const out = step === 1 || step === 2; Object.assign(kenyaStop('asali'), { x: 1000, y: out ? -900 : 476, spot: { x: 1034, y: out ? -900 : 484 } }); } kenyaStop('family').label = step === 2 ? 'Bring Kito to his family' : 'Watch the elephants';
}
const fresh = (list, was) => anyOf(list.filter(x => x !== was));
Object.assign(ABROAD, {
  matatu: () => ABROAD.busstop(), jeep: t => closeUp({ ...t, id: 'safari' }), feeding: t => closeUp(t), lookout: t => closeUp({ ...t, id: 'postcard' }),
  async beads() { const i = await ask('Naserian', 'Karibu! Everything here is made by hand. Choose slowly.', KE_GIFTS.map(([name]) => ({ name }))), [name, words] = KE_GIFTS[i]; if (!trip.keepsakes.includes(name)) trip.keepsakes.push(name); await say(name, words, 'Asante!'); stamp('beads'); },
  kikoi: () => say('Cloth stall', anyOf(['Striped cotton from the coast, in every colour. You hold one up. A goat behind you approves.', 'The lady folds one around your shoulders. You look like you have lived here for years.', 'So many stripes. A zebra would feel at home here.']), 'So pretty'),
  async chai() { const i = await ask('Amina', 'Hungry? Everything is halal, and everything is hot.', [{ name: 'Mandazi' }, { name: 'Chapati and beans' }, { name: 'Milky chai' }]); await say('Amina', ['Puffy, warm, a little sweet, with coconut and cardamom. You eat four. You will say it was two.', 'The chapati is soft and flaky, like a cousin of roti canai who moved away. You wave to the family from here.', 'Tea, milk, ginger and a lot of sugar, all boiled together. Uncle would call it teh halia and claim he invented it.'][i], 'Asante, Amina'); },
  skyline: () => say('Nairobi', anyOf(['You sit under the purple flowers. Behind you are lions, in front of you is a city with traffic jams. Only one of them is roaring.', 'The round red tower looks like a stack of saucers with a bigger saucer on top. The helicopter goes there. You will not be asked to carry it.', 'Tall buildings, green trees, and somewhere down there, a hundred matatus playing a hundred different songs.']), 'What a view'),
  lions: () => say('The lion rock', anyOf(['The big one opens one eye, looks at you, and closes it again. You have been noted.', 'Lions sleep for about twenty hours a day. The other four are why you are standing over here.', 'The cub tries to roar. It comes out as "meh". Everybody on the rock pretends to be scared.']), 'Tiptoe away'),
  hippos: () => say('The waterhole', anyOf(['Everybody comes here to drink. They take turns, more or less. It is politer than the queue for nasi lemak.', 'Two ears and two eyes look at you from the water. Then there is a yawn, and it is the biggest yawn you have ever seen.', 'Nine flamingos, all standing on one leg. You try it too. A hippo watches you fall over.']), 'Nice'),
  baobab: () => say('The baobab', anyOf(['It is so wide that you cannot hug it. You try anyway. It is warm, and it feels like an elephant.', 'The story says somebody planted it upside down. Looking at the branches, you can see why.', 'This tree was already old when Nek Som\'s grandmother was a baby. You say good afternoon to it.']), 'Goodbye, tree'),
  fire: () => say('By the fire', anyOf(['The wood crackles. Far away something laughs. You hope it was Kamau.', 'You toast a marshmallow. It catches fire. You say it was on purpose.', 'The smoke follows you to whichever side you sit on. It does this in every country.']), 'So warm'),
  asali() { play('bark'); loved = { c: { x: 1000, y: 478 }, at: clock }; return say('Asali', anyOf(['Her whole body wags, not only the tail. Her name means honey.', 'She gives you a paw. Then the other paw. Then a stick.', 'She leans on your leg until you nearly fall over. This is friendship.']), 'Good girl'); },
  async family() {
    const Q = rooms.kenya.quest;
    if (Q.step === 2) { kitoSet(3); play('win'); loved = { c: { x: KITO_HOME[0], y: KITO_HOME[1] + 6 }, at: clock }; await say('Kito is home', 'His mother checks him all over with her trunk: ears, tail, all four feet. Then she puts her trunk on your head. You think that means thank you.', 'Welcome home, Kito'); return stamp('kito'); }
    if (Q.step === 3 || trip.stamps.includes('kito')) return say('The elephants', anyOf(['Kito tries to spray water at you and hits his aunt instead. His aunt remembers everything.', 'The mother flaps her ears slowly. It is like a fan, but the size of a door.', 'Kito trips over his own trunk. He gets up and looks around to see who noticed.']), 'Bye bye, Kito');
    await say('The elephants', 'They keep looking around and calling, very low, so low that you feel it in your shoes. Somebody is missing. Ask the ranger at the lodge.', 'I will help');
  },
  async baby() { const Q = rooms.kenya.quest; if (Q.step !== 1) return; play('done'); await say('Kito', `${Q.hide.says} It is Kito! He holds your finger with his trunk.`, 'Come, let\'s go home'); kitoSet(2); news('Walk Kito back to the waterhole'); },
});
for (const [id, L] of Object.entries(LANDS)) for (const f of rooms[id].folk) f.run = async () => { await say(f.name, L.chats[f.id][f.said++ % L.chats[f.id].length], 'Bye bye'); };
folk.find(f => f.id === 'tom').run = async function () { const all = rooms.uk.found?.size === 3; await say('Tom', all ? 'All three! You found them! They are pretending they were never lost. Thank you, my friend.' : UK_CHATS.tom[this.said++ % UK_CHATS.tom.length], 'Bye bye'); };
folk.find(f => f.id === 'wanjiru').run = async function () {
  const Q = rooms.kenya.quest, been = trip.stamps.includes('kito'), look = async () => { kitoSet(1, fresh(KITO_SPOTS, Q.hide)); news('Follow Asali'); play('bark'); };
  if (Q.step === 1) return say('Wanjiru', 'Asali has his smell. Stay close behind her, and look for two big ears.', 'On my way');
  if (Q.step === 2) return say('Wanjiru', 'You found him! Now walk him back to the waterhole. He will follow you. He follows everybody, that is how this started.', 'This way, Kito');
  if (!been) { if (await ask('Wanjiru', 'Karibu! I am Wanjiru, the ranger. A baby elephant called Kito has wandered off, and his family is worried. Can you help? Asali will show you the way.', [{ name: 'Follow the dog' }, { name: 'Maybe later' }])) return say('Wanjiru', 'No problem. I will keep looking too.', 'Good luck'); return look(); }
  if (await ask('Wanjiru', `${KE_CHATS.wanjiru[this.said++ % 3]} Oh, and Kito has wandered off again. He thinks it is a game.`, [{ name: 'Look for Kito' }, { name: 'Bye bye' }]) === 0) return look();
};
folk.find(f => f.id === 'farah').run = checkIn;
// Inside the pyramid. Keys, the arrow buttons, or a finger held on the picture all move you
let maze = null; const MAZE_KEYS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' };
const inMaze = () => zoom?.id === 'maze' && maze && !maze.won, mazeStop = () => { if (maze) { maze.keys = {}; maze.aim = null; } };
function mazeStart() {
  maze = makeMaze(); hotspots([]); if (thumbs.matches) news('Find the treasure room');   // the arrows take the place of the words on a phone
  tell('Inside the pyramid', `Find the treasure room. ${thumbs.matches ? 'Hold the arrows, or hold a finger on the picture' : 'Walk with the arrow keys, or hold the mouse'} where you want to go.`);
  acts([['Show me the way', () => { maze.hint = clock + 5; play('pick'); $('stage').focus({ preventScroll: true }); }], ['Step back', leaveZoom, 0, 1]]);
  for (const b of $('pad').querySelectorAll('button')) b.hidden = b.dataset.p === 'a'; $('pad').style.display = ''; $('pad').style.justifyContent = 'center'; screenOn(true); fitZoom(); $('stage').focus({ preventScroll: true });
}
function drawMazeNow() {
  const now = performance.now() / 1000, dt = Math.min(.05, now - (maze.last ?? now)); maze.last = now; const got = walkMaze(maze, dt); if (got === 'lamp') play('switch', 1);
  if (got === 'found') { screenOn(false); play('win'); tell('The treasure room!', `A golden cat, sitting very straight. ${!petArt(saved.look) ? 'It looks exactly like Oyen.' : saved.look.pet === 'dog' ? 'Your dog barks at it once, just to be sure.' : 'Your own cat looks at it, then at you, and expects one too.'}`); acts([['Try another maze', mazeStart], ['Step back', leaveZoom, 0, 1]]); $('acts').lastChild.focus({ preventScroll: true }); stamp('pyramid'); }
  drawMaze(zg, maze, art.people.you(maze.dir, maze.moving ? 1 + Math.floor(maze.step * 2) % STEPS : 0), null, calm ? 0 : clock);
}
addEventListener('keydown', e => { const k = MAZE_KEYS[e.code]; if (!k || !inMaze() || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); maze.keys[k] = 1; }, true);
addEventListener('keyup', e => { const k = MAZE_KEYS[e.code]; if (k && maze) delete maze.keys[k]; }); addEventListener('blur', mazeStop);
for (const b of $('pad').querySelectorAll('button')) { b.addEventListener('pointerdown', e => { if (!inMaze()) return; e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); maze.keys[b.dataset.p] = 1; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { if (maze) delete maze.keys[b.dataset.p]; }); }
{ const at = e => { const r = $('stage').getBoundingClientRect(), cx = Math.max(0, Math.min(MAZE_W * MAZE_T - ZW, maze.x - 120)), cy = Math.max(0, Math.min(MAZE_H * MAZE_T - ZH, maze.y - 104)), x = (e.clientX - r.left) / r.width * ZW - (maze.x - cx), y = (e.clientY - r.top) / r.height * ZH - (maze.y - 10 - cy); maze.aim = Math.hypot(x, y) > 9 ? [x, y] : null; };
  $('stage').addEventListener('pointerdown', e => { if (!inMaze()) return; e.preventDefault(); $('stage').setPointerCapture(e.pointerId); maze.finger = e.pointerId; at(e); }); $('stage').addEventListener('pointermove', e => { if (inMaze() && maze.finger === e.pointerId) at(e); });
  for (const t of ['pointerup', 'pointercancel']) $('stage').addEventListener(t, () => { if (maze) { maze.aim = null; maze.finger = null; } }); }
// The temple wall: turn two stones at a time and find the pairs
let signs = null;
function signsStart() {
  signs = { cards: dealSigns(), open: [], tries: 0 }; signsShow(); tell('The temple wall', 'Twelve stones, six pairs. Turn over two at a time and find the ones that match.'); $('hot').children[0].focus({ preventScroll: true });
}
function signsShow() {
  const at = [...$('hot').children].indexOf(document.activeElement); hotspots(signs.cards.map((c, i) => { const [x, y] = slabAt(i); return { name: `Stone ${i + 1}, ${c.done || c.up ? SIGNS_EG[c.id][0] + (c.done ? ', matched' : '') : 'face down'}`, x: x + 1, y: y + 1, w: 40, h: 40, run: () => turnSign(i) }; }));
  const all = signs.cards.every(c => c.done); acts([...all ? [['Play again', signsStart]] : [], ['Step back', leaveZoom, 0, 1]]); if (at >= 0) $('hot').children[at].focus({ preventScroll: true });
}
function turnSign(i) {
  const S = signs, c = S.cards[i]; if (S.open.length > 1) { for (const o of S.open) o.up = 0; S.open = []; } if (c.up || c.done) return signsShow();
  c.up = 1; S.open.push(c); play('pick'); const [name, means] = SIGNS_EG[c.id];
  if (S.open.length < 2) tell(name, `It means ${means}. Now find the other one.`);
  else {
    S.tries++; const [a, b] = S.open;
    if (a.id === b.id) { a.done = b.done = 1; S.open = []; play('done'); const left = S.cards.filter(c => !c.done).length / 2; if (left) tell(`A pair! ${name}`, `It means ${means}. ${left} ${left > 1 ? 'pairs' : 'pair'} to go.`); else { play('win'); tell('All six pairs!', `Something behind the wall goes clunk, and a little light comes on. You did it in ${S.tries} tries.`); stamp('symbols'); } }
    else { tell(name, `Not a match. ${name} means ${means}.`); S.shut = clock + 1.3; }
  }
  signsShow();
}
function drawSignsNow() {
  const S = signs; if (S.open.length > 1 && clock > S.shut) { for (const o of S.open) o.up = 0; S.open = []; signsShow(); } const now = performance.now() / 1000, dt = Math.min(.05, now - (S.last ?? now)); S.last = now;
  for (const c of S.cards) { const to = c.up || c.done ? 1 : 0; c.turn = calm ? to : c.turn < to ? Math.min(to, c.turn + dt * 5) : Math.max(to, c.turn - dt * 5); } drawSigns(zg, S.cards, zoom.hot, calm ? 0 : clock);
}
// The safari drive. Hold left or right to drive, and tap an animal (or press Space) to take its photo
let drive = null; const DRIVE_KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }, driving = () => zoom?.id === 'safari' && drive && !drive.shot, driveStop = () => { if (drive) drive.keys = {}; };
function driveStart() {
  drive = newDrive(); for (const b of $('pad').querySelectorAll('button')) b.hidden = !['l', 'r', 'a'].includes(b.dataset.p); $('pad').querySelector('[data-p=a]').textContent = 'Photo'; $('pad').style.display = ''; $('pad').style.justifyContent = ''; driveOn(1); if (thumbs.matches) news('Photograph all nine animals');
}
function driveOn(first) {
  drive.shot = null; drive.near = ''; drive.last = null; driveStop(); hotspots([]); screenOn(true); const left = SAFARI.filter(s => !drive.seen.has(s.id)).map(s => s.name.toLowerCase());
  tell(first ? 'Twende! Let\'s go!' : left.length ? `${drive.seen.size} of ${SAFARI.length} photos` : 'All nine animals!', first ? thumbs.matches ? 'Hold the arrows to drive. Tap an animal to take its photo.' : 'Drive with the left and right arrow keys. Click an animal, or press Space, to take its photo.' : left.length ? `Still to find: ${left.join(', ')}.` : 'Kamau says you are a professional now. Drive around as long as you like.');
  acts([['Step back', leaveZoom, 0, 1]]); $('stage').focus({ preventScroll: true });
}
function driveSnap(s) {
  if (!driving() || !s) return; const was = drive.seen.size; drive.seen.add(s.id); driveStop(); drive.v = 0; screenOn(false); hotspots([]); play('shutter'); const print = printPhoto(snapAnimal(s, calm ? 0 : clock), drive.seen.size % FRAMES.length); drive.shot = { print, at: clock };
  const show = kept => { tell(kept ? 'Saved!' : s.name, kept || s.text); acts([['Drive on', () => driveOn()], kept ? ['Open album', albumFromZoom] : ['Save to album', () => { show(keepPhoto(print, s.name)); $('acts').firstChild.focus({ preventScroll: true }); }], ['Step back', leaveZoom, 0, 1]]); }; show(); $('acts').firstChild.focus({ preventScroll: true });
  if (was < SAFARI.length && drive.seen.size === SAFARI.length) { play('win'); stamp('drive'); }
}
const driveBest = () => { const t = calm ? 0 : clock, l = inView(drive, t).sort((a, b) => Math.abs(animalAt(a, t) - drive.cam) - Math.abs(animalAt(b, t) - drive.cam)); return l.find(s => !drive.seen.has(s.id)) || l[0]; };
function drawDriveNow() {
  if (drive.shot) { box(zg, 0, 0, ZW, ZH, '#2a1c40'); zg.drawImage(drive.shot.print.small, 0, 0); if (clock - drive.shot.at < .4 && !calm) { zg.globalAlpha = 1 - (clock - drive.shot.at) * 2.5; box(zg, 0, 0, ZW, ZH, '#ffffff'); zg.globalAlpha = 1; } return; }
  const now = performance.now() / 1000, dt = Math.min(.05, now - (drive.last ?? now)); drive.last = now; stepDrive(drive, dt); const list = inView(drive, calm ? 0 : clock), key = list.map(s => s.id).join();
  if (key !== drive.near) { const had = $('hot').contains(document.activeElement); drive.near = key; hotspots(list.map(s => ({ name: `Take a photo: ${s.name.toLowerCase()}`, x: 0, y: 0, w: 10, h: 10, run: () => driveSnap(s) }))); if (had) $('stage').focus({ preventScroll: true }); }
  [...$('hot').children].forEach((el, i) => { const s = list[i], p = safPic(s.id, 0), x = animalAt(s, calm ? 0 : clock) + 120 - drive.cam, w = p.width, top = s.foot - p.height - (s.id === 'lion' ? 40 : 0); Object.assign(el.style, { left: (x - w / 2) / ZW * 100 + '%', top: Math.max(26, top) / ZH * 100 + '%', width: w / ZW * 100 + '%', height: (s.foot - Math.max(26, top)) / ZH * 100 + '%' }); });
  drawDrive(zg, drive, art.people.you('r', 0), art.people.kamau('r', 0), calm ? 0 : clock);
}
addEventListener('keydown', e => { if (!driving() || e.ctrlKey || e.metaKey || e.altKey) return; const k = DRIVE_KEYS[e.code]; if (k) { e.preventDefault(); e.stopPropagation(); drive.keys[k] = 1; } else if (e.code === 'Space' && !e.repeat && !$('acts').contains(document.activeElement)) { e.preventDefault(); e.stopPropagation(); driveSnap(driveBest()); } }, true);
addEventListener('keyup', e => { const k = DRIVE_KEYS[e.code]; if (k && drive) delete drive.keys[k]; }); addEventListener('blur', driveStop);
for (const b of $('pad').querySelectorAll('button')) { b.addEventListener('pointerdown', e => { if (!driving()) return; e.preventDefault(); if (b.dataset.p === 'a') return driveSnap(driveBest()); b.setPointerCapture(e.pointerId); b.classList.add('down'); drive.keys[b.dataset.p] = 1; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('down'); if (drive) delete drive.keys[b.dataset.p]; }); }
// The rescue centre: six animals, six bowls, and every animal likes a different one
let feed = null;
function feedStart() { feed = { line: mixUp(PATIENTS), done: new Set() }; feedNext(); }
function feedNext() {
  const n = feed.done.size; if (n === PATIENTS.length) return feedStart(); Object.assign(feed, { who: feed.line[n], ate: 0, no: 0 });
  hotspots(FOOD_IDS.map((id, i) => ({ name: FOODS_KE[id][0], id, x: trayAt(i) + 1, y: 152, w: 34, h: 30, run: () => feedGive(id) })).filter(h => !feed.done.has(h.id))); tell(feed.who.name, feed.who.hint); acts([['Step back', leaveZoom, 0, 1]]); $('hot').firstChild.focus({ preventScroll: true });
}
function feedGive(id) {
  const p = feed.who; if (feed.ate) return; if (id !== p.food) { feed.no = clock; play('drop'); return tell(`${FOODS_KE[id][0]}?`, `${p.no} Try something else.`); }
  feed.ate = 1; feed.at = clock; feed.done.add(id); play('done'); hotspots([]); const all = feed.done.size === PATIENTS.length;
  tell(all ? 'Everybody is full!' : `${feed.done.size} of ${PATIENTS.length} fed`, p.yes + (all ? ' Otieno gives you a very serious handshake.' : '')); acts([[all ? 'Feed them again' : 'Who is next?', all ? feedStart : feedNext], ['Step back', leaveZoom, 0, 1]]); $('acts').firstChild.focus({ preventScroll: true }); if (all) { play('win'); stamp('rescue'); }
}
// Sailing. Things on the bank can be tapped as they go past. Without motion, the boat hops from one to the next instead
let ride = null;
function sailStart() { ride = { far: 0, seen: new Set(), near: '', over: 0, stop: 0 }; hotspots([]); tell('On the Nile', 'Hassan pulls the rope, the sail fills, and off you go. Tap the things you see on the river bank.'); sailActs(); $('acts').lastChild.focus({ preventScroll: true }); if (calm) sailHop(); }
function sailActs() { acts([...ride.over ? [['Sail again', sailStart]] : calm ? [['Sail on', sailHop]] : [], ['Step back', leaveZoom, 0, 1]]); }
function sailHop() { const s = NILE_SEE[ride.stop++]; if (!s) return sailEnd(); ride.far = Math.max(0, Math.min(1, (s.x - 100) / RIDE)); if (ride.stop > 1) sailActs(); }
function sailLook(s) { ride.seen.add(s.id); play('pick'); tell(s.name, s.text); }
function sailEnd() { ride.over = 1; ride.far = 1; play('done'); tell('Back at the landing', `Hassan turns the boat and the wind brings you home. ${ride.seen.size === NILE_SEE.length ? 'You spotted all four things on the bank!' : `You spotted ${ride.seen.size} of ${NILE_SEE.length} things on the bank.`}`); stamp('nile'); sailActs(); $('acts').lastChild.focus({ preventScroll: true }); }
function drawSailNow() {
  const now = performance.now() / 1000, dt = Math.min(.05, now - (ride.last ?? now)); ride.last = now; if (!calm && !ride.over && (ride.far += dt / RIDE_SECS) >= 1) sailEnd(); const X = Math.round(Math.min(1, ride.far) * RIDE), on = s => s.x - X > -s.w * .4 && s.x - X < 240 - s.w * .6, list = ride.over ? [] : NILE_SEE.filter(on), key = list.map(s => s.id).join();
  if (key !== ride.near) { const had = $('hot').contains(document.activeElement); ride.near = key; hotspots(list.map(s => ({ name: s.name, x: s.x - X, y: 112 - s.up - s.h, w: s.w, h: s.h, run: () => sailLook(s) }))); if (had) ($('hot').firstChild || $('acts').lastChild).focus({ preventScroll: true }); }
  [...$('hot').children].forEach((el, i) => { el.style.left = (list[i].x - X - 3) / ZW * 100 + '%'; }); const pet = petArt(saved.look); drawRide(zg, Math.min(1, ride.far), calm ? 0 : clock, art.people.you('d', 0), art.people.hassan('d', 0), pet && pet.sit[0]);
}
ZOOMS.postcard = { back() {} };
// The museums: in London, looking at all three things gives you the stamp. In Egypt you just look around
function museumStart(list = EXHIBITS, mark = 'museum', hello = 'Three things to see in the big hall. Tap one to look closer.') {
  const seen = new Set(), look = (e, i) => { seen.add(i); tell(e.name, e.text); play('pick'); acts([[seen.size < list.length ? 'Step back' : 'What a lovely museum', leaveZoom, 0, 1]]); if (mark && seen.size === list.length) stamp(mark); };
  hotspots(list.map((e, i) => ({ ...e, run: () => look(e, i) }))); tell('The museum', hello); acts([['Step back', leaveZoom, 0, 1]]); $('hot').children[0].focus({ preventScroll: true });
}
// One slow turn on the London Eye: up, a look around at the top, and down again
const EYE_SECS = 24, EYE_SAYS = [[0, 'Going up', 'The doors close and the ground slips away, very slowly.'], [.24, 'Higher and higher', 'The red buses look like toys from here.'], [.4, 'At the top', 'The river, the bridge, the palace, and a castle that really should not be this close.'], [.66, 'Coming down', 'Already? You look for the lorong on the horizon, just in case.'], [1, 'Back on the ground', 'Your legs feel a little funny. Again?']];
function eyeStart() { zoom.start = clock; zoom.said = -1; hotspots([]); acts([['Go round again', () => { zoom.start = clock; zoom.said = -1; }], ['Step back', leaveZoom, 0, 1]]); $('acts').lastChild.focus({ preventScroll: true }); }
function drawEye() {
  const q = calm ? .5 : Math.min(1, (clock - (zoom.start ?? clock)) / EYE_SECS), at = EYE_SAYS.findLastIndex(s => q >= s[0]); if (at !== zoom.said) { zoom.said = at; tell(EYE_SAYS[at][1], EYE_SAYS[at][2]); }
  const pet = petArt(saved.look); drawPod(zg, (1 - Math.cos(q * Math.PI * 2)) / 2, art.people.you('u', 0), pet && pet.back[calm ? 0 : Math.floor(clock * 6) & 7], calm ? 0 : clock);
}
// Afternoon tea: pick what goes on each plate, then enjoy it
function teaStart() {
  const show = at => {
    zoomBacks.tea = null; hotspots([]); tell('Afternoon tea', TEA_PLATES.map(([, list], i) => list[teaPick[i]][0]).join(', ') + '.');
    acts([...TEA_PLATES.map(([name, list], i) => [`${name}: ${list[teaPick[i]][0]}`, () => { teaPick[i] = (teaPick[i] + 1) % list.length; play('pick'); show(i); }]), ['Enjoy it', enjoy], ['Step back', leaveZoom, 0, 1]], 3);
    if (at >= 0) $('acts').children[at].focus({ preventScroll: true });
  };
  const enjoy = () => { play('done'); tell('Delicious', anyOf(['Jam first, then cream. Or cream first, then jam. The next table is still arguing about it.', 'You lift your little finger. Nobody told you to. It just happened.', 'You finish the bottom plate and work your way up, like the lady at the counter told you.'])); acts([['Have another', () => show(0)], ['Step back', leaveZoom, 0, 1]]); $('acts').firstChild.focus({ preventScroll: true }); };
  show(0);
}

/* ---------- Saving ---------- */

// Your progress is kept in this browser. Things in your basket and half-finished games are not.
function saveGame() {
  if (!keeping) return; const inside = here === rooms.atas ? 'rumah' : here === rooms.arkedatas ? 'arked' : abroad() ? 'airport' : here.id;
  remember({ game: { v: 1, stage, drink: DRINKS.indexOf(drink), met: [...met], given: [...given], kit: kit.map(k => k.name), gift, feast, onAir, tokens, greeted, want, errand, errandsDone, side, trip, at: [inside, Math.round(me.x), Math.round(me.y)] } });
}
function carryOn(d) {
  d = d && { met: [], given: [], kit: [], ...d }; if (!d || d.v !== 1 || !(d.stage >= 0 && d.stage <= ALL) || d.stage % 1 || !d.stage && !d.met.length && !d.side?.snapped && !d.trip?.stamps?.length) return;
  stage = d.stage; tokens = d.tokens || 0; greeted = !!d.greeted; onAir = CHANNELS[d.onAir] || d.onAir === -1 ? d.onAir : 0; for (const id of d.met) if (crew.some(p => p.id === id)) met.add(id);
  want = keepWants(d.want, stage); for (const k in carried) delete carried[k]; errand = stage >= FREE ? keepErrand(d.errand) : null; errandsDone = d.errandsDone > 0 ? d.errandsDone | 0 : 0;
  if (stage > 4) { drink = DRINKS[d.drink] || DRINKS[0]; drinkArt = bungkus(drink.col); }
  if (stage > 6) { gift = d.gift || { stems: ['matahari', 'mawar', 'lavender'], paper: 0, ribbon: 0 }; if (stage > 7) rooms.rumah.props.push({ img: vaseOf(gift), x: 190, y: 162, z: 20, vase: 1 }); }
  if (stage === 8 || stage === 9) kit = TALAM.filter(([n]) => stage === 9 || d.kit.includes(n)).map(([n]) => ({ name: n, pic: KIT[n]() }));
  if (stage > 11) for (const id of stage > 12 ? want.post.map(p => p.id) : d.given) if (want.post.some(p => p.id === id)) { given.add(id); who(id).holds = bouquetFor(id); }
  if (stage > 14) { feast = d.feast || { sponge: 0, icing: 1, drip: 1, tops: [...want.cake.tops] }; if (stage === 15) moveDin(true); else rooms.rumah.props.push({ img: littleCake(feast), x: 352, y: 283, z: 60, vase: 1 }); }
  const [place, x, y] = d.at || [];
  if (rooms[place]?.exit) { here = rooms[place]; cameIn = stops.find(s => s.room === 'town' && s.leads === place); Object.assign(me, { x: here.exit.x, y: here.h - 46, dir: 'u' }); } else if (place === 'town' && !blocked(x, y)) Object.assign(me, { x, y });
  side = { snapped: !!d.side?.snapped, cheese: !!d.side?.cheese };
  const list = (v, ok) => Array.isArray(v) ? [...new Set(v)].filter(ok) : []; trip = { stamps: list(d.trip?.stamps, s => Object.values(LANDS).some(L => L.marks.some(l => l[0] === s))), keepsakes: list(d.trip?.keepsakes, k => Object.values(LANDS).some(L => L.keepsakes.some(s => s[0] === k))) };
  // whatever was finished before needs no splash now
  cheered = new Set(missionList().filter(m => m.done).map(m => m.name));
  gather(); setStage(stage); showCard('help'); $('card-title').textContent = 'Welcome back!'; $('go').textContent = 'Carry on'; aim(1);
}
for (const [on, t] of [[window, 'pagehide'], [document, 'visibilitychange']]) on.addEventListener(t, () => { if (t === 'pagehide' || document.hidden) { saveGame(); pause(); } });

let keeping = false;               // so that starting up doesn't save over your progress
setStage(0);
$('go').focus();
try { carryOn(saved.game); } catch (e) { console.warn('Could not read the saved game, so this is a new one.', e); }
if (!saved.styled && !stage && !met.size && !side.snapped) { newFace = true; if (untouched(saved.look)) dress(newLook([FIRST_LOOK])); chip(); }
openInvite();
keeping = true;
requestAnimationFrame(frame);
}

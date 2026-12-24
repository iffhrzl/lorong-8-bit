// What everybody asks for: shopping lists, bouquets, cakes and errands. They are picked at random, so every visit is different.

const pickAny = l => l[Math.random() * l.length | 0];
const inWords = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);

/* ---------- Lists ---------- */

// Which shelf in Kedai Runcit has it. Uncle must never find out about the tea bags.
const SHELF = Object.fromEntries(['dry', 'pantry', 'veg', 'freezer'].flatMap(k => ZOOMS[k].items.map(i => [i.name, k])));
function shopList(n) {
  const stock = Object.fromEntries(['dry', 'pantry', 'veg'].map(k => [k, mixUp(ZOOMS[k].items.map(i => i.name).filter(i => i !== 'Teh uncang'))])), list = [];
  for (let i = 0; i < n; i++) list.push(stock[['dry', 'pantry', 'veg'][i % 3]].pop());
  if (Math.random() < .3) list[n - 1] = pickAny(ZOOMS.freezer.items).name;
  return list.sort((a, b) => SHELF[a].localeCompare(SHELF[b]));
}
const flowerWish = (n = 3) => mixUp(Object.keys(FLOWERS)).slice(0, n);
const cakeWish = () => ({ sponge: Math.random() * SPONGE.length | 0, tops: [...mixUp(TOP_KINDS.filter(k => k !== 'lilin')).slice(0, 2), 'lilin'] });
const MANY = { matahari: 'sunflowers', mawar: 'pink roses', merah: 'red roses', tulip: 'tulips', lavender: 'lavender', lili: 'lilies', raya: 'bunga raya', orkid: 'orchids', daisi: 'daisies', melur: 'jasmine' };
function readyBunch(main) { const other = pickAny(Object.keys(FLOWERS).filter(k => k !== main)); return { stems: [main, other, main, other, main], paper: Math.random() * PAPERS.length | 0, ribbon: Math.random() * RIBBONS.length | 0 }; }

/* ---------- Kak Melur's deliveries ---------- */

// The first line is what they say, the second is the card, the third is their answer. FLOWERS becomes the flowers they get.
const CARDS = {
  devi:   ['FLOWERS? For me?', 'The card says: "Sorry I put your good saree in the washing machine. Love, Anand."', 'That man! Hmm. They smell lovely. I forgive him. Don\'t tell him yet.'],
  aina:   ['Oh, FLOWERS! Who on earth...', 'The card says: "I finished all the comics. Thank you. From the girl behind the big shelf."', 'So she knows that I know! These are going right next to the comics.'],
  makcik: ['Flowers? For me? Who died?', 'The card says: "For my tab. From Uncle, Kedai Kopi."', 'Twenty years of tab, and he sends FLOWERS! They are nice, lah. Tell him he is paid up until 2009.'],
  pakmat: ['FLOWERS? You have the wrong Mat, dik.', 'The card says: "Happy retirement! From everybody at the post office."', 'I retired eleven years ago. The post is really slow, isn\'t it?'],
  ahma:   ['Wah, FLOWERS! So wasteful. Give me, give me.', 'The card says: "Ah Ma, please rest for one day. From your doctor."', 'Rest? I will walk to the clinic and thank him myself.'],
  mei:    ['For me? FLOWERS? Is this a prank?', 'The card says: "You passed! From your maths tuition teacher, who cried."', 'I passed?! I need to sit down. I need to call my mum. I need cendol.'],
  lina:   ['FLOWERS! My first visitor with presents.', 'The card says: "Welcome to the lorong. Sorry about the chickens. From nobody."', 'From nobody! So somebody DOES own the chickens. Interesting.'],
  farid:  ['Hah... hah... FLOWERS? Let me... breathe first.', 'The card says: "Cikgu, we ran the whole 400 metres. From 4 Cempaka."', 'All of them? Even Danial? Best class. I am not crying, this is sweat.'],
  danial: ['FLOWERS? I asked for a football.', 'The card says: "Your ball is on our roof. Sorry. From the yellow house."', 'My ball! So it wasn\'t the cat! These can go to my mak. She will be so confused.'],
  arif:   ['A delivery? For ME? I do the deliveries!', 'The card says: "You brought my soup in the big flood. I never forgot. From No. 12."', 'FLOWERS, for bringing soup. Okay. Wow. Give me a minute, my helmet is foggy.'],
  pakabu: ['FLOWERS? Put them on the newspaper. Carefully, I am not done with page four.', 'The card says: "To our oldest customer. From table two."', 'Lim and Muthu! Those two. Tell them I am not THAT old.'],
  raju:   ['FLOWERS? For the ice cream man?', 'The card says: "Your bell is the best sound of the week. From the flats."', 'Ayoyo. Now I must ring it extra loud. Wait, let me wipe my eyes first.'],
  amir:   ['FLOWERS? In an arcade? Nobody buys me flowers.', 'The card says: "For the free tokens in 2015. I am a pilot now!"', 'That small boy who only played the aeroplane game! A pilot! Look at that.'],
  zul:    ['FLOWERS! Can I put them on a cake?', 'The card says: "The wedding cake was perfect. So was the second one, after the first one fell."', 'We do not talk about the first one. But thank you. So pretty.'],
};
const threeOrders = () => { const mains = mixUp(Object.keys(FLOWERS)); return mixUp(Object.keys(CARDS)).slice(0, 3).map((id, i) => ({ id, main: mains[i], bunch: readyBunch(mains[i]) })); };

/* ---------- One set of wishes for the five missions ---------- */

const newWants = () => ({ shop: shopList(6), wish: flowerWish(), cake: cakeWish(), post: threeOrders() });
const okList = (l, all) => Array.isArray(l) && l.length > 0 && l.length < 10 && l.every(k => typeof k === 'string' && Object.hasOwn(all, k)), okCake = c => c && SPONGE[c.sponge] && okList(c.tops, TOPS), okBunch = b => b && okList(b.stems, FLOWERS) && PAPERS[b.paper] && RIBBONS[b.ribbon];
// What was saved stays while you are in the middle of a mission. The ones you haven't started get something new.
function keepWants(d, stage) {
  const w = newWants(); if (!d || typeof d !== 'object') { if (stage > 11) w.post = ['devi', 'aina', 'makcik'].map((id, i) => ({ id, main: w.post[i].main, bunch: w.post[i].bunch })); return w; }
  if (stage > 0 && okList(d.shop, SHELF)) w.shop = d.shop; if (stage > 5 && okList(d.wish, FLOWERS)) w.wish = d.wish; if (stage > 13 && okCake(d.cake)) w.cake = d.cake;
  if (stage > 11 && Array.isArray(d.post) && d.post.length === 3 && d.post.every(p => p && Object.hasOwn(CARDS, p.id) && FLOWERS[p.main] && okBunch(p.bunch))) w.post = d.post; return w;
}

/* ---------- Errands, after the missions ---------- */

// from asks, to gets it. step: 0 nobody asked yet, 1 you are shopping, 2 you are bringing it over.
const ASKERS = { shop: ['pakmat', 'ahma', 'devi', 'mei', 'lina', 'pakabu', 'aina', 'neksom', 'pakdin', 'raju', 'uncle', 'melur', 'zul', 'amir', 'farid'], bunga: ['pakmat', 'devi', 'mei', 'lina', 'pakabu', 'aina', 'neksom', 'pakdin', 'raju', 'uncle', 'makcik', 'zul', 'amir', 'farid', 'arif'], kek: ['pakmat', 'ahma', 'devi', 'mei', 'lina', 'pakabu', 'aina', 'neksom', 'raju', 'uncle', 'makcik', 'melur', 'amir', 'farid', 'danial'] };
const GETTERS = Object.keys(CARDS).concat('neksom', 'uncle', 'melur', 'pakdin');
function newErrand(not) {
  const kind = pickAny(Object.keys(ASKERS).filter(k => k !== not?.kind)), from = pickAny(ASKERS[kind].filter(id => id !== not?.from)), to = kind === 'shop' ? from : pickAny(GETTERS.filter(id => id !== from && id !== { bunga: 'melur', kek: 'zul' }[kind]));
  return { kind, from, to, step: 0, line: Math.random() * 4 | 0, want: kind === 'shop' ? shopList(3 + (Math.random() * 3 | 0)) : kind === 'bunga' ? flowerWish() : cakeWish() };
}
function keepErrand(e) {
  const ok = e && ASKERS[e.kind]?.includes(e.from) && (e.kind === 'shop' ? e.to === e.from && okList(e.want, SHELF) : GETTERS.includes(e.to) && (e.kind === 'bunga' ? okList(e.want, FLOWERS) : okCake(e.want))) && (e.step === 1 || e.step === 2) && (e.step < 2 || e.kind === 'shop' || (e.kind === 'bunga' ? okBunch(e.got) : okCake(e.got)));
  return ok ? { ...e, line: e.line & 3 } : newErrand();
}
const ERRANDS = {
  shop: {
    ask: ['My fridge is empty, and my legs are on strike. Can you get a few things from Kedai Runcit?', 'I made a shopping list. Then I left it at home. Then I remembered it. Can you go for me?', 'Guests are coming in one hour and I have nothing. Nothing! Can you run to Kedai Runcit?', 'I promised to cook tonight. I also promised not to leave this spot. Help?'],
    thanks: ['Everything on the list! Even I never manage that.', 'You are an angel. A fast one.', 'Wah, so quick! The eggs are not even warm yet. Did I ask for eggs?', 'Perfect. Dinner is saved.'],
  },
  bunga: {
    ask: ['I want to say thank you to NAME, but I am shy. Can you bring a bouquet for me?', 'NAME looked a bit sad yesterday. Flowers always help. Can you make some for me?', 'I lost a bet with NAME. Now I owe flowers. Please make them nice, so I look good.', 'NAME says good morning to everybody on this lorong. Somebody should say it back, with flowers.'],
    thanks: ['For me? From NAME? But why? Oh, who cares. They are beautiful!', 'NAME sent these? NAME? Are you sure? I need a vase. I need two vases.', 'You made this? I am going to look at it all day.', 'Oh! Tell NAME I said... no, wait. I will tell NAME myself.'],
  },
  kek: {
    ask: ['It is NAME\'s birthday today, and nobody remembered. Except me, five minutes ago. Can you get a cake?', 'NAME said "no birthday cake this year". That means NAME wants a cake. Can you make one?', 'Shh. Surprise party for NAME. You do the cake. I will do the shouting.', 'NAME fixed my roof last week and won\'t take any money. Everybody takes cake, though.'],
    thanks: ['A CAKE? For me? From NAME? You sit down, you are having the first slice.', 'NAME did this? I am not crying. The candle is smoky.', 'With my favourite on top! How did NAME know?', 'I said no cake! (Already holding a fork.) Tell NAME thank you.'],
  },
};

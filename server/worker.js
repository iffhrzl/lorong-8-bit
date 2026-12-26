// The little server behind playing together. It runs on Cloudflare.
// There are two kinds of lorong. The main ones are for everybody on the website: nothing typed, nothing saved. The private ones are for people with the code.
// Every lorong is one Durable Object. It remembers who is inside, passes messages between them (including what they type to each other, which is never saved), and keeps the high scores.
// It only ever sees names, outfits, positions, scores, moves in the arcade games and chat messages.
import { DurableObject } from 'cloudflare:workers';

const CODE = /^[A-HJ-NP-Z2-9]{6}$/;             // six letters or numbers, without the ones that look alike
const MOST = 8, MAIN_MOST = 20;                 // people in a private lorong, and in a main one. When a main one is full, the game knocks on the next
const FASTEST = 45;                             // messages a second from one person before they are cut off
const LONGEST = 4000;                           // characters in one message
const CHATTY = 500, CHEERY = 900;                // milliseconds between two chat messages from one person, and between two ready-made ones in a main lorong
const KEEP = 90 * 24 * 60 * 60 * 1000;          // an empty lorong is forgotten after 90 days
const ROOMS = ['town', 'kopi', 'buku', 'rumah', 'atas', 'runcit', 'bunga', 'kek', 'arked', 'arkedatas', 'airport', 'japan', 'uk', 'egypt'];
const GAMES = ['kapcai', 'kuih', 'tarik', 'lompat', 'hoki'], noScores = () => Object.fromEntries(GAMES.map(g => [g, []]));

export default {
  async fetch(request, env) {
    const url = new URL(request.url), main = url.pathname.match(/^\/main\/([1-9])$/)?.[1], code = url.pathname.match(/^\/lorong\/([^/]+)$/)?.[1];
    if (!code && !main) return new Response('Lorong 8-Bit is awake.\n');
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('This address is for the game.\n', { status: 426 });
    if (!main && !CODE.test(code) || !allowed(request.headers.get('Origin'), env)) return new Response('Not allowed.\n', { status: 403 });
    return env.LORONG.get(env.LORONG.idFromName(main ? `MAIN-${main}` : code)).fetch(request);
  },
};
// Only the game's own page may connect. LOCAL is for trying things out on your own computer.
function allowed(origin, env) {
  if (!origin) return false;
  return env.ORIGINS.split(',').map(o => o.trim()).includes(origin) || env.LOCAL === 'yes' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

const int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a;
const cleanName = t => String(t ?? '').slice(0, 60).normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim() || 'Friend';
// Strangers meet in a main lorong, so names there are checked: no rude words (English and Malay), phone numbers or web addresses. It can't catch everything.
// The words are shifted by 13 letters, so nobody has to read them here. The first list counts anywhere in a name, the second only as a whole word, because Nazirah and Takeshita are fine names.
const unshift = t => t.split(' ').map(w => w.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)));
const loose = w => w.replace(/(.)\1*/g, m => `${m[0]}{${m.length},}`);   // any letter may be stretched out
const RUDE = new RegExp(unshift('shpx avttre avttn snttbg juber ovgpu chffl cravf intvan nffubyr qvyqb uvgyre encvfg cnagng xbagby zrzrx crcrx ynapnh chxvznx chxv whohe fhaqny crynphe atragbg onatfng').map(loose).join('|'));
const RUDE_WORD = new RegExp(`^(${unshift('fuvg fuvggl phag fyhg encr cbea cbeab anmv snt pbpx jnax jnaxre frk frkl obbof gvgf onov fvny obqbu xbgr ohgbu xvznx nawvat xryvat prynxn wrzohg').map(loose).join('|')})$`);
function friendlyName(name) {
  const t = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), digits = t.replace(/[^0-9]/g, ''), plain = t.replace(/[013457]/g, d => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[d]), joined = plain.replace(/[^a-z]/g, '');
  return digits.length > 4 || /\.(com|net|org|my|gg|io|me|co|tv)\b/.test(t) || RUDE.test(joined) || RUDE_WORD.test(joined) || plain.split(/[^a-z]+/).some(w => RUDE_WORD.test(w)) ? 'Tetamu' : name;
}
// One line of chat: no hidden or direction-flipping characters, and not too long
const cleanChat = t => Array.from(String(t ?? '').slice(0, 400).replace(/[\p{Cc}\u200B\u200E\u200F\u2028-\u202E\u2060-\u2069\uFEFF]/gu, ' ').replace(/\s+/g, ' ').trim()).slice(0, 80).join('');
// An outfit is a short list of words and colours. The game checks them again before it draws anything.
function cleanLook(a) {
  const out = {}; if (!a || typeof a !== 'object') return out;
  for (const [k, v] of Object.entries(a).slice(0, 32)) if (/^[a-zA-Z]{1,12}$/.test(k) && typeof v === 'string' && /^[#\w-]{0,12}$/.test(v)) out[k] = v;
  return out;
}
const cleanPlace = p => Array.isArray(p) ? [ROOMS.includes(p[0]) ? p[0] : 'town', int(p[1], 0, 1900), int(p[2], 0, 1420), int(p[3], 0, 3), int(p[4], 0, 1), int(p[5], 0, 9)] : ['town', 420, 716, 0, 0, 0];

export class Lorong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.pace = new Map(); this.chatted = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.made = await ctx.storage.get('made'); this.world = await ctx.storage.get('world') || { rain: true, sky: 'day', tv: 0 }; this.scores = { ...noScores(), ...await ctx.storage.get('scores') }; });
  }

  async fetch(request) {
    const main = new URL(request.url).pathname.startsWith('/main/');
    if (this.ctx.getWebSockets().length >= (main ? MAIN_MOST : MOST) * 2) return new Response('Full.\n', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ main });
    return new Response(null, { status: 101, webSocket: client });
  }

  // Everyone who has said hello
  inside(except) { return this.ctx.getWebSockets().filter(ws => ws !== except && ws.readyState === 1).map(ws => [ws, ws.deserializeAttachment()]).filter(([, who]) => who?.id); }
  tell(ws, message) { try { ws.send(JSON.stringify(message)); } catch { /* they just left */ } }
  tellAll(message, except) { const text = JSON.stringify(message); for (const [ws] of this.inside(except)) try { ws.send(text); } catch { /* they just left */ } }

  async webSocketMessage(ws, raw) {
    const now = Date.now(), pace = this.pace.get(ws) || { at: now, n: 0 }; if (now - pace.at > 1000) { pace.at = now; pace.n = 0; } this.pace.set(ws, pace);
    if (++pace.n > FASTEST) return ws.close(4008, 'Too fast');
    if (typeof raw !== 'string' || raw.length > LONGEST) return;
    let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
    const me = ws.deserializeAttachment() || {};
    if (m.t === 'hi') return me.id ? undefined : this.enter(ws, m);
    if (!me.id) return;
    if (m.t === 'p') { me.p = cleanPlace(m.p); ws.serializeAttachment(me); this.tellAll({ t: 'p', i: me.id, p: me.p }, ws); }
    else if (m.t === 'me') { me.name = this.nameFor(me, m.name); if (me.main) this.tell(ws, { t: 'called', name: me.name }); me.look = cleanLook(m.look); ws.serializeAttachment(me); this.tellAll({ t: 'me', i: me.id, name: me.name, look: me.look }, ws); }
    else if (m.t === 'say') { if (me.main) { if (now - (this.chatted.get(ws) || 0) < CHEERY) return; this.chatted.set(ws, now); } this.tellAll({ t: 'say', i: me.id, n: int(m.n, 0, 31) }, ws); }
    else if (me.main && ['chat', 'world', 'score'].includes(m.t)) return;   // no typing among strangers, and everybody keeps their own weather and scores
    else if (m.t === 'chat') { const text = cleanChat(m.text); if (!text || now - (this.chatted.get(ws) || 0) < CHATTY) return; this.chatted.set(ws, now); this.tellAll({ t: 'chat', i: me.id, text }, ws); }
    else if (m.t === 'world') { const w = this.world; if (typeof m.rain === 'boolean') w.rain = m.rain; if (['day', 'sunset', 'night'].includes(m.sky)) w.sky = m.sky; if (Number.isInteger(m.tv)) w.tv = int(m.tv, -1, 20); await this.ctx.storage.put('world', w); this.tellAll({ t: 'world', i: me.id, ...w }, ws); }
    else if (m.t === 'score') await this.score(me, m);
    else if (m.t === 'to' && m.d && typeof m.d === 'object') { const to = this.inside(ws).find(([, who]) => who.id === m.to); if (to) this.tell(to[0], { t: 'from', i: me.id, d: m.d }); else this.tell(ws, { t: 'gone', i: m.to }); }
  }

  nameFor(me, name) { const n = cleanName(name); return me.main ? friendlyName(n) : n; }

  async enter(ws, m) {
    if (ws.deserializeAttachment()?.main) return this.enterMain(ws, m);
    // a code nobody has made yet is probably a typing mistake
    if (!this.made && !m.create) { this.tell(ws, { t: 'none' }); return ws.close(4004, 'No such lorong'); }
    const others = this.inside(ws); if (others.length >= MOST) { this.tell(ws, { t: 'full' }); return ws.close(4003, 'Full'); }
    if (!this.made) { this.made = Date.now(); await this.ctx.storage.put('made', this.made); }
    await this.ctx.storage.deleteAlarm();
    const me = { id: this.newId(others), name: cleanName(m.name), look: cleanLook(m.look), p: cleanPlace(m.p) }; ws.serializeAttachment(me);
    this.tell(ws, { t: 'in', i: me.id, chat: true, friends: others.map(([, who]) => who), world: this.world, scores: this.scores }); this.tellAll({ t: 'new', ...me }, ws);
  }

  newId(others) { let id; do id = 1 + Math.floor(Math.random() * 999999); while (others.some(([, who]) => who.id === id)); return id; }

  // A main lorong is always there, and it remembers nothing
  enterMain(ws, m) {
    const others = this.inside(ws); if (others.length >= MAIN_MOST) { this.tell(ws, { t: 'full' }); return ws.close(4003, 'Full'); }
    const me = { id: this.newId(others), main: true, name: friendlyName(cleanName(m.name)), look: cleanLook(m.look), p: cleanPlace(m.p) }; ws.serializeAttachment(me);
    const card = ({ id, name, look, p }) => ({ id, name, look, p }); this.tell(ws, { t: 'in', i: me.id, main: true, chat: false, name: me.name, friends: others.map(([, who]) => card(who)) }); this.tellAll({ t: 'new', ...card(me) }, ws);
  }

  // The best score each person has had on each machine, five at most. "with" is a friend who played along.
  async score(me, m) {
    if (!GAMES.includes(m.g)) return; const n = int(m.n, 0, 999999), pal = this.inside().find(([, who]) => who.id === m.with)?.[1], name = pal ? `${me.name} + ${pal.name}` : me.name, list = this.scores[m.g], was = list.find(s => s.name === name);
    if (n < 1 || was && was.n >= n) return; if (was) was.n = n; else list.push({ name, n }); list.sort((a, b) => b.n - a.n); list.length = Math.min(5, list.length);
    await this.ctx.storage.put('scores', this.scores); this.tellAll({ t: 'scores', scores: this.scores });
  }

  async webSocketClose(ws) { await this.leave(ws); try { ws.close(1000); } catch { /* already closed */ } }
  async webSocketError(ws) { await this.leave(ws); }
  async leave(ws) {
    const me = ws.deserializeAttachment(); this.pace.delete(ws); this.chatted.delete(ws); if (me?.id) { ws.serializeAttachment({ main: me.main }); this.tellAll({ t: 'bye', i: me.id }, ws); }
    if (!me?.main && !this.inside(ws).length) await this.ctx.storage.setAlarm(Date.now() + KEEP);
  }
  async alarm() { if (this.inside().length) return; await this.ctx.storage.deleteAll(); this.made = undefined; this.scores = noScores(); this.world = { rain: true, sky: 'day', tv: 0 }; }
}

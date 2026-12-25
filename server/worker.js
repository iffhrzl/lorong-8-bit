// The little server behind "Invite friends". It runs on Cloudflare.
// Every private lorong is one Durable Object. It remembers who is inside, passes messages between them (including what they type to each other, which is never saved), and keeps the high scores.
// It only ever sees names, outfits, positions, scores, moves in the arcade games and chat messages.
import { DurableObject } from 'cloudflare:workers';

const CODE = /^[A-HJ-NP-Z2-9]{6}$/;             // six letters or numbers, without the ones that look alike
const MOST = 8;                                 // friends in one lorong
const FASTEST = 45;                             // messages a second from one person before they are cut off
const LONGEST = 4000;                           // characters in one message
const CHATTY = 500;                              // milliseconds between two chat messages from one person
const KEEP = 90 * 24 * 60 * 60 * 1000;          // an empty lorong is forgotten after 90 days
const ROOMS = ['town', 'kopi', 'buku', 'rumah', 'atas', 'runcit', 'bunga', 'kek', 'arked', 'arkedatas', 'airport', 'japan', 'uk', 'egypt'];
const GAMES = ['kapcai', 'kuih', 'tarik', 'lompat', 'hoki'], noScores = () => Object.fromEntries(GAMES.map(g => [g, []]));

export default {
  async fetch(request, env) {
    const url = new URL(request.url), code = url.pathname.match(/^\/lorong\/([^/]+)$/)?.[1];
    if (!code) return new Response('Lorong 8-Bit is awake.\n');
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('This address is for the game.\n', { status: 426 });
    if (!CODE.test(code) || !allowed(request.headers.get('Origin'), env)) return new Response('Not allowed.\n', { status: 403 });
    return env.LORONG.get(env.LORONG.idFromName(code)).fetch(request);
  },
};
// Only the game's own page may connect. LOCAL is for trying things out on your own computer.
function allowed(origin, env) {
  if (!origin) return false;
  return env.ORIGINS.split(',').map(o => o.trim()).includes(origin) || env.LOCAL === 'yes' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

const int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a;
const cleanName = t => String(t ?? '').slice(0, 60).normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim() || 'Friend';
// One line of chat: no hidden or direction-flipping characters, and not too long
const cleanChat = t => Array.from(String(t ?? '').slice(0, 400).replace(/[\p{Cc}\u200B\u200E\u200F\u2028-\u202E\u2060-\u2069\uFEFF]/gu, ' ').replace(/\s+/g, ' ').trim()).slice(0, 80).join('');
// An outfit is a short list of words and colours. The game checks them again before it draws anything.
function cleanLook(a) {
  const out = {}; if (!a || typeof a !== 'object') return out;
  for (const [k, v] of Object.entries(a).slice(0, 32)) if (/^[a-zA-Z]{1,12}$/.test(k) && typeof v === 'string' && /^[#\w-]{0,12}$/.test(v)) out[k] = v;
  return out;
}
const cleanPlace = p => Array.isArray(p) ? [ROOMS.includes(p[0]) ? p[0] : 'town', int(p[1], 0, 1860), int(p[2], 0, 1420), int(p[3], 0, 3), int(p[4], 0, 1), int(p[5], 0, 9)] : ['town', 420, 716, 0, 0, 0];

export class Lorong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.pace = new Map(); this.chatted = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.made = await ctx.storage.get('made'); this.world = await ctx.storage.get('world') || { rain: true, sky: 'day', tv: 0 }; this.scores = { ...noScores(), ...await ctx.storage.get('scores') }; });
  }

  async fetch() {
    if (this.ctx.getWebSockets().length >= MOST * 2) return new Response('Full.\n', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({});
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
    else if (m.t === 'me') { me.name = cleanName(m.name); me.look = cleanLook(m.look); ws.serializeAttachment(me); this.tellAll({ t: 'me', i: me.id, name: me.name, look: me.look }, ws); }
    else if (m.t === 'say') this.tellAll({ t: 'say', i: me.id, n: int(m.n, 0, 31) }, ws);
    else if (m.t === 'chat') { const text = cleanChat(m.text); if (!text || now - (this.chatted.get(ws) || 0) < CHATTY) return; this.chatted.set(ws, now); this.tellAll({ t: 'chat', i: me.id, text }, ws); }
    else if (m.t === 'world') { const w = this.world; if (typeof m.rain === 'boolean') w.rain = m.rain; if (['day', 'sunset', 'night'].includes(m.sky)) w.sky = m.sky; if (Number.isInteger(m.tv)) w.tv = int(m.tv, -1, 20); await this.ctx.storage.put('world', w); this.tellAll({ t: 'world', i: me.id, ...w }, ws); }
    else if (m.t === 'score') await this.score(me, m);
    else if (m.t === 'to' && m.d && typeof m.d === 'object') { const to = this.inside(ws).find(([, who]) => who.id === m.to); if (to) this.tell(to[0], { t: 'from', i: me.id, d: m.d }); else this.tell(ws, { t: 'gone', i: m.to }); }
  }

  async enter(ws, m) {
    // a code nobody has made yet is probably a typing mistake
    if (!this.made && !m.create) { this.tell(ws, { t: 'none' }); return ws.close(4004, 'No such lorong'); }
    const others = this.inside(ws); if (others.length >= MOST) { this.tell(ws, { t: 'full' }); return ws.close(4003, 'Full'); }
    if (!this.made) { this.made = Date.now(); await this.ctx.storage.put('made', this.made); }
    await this.ctx.storage.deleteAlarm();
    let id; do id = 1 + Math.floor(Math.random() * 999999); while (others.some(([, who]) => who.id === id));
    const me = { id, name: cleanName(m.name), look: cleanLook(m.look), p: cleanPlace(m.p) }; ws.serializeAttachment(me);
    this.tell(ws, { t: 'in', i: id, chat: true, friends: others.map(([, who]) => who), world: this.world, scores: this.scores }); this.tellAll({ t: 'new', ...me }, ws);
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
    const me = ws.deserializeAttachment(); this.pace.delete(ws); this.chatted.delete(ws); if (me?.id) { ws.serializeAttachment({}); this.tellAll({ t: 'bye', i: me.id }, ws); }
    if (!this.inside(ws).length) await this.ctx.storage.setAlarm(Date.now() + KEEP);
  }
  async alarm() { if (this.inside().length) return; await this.ctx.storage.deleteAll(); this.made = undefined; this.scores = noScores(); this.world = { rain: true, sky: 'day', tv: 0 }; }
}

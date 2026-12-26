// The line to the server behind "Friends". Without an address here the game is for one player, and nothing connects.
const SERVER = 'wss://lorong-8-bit.iffhrzl.workers.dev';

// While trying things out on your own computer you can add ?server=ws://127.0.0.1:8787 to the address
const home = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), asked = new URLSearchParams(location.search);
const LINE = home && asked.get('server') || SERVER;
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', goodCode = t => { const c = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 6 && [...c].every(l => LETTERS.includes(l)) ? c : ''; };
const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n => LETTERS[n % LETTERS.length]).join('');

// One lorong: a private one with a code, or a main one with a number. hello() says who you are, and hear(message) gets everything the server sends.
class Line {
  constructor(hello, hear, change) { Object.assign(this, { hello, hear, change, code: '', main: 0, state: 'off', tries: 0, ws: null }); setInterval(() => this.beat(), 20000); }
  join(code, create) { this.leave(); this.code = code; this.create = create; this.tries = 0; this.open(); }
  // Where everybody on the website meets. Full? Then try the next one
  joinMain() { this.leave(); this.main = 1; this.create = false; this.tries = 0; this.open(); }
  open() {
    this.state = this.tries ? 'lost' : 'joining'; this.change(); let ws; try { ws = new WebSocket(this.main ? `${LINE}/main/${this.main}` : `${LINE}/lorong/${this.code}`); } catch { return this.again(); } this.ws = ws; this.heard = Date.now();
    ws.onopen = () => { if (ws === this.ws) ws.send(JSON.stringify({ t: 'hi', create: this.create ? 1 : 0, ...this.hello() })); };
    ws.onmessage = e => {
      if (ws !== this.ws) return; this.heard = Date.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'full' && this.main) { ws.onclose = null; ws.close(); if (this.main > 8) return this.leave(); this.main++; return this.open(); }
      if (m.t === 'none' || m.t === 'full') { this.leave(m.t); return; } if (m.t === 'in') { this.state = 'in'; this.tries = 0; this.create = false; } this.hear(m); if (m.t === 'in') this.change();
    };
    ws.onclose = () => { if (ws === this.ws) this.again(); };
  }
  // Lost the line? Try again, a little slower every time
  again() { this.ws = null; if (!this.code && !this.main) return; this.tries++; if (this.state !== 'in' && this.tries > 6) return this.leave(this.main ? '' : 'lost'); this.state = 'lost'; this.change(); clearTimeout(this.later); this.later = setTimeout(() => { if ((this.code || this.main) && !this.ws) this.open(); }, Math.min(15000, 700 * 2 ** this.tries)); }
  beat() { if (this.state !== 'in' || !this.ws) return; if (Date.now() - this.heard > 50000) { this.ws.onclose = null; this.ws.close(); return this.again(); } if (this.ws.readyState === 1) this.ws.send('ping'); }
  send(m) { if (this.state === 'in' && this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  leave(why = '') { clearTimeout(this.later); const ws = this.ws, was = this.state; this.ws = null; this.code = ''; this.main = 0; this.state = 'off'; if (ws) { ws.onclose = null; ws.close(); } if (was !== 'off') this.change(why); }
}

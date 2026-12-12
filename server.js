// Belote entre amis — serveur de salons à code
// Lance avec : npm install && npm start   (port : variable PORT, 3000 par défaut)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const E = require('./public/engine.js');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/health') { res.end('ok'); return; }
  if (p === '/') p = '/index.html';
  const f = path.join(PUB, path.normalize(p));
  if (!f.startsWith(PUB)) { res.writeHead(403); res.end(); return; }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); res.end('Introuvable'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });
const rooms = new Map();   // code -> {code, st, chat, timer, touched}
const clients = new Map(); // ws -> {pid, name, code}
const BOT_NAMES = ['Robot Jo', 'Robot Max', 'Robot Lou', 'Robot Sam'];

const clean = (v, n) => String(v || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n);
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do { c = Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (rooms.has(c));
  return c;
}
const online = (room, pid) => [...clients.values()].some(c => c.pid === pid && c.code === room.code);
const seatOf = (st, pid) => st.seats.findIndex(x => x && !x.bot && x.pid === pid);
function isHost(room, pid) {
  const st = room.st;
  if (st.host === pid) return true;
  if (online(room, st.host)) return false;
  // hôte absent : le premier joueur humain connecté prend la main
  const first = st.seats.find(x => x && !x.bot && online(room, x.pid));
  return !!first && first.pid === pid;
}

function view(room, pid) {
  const st = room.st, you = seatOf(st, pid);
  const v = Object.assign({}, st);
  v.seats = st.seats.map(x => x && { name: x.name, bot: !!x.bot, on: !!x.bot || online(room, x.pid) });
  if (st.hands) v.hands = st.hands.map((h, i) => (i === you ? h : h.length));
  delete v.deck; delete v.played; delete v.host;
  v.belote = st.belote && st.belote.n ? { seat: st.belote.seat, n: st.belote.n } : null;
  v.hasAnn = !!st.ann;
  v.ann = st.annShown ? st.ann : null;
  v.you = you; v.isHost = isHost(room, pid); v.code = room.code; v.chat = room.chat;
  v.hostName = (st.seats.find(x => x && x.pid === st.host) || {}).name || '';
  return v;
}
function send(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }
function broadcast(room) {
  for (const [ws, c] of clients) if (c.code === room.code) send(ws, { t: 'room', room: view(room, c.pid) });
}
function schedule(room) {
  clearTimeout(room.timer);
  const st = room.st;
  if (st.status !== 'playing') return;
  let d = 0, fn = null;
  if (st.phase === 'collect') { d = 1700; fn = () => E.collect(st); }
  else if (st.phase === 'end') { d = 15000; fn = () => E.deal(st); }
  else if ((st.phase === 'bid' || st.phase === 'play') && st.seats[st.turn] && st.seats[st.turn].bot) {
    d = st.phase === 'bid' ? 1000 : 850;
    if (st.phase === 'bid' && !st.bids.length) d = 3000;                    // laisser la distribution s'animer
    if (st.phase === 'play' && !st.trickNo && !st.trick.length) d = 1800;  // tri de la main / fin de donne
    fn = () => E.botAct(st);
  }
  if (fn) room.timer = setTimeout(() => { fn(); changed(room); }, d);
}
function changed(room) { room.touched = Date.now(); broadcast(room); schedule(room); }
const botSeat = i => ({ pid: 'bot' + i, name: BOT_NAMES[i], bot: true });

function handle(ws, m) {
  const c = clients.get(ws);
  if (m.t === 'ping') return send(ws, { t: 'pong' });
  if (m.t === 'hello') { c.pid = clean(m.pid, 40) || c.pid; c.name = clean(m.name, 18) || c.name; return; }
  if (m.t === 'name') {
    c.name = clean(m.name, 18) || c.name;
    const room = rooms.get(c.code); if (!room) return;
    const i = seatOf(room.st, c.pid); if (i >= 0) { room.st.seats[i].name = c.name; changed(room); }
    return;
  }
  if (m.t === 'create') {
    const mode = E.MODES[m.mode] ? m.mode : 'classic';
    const target = [501, 1000, 1500, 2000].includes(+m.target) ? +m.target : 1000;
    const code = newCode();
    c.name = clean(m.name, 18) || 'Joueur';
    const st = {
      mode, target, opts: { monter: m.opts ? m.opts.monter !== false : true, tasa: !!(E.MODES[mode].contree && m.opts && m.opts.tasa) },
      seats: [{ pid: c.pid, name: c.name, bot: false }, null, null, null], host: c.pid,
      status: 'lobby', phase: 'lobby', scores: [0, 0], log: []
    };
    const room = { code, st, chat: [], timer: null, touched: Date.now() };
    rooms.set(code, room); c.code = code; changed(room);
    return;
  }
  if (m.t === 'join') {
    const code = clean(m.code, 8).toUpperCase(), room = rooms.get(code);
    if (!room) return send(ws, { t: 'error', msg: 'Aucun salon avec le code ' + code + '.', badCode: true });
    c.name = clean(m.name, 18) || c.name || 'Joueur'; c.code = code;
    const st = room.st;
    if (seatOf(st, c.pid) < 0 && st.status === 'lobby') {
      const free = st.seats.findIndex(x => !x);
      if (free >= 0) { st.seats[free] = { pid: c.pid, name: c.name, bot: false }; }
    }
    changed(room);
    return;
  }
  const room = rooms.get(c.code);
  if (!room) return;
  const st = room.st, me = seatOf(st, c.pid), host = isHost(room, c.pid), lobby = st.status === 'lobby';
  const i = Number.isInteger(m.seat) && m.seat >= 0 && m.seat < 4 ? m.seat : -1;
  switch (m.t) {
    case 'leave': {
      if (lobby && me >= 0) st.seats[me] = null;
      c.code = null; send(ws, { t: 'left' }); changed(room); return;
    }
    case 'sit': {
      if (i < 0) return;
      const x = st.seats[i];
      if (x && !x.bot) return;
      if (me >= 0) { if (!lobby) return; st.seats[me] = null; }
      if (x && x.bot && lobby) return;
      st.seats[i] = { pid: c.pid, name: c.name || 'Joueur', bot: false };
      if (!lobby) st.log = (st.log || []).concat([(c.name || 'Joueur') + ' prend la place ' + (x ? 'du robot' : 'libre') + '.']).slice(-16);
      break;
    }
    case 'stand': if (!lobby || me < 0) return; st.seats[me] = null; break;
    case 'bot': if (!host || !lobby || i < 0 || st.seats[i]) return; st.seats[i] = botSeat(i); break;
    case 'fill': if (!host || !lobby) return; st.seats = st.seats.map((x, k) => x || botSeat(k)); break;
    case 'free': if (!host || !lobby || i < 0 || i === me) return; st.seats[i] = null; break;
    case 'tobot': {
      if (!host || i < 0 || !st.seats[i] || st.seats[i].bot || i === me) return;
      const old = st.seats[i].name; st.seats[i] = botSeat(i);
      if (!lobby) st.log = (st.log || []).concat(['Un robot remplace ' + old + '.']).slice(-16);
      break;
    }
    case 'start': if (!host || !lobby || !st.seats.every(Boolean)) return; E.startGame(st); break;
    case 'act': if (me < 0 || !m.a || !E.act(st, me, m.a)) return; break;
    case 'next': if (me < 0 || st.phase !== 'end') return; E.deal(st); break;
    case 'replay': if (!host || st.phase !== 'over') return; E.startGame(st); break;
    case 'chat': {
      const text = clean(m.text, 200); if (!text) return;
      room.chat = room.chat.concat([{ name: c.name || 'Joueur', text }]).slice(-50);
      break;
    }
    default: return;
  }
  changed(room);
}

wss.on('connection', ws => {
  clients.set(ws, { pid: 'anon' + Math.random().toString(36).slice(2), name: '', code: null });
  ws.on('message', data => {
    let m; try { m = JSON.parse(data); } catch (e) { return; }
    if (m && typeof m.t === 'string') { try { handle(ws, m); } catch (e) { console.error(e); } }
  });
  ws.on('close', () => {
    const c = clients.get(ws); clients.delete(ws);
    const room = c && c.code && rooms.get(c.code);
    if (room) broadcast(room); // met à jour « déconnecté »
  });
});

// ménage : salons inactifs depuis 6 h et vides
setInterval(() => {
  for (const [code, room] of rooms) {
    const someone = [...clients.values()].some(c => c.code === code);
    if (!someone && Date.now() - room.touched > 6 * 3600e3) { clearTimeout(room.timer); rooms.delete(code); }
  }
}, 10 * 60e3);

server.listen(PORT, () => console.log('Belote entre amis : http://localhost:' + PORT));

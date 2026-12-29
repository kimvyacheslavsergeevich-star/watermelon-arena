'use strict';

const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = Number(process.env.PORT) || 3000;
const MAX_PEERS_PER_ROOM = 20;
const SLOW_BUFFER_BYTES = 64 * 1024;

// rooms: code -> { host: ws|null, hostId: string|null, peers: Map<id, { ws, role }> }
const rooms = new Map();

function getRoom(code) {
  let r = rooms.get(code);
  if (!r) {
    r = { host: null, hostId: null, peers: new Map() };
    rooms.set(code, r);
  }
  return r;
}

function cleanupRoom(code) {
  const r = rooms.get(code);
  if (r && !r.host && r.peers.size === 0) rooms.delete(code);
}

function safeSend(ws, raw, dropIfSlow = false) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  if (dropIfSlow && ws.bufferedAmount > SLOW_BUFFER_BYTES) return;
  ws.send(raw);
}

const server = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    let totalPeers = 0;
    for (const r of rooms.values()) totalPeers += (r.host ? 1 : 0) + r.peers.size;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, players: totalPeers }));
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

// perMessageDeflate: false — убирает задержки CPU на частых мелких игровых пакетах
const wss = new WebSocketServer({
  server,
  perMessageDeflate: false,
  maxPayload: 64 * 1024
});

wss.on('connection', (ws, req) => {
  // Отключаем алгоритм Нейгла, чтобы мелкие пакеты улетали сразу без паузы ~40 мс
  ws._socket?.setNoDelay?.(true);

  const url = new URL(req.url || '/', 'http://localhost');
  const code = (url.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const peerId = (url.searchParams.get('id') || '').slice(0, 32);
  const role = url.searchParams.get('role') || 'client'; // 'host' | 'client' | 'spec'

  if (code.length < 4 || !peerId) {
    ws.close(4000, 'Bad params');
    return;
  }

  const room = getRoom(code);

  if (role === 'host') {
    if (room.host && room.host !== ws) {
      try { room.host.close(4001, 'Replaced'); } catch {}
    }
    room.host = ws;
    room.hostId = peerId;
  } else {
    if (room.peers.size >= MAX_PEERS_PER_ROOM) {
      ws.close(4003, 'Room full');
      return;
    }
    const prev = room.peers.get(peerId);
    if (prev?.ws && prev.ws !== ws) {
      try { prev.ws.close(4001, 'Replaced'); } catch {}
    }
    room.peers.set(peerId, { ws, role });
  }

  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (data, isBinary) => {
    if (isBinary) return;
    const raw = data.toString();
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg || typeof msg !== 'object') return;

    if (role === 'host') {
      // Адресный пакет (например welcome) — шлём только получателю
      if (msg.to) {
        const target = room.peers.get(msg.to);
        if (target) safeSend(target.ws, raw, false);
        return;
      }
      // snap можно отбрасывать для тормозящего клиента, чтобы не копить лаг
      const droppable = msg.kind === 'snap';
      for (const peer of room.peers.values()) {
        safeSend(peer.ws, raw, droppable);
      }
    } else {
      // Наблюдатель не имеет права слать боевой input
      if (role === 'spec' && msg.kind === 'input') return;
      safeSend(room.host, raw, msg.kind === 'input');
    }
  });

  ws.on('close', () => {
    if (role === 'host') {
      if (room.host === ws) {
        room.host = null;
        room.hostId = null;
        const notice = JSON.stringify({ kind: 'host_left' });
        for (const peer of room.peers.values()) safeSend(peer.ws, notice, false);
      }
    } else {
      const cur = room.peers.get(peerId);
      if (cur && cur.ws === ws) {
        room.peers.delete(peerId);
        // Мгновенно сообщаем хосту о выходе (не ждём 12с таймаута)
        safeSend(room.host, JSON.stringify({ kind: 'leave', from: peerId }), false);
      }
    }
    cleanupRoom(code);
  });

  ws.on('error', () => {});
});

// Чистим «зависшие» мобильные соединения каждые 25 сек
const pingTimer = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      try { ws.terminate(); } catch {}
      continue;
    }
    ws.isAlive = false;
    try { ws.ping(); } catch {}
  }
}, 25000);

wss.on('close', () => clearInterval(pingTimer));

server.listen(PORT, () => {
  console.log(`WA Relay listening on :${PORT}`);
});
const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules/three')));
app.use(express.static(__dirname));
app.use(express.json({ limit: '128kb' }));

const duels = new Map();
const duelAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeDuelCode() {
  let code;
  do {
    code = Array.from({ length: 4 }, () => duelAlphabet[Math.floor(Math.random() * duelAlphabet.length)]).join('');
  } while (duels.has(code));
  return code;
}
function publicDuel(room) {
  return { code: room.code, started: room.started, deck: room.deck || null, players: Array.from(room.players.values()), createdAt: room.createdAt };
}
app.post('/api/duels', (req, res) => {
  const code = makeDuelCode();
  const playerId = String(req.body && req.body.playerId || '').slice(0, 80);
  if (!playerId) return res.status(400).json({ error: 'playerId required' });
  const room = { code, createdAt: Date.now(), started: false, players: new Map() };
  room.players.set(playerId, { id: playerId, name: String(req.body.name || 'Водій').slice(0, 32), progress: 0, score: 0, finished: false, updatedAt: Date.now() });
  duels.set(code, room);
  res.json(publicDuel(room));
});
app.post('/api/duels/:code/join', (req, res) => {
  const room = duels.get(String(req.params.code).toUpperCase());
  const playerId = String(req.body && req.body.playerId || '').slice(0, 80);
  if (!room) return res.status(404).json({ error: 'Кімнату не знайдено або сервер перезапущено.' });
  if (!playerId) return res.status(400).json({ error: 'playerId required' });
  if (!room.players.has(playerId) && room.players.size >= 2) return res.status(409).json({ error: 'У цій кімнаті вже двоє гравців.' });
  if (!room.players.has(playerId)) room.players.set(playerId, { id: playerId, name: String(req.body.name || 'Водій').slice(0, 32), progress: 0, score: 0, finished: false, updatedAt: Date.now() });
  res.json(publicDuel(room));
});
app.get('/api/duels/:code', (req, res) => {
  const room = duels.get(String(req.params.code).toUpperCase());
  if (!room) return res.status(404).json({ error: 'Кімнату не знайдено або сервер перезапущено.' });
  res.json(publicDuel(room));
});
app.post('/api/duels/:code/start', (req, res) => {
  const room = duels.get(String(req.params.code).toUpperCase());
  const player = room && room.players.get(String(req.body && req.body.playerId || ''));
  if (!room || !player) return res.status(404).json({ error: 'Гравця або кімнату не знайдено.' });
  if (room.players.size < 2) return res.status(409).json({ error: 'Зачекай, поки друг приєднається.' });
  room.started = true;
  if (!room.deck && Array.isArray(req.body.deck)) room.deck = req.body.deck.slice(0, 10);
  res.json(publicDuel(room));
});
app.post('/api/duels/:code/progress', (req, res) => {
  const room = duels.get(String(req.params.code).toUpperCase());
  const player = room && room.players.get(String(req.body && req.body.playerId || ''));
  if (!room || !player) return res.status(404).json({ error: 'Гравця або кімнату не знайдено.' });
  player.progress = Math.max(player.progress, Math.min(10, Number(req.body.progress) || 0));
  player.score = Math.max(player.score, Number(req.body.score) || 0);
  player.finished = player.finished || !!req.body.finished;
  player.updatedAt = Date.now();
  res.json(publicDuel(room));
});
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [code, room] of duels) if (room.createdAt < cutoff) duels.delete(code);
}, 10 * 60 * 1000).unref();

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});

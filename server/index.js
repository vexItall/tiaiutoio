require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const rateLimit = require('express-rate-limit');
const db = require('./db');

const PORT = process.env.PORT || 3000;
const BASE = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const STATUSES = ['Non iniziata', 'In visita ai laboratori', 'In aula magna', 'Terminata'];

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));

/* ---------- Tempo reale (Server-Sent Events) ---------- */
const clients = new Set();
const broadcast = () => clients.forEach(r => r.write('data: update\n\n'));
setInterval(() => clients.forEach(r => r.write(': ping\n\n')), 25000);
app.get('/api/events', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  clients.add(res);
  req.on('close', () => clients.delete(res));
});

/* ---------- Autenticazione organizzatori ---------- */
const readCookie = (req, name) => (req.headers.cookie || '').split(';').map(s => s.trim().split('=')).find(p => p[0] === name)?.[1];
function auth(req, res, next) {
  try { req.user = jwt.verify(readCookie(req, 'sod'), SECRET); next(); }
  catch { res.status(401).json({ error: 'Accesso riservato agli organizzatori' }); }
}
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { error: 'Troppi tentativi, riprova tra 15 minuti' } });

app.post('/api/admin/login', loginLimiter, (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username));
  if (!u || !bcrypt.compareSync(String(password), u.password_hash)) return res.status(401).json({ error: 'Credenziali errate' });
  const token = jwt.sign({ id: u.id, username: u.username }, SECRET, { expiresIn: '12h' });
  const secure = BASE.startsWith('https') ? '; Secure' : '';
  res.set('Set-Cookie', `sod=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200${secure}`).json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => res.set('Set-Cookie', 'sod=; HttpOnly; Path=/; Max-Age=0').json({ ok: true }));

/* ---------- API pubblica ---------- */
app.get('/api/state', (req, res) => res.json({
  statuses: STATUSES,
  labs: db.prepare('SELECT slug,name,room,description,activities,projects,busy,x,y,w,h FROM labs').all(),
  groups: db.prepare('SELECT id,name,guide,status FROM tour_groups ORDER BY id').all(),
  checkins: db.prepare('SELECT COUNT(*) n FROM visitors').get().n
}));

app.post('/api/checkin', (req, res) => {
  const token = crypto.randomUUID();
  db.prepare('INSERT INTO visitors(token) VALUES (?)').run(token);
  broadcast();
  res.json({ token });
});

const seen = token => db.prepare('SELECT lab FROM visits WHERE token = ?').all(token).map(r => r.lab);
app.get('/api/progress/:token', (req, res) => res.json({ seen: seen(req.params.token) }));

app.post('/api/visit', (req, res) => {
  const { token, lab } = req.body || {};
  const ok = db.prepare('SELECT 1 FROM visitors WHERE token = ?').get(String(token)) && db.prepare('SELECT 1 FROM labs WHERE slug = ?').get(String(lab));
  if (!ok) return res.status(400).json({ error: 'Dati non validi' });
  db.prepare('INSERT OR IGNORE INTO visits(token,lab) VALUES (?,?)').run(token, lab);
  res.json({ seen: seen(token) });
});

app.post('/api/feedback', rateLimit({ windowMs: 60 * 1000, max: 5, message: { error: 'Troppi invii, riprova tra poco' } }), (req, res) => {
  const stars = Number(req.body?.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return res.status(400).json({ error: 'Valutazione non valida' });
  db.prepare('INSERT INTO feedback(stars,comment) VALUES (?,?)').run(stars, String(req.body.comment || '').slice(0, 500));
  res.json({ ok: true });
});

/* ---------- QR code (SVG) ---------- */
const sendQR = async (res, url) => res.type('image/svg+xml').send(await QRCode.toString(url, { type: 'svg', margin: 1 }));
app.get('/api/qr/entrance', (req, res, next) => sendQR(res, BASE + '/').catch(next));
app.get('/api/qr/lab/:slug', (req, res, next) => {
  if (!db.prepare('SELECT 1 FROM labs WHERE slug = ?').get(req.params.slug)) return res.sendStatus(404);
  sendQR(res, `${BASE}/lab.html?s=${encodeURIComponent(req.params.slug)}`).catch(next);
});

/* ---------- API organizzatori ---------- */
app.get('/api/admin/feedback', auth, (req, res) => res.json(db.prepare('SELECT stars,comment,created_at FROM feedback ORDER BY id DESC').all()));

app.patch('/api/admin/groups/:id', auth, (req, res) => {
  const status = Number(req.body?.status);
  if (!Number.isInteger(status) || status < 0 || status >= STATUSES.length) return res.status(400).json({ error: 'Stato non valido' });
  const r = db.prepare('UPDATE tour_groups SET status = ? WHERE id = ?').run(status, req.params.id);
  if (!r.changes) return res.sendStatus(404);
  broadcast(); res.json({ ok: true });
});

app.patch('/api/admin/labs/:slug', auth, (req, res) => {
  const r = db.prepare('UPDATE labs SET busy = ? WHERE slug = ?').run(req.body?.busy ? 1 : 0, req.params.slug);
  if (!r.changes) return res.sendStatus(404);
  broadcast(); res.json({ ok: true });
});

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Errore del server' }); });
app.listen(PORT, () => console.log(`Smart Open Day attivo su ${BASE}`));

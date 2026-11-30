const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(url, opt = {}) {
  const r = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opt, body: opt.body ? JSON.stringify(opt.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Errore di rete');
  return d;
}

const getToken = () => localStorage.getItem('sod-token');
async function ensureToken() {
  if (!getToken()) localStorage.setItem('sod-token', (await api('/api/checkin', { method: 'POST' })).token);
  return getToken();
}

function nav() {
  const here = location.pathname.replace(/\/$/, '') || '/';
  const links = [['/', 'Home'], ['/gruppi.html', 'Gruppi'], ['/laboratori.html', 'Laboratori'], ['/admin.html', 'Staff']];
  document.getElementById('nav').innerHTML = '<header class="top"><div><strong>Smart Open Day</strong>' +
    links.map(([h, t]) => `<a href="${h}" class="${(h === '/' ? here === '/' || here === '/index.html' : here === h) ? 'on' : ''}">${t}</a>`).join('') + '</div></header>';
}

// Esegue fn subito e a ogni aggiornamento inviato dal server
function live(fn) {
  fn();
  new EventSource('/api/events').onmessage = () => fn();
}

const labPill = l => `<span class="pill ${l.busy ? 'busy' : 'free'}">${l.busy ? 'Occupato' : 'Libero'}</span>`;

# Smart Open Day

Sistema web per l'Open Day: check-in, stato dei gruppi in tempo reale, mappa e schede dei laboratori, sfida con QR code, feedback e area organizzatori.

**Stack:** Node.js 20+, Express, SQLite (better-sqlite3), Server-Sent Events per il tempo reale, frontend HTML/CSS/JS senza build.

## Avvio
```bash
npm install
cp .env.example .env      # poi modifica JWT_SECRET, ADMIN_PASSWORD, BASE_URL
npm start                 # http://localhost:3000
```
Staff: `/admin.html` con le credenziali del `.env`.

## Struttura
- `server/db.js` — schema, dati iniziali (laboratori, gruppi) e primo admin
- `server/index.js` — API REST, login (JWT in cookie HttpOnly), SSE, generazione QR
- `public/` — pagine (`index`, `gruppi`, `laboratori`, `lab`, `admin`), `css/style.css` (colori in cima), `js/app.js`

## Pubblicazione
GitHub Pages **non** esegue Node: serve un hosting con backend (Render, Railway, Fly.io, una VPS).
Imposta le variabili del `.env` sul servizio e `BASE_URL` con l'indirizzo pubblico **prima** di stampare i QR.
Su servizi con disco effimero imposta `DB_PATH` su un volume persistente.

## Estensioni possibili
Modifica di laboratori e gruppi dall'interfaccia, notifiche, chatbot FAQ, programma personalizzato, più account staff.

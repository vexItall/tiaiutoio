const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const db = new Database(process.env.DB_PATH || 'data.db');
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS labs(
  slug TEXT PRIMARY KEY, name TEXT NOT NULL, room TEXT, description TEXT,
  activities TEXT, projects TEXT, busy INTEGER NOT NULL DEFAULT 0,
  x INTEGER, y INTEGER, w INTEGER, h INTEGER);
CREATE TABLE IF NOT EXISTS tour_groups(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, guide TEXT, status INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS visitors(
  token TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS visits(
  token TEXT NOT NULL REFERENCES visitors(token) ON DELETE CASCADE,
  lab TEXT NOT NULL REFERENCES labs(slug) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(token, lab));
CREATE TABLE IF NOT EXISTS feedback(
  id INTEGER PRIMARY KEY AUTOINCREMENT, stars INTEGER NOT NULL, comment TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
`);

// Dati iniziali: modificali qui oppure direttamente nel database
if (!db.prepare('SELECT 1 FROM labs LIMIT 1').get()) {
  const ins = db.prepare('INSERT INTO labs VALUES (@slug,@name,@room,@description,@activities,@projects,0,@x,@y,@w,@h)');
  [
    { slug:'informatica', name:'Laboratorio di Informatica', room:'Aula 12', description:'Programmazione, reti e sviluppo web.', activities:'Scrivi il tuo primo programma.', projects:'App scolastica, robot da competizione.', x:20, y:20, w:100, h:60 },
    { slug:'chimica', name:'Laboratorio di Chimica', room:'Aula 5', description:'Esperimenti e analisi dei materiali.', activities:'Reazioni colorate e analisi di campioni.', projects:"Studio dell'acqua del territorio.", x:140, y:20, w:100, h:60 },
    { slug:'fisica', name:'Laboratorio di Fisica', room:'Aula 7', description:'Meccanica, elettricità e ottica.', activities:'Circuiti, pendoli e luce.', projects:"Stazione meteo d'istituto.", x:260, y:20, w:100, h:60 },
    { slug:'meccatronica', name:'Meccatronica', room:'Officina', description:'Macchine, sensori e automazione.', activities:'Sensori e motori comandati da una scheda.', projects:'Braccio robotico.', x:20, y:110, w:150, h:60 },
    { slug:'lingue', name:'Laboratorio Linguistico', room:'Aula 3', description:'Lingue straniere con la tecnologia.', activities:'Conversazione e giochi linguistici.', projects:'Scambi con scuole europee.', x:190, y:110, w:170, h:60 }
  ].forEach(l => ins.run(l));
  const g = db.prepare('INSERT INTO tour_groups(id,name,guide) VALUES (?,?,?)');
  for (let i = 1; i <= 4; i++) g.run(i, 'Gruppo ' + i, 'Studente guida da assegnare');
}

// Primo account organizzatore, creato dalle variabili d'ambiente
if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
  const user = process.env.ADMIN_USER || 'admin';
  let pass = process.env.ADMIN_PASSWORD;
  if (!pass) { pass = crypto.randomBytes(6).toString('hex'); console.log(`\n>>> Account organizzatore creato: ${user} / ${pass}  (annotalo, non verrà più mostrato)\n`); }
  db.prepare('INSERT INTO users(username,password_hash) VALUES (?,?)').run(user, bcrypt.hashSync(pass, 12));
}

module.exports = db;

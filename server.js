import express from 'express';
import sqlite3 from 'sqlite3';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(root, 'data'), { recursive: true });
const db = new sqlite3.Database(process.env.DATABASE_PATH || join(root, 'data', 'numerical.db'));
db.exec(`CREATE TABLE IF NOT EXISTS solutions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, method TEXT NOT NULL, title TEXT NOT NULL,
  input_json TEXT NOT NULL, result_json TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(join(root, 'public')));
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/solutions', (_req, res) => db.all('SELECT id,method,title,input_json,result_json,created_at FROM solutions ORDER BY id DESC LIMIT 20', [], (e, rows) => e ? res.status(500).json({ error: e.message }) : res.json(rows.map(r => ({ ...r, input: JSON.parse(r.input_json), result: JSON.parse(r.result_json) })))));
app.post('/api/solutions', (req, res) => {
  const { method, title, input, result } = req.body;
  if (!method || !input || !result) return res.status(400).json({ error: 'Method, input, and result are required.' });
  db.run('INSERT INTO solutions(method,title,input_json,result_json) VALUES(?,?,?,?)', [method, title || method, JSON.stringify(input), JSON.stringify(result)], function(e) { e ? res.status(500).json({ error: e.message }) : res.status(201).json({ id: this.lastID }); });
});
app.delete('/api/solutions/:id', (req, res) => db.run('DELETE FROM solutions WHERE id=?', [req.params.id], function(e) { e ? res.status(500).json({ error: e.message }) : res.json({ deleted: this.changes }); }));
app.use((_req, res) => res.sendFile(join(root, 'public', 'index.html')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`BSCPE Numerical Suite ready at http://localhost:${port}`));

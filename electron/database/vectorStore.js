const Database = require('better-sqlite3');
const path = require('node:path');

class VectorStore {
  constructor(electronApp) {
    const dbPath = path.join(electronApp.getPath('userData'), 'memory.db');
    this.db = new Database(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memory_chunks (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        embedding BLOB,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }

  async search(query) {
    const rows = this.db
      .prepare('SELECT id, text FROM memory_chunks WHERE text LIKE ? ORDER BY created_at DESC LIMIT 8')
      .all(`%${query}%`);

    return rows.map((row, index) => ({ id: row.id, text: row.text, score: 1 - index * 0.1 }));
  }
}

module.exports = { VectorStore };

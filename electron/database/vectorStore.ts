import { app } from 'electron';
import Database from 'better-sqlite3';
import path from 'node:path';

export class VectorStore {
  private readonly db: Database.Database;

  constructor(private readonly electronApp: Electron.App) {
    const dbPath = path.join(this.electronApp.getPath('userData'), 'memory.db');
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

  async search(query: string): Promise<Array<{ id: string; text: string; score: number }>> {
    const rows = this.db
      .prepare('SELECT id, text FROM memory_chunks WHERE text LIKE ? ORDER BY created_at DESC LIMIT 8')
      .all(`%${query}%`) as Array<{ id: string; text: string }>;

    return rows.map((row, index) => ({ id: row.id, text: row.text, score: 1 - index * 0.1 }));
  }
}

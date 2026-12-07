import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export function openStore(directory) {
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(join(directory, 'vokora.sqlite'));
  if(db.prepare('PRAGMA user_version').get().user_version>2){db.close();throw new Error('Das Datenschema ist neuer als diese Vokora-Version. Bitte passendes Image verwenden.');}
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
      admin INTEGER NOT NULL DEFAULT 0, preferences TEXT NOT NULL DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS auth (
      token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS collections (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      revision INTEGER NOT NULL DEFAULT 0, content TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scope TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, content TEXT NOT NULL,
      updated INTEGER NOT NULL, UNIQUE(user_id, scope)
    );
    CREATE TABLE IF NOT EXISTS flows (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      revision INTEGER NOT NULL DEFAULT 0, content TEXT NOT NULL, next_run INTEGER
    );
    CREATE TABLE IF NOT EXISTS instance_settings (key TEXT PRIMARY KEY, content TEXT NOT NULL);
    PRAGMA user_version=2;`);
  return db;
}

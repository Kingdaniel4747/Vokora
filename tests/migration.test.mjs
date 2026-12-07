import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { createApp } from '../server/app.mjs';
import { DEFAULT_SETTINGS, createSession } from '../shared/learning.js';

test('schema 1 migration preserves accounts, cookies, collection revisions and in-progress snapshots', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-migration-'));
  const old = new DatabaseSync(join(dir, 'vokora.sqlite'));
  const cards = [{ id: 'c', front: 'ancien', back: 'erhalten' }];
  const collection = { folders: [], decks: [{ id: 'd', name: 'Bestehend', parent: null, settings: DEFAULT_SETTINGS, cards }] };
  const state = { ...createSession(cards, 'write', DEFAULT_SETTINGS, { deckIds: ['d'], title: 'Bestehend' }), input: 'ungesicherte Antwort' };
  old.exec(`CREATE TABLE users(id TEXT PRIMARY KEY,username TEXT UNIQUE NOT NULL,password TEXT NOT NULL,admin INTEGER NOT NULL DEFAULT 0,preferences TEXT NOT NULL DEFAULT '{}');
    CREATE TABLE auth(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
    CREATE TABLE collections(user_id TEXT PRIMARY KEY REFERENCES users(id),revision INTEGER NOT NULL DEFAULT 0,content TEXT NOT NULL);
    CREATE TABLE sessions(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),scope TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 0,content TEXT NOT NULL,updated INTEGER NOT NULL,UNIQUE(user_id,scope));
    PRAGMA user_version=1;`);
  old.prepare('INSERT INTO users VALUES (?,?,?,?,?)').run('u', 'existing', 'fixture-hash', 1, JSON.stringify(DEFAULT_SETTINGS));
  old.prepare('INSERT INTO auth VALUES (?,?,?)').run(createHash('sha256').update('migration-fixture-token').digest('hex'), 'u', Date.now() + 86400000);
  old.prepare('INSERT INTO collections VALUES (?,?,?)').run('u', 8, JSON.stringify(collection));
  old.prepare('INSERT INTO sessions VALUES (?,?,?,?,?,?)').run('existing-session', 'u', JSON.stringify([['d'], 'write']), 7, JSON.stringify(state), 1000);
  old.close();
  const app = createApp({ dataDir: dir, backupDir: join(dir, 'backups') });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const get = async path => (await fetch(`http://127.0.0.1:${app.server.address().port}/api${path}`, { headers: { Cookie: 'vokora_session=migration-fixture-token' } })).json();
  try {
    assert.equal((await get('/bootstrap')).user.username, 'existing');
    assert.deepEqual(await get('/collection'), { revision: 8, ...collection });
    assert.equal((await get('/sessions/existing-session')).revision, 7);
    assert.equal((await get('/sessions/existing-session')).state.input, 'ungesicherte Antwort');
    assert.deepEqual(await get('/flows'), []);
  } finally { await app.close(); await rm(dir, { recursive: true, force: true }); }
});

test('older app refuses a future SQLite schema before writing migration changes', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-future-'));
  const db = new DatabaseSync(join(dir, 'vokora.sqlite')); db.exec('PRAGMA user_version=99; CREATE TABLE preserved(value TEXT);'); db.close();
  try { assert.throws(() => createApp({ dataDir: dir }), /neuer/); }
  finally { await rm(dir, { recursive: true, force: true }); }
});

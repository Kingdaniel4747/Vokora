import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { zstdCompressSync } from 'node:zlib';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipSync, strToU8 } from 'fflate';
import { readAnkiPackage } from '../server/anki.mjs';

// Builds a minimal Anki collection with invented notes. legacy: old schema with col.decks JSON.
function collection(notes, legacy) {
  const folder = mkdtempSync(join(tmpdir(), 'vokora-anki-fixture-'));
  const file = join(folder, 'c.sqlite');
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE notes (id INTEGER PRIMARY KEY, flds TEXT)');
  if (legacy) { db.exec('CREATE TABLE col (decks TEXT)'); db.prepare('INSERT INTO col VALUES (?)').run(JSON.stringify({ 1: { name: 'Default' }, 2: { name: 'Französisch::Lektion 3' } })); }
  else { db.exec('CREATE TABLE decks (name TEXT)'); db.prepare('INSERT INTO decks VALUES (?)').run('Spanisch'); }
  notes.forEach((fields, index) => db.prepare('INSERT INTO notes VALUES (?,?)').run(index + 1, fields.join('\x1f')));
  db.close();
  const bytes = readFileSync(file);
  rmSync(folder, { recursive: true, force: true });
  return bytes;
}

test('legacy .apkg: first two text fields, HTML removed, empty and cloze notes counted as skipped', () => {
  const apkg = zipSync({ 'collection.anki2': collection([['la maison', 'das Haus<br>das Zuhause'], ['<img src="a.jpg">', ''], ['{{c1::Paris}} ist eine Stadt', 'Extra'], ['le chat', '<b>die Katze</b> [sound:c.mp3]']], true), media: strToU8('{}') });
  assert.deepEqual(readAnkiPackage(apkg), { cards: [{ front: 'la maison', back: 'das Haus\ndas Zuhause' }, { front: 'le chat', back: 'die Katze' }], skipped: 2, name: 'Lektion 3' });
});

test('new .apkg prefers the zstd collection over the placeholder', () => {
  const placeholder = collection([['Please update to the latest Anki version', 'x']], true);
  const apkg = zipSync({ 'collection.anki2': placeholder, 'collection.anki21b': zstdCompressSync(collection([['el perro', 'der Hund']], false)) });
  assert.deepEqual(readAnkiPackage(apkg), { cards: [{ front: 'el perro', back: 'der Hund' }], skipped: 0, name: 'Spanisch' });
});

test('broken files are refused with a clear message', () => {
  assert.throws(() => readAnkiPackage(strToU8('not a zip')), /kein gültiges Anki-Paket/);
  assert.throws(() => readAnkiPackage(zipSync({ 'other.txt': strToU8('x') })), /keine Sammlung/);
});

test('the import route needs a login and a file body', async () => {
  const { mkdtemp, rm } = await import('node:fs/promises');
  const { createApp } = await import('../server/app.mjs');
  const directory = await mkdtemp(join(tmpdir(), 'vokora-test-'));
  const app = createApp({ dataDir: directory });
  try {
    await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
    const base = `http://127.0.0.1:${app.server.address().port}`;
    const apkg = zipSync({ 'collection.anki2': collection([['la mer', 'das Meer']], true) });
    const upload = cookie => fetch(base + '/api/import/anki', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', ...(cookie ? { Cookie: cookie } : {}) }, body: apkg });
    assert.equal((await upload()).status, 401);
    const setup = await fetch(base + '/api/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'a-strong-fixture-password' }) });
    const cookie = setup.headers.get('set-cookie').split(';')[0];
    const response = await upload(cookie);
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).cards, [{ front: 'la mer', back: 'das Meer' }]);
    const wrongType = await fetch(base + '/api/import/anki', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: '{}' });
    assert.equal(wrongType.status, 415);
  } finally { await app.close(); await rm(directory, { recursive: true, force: true }); }
});

// Reads the text of an Anki package (.apkg) for the card import preview.
// Only the first two non-empty fields of each note become a card; media is not imported.
import { DatabaseSync } from 'node:sqlite';
import { zstdDecompressSync } from 'node:zlib';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { fail } from './validation.mjs';
import { stripHtml } from '../shared/import-text.js';

// Newer Anki writes a zstd-compressed collection.anki21b and keeps a placeholder collection.anki2.
const COLLECTIONS = ['collection.anki21b', 'collection.anki21', 'collection.anki2'];
const MAX_COLLECTION = 512 * 1024 * 1024;

function collectionBytes(bytes) {
  let files;
  try { files = unzipSync(bytes, { filter: file => COLLECTIONS.includes(file.name) && file.originalSize <= MAX_COLLECTION }); }
  catch { fail('Die Datei ist kein gültiges Anki-Paket (.apkg).'); }
  const name = COLLECTIONS.find(item => files[item]);
  if (!name) fail('Im Anki-Paket wurde keine Sammlung gefunden.');
  if (name !== 'collection.anki21b') return files[name];
  try { return zstdDecompressSync(files[name], { maxOutputLength: MAX_COLLECTION }); }
  catch { fail('Die Anki-Sammlung im Paket lässt sich nicht entpacken.'); }
}

function deckName(db) {
  try {
    const names = db.prepare('SELECT name FROM decks').all().map(row => row.name);
    return names.filter(name => name !== 'Default').map(name => name.replaceAll('\x1f', '::'));
  } catch {
    try { return Object.values(JSON.parse(db.prepare('SELECT decks FROM col').get().decks)).map(deck => deck.name).filter(name => name !== 'Default'); }
    catch { return []; }
  }
}

export function readAnkiPackage(bytes) {
  const folder = mkdtempSync(join(tmpdir(), 'vokora-anki-'));
  const file = join(folder, 'collection.sqlite');
  let db;
  try {
    writeFileSync(file, collectionBytes(bytes));
    try { db = new DatabaseSync(file, { readOnly: true }); db.prepare('SELECT 1 FROM notes LIMIT 1').all(); }
    catch { fail('Die Anki-Sammlung im Paket ist beschädigt oder hat ein unbekanntes Format.'); }
    const cards = []; let skipped = 0;
    for (const { flds } of db.prepare('SELECT flds FROM notes ORDER BY id').iterate()) {
      // Cloze notes have no separate answer side, so they are counted as skipped.
      if (/\{\{c\d+::/.test(flds)) { skipped++; continue; }
      const fields = String(flds).split('\x1f').map(stripHtml).filter(Boolean);
      if (fields.length < 2 || fields[0].length > 2000 || fields[1].length > 2000) { skipped++; continue; }
      cards.push({ front: fields[0], back: fields[1] });
    }
    if (!cards.length) fail('Das Anki-Paket enthält keine Notizen mit Vorder- und Rückseite als Text.');
    if (cards.length > 5000) fail(`Das Anki-Paket enthält ${cards.length} Karten. Ein Kartensatz fasst höchstens 5.000.`);
    const decks = deckName(db);
    return { cards, skipped, name: decks.length === 1 ? decks[0].split('::').pop() : '' };
  } finally {
    db?.close();
    rmSync(folder, { recursive: true, force: true });
  }
}

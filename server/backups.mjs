import { randomUUID, createHash } from 'node:crypto';
import { mkdirSync, openSync, writeFileSync, fsyncSync, closeSync, renameSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';
import { collection, fail } from './validation.mjs';
import { DEFAULT_SETTINGS } from '../shared/learning.js';
import { schedule, nextRun } from './schedule.mjs';
import { inspectZip } from './zip-integrity.mjs';

const MAX_ZIP = 5 * 1024 * 1024;
const MAX_CONTENT = 64 * 1024 * 1024;
const filenamePattern = /^vokora-\d{13}-[a-f0-9-]{36}\.zip$/;
const fields = (value, names) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => names.includes(key));
const vocabulary = value => ({
  folders: value.folders.map(({ id, name, parent }) => ({ id, name, parent })),
  decks: value.decks.map(({ id, name, parent, cards }) => ({ id, name, parent, cards })),
});

export function readBackup(encoded) {
  if (typeof encoded !== 'string' || encoded.length > Math.ceil(MAX_ZIP / 3) * 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)) fail('Die Sicherung muss eine ZIP-Datei bis 5 MB sein.');
  const bytes = Buffer.from(encoded, 'base64');
  if (!bytes.length || bytes.length > MAX_ZIP) fail('Die Sicherung muss eine ZIP-Datei bis 5 MB sein.');
  let total = 0, count = 0;
  const names = new Set();
  let files;
  try {
    const verify = inspectZip(bytes);
    files = unzipSync(bytes, { filter(entry) {
      count++; total += entry.originalSize;
      if (count > 2001 || total > MAX_CONTENT || entry.originalSize > MAX_CONTENT || names.has(entry.name) || !/^(?:manifest\.json|collections\/[a-z0-9._-]{3,40}\.json)$/.test(entry.name)) fail('Ungültige ZIP-Einträge oder entpackte Sicherung zu groß.');
      names.add(entry.name);
      return true;
    } });
    verify(files);
  } catch (error) { if (error.status) throw error; fail('Die ZIP-Datei ist beschädigt.'); }
  try {
    const manifest = JSON.parse(strFromU8(files['manifest.json'] || new Uint8Array()));
    if (!fields(manifest, ['format', 'version', 'created', 'users']) || manifest.format !== 'vokora-backup' || manifest.version !== 1 || !Number.isSafeInteger(manifest.created) || !Array.isArray(manifest.users) || manifest.users.length > 2000 || new Set(manifest.users).size !== manifest.users.length) fail('Unbekanntes Sicherungsformat.');
    if (Object.keys(files).length !== manifest.users.length + 1) fail('Die Sicherung enthält unerwartete Einträge.');
    const users = manifest.users.map(username => {
      if (typeof username !== 'string' || !/^[a-z0-9._-]{3,40}$/.test(username)) fail('Ungültiger Benutzername in der Sicherung.');
      const value = JSON.parse(strFromU8(files[`collections/${username}.json`] || new Uint8Array()));
      if (!fields(value, ['folders', 'decks']) || !Array.isArray(value.folders) || !Array.isArray(value.decks) || value.folders.some(folder => !fields(folder, ['id', 'name', 'parent'])) || value.decks.some(deck => !fields(deck, ['id', 'name', 'parent', 'cards']) || !Array.isArray(deck.cards) || deck.cards.some(card => !fields(card, ['id', 'front', 'back'])))) fail('Ungültige Sammlung in der Sicherung.');
      return { username, ...collection({ ...value, decks: value.decks.map(deck => ({ ...deck, settings: DEFAULT_SETTINGS })) }) };
    });
    return { users, bytes };
  } catch (error) { if (error.status) throw error; fail('Die Sicherung enthält ungültige Sammlungsdaten.'); }
}

// Match by exact folder path and deck name. IDs are local to each instance.
export function mergeRestore(current, incoming) {
  const result = structuredClone(current), folderMap = new Map(), replaced = [], created = [];
  function folder(id) {
    if (id === null) return null;
    if (folderMap.has(id)) return folderMap.get(id);
    const source = incoming.folders.find(item => item.id === id);
    const parent = folder(source.parent);
    if (result.decks.some(item => item.parent === parent && item.name === source.name)) fail('Ein Kartensatz blockiert einen Ordnerpfad der Sicherung.');
    let target = result.folders.find(item => item.parent === parent && item.name === source.name);
    if (!target) { target = { id: randomUUID(), name: source.name, parent }; result.folders.push(target); }
    folderMap.set(id, target.id);
    return target.id;
  }
  incoming.folders.forEach(item => folder(item.id));
  for (const source of incoming.decks) {
    const parent = folder(source.parent);
    if (result.folders.some(item => item.parent === parent && item.name === source.name)) fail('Ein Ordner blockiert einen Kartensatz der Sicherung.');
    const target = result.decks.find(item => item.parent === parent && item.name === source.name);
    const cards = source.cards.map(card => ({ ...card, id: randomUUID() }));
    if (target) { target.cards = cards; replaced.push(target.id); }
    else { const deck = { ...source, id: randomUUID(), parent, cards, settings: { ...DEFAULT_SETTINGS } }; result.decks.push(deck); created.push(deck.id); }
  }
  return { value: collection(result), replaced, created };
}

export function createBackups(db, directory, clock = Date.now) {
  const read = () => JSON.parse(db.prepare("SELECT content FROM instance_settings WHERE key='backups'").get()?.content || '{"revision":0,"schedule":null,"keep":7,"nextRun":null,"lastSuccess":null,"error":null}');
  const write = value => db.prepare("INSERT INTO instance_settings(key,content) VALUES ('backups',?) ON CONFLICT(key) DO UPDATE SET content=excluded.content").run(JSON.stringify(value));
  function configure(body) {
    const previous = read();
    if (body.revision !== previous.revision) fail('Die Sicherungseinstellungen wurden geändert. Bitte neu laden.', 409);
    if (!Number.isInteger(body.keep) || body.keep < 1 || body.keep > 365) fail('Bewahre 1 bis 365 Sicherungen auf.');
    const plan = schedule(body.schedule);
    const value = { ...previous, revision: previous.revision + 1, keep: body.keep, schedule: plan, nextRun: nextRun(plan, clock()) };
    write(value); return value;
  }
  function save() {
    const previous = read(), entries = {}, users = db.prepare('SELECT username,content FROM users JOIN collections ON users.id=collections.user_id ORDER BY username').all();
    let temp;
    try {
      if(users.length>2000) fail('Diese Sicherung unterstützt höchstens 2.000 Konten.');
      entries['manifest.json'] = strToU8(JSON.stringify({ format: 'vokora-backup', version: 1, created: clock(), users: users.map(user => user.username) }));
      for (const user of users) entries[`collections/${user.username}.json`] = strToU8(JSON.stringify(vocabulary(JSON.parse(user.content))));
      const bytes = zipSync(entries);
      if (bytes.length > MAX_ZIP || Object.values(entries).reduce((sum, entry) => sum + entry.length, 0) > MAX_CONTENT) fail('Die Sammlung überschreitet die Sicherungsgrenze (5 MB ZIP / 64 MB Inhalt).');
      mkdirSync(directory, { recursive: true });
      const name = `vokora-${String(clock()).padStart(13, '0')}-${randomUUID()}.zip`;
      temp = join(directory, `.${name}.tmp`);
      const handle = openSync(temp, 'wx', 0o600);
      try { writeFileSync(handle, bytes); fsyncSync(handle); } finally { closeSync(handle); }
      renameSync(temp, join(directory, name)); temp = null;
      const value = { ...previous, lastSuccess: clock(), lastFile: name, error: null, nextRun: nextRun(previous.schedule, clock()) };
      write(value);
      // Only our completed files are rotated, and only after the new backup succeeded.
      try {
        const files = readdirSync(directory).filter(name => filenamePattern.test(name)).sort().reverse();
        for (const old of files.slice(previous.keep)) unlinkSync(join(directory, old));
      } catch { value.error = 'Sicherung erstellt. Alte Sicherungen konnten nicht vollständig entfernt werden.'; write(value); }
      return value;
    } catch (error) {
      if (temp) try { unlinkSync(temp); } catch { /* A failed cleanup must not hide the write error. */ }
      const value = { ...previous, error: error.status ? error.message : 'Sicherung fehlgeschlagen. Prüfe den Backup-Ordner und seine Schreibrechte.', nextRun: nextRun(previous.schedule, clock()) };
      write(value); return value;
    }
  }
  function tick() { const value = read(); if (value.nextRun !== null && value.nextRun <= clock()) save(); }
  function preview(encoded) {
    const archive = readBackup(encoded), missing = [], plans = [], versions = [];
    for (const incoming of archive.users) {
      const row = db.prepare('SELECT users.id,collections.content,collections.revision FROM users JOIN collections ON users.id=collections.user_id WHERE username=?').get(incoming.username);
      if (!row) { missing.push(incoming.username); versions.push([incoming.username, null]); continue; }
      const plan = mergeRestore(JSON.parse(row.content), incoming);
      versions.push([incoming.username, row.id, row.revision]);
      plans.push({ username: incoming.username, userId: row.id, revision: row.revision, ...plan });
    }
    const token = createHash('sha256').update(archive.bytes).update(JSON.stringify(versions)).digest('hex');
    return { plans, missing, token };
  }
  function restore(encoded, token) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = preview(encoded);
      if (token !== result.token) fail('Die Sammlung hat sich seit der Vorschau geändert. Bitte Vorschau neu laden.', 409);
      for (const plan of result.plans) {
        db.prepare('UPDATE collections SET content=?,revision=revision+1 WHERE user_id=?').run(JSON.stringify(plan.value), plan.userId);
        for (const row of db.prepare('SELECT id,content FROM sessions WHERE user_id=?').all(plan.userId)) {
          if (JSON.parse(row.content).source.deckIds.some(id => plan.replaced.includes(id))) db.prepare('DELETE FROM sessions WHERE id=?').run(row.id);
        }
      }
      db.exec('COMMIT'); return summary(result);
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  const summary = result => ({ token: result.token, missing: result.missing, accounts: result.plans.map(plan => ({ username: plan.username, replaced: plan.replaced.length, created: plan.created.length })) });
  return { read, configure, save, tick, preview: encoded => summary(preview(encoded)), restore };
}

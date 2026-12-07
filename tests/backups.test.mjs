import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipSync, strToU8, unzipSync, strFromU8 } from 'fflate';
import { createApp } from '../server/app.mjs';
import { openStore } from '../server/store.mjs';
import { createBackups, readBackup } from '../server/backups.mjs';
import { DEFAULT_SETTINGS } from '../shared/learning.js';

const cards = [{ id: 'a', front: 'la rue', back: 'die Straße' }];
const sample = { folders: [{ id: 'f', name: 'Französisch', parent: null }], decks: [{ id: 'd', name: '7a', parent: 'f', cards, settings: DEFAULT_SETTINGS }] };
const encoded = files => Buffer.from(zipSync(Object.fromEntries(Object.entries(files).map(([name, value]) => [name, strToU8(JSON.stringify(value))])))).toString('base64');

test('instance backups rotate after success, report write failures and catch up once after restart', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-backup-'));
  let db = openStore(join(dir, 'data')), now = Date.parse('2026-12-07T10:00Z');
  const backupDir = join(dir, 'backups');
  try {
    db.prepare('INSERT INTO users(id,username,password) VALUES (?,?,?)').run('u', 'alice', 'never-export-this');
    db.prepare('INSERT INTO collections(user_id,content) VALUES (?,?)').run('u', JSON.stringify(sample));
    let backups = createBackups(db, backupDir, () => now);
    backups.configure({ revision: 0, keep: 2, schedule: { frequency: 'daily', time: '12:00', day: 1, timeZone: 'Europe/Berlin' } });
    for (let i = 0; i < 3; i++) { now += 1000; assert.equal(backups.save().error, null); }
    assert.equal((await readdir(backupDir)).length, 2);
    const bytes = await readFile(join(backupDir, backups.read().lastFile));
    const files = unzipSync(bytes);
    assert.deepEqual(Object.keys(files).sort(), ['collections/alice.json', 'manifest.json']);
    const value = JSON.parse(strFromU8(files['collections/alice.json']));
    assert.equal(value.decks[0].settings, undefined);
    assert.equal(JSON.stringify(value).includes('never-export-this'), false);
    assert.equal(readBackup(bytes.toString('base64')).users[0].decks[0].cards[0].front, 'la rue');
    db.close(); db = openStore(join(dir, 'data')); now += 4 * 86400000;
    backups = createBackups(db, backupDir, () => now); backups.tick();
    assert.equal(backups.read().lastSuccess, now); assert.ok(backups.read().nextRun > now);
    const lastFile = backups.read().lastFile; backups.tick(); assert.equal(backups.read().lastFile, lastFile);
    const blocked = join(dir, 'not-a-folder'); await writeFile(blocked, 'fixture');
    const failed = createBackups(db, blocked, () => now + 1000).save();
    assert.match(failed.error, /fehlgeschlagen/); assert.equal(failed.lastFile, lastFile);
    assert.equal((await readdir(backupDir)).length, 2);
  } finally { db.close(); await rm(dir, { recursive: true, force: true }); }
});

test('restore validates the full ZIP before atomic path/name merge and respects admin boundaries', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-restore-'));
  const app = createApp({ dataDir: join(dir, 'data'), backupDir: join(dir, 'backups') });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.server.address().port}/api`;
  async function req(path, method = 'GET', body, cookie) {
    const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, cookie: res.headers.get('set-cookie')?.split(';')[0], value: await res.json() };
  }
  try {
    const { cookie } = await req('/setup', 'POST', { username: 'admin', password: 'isolated-backup-password' });
    await req('/users', 'POST', { username: 'learner', password: 'isolated-backup-password' }, cookie);
    const learner = await req('/login', 'POST', { username: 'learner', password: 'isolated-backup-password' });
    assert.equal((await req('/backups', 'GET', undefined, learner.cookie)).status, 403);
    assert.equal((await req('/restore/preview', 'POST', { archive: 'bad' }, learner.cookie)).status, 403);
    const archive = encoded({ 'manifest.json': { format: 'vokora-backup', version: 1, created: Date.now(), users: ['admin', 'missing'] }, 'collections/admin.json': { ...sample, decks: sample.decks.map(({ settings, ...d }) => d) }, 'collections/missing.json': { folders: [], decks: [] } });
    let preview = await req('/restore/preview', 'POST', { archive }, cookie);
    assert.equal(preview.status, 200); assert.deepEqual(preview.value.missing, ['missing']); assert.equal(preview.value.accounts[0].created, 1);
    assert.equal((await req('/restore', 'POST', { archive, token: preview.value.token }, cookie)).status, 200);
    let current = (await req('/collection', 'GET', undefined, cookie)).value;
    const originalDeck = current.decks[0].id;
    current.decks[0].cards[0].front = 'changed';
    current.decks.push({ id: 'extra', name: '8a', parent: null, cards, settings: DEFAULT_SETTINGS });
    current = (await req('/collection', 'PUT', current, cookie)).value;
    const session = (await req('/sessions', 'POST', { deckIds: [originalDeck], mode: 'cards' }, cookie)).value;
    const unrelated = (await req('/sessions', 'POST', { deckIds: ['extra'], mode: 'cards' }, cookie)).value;
    preview = await req('/restore/preview', 'POST', { archive }, cookie);
    assert.equal(preview.value.accounts[0].replaced, 1);
    // A changed target invalidates the previously reviewed preview.
    current = (await req('/collection', 'PUT', current, cookie)).value;
    assert.equal((await req('/restore', 'POST', { archive, token: preview.value.token }, cookie)).status, 409);
    preview = await req('/restore/preview', 'POST', { archive }, cookie);
    assert.equal((await req('/restore', 'POST', { archive, token: preview.value.token }, cookie)).status, 200);
    current = (await req('/collection', 'GET', undefined, cookie)).value;
    assert.equal(current.decks.length, 2); assert.equal(current.decks.find(d => d.id === originalDeck).cards[0].front, 'la rue');
    assert.equal((await req('/sessions/' + session.id, 'GET', undefined, cookie)).status, 404);
    assert.equal((await req('/sessions/' + unrelated.id, 'GET', undefined, cookie)).status, 200);
    const revision = current.revision;
    for (const invalid of ['bad', encoded({ '../escape': {} }), encoded({ 'manifest.json': { format: 'vokora-backup', version: 2, created: 0, users: [] } }), encoded({ 'manifest.json': { format: 'vokora-backup', version: 1, created: 0, users: ['admin', 'broken'] }, 'collections/admin.json': { folders: [], decks: [] }, 'collections/broken.json': { folders: [], decks: [{ name: 'invalid' }] } })]) {
      assert.equal((await req('/restore/preview', 'POST', { archive: invalid }, cookie)).status, 400);
      assert.equal((await req('/restore', 'POST', { archive: invalid, token: '' }, cookie)).status, 400);
    }
    assert.equal((await req('/collection', 'GET', undefined, cookie)).value.revision, revision);
    const crcFixture=zipSync({'manifest.json':strToU8(JSON.stringify({format:'vokora-backup',version:1,created:0,users:[]}))},{level:0});
    const damaged=Buffer.from(crcFixture);const marker=damaged.indexOf(Buffer.from('vokora-backup'));damaged[marker]=0x78;
    assert.throws(()=>readBackup(damaged.toString('base64')),/Prüfsumme/);
    const bomb = Buffer.from(zipSync({ 'manifest.json': new Uint8Array(65 * 1024 * 1024) })).toString('base64');
    assert.throws(() => readBackup(bomb), /groß/);
  } finally { await app.close(); await rm(dir, { recursive: true, force: true }); }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createApp } from '../server/app.mjs';
import { createOfflineClient } from '../src/offline-client.js';
import { mergeCollections } from '../shared/merge.js';
import { DEFAULT_SETTINGS, rateCard } from '../shared/learning.js';

const sample = { revision: 0, folders: [], decks: [{ id: 'd', name: 'Lektion', parent: null, settings: { ...DEFAULT_SETTINGS, testCount: 2 }, cards: Array.from({ length: 8 }, (_, i) => ({ id: 'c' + i, front: 'q' + i, back: 'a' + i })) }] };

test('three-way card merges retain independent edits, additions, reorders and edit/delete conflicts', () => {
  const base = structuredClone(sample), local = structuredClone(base), remote = structuredClone(base);
  local.decks[0].cards[0].front = 'local'; remote.decks[0].cards[1].back = 'remote';
  local.decks[0].cards.push({ id: 'added-l', front: 'L', back: 'L' }); remote.decks[0].cards.push({ id: 'added-r', front: 'R', back: 'R' });
  remote.decks[0].cards.reverse();
  let merged = mergeCollections(base, local, remote);
  assert.deepEqual(merged.conflicts, []); assert.equal(merged.value.decks[0].cards.length, 10);
  assert.equal(merged.value.decks[0].cards.find(c => c.id === 'c0').front, 'local'); assert.equal(merged.value.decks[0].cards.find(c => c.id === 'c1').back, 'remote');
  remote.decks[0].cards = remote.decks[0].cards.filter(c => c.id !== 'c0');
  merged = mergeCollections(base, local, remote); assert.ok(merged.conflicts.some(path => path.endsWith('/c0')));
  assert.ok(merged.value.decks[0].cards.some(c => c.id === 'c0'));
  assert.equal(mergeCollections(base, local, remote, 'remote').value.decks[0].cards.some(c => c.id === 'c0'), false);
});

test('prepared offline learning survives reload, syncs independent edits and keeps competing sessions reviewable', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-offline-'));
  const app = createApp({ dataDir: dir, backupDir: join(dir, 'backups') });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.server.address().port}/api`;
  let cookie, disconnected = false, saved = {}, status;
  const network = async (path, options = {}) => {
    if (disconnected) throw Object.assign(new Error('offline fixture'), { network: true });
    const response = await fetch(base + path, { method: options.method || 'GET', headers: { Cookie: cookie || '', 'Content-Type': 'application/json', 'X-Vokora-API': '1' }, body: options.body === undefined ? undefined : JSON.stringify(options.body) });
    if (response.headers.get('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
    const value = await response.json();
    if (!response.ok) throw Object.assign(new Error(value.error), { status: response.status, current: value.current });
    return value;
  };
  const store = { read: async () => structuredClone(saved), write: async value => { saved = structuredClone(value); } };
  const createClient = () => createOfflineClient({ network, store, announce: value => { status = value; }, uuid: randomUUID });
  let client = createClient();
  try {
    await client.call('/setup', { method: 'POST', body: { username: 'admin', password: 'offline-fixture-password' } });
    await client.call('/collection', { method: 'PUT', body: sample });
    await client.call('/flows'); await client.call('/sessions');
    let writing = await client.call('/sessions', { method: 'POST', body: { deckIds: ['d'], mode: 'write' } });
    disconnected = true;
    let cards = await client.call('/sessions', { method: 'POST', body: { deckIds: ['d'], mode: 'cards' } });
    cards = await client.call('/sessions/' + cards.id, { method: 'PUT', body: { revision: 0, state: rateCard(cards.state, true) } });
    assert.equal(cards.state.done.length, 1);
    client = createClient(); assert.equal((await client.call('/bootstrap')).user.username, 'admin');
    assert.equal((await client.call('/sessions/' + cards.id)).state.done.length, 1);
    writing = await client.call('/sessions/' + writing.id, { method: 'PUT', body: { revision: 0, state: { ...writing.state, input: 'local answer' } } });
    let local = await client.call('/collection'); local.decks[0].cards[0].front = 'device'; await client.call('/collection', { method: 'PUT', body: local });
    disconnected = false;
    let server = await network('/collection'); server.decks[0].cards[1].back = 'server'; await network('/collection', { method: 'PUT', body: server });
    // Same writing session was independently changed on the second device.
    await network('/sessions/' + writing.id, { method: 'PUT', body: { revision: 0, state: { ...writing.state, input: 'server answer' } } });
    await client.synchronize();
    assert.equal(status.conflict.kind, 'session');
    assert.equal(saved.outbox[writing.id].record.state.input, 'local answer');
    server = await network('/collection'); assert.equal(server.decks[0].cards[0].front, 'device'); assert.equal(server.decks[0].cards[1].back, 'server');
    await client.resolve('local');
    assert.equal((await network('/sessions/' + writing.id)).state.input, 'local answer');
    assert.equal((await network('/sessions/' + cards.id)).state.done.length, 1); assert.equal(status.pending, 0);
    // No complete collection or unchanged session bodies after the initial transfer.
    const delta = await network('/sync', { method: 'POST', body: { collectionRevision: server.revision, flows: {}, sessions: Object.fromEntries(saved.sessions.map(s => [s.id, s.revision])) } });
    assert.equal(delta.collection, undefined); assert.deepEqual(delta.sessions.changed, []);
    disconnected = true;
    const testRound = await client.call('/sessions', { method: 'POST', body: { deckIds: ['d'], mode: 'test' } });
    const answers = Object.fromEntries(testRound.state.cards.map((card, i) => [i, card.answer]));
    const result = await client.call('/sessions/' + testRound.id + '/submit', { method: 'POST', body: { revision: 0, state: { ...testRound.state, answers } } });
    assert.equal(result.results.filter(item => item.correct).length, 2);
    assert.ok(!saved.outbox[testRound.id] || saved.outbox[testRound.id].deleted);
    await client.call('/logout', { method: 'POST' });
    assert.equal((await client.call('/bootstrap')).user, null); assert.equal(saved.collection, undefined);
    disconnected = false; assert.equal((await client.call('/bootstrap')).user, null);
    await client.call('/login', { method: 'POST', body: { username: 'admin', password: 'offline-fixture-password' } });
    await client.call('/collection');
    await network('/users', { method: 'POST', body: { username: 'other', password: 'offline-fixture-password' } });
    await client.call('/login', { method: 'POST', body: { username: 'other', password: 'offline-fixture-password' } });
    assert.equal((await client.call('/collection')).decks.length, 0); assert.equal(saved.owner, saved.boot.user.id); assert.deepEqual(saved.outbox, {});
  } finally { await app.close(); await rm(dir, { recursive: true, force: true }); }
});

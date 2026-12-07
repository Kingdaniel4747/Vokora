import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createApp } from '../server/app.mjs';
import { createOfflineClient } from '../src/offline-client.js';
import { DEFAULT_SETTINGS } from '../shared/learning.js';

test('lost online start replies, in-flight collection saves and renewed conflict previews preserve data and identity', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-regressions-'));
  const app = createApp({ dataDir: dir, backupDir: join(dir, 'backups') });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.server.address().port}/api`;
  let cookie, disconnected = false, saved = {}, status, loseStartReply = false;
  async function network(path, options = {}) {
    if (disconnected) throw Object.assign(new Error('offline'), { network: true });
    const r = await fetch(base + path, { method: options.method || 'GET', headers: { Cookie: cookie || '', 'Content-Type': 'application/json', ...options.headers }, body: options.body === undefined ? undefined : JSON.stringify(options.body) });
    if (r.headers.get('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0];
    const value = await r.json();
    if (!r.ok) throw Object.assign(new Error(value.error), { status: r.status, current: value.current });
    if (loseStartReply && path === '/sessions' && options.method === 'POST') { loseStartReply = false; disconnected = true; throw Object.assign(new Error('lost start'), { network: true }); }
    return value;
  }
  const store = { read: async () => structuredClone(saved), write: async value => { saved = structuredClone(value); } };
  const make = () => createOfflineClient({ network, store, announce: value => { status = value; }, uuid: randomUUID });
  const client = make();
  try {
    await client.call('/setup', { method: 'POST', body: { username: 'admin', password: 'regression-fixture-password' } });
    await client.call('/collection', { method: 'PUT', body: { revision: 0, folders: [], decks: [{ id: 'd', name: 'D', parent: null, settings: DEFAULT_SETTINGS, cards: [{ id: 'c', front: 'q', back: 'a' }] }] } });
    await client.call('/flows'); await client.call('/sessions');
    loseStartReply = true;
    const round = await client.call('/sessions', { method: 'POST', body: { deckIds: ['d'], mode: 'cards' } });
    assert.ok(saved.outbox[round.id].localNew);
    await client.call('/sessions/' + round.id, { method: 'DELETE', body: { revision: round.revision } });
    disconnected = false; await client.synchronize();
    assert.deepEqual(await network('/sessions'), []);
    disconnected = true;
    let local = await client.call('/collection'); local.decks[0].cards[0].front = 'first offline';
    local = await client.call('/collection', { method: 'PUT', body: local });
    local.decks[0].cards[0].back = 'in-flight change'; disconnected = false;
    await client.call('/collection', { method: 'PUT', body: local });
    assert.equal((await network('/collection')).decks[0].cards[0].back, 'in-flight change');
    disconnected = true;
    local = await client.call('/collection'); local.decks[0].cards[0].front = 'local'; await client.call('/collection', { method: 'PUT', body: local });
    disconnected = false;
    let remote = await network('/collection'); remote.decks[0].cards[0].front = 'remote'; await network('/collection', { method: 'PUT', body: remote });
    await client.synchronize(); assert.equal(status.conflict.kind, 'collection');
    remote = await network('/collection'); remote.decks[0].cards[0].back = 'newer remote'; await network('/collection', { method: 'PUT', body: remote });
    await assert.rejects(() => client.resolve('local'), error => error.status === 409);
    await client.resolve('local');
    assert.equal((await network('/collection')).decks[0].cards[0].front, 'local'); assert.equal((await network('/collection')).decks[0].cards[0].back, 'newer remote');
    // Concurrent equal folder names require an explicit full-collection choice.
    disconnected=true;
    local=await client.call('/collection');local.folders.push({id:'local-folder',name:'Gleich',parent:null});await client.call('/collection',{method:'PUT',body:local});
    disconnected=false;
    remote=await network('/collection');remote.folders.push({id:'remote-folder',name:'Gleich',parent:null});await network('/collection',{method:'PUT',body:remote});
    await client.synchronize();assert.equal(status.conflict.structural,true);
    await client.resolve('remote');assert.equal((await network('/collection')).folders.length,1);
    // Keep an A conflict in memory, then switch the origin to B in another tab.
    disconnected = true;
    local = await client.call('/collection'); local.decks[0].cards[0].front = 'private-A'; await client.call('/collection', { method: 'PUT', body: local });
    disconnected = false;
    remote = await network('/collection'); remote.decks[0].cards[0].front = 'A-on-server'; await network('/collection', { method: 'PUT', body: remote });
    await client.synchronize(); assert.ok(status.conflict);
    await network('/users', { method: 'POST', body: { username: 'other', password: 'regression-fixture-password' } });
    const second = make(); await second.call('/login', { method: 'POST', body: { username: 'other', password: 'regression-fixture-password' } });
    await assert.rejects(() => client.resolve('local'), error => error.status === 401);
    await assert.rejects(() => client.synchronize(), error => error.status === 401);
    assert.deepEqual((await network('/collection')).decks, []);
  } finally { await app.close(); await rm(dir, { recursive: true, force: true }); }
});

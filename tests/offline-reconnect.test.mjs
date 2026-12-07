import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createApp } from '../server/app.mjs';
import { createOfflineClient } from '../src/offline-client.js';
import { DEFAULT_SETTINGS, rateCard } from '../shared/learning.js';

test('offline queues survive lost replies, reject stale tabs, retain source expiry conflicts and do not resurrect finished rounds', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vokora-reconnect-'));
  const app = createApp({ dataDir: dir, backupDir: join(dir, 'backups') });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.server.address().port}/api`;
  let cookie, disconnected = false, saved = {}, status, dropReply = false;
  async function network(path, options = {}) {
    if (disconnected) throw Object.assign(new Error('offline'), { network: true });
    const r = await fetch(base + path, { method: options.method || 'GET', headers: { Cookie: cookie || '', 'Content-Type': 'application/json', ...options.headers }, body: options.body === undefined ? undefined : JSON.stringify(options.body) });
    if (r.headers.get('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0];
    const value = await r.json();
    if (!r.ok) throw Object.assign(new Error(value.error), { status: r.status, current: value.current });
    if (dropReply && path === '/offline/sessions') { dropReply = false; throw Object.assign(new Error('lost reply'), { network: true }); }
    return value;
  }
  const store = { read: async () => structuredClone(saved), write: async value => { saved = structuredClone(value); } };
  const newClient = () => createOfflineClient({ network, store, announce: value => { status = value; }, uuid: randomUUID });
  const client = newClient();
  try {
    await client.call('/setup', { method: 'POST', body: { username: 'admin', password: 'offline-more-fixture' } });
    await client.call('/collection', { method: 'PUT', body: { revision: 0, folders: [], decks: [{ id: 'd', name: 'D', parent: null, settings: DEFAULT_SETTINGS, cards: Array.from({ length: 8 }, (_, i) => ({ id: 'c' + i, front: 'q' + i, back: 'a' + i })) }] } });
    const flow = await client.call('/flows', { method: 'POST', body: { name: 'F', count: 4, sources: [{ kind: 'deck', id: 'd' }], settings: DEFAULT_SETTINGS, schedule: null } });
    await client.call('/flows'); await client.call('/sessions');
    disconnected = true;
    let round = await client.call('/sessions', { method: 'POST', body: { deckIds: ['d'], mode: 'cards' } });
    round = await client.call('/sessions/' + round.id, { method: 'PUT', body: { revision: round.revision, state: rateCard(round.state, true) } });
    const stale = round;
    round = await client.call('/sessions/' + round.id, { method: 'PUT', body: { revision: round.revision, state: rateCard(round.state, true) } });
    await assert.rejects(() => client.call('/sessions/' + round.id, { method: 'PUT', body: { revision: stale.revision, state: stale.state } }), error => error.status === 409);
    disconnected = false; dropReply = true;
    await assert.rejects(() => client.synchronize(), /lost reply/);
    await client.synchronize(); assert.equal(status.pending, 0); assert.equal((await network('/sessions/' + round.id)).state.done.length, 2);
    disconnected = true;
    round = await client.call('/sessions/' + round.id);
    round = await client.call('/sessions/' + round.id, { method: 'PUT', body: { revision: round.revision, state: rateCard(round.state, true) } });
    disconnected = false;
    // A normal in-flight save after uploading its own queue must use the acknowledged revision.
    round = await client.call('/sessions/' + round.id, { method: 'PUT', body: { revision: round.revision, state: rateCard(round.state, true) } });
    assert.equal(round.state.done.length, 4);
    disconnected = true;
    await client.call('/sessions/' + round.id, { method: 'DELETE', body: { revision: round.revision } });
    disconnected = false; await client.synchronize();
    await assert.rejects(() => network('/sessions/' + round.id), error => error.status === 404);
    disconnected = true;
    const lostUpload=await client.call('/sessions',{method:'POST',body:{deckIds:['d'],mode:'write'}});
    disconnected=false;dropReply=true;
    await assert.rejects(()=>client.synchronize(),/lost reply/);
    disconnected=true;
    await client.call('/sessions/'+lostUpload.id,{method:'DELETE',body:{revision:lostUpload.revision}});
    disconnected=false;await client.synchronize();
    await assert.rejects(()=>network('/sessions/'+lostUpload.id),error=>error.status===404);
    disconnected = true;
    const expired = await client.call('/sessions', { method: 'POST', body: { flowId: flow.id, mode: 'cards' } });
    disconnected = false;
    await network('/flows/' + flow.id + '/renew', { method: 'POST', body: { revision: flow.revision } });
    await client.synchronize(); assert.equal(status.conflict.id, expired.id); assert.equal(status.conflict.remote, null); assert.ok(saved.outbox[expired.id]);
    await client.resolve('remote'); assert.equal(saved.outbox[expired.id], undefined);
    // A second tab changes the account. The old tab must not read or write its cache.
    await network('/users', { method: 'POST', body: { username: 'other', password: 'offline-more-fixture' } });
    const secondTab = newClient();
    await secondTab.call('/login', { method: 'POST', body: { username: 'other', password: 'offline-more-fixture' } });
    await assert.rejects(() => client.call('/collection'), error => error.status === 401);
    assert.equal((await secondTab.call('/collection')).decks.length, 0);
    const apiMismatch = await fetch(base + '/collection', { headers: { Cookie: cookie, 'X-Vokora-API': '999' } }); assert.equal(apiMismatch.status, 426);
  } finally { await app.close(); await rm(dir, { recursive: true, force: true }); }
});

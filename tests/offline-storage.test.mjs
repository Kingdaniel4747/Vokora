import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('logout revokes old durable contents after quota failure even when IndexedDB deletion also fails', async () => {
  let durable = { schema: 1, boot: { user: { id: 'private-a' } }, collection: { decks: [{ name: 'private cards' }] } };
  const markers = new Map(); let failWrites = false, failDeletes = false;
  const db = {
    close() {},
    transaction() {
      const tx = {}; let operation = () => {};
      tx.objectStore = () => ({
        get: () => ({ result: structuredClone(durable) }),
        put: value => { operation = () => { if (failWrites) throw new Error('quota'); durable = structuredClone(value); }; },
        delete: () => { operation = () => { if (failDeletes) throw new Error('blocked'); durable = undefined; }; },
      });
      queueMicrotask(() => { try { operation(); tx.oncomplete?.(); } catch { tx.onabort?.(); } });
      return tx;
    },
  };
  const indexedDB = { open() { const request = { result: db }; queueMicrotask(() => request.onsuccess()); return request; } };
  const localStorage = { getItem: key => markers.get(key) || null, setItem: (key, value) => markers.set(key, value), removeItem: key => markers.delete(key) };
  const source = (await readFile(new URL('../src/offline-store.js', import.meta.url), 'utf8')).replace('export const offlineStore', 'globalThis.offlineStore');
  function reload() { const context = { indexedDB, localStorage, structuredClone }; vm.runInNewContext(source, context); return context.offlineStore; }
  let store = reload(); assert.equal((await store.read()).boot.user.id, 'private-a');
  failWrites = true;
  await assert.rejects(() => store.write({ ...durable, changed: true }), error => error.storage);
  failDeletes = true; await store.clear();
  assert.equal(durable.boot.user.id, 'private-a', 'fixture proves the old durable row could not be removed');
  store = reload(); const locked = await store.read();
  assert.equal(locked.boot, undefined); assert.equal(locked.collection, undefined); assert.equal(locked.pendingLogout, true);
  failWrites = false; failDeletes = false;
  await store.write({ schema: 1, boot: { user: { id: 'new-b' } } });
  store = reload(); assert.equal((await store.read()).boot.user.id, 'new-b');
});

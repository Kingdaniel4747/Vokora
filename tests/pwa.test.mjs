import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('service worker preloads the shell, serves navigation/assets offline and never caches private APIs', async () => {
  const handlers = {}, storage = new Map(), messages = [];
  let skips = 0, windows = [{ id: 'tab-a' }, { id: 'tab-b' }];
  const cache = { addAll: async files => { for (const name of files) storage.set(name, { url: name, body: name === '/index.html' ? 'prepared-shell' : 'asset' }); }, match: async name => storage.get(typeof name === 'string' ? name : new URL(name.url).pathname) };
  const deleted = [];
  const context = {
    self: { addEventListener: (type, handler) => { handlers[type] = handler; }, skipWaiting: () => { skips++; }, location: { origin: 'https://vokora.test' }, clients: { claim: async () => {}, matchAll: async () => windows } },
    caches: { open: async () => cache, match: cache.match, keys: async () => ['vokora-shell-old', 'vokora-shell-test'], delete: async key => { deleted.push(key); } },
    URL, fetch: async () => { throw new Error('server disconnected'); },
  };
  const source = (await readFile(new URL('../scripts/sw-template.js', import.meta.url), 'utf8')).replace('__BUILD_ID__', 'test').replace('__PRECACHE__', JSON.stringify(['/index.html', '/assets/app.js', '/icon.svg']));
  vm.runInNewContext(source, context);
  let operation;
  handlers.install({ waitUntil: promise => { operation = promise; } }); await operation;
  assert.equal(skips, 0, 'a newly installed version must wait for an explicit update');
  function fetchEvent(url, mode = 'cors') {
    let response;
    handlers.fetch({ request: { url, mode, method: 'GET' }, respondWith: value => { response = value; } }); return response;
  }
  assert.equal((await fetchEvent('https://vokora.test/', 'navigate')).body, 'prepared-shell');
  assert.equal((await fetchEvent('https://vokora.test/assets/app.js')).body, 'asset');
  assert.equal(fetchEvent('https://vokora.test/api/collection'), undefined);
  handlers.message({ data: { type: 'CLIENT_READY', build: 'test' }, waitUntil: promise => { operation = promise; } }); await operation; assert.deepEqual(deleted, []);
  windows = [{ id: 'tab-a' }];
  handlers.message({ data: { type: 'CLIENT_READY', build: 'test' }, waitUntil: promise => { operation = promise; } }); await operation; assert.deepEqual(deleted, ['vokora-shell-old']);
  handlers.message({ data: { type: 'ACTIVATE_UPDATE' } }); assert.equal(skips, 1);
  handlers.message({ data: { type: 'VERSION' }, ports: [{ postMessage: value => messages.push(value) }] }); assert.equal(messages[0].build, 'test');
});

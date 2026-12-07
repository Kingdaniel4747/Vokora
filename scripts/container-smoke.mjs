import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const [action, base = 'http://127.0.0.1:18080', stateFile = 'work/container-smoke.json'] = process.argv.slice(2);
async function request(path, method = 'GET', body, cookie) {
  const response = await fetch(base + '/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const value = await response.json();
  assert.ok(response.ok, `${path}: ${response.status} ${value.error || ''}`);
  return { value, cookie: response.headers.get('set-cookie')?.split(';')[0] };
}
for (let attempt = 0; ; attempt++) {
  try { await request('/health'); break; } catch (error) { if (attempt === 30) throw error; await new Promise(resolve => setTimeout(resolve, 500)); }
}
if (action === 'seed') {
  assert.equal((await request('/bootstrap')).value.setupRequired, true);
  const username = 'smoke', password = randomUUID() + randomUUID();
  const { cookie } = await request('/setup', 'POST', { username, password });
  const settings = { direction: 'front', caseSensitive: false, testCount: 2 };
  await request('/collection', 'PUT', { revision: 0, folders: [], decks: [{ id: 'smoke', name: 'Containerprüfung', parent: null, settings, cards: Array.from({ length: 4 }, (_, i) => ({ id: 'c' + i, front: 'q' + i, back: 'a' + i })) }] }, cookie);
  const round = (await request('/sessions', 'POST', { deckIds: ['smoke'], mode: 'write' }, cookie)).value;
  await request('/sessions/' + round.id, 'PUT', { revision: round.revision, state: { ...round.state, input: 'erhalten' } }, cookie);
  const flow = (await request('/flows', 'POST', { name: 'Smoke', count: 4, sources: [{ kind: 'deck', id: 'smoke' }], settings, schedule: null }, cookie)).value;
  const backup = (await request('/backups', 'POST', {}, cookie)).value;
  assert.ok(backup.lastSuccess);
  const proxyLogin = await fetch(base + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-Proto': 'https' }, body: JSON.stringify({ username, password }) });
  assert.match(proxyLogin.headers.get('set-cookie'), /; Secure/);
  const blocked = await fetch(base + '/api/logout', { method: 'POST', headers: { Cookie: cookie, Origin: 'https://other.invalid' } }); assert.equal(blocked.status, 403);
  await writeFile(stateFile, JSON.stringify({ username, password, cookie, sessionId: round.id, flowId: flow.id, backup: backup.lastFile }), { mode: 0o600 });
  console.log('Container seeded: accounts, cards, session, flow and backup verified.');
} else if (action === 'verify') {
  const state = JSON.parse(await readFile(stateFile, 'utf8'));
  assert.equal((await request('/bootstrap')).value.setupRequired, false);
  assert.equal((await request('/collection', 'GET', undefined, state.cookie)).value.decks[0].cards.length, 4);
  assert.equal((await request('/sessions/' + state.sessionId, 'GET', undefined, state.cookie)).value.state.input, 'erhalten');
  assert.equal((await request('/flows', 'GET', undefined, state.cookie)).value.find(flow => flow.id === state.flowId).cards.length, 4);
  assert.equal((await request('/backups', 'GET', undefined, state.cookie)).value.lastFile, state.backup);
  const shell = await fetch(base + '/sw.js'); assert.equal(shell.status, 200); assert.match(await shell.text(), /vokora-shell-/);
  console.log('Container restart/update retained account, auth, cards, sessions, flows and backup status.');
} else throw new Error('Use seed or verify. Run only against an isolated empty test instance.');

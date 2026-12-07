import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request as rawRequest } from 'node:http';
import { unzipSync, strFromU8 } from 'fflate';
import { createApp } from '../server/app.mjs';
import { DEFAULT_SETTINGS, rateCard } from '../shared/learning.js';

test('accounts, resumable sessions, conflict protection and restart persistence through HTTP', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'vokora-test-'));
  let app = createApp({ dataDir: directory });
  let base;
  const listen = async () => { await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve)); base = `http://127.0.0.1:${app.server.address().port}`; };
  const request = async (path, method = 'GET', body, cookie) => {
    const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: response.status, cookie: response.headers.get('set-cookie')?.split(';')[0], value: await response.json() };
  };
  try {
    await listen();
    assert.equal((await request('/api/bootstrap')).value.setupRequired, true);
    const setup = await request('/api/setup', 'POST', { username: 'admin', password: 'a-strong-fixture-password' });
    assert.equal(setup.status, 200);
    const cookie = setup.cookie;
    assert.equal((await request('/api/setup', 'POST', { username: 'other', password: 'another-fixture-password' })).status, 409);
    assert.equal((await request('/api/collection')).status, 401);
    const body = { revision: 0, folders: [], decks: [{ id: 'deck-a', name: 'Lektion 7a', parent: null, settings: { ...DEFAULT_SETTINGS, testCount: 3 }, cards: [
      { id: 'a', front: 'un', back: 'eins' }, { id: 'b', front: 'deux', back: 'zwei' }, { id: 'c', front: 'trois', back: 'drei' }, { id: 'd', front: 'quatre', back: 'vier' },
    ] }] };
    const stored = await request('/api/collection', 'PUT', body, cookie);
    assert.equal(stored.status, 200);
    assert.equal((await request('/api/collection', 'PUT', body, cookie)).status, 409);
    const cards = await request('/api/sessions', 'POST', { deckIds: ['deck-a'], mode: 'cards' }, cookie);
    assert.equal(cards.status, 201);
    const writing = await request('/api/sessions', 'POST', { deckIds: ['deck-a'], mode: 'write' }, cookie);
    assert.notEqual(writing.value.id, cards.value.id);
    assert.equal((await request('/api/sessions', 'POST', { deckIds: ['deck-a'], mode: 'cards' }, cookie)).value.id, cards.value.id);
    const progress = rateCard(cards.value.state, true);
    assert.equal((await request(`/api/sessions/${cards.value.id}`, 'PUT', { revision: 0, state: progress }, cookie)).status, 200);
    const conflict = await request(`/api/sessions/${cards.value.id}`, 'PUT', { revision: 0, state: cards.value.state }, cookie);
    assert.equal(conflict.status, 409);
    assert.equal(conflict.value.current.state.done.length, 1);
    assert.equal((await request(`/api/sessions/${cards.value.id}`, 'DELETE', { revision: 0 }, cookie)).status, 409);
    assert.equal((await request('/api/collection', 'PUT', null, cookie)).status, 400);
    let sendSlow;
    const bodyStarted = Promise.withResolvers();
    const slowResult = new Promise((resolve, reject) => {
      const req = rawRequest(base + `/api/sessions/${cards.value.id}`, { method: 'PUT', headers: { Cookie: cookie, 'Content-Type': 'application/json', Expect: '100-continue' } }, response => {
        const chunks = []; response.on('data', chunk => chunks.push(chunk));
        response.on('end', () => resolve({ status: response.statusCode, value: JSON.parse(Buffer.concat(chunks).toString()) }));
      });
      req.on('error', reject); req.on('continue', () => bodyStarted.resolve());
      sendSlow = () => req.end(JSON.stringify({ revision: 1, state: { ...progress, input: 'older' } }));
      req.flushHeaders();
    });
    await bodyStarted.promise;
    const newer = await request(`/api/sessions/${cards.value.id}`, 'PUT', { revision: 1, state: { ...progress, input: 'newer' } }, cookie);
    assert.equal(newer.status, 200);
    sendSlow();
    assert.equal((await slowResult).status, 409);
    assert.equal((await request(`/api/sessions/${cards.value.id}`, 'GET', undefined, cookie)).value.state.input, 'newer');
    const changed = structuredClone(stored.value); changed.decks[0].cards[0].front = 'changed';
    assert.equal((await request('/api/collection', 'PUT', changed, cookie)).status, 200);
    assert.equal((await request(`/api/sessions/${cards.value.id}`, 'GET', undefined, cookie)).value.state.cards.some(card => card.question === 'un'), true);
    assert.equal((await request('/api/users', 'POST', { username: 'learner', password: 'a-second-fixture-password' }, cookie)).status, 201);
    const learner = await request('/api/login', 'POST', { username: 'learner', password: 'a-second-fixture-password' });
    assert.equal((await request('/api/collection', 'GET', undefined, learner.cookie)).value.decks.length, 0);
    assert.equal((await request(`/api/sessions/${cards.value.id}`, 'GET', undefined, learner.cookie)).status, 404);
    assert.equal((await request('/api/users', 'GET', undefined, learner.cookie)).status, 403);
    assert.equal((await request(`/api/sessions/${writing.value.id}`, 'DELETE', { revision: 0 }, learner.cookie)).status, 404);
    assert.equal((await request(`/api/sessions/${writing.value.id}`, 'DELETE', { revision: 0 }, cookie)).status, 200);
    assert.equal((await request(`/api/sessions/${writing.value.id}`, 'GET', undefined, cookie)).status, 404);
    assert.equal((await request('/api/sessions', 'GET', undefined, cookie)).value.length, 1);
    assert.equal((await request('/api/collection', 'GET', undefined, cookie)).value.decks[0].cards.length, 4);
    for (let attempt = 0; attempt < 12; attempt++) await request('/api/login', 'POST', { username: 'admin', password: 'a-wrong-fixture-password' });
    assert.equal((await request('/api/login', 'POST', { username: 'admin', password: 'a-strong-fixture-password' })).status, 429);
    assert.equal((await request('/api/login', 'POST', { username: 'learner', password: 'a-second-fixture-password' })).status, 200);
    const blocked = await fetch(base + '/api/logout', { method: 'POST', headers: { Cookie: cookie, Origin: 'https://other.invalid' } });
    assert.equal(blocked.status, 403);
    const exported = await fetch(base + '/api/export', { headers: { Cookie: cookie } });
    const archive = unzipSync(new Uint8Array(await exported.arrayBuffer()));
    const content = JSON.parse(strFromU8(archive['collection.json']));
    assert.equal(content.decks[0].cards.length, 4);
    assert.equal(content.decks[0].settings, undefined);
    assert.equal(content.password, undefined);
    await app.close(); app = createApp({ dataDir: directory }); await listen();
    assert.equal((await request('/api/collection', 'GET', undefined, cookie)).value.decks.length, 1);
    assert.equal((await request(`/api/sessions/${cards.value.id}`, 'GET', undefined, cookie)).value.state.done.length, 1);
    const latest = (await request('/api/collection', 'GET', undefined, cookie)).value;
    assert.equal((await request('/api/collection', 'PUT', { ...latest, decks: [] }, cookie)).status, 200);
    assert.equal((await request('/api/sessions', 'GET', undefined, cookie)).value.length, 0);
  } finally { await app.close(); await rm(directory, { recursive: true, force: true }); }
});

test('a vocabulary test is graded only at submission and is then removed', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'vokora-exam-'));
  const app = createApp({ dataDir: directory });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  try {
    const setup = await fetch(base + '/api/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'exam', password: 'exam-fixture-password' }) });
    const headers = { 'Content-Type': 'application/json', Cookie: setup.headers.get('set-cookie').split(';')[0] };
    await fetch(base + '/api/collection', { method: 'PUT', headers, body: JSON.stringify({ revision: 0, folders: [], decks: [{ id: 'exam-deck', name: 'Test', parent: null, settings: { ...DEFAULT_SETTINGS, testCount: 2 }, cards: [{ id: 'a', front: 'aller', back: 'gehen, laufen' }, { id: 'b', front: 'la rue', back: 'die Straße' }] }] }) });
    const started = await (await fetch(base + '/api/sessions', { method: 'POST', headers, body: JSON.stringify({ deckIds: ['exam-deck'], mode: 'test' }) })).json();
    const state = started.state;
    state.answers = Object.fromEntries(state.cards.map((card, index) => [index, card.question === 'aller' ? 'gehen laufen' : 'falsch']));
    const result = await (await fetch(base + `/api/sessions/${started.id}/submit`, { method: 'POST', headers, body: JSON.stringify({ revision: 0, state }) })).json();
    assert.equal(result.results.filter(item => item.correct).length, 1);
    assert.equal((await (await fetch(base + '/api/sessions', { headers })).json()).length, 0);
    const tooSmall = await fetch(base + '/api/sessions', { method: 'POST', headers, body: JSON.stringify({ deckIds: ['exam-deck'], mode: 'choice' }) });
    assert.equal(tooSmall.status, 400);
  } finally { await app.close(); await rm(directory, { recursive: true, force: true }); }
});

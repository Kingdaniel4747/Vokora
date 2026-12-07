import { createSession, isCorrect } from '../shared/learning.js';
import { mergeCollections } from '../shared/merge.js';

const empty = () => ({ schema: 1, sessions: [], flows: [], outbox: {} });
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const changed = message => Object.assign(new Error(message), { status: 409 });

// All calls are serialized by the browser adapter (also across tabs).
export function createOfflineClient({ network, store, announce = () => {}, clearDrafts = () => {}, uuid = () => crypto.randomUUID(), clock = Date.now }) {
  let state, lastSync = 0, offline = false, conflict = null, boundOwner = null;
  const load = async () => { state = { ...empty(), ...await store.read() }; if (state.schema !== 1) throw new Error('Der Offline-Speicher gehört zu einer neueren App-Version. Bitte aktualisieren.'); };
  const pendingCount = () => Object.keys(state.outbox).length + (state.collectionBase ? 1 : 0);
  function status() { announce({ offline, storageError:Boolean(store.unavailable), pending: pendingCount(), conflict, prepared: Boolean(state.boot?.user && state.collection && state.loadedFlows && state.loadedSessions) }); }
  async function persist(safelyCleared = false) {
    try{await store.write(state);}catch(error){status();if(!error.storage||offline&&!safelyCleared)throw error;}
    status();
  }
  function setSession(record) { state.sessions = [record, ...state.sessions.filter(item => item.id !== record.id)]; }
  function assertOwner() {
    if(boundOwner && boundOwner!==state.boot?.user?.id) throw Object.assign(new Error('Das Konto wurde in einem anderen Fenster gewechselt. Bitte neu laden.'),{status:401});
  }
  async function acceptUser(boot) {
    if (boot.user && state.owner && state.owner !== boot.user.id) { await store.clear?.(); clearDrafts(state.owner); state = empty(); }
    state.boot = boot;
    if (boot.user) state.owner = boot.user.id;
    boundOwner = boot.user?.id || null;
    lastSync = 0; await persist();
  }
  async function remote(path, options) {
    try { const value = await network(path, { ...options, headers: { ...options?.headers, ...(!['/bootstrap','/login','/setup'].includes(path) && state.owner ? {'X-Vokora-User':state.owner} : {}) } }); offline = false; return value; }
    catch (error) { if (error.network) offline = true; if (error.status === 401) { state.boot = { setupRequired: false, user: null }; await persist(); } throw error; }
  }
  async function sync() {
    if (!state.boot?.user || conflict) return;
    const boot = await remote('/bootstrap');
    if (boot.user?.id !== state.owner) { await acceptUser(boot); throw Object.assign(new Error('Das Konto wurde gewechselt. Bitte neu anmelden.'),{status:401}); }
    state.boot = boot;
    const versions = list => Object.fromEntries(list.filter(item => !state.outbox[item.id]?.localNew).map(item => [item.id, item.revision]));
    const delta = await remote('/sync', { method: 'POST', body: { collectionRevision: state.collection?.revision, flows: versions(state.flows), sessions: versions(state.sessions) } });
    if (delta.collection) {
      if (state.collectionBase) {
        const merged = mergeCollections(state.collectionBase, state.collection, delta.collection);
        if (merged.conflicts.length) { conflict = { kind: 'collection', paths: merged.conflicts, base: state.collectionBase, local: state.collection, remote: delta.collection }; status(); return; }
        state.collection = merged.value;
        state.collectionBase = delta.collection;
      } else state.collection = delta.collection;
    }
    if (state.collectionBase) {
      try {
        state.collection = await remote('/collection', { method: 'PUT', body: state.collection });
        delete state.collectionBase;
      } catch (error) {
        if (error.status === 409) { lastSync = 0; return; }
        // A structural collision (e.g. two equal names) is also a reviewable conflict.
        if (error.status === 400) { conflict = { kind: 'collection', structural:true, paths: [error.message], base: state.collectionBase, local: state.collection, remote: delta.collection || state.collectionBase }; status(); return; }
        throw error;
      }
    }
    state.flows = [...delta.flows.changed, ...state.flows.filter(item => !delta.flows.removed.includes(item.id) && !delta.flows.changed.some(next => next.id === item.id))];
    for (const id of delta.sessions.removed) if (!state.outbox[id]) state.sessions = state.sessions.filter(item => item.id !== id);
    for (const record of delta.sessions.changed) if (!state.outbox[record.id]) setSession(record);
    for (const [id, entry] of Object.entries(state.outbox)) {
      try {
        let value;
        if (entry.localNew) value = await remote('/offline/sessions', { method: 'POST', body: { ...entry.record, revision: entry.baseRevision ?? 0, replaceId: entry.replaceId, replaceRevision: entry.replaceRevision } });
        else if (entry.deleted) { await remote('/sessions/' + id, { method: 'DELETE', body: { revision: entry.baseRevision ?? entry.record.revision } }); }
        else value = await remote('/sessions/' + id, { method: 'PUT', body: { revision: entry.baseRevision ?? entry.record.revision, state: entry.record.state } });
        if (value) setSession(value);
        delete state.outbox[id];
      } catch (error) {
        if (error.status === 404 && entry.deleted) { delete state.outbox[id]; continue; }
        if (error.status === 409 && !entry.deleted && equal(error.current?.state, entry.record.state)) { setSession(error.current); delete state.outbox[id]; continue; }
        if ([404, 409, 410].includes(error.status)) { conflict = { kind: 'session', id, local: entry.record, remote: error.current || null, deleted: entry.deleted, localNew: entry.localNew, message: error.message }; break; }
        throw error;
      }
    }
    state.loadedFlows = true; state.loadedSessions = true; lastSync = clock(); await persist();
  }
  function cached(path) {
    if (path === '/bootstrap' && !state.pendingLogout && state.boot?.user) return state.boot;
    if (!state.boot?.user) return undefined;
    if (path === '/collection') return state.collection;
    if (path === '/flows' && state.loadedFlows) return state.flows;
    if (path === '/sessions' && state.loadedSessions) return state.sessions;
    const match = path.match(/^\/sessions\/([a-zA-Z0-9-]+)$/);
    if (match) return state.sessions.find(item => item.id === match[1]);
  }
  async function local(path, options) {
    if(store.unavailable)throw new Error('Der lokale Speicher ist nicht verfügbar. Bitte Verbindung herstellen, bevor du weiterlernst.');
    if (!state.boot?.user || !state.collection) throw new Error('Diese Inhalte wurden noch nicht für offline vorbereitet.');
    const body = options.body, method = options.method || 'GET';
    if (path === '/collection' && method === 'PUT') {
      if (body.revision !== state.collection.revision) throw changed('Die lokale Sammlung wurde geändert. Bitte neu laden.');
      state.collectionBase ||= structuredClone(state.collection);
      state.collection = { ...structuredClone(body), revision: state.collection.revision < 0 ? state.collection.revision - 1 : -1 };
      if(conflict?.kind==='collection') conflict.local=state.collection;
      await persist(); return state.collection;
    }
    if (path === '/sessions' && method === 'POST') {
      const source = body.flowId ? state.flows.find(item => item.id === body.flowId) : null;
      const ids = [...new Set(body.deckIds || [])].sort();
      const decks = ids.map(id => state.collection.decks.find(item => item.id === id));
      if (body.flowId && !source || !body.flowId && (!ids.length || decks.some(item => !item))) throw new Error('Die Quelle ist offline nicht vorhanden.');
      const existing = state.sessions.find(item => item.state.mode === body.mode && (body.flowId ? item.state.source.flowId === body.flowId : !item.state.source.flowId && equal(item.state.source.deckIds, ids)));
      if (existing && !body.restart) return existing;
      if (existing && body.restart) throw new Error('Eine vorbereitete Runde kann offline fortgesetzt werden. Neustart braucht Verbindung.');
      if (source && !['cards', 'write', 'choice'].includes(body.mode)) throw new Error('Ungültiger Flow-Lernmodus.');
      const stateValue = createSession(source ? source.cards : decks.flatMap(deck => deck.cards.map(card => ({ ...card, id: deck.id + ':' + card.id }))), body.mode, source?.settings || (decks.length === 1 ? decks[0].settings : state.boot.user.preferences), source ? { deckIds: [], flowId: source.id, flowVersion: source.version, title: source.name } : { deckIds: ids, title: decks.length === 1 ? decks[0].name : ids.length + ' Kartensätze' });
      const record = { id: body.requestId || uuid(), revision: 0, updated: clock(), state: stateValue };
      state.outbox[record.id] = { localNew: true, record }; setSession(record);
      await persist(); return record;
    }
    const match = path.match(/^\/sessions\/([a-zA-Z0-9-]+)(\/submit)?$/);
    if (match) {
      const record = state.sessions.find(item => item.id === match[1]);
      if (!record) throw new Error('Diese Runde wurde nicht für offline vorbereitet.');
      if (body?.revision !== record.revision) throw Object.assign(changed('Diese Runde wurde auf diesem Gerät geändert.'), { current: record });
      if (method === 'PUT') {
        const next = { ...record, revision: record.revision < 0 ? record.revision - 1 : -1, state: structuredClone(body.state), updated: clock() };
        state.outbox[record.id] = { ...state.outbox[record.id], baseRevision: state.outbox[record.id]?.baseRevision ?? record.revision, record: next }; setSession(next); if(conflict?.kind==='session'&&conflict.id===record.id) conflict.local=next; await persist(); return next;
      }
      if (method === 'DELETE' || method === 'POST' && match[2]) {
        if (method === 'POST' && record.state.mode !== 'test') throw new Error('Nur Vokabeltests können abgegeben werden.');
        state.outbox[record.id] = { record, baseRevision: state.outbox[record.id]?.localNew ? 0 : state.outbox[record.id]?.baseRevision ?? record.revision, deleted: true };
        state.sessions = state.sessions.filter(item => item.id !== record.id); await persist();
        return method === 'DELETE' ? { ok: true } : { title: record.state.source.title, results: record.state.cards.map((card, index) => ({ ...card, given: body.state.answers[index] || '', correct: isCorrect(body.state.answers[index] || '', card.answer, record.state.settings) })) };
      }
    }
    throw new Error('Diese Aktion braucht eine Verbindung zum Server.');
  }
  async function call(path, options = {}) {
    await load(); const method = options.method || 'GET';
    if(!['/bootstrap','/login','/setup'].includes(path)) assertOwner();
    if(path==='/sessions' && method==='POST') options={...options,body:{...options.body,requestId:options.body?.requestId||uuid()}};
    if (state.pendingLogout) {
      try { await remote('/logout', { method: 'POST' }); delete state.pendingLogout; await persist(); }
      catch (error) { if (!error.network && error.status !== 401) throw error; if (error.network) { if (path === '/bootstrap') return { setupRequired: false, user: null }; throw error; } delete state.pendingLogout; }
    }
    if (path === '/logout') {
      let pendingLogout = false;
      try { await remote(path, options); } catch (error) { if (!error.network && error.status !== 401) throw error; pendingLogout = Boolean(error.network); }
      await store.clear?.(); clearDrafts(state.owner); state = { ...empty(), pendingLogout }; conflict = null; boundOwner=null; await persist(true); return { ok: true };
    }
    if (path === '/bootstrap' || path === '/login' || path === '/setup') {
      try { const value = await remote(path, options); await acceptUser(path === '/bootstrap' ? value : { setupRequired: false, user: value.user }); return value; }
      catch (error) { if (error.network && path === '/bootstrap') { const value = cached(path); if (value) { status(); return value; } } throw error; }
    }
    try {
      const pendingId=path.split('/')[2],before=state.outbox[pendingId],beforeCollection=state.collectionBase ? structuredClone(state.collection) : null;
      if (state.boot?.user && state.collection && (pendingCount() || clock() - lastSync > 2000)) await sync();
      if(before&&!state.outbox[pendingId]&&!conflict&&options.body&&options.body.revision===before.record.revision){
        const synced=state.sessions.find(item=>item.id===pendingId);
        if(synced) options={...options,body:{...options.body,revision:synced.revision}};
      }
      if(path==='/collection'&&method==='PUT'&&beforeCollection&&!state.collectionBase&&!conflict&&options.body.revision===beforeCollection.revision){
        const merged=mergeCollections(beforeCollection,options.body,state.collection);
        if(merged.conflicts.length){conflict={kind:'collection',paths:merged.conflicts,base:beforeCollection,local:options.body,remote:state.collection};state.collectionBase=beforeCollection;state.collection=structuredClone(options.body);status();}
        else options={...options,body:merged.value};
      }
      if (conflict) {
        if(method==='PUT' && (path==='/collection'||/^\/sessions\/[^/]+$/.test(path))) return local(path,options);
        if (method === 'GET') { const value = cached(path); if (value !== undefined) return structuredClone(value); }
        throw changed('Zwei unterschiedliche Stände. Bitte zuerst die Synchronisierung klären.');
      }
      if (method === 'GET' && lastSync && ['/collection', '/flows', '/sessions'].includes(path)) {
        const value = cached(path); if (value !== undefined) return structuredClone(value);
      }
      const result = await remote(path, options);
      if (path === '/collection') state.collection = result;
      else if (path === '/flows' && method === 'GET') { state.flows = result; state.loadedFlows = true; }
      else if (path === '/sessions' && method === 'GET') { state.sessions = result; state.loadedSessions = true; }
      else if (path === '/sessions' && method === 'POST') setSession(result);
      else if (/^\/sessions\/[^/]+$/.test(path) && method !== 'DELETE') setSession(result);
      else if (/^\/sessions\/[^/]+(?:\/submit)?$/.test(path) && ['DELETE', 'POST'].includes(method)) state.sessions = state.sessions.filter(item => item.id !== path.split('/')[2]);
      if (path.startsWith('/flows') && method !== 'GET' || path === '/restore') lastSync = 0;
      await persist(); return result;
    } catch (error) {
      if (!error.network) throw error;
      if (method === 'GET') { const value = cached(path); if (value !== undefined) { status(); return structuredClone(value); } }
      return local(path, options);
    }
  }
  async function resolve(choice) {
    await load(); assertOwner(); if (!conflict) return;
    if (conflict.kind === 'collection') {
      const merged = conflict.structural ? {value:{...(choice==='remote'?conflict.remote:conflict.local),revision:conflict.remote.revision}} : mergeCollections(conflict.base, conflict.local, conflict.remote, choice);
      try { state.collection = await remote('/collection', { method: 'PUT', body: merged.value }); delete state.collectionBase; }
      catch(error){
        if(error.status===409){conflict.remote=await remote('/collection');conflict.paths=mergeCollections(conflict.base,conflict.local,conflict.remote).conflicts;status();throw changed('Der Serverstand wurde erneut geändert. Bitte vergleiche die Stände nochmal.');}
        if(error.status===400){conflict.structural=true;conflict.paths=[error.message];status();throw changed('Die gemeinsame Ordnerstruktur ist ungültig. Bitte wähle eine vollständige Fassung.');}
        throw error;
      }
    } else {
      const entry = state.outbox[conflict.id];
      if(!entry){conflict=null;await persist();return;}
      if (choice === 'remote') { delete state.outbox[conflict.id]; state.sessions = state.sessions.filter(item => item.id !== conflict.id); if (conflict.remote) setSession(conflict.remote); }
      else if (conflict.remote) {
        if (entry.localNew) { entry.replaceId = conflict.remote.id; entry.replaceRevision = conflict.remote.revision; }
        else { entry.baseRevision = conflict.remote.revision; entry.record.revision = conflict.remote.revision; }
      } else throw new Error('Die Quelle wurde entfernt oder erneuert. Exportiere den lokalen Stand und übernimm dann den Serverstand.');
    }
    conflict = null; await persist(); lastSync = 0; await sync();
  }
  return { call, resolve, async synchronize() { await load(); assertOwner(); await sync(); } };
}

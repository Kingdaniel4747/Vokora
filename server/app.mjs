import { createServer } from 'node:http';
import { randomBytes, randomUUID, createHash, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { zipSync, strToU8 } from 'fflate';
import { openStore } from './store.mjs';
import { createFlows, flowConfig } from './flows.mjs';
import { createBackups } from './backups.mjs';
import { synchronizeSession } from './offline.mjs';
import { readAnkiPackage } from './anki.mjs';
import { fail, credentials, collection, sessionProgress, settings } from './validation.mjs';
import { DEFAULT_SETTINGS, createSession, isCorrect } from '../shared/learning.js';

const scrypt = promisify(scryptCallback);
const digest = value => createHash('sha256').update(value).digest('hex');
const json = (res, status, value, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(value));
};
async function passwordHash(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${Buffer.from(await scrypt(password, salt, 64)).toString('hex')}`;
}
async function passwordMatches(password, stored) {
  const [salt, hash] = (stored || `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');
  return timingSafeEqual(Buffer.from(await scrypt(password, salt, 64)), Buffer.from(hash, 'hex'));
}
async function readJson(req) {
  let size = 0; const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8 * 1024 * 1024) fail('Die Anfrage ist zu groß. Bitte kleinere Kartensätze importieren.', 413);
    chunks.push(chunk);
  }
  if (!size) return {};
  if (!req.headers['content-type']?.startsWith('application/json')) fail('JSON als Inhaltstyp erforderlich.', 415);
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || Array.isArray(value) || typeof value !== 'object') fail('Die übertragenen Daten müssen ein JSON-Objekt sein.');
    return value;
  } catch (error) { if (error.status) throw error; fail('Die übertragenen Daten sind kein gültiges JSON.'); }
}

async function readBytes(req, limit) {
  if (req.headers['content-type'] !== 'application/octet-stream') fail('Datei als Inhaltstyp erforderlich.', 415);
  let size = 0; const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) fail('Die Datei ist zu groß.', 413);
    chunks.push(chunk);
  }
  return new Uint8Array(Buffer.concat(chunks));
}

export function createApp({ dataDir, publicDir = resolve('dist'), backupDir = resolve(dataDir, '../backups'), clock = Date.now }) {
  const db = openStore(dataDir);
  const attempts = new Map();
  const userView = user => ({ id: user.id, username: user.username, admin: Boolean(user.admin), preferences: { ...DEFAULT_SETTINGS, ...JSON.parse(user.preferences) } });
  function authenticate(req) {
    const token = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith('vokora_session='))?.slice(15);
    return token ? db.prepare('SELECT users.* FROM auth JOIN users ON users.id=auth.user_id WHERE auth.token=? AND auth.expires>?').get(digest(token), Date.now()) : undefined;
  }
  function login(req, res, user) {
    const token = randomBytes(32).toString('hex');
    db.prepare('DELETE FROM auth WHERE expires<?').run(Date.now());
    db.prepare('INSERT INTO auth(token,user_id,expires) VALUES (?,?,?)').run(digest(token), user.id, Date.now() + 30 * 86400000);
    const secure = req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https';
    json(res, 200, { user: userView(user) }, { 'Set-Cookie': `vokora_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000${secure ? '; Secure' : ''}` });
  }
  function readCollection(user) {
    const row = db.prepare('SELECT * FROM collections WHERE user_id=?').get(user.id);
    return { revision: row.revision, ...JSON.parse(row.content) };
  }
  const flows = createFlows(db,readCollection,clock);
  const backups = createBackups(db,backupDir,clock);
  const timer = setInterval(() => { try { flows.tick(); backups.tick(); } catch(error) { console.error('Flow-Erneuerung:',error.message); } },30000);
  timer.unref();
  try { flows.tick(); backups.tick(); } catch(error) { console.error('Zeitplan:',error.message); }
  const sessionView = row => ({ id: row.id, revision: row.revision, updated: row.updated, state: JSON.parse(row.content) });
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname;
      const method = req.method;
      if(path.startsWith('/api/') && req.headers['x-vokora-api'] && req.headers['x-vokora-api']!=='1') fail('Bitte aktualisiere die App vor der Synchronisierung.',426);
      if (path === '/api/health') return json(res, 200, { ok: true, version: '0.2.2' });
      if (!path.startsWith('/api/')) {
        if (method !== 'GET' && method !== 'HEAD') fail('Nicht gefunden.', 404);
        const relative = decodeURIComponent(path).replace(/^\/+/, '');
        let file = resolve(publicDir, relative || 'index.html');
        if (!file.startsWith(resolve(publicDir) + sep) && file !== resolve(publicDir, 'index.html')) fail('Nicht gefunden.', 404);
        const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
        let bytes;
        try { bytes = await readFile(file); }
        catch { if (extname(file)) fail('Nicht gefunden.', 404); file = resolve(publicDir, 'index.html'); bytes = await readFile(file); }
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' });
        return res.end(method === 'HEAD' ? undefined : bytes);
      }
      if (!['GET', 'HEAD'].includes(method)) {
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) fail('Diese Anfrage stammt nicht von dieser Vokora-Instanz.', 403);
        if (req.headers['sec-fetch-site'] === 'cross-site') fail('Diese Anfrage wurde blockiert.', 403);
      }
      if (method === 'GET' && path === '/api/bootstrap') return json(res, 200, { setupRequired: !db.prepare('SELECT 1 FROM users LIMIT 1').get(), user: authenticate(req) ? userView(authenticate(req)) : null });
      if (method === 'POST' && ['/api/setup', '/api/login'].includes(path)) {
        const body = credentials(await readJson(req));
        const key = `${req.socket.remoteAddress || 'local'}:${body.username}`;
        const window = attempts.get(key);
        if (window && window.until > Date.now() && window.count >= 12) fail('Zu viele Anmeldeversuche. Bitte in 15 Minuten erneut versuchen.', 429);
        if (!window || window.until <= Date.now()) attempts.set(key, { count: 1, until: Date.now() + 900000 });
        else window.count++;
        if (attempts.size > 10000) for (const [address, entry] of attempts) if (entry.until <= Date.now()) attempts.delete(address);
        if (path === '/api/setup') {
          const hash = await passwordHash(body.password);
          db.exec('BEGIN IMMEDIATE');
          let user;
          try {
            if (db.prepare('SELECT 1 FROM users LIMIT 1').get()) fail('Die Einrichtung ist bereits abgeschlossen.', 409);
            user = { id: randomUUID(), username: body.username, password: hash, admin: 1, preferences: '{}' };
            db.prepare('INSERT INTO users(id,username,password,admin) VALUES (?,?,?,1)').run(user.id, user.username, hash);
            db.prepare('INSERT INTO collections(user_id,content) VALUES (?,?)').run(user.id, JSON.stringify({ folders: [], decks: [] }));
            db.exec('COMMIT');
          } catch (error) { db.exec('ROLLBACK'); throw error; }
          attempts.delete(key); return login(req, res, user);
        }
        const user = db.prepare('SELECT * FROM users WHERE username=?').get(body.username);
        if (!(await passwordMatches(body.password, user?.password)) || !user) fail('Benutzername oder Passwort stimmen nicht.', 401);
        attempts.delete(key); return login(req, res, user);
      }
      const user = authenticate(req);
      if (!user) fail('Bitte melde dich an.', 401);
      if(req.headers['x-vokora-user'] && req.headers['x-vokora-user']!==user.id) fail('Das Konto wurde gewechselt. Bitte neu anmelden.',401);
      if (method === 'POST' && path === '/api/logout') {
        const token = req.headers.cookie?.match(/(?:^|;\s*)vokora_session=([^;]+)/)?.[1];
        if (token) db.prepare('DELETE FROM auth WHERE token=?').run(digest(token));
        return json(res, 200, { ok: true }, { 'Set-Cookie': 'vokora_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
      }
      if (method === 'PUT' && path === '/api/preferences') {
        const value = settings(await readJson(req));
        db.prepare('UPDATE users SET preferences=? WHERE id=?').run(JSON.stringify(value), user.id);
        return json(res, 200, { ...userView(user), preferences: value });
      }
      if(path==='/api/sync' && method==='POST') {
        const body=await readJson(req);flows.tick();
        const previousFlows=body.flows||{},previousSessions=body.sessions||{};
        if(!previousFlows||!previousSessions||Array.isArray(previousFlows)||Array.isArray(previousSessions)||typeof previousFlows!=='object'||typeof previousSessions!=='object')fail('Ungültiger Synchronisierungsstand.');
        const currentFlows=db.prepare('SELECT * FROM flows WHERE user_id=?').all(user.id),currentSessions=db.prepare('SELECT * FROM sessions WHERE user_id=?').all(user.id);
        const delta=(rows,previous,view)=>({changed:rows.filter(row=>previous[row.id]!==row.revision).map(view),removed:Object.keys(previous).filter(id=>!rows.some(row=>row.id===id))});
        const value=readCollection(user);
        return json(res,200,{api:1,...(value.revision!==body.collectionRevision?{collection:value}:{}),flows:delta(currentFlows,previousFlows,flows.view),sessions:delta(currentSessions,previousSessions,sessionView)});
      }
      if(path==='/api/offline/sessions' && method==='POST') {
        const body=await readJson(req);flows.tick();
        return json(res,200,synchronizeSession(db,user,body,readCollection,flows,clock));
      }
      if(path.startsWith('/api/backups') || path.startsWith('/api/restore')) {
        if(!user.admin) fail('Diese Funktion ist dem Admin vorbehalten.',403);
        if(path==='/api/backups'&&method==='GET') return json(res,200,backups.read());
        if(path==='/api/backups'&&method==='PUT') return json(res,200,backups.configure(await readJson(req)));
        if(path==='/api/backups'&&method==='POST') {const result=backups.save();return json(res,result.lastSuccess&& !result.error?201:500,result);}
        if(method==='POST'&&path==='/api/restore/preview') return json(res,200,backups.preview((await readJson(req)).archive));
        if(method==='POST'&&path==='/api/restore') {const body=await readJson(req);return json(res,200,backups.restore(body.archive,body.token));}
      }
      if(path.startsWith('/api/flows') || path.startsWith('/api/sessions')) flows.tick();
      if(path === '/api/flows') {
        if(method==='GET') return json(res,200,db.prepare('SELECT * FROM flows WHERE user_id=?').all(user.id).map(flows.view));
        if(method==='POST') {
          const value=flowConfig(await readJson(req)),id=randomUUID();
          if(db.prepare('SELECT COUNT(*) AS n FROM flows WHERE user_id=?').get(user.id).n>=100) fail('Höchstens 100 Flows pro Konto.');
          db.prepare('INSERT INTO flows(id,user_id,content) VALUES (?,?,?)').run(id,user.id,JSON.stringify(value));
          return json(res,201,flows.renew(db.prepare('SELECT * FROM flows WHERE id=?').get(id)));
        }
      }
      const flowMatch=path.match(/^\/api\/flows\/([a-zA-Z0-9-]+)(\/renew)?$/);
      if(flowMatch) {
        const body=await readJson(req),row=db.prepare('SELECT * FROM flows WHERE id=? AND user_id=?').get(flowMatch[1],user.id);
        if(!row) fail('Flow nicht gefunden.',404);
        if(body.revision!==row.revision) fail('Der Flow wurde geändert. Bitte neu laden.',409);
        if(method==='POST'&&flowMatch[2])return json(res,200,flows.renew(row));
        if(method==='PUT'&&!flowMatch[2])return json(res,200,flows.renew(row,flowConfig(body)));
        if(method==='DELETE'&&!flowMatch[2]) {
          db.exec('BEGIN IMMEDIATE');
          try{for(const s of db.prepare('SELECT id,content FROM sessions WHERE user_id=?').all(user.id))if(JSON.parse(s.content).source.flowId===row.id)db.prepare('DELETE FROM sessions WHERE id=?').run(s.id);db.prepare('DELETE FROM flows WHERE id=?').run(row.id);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
          return json(res,200,{ok:true});
        }
      }
      if (method === 'POST' && path === '/api/import/anki') return json(res, 200, readAnkiPackage(await readBytes(req, 200 * 1024 * 1024)));
      if (method === 'GET' && path === '/api/collection') return json(res, 200, readCollection(user));
      if (method === 'PUT' && path === '/api/collection') {
        const body = await readJson(req), value = collection(body);
        db.exec('BEGIN IMMEDIATE');
        try {
          const previous = readCollection(user);
          if (previous.revision !== body.revision) fail('Die Sammlung wurde auf einem anderen Gerät geändert. Deine Eingaben bleiben erhalten. Lade den aktuellen Stand, bevor du erneut speicherst.', 409);
          db.prepare('UPDATE collections SET content=?,revision=revision+1 WHERE user_id=?').run(JSON.stringify(value), user.id);
          const removed = previous.decks.filter(deck => !value.decks.some(item => item.id === deck.id)).map(deck => deck.id);
          if (removed.length) for (const row of db.prepare('SELECT * FROM sessions WHERE user_id=?').all(user.id)) {
            if (JSON.parse(row.content).source.deckIds.some(id => removed.includes(id))) db.prepare('DELETE FROM sessions WHERE id=?').run(row.id);
          }
          db.exec('COMMIT');
          return json(res, 200, { ...value, revision: previous.revision + 1 });
        } catch (error) { db.exec('ROLLBACK'); throw error; }
      }
      if (method === 'GET' && path === '/api/export') {
        const value = readCollection(user);
        const entries = {};
        // IDs in paths preserve hierarchy without interpreting user-supplied names as filesystem paths.
        entries['collection.json'] = strToU8(JSON.stringify({ format: 'vokora', version: 1, username: user.username, folders: value.folders, decks: value.decks.map(({ settings: ignored, ...deck }) => deck) }, null, 2));
        const bytes = zipSync(entries);
        res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="vokora-sammlung.zip"', 'Cache-Control': 'no-store' });
        return res.end(bytes);
      }
      if (method === 'GET' && path === '/api/sessions') return json(res, 200, db.prepare('SELECT * FROM sessions WHERE user_id=? ORDER BY updated DESC').all(user.id).map(sessionView));
      if (method === 'POST' && path === '/api/sessions') {
        const body = await readJson(req), value = readCollection(user);
        if(body.requestId && (typeof body.requestId!=='string'|| !/^[a-f0-9-]{36}$/.test(body.requestId))) fail('Ungültige Rundenkennung.');
        const requested=body.requestId ? db.prepare('SELECT * FROM sessions WHERE id=?').get(body.requestId) : null;
        const idempotent=scope=>{if(!requested)return null;if(requested.user_id!==user.id||requested.scope!==scope)fail('Diese Rundenkennung ist bereits vergeben.',409);return sessionView(requested);};
        if(body.flowId) {
          if(!['cards','write','choice'].includes(body.mode))fail('Ungültiger Flow-Lernmodus.');
          const row=db.prepare('SELECT * FROM flows WHERE id=? AND user_id=?').get(body.flowId,user.id);
          if(!row)fail('Flow nicht gefunden.',404);
          const flow=flows.view(row); if(!flow.cards.length)fail(flow.error||'Keine Karten.');
          const scope=JSON.stringify(['flow',flow.id,flow.version,body.mode]);
          if(requested)return json(res,200,idempotent(scope));
          const old=db.prepare('SELECT * FROM sessions WHERE user_id=? AND scope=?').get(user.id,scope);
          if(old&&!body.restart)return json(res,200,sessionView(old));
          let state;try{state=createSession(flow.cards,body.mode,flow.settings,{deckIds:[],flowId:flow.id,flowVersion:flow.version,title:flow.name});}catch(e){fail(e.message);}
          if(old)db.prepare('DELETE FROM sessions WHERE id=?').run(old.id);
          const id=body.requestId || randomUUID(),updated=clock();db.prepare('INSERT INTO sessions(id,user_id,scope,content,updated) VALUES (?,?,?,?,?)').run(id,user.id,scope,JSON.stringify(state),updated);
          return json(res,201,{id,revision:0,updated,state});
        }
        if (!Array.isArray(body.deckIds) || !body.deckIds.length || body.deckIds.length > 2000 || body.deckIds.some(id => typeof id !== 'string')) fail('Wähle 1 bis 2.000 Kartensätze.');
        const ids = [...new Set(body.deckIds)].sort();
        const decks = ids.map(id => value.decks.find(deck => deck.id === id));
        if (decks.some(deck => !deck)) fail('Ein gewählter Kartensatz existiert nicht mehr.', 404);
        const scope = JSON.stringify([ids, body.mode]);
        if(requested)return json(res,200,idempotent(scope));
        const existing = db.prepare('SELECT * FROM sessions WHERE user_id=? AND scope=?').get(user.id, scope);
        if (existing && !body.restart) return json(res, 200, sessionView(existing));
        const preferences = settings(body.settings || (decks.length === 1 ? decks[0].settings : userView(user).preferences));
        let state;
        try { state = createSession(decks.flatMap(deck => deck.cards.map(card => ({ ...card, id: `${deck.id}:${card.id}` }))), body.mode, preferences, { deckIds: ids, title: decks.length === 1 ? decks[0].name : `${decks.length} Kartensätze` }); }
        catch (error) { fail(error.message); }
        const id = body.requestId || randomUUID(), updated = Date.now();
        if (existing) db.prepare('DELETE FROM sessions WHERE id=?').run(existing.id);
        db.prepare('INSERT INTO sessions(id,user_id,scope,content,updated) VALUES (?,?,?,?,?)').run(id, user.id, scope, JSON.stringify(state), updated);
        return json(res, 201, { id, revision: 0, updated, state });
      }
      const match = path.match(/^\/api\/sessions\/([a-zA-Z0-9-]+)(\/submit)?$/);
      if (match) {
        const row = db.prepare('SELECT * FROM sessions WHERE id=? AND user_id=?').get(match[1], user.id);
        if (!row) fail('Diese Sitzung ist nicht mehr vorhanden.', 404);
        if (method === 'GET' && !match[2]) return json(res, 200, sessionView(row));
        if (method === 'DELETE' && !match[2]) {
          const body = await readJson(req);
          const current = db.prepare('SELECT * FROM sessions WHERE id=? AND user_id=?').get(row.id, user.id);
          if (!current) fail('Diese Sitzung ist nicht mehr vorhanden.', 404);
          if (body.revision !== current.revision) return json(res, 409, { error: 'Diese Sitzung wurde auf einem anderen Gerät fortgesetzt.', current: sessionView(current) });
          db.prepare('DELETE FROM sessions WHERE id=? AND user_id=?').run(row.id, user.id);
          return json(res, 200, { ok: true });
        }
        if (method === 'PUT' || (method === 'POST' && match[2])) {
          const body = await readJson(req);
          const current = db.prepare('SELECT * FROM sessions WHERE id=? AND user_id=?').get(row.id, user.id);
          if (!current) fail('Diese Sitzung ist nicht mehr vorhanden.', 404);
          if (body.revision !== current.revision) return json(res, 409, { error: 'Diese Sitzung wurde auf einem anderen Gerät fortgesetzt.', current: sessionView(current) });
          const state = sessionProgress(body, JSON.parse(current.content));
          if (match[2]) {
            if (state.mode !== 'test') fail('Nur Vokabeltests können abgegeben werden.');
            const results = state.cards.map((card, index) => ({ ...card, given: state.answers[index] || '', correct: isCorrect(state.answers[index] || '', card.answer, state.settings) }));
            db.prepare('DELETE FROM sessions WHERE id=? AND user_id=?').run(row.id, user.id);
            return json(res, 200, { results, title: state.source.title });
          }
          const updated = Date.now();
          db.prepare('UPDATE sessions SET content=?,revision=revision+1,updated=? WHERE id=?').run(JSON.stringify(state), updated, row.id);
          return json(res, 200, { id: row.id, revision: current.revision + 1, updated, state });
        }
      }
      if (path === '/api/users') {
        if (!user.admin) fail('Diese Funktion ist dem Admin vorbehalten.', 403);
        if (method === 'GET') return json(res, 200, db.prepare('SELECT id,username,admin FROM users ORDER BY username').all());
        if (method === 'POST') {
          const value = credentials(await readJson(req));
          const hash = await passwordHash(value.password), id = randomUUID();
          db.exec('BEGIN IMMEDIATE');
          try {
            if (db.prepare('SELECT 1 FROM users WHERE username=?').get(value.username)) fail('Dieser Benutzername ist bereits vergeben.', 409);
            db.prepare('INSERT INTO users(id,username,password) VALUES (?,?,?)').run(id, value.username, hash);
            db.prepare('INSERT INTO collections(user_id,content) VALUES (?,?)').run(id, JSON.stringify({ folders: [], decks: [] }));
            db.exec('COMMIT');
          } catch (error) { db.exec('ROLLBACK'); throw error; }
          return json(res, 201, { id, username: value.username, admin: false });
        }
      }
      const account = path.match(/^\/api\/users\/([a-zA-Z0-9-]+)$/);
      if (account) {
        if (!user.admin) fail('Diese Funktion ist dem Admin vorbehalten.', 403);
        const target = db.prepare('SELECT * FROM users WHERE id=?').get(account[1]);
        if (!target) fail('Dieses Konto existiert nicht mehr.', 404);
        if (target.id === user.id) fail('Das eigene Admin-Konto kann hier nicht geändert oder gelöscht werden.');
        if (method === 'DELETE') { db.prepare('DELETE FROM users WHERE id=?').run(target.id); return json(res, 200, { ok: true }); }
        if (method === 'PUT') {
          const value = credentials({ username: target.username, ...await readJson(req) });
          const hash = await passwordHash(value.password);
          db.prepare('UPDATE users SET password=? WHERE id=?').run(hash, target.id);
          db.prepare('DELETE FROM auth WHERE user_id=?').run(target.id);
          return json(res, 200, { ok: true });
        }
      }
      fail('Nicht gefunden.', 404);
    } catch (error) {
      if (res.headersSent) { res.end(); return; }
      if (!error.status) console.error(error);
      json(res, error.status || 500, { error: error.status ? error.message : 'Etwas ist schiefgegangen. Deine Eingaben bleiben erhalten. Bitte versuche es erneut.', ...(error.current ? {current:error.current} : {}) });
    }
  });
  return { server, close: async () => { clearInterval(timer); await new Promise(resolve => server.close(resolve)); db.close(); } };
}

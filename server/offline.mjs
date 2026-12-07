import { fail, settings, sessionProgress, text } from './validation.mjs';
import { MODES } from '../shared/learning.js';

export function synchronizeSession(db, user, body, readCollection, flows, clock) {
  if (!body || typeof body.id !== 'string' || !/^[a-f0-9-]{36}$/.test(body.id)) fail('Ungültige Offline-Runde.');
  const state = body.state;
  if (!state || !MODES.includes(state.mode) || !Array.isArray(state.cards) || !state.cards.length || state.cards.length > 50000) fail('Ungültige Offline-Karten.');
  const preferences = settings(state.settings), ids = new Set();
  const cards = state.cards.map(card => {
    if (!card || typeof card.id !== 'string' || card.id.length > 181 || ids.has(card.id)) fail('Ungültige Offline-Kartenkennung.');
    ids.add(card.id); return { id: card.id, question: text(card.question, 'Frage', 2000), answer: text(card.answer, 'Antwort', 2000) };
  });
  const source = state.source;
  let scope, checkedSource;
  if (source?.flowId) {
    const row = db.prepare('SELECT * FROM flows WHERE id=? AND user_id=?').get(source.flowId, user.id);
    if (!row || flows.view(row).version !== source.flowVersion) fail('Die Flow-Auswahl wurde inzwischen erneuert. Der lokale Stand bleibt für den Export erhalten.', 410);
    if (state.mode === 'test') fail('Flows unterstützen keinen Vokabeltest.');
    checkedSource = { deckIds: [], flowId: row.id, flowVersion: source.flowVersion, title: flows.view(row).name };
    scope = JSON.stringify(['flow', row.id, source.flowVersion, state.mode]);
  } else {
    if (!Array.isArray(source?.deckIds) || !source.deckIds.length || source.deckIds.length > 2000 || source.deckIds.some(id => typeof id !== 'string')) fail('Ungültige Offline-Quelle.');
    const deckIds = [...new Set(source.deckIds)].sort(), value = readCollection(user);
    if (deckIds.some(id => !value.decks.some(deck => deck.id === id))) fail('Ein Kartensatz dieser Offline-Runde wurde entfernt. Der lokale Stand bleibt für den Export erhalten.', 410);
    checkedSource = { deckIds, title: text(source.title, 'Titel') };
    scope = JSON.stringify([deckIds, state.mode]);
  }
  const checked = sessionProgress({ state }, { mode: state.mode, cards, settings: preferences, source: checkedSource });
  const own = db.prepare('SELECT * FROM sessions WHERE id=?').get(body.id);
  const view = row => ({ id: row.id, revision: row.revision, updated: row.updated, state: JSON.parse(row.content) });
  if (own) {
    if (own.user_id !== user.id || own.scope !== scope) fail('Ungültige Offline-Rundenkennung.', 409);
    if (JSON.stringify(checked) === JSON.stringify(JSON.parse(own.content))) return view(own);
    if (body.revision !== own.revision) throw Object.assign(new Error('Diese Runde wurde auf einem anderen Gerät fortgesetzt.'), { status: 409, current: view(own) });
    db.prepare('UPDATE sessions SET content=?,revision=revision+1,updated=? WHERE id=?').run(JSON.stringify(checked), clock(), body.id);
    return view(db.prepare('SELECT * FROM sessions WHERE id=?').get(body.id));
  }
  const existing = db.prepare('SELECT * FROM sessions WHERE user_id=? AND scope=?').get(user.id, scope);
  if (existing && (existing.id !== body.replaceId || existing.revision !== body.replaceRevision)) throw Object.assign(new Error('Für diese Quelle gibt es bereits eine Runde auf dem Server.'), { status: 409, current: view(existing) });
  db.exec('BEGIN IMMEDIATE');
  try {
    if (existing) db.prepare('DELETE FROM sessions WHERE id=?').run(existing.id);
    db.prepare('INSERT INTO sessions(id,user_id,scope,content,updated) VALUES (?,?,?,?,?)').run(body.id, user.id, scope, JSON.stringify(checked), clock());
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  return view(db.prepare('SELECT * FROM sessions WHERE id=?').get(body.id));
}

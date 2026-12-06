export function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }

export function text(value, label, max = 120) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(`${label} muss ausgefüllt sein und darf höchstens ${max} Zeichen enthalten.`);
  return value.trim();
}

export function credentials(body) {
  const username = text(body.username, 'Benutzername', 40).toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) fail('Benutzername: 3–40 Buchstaben, Ziffern, Punkte, Bindestriche oder Unterstriche.');
  if (typeof body.password !== 'string' || body.password.length < 10 || body.password.length > 128) fail('Das Passwort muss 10–128 Zeichen enthalten.');
  return { username, password: body.password };
}

export function settings(value = {}) {
  if (!['front', 'back', 'random'].includes(value.direction) || typeof value.caseSensitive !== 'boolean' || !Number.isInteger(value.testCount) || value.testCount < 1 || value.testCount > 5000) fail('Ungültige Lerneinstellungen.');
  return { direction: value.direction, caseSensitive: value.caseSensitive, testCount: value.testCount };
}

export function collection(value) {
  if (!value || !Array.isArray(value.folders) || !Array.isArray(value.decks) || value.folders.length > 2000 || value.decks.length > 2000) fail('Ungültige Sammlung.');
  const ids = new Set(), names = new Set();
  function entity(item) {
    if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || ids.has(item.id)) fail('Ungültige oder doppelte Kennung.');
    ids.add(item.id);
    const name = text(item.name, 'Name');
    if (item.parent !== null && typeof item.parent !== 'string') fail('Ungültiger Zielordner.');
    const key = `${item.parent}\0${name}`;
    if (names.has(key)) fail('In diesem Ordner gibt es diesen Namen bereits.');
    names.add(key);
    return { id: item.id, name, parent: item.parent };
  }
  const folders = value.folders.map(entity);
  const folderMap = new Map(folders.map(folder => [folder.id, folder]));
  function checkParent(item) {
    const seen = new Set([item.id]);
    let parent = item.parent;
    while (parent !== null) {
      if (!folderMap.has(parent) || seen.has(parent)) fail('Ordner dürfen weder fehlen noch sich selbst enthalten.');
      seen.add(parent); parent = folderMap.get(parent).parent;
    }
  }
  folders.forEach(checkParent);
  let total = 0;
  const decks = value.decks.map(item => {
    const deck = entity(item); checkParent(deck);
    if (!Array.isArray(item.cards) || item.cards.length > 5000) fail('Ein Kartensatz darf höchstens 5.000 Karten enthalten.');
    total += item.cards.length;
    if (total > 50000) fail('Diese Testversion unterstützt höchstens 50.000 Karten pro Konto.');
    const cardIds = new Set();
    return { ...deck, settings: settings(item.settings), cards: item.cards.map(card => {
      if (!card || typeof card.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(card.id) || cardIds.has(card.id)) fail('Ungültige Kartenkennung.');
      cardIds.add(card.id);
      return { id: card.id, front: text(card.front, 'Vorderseite', 2000), back: text(card.back, 'Rückseite', 2000) };
    }) };
  });
  return { folders, decks };
}

export function sessionProgress(body, previous) {
  const state = body.state;
  if (!state || !Array.isArray(state.queue) || !Array.isArray(state.done) || !Array.isArray(state.mistakes)) fail('Ungültiger Sitzungsstand.');
  const count = previous.cards.length;
  const valid = value => Number.isInteger(value) && value >= 0 && value < count;
  for (const list of [state.queue, state.done, state.mistakes]) if (list.length > count || list.some(item => !valid(item)) || new Set(list).size !== list.length) fail('Ungültige Kartenreihenfolge.');
  if (previous.mode !== 'test' && (state.queue.length + state.done.length !== count || state.queue.some(item => state.done.includes(item)))) fail('Der Sitzungsstand enthält fehlende oder doppelte Karten.');
  if (!Number.isInteger(state.index) || state.index < 0 || state.index >= count || typeof state.input !== 'string' || state.input.length > 4000 || typeof state.revealed !== 'boolean') fail('Ungültige Eingabe.');
  if (!state.answers || Array.isArray(state.answers) || typeof state.answers !== 'object') fail('Ungültige Testantworten.');
  const answers = {};
  for (const [key, value] of Object.entries(state.answers)) {
    if (!/^\d+$/.test(key) || !valid(Number(key)) || typeof value !== 'string' || value.length > 4000) fail('Ungültige Testantwort.');
    answers[key] = value;
  }
  if (state.selected !== null && (typeof state.selected !== 'string' || state.selected.length > 2000)) fail('Ungültige Antwortauswahl.');
  return { ...previous, queue: state.queue, done: state.done, mistakes: state.mistakes, answers, index: state.index, input: state.input, revealed: state.revealed, selected: state.selected };
}

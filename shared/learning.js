import { parseDelimited } from './import-text.js';
export const MODES = ['cards', 'write', 'choice', 'test'];
export const DEFAULT_SETTINGS = { direction: 'front', caseSensitive: false, testCount: 20 };

export function normalizeAnswer(value, caseSensitive = false) {
  const text = value.normalize('NFC').replace(/[’‘ʼ]/gu, "'")
    .replace(/[.,;\-‐‑–—]+/gu, ' ').trim().replace(/\s+/gu, ' ');
  return caseSensitive ? text : text.toLocaleLowerCase('fr');
}

export function isCorrect(answer, expected, settings = DEFAULT_SETTINGS) {
  return normalizeAnswer(answer, settings.caseSensitive) === normalizeAnswer(expected, settings.caseSensitive);
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function parseImport(text) {
  const source = text.trim();
  if (!source) throw new Error('Es wird mindestens eine Karte benötigt.');
  // JSON (Vokora export, chat prompt) starts with an object or a code fence; anything else is delimited text.
  const cards = /^(```|\{|\[)/.test(source) ? parseJsonCards(source) : parseDelimited(source);
  if (!cards.length) throw new Error('Es wird mindestens eine Karte benötigt.');
  if (cards.length > 5000) throw new Error('Bitte höchstens 5.000 Karten auf einmal importieren.');
  return cards.map((card, index) => {
    const label = card.line ? `Zeile ${card.line}` : `Karte ${index + 1}`;
    if (!card.front || !card.back) throw new Error(`${label}: Vorderseite und Rückseite müssen ausgefüllte Texte sein.`);
    if (card.front.length > 2000 || card.back.length > 2000) throw new Error(`${label}: Eine Seite darf höchstens 2.000 Zeichen enthalten.`);
    return { front: card.front, back: card.back };
  });
}

function parseJsonCards(source) {
  let value;
  try { value = JSON.parse(source.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
  catch { throw new Error('Das Format ist kein gültiges JSON. Kopiere den vollständigen Codeblock aus dem Chat.'); }
  if (!value || !Array.isArray(value.cards) || !value.cards.length) throw new Error('Es wird eine Liste „cards“ mit mindestens einer Karte benötigt.');
  return value.cards.map(card => ({
    front: typeof card?.front === 'string' ? card.front.trim() : '',
    back: typeof card?.back === 'string' ? card.back.trim() : '',
  }));
}

export function createSession(cards, mode, settings, source, random = Math.random) {
  if (!MODES.includes(mode)) throw new Error('Unbekannter Lernmodus.');
  if (!cards.length) throw new Error('Dieser Kartensatz hat noch keine Karten.');
  const options = { ...DEFAULT_SETTINGS, ...settings };
  if (mode === 'test' && cards.length < options.testCount) throw new Error(`Für den Test sind ${options.testCount} Karten eingestellt. Verfügbar sind ${cards.length}. Passe die Anzahl in den Einstellungen an.`);
  const snapshot = shuffle(cards, random).slice(0, mode === 'test' ? options.testCount : cards.length).map(card => {
    const reverse = options.direction === 'back' || (options.direction === 'random' && random() < 0.5);
    return { id: card.id, question: reverse ? card.back : card.front, answer: reverse ? card.front : card.back };
  });
  if (mode === 'choice' && snapshot.some(card => new Set(snapshot.map(item => normalizeAnswer(item.answer, options.caseSensitive))).size < 4)) {
    throw new Error('Multiple Choice benötigt mindestens vier unterschiedliche Antworten.');
  }
  return {
    source, mode, settings: options, cards: snapshot, queue: snapshot.map((_, index) => index),
    done: [], mistakes: [], answers: {}, index: 0, input: '', revealed: false, selected: null,
  };
}

export function rateCard(session, correct, random = Math.random) {
  const [current, ...remaining] = session.queue;
  if (current === undefined) return session;
  const next = { ...session, queue: remaining, input: '', revealed: false, selected: null };
  if (correct) next.done = [...session.done, current];
  else {
    next.mistakes = [...new Set([...session.mistakes, current])];
    const gap = Math.min(remaining.length, 3 + Math.floor(random() * 5));
    next.queue = [...remaining.slice(0, gap), current, ...remaining.slice(gap)];
  }
  return next;
}

export function choiceOptions(session, index) {
  const current = session.cards[index];
  // Keep the exact answer order stable when resuming the same question on another device.
  let seed = 2166136261;
  for (const char of `${current.id}:${session.cards.map(card => card.id).join(',')}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const distinct = new Map();
  for (const card of session.cards) {
    const key = normalizeAnswer(card.answer, session.settings.caseSensitive);
    if (key !== normalizeAnswer(current.answer, session.settings.caseSensitive) && !distinct.has(key)) distinct.set(key, card.answer);
  }
  const rank = text => (text[0]?.toLocaleLowerCase() === current.answer[0]?.toLocaleLowerCase() ? 10 : 0) - Math.abs(text.length - current.answer.length);
  const distractors = shuffle([...distinct.values()], random).sort((a, b) => rank(b) - rank(a)).slice(0, 3);
  return shuffle([current.answer, ...distractors], random);
}

export function characterDiff(expected, actual) {
  const a = Array.from(expected.normalize('NFC'));
  const b = Array.from(actual.normalize('NFC'));
  const matrix = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]));
  }
  const result = [];
  let i = a.length, j = b.length;
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1]) { result.push({ char: b[--j], kind: 'same' }); i--; }
    else if (i && j && matrix[i][j] === matrix[i - 1][j - 1] + 1) { result.push({ char: b[--j], kind: 'wrong' }); i--; }
    else if (i && matrix[i][j] === matrix[i - 1][j] + 1) { result.push({ char: a[--i], kind: 'missing' }); }
    else { result.push({ char: b[--j], kind: 'extra' }); }
  }
  return result.reverse();
}

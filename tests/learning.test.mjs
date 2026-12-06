import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, isCorrect, createSession, rateCard, parseImport, characterDiff, choiceOptions } from '../shared/learning.js';

const cards = [
  { id: 'a', front: 'la rue', back: 'die Straße' },
  { id: 'b', front: 'aller', back: 'gehen, laufen' },
  { id: 'c', front: 'la maison', back: 'das Haus' },
  { id: 'd', front: 'le jardin', back: 'der Garten' },
  { id: 'e', front: 'le soleil', back: 'die Sonne' },
];

test('whole answers tolerate separators but preserve words, order and accents', () => {
  assert.equal(isCorrect(' gehen;  laufen. ', 'gehen, laufen'), true);
  assert.equal(isCorrect('la-rue', 'la rue'), true);
  assert.equal(isCorrect('larue', 'la rue'), false);
  assert.equal(isCorrect('laufen gehen', 'gehen, laufen'), false);
  assert.equal(isCorrect('gehen', 'gehen, laufen'), false);
  assert.equal(isCorrect('ecrire', 'écrire'), false);
  assert.equal(isCorrect('écrire', 'e\u0301crire'), true);
  assert.equal(isCorrect('Haus', 'haus'), true);
  assert.equal(isCorrect('Haus', 'haus', { caseSensitive: true }), false);
});

test('a failed card returns after other cards and does not increase completed progress', () => {
  const first = createSession(cards, 'cards', DEFAULT_SETTINGS, { deckIds: ['deck'] }, () => 0.5);
  const current = first.queue[0];
  const failed = rateCard(first, false, () => 0);
  assert.equal(failed.done.length, 0);
  assert.equal(failed.queue.indexOf(current), 3);
  assert.deepEqual(failed.mistakes, [current]);
  const next = rateCard(failed, true);
  assert.equal(next.done.length, 1);
  assert.equal(next.queue.length, 4);
  assert.equal(first.queue.length, 5);
});

test('all finished cards leave an empty queue, not a calendar restriction', () => {
  let state = createSession(cards, 'write', DEFAULT_SETTINGS, {});
  for (let i = 0; i < cards.length; i++) state = rateCard(state, true);
  assert.equal(state.queue.length, 0);
  assert.equal(state.done.length, 5);
  assert.equal(createSession(cards, 'write', DEFAULT_SETTINGS, {}).queue.length, 5);
});

test('test and multiple choice reject insufficient or duplicate answer pools', () => {
  assert.throws(() => createSession(cards, 'test', { ...DEFAULT_SETTINGS, testCount: 6 }, {}), /Verfügbar sind 5/);
  assert.throws(() => createSession(cards.slice(0, 3), 'choice', DEFAULT_SETTINGS, {}), /vier unterschiedliche/);
  assert.throws(() => createSession(cards.map(card => ({ ...card, back: 'gleich' })), 'choice', DEFAULT_SETTINGS, {}), /vier unterschiedliche/);
  const state = createSession(cards, 'choice', DEFAULT_SETTINGS, {});
  for (let i = 0; i < state.cards.length; i++) {
    const options = choiceOptions(state, i);
    assert.equal(new Set(options).size, 4);
    assert.equal(options.includes(state.cards[i].answer), true);
    assert.deepEqual(choiceOptions(JSON.parse(JSON.stringify(state)), i), options);
  }
});

test('import preserves multiword text and refuses partial malformed imports', () => {
  assert.deepEqual(parseImport('```json\n{"cards":[{"front":"la maison","back":"das Haus; das Zuhause"}]}\n```'), [{ front: 'la maison', back: 'das Haus; das Zuhause' }]);
  assert.throws(() => parseImport('{broken'), /kein gültiges JSON/);
  assert.throws(() => parseImport('{"cards":[{"front":"ok","back":"gut"},{"front":"leer"}]}'), /Karte 2/);
});

test('one missing middle character does not mark the remaining suffix as wrong', () => {
  assert.deepEqual(characterDiff('gehen', 'gehn'), [
    { char: 'g', kind: 'same' }, { char: 'e', kind: 'same' }, { char: 'h', kind: 'same' },
    { char: 'e', kind: 'missing' }, { char: 'n', kind: 'same' },
  ]);
  assert.equal(characterDiff('Straße', 'Strase').filter(part => part.kind !== 'same').length, 1);
  const paragraph = 'a'.repeat(140) + 'e' + 'b'.repeat(140);
  const changes = characterDiff(paragraph, 'a'.repeat(140) + 'b'.repeat(140)).filter(part => part.kind !== 'same');
  assert.deepEqual(changes, [{ char: 'e', kind: 'missing' }]);
});

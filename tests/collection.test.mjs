import test from 'node:test';
import assert from 'node:assert/strict';
import { descendantFolders, folderPath, moveItem } from '../shared/collection.js';
const sample = () => ({ revision: 3, folders: [{ id: 'fr', name: 'Französisch', parent: null }, { id: 'year', name: 'Schuljahr 2', parent: 'fr' }, { id: 'lesson', name: 'Lektion 7', parent: 'year' }, { id: 'la', name: 'Latein', parent: null }], decks: [{ id: 'a', name: '7a', parent: 'lesson', cards: [{ id: 'card', front: 'la rue', back: 'die Straße' }] }, { id: 'b', name: '7b', parent: 'lesson', cards: [] }, { id: 'c', name: '8a', parent: 'year', cards: [] }] });
test('moving an entire folder preserves its descendants, cards and identities', () => {
  const before = sample(), after = moveItem(before, 'year', 'la');
  assert.equal(after.folders.find(item => item.id === 'year').parent, 'la');
  assert.equal(after.decks[0].parent, 'lesson');
  assert.deepEqual(after.decks[0].cards, before.decks[0].cards);
  assert.equal(folderPath(after, 'lesson'), 'Latein / Schuljahr 2 / Lektion 7');
  assert.equal(before.folders[1].parent, 'fr');
});
test('moving rejects cycles, missing targets and name collisions without partial changes', () => {
  const before = sample();
  assert.throws(() => moveItem(before, 'fr', 'lesson'), /Unterordner/);
  assert.throws(() => moveItem(before, 'a', 'missing'), /Zielordner/);
  const duplicate = { ...before, decks: [...before.decks, { id: 'duplicate', name: '7a', parent: 'la', cards: [] }] };
  assert.throws(() => moveItem(duplicate, 'a', 'la'), /bereits/);
  assert.equal(before.decks[0].parent, 'lesson');
});
test('moving a deck to root preserves the other cards and folders', () => {
  const before = sample(), moved = moveItem(before, 'a', null);
  assert.deepEqual(moved.decks.map(item => item.parent), [null, 'lesson', 'year']);
  assert.deepEqual([...descendantFolders(before, 'year')], ['year', 'lesson']);
});

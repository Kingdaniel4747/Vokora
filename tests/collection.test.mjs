import test from 'node:test';
import assert from 'node:assert/strict';
import { descendantFolders, folderPath, moveItems, reorderItem } from '../shared/collection.js';
const sample = () => ({ revision: 3, folders: [{ id: 'fr', name: 'Französisch', parent: null }, { id: 'year', name: 'Schuljahr 2', parent: 'fr' }, { id: 'lesson', name: 'Lektion 7', parent: 'year' }, { id: 'la', name: 'Latein', parent: null }], decks: [{ id: 'a', name: '7a', parent: 'lesson', cards: [{ id: 'card', front: 'la rue', back: 'die Straße' }] }, { id: 'b', name: '7b', parent: 'lesson', cards: [] }, { id: 'c', name: '8a', parent: 'year', cards: [] }] });
test('moving an entire folder preserves its descendants, cards and identities', () => {
  const before = sample(), after = moveItems(before, ['year', 'a'], 'la');
  assert.equal(after.folders.find(item => item.id === 'year').parent, 'la');
  assert.equal(after.decks[0].parent, 'lesson');
  assert.deepEqual(after.decks[0].cards, before.decks[0].cards);
  assert.equal(folderPath(after, 'lesson'), 'Latein / Schuljahr 2 / Lektion 7');
  assert.equal(before.folders[1].parent, 'fr');
});
test('bulk moves reject cycles, missing targets and name collisions without partial changes', () => {
  const before = sample();
  assert.throws(() => moveItems(before, ['fr'], 'lesson'), /Unterordner/);
  assert.throws(() => moveItems(before, ['a'], 'missing'), /Zielordner/);
  const duplicate = { ...before, decks: [...before.decks, { id: 'duplicate', name: '7a', parent: 'la', cards: [] }] };
  assert.throws(() => moveItems(duplicate, ['a', 'b'], 'la'), /bereits/);
  assert.equal(before.decks[0].parent, 'lesson');
});
test('multiple decks can move to root and sibling reordering leaves other folders alone', () => {
  const before = sample(), moved = moveItems(before, ['a', 'b'], null);
  assert.deepEqual(moved.decks.map(item => item.parent), [null, null, 'year']);
  assert.deepEqual(reorderItem(before, 'b', -1).decks.map(item => item.id), ['b', 'a', 'c']);
  assert.deepEqual([...descendantFolders(before, 'year')], ['year', 'lesson']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { parseImport } from '../shared/learning.js';

test('Quizlet export with tabs keeps commas inside a side', () => {
  assert.deepEqual(parseImport('la maison\tdas Haus, das Zuhause\nla rue\tdie Straße\n'), [
    { front: 'la maison', back: 'das Haus, das Zuhause' },
    { front: 'la rue', back: 'die Straße' },
  ]);
});

test('comma and semicolon separated text, with quoted fields and a header row', () => {
  assert.deepEqual(parseImport('Term,Definition\n"to run, to sprint",laufen\ncat,"Katze ""Mieze"""'), [
    { front: 'to run, to sprint', back: 'laufen' },
    { front: 'cat', back: 'Katze "Mieze"' },
  ]);
  assert.deepEqual(parseImport('Hund;dog\nKatze;cat'), [{ front: 'Hund', back: 'dog' }, { front: 'Katze', back: 'cat' }]);
  // Unquoted extra commas belong to the back side instead of being dropped.
  assert.deepEqual(parseImport('la maison,das Haus,das Zuhause'), [{ front: 'la maison', back: 'das Haus, das Zuhause' }]);
});

test('Anki plain text export: headers, HTML and the guid column', () => {
  const text = '#separator:tab\n#html:true\n#guid column:1\nabc123\tla&nbsp;maison\tdas Haus<br>das Zuhause\ndef456\t<b>le chat</b>\tdie Katze [sound:chat.mp3]\n';
  assert.deepEqual(parseImport(text), [
    { front: 'la maison', back: 'das Haus\ndas Zuhause' },
    { front: 'le chat', back: 'die Katze' },
  ]);
});

test('text import refuses lines without a back side instead of dropping them', () => {
  assert.throws(() => parseImport('Hund\tdog\nKatze\t'), /Zeile 2/);
  assert.throws(() => parseImport('just one word per line\nanother'), /Kein Trennzeichen/);
  assert.throws(() => parseImport('a\t"unclosed'), /Anführungszeichen/);
});

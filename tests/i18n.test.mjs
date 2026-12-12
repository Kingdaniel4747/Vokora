import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { EN } from '../src/i18n-en.js';

const sources = readdirSync('src').filter(file => /\.(jsx|js)$/.test(file)).map(file => readFileSync(`src/${file}`, 'utf8'));
const literal = /'((?:[^'\\\n]|\\.)*)'/g;
const unescape = value => value.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\'/g, "'").replace(/\\\\/g, '\\');

// Every literal handed to tr(), including both branches of a ternary inside tr(...), needs an English text.
function translatedLiterals(source) {
  const found = new Set();
  for (const match of source.matchAll(/\btr\(/g)) {
    let depth = 1, index = match.index + 3, quote = null;
    while (index < source.length && depth) {
      const char = source[index];
      if (quote) { if (char === '\\') index++; else if (char === quote) quote = null; }
      else if (char === "'" || char === '`') quote = char;
      else if (char === '(') depth++;
      else if (char === ')') depth--;
      index++;
    }
    const call = source.slice(match.index + 3, index - 1).replace(/,\s*\{[^}]*\}\s*$/, '').replace(/[!=]==\s*'(?:[^'\\]|\\.)*'/g, '');
    for (const item of call.matchAll(literal)) if (/[A-Za-zÄÖÜäöüß]/.test(item[1])) found.add(unescape(item[1]));
  }
  return found;
}

test('every translated text in the app has an English version', () => {
  const missing = [...new Set(sources.flatMap(source => [...translatedLiterals(source)]))].filter(key => EN[key] === undefined);
  assert.deepEqual(missing, []);
});

test('English texts keep every placeholder of the German key', () => {
  for (const [key, value] of Object.entries(EN)) {
    const names = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
    assert.deepEqual(names(value), names(key), key);
  }
});

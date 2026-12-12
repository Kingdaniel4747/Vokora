// Delimited text import: Quizlet export, Anki "Notes in Plain Text", CSV/TSV.
// Only the card sides are read; nothing is guessed from free text.

const HEADER_FRONT = /^(front|term|word|question|vorderseite|begriff|wort|frage)$/i;
const HEADER_BACK = /^(back|definition|answer|translation|meaning|rückseite|übersetzung|bedeutung|antwort)$/i;
const SEPARATORS = { tab: '\t', comma: ',', semicolon: ';', pipe: '|', space: ' ', colon: ':' };

// Splits text into rows of fields. Quoted fields may contain the separator, quotes ("") and line breaks.
export function splitDelimited(text, separator) {
  const rows = []; let row = [], field = '', quoted = false, wasQuoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') { field += '"'; index++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field.trim() === '' && !wasQuoted) { quoted = true; wasQuoted = true; field = ''; }
    else if (char === separator) { row.push({ value: field, quoted: wasQuoted }); field = ''; wasQuoted = false; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index++;
      row.push({ value: field, quoted: wasQuoted }); rows.push(row); row = []; field = ''; wasQuoted = false;
    } else field += char;
  }
  if (quoted) throw new Error('Ein Anführungszeichen wird nicht geschlossen. Prüfe den Text.');
  row.push({ value: field, quoted: wasQuoted }); rows.push(row);
  return rows;
}

const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export function stripHtml(value) {
  return value
    .replace(/\[sound:[^\]]*\]/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
      if (code[0] === '#') { const number = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)); return Number.isFinite(number) ? String.fromCodePoint(number) : match; }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

const looksLikeHtml = value => /<\/?(br|div|p|b|i|u|span|font|li|ul|sup|sub)\b[^>]*>/i.test(value);

export function parseDelimited(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  let separator = null, html = false, offset = 0; const skip = new Set();
  // Anki writes "#key:value" headers before the notes.
  while (lines.length && /^#[a-z ]+:/i.test(lines[0])) {
    const [, key, value] = lines.shift().match(/^#([a-z ]+):(.*)$/i); offset++;
    const name = key.trim().toLowerCase(), setting = value.trim();
    if (name === 'separator') separator = SEPARATORS[setting.toLowerCase()] ?? (setting.length === 1 ? setting : null);
    else if (name === 'html') html = setting.toLowerCase() === 'true';
    else if (/column$/.test(name) && Number(setting) > 0) skip.add(Number(setting) - 1);
  }
  const body = lines.join('\n');
  if (!separator) {
    const filled = lines.filter(line => line.trim());
    if (filled.some(line => line.includes('\t'))) separator = '\t';
    else separator = [';', ','].find(candidate => filled.length && filled.every(line => splitDelimited(line, candidate)[0].length > 1)) ?? null;
  }
  if (!separator) throw new Error('Kein Trennzeichen erkannt. Zwischen Vorder- und Rückseite wird ein Tabulator, Semikolon oder Komma erwartet, eine Karte pro Zeile.');
  const join = separator === '\t' ? '\n' : `${separator} `;
  const cards = [];
  splitDelimited(body, separator).forEach((row, index) => {
    const fields = row.filter((field, column) => !skip.has(column)).map(field => {
      const value = html || looksLikeHtml(field.value) ? stripHtml(field.value) : field.value;
      return value.trim();
    });
    if (!fields.some(Boolean)) return;
    if (fields.length < 2) throw new Error(`Zeile ${index + 1 + offset}: Kein Trennzeichen zwischen Vorder- und Rückseite gefunden.`);
    const [front, ...rest] = fields;
    const back = rest.filter(Boolean).join(join);
    if (!cards.length && HEADER_FRONT.test(front) && HEADER_BACK.test(rest[0] || '')) return;
    cards.push({ front, back, line: index + 1 + offset });
  });
  return cards;
}

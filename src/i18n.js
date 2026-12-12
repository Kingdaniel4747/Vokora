// App language. German texts are the keys; en.js holds their English versions.
// tr() also translates messages from the server and shared code, including ones with numbers.
import { EN } from './i18n-en.js';

const STORAGE_KEY = 'vokora-language';
export const LANGUAGES = [{ id: 'de', name: 'Deutsch' }, { id: 'en', name: 'English' }];

function initialLanguage() {
  try { const stored = localStorage.getItem(STORAGE_KEY); if (LANGUAGES.some(item => item.id === stored)) return stored; } catch { /* storage blocked */ }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('de') ? 'de' : 'en';
}

let language = initialLanguage();
if (typeof document !== 'undefined') document.documentElement.lang = language;

export const getLanguage = () => language;
export const locale = () => (language === 'de' ? 'de-DE' : 'en-GB');

// Reloading keeps every view consistent without threading the language through all components.
export function setLanguage(next) {
  if (!LANGUAGES.some(item => item.id === next) || next === language) return;
  try { localStorage.setItem(STORAGE_KEY, next); } catch { /* storage blocked */ }
  window.location.reload();
}

const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Keys with {placeholders} also match finished German sentences, e.g. from server errors.
const patterns = Object.entries(EN).filter(([key]) => /\{\w+\}/.test(key)).map(([key, value]) => {
  const names = [];
  const source = escape(key).replace(/\\\{(\w+)\\\}/g, (match, name) => { names.push(name); return '(.+?)'; });
  return { regex: new RegExp(`^${source}$`, 's'), names, value };
});

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (match, name) => (vars && name in vars ? String(vars[name]) : match));

export function tr(text, vars) {
  if (typeof text !== 'string') return text;
  if (language === 'de') return fill(text, vars);
  if (EN[text] !== undefined) return fill(EN[text], vars);
  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) return fill(pattern.value, Object.fromEntries(pattern.names.map((name, index) => [name, match[index + 1]])));
  }
  return fill(text, vars);
}

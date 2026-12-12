import { createOfflineClient } from './offline-client';
import { offlineStore } from './offline-store';
import { getLanguage } from './i18n';
const offlineSupported = window.isSecureContext && Boolean(navigator.locks) && Boolean(window.indexedDB);
let syncStatus = {offline:!navigator.onLine,pending:0,prepared:false,conflict:null,supported:offlineSupported};
export const getSyncStatus = () => syncStatus;
async function network(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: 'same-origin',
      signal: AbortSignal.timeout(12000),
      ...options,
      headers: { 'Content-Type': 'application/json', 'X-Vokora-API':'1', ...options.headers },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch { throw Object.assign(new Error('Der Server ist gerade nicht erreichbar. Deine Eingaben bleiben auf diesem Gerät erhalten.'), {network:true}); }
  const value = await response.json();
  if (!response.ok) throw Object.assign(new Error(value.error || 'Die Anfrage ist fehlgeschlagen.'), { status: response.status, current: value.current });
  return value;
}

const clearDrafts = owner => { for(const key of Object.keys(localStorage)) if(key.startsWith('vokora-session:'+owner+':')||key.startsWith('vokora-editor:'+owner+':'))localStorage.removeItem(key); };
const client = createOfflineClient({network,store:offlineStore,clearDrafts,announce:value=>{syncStatus={...value,supported:offlineSupported};window.dispatchEvent(new Event('vokora-sync'));}});
let queue = Promise.resolve();
const serial = fn => {const work=()=>navigator.locks?navigator.locks.request('vokora-offline-sync',fn):fn();const result=queue.then(work,work);queue=result.catch(()=>{});return result;};
export const api = (path,options) => offlineSupported ? serial(()=>client.call(path,options)) : network(path,options);
export const synchronize = () => offlineSupported ? serial(()=>client.synchronize()) : Promise.resolve();
export const resolveSync = choice => serial(()=>client.resolve(choice));

// Anki packages are read on the server (SQLite inside the ZIP); this needs a connection.
export async function readAnkiFile(file) {
  let response;
  try { response = await fetch('/api/import/anki', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream', 'X-Vokora-API': '1' }, body: file }); }
  catch { throw new Error('Anki-Dateien werden auf dem Server gelesen. Bitte mit Verbindung erneut versuchen.'); }
  const value = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(value.error || 'Die Anfrage ist fehlgeschlagen.');
  return value;
}
export const uid = () => crypto.randomUUID?.() || ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(Number(c)^crypto.getRandomValues(new Uint8Array(1))[0]&15>>Number(c)/4).toString(16));
export const go = path => { window.location.hash = path; };
export function download(name, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const IMPORT_PROMPT_DE = `Lies die Vokabeln auf dem beigefügten Bild sorgfältig ab. Erstelle eine Karte je Eintrag. Übernimm alle Bedeutungen vollständig und erfinde keine Ergänzungen. Gib ausschließlich einen kopierbaren JSON-Codeblock in diesem Format aus:
{"cards":[{"front":"französischer Begriff","back":"vollständige deutsche Übersetzung"}]}
Beide Seiten sind vollständige Texte. Kommas und mehrere Wörter gehören zum Text. Escape Anführungszeichen und Zeilenumbrüche nach JSON-Regeln. Wenn ein Eintrag unleserlich ist, verwende an dieser Stelle den sichtbaren Marker [UNLESERLICH], statt etwas zu erraten. Keine zusätzlichen Felder oder Erklärungen.`;
const IMPORT_PROMPT_EN = `Carefully read the vocabulary in the attached image. Create one card per entry. Keep every meaning complete and do not invent additions. Output only a copyable JSON code block in this format:
{"cards":[{"front":"term in the language you are learning","back":"complete translation"}]}
Both sides are complete texts. Commas and multiple words belong to the text. Escape quotation marks and line breaks according to JSON rules. If an entry is illegible, use the visible marker [ILLEGIBLE] in that place instead of guessing. No additional fields or explanations.`;
export const IMPORT_PROMPT = getLanguage() === 'de' ? IMPORT_PROMPT_DE : IMPORT_PROMPT_EN;

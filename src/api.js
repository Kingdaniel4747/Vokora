export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: 'same-origin',
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch { throw new Error('Der Server ist gerade nicht erreichbar. Deine Eingaben bleiben auf diesem Gerät erhalten.'); }
  const value = await response.json();
  if (!response.ok) throw Object.assign(new Error(value.error || 'Die Anfrage ist fehlgeschlagen.'), { status: response.status, current: value.current });
  return value;
}

export const uid = () => crypto.randomUUID();
export const go = path => { window.location.hash = path; };
export function download(name, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const IMPORT_PROMPT = `Lies die Vokabeln auf dem beigefügten Bild sorgfältig ab. Erstelle eine Karte je Eintrag. Übernimm alle Bedeutungen vollständig und erfinde keine Ergänzungen. Gib ausschließlich einen kopierbaren JSON-Codeblock in diesem Format aus:
{"cards":[{"front":"französischer Begriff","back":"vollständige deutsche Übersetzung"}]}
Beide Seiten sind vollständige Texte. Kommas und mehrere Wörter gehören zum Text. Escape Anführungszeichen und Zeilenumbrüche nach JSON-Regeln. Wenn ein Eintrag unleserlich ist, verwende an dieser Stelle den sichtbaren Marker [UNLESERLICH], statt etwas zu erraten. Keine zusätzlichen Felder oder Erklärungen.`;

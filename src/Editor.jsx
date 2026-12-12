import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, parseImport } from '../shared/learning';
import { mergeCollections } from '../shared/merge';
import { api, uid, go, download, IMPORT_PROMPT, readAnkiFile } from './api';
import { Breadcrumbs } from './Library';
import { Button, Icon, IconButton, Modal, ModeButtons, SettingsFields } from './ui';
import { tr } from './i18n';

export function Editor({ deck, user, collection, saveCollection, sessions, refresh, notify, start, importOpen }) {
  const draftKey = `vokora-editor:${user.id}:${deck.id}`;
  const initial = useRef((() => { try { return JSON.parse(localStorage.getItem(draftKey)); } catch { return null; } })());
  const [cards, setCards] = useState(initial.current?.cards || deck.cards);
  const [importNote, setImportNote] = useState('');
  const [name, setName] = useState(initial.current?.name || deck.name);
  const [parent, setParent] = useState(initial.current ? initial.current.parent : deck.parent);
  const [preferences, setPreferences] = useState(initial.current?.settings || deck.settings || DEFAULT_SETTINGS);
  const [dialog, setDialog] = useState(importOpen ? 'import' : null), [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(''), [searchOpen, setSearchOpen] = useState(false), [importText, setImportText] = useState('');
  const cardSearch = useRef(null);
  useEffect(() => { if (searchOpen) cardSearch.current?.focus(); }, [searchOpen]);
  const [preview, setPreview] = useState(null), [importError, setImportError] = useState(''), [skipDuplicates, setSkipDuplicates] = useState(true);
  const [conflict, setConflict] = useState(null);
  const original = useRef(initial.current?.original || deck);
  const currentDeck = { ...deck, name, parent, settings: preferences, cards };
  const latestDeck = useRef(currentDeck);
  latestDeck.current = currentDeck;
  const dirty = JSON.stringify({ ...original.current, settings: original.current.settings || DEFAULT_SETTINGS }) !== JSON.stringify(currentDeck);
  function persistDraft(value, baseline) {
    try { localStorage.setItem(draftKey, JSON.stringify({ ...value, original: baseline })); }
    catch { notify('Der lokale Speicher ist voll. Bitte speichere deine Änderungen auf dem Server, bevor du diese Seite verlässt.', true); return false; } return true;
  }
  useEffect(() => {
    if (dirty) persistDraft(currentDeck, original.current);
    else localStorage.removeItem(draftKey);
  }, [name, parent, preferences, cards, dirty]);
  useEffect(() => { if (!dialog && importOpen) go(`/deck/${deck.id}`); }, [dialog, importOpen]);
  useEffect(() => { if (!dirty && JSON.stringify(deck) !== JSON.stringify(original.current)) applyRemote(deck); }, [deck]);
  useEffect(() => { const warn = event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [dirty]);
  function applyRemote(remote) {
    original.current = remote; setCards(remote.cards); setName(remote.name); setParent(remote.parent); setPreferences(remote.settings); localStorage.removeItem(draftKey); setConflict(null);
  }
  useEffect(() => {
    const save = event => { event.detail.waits.push(Promise.resolve(!dirty || persistDraft(latestDeck.current,original.current))); };
    window.addEventListener('vokora-before-update',save);return()=>window.removeEventListener('vokora-before-update',save);
  }, [dirty]);
  async function save(nextDeck = currentDeck, remoteCollection = null, force = false) {
    const sentFrom = JSON.stringify(currentDeck);
    setBusy(true);
    try {
      const base = remoteCollection || collection;
      const serverDeck = base.decks.find(item => item.id === deck.id);
      if (!serverDeck) throw new Error('Der Kartensatz wurde inzwischen gelöscht. Exportiere deine lokalen Karten, bevor du den Serverstand lädst.');
      if (!force && JSON.stringify(serverDeck) !== JSON.stringify(original.current)) {
        const merged=mergeCollections({folders:[],decks:[original.current]},{folders:[],decks:[nextDeck]},{folders:[],decks:[serverDeck],revision:base.revision});
        if(merged.conflicts.length){setConflict({remote:base,local:nextDeck});return false;}
        nextDeck=merged.value.decks[0];
      }
      const result = await saveCollection({ ...base, decks: base.decks.map(item => item.id === deck.id ? nextDeck : item) });
      const saved = result.decks.find(item => item.id === deck.id);
      if (JSON.stringify(latestDeck.current) === sentFrom) applyRemote(saved);
      else { original.current = saved; persistDraft(latestDeck.current, saved); }
      notify('Kartensatz gespeichert.'); return true;
    } catch (error) {
      if (error.status === 409) {
        try { const remote = await api('/collection'); setConflict({ remote, local: nextDeck }); }
        catch (nextError) { notify(nextError.message, true); }
      } else notify(error.message, true);
      return false;
    } finally { setBusy(false); }
  }
  async function begin(mode) { if (!dirty || await save()) start([deck.id], mode); }
  const changeCard = (index, key, value) => setCards(current => current.map((card, i) => i === index ? { ...card, [key]: value } : card));
  const move = (index, offset) => setCards(current => { const copy = [...current]; [copy[index], copy[index + offset]] = [copy[index + offset], copy[index]]; return copy; });
  function parse() {
    try { setPreview(parseImport(importText)); setImportError(''); setImportNote(''); }
    catch (error) { setImportError(error.message); }
  }
  async function importCards() {
    const seen = new Set(cards.map(card => JSON.stringify([card.front, card.back])));
    const additions = [];
    for (const card of preview) {
      const key = JSON.stringify([card.front, card.back]);
      if (!skipDuplicates || !seen.has(key)) additions.push({ ...card, id: uid() });
      seen.add(key);
    }
    const next = { ...currentDeck, cards: [...cards, ...additions] };
    if (await save(next)) { setDialog(null); setPreview(null); setImportText(''); notify(`${additions.length} Karten importiert.`); }
  }
  async function copyPrompt() {
    try {
      if (!navigator.clipboard) { setDialog('prompt'); return; }
      await navigator.clipboard.writeText(IMPORT_PROMPT); notify('Prompt kopiert. Füge ihn mit deinem Foto in deinen Chat ein.');
    } catch { setDialog('prompt'); }
  }
  const deckSessions = sessions.filter(session => session.state.source.deckIds.length === 1 && session.state.source.deckIds[0] === deck.id);
  return <>
    <Breadcrumbs collection={collection} folderId={deck.parent} />
    <section className="page-heading deck-heading"><h1>{deck.name}</h1><IconButton icon="settings" label={tr('Kartensatz-Einstellungen')} onClick={() => setDialog('settings')} /></section>
    <ModeButtons onStart={begin} sessions={deckSessions} />
    <section className="cards-section"><div className="section-title cards-toolbar"><h2>{tr('Karten')} <span className="count-badge">{cards.length}</span></h2><div className="card-tools"><IconButton icon="plus" label={tr('Karte hinzufügen')} onClick={() => { setCards(current => [...current, { id: uid(), front: '', back: '' }]); setQuery(''); setTimeout(() => document.querySelector('.card-row:last-child textarea')?.focus(), 0); }} /><IconButton icon="import" label={tr('Importieren')} onClick={() => { setDialog('import'); setPreview(null); }} /><IconButton icon="search" label={tr('Karten durchsuchen')} aria-expanded={searchOpen} onClick={() => { setSearchOpen(!searchOpen); setQuery(''); }} /></div></div>
      {searchOpen && <div className="card-list-search"><Icon name="search" size={18} /><input ref={cardSearch} type="search" aria-label={tr('Karten durchsuchen')} placeholder={tr('Karten suchen')} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') { setSearchOpen(false); setQuery(''); } }} /></div>}
      {dirty && <div className="editor-save-bar"><Button icon="save" variant="primary" loading={busy} onClick={() => save()}>{tr('Speichern')}</Button></div>}
      {cards.length === 0 ? <div className="empty-panel"><h2>{tr('Noch keine Karten')}</h2></div>
      : <div className="card-list"><div className="card-list-head"><span>#</span><span>{tr('Vorderseite')}</span><span>{tr('Rückseite')}</span><span /></div>{cards.map((card, index) => (!query || `${card.front} ${card.back}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())) && <div className="card-row" key={card.id}><span className="card-number">{index + 1}</span><textarea rows="2" aria-label={tr('Karte {n} Vorderseite', { n: index + 1 })} value={card.front} onChange={event => changeCard(index, 'front', event.target.value)} placeholder={tr('Begriff')} maxLength="2000" /><textarea rows="2" aria-label={tr('Karte {n} Rückseite', { n: index + 1 })} value={card.back} onChange={event => changeCard(index, 'back', event.target.value)} placeholder={tr('Übersetzung')} maxLength="2000" /><div className="row-actions"><IconButton icon="up" label={tr('Karte {n} nach oben', { n: index + 1 })} disabled={index === 0 || Boolean(query)} onClick={() => move(index, -1)} /><IconButton icon="down" label={tr('Karte {n} nach unten', { n: index + 1 })} disabled={index === cards.length - 1 || Boolean(query)} onClick={() => move(index, 1)} /><IconButton icon="trash" label={tr('Karte {n} entfernen', { n: index + 1 })} onClick={() => setCards(current => current.filter(item => item.id !== card.id))} /></div></div>)}</div>}
    </section>
    {dialog === 'settings' && <Modal title={tr('Kartensatz-Einstellungen')} onClose={() => setDialog(null)}><form className="form-stack" onSubmit={async event => { event.preventDefault(); if (await save()) setDialog(null); }}><label>{tr('Name')}<input value={name} onChange={event => setName(event.target.value)} required maxLength="120" /></label><label>{tr('Ordner')}<select value={parent || ''} onChange={event => setParent(event.target.value || null)}><option value="">{tr('Meine Sammlung')}</option>{collection.folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label><SettingsFields value={preferences} onChange={setPreferences} /><div className="settings-extra"><Button type="button" icon="download" onClick={() => download(`${deck.name}.json`, { format: 'vokora', version: 1, name: deck.name, cards: cards.map(({ front, back }) => ({ front, back })) })}>{tr('Exportieren')}</Button></div><div className="dialog-actions split"><Button type="button" variant="ghost-danger" icon="trash" onClick={() => setDialog('delete')}>{tr('Kartensatz löschen')}</Button><Button variant="primary" type="submit" loading={busy}>{tr('Speichern')}</Button></div></form></Modal>}
    {dialog === 'delete' && <Modal title={tr('Kartensatz löschen?')} onClose={() => setDialog(null)}><p>{tr('„{name}“, seine {n} Karten und die zugehörigen direkten Lernsitzungen werden gelöscht.', { name: deck.name, n: deck.cards.length })}</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>{tr('Abbrechen')}</Button><Button variant="danger" onClick={async () => { try { await saveCollection({ ...collection, decks: collection.decks.filter(item => item.id !== deck.id) }); localStorage.removeItem(draftKey); go(deck.parent ? `/folder/${deck.parent}` : '/library'); refresh(); } catch (error) { notify(error.message, true); } }}>{tr('Löschen')}</Button></div></Modal>}
    {dialog === 'import' && <Modal title={tr('Vokabeln importieren')} wide onClose={() => setDialog(null)}>{!preview ? <div className="form-stack"><p className="muted">{tr('Text aus Quizlet, Anki oder einer Tabelle einfügen: eine Karte pro Zeile, Vorder- und Rückseite durch Tabulator, Semikolon oder Komma getrennt. Oder eine Anki-Datei (.apkg) öffnen. Für Buchseiten: Foto und Prompt in deinen Chat geben und die Antwort hier einfügen.')}</p><div className="import-tools"><Button icon="clipboard" onClick={copyPrompt}>{tr('Prompt kopieren')}</Button><label className="button secondary file-button"><Icon name="import" />{tr('Datei öffnen')}<input type="file" accept=".json,.txt,.csv,.tsv,.apkg,application/json,text/plain,text/csv" onChange={async event => { const file = event.target.files[0]; event.target.value = ''; if (!file) return; if (/\.apkg$/i.test(file.name)) { setBusy(true); try { const result = await readAnkiFile(file); setPreview(result.cards); setImportError(''); setImportNote(result.skipped ? `${result.skipped} Anki-Notizen ohne Vorder- und Rückseite als Text (z. B. nur Bilder oder Lückentexte) wurden übersprungen.` : ''); } catch (error) { setImportError(error.message); } finally { setBusy(false); } return; } if (file.size > 8 * 1024 * 1024) { setImportError('Die Datei ist zu groß.'); return; } setImportText(await file.text()); }} /></label></div><label>{tr('Text einfügen')}<textarea className="code-input" rows="9" placeholder={tr('la rue\tdie Straße\nle chat\tdie Katze')} value={importText} onChange={event => setImportText(event.target.value)} /></label>{importError && <p className="field-error" role="alert">{tr(importError)}</p>}<div className="dialog-actions"><Button onClick={() => setDialog(null)}>{tr('Abbrechen')}</Button><Button variant="primary" icon="next" disabled={!importText.trim()} onClick={parse}>{tr('Vorschau anzeigen')}</Button></div></div>
      : <div className="form-stack"><p><strong>{tr('{n} Karten erkannt.', { n: preview.length })}</strong> {tr('Prüfe beide Seiten, bevor du sie übernimmst.')}</p>{importNote && <p className="muted">{tr(importNote)}</p>}<div className="import-preview">{preview.map((card, index) => <div key={index}><span>{index + 1}</span><textarea rows="2" disabled={busy} maxLength="2000" aria-label={tr('Import {n} Vorderseite', { n: index + 1 })} value={card.front} onChange={event => setPreview(current => current.map((item, i) => i === index ? { ...item, front: event.target.value } : item))} /><textarea rows="2" disabled={busy} maxLength="2000" aria-label={tr('Import {n} Rückseite', { n: index + 1 })} value={card.back} onChange={event => setPreview(current => current.map((item, i) => i === index ? { ...item, back: event.target.value } : item))} /></div>)}</div><label className="check-label"><input type="checkbox" checked={skipDuplicates} onChange={event => setSkipDuplicates(event.target.checked)} /><span>{tr('Exakt doppelte Karten überspringen')}</span></label><div className="dialog-actions"><Button onClick={() => setPreview(null)}>{tr('Zurück zum Text')}</Button><Button variant="primary" loading={busy} onClick={importCards}>{tr('Karten übernehmen')}</Button></div></div>}</Modal>}
    {dialog === 'prompt' && <Modal title={tr('Prompt für deinen Chat')} onClose={() => setDialog('import')}><p>{tr('Markiere und kopiere den Text. Füge ihn zusammen mit deinem Foto im Chat ein.')}</p><textarea className="code-input" rows="12" readOnly value={IMPORT_PROMPT} onFocus={event => event.target.select()} /><div className="dialog-actions"><Button onClick={() => setDialog('import')}>{tr('Zurück zum Import')}</Button></div></Modal>}
    {conflict && <Modal title={tr('Zwei unterschiedliche Stände')} onClose={() => setConflict(null)}><p>{tr('Dieser Kartensatz wurde auch auf einem anderen Gerät geändert. Deine lokalen Eingaben sind weiterhin vorhanden.')}</p><div className="dialog-actions vertical"><Button onClick={() => { const remote = conflict.remote.decks.find(item => item.id === deck.id); if (remote) applyRemote(remote); else notify('Der Kartensatz wurde auf dem Server gelöscht. Exportiere zuerst deine lokalen Karten.', true); refresh(); }}>{tr('Serverstand übernehmen')}</Button><Button variant="primary" loading={busy} onClick={async () => { if (await save(conflict.local, conflict.remote, true)) { setConflict(null); refresh(); } }}>{tr('Meine Fassung speichern')}</Button><Button onClick={() => download('vokora-lokale-karten.json', { cards: cards.map(({ front, back }) => ({ front, back })) })}>{tr('Lokale Karten exportieren')}</Button></div></Modal>}
  </>;
}

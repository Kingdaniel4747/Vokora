import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, parseImport } from '../shared/learning';
import { mergeCollections } from '../shared/merge';
import { api, uid, go, download, IMPORT_PROMPT } from './api';
import { Breadcrumbs } from './Library';
import { Button, Icon, IconButton, Modal, ModeButtons, SettingsFields } from './ui';

export function Editor({ deck, user, collection, saveCollection, sessions, refresh, notify, start, importOpen }) {
  const draftKey = `vokora-editor:${user.id}:${deck.id}`;
  const initial = useRef((() => { try { return JSON.parse(localStorage.getItem(draftKey)); } catch { return null; } })());
  const [cards, setCards] = useState(initial.current?.cards || deck.cards);
  const [name, setName] = useState(initial.current?.name || deck.name);
  const [parent, setParent] = useState(initial.current ? initial.current.parent : deck.parent);
  const [preferences, setPreferences] = useState(initial.current?.settings || deck.settings || DEFAULT_SETTINGS);
  const [dialog, setDialog] = useState(importOpen ? 'import' : null), [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(''), [importText, setImportText] = useState('');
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
    try { setPreview(parseImport(importText)); setImportError(''); }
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
    <Breadcrumbs collection={collection} folderId={deck.parent} current={deck.name} />
    <section className="page-heading deck-heading"><div><h1>{deck.name}</h1><p className="muted">{cards.length} Karten <span className="dot-separator">·</span> {preferences.direction === 'back' ? 'Rückseite → Vorderseite' : preferences.direction === 'random' ? 'Beide Richtungen' : 'Vorderseite → Rückseite'}</p></div><div className="heading-actions"><Button icon="settings" onClick={() => setDialog('settings')}>Einstellungen</Button></div></section>
    <ModeButtons onStart={begin} sessions={deckSessions} />
    <section className="cards-section"><div className="section-title"><div><h2>Deine Karten <span className="count-badge">{cards.length}</span></h2><span className={`save-indicator ${dirty ? 'unsaved' : ''}`}><Icon name={dirty ? 'edit' : 'saved'} size={15} />{dirty ? 'Änderungen auf diesem Gerät' : collection.revision < 0 ? 'Auf diesem Gerät gespeichert' : 'Auf deinem Server gespeichert'}</span></div><div className="heading-actions"><Button icon="import" onClick={() => { setDialog('import'); setPreview(null); }}>Importieren</Button><Button icon="plus" onClick={() => { setCards(current => [...current, { id: uid(), front: '', back: '' }]); setQuery(''); setTimeout(() => document.querySelector('.card-row:last-child textarea')?.focus(), 0); }}>Karte hinzufügen</Button><Button icon="save" variant="primary" loading={busy} disabled={!dirty} onClick={() => save()}>Speichern</Button></div></div>
      {cards.length > 0 && <div className="card-list-search"><Icon name="search" size={18} /><input type="search" aria-label="Karten durchsuchen" placeholder="In diesem Kartensatz suchen …" value={query} onChange={event => setQuery(event.target.value)} /></div>}
      {cards.length === 0 ? <div className="empty-panel"><span className="empty-illustration"><Icon name="write" size={36} /></span><h2>Noch keine Karten</h2><div className="empty-actions"><Button icon="plus" onClick={() => setCards([{ id: uid(), front: '', back: '' }])}>Erste Karte hinzufügen</Button><Button icon="import" variant="primary" onClick={() => setDialog('import')}>Text importieren</Button></div></div>
      : <div className="card-list"><div className="card-list-head"><span>#</span><span>Vorderseite</span><span>Rückseite</span><span /></div>{cards.map((card, index) => (!query || `${card.front} ${card.back}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())) && <div className="card-row" key={card.id}><span className="card-number">{index + 1}</span><textarea rows="2" aria-label={`Karte ${index + 1} Vorderseite`} value={card.front} onChange={event => changeCard(index, 'front', event.target.value)} placeholder="Begriff" maxLength="2000" /><textarea rows="2" aria-label={`Karte ${index + 1} Rückseite`} value={card.back} onChange={event => changeCard(index, 'back', event.target.value)} placeholder="Übersetzung" maxLength="2000" /><div className="row-actions"><IconButton icon="up" label={`Karte ${index + 1} nach oben`} disabled={index === 0 || Boolean(query)} onClick={() => move(index, -1)} /><IconButton icon="down" label={`Karte ${index + 1} nach unten`} disabled={index === cards.length - 1 || Boolean(query)} onClick={() => move(index, 1)} /><IconButton icon="trash" label={`Karte ${index + 1} entfernen`} onClick={() => setCards(current => current.filter(item => item.id !== card.id))} /></div></div>)}</div>}
    </section>
    {dialog === 'settings' && <Modal title="Kartensatz-Einstellungen" onClose={() => setDialog(null)}><form className="form-stack" onSubmit={async event => { event.preventDefault(); if (await save()) setDialog(null); }}><label>Name<input value={name} onChange={event => setName(event.target.value)} required maxLength="120" /></label><label>Ordner<select value={parent || ''} onChange={event => setParent(event.target.value || null)}><option value="">Meine Sammlung</option>{collection.folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label><SettingsFields value={preferences} onChange={setPreferences} /><div className="settings-extra"><Button type="button" icon="download" onClick={() => download(`${deck.name}.json`, { format: 'vokora', version: 1, name: deck.name, cards: cards.map(({ front, back }) => ({ front, back })) })}>Exportieren</Button></div><div className="dialog-actions split"><Button type="button" variant="ghost-danger" icon="trash" onClick={() => setDialog('delete')}>Kartensatz löschen</Button><Button variant="primary" type="submit" loading={busy}>Speichern</Button></div></form></Modal>}
    {dialog === 'delete' && <Modal title="Kartensatz löschen?" onClose={() => setDialog(null)}><p>„{deck.name}“, seine {deck.cards.length} Karten und die zugehörigen direkten Lernsitzungen werden gelöscht.</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>Abbrechen</Button><Button variant="danger" onClick={async () => { try { await saveCollection({ ...collection, decks: collection.decks.filter(item => item.id !== deck.id) }); localStorage.removeItem(draftKey); go(deck.parent ? `/folder/${deck.parent}` : '/library'); refresh(); } catch (error) { notify(error.message, true); } }}>Löschen</Button></div></Modal>}
    {dialog === 'import' && <Modal title="Vokabeln importieren" wide onClose={() => setDialog(null)}>{!preview ? <div className="form-stack"><p className="muted">Foto und Prompt in deinen Chat geben. Die Antwort kopieren und hier einfügen.</p><div className="import-tools"><Button icon="clipboard" onClick={copyPrompt}>Prompt kopieren</Button><label className="button secondary file-button"><Icon name="import" />Datei öffnen<input type="file" accept=".json,.txt,application/json,text/plain" onChange={async event => { const file = event.target.files[0]; if (!file) return; if (file.size > 8 * 1024 * 1024) { setImportError('Die Datei ist zu groß.'); return; } setImportText(await file.text()); }} /></label></div><label>Text aus deinem Chat<textarea className="code-input" rows="9" placeholder={'{"cards":[{"front":"la rue","back":"die Straße"}]}'} value={importText} onChange={event => setImportText(event.target.value)} /></label>{importError && <p className="field-error" role="alert">{importError}</p>}<div className="dialog-actions"><Button onClick={() => setDialog(null)}>Abbrechen</Button><Button variant="primary" icon="next" disabled={!importText.trim()} onClick={parse}>Vorschau anzeigen</Button></div></div>
      : <div className="form-stack"><p><strong>{preview.length} Karten erkannt.</strong> Prüfe beide Seiten, bevor du sie übernimmst.</p><div className="import-preview">{preview.map((card, index) => <div key={index}><span>{index + 1}</span><textarea rows="2" disabled={busy} maxLength="2000" aria-label={`Import ${index + 1} Vorderseite`} value={card.front} onChange={event => setPreview(current => current.map((item, i) => i === index ? { ...item, front: event.target.value } : item))} /><textarea rows="2" disabled={busy} maxLength="2000" aria-label={`Import ${index + 1} Rückseite`} value={card.back} onChange={event => setPreview(current => current.map((item, i) => i === index ? { ...item, back: event.target.value } : item))} /></div>)}</div><label className="check-label"><input type="checkbox" checked={skipDuplicates} onChange={event => setSkipDuplicates(event.target.checked)} /><span>Exakt doppelte Karten überspringen</span></label><div className="dialog-actions"><Button onClick={() => setPreview(null)}>Zurück zum Text</Button><Button variant="primary" loading={busy} onClick={importCards}>Karten übernehmen</Button></div></div>}</Modal>}
    {dialog === 'prompt' && <Modal title="Prompt für deinen Chat" onClose={() => setDialog('import')}><p>Markiere und kopiere den Text. Füge ihn zusammen mit deinem Foto im Chat ein.</p><textarea className="code-input" rows="12" readOnly value={IMPORT_PROMPT} onFocus={event => event.target.select()} /><div className="dialog-actions"><Button onClick={() => setDialog('import')}>Zurück zum Import</Button></div></Modal>}
    {conflict && <Modal title="Zwei unterschiedliche Stände" onClose={() => setConflict(null)}><p>Dieser Kartensatz wurde auch auf einem anderen Gerät geändert. Deine lokalen Eingaben sind weiterhin vorhanden.</p><div className="dialog-actions vertical"><Button onClick={() => { const remote = conflict.remote.decks.find(item => item.id === deck.id); if (remote) applyRemote(remote); else notify('Der Kartensatz wurde auf dem Server gelöscht. Exportiere zuerst deine lokalen Karten.', true); refresh(); }}>Serverstand übernehmen</Button><Button variant="primary" loading={busy} onClick={async () => { if (await save(conflict.local, conflict.remote, true)) { setConflict(null); refresh(); } }}>Meine Fassung speichern</Button><Button onClick={() => download('vokora-lokale-karten.json', { cards: cards.map(({ front, back }) => ({ front, back })) })}>Lokale Karten exportieren</Button></div></Modal>}
  </>;
}

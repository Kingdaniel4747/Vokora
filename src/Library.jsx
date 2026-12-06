import React, { useEffect, useState } from 'react';
import { uid, go } from './api';
import { Button, Icon, Modal, modes } from './ui';

export function folderDecks(collection, id) {
  const folders = new Set([id]);
  let changed = true;
  while (changed) { changed = false; for (const folder of collection.folders) if (folders.has(folder.parent) && !folders.has(folder.id)) { folders.add(folder.id); changed = true; } }
  return collection.decks.filter(deck => folders.has(deck.parent));
}
export function Breadcrumbs({ collection, folderId, current }) {
  const parents = []; let id = folderId;
  while (id) { const folder = collection.folders.find(item => item.id === id); if (!folder || parents.some(item => item.id === id)) break; parents.unshift(folder); id = folder.parent; }
  return <nav className="breadcrumbs" aria-label="Ordnerpfad"><a href="#/library">Sammlung</a>{parents.map(folder => <React.Fragment key={folder.id}><Icon name="chevron" size={14} /><a href={`#/folder/${folder.id}`}>{folder.name}</a></React.Fragment>)}{current && <><Icon name="chevron" size={14} /><span aria-current="page">{current}</span></>}</nav>;
}
const SAMPLE = [
  ['la rue', 'die Straße'], ['la maison', 'das Haus'], ['aller', 'gehen, fahren'], ['le livre', 'das Buch'],
  ['apprendre', 'lernen'], ['la fenêtre', 'das Fenster'], ['bonjour', 'guten Tag'], ['la journée', 'der Tag'],
  ['le jardin', 'der Garten'], ['la voiture', 'das Auto'], ['manger', 'essen'], ['boire', 'trinken'],
  ['le soleil', 'die Sonne'], ['la pluie', 'der Regen'], ['la famille', 'die Familie'], ['le voyage', 'die Reise'],
  ['la ville', 'die Stadt'], ['la musique', 'die Musik'], ['la porte', 'die Tür'], ['écrire', 'schreiben'],
];

export function Library({ user, collection, saveCollection, sessions, refresh, notify, start, folderId, home }) {
  const [dialog, setDialog] = useState(null), [name, setName] = useState(''), [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(''), [selected, setSelected] = useState([]);
  useEffect(() => { setQuery(''); }, [folderId, home]);
  const folder = folderId ? collection.folders.find(item => item.id === folderId) : null;
  if (folderId && !folder) return <div className="empty-panel"><h1>Ordner nicht gefunden</h1><a href="#/library">Zur Sammlung</a></div>;
  const find = value => value.name.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const folders = collection.folders.filter(item => (query ? true : item.parent === folderId) && find(item));
  const decks = collection.decks.filter(item => (query ? true : item.parent === folderId) && find(item));
  const open = kind => { setDialog(kind); setName(''); };
  async function create(event) {
    event.preventDefault(); setBusy(true);
    try {
      const item = { id: uid(), name: name.trim(), parent: folderId };
      if (dialog === 'folder') await saveCollection({ ...collection, folders: [...collection.folders, item] });
      else { item.cards = []; item.settings = { ...user.preferences }; await saveCollection({ ...collection, decks: [...collection.decks, item] }); go(`/deck/${item.id}${dialog === 'import' ? '/import' : ''}`); }
      setDialog(null); notify(dialog === 'folder' ? 'Ordner erstellt.' : 'Kartensatz erstellt.');
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  async function sample() {
    setBusy(true);
    try {
      const base = 'Französisch – zum Ausprobieren'; let title = base, n = 2;
      while (collection.decks.some(deck => deck.name === title && deck.parent === folderId)) title = `${base} ${n++}`;
      const deck = { id: uid(), name: title, parent: folderId, settings: { ...user.preferences, testCount: 20 }, cards: SAMPLE.map(([front, back]) => ({ id: uid(), front, back })) };
      await saveCollection({ ...collection, decks: [...collection.decks, deck] }); go(`/deck/${deck.id}`);
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  const toggle = ids => setSelected(current => ids.every(id => current.includes(id)) ? current.filter(id => !ids.includes(id)) : [...new Set([...current, ...ids])]);
  const activeSelection = selected.filter(id => collection.decks.some(deck => deck.id === id));
  const cardCount = collection.decks.reduce((sum, deck) => sum + deck.cards.length, 0);
  return <>
    {!home && <Breadcrumbs collection={collection} folderId={folderId} />}
    <section className="page-heading"><div><p className="eyebrow">{home ? 'DEIN LERNRAUM' : folderId ? 'ORDNER' : 'ALLES AN EINEM ORT'}</p><h1>{home ? `Hallo, ${user.username}.` : folder?.name || 'Deine Sammlung'}</h1><p className="muted">{home ? 'Ein guter Moment, um ein paar Wörter zu lernen.' : 'Deine Wörter, so sortiert, wie es für dich passt.'}</p></div><div className="heading-actions"><Button icon="import" onClick={() => open('import')}>Importieren</Button><Button icon="plus" variant="primary" onClick={() => open('deck')}>Kartensatz erstellen</Button></div></section>
    {home && sessions.length > 0 && <section className="resume-section"><div className="section-title"><h2>Weiter, wo du warst</h2><span className="muted small">Deine offenen Runden</span></div><div className="resume-grid">{sessions.map(session => {
      const state = session.state, mode = modes.find(item => item.id === state.mode);
      const count = state.mode === 'test' ? Object.values(state.answers).filter(value => value.trim()).length : state.done.length;
      return <button className="resume-card" key={session.id} onClick={() => go(`/study/${session.id}`)}><span className="square-icon"><Icon name={mode.icon} /></span><span className="resume-info"><strong>{state.source.title}</strong><small>{mode.label} · {count} von {state.cards.length}</small><span className="mini-track"><span style={{ width: `${count / state.cards.length * 100}%` }} /></span></span><Icon name="play" size={19} /></button>;
    })}</div></section>}
    <section><div className="section-title library-title"><div><h2>{home ? 'Deine Sammlung' : 'In diesem Ordner'}</h2><span className="muted small">{home ? `${collection.decks.length} ${collection.decks.length === 1 ? 'Kartensatz' : 'Kartensätze'} · ${cardCount} Karten` : `${folders.length} Ordner · ${decks.length} ${decks.length === 1 ? 'Kartensatz' : 'Kartensätze'}`}</span></div><div className="library-tools"><div className="search-box"><Icon name="search" size={18} /><input type="search" aria-label="Sammlung durchsuchen" placeholder="Suchen …" value={query} onChange={event => setQuery(event.target.value)} /></div><Button icon="folderPlus" onClick={() => open('folder')}>Neuer Ordner</Button></div></div>
      {folders.length + decks.length === 0 ? <div className="empty-panel"><span className="empty-illustration"><Icon name={query ? 'search' : 'cards'} size={43} /></span><h2>{query ? 'Nichts gefunden' : 'Platz für deine nächsten Wörter.'}</h2><p>{query ? 'Versuche einen anderen Suchbegriff.' : 'Erstelle deinen ersten Kartensatz oder übernimm Vokabeln aus einem Chat.'}</p>{!query && <><div className="empty-actions"><Button icon="plus" variant="primary" onClick={() => open('deck')}>Ersten Kartensatz erstellen</Button><Button icon="import" onClick={() => open('import')}>Vokabeln importieren</Button></div><button className="text-button" disabled={busy} onClick={sample}>Oder mit 20 französischen Beispielkarten ausprobieren <Icon name="next" size={16} /></button></>}</div>
      : <div className="collection-grid">{folders.map(item => {
        const ids = folderDecks(collection, item.id).map(deck => deck.id);
        return <article className="collection-card folder-card" key={item.id}><div className="card-top"><span className="square-icon folder-color"><Icon name="folder" size={25} /></span>{ids.length > 0 && <input type="checkbox" aria-label={`${item.name} zum gemeinsamen Lernen auswählen`} checked={ids.every(id => activeSelection.includes(id))} onChange={() => toggle(ids)} />}</div><a className="card-title-link" href={`#/folder/${item.id}`}><h3>{item.name}</h3></a><p className="muted small">{ids.length} Kartensätze</p><div className="card-bottom"><span>Ordner öffnen</span><Icon name="next" size={17} /></div></article>;
      })}{decks.map(item => <article className={`collection-card ${activeSelection.includes(item.id) ? 'selected' : ''}`} key={item.id}><div className="card-top"><span className="square-icon"><Icon name="cards" size={25} /></span><input type="checkbox" aria-label={`${item.name} zum gemeinsamen Lernen auswählen`} checked={activeSelection.includes(item.id)} onChange={() => toggle([item.id])} /></div><a className="card-title-link" href={`#/deck/${item.id}`}><h3>{item.name}</h3></a><p className="muted small">{item.cards.length} Karten</p><div className="card-bottom"><span>Kartensatz öffnen</span><Icon name="next" size={17} /></div></article>)}</div>}
    </section>
    {folder && <div className="folder-actions"><Button icon="edit" onClick={() => { setName(folder.name); setDialog('rename'); }}>Umbenennen</Button><Button icon="trash" variant="ghost-danger" onClick={() => setDialog('delete')}>Ordner löschen</Button></div>}
    {activeSelection.length > 0 && <div className="selection-bar"><span><strong>{activeSelection.length}</strong> Kartensätze ausgewählt</span><div>{modes.map(mode => <Button key={mode.id} icon={mode.icon} onClick={() => start(activeSelection, mode.id)}>{mode.label}</Button>)}<button className="text-button" onClick={() => setSelected([])}>Aufheben</button></div></div>}
    {dialog && !['delete', 'rename'].includes(dialog) && <Modal title={dialog === 'folder' ? 'Neuer Ordner' : 'Neuer Kartensatz'} onClose={() => setDialog(null)}><form className="form-stack" onSubmit={create}><p className="muted">{dialog === 'folder' ? 'Ordner helfen dir, Sprachen und Lektionen zu sortieren.' : 'Gib deinem Kartensatz einen Namen. Danach kommen deine Wörter.'}</p><label>Name<input autoFocus required maxLength="120" value={name} onChange={event => setName(event.target.value)} placeholder={dialog === 'folder' ? 'Zum Beispiel Französisch' : 'Zum Beispiel Lektion 7a'} /></label><div className="dialog-actions"><Button type="button" onClick={() => setDialog(null)}>Abbrechen</Button><Button variant="primary" loading={busy} type="submit">{dialog === 'import' ? 'Weiter zum Import' : 'Erstellen'}</Button></div></form></Modal>}
    {dialog === 'rename' && <Modal title="Ordner umbenennen" onClose={() => setDialog(null)}><form className="form-stack" onSubmit={async event => { event.preventDefault(); try { await saveCollection({ ...collection, folders: collection.folders.map(item => item.id === folder.id ? { ...item, name } : item) }); setDialog(null); } catch (error) { notify(error.message, true); } }}><label>Name<input autoFocus required value={name} onChange={event => setName(event.target.value)} /></label><Button variant="primary" type="submit">Speichern</Button></form></Modal>}
    {dialog === 'delete' && <Modal title="Ordner löschen?" onClose={() => setDialog(null)}><p>„{folder.name}“ und alle enthaltenen Ordner, {folderDecks(collection, folder.id).length} Kartensätze sowie deren Sitzungen werden gelöscht.</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>Abbrechen</Button><Button variant="danger" onClick={async () => { try { const remove = new Set([folder.id]); let changed = true; while (changed) { changed = false; for (const item of collection.folders) if (remove.has(item.parent) && !remove.has(item.id)) { remove.add(item.id); changed = true; } } await saveCollection({ ...collection, folders: collection.folders.filter(item => !remove.has(item.id)), decks: collection.decks.filter(item => !remove.has(item.parent)) }); setDialog(null); go('/library'); refresh(); } catch (error) { notify(error.message, true); } }}>Löschen</Button></div></Modal>}
  </>;
}

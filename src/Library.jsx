import React, { useEffect, useRef, useState } from 'react';
import { uid, go } from './api';
import { descendantFolders, reorderItem } from '../shared/collection';
import { TileMenu, MoveDialog } from './CollectionActions';
import { Button, Icon, IconButton, Modal, modes } from './ui';

export function folderDecks(collection, id) {
  const folders = descendantFolders(collection, id);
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
  const [query, setQuery] = useState(''), [searchOpen, setSearchOpen] = useState(false), [selected, setSelected] = useState([]);
  const [organizing, setOrganizing] = useState(false), [managed, setManaged] = useState([]), [action, setAction] = useState(null);
  const search = useRef(null);
  useEffect(() => { setQuery(''); setSearchOpen(false); setManaged([]); }, [folderId, home]);
  useEffect(() => { if (searchOpen) search.current?.focus(); }, [searchOpen]);
  const folder = folderId ? collection.folders.find(item => item.id === folderId) : null;
  if (folderId && !folder) return <div className="empty-panel"><h1>Ordner nicht gefunden</h1><a href="#/library">Zur Sammlung</a></div>;
  const find = value => value.name.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const folders = collection.folders.filter(item => (query ? true : item.parent === folderId) && find(item));
  const decks = collection.decks.filter(item => (query ? true : item.parent === folderId) && find(item));
  const activeSelection = selected.filter(id => collection.decks.some(deck => deck.id === id));
  const activeManaged = managed.filter(id => [...collection.folders, ...collection.decks].some(item => item.id === id));
  const open = kind => { setDialog(kind); setName(''); };
  const toggle = ids => setSelected(current => ids.every(id => current.includes(id)) ? current.filter(id => !ids.includes(id)) : [...new Set([...current, ...ids])]);
  const toggleManaged = id => setManaged(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  const chooseAction = value => { setName(value.item.name); setAction(value); };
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
      const base = 'Französisch – Beispiel'; let title = base, n = 2;
      while (collection.decks.some(deck => deck.name === title && deck.parent === folderId)) title = `${base} ${n++}`;
      const deck = { id: uid(), name: title, parent: folderId, settings: { ...user.preferences, testCount: 20 }, cards: SAMPLE.map(([front, back]) => ({ id: uid(), front, back })) };
      await saveCollection({ ...collection, decks: [...collection.decks, deck] }); go(`/deck/${deck.id}`);
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  async function rename(event) {
    event.preventDefault(); setBusy(true);
    try {
      const key = action.kind === 'folder' ? 'folders' : 'decks';
      await saveCollection({ ...collection, [key]: collection[key].map(item => item.id === action.item.id ? { ...item, name: name.trim() } : item) });
      setAction(null); notify('Umbenannt.');
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try {
      const ids = action.kind === 'folder' ? descendantFolders(collection, action.item.id) : new Set();
      await saveCollection({ ...collection, folders: collection.folders.filter(item => !ids.has(item.id)), decks: collection.decks.filter(item => action.kind === 'folder' ? !ids.has(item.parent) : item.id !== action.item.id) });
      setAction(null); refresh(); notify('Gelöscht.');
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  async function reorder(item, offset) {
    setBusy(true);
    try { await saveCollection(reorderItem(collection, item.id, offset)); }
    catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  function tile(item, kind) {
    const ids = kind === 'folder' ? folderDecks(collection, item.id).map(deck => deck.id) : [item.id];
    const checked = organizing ? activeManaged.includes(item.id) : ids.length > 0 && ids.every(id => activeSelection.includes(id));
    const siblings = collection[kind === 'folder' ? 'folders' : 'decks'].filter(value => value.parent === item.parent);
    const position = siblings.findIndex(value => value.id === item.id);
    return <article className={`collection-card ${kind === 'folder' ? 'folder-card' : ''} ${checked ? 'selected' : ''}`} key={item.id}>
      <div className="card-top"><span className={`square-icon ${kind === 'folder' ? 'folder-color' : ''}`}><Icon name={kind === 'folder' ? 'folder' : 'cards'} size={25} /></span><div className="card-top-controls">{(organizing || ids.length > 0) && <input type="checkbox" aria-label={organizing ? `${item.name} auswählen` : `${item.name} zum gemeinsamen Lernen auswählen`} checked={checked} onChange={() => organizing ? toggleManaged(item.id) : toggle(ids)} />}<TileMenu item={item} kind={kind} onAction={chooseAction} /></div></div>
      <a className="card-title-link" href={`#/${kind === 'folder' ? 'folder' : 'deck'}/${item.id}`}><h3>{item.name}</h3></a>
      <p className="muted small">{kind === 'folder' ? `${ids.length} ${ids.length === 1 ? 'Kartensatz' : 'Kartensätze'}` : `${item.cards.length} Karten`}</p>
      {organizing && <div className="tile-order"><IconButton icon="up" label={`${item.name} nach oben`} disabled={busy || Boolean(query) || position === 0} onClick={() => reorder(item, -1)} /><IconButton icon="down" label={`${item.name} nach unten`} disabled={busy || Boolean(query) || position === siblings.length - 1} onClick={() => reorder(item, 1)} /></div>}
    </article>;
  }
  return <>
    {!home && <Breadcrumbs collection={collection} folderId={folderId} />}
    <section className="page-heading collection-heading"><h1>{home ? `Hallo ${user.username.charAt(0).toLocaleUpperCase()}${user.username.slice(1)}` : folder?.name || 'Deine Sammlung'}</h1><div className="collection-toolbar" aria-label="Sammlungsaktionen"><IconButton icon="search" label="Suche" aria-expanded={searchOpen} aria-controls="collection-search" onClick={() => { setSearchOpen(!searchOpen); if (searchOpen) setQuery(''); }} /><IconButton icon="import" label="Importieren" onClick={() => open('import')} /><IconButton icon="folderPlus" label="Neuer Ordner" onClick={() => open('folder')} /><IconButton icon="move" label={organizing ? 'Anordnen beenden' : 'Anordnen'} aria-pressed={organizing} onClick={() => { setOrganizing(!organizing); setManaged([]); setSelected([]); }} /><IconButton icon="plus" label="Kartensatz erstellen" className="primary-icon" onClick={() => open('deck')} /></div></section>
    {home && sessions.length > 0 && <section className="resume-section"><div className="section-title"><h2>Weiter, wo du warst</h2></div><div className="resume-grid">{sessions.map(session => {
      const state = session.state, mode = modes.find(item => item.id === state.mode);
      const count = state.mode === 'test' ? Object.values(state.answers).filter(value => value.trim()).length : state.done.length;
      return <button className="resume-card" key={session.id} onClick={() => go(`/study/${session.id}`)}><span className="square-icon"><Icon name={mode.icon} /></span><span className="resume-info"><strong>{state.source.title}</strong><small>{mode.label} · {count} von {state.cards.length}</small><span className="mini-track"><span style={{ width: `${count / state.cards.length * 100}%` }} /></span></span><Icon name="play" size={19} /></button>;
    })}</div></section>}
    <section><div className="section-title library-title"><div><h2>{home ? 'Deine Sammlung' : 'In diesem Ordner'}</h2>{!home && <span className="muted small">{folders.length} Ordner · {decks.length} {decks.length === 1 ? 'Kartensatz' : 'Kartensätze'}</span>}</div></div>
      {searchOpen && <div className="collection-search-row"><Icon name="search" size={18} /><input id="collection-search" ref={search} type="search" aria-label="Sammlung durchsuchen" placeholder="Suchen …" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') { setSearchOpen(false); setQuery(''); } }} /><IconButton icon="x" label="Suche schließen" onClick={() => { setSearchOpen(false); setQuery(''); }} /></div>}
      {folders.length + decks.length === 0 ? <div className="empty-panel"><span className="empty-illustration"><Icon name={query ? 'search' : 'cards'} size={38} /></span><h2>{query ? 'Keine Treffer' : 'Noch keine Kartensätze'}</h2>{!query && <><div className="empty-actions"><Button icon="plus" variant="primary" onClick={() => open('deck')}>Kartensatz erstellen</Button><Button icon="import" onClick={() => open('import')}>Importieren</Button></div><button className="text-button" disabled={busy} onClick={sample}>20 Beispielkarten laden</button></>}</div>
      : <div className="collection-grid">{folders.map(item => tile(item, 'folder'))}{decks.map(item => tile(item, 'deck'))}</div>}
    </section>
    {organizing ? <div className="selection-bar"><span>{activeManaged.length ? `${activeManaged.length} ausgewählt` : 'Ordner und Kartensätze auswählen'}</span><div><Button icon="folder" disabled={!activeManaged.length} onClick={() => setAction({ type: 'move', ids: activeManaged })}>Verschieben</Button><Button onClick={() => { setOrganizing(false); setManaged([]); }}>Fertig</Button></div></div>
      : activeSelection.length > 0 && <div className="selection-bar"><span><strong>{activeSelection.length}</strong> Kartensätze ausgewählt</span><div>{modes.map(mode => <Button key={mode.id} icon={mode.icon} onClick={() => start(activeSelection, mode.id)}>{mode.label}</Button>)}<button className="text-button" onClick={() => setSelected([])}>Aufheben</button></div></div>}
    {dialog && <Modal title={dialog === 'folder' ? 'Neuer Ordner' : 'Neuer Kartensatz'} onClose={() => setDialog(null)}><form className="form-stack" onSubmit={create}><label>Name<input autoFocus required maxLength="120" value={name} onChange={event => setName(event.target.value)} /></label><div className="dialog-actions"><Button type="button" onClick={() => setDialog(null)}>Abbrechen</Button><Button variant="primary" loading={busy} type="submit">{dialog === 'import' ? 'Weiter zum Import' : 'Erstellen'}</Button></div></form></Modal>}
    {action?.type === 'rename' && <Modal title="Umbenennen" onClose={() => setAction(null)}><form className="form-stack" onSubmit={rename}><label>Name<input autoFocus required maxLength="120" value={name} onChange={event => setName(event.target.value)} /></label><div className="dialog-actions"><Button type="button" onClick={() => setAction(null)}>Abbrechen</Button><Button variant="primary" loading={busy} type="submit">Speichern</Button></div></form></Modal>}
    {action?.type === 'move' && <MoveDialog collection={collection} ids={action.ids || [action.item.id]} saveCollection={saveCollection} notify={notify} onClose={() => setAction(null)} onMoved={() => setManaged([])} />}
    {action?.type === 'delete' && <Modal title={action.kind === 'folder' ? 'Ordner löschen?' : 'Kartensatz löschen?'} onClose={() => setAction(null)}><p>„{action.item.name}“{action.kind === 'folder' ? `, alle Unterordner und ${folderDecks(collection, action.item.id).length} enthaltene Kartensätze` : ` und ${action.item.cards.length} Karten`} sowie die zugehörigen Sitzungen werden gelöscht.</p><div className="dialog-actions"><Button onClick={() => setAction(null)}>Abbrechen</Button><Button variant="danger" loading={busy} onClick={remove}>Löschen</Button></div></Modal>}
  </>;
}

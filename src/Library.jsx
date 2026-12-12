import React, { useState } from 'react';
import { Flows } from './Flows';
import { api, uid, go } from './api';
import { descendantFolders } from '../shared/collection';
import { TileMenu, MoveDialog } from './CollectionActions';
import { Button, Icon, IconButton, Modal, modes } from './ui';
import { tr, getLanguage } from './i18n';

export function folderDecks(collection, id) {
  const folders = descendantFolders(collection, id);
  return collection.decks.filter(deck => folders.has(deck.parent));
}
export function Breadcrumbs({ collection, folderId, current }) {
  const parents = []; let id = folderId;
  while (id) { const folder = collection.folders.find(item => item.id === id); if (!folder || parents.some(item => item.id === id)) break; parents.unshift(folder); id = folder.parent; }
  return <nav className="breadcrumbs" aria-label={tr('Ordnerpfad')}><a href="#/library">{tr('Sammlung')}</a>{parents.map(folder => <React.Fragment key={folder.id}><Icon name="chevron" size={14} /><a href={`#/folder/${folder.id}`}>{folder.name}</a></React.Fragment>)}{current && <><Icon name="chevron" size={14} /><span aria-current="page">{current}</span></>}</nav>;
}
const SAMPLE = [
  ['la rue', 'die Straße'], ['la maison', 'das Haus'], ['aller', 'gehen, fahren'], ['le livre', 'das Buch'],
  ['apprendre', 'lernen'], ['la fenêtre', 'das Fenster'], ['bonjour', 'guten Tag'], ['la journée', 'der Tag'],
  ['le jardin', 'der Garten'], ['la voiture', 'das Auto'], ['manger', 'essen'], ['boire', 'trinken'],
  ['le soleil', 'die Sonne'], ['la pluie', 'der Regen'], ['la famille', 'die Familie'], ['le voyage', 'die Reise'],
  ['la ville', 'die Stadt'], ['la musique', 'die Musik'], ['la porte', 'die Tür'], ['écrire', 'schreiben'],
];
// English speakers get the same French words with English translations.
const SAMPLE_EN = ['the street', 'the house', 'to go', 'the book', 'to learn', 'the window', 'good morning', 'the day', 'the garden', 'the car', 'to eat', 'to drink', 'the sun', 'the rain', 'the family', 'the journey', 'the city', 'the music', 'the door', 'to write'];
const sampleCards = () => getLanguage() === 'de' ? SAMPLE : SAMPLE.map(([front], index) => [front, SAMPLE_EN[index]]);

export function Library({ user, flows, collection, saveCollection, sessions, refresh, notify, start, folderId, home, query, onCreate }) {
  const [name, setName] = useState(''), [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState([]);
  const [action, setAction] = useState(null);
  const [ending, setEnding] = useState(null);
  const folder = folderId ? collection.folders.find(item => item.id === folderId) : null;
  if (folderId && !folder) return <div className="empty-panel"><h1>{tr('Ordner nicht gefunden')}</h1><a href="#/library">{tr('Zur Sammlung')}</a></div>;
  const find = value => value.name.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const folders = collection.folders.filter(item => (query ? true : item.parent === folderId) && find(item));
  const decks = collection.decks.filter(item => (query ? true : item.parent === folderId) && find(item));
  const activeSelection = selected.filter(id => collection.decks.some(deck => deck.id === id));
  const toggle = ids => setSelected(current => ids.every(id => current.includes(id)) ? current.filter(id => !ids.includes(id)) : [...new Set([...current, ...ids])]);
  const chooseAction = value => { setName(value.item.name); setAction(value); };
  async function sample() {
    setBusy(true);
    try {
      const base = tr('Französisch – Beispiel'); let title = base, n = 2;
      while (collection.decks.some(deck => deck.name === title && deck.parent === folderId)) title = `${base} ${n++}`;
      const deck = { id: uid(), name: title, parent: folderId, settings: { ...user.preferences, testCount: 20 }, cards: sampleCards().map(([front, back]) => ({ id: uid(), front, back })) };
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
  async function endSession() {
    setBusy(true);
    try {
      await api(`/sessions/${ending.id}`, { method: 'DELETE', body: { revision: ending.revision } });
      localStorage.removeItem(`vokora-session:${user.id}:${ending.id}`);
      setEnding(null); await refresh(); notify('Lernrunde beendet.');
    } catch (error) {
      if (error.status === 404) { setEnding(null); await refresh(); }
      else { if (error.status === 409) setEnding(error.current); notify(error.message, true); }
    } finally { setBusy(false); }
  }
  function tile(item, kind) {
    const ids = kind === 'folder' ? folderDecks(collection, item.id).map(deck => deck.id) : [item.id];
    const checked = ids.length > 0 && ids.every(id => activeSelection.includes(id));
    return <article className={`collection-card ${kind === 'folder' ? 'folder-card' : ''} ${checked ? 'selected' : ''}`} key={item.id}>
      <div className="card-top"><span className={`square-icon ${kind === 'folder' ? 'folder-color' : ''}`}><Icon name={kind === 'folder' ? 'folder' : 'cards'} size={25} /></span><div className="card-top-controls">{(ids.length > 0) && <input type="checkbox" aria-label={tr('{name} zum gemeinsamen Lernen auswählen', { name: item.name })} checked={checked} onChange={() => toggle(ids)} />}<TileMenu item={item} kind={kind} onAction={chooseAction} /></div></div>
      <a className="card-title-link" href={`#/${kind === 'folder' ? 'folder' : 'deck'}/${item.id}`}><h3>{item.name}</h3></a>
      <p className="muted small">{kind === 'folder' ? tr(ids.length === 1 ? '{n} Kartensatz' : '{n} Kartensätze', { n: ids.length }) : tr('{n} Karten', { n: item.cards.length })}</p>
    </article>;
  }
  return <>
    {!home && <Breadcrumbs collection={collection} folderId={folderId} />}
    <section className="page-heading collection-heading"><h1>{home ? tr('Hallo {name}', { name: `${user.username.charAt(0).toLocaleUpperCase()}${user.username.slice(1)}` }) : folder?.name || tr('Deine Sammlung')}</h1></section>
    {home && sessions.length > 0 && <section className="resume-section"><div className="section-title"><h2>{tr('Weiter, wo du warst')}</h2></div><div className="resume-grid">{sessions.map(session => {
      const state = session.state, mode = modes.find(item => item.id === state.mode);
      const count = state.mode === 'test' ? Object.values(state.answers).filter(value => value.trim()).length : state.done.length;
      return <article className="resume-card" key={session.id}><button className="resume-open" onClick={() => go(`/study/${session.id}`)}><span className="square-icon"><Icon name={mode.icon} /></span><span className="resume-info"><strong>{tr(state.source.title)}</strong><small>{mode.label} · {count} von {state.cards.length}</small><span className="mini-track"><span style={{ width: `${count / state.cards.length * 100}%` }} /></span></span><Icon name="play" size={19} /></button><IconButton icon="x" label={tr('{title} – {mode}: Lernrunde beenden', { title: tr(state.source.title), mode: mode.label })} onClick={() => setEnding(session)} /></article>;
    })}</div></section>}
    <section><div className="section-title library-title"><div><h2>{tr(home ? 'Deine Sammlung' : 'In diesem Ordner')}</h2>{!home && <span className="muted small">{tr('{n} Ordner', { n: folders.length })} · {tr(decks.length === 1 ? '{n} Kartensatz' : '{n} Kartensätze', { n: decks.length })}</span>}</div></div>
      {folders.length + decks.length === 0 ? <div className="empty-panel"><span className="empty-illustration"><Icon name={query ? 'search' : 'cards'} size={38} /></span><h2>{tr(query ? 'Keine Treffer' : 'Noch keine Kartensätze')}</h2>{!query && <><div className="empty-actions"><Button icon="plus" variant="primary" onClick={() => onCreate('deck')}>{tr('Kartensatz erstellen')}</Button><Button icon="import" onClick={() => onCreate('import')}>{tr('Importieren')}</Button></div><button className="text-button" disabled={busy} onClick={sample}>{tr('20 Beispielkarten laden')}</button></>}</div>
      : <div className="collection-grid">{folders.map(item => tile(item, 'folder'))}{decks.map(item => tile(item, 'deck'))}</div>}
    </section>
    {home && <Flows {...{flows, collection, user, refresh, notify}} />}
    {activeSelection.length > 0 && <div className="selection-bar"><span><strong>{activeSelection.length}</strong> {tr('Kartensätze ausgewählt')}</span><div>{modes.map(mode => <Button key={mode.id} icon={mode.icon} onClick={() => start(activeSelection, mode.id)}>{mode.label}</Button>)}<button className="text-button" onClick={() => setSelected([])}>{tr('Aufheben')}</button></div></div>}
    {ending && <Modal title={tr('Lernrunde beenden?')} onClose={() => { if (!busy) setEnding(null); }}><p>{tr('Der Zwischenstand für „{title}“ wird entfernt. Deine Karten bleiben erhalten.', { title: tr(ending.state.source.title) })}</p><div className="dialog-actions"><Button disabled={busy} onClick={() => setEnding(null)}>{tr('Abbrechen')}</Button><Button variant="danger" loading={busy} onClick={endSession}>{tr('Beenden')}</Button></div></Modal>}
    {action?.type === 'rename' && <Modal title={tr('Umbenennen')} onClose={() => setAction(null)}><form className="form-stack" onSubmit={rename}><label>{tr('Name')}<input autoFocus required maxLength="120" value={name} onChange={event => setName(event.target.value)} /></label><div className="dialog-actions"><Button type="button" onClick={() => setAction(null)}>{tr('Abbrechen')}</Button><Button variant="primary" loading={busy} type="submit">{tr('Speichern')}</Button></div></form></Modal>}
    {action?.type === 'move' && <MoveDialog collection={collection} itemId={action.item.id} saveCollection={saveCollection} notify={notify} onClose={() => setAction(null)} />}
    {action?.type === 'delete' && <Modal title={tr(action.kind === 'folder' ? 'Ordner löschen?' : 'Kartensatz löschen?')} onClose={() => setAction(null)}><p>{action.kind === 'folder' ? tr('„{name}“, alle Unterordner und {n} enthaltene Kartensätze sowie die zugehörigen Sitzungen werden gelöscht.', { name: action.item.name, n: folderDecks(collection, action.item.id).length }) : tr('„{name}“ und {n} Karten sowie die zugehörigen Sitzungen werden gelöscht.', { name: action.item.name, n: action.item.cards.length })}</p><div className="dialog-actions"><Button onClick={() => setAction(null)}>{tr('Abbrechen')}</Button><Button variant="danger" loading={busy} onClick={remove}>{tr('Löschen')}</Button></div></Modal>}
  </>;
}

import React, { useEffect, useRef, useState } from 'react';
import { descendantFolders, folderPath, moveItems } from '../shared/collection';
import { Button, Icon, Modal } from './ui';

export function TileMenu({ item, kind, onAction }) {
  const ref = useRef(null);
  useEffect(() => {
    const outside = event => { if (ref.current && !ref.current.contains(event.target)) ref.current.open = false; };
    const escape = event => { if (event.key === 'Escape' && ref.current?.open) { ref.current.open = false; ref.current.querySelector('summary').focus(); } };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  const action = type => { ref.current.open = false; onAction({ type, item, kind }); };
  return <details ref={ref} className="tile-menu"><summary className="icon-button" aria-label={`Aktionen für ${item.name}`} title="Aktionen"><Icon name="dots" /></summary><div className="tile-menu-items"><button onClick={() => action('rename')}><Icon name="edit" size={18} />Umbenennen</button><button onClick={() => action('move')}><Icon name="folder" size={18} />Verschieben</button><button className="delete-action" onClick={() => action('delete')}><Icon name="trash" size={18} />Löschen</button></div></details>;
}

export function MoveDialog({ collection, ids, saveCollection, notify, onClose, onMoved }) {
  const items = [...collection.folders, ...collection.decks].filter(item => ids.includes(item.id));
  const [target, setTarget] = useState(items[0]?.parent || null), [query, setQuery] = useState(''), [busy, setBusy] = useState(false);
  const forbidden = new Set();
  for (const folder of collection.folders) if (ids.includes(folder.id)) for (const id of descendantFolders(collection, folder.id)) forbidden.add(id);
  const options = [{ id: null, name: 'Deine Sammlung', path: '' }, ...collection.folders.map(folder => ({ ...folder, path: folderPath(collection, folder.id) })).sort((a, b) => a.path.localeCompare(b.path, 'de'))].filter(item => !query || `${item.name} ${item.path}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  async function submit(event) {
    event.preventDefault(); setBusy(true);
    try { await saveCollection(moveItems(collection, ids, target)); notify(items.length === 1 ? 'Verschoben.' : `${items.length} Elemente verschoben.`); onMoved?.(); onClose(); }
    catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  function navigateTargets(event) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || busy) return;
    event.preventDefault();
    const allowed = options.filter(item => !forbidden.has(item.id));
    if (!allowed.length) return;
    const current = allowed.findIndex(item => item.id === target);
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? allowed.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + allowed.length) % allowed.length;
    setTarget(allowed[index].id);
    event.currentTarget.querySelectorAll('button:not(:disabled)')[index]?.focus();
  }
  return <Modal title="Verschieben" onClose={() => !busy && onClose()}><form className="form-stack" onSubmit={submit}><p className="move-selection">{items.length === 1 ? items[0].name : `${items.length} Elemente`}</p><label>Zielordner<input type="search" placeholder="Ordner suchen …" value={query} onChange={event => setQuery(event.target.value)} aria-label="Zielordner suchen" /></label><div className="folder-picker" role="radiogroup" aria-label="Zielordner" onKeyDown={navigateTargets}>{options.map(item => <button key={item.id || 'root'} type="button" role="radio" aria-checked={target === item.id} disabled={forbidden.has(item.id) || busy} className={target === item.id ? 'chosen' : ''} onClick={() => setTarget(item.id)}><Icon name={item.id ? 'folder' : 'book'} /><span><strong>{item.name}</strong>{item.id && <small>{item.path}</small>}</span>{target === item.id && <Icon name="check" size={18} />}</button>)}{!options.length && <p className="muted small">Keine Ordner gefunden.</p>}</div><div className="dialog-actions"><Button type="button" onClick={onClose} disabled={busy}>Abbrechen</Button><Button type="submit" variant="primary" loading={busy} disabled={!items.length || forbidden.has(target) || items.every(item => item.parent === target)}>Hierher verschieben</Button></div></form></Modal>;
}

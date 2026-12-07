import React, { useEffect, useRef, useState } from 'react';
import { go, uid } from './api';
import { Brand, Button, Icon, IconButton, Modal } from './ui';

export function Header({ user, section, theme, setTheme, query, onSearch, onCreate }) {
  const menu = useRef(null), search = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const outside = event => { if (!menu.current?.contains(event.target) && menu.current) menu.current.open = false; };
    const escape = event => { if (event.key === 'Escape' && menu.current?.open) { menu.current.open = false; menu.current.querySelector('summary').focus(); } };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  useEffect(() => { if (searchOpen) search.current?.focus(); }, [searchOpen]);
  const create = kind => { menu.current.open = false; onCreate(kind); };
  return <header className="topbar"><div className={`topbar-inner ${searchOpen ? 'search-expanded' : ''}`}>
    <a href="#/" className="brand-link" aria-label="Vokora Startseite"><Brand /></a>
    <nav aria-label="Hauptnavigation"><a href="#/" className={!section ? 'active' : ''}><Icon name="home" size={19} /><span>Start</span></a><a href="#/library" className={['library', 'folder', 'deck'].includes(section) ? 'active' : ''}><Icon name="book" size={19} /><span>Sammlung</span></a></nav>
    <div className="header-search"><Icon name="search" size={22} /><input ref={search} type="search" aria-label="Sammlung durchsuchen" placeholder="Sammlung durchsuchen" value={query} onChange={event => onSearch(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') { onSearch(''); setSearchOpen(false); } }} />{(query || searchOpen) && <IconButton icon="x" label="Suche schließen" onClick={() => { onSearch(''); setSearchOpen(false); }} />}</div>
    <div className="topbar-actions"><IconButton className="mobile-search-toggle" icon="search" label="Suche" aria-expanded={searchOpen} onClick={() => setSearchOpen(!searchOpen)} />
      <details ref={menu} className="create-menu"><summary aria-label="Erstellen"><Icon name="plus" size={21} /><span>Erstellen</span></summary><div className="create-menu-items"><button onClick={() => create('deck')}><Icon name="cards" size={25} />Kartensatz</button><button onClick={() => create('folder')}><Icon name="folder" size={25} />Ordner</button><button onClick={() => create('import')}><Icon name="import" size={25} />Importieren</button></div></details>
      <IconButton icon={theme === 'light' ? 'moon' : 'sun'} label={theme === 'light' ? 'Dunkler Modus' : 'Heller Modus'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} /><a href="#/settings" className={`account-button ${section === 'settings' ? 'active' : ''}`} aria-label="Einstellungen"><span className="avatar">{user.username.slice(0, 1).toUpperCase()}</span><span>{user.username}</span><Icon name="settings" size={17} /></a>
    </div>
  </div></header>;
}

export function CreateDialog({ kind, parent, user, collection, saveCollection, notify, onClose }) {
  const [name, setName] = useState(''), [busy, setBusy] = useState(false);
  async function create(event) {
    event.preventDefault(); setBusy(true);
    try {
      const item = { id: uid(), name: name.trim(), parent };
      if (kind === 'folder') await saveCollection({ ...collection, folders: [...collection.folders, item] });
      else { item.cards = []; item.settings = { ...user.preferences }; await saveCollection({ ...collection, decks: [...collection.decks, item] }); go(`/deck/${item.id}${kind === 'import' ? '/import' : ''}`); }
      onClose(); notify(kind === 'folder' ? 'Ordner erstellt.' : 'Kartensatz erstellt.');
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  return <Modal title={kind === 'folder' ? 'Neuer Ordner' : 'Neuer Kartensatz'} onClose={onClose}><form className="form-stack" onSubmit={create}><label>Name<input autoFocus required maxLength="120" value={name} onChange={event => setName(event.target.value)} /></label><div className="dialog-actions"><Button type="button" onClick={onClose}>Abbrechen</Button><Button variant="primary" loading={busy} type="submit">{kind === 'import' ? 'Weiter zum Import' : 'Erstellen'}</Button></div></form></Modal>;
}

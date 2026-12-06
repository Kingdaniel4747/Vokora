import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, go } from './api';
import { Auth } from './Auth';
import { Library } from './Library';
import { Editor } from './Editor';
import { Study } from './Study';
import { Settings } from './Settings';
import { Brand, Button, Icon, IconButton, modes } from './ui';

export function App() {
  const [boot, setBoot] = useState(null), [fatal, setFatal] = useState('');
  const [route, setRoute] = useState(location.hash.slice(1) || '/');
  const [collection, setCollection] = useState(null), [sessions, setSessions] = useState([]);
  const [toast, setToast] = useState(null), [theme, setTheme] = useState(localStorage.getItem('vokora-theme') || 'light');
  const activeUser = useRef(null), refreshVersion = useRef(0);
  activeUser.current = boot?.user?.id || null;
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('vokora-theme', theme); }, [theme]);
  useEffect(() => { const changed = () => setRoute(location.hash.slice(1) || '/'); window.addEventListener('hashchange', changed); return () => window.removeEventListener('hashchange', changed); }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [route]);
  useEffect(() => { api('/bootstrap').then(setBoot).catch(error => setFatal(error.message)); }, []);
  const notify = useCallback((message, error = false) => setToast({ message, error, id: Date.now() }), []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 6500); return () => clearTimeout(timer); }, [toast]);
  const refresh = useCallback(async () => {
    if (!boot?.user) return;
    const requestedUser = boot.user.id, requestedVersion = ++refreshVersion.current;
    try {
      const [nextCollection, nextSessions] = await Promise.all([api('/collection'), api('/sessions')]);
      if (activeUser.current !== requestedUser || requestedVersion !== refreshVersion.current) return;
      setCollection(nextCollection); setSessions(nextSessions);
    } catch (error) {
      if (activeUser.current !== requestedUser || requestedVersion !== refreshVersion.current) return;
      if (error.status === 401) { setBoot(current => ({ ...current, user: null })); setCollection(null); }
      else notify(error.message, true);
    }
  }, [boot?.user?.id, notify]);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (!boot?.user) return;
    const focus = () => refresh(); window.addEventListener('focus', focus);
    const timer = setInterval(() => { if (!document.hidden && !location.hash.includes('/study/')) refresh(); }, 15000);
    return () => { window.removeEventListener('focus', focus); clearInterval(timer); };
  }, [refresh, boot?.user?.id]);
  async function saveCollection(next) {
    const requestedUser = activeUser.current;
    refreshVersion.current++;
    const result = await api('/collection', { method: 'PUT', body: next });
    if (activeUser.current !== requestedUser) throw new Error('Das Konto wurde gewechselt. Die vorherige Aktion wurde beendet.');
    refreshVersion.current++;
    setCollection(result);
    return result;
  }
  async function start(deckIds, mode, restart = false) {
    const requestedUser = activeUser.current;
    try {
      const result = await api('/sessions', { method: 'POST', body: { deckIds, mode, restart } });
      if (activeUser.current !== requestedUser) return;
      setSessions(current => [result, ...current.filter(item => item.id !== result.id && !(restart && item.state.mode === mode && JSON.stringify(item.state.source.deckIds) === JSON.stringify([...deckIds].sort())))]);
      go(`/study/${result.id}`);
    } catch (error) { if (activeUser.current === requestedUser) notify(error.message, true); }
  }
  async function logout() {
    try {
      await api('/logout', { method: 'POST' });
      activeUser.current = null; refreshVersion.current++;
      setBoot(current => ({ ...current, user: null })); setCollection(null); setSessions([]); go('/');
    } catch (error) { notify(error.message, true); }
  }
  if (fatal) return <div className="page-loading"><Brand /><p role="alert">{fatal}</p><Button onClick={() => location.reload()}>Erneut versuchen</Button></div>;
  if (!boot) return <div className="page-loading"><Brand /><Icon name="loader" className="spin" /></div>;
  if (!boot.user) return <Auth setup={boot.setupRequired} onLogin={user => { setBoot({ setupRequired: false, user }); go('/'); }} />;
  if (!collection) return <div className="page-loading"><Brand /><p>Deine Sammlung wird geladen …</p><Button onClick={refresh}>Erneut laden</Button></div>;
  const segments = route.split('/').filter(Boolean), section = segments[0];
  const deck = section === 'deck' ? collection.decks.find(item => item.id === segments[1]) : null;
  const common = { user: boot.user, collection, saveCollection, sessions, refresh, notify, start };
  return <><header className="topbar"><div className="topbar-inner"><a href="#/" className="brand-link" aria-label="Vokora Startseite"><Brand /></a><nav aria-label="Hauptnavigation"><a href="#/" className={!section ? 'active' : ''}><Icon name="home" size={19} /><span>Start</span></a><a href="#/library" className={['library', 'folder', 'deck'].includes(section) ? 'active' : ''}><Icon name="book" size={19} /><span>Sammlung</span></a></nav><div className="topbar-actions"><IconButton icon={theme === 'light' ? 'moon' : 'sun'} label={theme === 'light' ? 'Dunkler Modus' : 'Heller Modus'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} /><a href="#/settings" className={`account-button ${section === 'settings' ? 'active' : ''}`} aria-label="Einstellungen"><span className="avatar">{boot.user.username.slice(0, 1).toUpperCase()}</span><span>{boot.user.username}</span><Icon name="settings" size={17} /></a></div></div></header>
    <main className={`main ${section === 'study' ? 'study-main' : ''}`}>
      {section === 'study' ? <Study key={segments[1]} id={segments[1]} {...common} />
        : section === 'settings' ? <Settings {...common} onUserChange={user => { if (activeUser.current === user.id) setBoot(current => ({ ...current, user })); }} logout={logout} />
        : section === 'deck' && deck ? <Editor key={deck.id} deck={deck} importOpen={segments[2] === 'import'} {...common} />
        : section === 'deck' ? <div className="empty-panel"><h1>Kartensatz nicht gefunden</h1><a href="#/library">Zur Sammlung</a></div>
        : <Library {...common} folderId={section === 'folder' ? segments[1] : null} home={!section} />}
    </main>
    <footer className="site-footer"><span>Vokora <span className="muted">· Deine Wörter. Dein Tempo.</span></span><span className="version">Testversion 0.1</span></footer>
    {toast && <div className={`toast ${toast.error ? 'error' : ''}`} role={toast.error ? 'alert' : 'status'}><Icon name={toast.error ? 'offline' : 'check'} size={20} /><span>{toast.message}</span><IconButton icon="x" label="Hinweis schließen" onClick={() => setToast(null)} /></div>}
  </>;
}

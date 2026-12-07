import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, go } from './api';
import { Auth } from './Auth';
import { Library } from './Library';
import { Editor } from './Editor';
import { Study } from './Study';
import { Settings } from './Settings';
import { Brand, Button, Icon, IconButton } from './ui';
import { Header, CreateDialog } from './Header';
import { OfflineStatus } from './OfflineStatus';

export function App() {
  const [boot, setBoot] = useState(null), [fatal, setFatal] = useState('');
  const [route, setRoute] = useState(location.hash.slice(1) || '/');
  const [collection, setCollection] = useState(null), [sessions, setSessions] = useState([]);
  const [flows, setFlows] = useState([]);
  const [toast, setToast] = useState(null), [theme, setTheme] = useState(localStorage.getItem('vokora-theme') || 'light');
  const [query, setQuery] = useState(''), [creation, setCreation] = useState(null);
  const activeUser = useRef(null), refreshVersion = useRef(0);
  activeUser.current = boot?.user?.id || null;
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('vokora-theme', theme); }, [theme]);
  useEffect(() => { const changed = () => setRoute(location.hash.slice(1) || '/'); window.addEventListener('hashchange', changed); return () => window.removeEventListener('hashchange', changed); }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [route]);
  useEffect(() => { if (route !== '/library') setQuery(''); }, [route]);
  useEffect(() => { api('/bootstrap').then(setBoot).catch(error => setFatal(error.message)); }, []);
  const notify = useCallback((message, error = false) => setToast({ message, error, id: Date.now() }), []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 6500); return () => clearTimeout(timer); }, [toast]);
  const refresh = useCallback(async () => {
    if (!boot?.user) return;
    const requestedUser = boot.user.id, requestedVersion = ++refreshVersion.current;
    try {
      const [nextCollection, nextSessions, nextFlows] = await Promise.all([api('/collection'), api('/sessions'), api('/flows')]);
      if (activeUser.current !== requestedUser || requestedVersion !== refreshVersion.current) return;
      setCollection(nextCollection); setSessions(nextSessions); setFlows(nextFlows);
    } catch (error) {
      if (activeUser.current !== requestedUser || requestedVersion !== refreshVersion.current) return;
      if (error.status === 401) { setBoot(current => ({ ...current, user: null })); setCollection(null); }
      else notify(error.message, true);
    }
  }, [boot?.user?.id, notify]);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (!boot?.user) return;
    const focus = () => refresh(); window.addEventListener('focus', focus); window.addEventListener('vokora-resolved', focus);
    const timer = setInterval(() => { if (!document.hidden && !location.hash.includes('/study/')) refresh(); }, 15000);
    return () => { window.removeEventListener('focus', focus); window.removeEventListener('vokora-resolved', focus); clearInterval(timer); };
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
      const result = await api('/sessions', { method: 'POST', body: { ...(typeof deckIds === 'string' ? {flowId:deckIds} : {deckIds}), mode, restart } });
      if (activeUser.current !== requestedUser) return;
      setSessions(current => [result, ...current.filter(item => item.id !== result.id && !(restart && item.state.mode === mode && JSON.stringify(item.state.source.deckIds) === JSON.stringify(Array.isArray(deckIds) ? [...deckIds].sort() : []) && (!item.state.source.flowId || item.state.source.flowId === deckIds)))]);
      go(`/study/${result.id}`);
    } catch (error) { if (activeUser.current === requestedUser) notify(error.message, true); }
  }
  async function logout() {
    try {
      await api('/logout', { method: 'POST' });
      activeUser.current = null; refreshVersion.current++;
      setBoot(current => ({ ...current, user: null })); setCollection(null); setSessions([]); setFlows([]); setQuery(''); setCreation(null); go('/');
    } catch (error) { notify(error.message, true); }
  }
  if (fatal) return <div className="page-loading"><Brand /><p role="alert">{fatal}</p><Button onClick={() => location.reload()}>Erneut versuchen</Button></div>;
  if (!boot) return <div className="page-loading"><Brand /><Icon name="loader" className="spin" /></div>;
  if (!boot.user) return <Auth setup={boot.setupRequired} onLogin={user => { setBoot({ setupRequired: false, user }); go('/'); }} />;
  if (!collection) return <div className="page-loading"><Brand /><p>Deine Sammlung wird geladen …</p><Button onClick={refresh}>Erneut laden</Button></div>;
  const segments = route.split('/').filter(Boolean), section = segments[0];
  const deck = section === 'deck' ? collection.decks.find(item => item.id === segments[1]) : null;
  const common = { user: boot.user, flows, collection, saveCollection, sessions, refresh, notify, start };
  const onCreate = kind => setCreation({ kind, parent: section === 'folder' ? segments[1] : deck?.parent || null });
  const onSearch = value => { setQuery(value); if (value) go('/library'); };
  return <><Header user={boot.user} section={section} theme={theme} setTheme={setTheme} query={query} onSearch={onSearch} onCreate={onCreate} />
    <main className={`main ${section === 'study' ? 'study-main' : ''}`}>
      {section === 'study' ? <Study key={segments[1]} id={segments[1]} {...common} />
        : section === 'settings' ? <Settings {...common} onUserChange={user => { if (activeUser.current === user.id) setBoot(current => ({ ...current, user })); }} logout={logout} />
        : section === 'deck' && deck ? <Editor key={deck.id} deck={deck} importOpen={segments[2] === 'import'} {...common} />
        : section === 'deck' ? <div className="empty-panel"><h1>Kartensatz nicht gefunden</h1><a href="#/library">Zur Sammlung</a></div>
        : <Library {...common} folderId={section === 'folder' ? segments[1] : null} home={!section} query={query} onCreate={onCreate} />}
    </main>
    {creation && <CreateDialog key={`${creation.kind}:${creation.parent}`} {...creation} {...common} onClose={() => setCreation(null)} />}
    <OfflineStatus key={boot.user.id} refresh={refresh} notify={notify} />
    <footer className="site-footer"><span>Vokora <span className="muted">· Deine Wörter. Dein Tempo.</span></span><span className="version">Testversion 0.2</span></footer>
    {toast && <div className={`toast ${toast.error ? 'error' : ''}`} role={toast.error ? 'alert' : 'status'}><Icon name={toast.error ? 'offline' : 'check'} size={20} /><span>{toast.message}</span><IconButton icon="x" label="Hinweis schließen" onClick={() => setToast(null)} /></div>}
  </>;
}

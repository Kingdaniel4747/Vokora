import React, { useEffect, useState } from 'react';
import { unzipSync, strFromU8 } from 'fflate';
import { api, uid } from './api';
import { Backups } from './Backups';
import { Button, Icon, Modal, SettingsFields } from './ui';
import { version } from '../package.json';
import { tr, getLanguage, setLanguage, LANGUAGES } from './i18n';

export function Settings({ user, collection, saveCollection, notify, refresh, onUserChange, logout, theme, setTheme }) {
  const [preferences, setPreferences] = useState(user.preferences), [busy, setBusy] = useState(false);
  const [users, setUsers] = useState([]), [dialog, setDialog] = useState(null);
  const [username, setUsername] = useState(''), [password, setPassword] = useState('');
  const [archive, setArchive] = useState(null), [error, setError] = useState('');
  const loadUsers = () => user.admin && api('/users').then(setUsers).catch(error => notify(error.message, true));
  useEffect(() => { loadUsers(); }, []);
  async function savePreferences(event) {
    event.preventDefault(); setBusy(true);
    try { onUserChange(await api('/preferences', { method: 'PUT', body: preferences })); notify('Deine Standards wurden gespeichert.'); }
    catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  async function readArchive(file) {
    setError(''); if (!file) return;
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error('Diese Testversion importiert ZIP-Dateien bis 8 MB.');
      const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: entry => entry.name === 'collection.json' && entry.originalSize <= 8 * 1024 * 1024 });
      if (!files['collection.json']) throw new Error('Diese ZIP enthält keine unterstützte Vokora-Sammlung.');
      const value = JSON.parse(strFromU8(files['collection.json']));
      if (value.format !== 'vokora' || value.version !== 1 || !Array.isArray(value.folders) || !Array.isArray(value.decks)) throw new Error('Das Sammlungsformat wird nicht unterstützt.');
      setArchive(value); setDialog('archive');
    } catch (error) { setError(error.message); }
  }
  async function importArchive() {
    setBusy(true);
    try {
      const root = uid(), map = new Map(archive.folders.map(folder => [folder.id, uid()]));
      let name = 'Importierte Sammlung', index = 2;
      while (collection.folders.some(folder => folder.parent === null && folder.name === name)) name = tr('Importierte Sammlung {n}', { n: index++ });
      const parent = old => old === null ? root : map.get(old) || 'missing-folder';
      const folders = [{ id: root, name, parent: null }, ...archive.folders.map(folder => ({ id: map.get(folder.id), name: folder.name, parent: parent(folder.parent) }))];
      const decks = archive.decks.map(deck => ({ id: uid(), name: deck.name, parent: parent(deck.parent), settings: { ...user.preferences }, cards: deck.cards.map(card => ({ id: uid(), front: card.front, back: card.back })) }));
      await saveCollection({ ...collection, folders: [...collection.folders, ...folders], decks: [...collection.decks, ...decks] });
      setDialog(null); setArchive(null); notify('Sammlung importiert. Deine bisherigen Kartensätze bleiben erhalten.');
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  async function saveAccount(event) {
    event.preventDefault(); setBusy(true);
    try {
      await api(dialog?.id ? `/users/${dialog.id}` : '/users', { method: dialog?.id ? 'PUT' : 'POST', body: { username, password } });
      setDialog(null); setPassword(''); loadUsers(); notify(dialog?.id ? 'Passwort zurückgesetzt.' : 'Konto erstellt.');
    } catch (error) { notify(error.message, true); }
    finally { setBusy(false); }
  }
  return <>
    <section className="page-heading"><div><h1>{tr('Einstellungen')}</h1></div></section>
    <div className="settings-layout"><section className="settings-panel full-width appearance-settings"><h2>{tr('Darstellung')}</h2><label>{tr('Modus')}<select value={theme} onChange={event => setTheme(event.target.value)}><option value="light">{tr('Hell')}</option><option value="dark">{tr('Dunkel')}</option></select></label><label>{tr('Sprache')}<select value={getLanguage()} onChange={event => setLanguage(event.target.value)}>{LANGUAGES.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></section><section className="settings-panel"><div className="panel-title"><span className="square-icon"><Icon name="settings" /></span><div><h2>{tr('Deine Lernstandards')}</h2><p className="muted small">{tr('Für neue Kartensätze und gemeinsam gewählte Sammlungen.')}</p></div></div><form onSubmit={savePreferences}><SettingsFields value={preferences} onChange={setPreferences} /><div className="panel-actions"><Button variant="primary" loading={busy} type="submit">{tr('Standards speichern')}</Button></div></form></section>
      <section className="settings-panel"><div className="panel-title"><span className="square-icon folder-color"><Icon name="download" /></span><div><h2>{tr('Sammlung')}</h2><p className="muted small">{tr('Alle Ordner und Kartensätze in einer ZIP-Datei.')}</p></div></div><p className="muted">{tr('Sichere deine gesamte Sammlung oder übernimm einen Export in dein Konto. Einstellungen und Lernsitzungen sind nicht enthalten.')}</p><div className="export-summary"><strong>{collection.decks.length}<span>{tr('Kartensätze')}</span></strong><strong>{collection.decks.reduce((sum, deck) => sum + deck.cards.length, 0)}<span>{tr('Karten')}</span></strong></div><div className="panel-actions"><a className="button secondary" href="/api/export" download><Icon name="download" />{tr('Sammlung exportieren')}</a><label className="button secondary file-button"><Icon name="import" />{tr('ZIP importieren')}<input type="file" accept=".zip,application/zip" onChange={event => { readArchive(event.target.files[0]); event.target.value = ''; }} /></label></div>{error && <p className="field-error" role="alert">{tr(error)}</p>}</section>
      {user.admin && <section className="settings-panel full-width"><div className="section-title"><div className="panel-title"><span className="square-icon"><Icon name="users" /></span><div><h2>{tr('Konten verwalten')}</h2><p className="muted small">{tr('Jedes Konto hat seine eigene private Sammlung.')}</p></div></div><Button icon="plus" onClick={() => { setUsername(''); setPassword(''); setDialog('account'); }}>{tr('Konto erstellen')}</Button></div><div className="account-list">{users.map(account => <div key={account.id}><span className="avatar">{account.username[0].toUpperCase()}</span><strong>{account.username}</strong><span className="muted small">{tr(account.admin ? 'Admin' : 'Lernkonto')}</span>{account.id !== user.id && <div className="account-actions"><Button onClick={() => { setUsername(account.username); setPassword(''); setDialog(account); }}>{tr('Passwort zurücksetzen')}</Button><Button variant="ghost-danger" onClick={() => setDialog({ ...account, deleting: true })}>{tr('Löschen')}</Button></div>}</div>)}</div></section>}
      {user.admin && <Backups notify={notify} refresh={refresh} />}
      <div className="full-width profile-footer"><Button icon="logout" onClick={logout}>{tr('Abmelden')}</Button><p className="muted small">{tr('Version {version}', { version })}</p></div>
    </div>
    {(dialog === 'account' || (dialog?.id && !dialog.deleting)) && <Modal title={dialog?.id ? tr('Passwort für {name}', { name: username }) : tr('Neues Lernkonto')} onClose={() => { setDialog(null); setPassword(''); }}><form className="form-stack" onSubmit={saveAccount}><label>{tr('Benutzername')}<input autoFocus autoComplete="off" required minLength="3" maxLength="40" disabled={Boolean(dialog?.id)} value={username} onChange={event => setUsername(event.target.value)} /></label><label>{tr(dialog?.id ? 'Neues Passwort' : 'Passwort')}<input type="password" autoComplete="new-password" required minLength="10" maxLength="128" value={password} onChange={event => setPassword(event.target.value)} /></label>{dialog?.id && <p className="muted small">{tr('Bestehende Anmeldungen dieses Kontos werden beendet. Die Sammlung bleibt erhalten.')}</p>}<div className="dialog-actions"><Button type="button" onClick={() => setDialog(null)}>{tr('Abbrechen')}</Button><Button type="submit" variant="primary" loading={busy}>{tr(dialog?.id ? 'Passwort setzen' : 'Konto erstellen')}</Button></div></form></Modal>}
    {dialog?.deleting && <Modal title={tr('Konto löschen?')} onClose={() => setDialog(null)}><p>{tr('Das Konto „{name}“ und seine gesamte Sammlung werden dauerhaft gelöscht. Sichere die Vokabeln vorher über den Export dieses Kontos.', { name: dialog.username })}</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>{tr('Abbrechen')}</Button><Button variant="danger" onClick={async () => { try { await api(`/users/${dialog.id}`, { method: 'DELETE' }); setDialog(null); loadUsers(); notify('Konto gelöscht.'); } catch (error) { notify(error.message, true); } }}>{tr('Konto löschen')}</Button></div></Modal>}
    {dialog === 'archive' && archive && <Modal title={tr('Sammlung übernehmen?')} onClose={() => setDialog(null)}><p>{tr('Die ZIP enthält')} <strong>{tr('{n} Kartensätze', { n: archive.decks.length })}</strong> {tr('in {n} Ordnern.', { n: archive.folders.length })}</p><p className="muted">{tr('Sie werden in einem neuen Ordner „Importierte Sammlung“ angelegt. Bestehende Inhalte werden nicht überschrieben.')}</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>{tr('Abbrechen')}</Button><Button variant="primary" loading={busy} onClick={importArchive}>{tr('Importieren')}</Button></div></Modal>}
  </>;
}

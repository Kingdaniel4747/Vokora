import React, { useEffect, useState } from 'react';
import { api } from './api';
import { Button, Icon, Modal, Notice } from './ui';
import { ScheduleFields } from './ScheduleFields';

export function Backups({ notify, refresh }) {
  const [config, setConfig] = useState(null), [busy, setBusy] = useState(false);
  const [archive, setArchive] = useState(null), [preview, setPreview] = useState(null), [error, setError] = useState('');
  useEffect(() => { api('/backups').then(setConfig).catch(e => setError(e.message)); }, []);
  async function act(task) {
    setBusy(true); setError('');
    try { await task(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function read(file) {
    if (!file) return;
    await act(async () => {
      setPreview(null); setArchive(null);
      if (file.size > 5 * 1024 * 1024) throw new Error('ZIP-Dateien bis 5 MB sind möglich.');
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = ''; for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const encoded = btoa(binary);
      const value = await api('/restore/preview', { method: 'POST', body: { archive: encoded } });
      setArchive(encoded); setPreview(value);
    });
  }
  return <section className="settings-panel full-width"><div className="panel-title"><span className="square-icon"><Icon name="saved" /></span><div><h2>Sicherungen</h2><p className="muted small">Nur Vokabelsammlungen aller Konten. Keine Passwörter oder Lernrunden.</p></div></div>
    {config && <form className="form-stack" onSubmit={e => { e.preventDefault(); act(async () => { setConfig(await api('/backups', { method: 'PUT', body: config })); notify('Sicherungsplan gespeichert.'); }); }}>
      <ScheduleFields value={config.schedule} onChange={schedule => setConfig({ ...config, schedule })} />
      <label>Sicherungen aufbewahren<input type="number" required min="1" max="365" value={config.keep} onChange={e => setConfig({ ...config, keep: Number(e.target.value) })} /></label>
      <p className="muted small">Letzte Sicherung: {config.lastSuccess ? new Date(config.lastSuccess).toLocaleString('de-DE') : 'Noch keine'}{config.nextRun ? ` · Nächste: ${new Date(config.nextRun).toLocaleString('de-DE')}` : ''}</p>
      {config.error && <Notice error>{config.error}</Notice>}
      <div className="panel-actions"><Button type="submit" variant="primary" loading={busy}>Plan speichern</Button><Button type="button" icon="save" loading={busy} onClick={() => act(async () => { try { setConfig(await api('/backups', { method: 'POST' })); notify('Sicherung erstellt.'); } finally { setConfig(await api('/backups')); } })}>Jetzt sichern</Button></div>
    </form>}
    <div className="settings-extra"><h3>Wiederherstellen</h3><p className="muted small">ZIP aus dem Backup-Ordner wählen. Vor dem Ersetzen erscheint eine Vorschau.</p><label className="button secondary file-button"><Icon name="import" />Sicherung öffnen<input disabled={busy} type="file" accept=".zip,application/zip" onChange={e => { read(e.target.files[0]); e.target.value = ''; }} /></label></div>
    {error && <Notice error>{error}</Notice>}
    {preview && <Modal title="Sicherung wiederherstellen?" onClose={() => !busy && setPreview(null)}><div className="form-stack">{preview.accounts.map(account => <p key={account.username}><strong>{account.username}</strong>: {account.replaced} ersetzen, {account.created} neu anlegen</p>)}{preview.missing.length > 0 && <Notice>Konten fehlen und werden übersprungen: {preview.missing.join(', ')}</Notice>}<p>Enthaltene Kartensätze werden nach Ordnerpfad und Name ersetzt. Ihre direkten Lernrunden enden. Zusätzliche Kartensätze bleiben erhalten.</p><div className="dialog-actions"><Button disabled={busy} onClick={() => setPreview(null)}>Abbrechen</Button><Button variant="danger" loading={busy} disabled={!preview.accounts.length} onClick={() => act(async () => { await api('/restore', { method: 'POST', body: { archive, token: preview.token } }); setPreview(null); setArchive(null); await refresh(); notify('Sammlungen wiederhergestellt.'); })}>Wiederherstellen</Button></div>{error && <Notice error>{error}</Notice>}</div></Modal>}
  </section>;
}

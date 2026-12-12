import React, { useEffect, useState } from 'react';
import { getSyncStatus, synchronize, resolveSync, download } from './api';
import { Button, Icon, Modal, Notice } from './ui';
import { watchUpdates, activateUpdate, updateAvailable } from './pwa';
import { tr, locale } from './i18n';

export function OfflineStatus({ refresh, notify }) {
  const [status, setStatus] = useState(getSyncStatus()), [update, setUpdate] = useState(updateAvailable);
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    const changed = () => setStatus(getSyncStatus());
    window.addEventListener('vokora-sync', changed);
    const stop = watchUpdates(() => setUpdate(true));
    const online = () => synchronize().then(refresh).catch(e => notify(e.message, true));
    window.addEventListener('online', online);
    const retry=setInterval(()=>{if(!document.hidden && getSyncStatus().pending && !getSyncStatus().conflict) online();},15000);
    return () => { window.removeEventListener('vokora-sync', changed); window.removeEventListener('online', online); clearInterval(retry); stop(); };
  }, []);
  const conflict = status.conflict;
  async function resolve(choice) {
    setBusy(true);
    try { await resolveSync(choice); setOpen(false); await refresh(); window.dispatchEvent(new Event('vokora-resolved')); }
    catch (e) { notify(e.message, true); }
    finally { setBusy(false); }
  }
  const visible = status.storageError || status.offline || status.pending || conflict || update;
  return <>{visible && <div className="offline-status" role="status"><Icon name={status.offline ? 'offline' : 'saved'} size={16} /><span>{tr(status.storageError ? 'Lokaler Speicher nicht verfügbar · bitte online speichern' : status.offline ? 'Offline · nur auf diesem Gerät' : status.pending ? 'Änderungen werden synchronisiert' : '')}</span>{conflict && <Button onClick={() => setOpen(true)}>{tr('Stände vergleichen')}</Button>}{update && <Button onClick={async () => { try { await activateUpdate(); } catch (e) { notify(e.message, true); } }}>{tr('Update verfügbar')}</Button>}</div>}
    {open && conflict && <Modal title={tr('Zwei unterschiedliche Stände')} onClose={() => !busy && setOpen(false)}><div className="form-stack">{conflict.kind === 'collection' ? <><p>{tr(conflict.structural ? 'Die gemeinsame Ordnerstruktur enthält einen Konflikt. Wähle eine vollständige Sammlung und exportiere vorher bei Bedarf die lokale Fassung.' : 'Änderungen an denselben Karten oder Ordnern überschneiden sich. Unabhängige Änderungen bleiben in beiden Fassungen erhalten.')}</p><p className="muted small">{tr('{n} Überschneidungen', { n: conflict.paths.length })}</p></> : <><p>{tr(conflict.message)}</p><p>{tr('Dieses Gerät:')} {new Date(conflict.local.updated).toLocaleString(locale())} · {conflict.deleted ? tr('Runde beendet') : tr('{done} von {n} Karten', { done: conflict.local.state.done.length, n: conflict.local.state.cards.length })}</p>{conflict.remote && <p>{tr('Server:')} {new Date(conflict.remote.updated).toLocaleString(locale())} · {tr('{done} von {n} Karten', { done: conflict.remote.state.done.length, n: conflict.remote.state.cards.length })}</p>}</>}<Notice>{tr('Beide Stände bleiben bis zu deiner Auswahl erhalten. Du kannst den lokalen Stand vorher exportieren.')}</Notice><div className="dialog-actions vertical"><Button loading={busy} onClick={() => resolve('remote')}>{tr('Serverstand übernehmen')}</Button><Button loading={busy} variant="primary" disabled={conflict.kind === 'session' && !conflict.remote} onClick={() => resolve('local')}>{tr('Dieses Gerät übernehmen')}</Button><Button icon="download" onClick={() => download('vokora-lokaler-stand.json', conflict.local)}>{tr('Lokalen Stand exportieren')}</Button></div></div></Modal>}
  </>;
}

import React, { useEffect, useState } from 'react';
import { getSyncStatus, synchronize, resolveSync, download } from './api';
import { Button, Icon, Modal, Notice } from './ui';
import { watchUpdates, activateUpdate, updateAvailable, shellReady } from './pwa';

export function OfflineStatus({ refresh, notify }) {
  const [status, setStatus] = useState(getSyncStatus()), [update, setUpdate] = useState(updateAvailable);
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [shell, setShell] = useState(shellReady);
  useEffect(() => {
    const changed = () => setStatus(getSyncStatus());
    window.addEventListener('vokora-sync', changed);
    const ready=()=>setShell(true);window.addEventListener('vokora-shell',ready);
    const stop = watchUpdates(() => setUpdate(true));
    const online = () => synchronize().then(refresh).catch(e => notify(e.message, true));
    window.addEventListener('online', online);
    const retry=setInterval(()=>{if(!document.hidden && getSyncStatus().pending && !getSyncStatus().conflict) online();},15000);
    return () => { window.removeEventListener('vokora-sync', changed); window.removeEventListener('vokora-shell',ready); window.removeEventListener('online', online); clearInterval(retry); stop(); };
  }, []);
  const conflict = status.conflict;
  async function resolve(choice) {
    setBusy(true);
    try { await resolveSync(choice); setOpen(false); await refresh(); window.dispatchEvent(new Event('vokora-resolved')); }
    catch (e) { notify(e.message, true); }
    finally { setBusy(false); }
  }
  return <><div className="offline-status" role="status"><Icon name={status.offline ? 'offline' : 'saved'} size={16} /><span>{status.storageError ? 'Lokaler Speicher nicht verfügbar · bitte online speichern' : status.offline ? 'Offline · nur auf diesem Gerät' : status.pending ? 'Änderungen werden synchronisiert' : !status.supported ? 'Offline braucht HTTPS und einen aktuellen Browser' : status.prepared && shell ? 'Offline vorbereitet' : 'Offline wird vorbereitet'}</span>{conflict && <Button onClick={() => setOpen(true)}>Stände vergleichen</Button>}{update && <Button onClick={async () => { try { await activateUpdate(); } catch (e) { notify(e.message, true); } }}>Update verfügbar</Button>}</div>
    {open && conflict && <Modal title="Zwei unterschiedliche Stände" onClose={() => !busy && setOpen(false)}><div className="form-stack">{conflict.kind === 'collection' ? <><p>{conflict.structural ? 'Die gemeinsame Ordnerstruktur enthält einen Konflikt. Wähle eine vollständige Sammlung und exportiere vorher bei Bedarf die lokale Fassung.' : 'Änderungen an denselben Karten oder Ordnern überschneiden sich. Unabhängige Änderungen bleiben in beiden Fassungen erhalten.'}</p><p className="muted small">{conflict.paths.length} Überschneidungen</p></> : <><p>{conflict.message}</p><p>Dieses Gerät: {new Date(conflict.local.updated).toLocaleString('de-DE')} · {conflict.deleted ? 'Runde beendet' : `${conflict.local.state.done.length} von ${conflict.local.state.cards.length} Karten`}</p>{conflict.remote && <p>Server: {new Date(conflict.remote.updated).toLocaleString('de-DE')} · {conflict.remote.state.done.length} von {conflict.remote.state.cards.length} Karten</p>}</>}<Notice>Beide Stände bleiben bis zu deiner Auswahl erhalten. Du kannst den lokalen Stand vorher exportieren.</Notice><div className="dialog-actions vertical"><Button loading={busy} onClick={() => resolve('remote')}>Serverstand übernehmen</Button><Button loading={busy} variant="primary" disabled={conflict.kind === 'session' && !conflict.remote} onClick={() => resolve('local')}>Dieses Gerät übernehmen</Button><Button icon="download" onClick={() => download('vokora-lokaler-stand.json', conflict.local)}>Lokalen Stand exportieren</Button></div></div></Modal>}
  </>;
}

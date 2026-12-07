export let updateRegistration = null;
export let updateAvailable = false;
export let shellReady = false;
export function watchUpdates(onUpdate) {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return () => {};
  let stopped = false, timer;
  const report = () => { if (!stopped) { updateAvailable = true; onUpdate(); } };
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(registration => {
    updateRegistration = registration;
    if (registration.waiting) report();
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) report(); });
    });
    const channel = new MessageChannel();
    channel.port1.onmessage = event => { if (event.data.build !== __VOKORA_BUILD__) report(); channel.port1.close(); };
    registration.active?.postMessage({ type: 'VERSION' }, [channel.port2]);
    navigator.serviceWorker.ready.then(() => {shellReady=true;window.dispatchEvent(new Event('vokora-shell'));navigator.serviceWorker.controller?.postMessage({ type: 'CLIENT_READY', build: __VOKORA_BUILD__ });});
    timer = setInterval(() => registration.update().catch(() => {}), 300000);
  }).catch(() => {});
  return () => { stopped = true; clearInterval(timer); };
}
export async function activateUpdate() {
  if (document.querySelector('dialog[open]') || location.hash.startsWith('#/settings')) throw new Error('Schließe zuerst den Dialog oder verlasse die Einstellungen.');
  const waits = [];
  window.dispatchEvent(new CustomEvent('vokora-before-update', { detail: { waits } }));
  const results = await Promise.all(waits);
  if (results.some(result => result === false)) throw new Error('Die Eingaben konnten noch nicht gesichert werden.');
  if (updateRegistration?.waiting) {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    updateRegistration.waiting.postMessage({ type: 'ACTIVATE_UPDATE' });
  } else location.reload();
}

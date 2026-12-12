import React, { useEffect, useRef } from 'react';
import { tr } from './i18n';
import {
  IconArrowLeft, IconArrowRight, IconArrowUp, IconArrowDown, IconArrowsShuffle,
  IconBook2, IconCards, IconCheck, IconChevronRight, IconClipboard, IconCloudCheck,
  IconCloudOff, IconDownload, IconEdit, IconFileImport, IconFolder, IconFolderPlus,
  IconHome, IconLoader2, IconLogout, IconMoon, IconPlus, IconSearch, IconSettings,
  IconSparkles, IconSun, IconTrash, IconUser, IconUsers, IconX, IconWriting,
  IconListCheck, IconDots, IconRotateClockwise, IconPlayerPlay, IconDeviceFloppy,
} from '@tabler/icons-react';

export const I = {
  back: IconArrowLeft, next: IconArrowRight, up: IconArrowUp, down: IconArrowDown,
  shuffle: IconArrowsShuffle, book: IconBook2, cards: IconCards, check: IconCheck,
  chevron: IconChevronRight, clipboard: IconClipboard, saved: IconCloudCheck,
  offline: IconCloudOff, download: IconDownload, edit: IconEdit, import: IconFileImport,
  folder: IconFolder, folderPlus: IconFolderPlus, home: IconHome, loader: IconLoader2,
  logout: IconLogout, moon: IconMoon, plus: IconPlus, search: IconSearch,
  settings: IconSettings, sparkles: IconSparkles, sun: IconSun, trash: IconTrash,
  user: IconUser, users: IconUsers, x: IconX, write: IconWriting, test: IconListCheck,
  dots: IconDots, restart: IconRotateClockwise, play: IconPlayerPlay, save: IconDeviceFloppy,
};
export function Icon({ name, size = 20, ...props }) { const Component = I[name] || I.cards; return <Component size={size} stroke={1.7} aria-hidden="true" {...props} />; }
export const modes = [
  { id: 'cards', label: tr('Karteikarten'), icon: 'cards', description: tr('Umdrehen & merken') },
  { id: 'write', label: tr('Schreiben'), icon: 'write', description: tr('Aus dem Kopf eingeben') },
  { id: 'choice', label: tr('Multiple Choice'), icon: 'list', description: tr('Die richtige Antwort finden') },
  { id: 'test', label: tr('Vokabeltest'), icon: 'test', description: tr('Dein Wissen ausprobieren') },
];
I.list = IconListCheck;
export function Brand() { return <span className="brand"><img src="/icon.svg" width="33" height="33" alt="" /><span>{tr('Vokora')}<span className="brand-dot">.</span></span></span>; }
export function Button({ icon, children, variant = 'secondary', className = '', loading, ...props }) {
  return <button className={`button ${variant} ${className}`} {...props} disabled={props.disabled || loading}>{(icon || loading) && <Icon name={loading ? 'loader' : icon} className={loading ? 'spin' : ''} />}{children}</button>;
}
export function IconButton({ icon, label, className = '', ...props }) { return <button type="button" className={`icon-button ${className}`} aria-label={label} title={label} {...props}><Icon name={icon} /></button>; }
export function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null), previousFocus = useRef(document.activeElement);
  useEffect(() => {
    ref.current.showModal();
    const dialog = ref.current;
    const cancel = event => { event.preventDefault(); onClose(); };
    dialog.addEventListener('cancel', cancel);
    return () => { dialog.removeEventListener('cancel', cancel); previousFocus.current?.focus(); };
  }, []);
  return <dialog ref={ref} className={`dialog ${wide ? 'wide' : ''}`} onClick={event => { if (event.target === event.currentTarget) { const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose(); } }}><header><h2>{title}</h2><IconButton icon="x" label={tr('Schließen')} onClick={onClose} /></header>{children}</dialog>;
}
export function SettingsFields({ value, onChange }) {
  return <div className="form-stack">
    <label>{tr('Lernrichtung')}<select value={value.direction} onChange={event => onChange({ ...value, direction: event.target.value })}><option value="front">{tr('Vorderseite → Rückseite')}</option><option value="back">{tr('Rückseite → Vorderseite')}</option><option value="random">{tr('Beide Richtungen gemischt')}</option></select><small>{tr('Zum Beispiel: Französisch auf der Vorderseite, Deutsch auf der Rückseite.')}</small></label>
    <label>{tr('Karten im Vokabeltest')}<input type="number" min="1" max="5000" value={value.testCount} onChange={event => onChange({ ...value, testCount: Number(event.target.value) })} /></label>
    <label className="check-label"><input type="checkbox" checked={value.caseSensitive} onChange={event => onChange({ ...value, caseSensitive: event.target.checked })} /><span>{tr('Groß- und Kleinschreibung beachten')}</span></label>
    <p className="form-note"><Icon name="shuffle" size={17} /> {tr('Karten werden immer gemischt. Kommas, Punkte, Semikolons und zusätzliche Leerzeichen beeinflussen die Bewertung nicht.')}</p>
  </div>;
}
export function ModeButtons({ onStart, sessions = [], compact = false }) {
  return <div className={`mode-grid ${compact ? 'compact' : ''}`}>{modes.map(mode => <button key={mode.id} className={`mode-button mode-${mode.id}`} onClick={() => onStart(mode.id)}><span className="mode-icon"><Icon name={mode.icon} size={23} /></span><span><strong>{mode.label}</strong>{sessions.some(session => session.state.mode === mode.id) && <small>{tr('Fortsetzen')}</small>}</span><Icon name="chevron" size={17} /></button>)}</div>;
}
export function Notice({ children, error = false }) { return <div className={`notice ${error ? 'error' : ''}`} role={error ? 'alert' : 'status'}><Icon name={error ? 'offline' : 'saved'} size={18} /><span>{children}</span></div>; }

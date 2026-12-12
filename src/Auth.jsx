import React, { useState } from 'react';
import { api } from './api';
import { Brand, Button, Icon } from './ui';
import { tr } from './i18n';

export function Auth({ setup, onLogin }) {
  const [username, setUsername] = useState(''), [password, setPassword] = useState('');
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const result = await api(setup ? '/setup' : '/login', { method: 'POST', body: { username, password } }); onLogin(result.user); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-brand"><Brand /></div><main className="auth-card">
    <span className="auth-symbol"><Icon name={setup ? 'sparkles' : 'book'} size={32} /></span>
    <p className="eyebrow">{tr('DEIN PERSÖNLICHER LERNRAUM')}</p>
    <h1>{tr(setup ? 'Deine Wörter.\nDein Tempo.' : 'Schön, dass du da bist.')}</h1>
    <p className="muted">{tr(setup ? 'Richte Vokora ein und mach Platz für das, was du lernen möchtest.' : 'Melde dich an und lerne dort weiter, wo du aufgehört hast.')}</p>
    <form onSubmit={submit} className="form-stack">
      <label>{tr('Benutzername')}<input name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" required minLength="3" maxLength="40" value={username} onChange={event => setUsername(event.target.value)} placeholder={tr('Dein Benutzername')} /></label>
      <label>{tr('Passwort')}<input name="password" type="password" autoComplete={setup ? 'new-password' : 'current-password'} required minLength={setup ? 10 : undefined} value={password} onChange={event => setPassword(event.target.value)} placeholder={tr(setup ? 'Mindestens 10 Zeichen' : 'Dein Passwort')} /></label>
      {error && <p className="field-error" role="alert">{tr(error)}</p>}
      <Button variant="primary" loading={busy} type="submit" icon="next">{tr(setup ? 'Vokora einrichten' : 'Anmelden')}</Button>
    </form>
    <p className="auth-foot"><Icon name="user" size={15} />{tr(setup ? 'Du erhältst das erste Admin-Konto.' : 'Neue Konten erstellt der Admin deiner Instanz.')}</p>
  </main><footer className="auth-bottom">{tr('Einfach lernen. Auf deinem eigenen Server.')}</footer></div>;
}

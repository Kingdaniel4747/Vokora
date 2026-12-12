import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api, go } from './api';
import { characterDiff, choiceOptions, rateCard } from '../shared/learning';
import { Button, Icon, IconButton, Modal, modes, Notice } from './ui';
import { tr } from './i18n';

export function Study({ id, user, refresh, notify, start }) {
  const [record, setRecord] = useState(null), [state, setState] = useState(null);
  const [saveStatus, setSaveStatus] = useState('saved'), [error, setError] = useState('');
  const [conflict, setConflict] = useState(null), [dialog, setDialog] = useState(null), [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null), [complete, setComplete] = useState(false);
  const latest = useRef(null), revision = useRef(0), generation = useRef(0), savedGeneration = useRef(0), pending = useRef(null), conflictRef = useRef(false), mounted = useRef(true);
  const draftKey = `vokora-session:${user.id}:${id}`;
  function storeDraft(value) { try { localStorage.setItem(draftKey, JSON.stringify({ state: value, revision: revision.current })); } catch { setSaveStatus('local-full'); return false; } return true; }
  useEffect(() => {
    mounted.current = true;
    api(`/sessions/${id}`).then(value => {
      if (!mounted.current) return;
      revision.current = value.revision; setRecord(value);
      let draft; try { draft = JSON.parse(localStorage.getItem(draftKey)); } catch { /* Invalid local drafts are ignored; server copy is retained. */ }
      if (draft && draft.revision !== value.revision) { conflictRef.current = true; setConflict(value); latest.current = draft.state; setState(draft.state); }
      else { latest.current = draft?.state || value.state; setState(latest.current); if (draft) { generation.current++; storeDraft(latest.current); } }
    }).catch(error => setError(error.message));
    return () => { mounted.current = false; };
  }, [id]);
  function update(value) {
    latest.current = value; generation.current++; storeDraft(value); setState(value); setSaveStatus('pending');
  }
  async function flush() {
    if (conflictRef.current) return false;
    if (pending.current) return pending.current;
    pending.current = (async () => {
      while (savedGeneration.current < generation.current) {
        const target = generation.current, snapshot = latest.current;
        if (mounted.current) setSaveStatus('saving');
        try {
          const value = await api(`/sessions/${id}`, { method: 'PUT', body: { revision: revision.current, state: snapshot } });
          revision.current = value.revision; savedGeneration.current = target;
          if (target === generation.current) localStorage.removeItem(draftKey);
          else storeDraft(latest.current);
        } catch (error) {
          if (mounted.current) {
            if (error.status === 409 && error.current) { conflictRef.current = true; setConflict(error.current); }
            else { setSaveStatus('offline'); setError(error.message); }
          }
          return false;
        }
      }
      if (mounted.current) { setSaveStatus('saved'); setError(''); }
      return true;
    })();
    try { return await pending.current; } finally { pending.current = null; }
  }
  useEffect(() => {
    if (!state || conflict) return;
    const timer = setTimeout(() => flush(), 350);
    return () => clearTimeout(timer);
  }, [state, conflict]);
  useEffect(() => {
    const online = () => flush();
    let checking = false;
    async function syncFromServer() {
      if (checking || !latest.current || conflictRef.current || !mounted.current) return;
      checking = true;
      try {
        if (!(await flush())) return;
        const whenRequested = generation.current;
        const remote = await api(`/sessions/${id}`);
        if (!mounted.current || remote.revision === revision.current) return;
        if (whenRequested !== generation.current) { conflictRef.current = true; setConflict(remote); return; }
        revision.current = remote.revision; latest.current = remote.state; setState(remote.state); setSaveStatus('saved');
      } catch (error) { if (mounted.current) setError(error.message); }
      finally { checking = false; }
    }
    const visibility = () => { if (document.hidden) flush(); else syncFromServer(); };
    window.addEventListener('vokora-resolved',syncFromServer); window.addEventListener('online', syncFromServer); window.addEventListener('focus', syncFromServer); window.addEventListener('pagehide', online); document.addEventListener('visibilitychange', visibility);
    return () => { window.removeEventListener('vokora-resolved',syncFromServer); window.removeEventListener('online', syncFromServer); window.removeEventListener('focus', syncFromServer); window.removeEventListener('pagehide', online); document.removeEventListener('visibilitychange', visibility); flush(); };
  }, []);
  useEffect(() => {
    const save = event => { if(latest.current) event.detail.waits.push(storeDraft(latest.current) ? flush() : Promise.resolve(false)); };
    window.addEventListener('vokora-before-update',save);return()=>window.removeEventListener('vokora-before-update',save);
  }, []);
  const currentIndex = state ? (state.mode === 'test' ? state.index : state.queue[0]) : 0;
  const choices = useMemo(() => state?.mode === 'choice' && currentIndex !== undefined ? choiceOptions(state, currentIndex) : [], [state?.cards, currentIndex]);
  async function rate(correct) {
    if (busy || conflictRef.current) return;
    const next = rateCard(latest.current, correct); update(next);
    if (!next.queue.length) {
      setBusy(true);
      try {
        if (!(await flush())) return;
        await api(`/sessions/${id}`, { method: 'DELETE', body: { revision: revision.current } });
        localStorage.removeItem(draftKey); setComplete(true); refresh();
      } catch (error) { if (error.status === 409 && error.current) { conflictRef.current = true; setConflict(error.current); } else setError(error.message); }
      finally { setBusy(false); }
    }
  }
  async function exit() { setBusy(true); if (await flush()) { await refresh(); go('/'); } setBusy(false); }
  async function submitTest() {
    setBusy(true);
    try {
      if (!(await flush())) return;
      const value = await api(`/sessions/${id}/submit`, { method: 'POST', body: { revision: revision.current, state: latest.current } });
      localStorage.removeItem(draftKey); setResult(value); setDialog(null); refresh();
    } catch (error) { if (error.status === 409 && error.current) { conflictRef.current = true; setConflict(error.current); } else setError(error.message); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    function key(event) {
      if (!state || state.mode !== 'cards' || dialog || conflict || complete || busy || /INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target.tagName)) return;
      if (event.code === 'Space') { event.preventDefault(); update({ ...latest.current, revealed: !latest.current.revealed }); }
      if (event.code === 'ArrowLeft') { event.preventDefault(); rate(false); }
      if (event.code === 'ArrowRight') { event.preventDefault(); rate(true); }
    }
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [state, dialog, conflict, complete, busy]);
  if (result) {
    const count = result.results.filter(item => item.correct).length;
    return <section className="results-page"><div className="result-heading"><span className="empty-illustration"><Icon name="test" size={34} /></span><h1>{tr('{count} von {n} richtig.', { count, n: result.results.length })}</h1><p className="muted">{tr(result.title)} · {tr('Hier siehst du deine Antworten im Überblick.')}</p><div className="result-score-track"><span style={{ width: `${count / result.results.length * 100}%` }} /></div></div><div className="result-list">{result.results.map((item, index) => <article className={`result-row ${item.correct ? 'correct' : 'incorrect'}`} key={index}><span className="result-marker"><Icon name={item.correct ? 'check' : 'x'} /></span><div><span className="small muted">{tr('Frage {n}', { n: index + 1 })}</span><h3>{item.question}</h3><div className="result-answer"><span>{tr('Deine Antwort')}</span><p>{item.given || 'Keine Antwort'}</p></div>{!item.correct && <div className="result-answer"><span>{tr('Richtige Antwort')}</span><p>{item.answer}</p></div>}</div><span className="result-tag">{tr(item.correct ? 'Richtig' : 'Falsch')}</span></article>)}</div><div className="result-actions"><Button icon="back" onClick={() => go('/library')}>{tr('Zur Sammlung')}</Button><Button icon="restart" variant="primary" onClick={() => start(state.source.flowId || state.source.deckIds, 'test', true)}>{tr('Neuen Test starten')}</Button></div></section>;
  }
  if (complete) return <div className="complete-panel"><span className="complete-symbol"><Icon name="check" size={42} /></span><h1>{tr('{n} Karten abgeschlossen', { n: state.cards.length })}</h1><p className="muted">{tr(state.source.title)}</p><div className="empty-actions"><Button icon="back" onClick={() => go('/library')}>{tr('Zur Sammlung')}</Button><Button icon="restart" variant="primary" onClick={() => start(state.source.flowId || state.source.deckIds, state.mode, true)}>{tr('Nochmal lernen')}</Button></div></div>;
  if (!state || !record) return <div className="page-loading">{error ? <><p role="alert">{tr(error)}</p><Button onClick={() => go('/')}>{tr('Zur Startseite')}</Button></> : <Icon name="loader" className="spin" />}</div>;
  const mode = modes.find(item => item.id === state.mode), current = state.cards[currentIndex];
  const answered = state.mode === 'test' ? Object.values(state.answers).filter(value => value.trim()).length : state.done.length;
  const emptyTestAnswers = state.cards.length - answered;
  return <>
    <header className="study-heading"><Button icon="back" variant="ghost" aria-label={tr('Zurück')} loading={busy} onClick={exit}><span className="study-exit-label">{tr('Zurück')}</span></Button><div><strong>{tr(state.source.title)}</strong></div><IconButton className="study-mobile-restart" icon="restart" label={tr('Neu starten')} onClick={() => setDialog('restart')} />{['offline', 'local-full'].includes(saveStatus) && <div className="study-save" role="status"><Icon name="offline" size={17} /><span>{tr(saveStatus === 'local-full' ? 'Gerätespeicher voll' : 'Nur auf diesem Gerät')}</span></div>}</header>
    <div className="study-layout"><aside className="study-sidebar"><div className="study-mode-label"><Icon name={mode.icon} /><span>{mode.label}</span></div><div className="study-counter"><strong>{answered}<span> / {state.cards.length}</span></strong><span>{tr(state.mode === 'test' ? 'beantwortet' : 'richtig abgeschlossen')}</span></div><p className="study-help">{tr(state.mode === 'test' ? 'Die Auswertung kommt nach der Abgabe.' : 'Falsche Antworten werden wiederholt.')}</p><Button icon="restart" variant="ghost" onClick={() => setDialog('restart')}>{tr('Neu starten')}</Button></aside>
      <section className="study-workspace"><div className="progress-caption"><span>{state.mode === 'test' ? tr('Frage {n} von {total}', { n: state.index + 1, total: state.cards.length }) : tr('Dein Fortschritt')}</span><strong>{answered} / {state.cards.length}</strong></div><div className="progress-track" role="progressbar" aria-label={tr(state.mode === 'test' ? 'Beantwortete Testfragen' : 'Richtig abgeschlossene Karten')} aria-valuemin="0" aria-valuemax={state.cards.length} aria-valuenow={answered}><span style={{ transform: `scaleX(${answered / state.cards.length})` }} /></div>
        {error && <Notice error>{tr(error)} <button className="text-button" onClick={() => flush()}>{tr('Erneut speichern')}</button></Notice>}
        {!current ? <div className="learning-surface"><h2>{tr('Alle Karten bearbeitet')}</h2><Button variant="primary" loading={busy} onClick={async () => { try { if (await flush()) { await api(`/sessions/${id}`, { method: 'DELETE', body: { revision: revision.current } }); setComplete(true); refresh(); } } catch (error) { if (error.status === 409 && error.current) { conflictRef.current = true; setConflict(error.current); } else setError(error.message); } }}>{tr('Runde abschließen')}</Button></div>
        : state.mode === 'cards' ? <><div className={`flip-container ${state.revealed ? 'flipped' : ''}`} role="button" tabIndex="0" aria-label={tr(state.revealed ? 'Vorderseite anzeigen' : 'Karte umdrehen und Lösung anzeigen')} onClick={() => update({ ...state, revealed: !state.revealed })} onKeyDown={event => { if (event.code === 'Enter' || event.code === 'Space') { event.preventDefault(); event.stopPropagation(); update({ ...state, revealed: !state.revealed }); } }}><div className="flip-inner"><div className="flip-face learning-surface" aria-hidden={state.revealed}><span className="card-side-label">{tr('FRAGE')}</span><div className="learning-word">{current.question}</div><span className="flip-hint"><Icon name="cards" size={17} />{tr('Zum Umdrehen tippen')}</span></div><div className="flip-face flip-back learning-surface" aria-hidden={!state.revealed}><span className="card-side-label">{tr('ANTWORT')}</span><div className="learning-word">{current.answer}</div><span className="flip-hint"><Icon name="cards" size={17} />{tr('Zurück zur Frage')}</span></div></div></div><div className="rating-buttons"><Button icon="x" variant="wrong" disabled={busy} onClick={() => rate(false)}>{tr('Falsch')} </Button><Button icon="check" variant="right" disabled={busy} onClick={() => rate(true)}>{tr('Richtig')} </Button></div><p className="keyboard-hint">{tr('Leertaste: umdrehen')} <span>{tr('← Falsch')}</span><span>{tr('Richtig →')}</span></p></>
        : state.mode === 'choice' ? <div className="learning-surface choice-surface"><span className="card-side-label">{tr('WÄHLE DIE PASSENDE ANTWORT')}</span><div className="learning-word">{current.question}</div><div className="choice-grid">{choices.map((answer, index) => <button key={answer} disabled={state.revealed || busy} className={`choice-answer ${state.revealed && answer === current.answer ? 'correct' : ''} ${state.revealed && state.selected === answer && answer !== current.answer ? 'incorrect' : ''}`} onClick={() => update({ ...state, selected: answer, revealed: true })}><span className="choice-number">{index + 1}</span><span>{answer}</span>{state.revealed && answer === current.answer && <Icon name="check" size={19} />}</button>)}</div>{state.revealed && <div className="choice-feedback"><p className={state.selected === current.answer ? 'correct-text' : 'incorrect-text'}>{tr(state.selected === current.answer ? 'Richtig!' : 'Noch nicht ganz. Diese Karte kommt nochmal.')}</p><Button variant="primary" icon="next" disabled={busy} onClick={() => rate(state.selected === current.answer)}>{tr('Weiter')}</Button></div>}</div>
        : <div className="learning-surface writing-surface"><span className="card-side-label">{tr(state.mode === 'test' ? 'VOKABELTEST' : 'WIE LAUTET DIE ÜBERSETZUNG?')}</span><div className="learning-word">{current.question}</div>{state.mode === 'write' && state.revealed ? <><div className="answer-comparison"><span>{tr('Richtige Antwort')}</span><p className="expected-answer">{current.answer}</p><span>{tr('Deine Antwort')}</span><p className="diff-answer" aria-label={tr('Deine Antwort: {answer}', { answer: state.input || tr('leer') })}>{state.input ? characterDiff(current.answer, state.input).map((part, index) => <span key={index} className={`diff-${part.kind}`} title={part.kind === 'missing' ? tr('Hier fehlt: {char}', { char: part.char }) : undefined}>{part.kind === 'missing' ? '＿' : part.char}</span>) : <span className="diff-wrong">{tr('Keine Antwort')}</span>}</p><small>{tr('Du entscheidest selbst, ob du die Karte nochmal üben möchtest.')}</small></div><div className="rating-buttons"><Button icon="x" variant="wrong" disabled={busy} onClick={() => rate(false)}>{tr('Falsch')}</Button><Button icon="check" variant="right" disabled={busy} onClick={() => rate(true)}>{tr('Richtig')}</Button></div></>
          : <form onSubmit={event => { event.preventDefault(); if (state.mode === 'test') update({ ...state, index: Math.min(state.index + 1, state.cards.length - 1) }); else update({ ...state, revealed: true }); }} className="answer-form"><label htmlFor="answer">{tr('Deine Antwort')}</label><textarea id="answer" key={currentIndex} autoFocus rows="2" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" placeholder={tr('Übersetzung eingeben …')} value={state.mode === 'test' ? state.answers[state.index] || '' : state.input} onChange={event => update(state.mode === 'test' ? { ...state, answers: { ...state.answers, [state.index]: event.target.value } } : { ...state, input: event.target.value })} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }} />{state.mode !== 'test' && <Button variant="primary" icon="next" type="submit">{tr('Antwort ansehen')}</Button>}</form>}</div>}
        {state.mode === 'test' && <><div className="test-navigation"><Button icon="back" disabled={state.index === 0} onClick={() => update({ ...state, index: state.index - 1 })}>{tr('Zurück')}</Button>{state.index < state.cards.length - 1 ? <Button icon="next" variant="primary" onClick={() => update({ ...state, index: state.index + 1 })}>{tr('Nächste Frage')}</Button> : <Button icon="check" variant="primary" onClick={() => setDialog('submit')}>{tr('Test abgeben')}</Button>}</div><div className="question-nav" aria-label={tr('Testfragen')}>{state.cards.map((_, index) => <button key={index} aria-label={`Frage ${index + 1}`} aria-current={state.index === index ? 'step' : undefined} className={`${state.answers[index]?.trim() ? 'answered' : ''} ${state.index === index ? 'current' : ''}`} onClick={() => update({ ...state, index })}>{index + 1}</button>)}</div></>}
      </section></div>
    {dialog === 'submit' && <Modal title={tr('Test abgeben?')} onClose={() => setDialog(null)}><p>{emptyTestAnswers ? tr('{n} Fragen sind noch unbeantwortet und werden als falsch gewertet.', { n: emptyTestAnswers }) : tr('Alle Fragen sind beantwortet. Bereit für deine Auswertung?')}</p><p className="muted">{tr('Nach der Abgabe kannst du die Antworten nicht mehr ändern.')}</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>{tr('Weiter bearbeiten')}</Button><Button variant="primary" loading={busy} onClick={submitTest}>{tr('Abgeben & auswerten')}</Button></div></Modal>}
    {dialog === 'restart' && <Modal title={tr('Diese Runde neu starten?')} onClose={() => setDialog(null)}><p>{tr('Die aktuelle Sitzung in diesem Modus wird ersetzt. Deine anderen Sitzungen bleiben erhalten.')}</p><div className="dialog-actions"><Button onClick={() => setDialog(null)}>{tr('Abbrechen')}</Button><Button variant="primary" loading={busy} onClick={async () => { if (await flush()) start(state.source.flowId || state.source.deckIds, state.mode, true); }}>{tr('Neu starten')}</Button></div></Modal>}
    {conflict && <Modal title={tr('Auf zwei Geräten weitergelernt')} onClose={() => {}}><p>{tr('Wähle, welchen Stand du fortsetzen möchtest. Der andere Stand wird dadurch ersetzt.')}</p><div className="conflict-choices"><Button onClick={() => { revision.current = conflict.revision; latest.current = conflict.state; generation.current = 0; savedGeneration.current = 0; conflictRef.current = false; localStorage.removeItem(draftKey); setState(conflict.state); setConflict(null); setSaveStatus('saved'); }}>{tr('Serverstand')} · {conflict.state.mode === 'test' ? Object.values(conflict.state.answers).filter(Boolean).length : conflict.state.done.length}/{conflict.state.cards.length}</Button><Button variant="primary" onClick={() => { revision.current = conflict.revision; conflictRef.current = false; generation.current++; storeDraft(latest.current); setConflict(null); flush(); }}>{tr('Dieses Gerät')} · {state.mode === 'test' ? Object.values(state.answers).filter(Boolean).length : state.done.length}/{state.cards.length}</Button></div></Modal>}
  </>;
}

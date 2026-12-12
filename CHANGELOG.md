# Changelog

## 0.3.0 · 2026-12-12

- English app interface. Choose the language under Settings → Appearance; without a choice it follows the browser language.
- Import vocabulary from Quizlet exports, Anki plain text and CSV/TSV (tab, semicolon or comma; quoted fields and header rows supported).
- Import Anki packages (.apkg, including the newer collection.anki21b format). The first two text fields of each note become a card; skipped notes are counted in the preview.
- The chat import prompt is available in English.

## 0.2.2 · 2026-12-07

- Prevent native mobile tap highlights and accidental text selection on flashcards.
- Preserve flipping and visible keyboard focus.

## 0.2.1 · 2026-12-07

- Simplify mobile study and deck tools.
- Soften the light theme; move theme and version to Settings.
- Remove the app footer and permanent offline preparation message.

## 0.2.0 · 2026-12-07

- Add Flows, scheduled vocabulary backups and admin restore previews.
- Add prepared offline learning, synchronisation and safe app updates.
- Publish Docker images for linux/amd64 and linux/arm64 with migration and restart checks.

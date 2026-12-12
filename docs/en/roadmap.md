# Development status and roadmap

Vokora 0.3.0 · English

Available features, validation gaps and possible future directions.

## Available today

Version 0.3.0 is a young self-hosted web app with amd64/arm64 Docker images, an English and German interface, private accounts, nested folders, four study modes, import from Quizlet, Anki and spreadsheets, JSON/ZIP exchange, Flows, vocabulary backups and prepared offline learning. It is a work in progress.

## Current limits

- Physical Android/iPhone qualification for offline reload and PWA installation is still pending.
- No media cards or long-term SRS. Anki import brings text only, no review history.
- Multiple independent sessions of the same mode for the exact same source are not supported by the current session model.

## Next

Gather practical feedback, fix bugs and validate the existing interface on real devices. Report issues with the app version, browser and reproduction steps. Keep the scope approachable.

## Future ideas

Native mobile and desktop apps are a direction requested by the founder. Platforms, scope and dates are not decided. Further ideas can be discussed on GitHub; they are not currently shipped features.

## Changes

- 0.3.0: English app interface with a language switch; import from Quizlet, Anki (plain text and .apkg) and CSV/TSV.
- 0.2.2: suppress native mobile tap highlight and accidental text selection on flashcards.
- 0.2.1: focused mobile study, compact deck tools, softer light theme, theme and version in Settings.
- 0.2.0: Flows, scheduled vocabulary backups, admin restore, prepared offline learning, Docker publication and migration checks.

## Documentation

- [Install and update Vokora with Docker](https://kingdaniel4747.github.io/Vokora/en/guide/install/)
- [Create a collection and learn vocabulary](https://kingdaniel4747.github.io/Vokora/en/guide/learn/)
- [Import, export and share vocabulary](https://kingdaniel4747.github.io/Vokora/en/guide/import/)
- [Build Flows from folders, decks and cards](https://kingdaniel4747.github.io/Vokora/en/guide/flows/)
- [Offline learning, synchronisation and PWA installation](https://kingdaniel4747.github.io/Vokora/en/guide/offline/)
- [Vocabulary backups and admin restore](https://kingdaniel4747.github.io/Vokora/en/guide/backups/)
- [Vokora, Quizlet, Anki and self-hosting FAQ](https://kingdaniel4747.github.io/Vokora/en/guide/faq/)
- [Development status and roadmap](https://kingdaniel4747.github.io/Vokora/en/guide/roadmap/)

[GitHub](https://github.com/Kingdaniel4747/Vokora) · [MIT](https://github.com/Kingdaniel4747/Vokora/blob/main/LICENSE)

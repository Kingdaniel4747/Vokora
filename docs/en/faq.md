# Vokora, Quizlet, Anki and self-hosting FAQ

Vokora 0.3.0 · English

Cost, license, language, platforms, data ownership and current limits.

## Is Vokora free and open source?

Yes. The source is MIT licensed. There is no Vokora subscription or paid learning tier. You pay for your own server and optional domain.

## Is it an Anki or Quizlet alternative?

Yes, for a simple self-hosted web app with flashcards, writing, multiple choice and written tests. Vokora is independent, not affiliated with either project. It is not an Anki-compatible clone or a full replacement for every feature of either product.

## Does it have spaced repetition like Anki?

No long-term SRS algorithm. Missed cards repeat within the current session. There is no daily schedule or streak; you can practise the same material again whenever you want.

## Which languages are supported?

The app is available in English and German; switch it under Settings → Appearance. Without a choice it follows the browser language. Card text supports any language and Unicode. The website and documentation are in English and German too.

## Is there a public demo or account service?

Not currently. Host your own instance. The first user becomes admin and creates additional private accounts.

## Are native apps available?

Today there is a responsive web app and installable PWA. Native phone and desktop apps are a possible future direction, with no committed release date.

## Where is my data?

On your server in SQLite and, after preparation, in the account’s browser storage. Learning does not require remote fonts or media. An external AI chat is optional for preparing JSON and is not part of the app.

## Can I import media or Anki files?

Yes, as text: Quizlet exports, Anki plain text, CSV/TSV and Anki packages (.apkg). From .apkg files Vokora takes the first two text fields of each note. Images, audio, cloze notes and Anki review history are not imported; there are no media cards and no Quizlet sync.

## How can I help?

Report reproducible bugs and practical feedback in GitHub Issues. Discuss larger changes first. Do not share passwords, private cards or full databases. Code, documentation and real-device testing contributions are welcome.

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

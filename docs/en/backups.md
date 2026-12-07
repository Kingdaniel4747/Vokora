# Vocabulary backups and admin restore

Vokora 0.2.2 · English

Schedules, retention, full server backups and precise restore behaviour.

## Schedule or back up now

Admins configure daily, weekly or monthly backups with a time and timezone in Settings, or choose “Jetzt sichern”. Scheduling starts disabled; retention starts at seven files. Old files rotate only after a new successful backup. Status and failures are visible in the app.

## What the ZIP contains

Vocabulary ZIPs contain folders and cards for each username. They do not include passwords, account settings, Flows or sessions. For complete recovery, also back up /data externally with the container stopped. Keep external backups on a separate storage device.

## Restore

On a fresh instance, first create accounts with the same usernames. Open the backup as admin and review the preview of replacements and missing accounts. Missing accounts are skipped.

Exact folder path and deck name identify each target. Included decks are fully replaced, missing decks created and additional existing decks retained. Later cards inside a replaced deck are lost. Renamed paths count as other targets. Direct sessions of replaced decks end; independent Flow copies remain.

## Limits and validation

Admin restore accepts a 5 MB ZIP and up to 64 MB uncompressed content. The entire archive is checked before an atomic restore. If collections change after preview, preview again. Personal collection ZIP import is a different workflow and adds an outer import folder.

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

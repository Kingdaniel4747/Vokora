# Offline learning, synchronisation and PWA installation

Vokora 0.2.2 · English

Preparation, supported offline actions, conflict handling and storage limits.

## Prepare first

Open your HTTPS instance online, sign in and let your collection, Flows and sessions finish loading. Preparation runs in the background. Version 0.2.1 removed the permanent “Offline vorbereitet” message. Before travelling, try a short offline session on your actual device to confirm the content you need is available.

## Available offline

- View prepared text collections and Flow copies.
- Resume sessions and start new rounds from prepared content.
- Retain input and progress locally until the next synchronisation.

## Requires a connection

- Initial login and account administration.
- Flow source changes, settings and refresh.
- Restarting an existing round; ordinary resuming works offline.
- Server backups and admin restore.

## Install the PWA

Use your browser’s Install or Add to Home Screen action. The PWA opens your own hosted app. There is currently no separate native Android, iOS, Windows or macOS download. Full physical Android/iPhone qualification is still pending.

## Reconnect

Local changes synchronise at the next server contact. Independent card edits merge; competing edits require a choice. Export the local version before resolving a conflict if needed. Concurrent devices must not silently overwrite each other’s answers.

## Storage and updates

Browsers or operating systems may remove local storage. The server remains the durable copy; offline storage is not a backup. Logging out removes private offline content from that device. Never clear browser storage before pending changes are synchronised.

An available update saves current input before switching. Close dialogs or leave Settings first. Other tabs are not reloaded without asking.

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

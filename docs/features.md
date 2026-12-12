# Features
- Private Konten, verschachtelte Ordner und Kartensätze (`server/app.mjs`, `src/Library.jsx`)
- Vier Lernmodi: Karteikarten, Schreiben, Multiple Choice, Test (`shared/learning.js`)
- Import aus Quizlet, Anki (Klartext und .apkg), CSV/TSV und JSON; Export (`shared/import-text.js`, `server/anki.mjs`, `shared/learning.js`)
- Oberfläche Deutsch und Englisch, umschaltbar in den Einstellungen (`src/i18n.js`, `src/i18n-en.js`)
- Flows mit Kartenkopien und Zeitplänen (`server/flows.mjs`, `src/Flows.jsx`)
- Vokabelbackups und Admin-Wiederherstellung (`server/backups.mjs`, `src/Backups.jsx`)
- PWA mit Offline-Lernen und Konfliktauflösung (`src/offline-client.js`, `server/offline.mjs`)

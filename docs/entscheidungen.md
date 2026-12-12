# Entscheidungen
- Keine Streaks, Tageslimits, Lernziele oder dauerhafte Historie: frei lernen.
- Ein Docker-Container mit SQLite: einfach selbst zu hosten.
- Konten legt nur der Admin an, keine öffentliche Registrierung.
- Backup enthält nur Sammlungen, keine Konten oder Einstellungen (bewusst).
- Lizenz MIT.
- Oberfläche Deutsch und Englisch (12.12.2026): deutsche Texte sind die Schlüssel, Englisch steht in src/i18n-en.js; ein Test prüft, dass jeder Text übersetzt ist.
- Anki-.apkg wird auf dem Server gelesen (node:sqlite), nicht im Browser: kein großes SQLite-WASM im Client. Nur Texte, keine Medien oder Lernstände.

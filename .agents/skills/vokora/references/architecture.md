# Technischer Aufbau

## Erste Testversion

React mit Vite, normales CSS und Tabler Icons. Schriften lokal über Fontsource. Backend: Node.js ab 24, eingebauter HTTP-Server und `node:sqlite`; SQLite mit WAL im Datenordner. Kein separater Datenbank-Container, kein Cloudkonto, keine Modell-API. Einzige zusätzliche Serverbibliothek: fflate für den Sammlungs-ZIP-Export.

## Einstieg in den Code

- [server/app.mjs](../../../../server/app.mjs): HTTP-/Auth-/Konten-/Sammlungs-/Sitzungsgrenze. HttpOnly-/SameSite-Cookies, scrypt-Passworthashes, Origin-Prüfung, Anmeldelimit. HTTPS liefert der Reverse Proxy.
- [server/store.mjs](../../../../server/store.mjs): Datenbankinitialisierung, Tabellen, Persistenz. Migrationen erweitern statt Datenbank löschen.
- [server/validation.mjs](../../../../server/validation.mjs): Eingaben und Datenstrukturen am Server prüfen.
- [shared/learning.js](../../../../shared/learning.js): gemeinsame Lernregeln, Vergleich, Importparser und Zeichenabgleich.
- [src/App.jsx](../../../../src/App.jsx): Anmeldung, Navigation und Datenladen; separate Ansichten für Sammlung, Editor, Lernen und Einstellungen daneben.
- [src/styles.css](../../../../src/styles.css): zentrale Designtokens und gemeinsame Komponentenregeln. [src/ui.jsx](../../../../src/ui.jsx): wiederverwendbare UI-Bausteine.
- [package.json](../../../../package.json): aktuelle Entwicklungs-/Build-/Testbefehle; nicht in mehreren Dokumenten duplizieren.

Sammlung wird je Konto als versioniertes Dokument gespeichert, Sitzungen separat mit Karten-Snapshot und Revisionsnummer. Änderungen mit veralteter Revision werden abgelehnt. Editor bietet lokale/Serverfassung; Sitzungen bieten ebenfalls eine bewusste Auswahl. Feinere automatische Zusammenführung unabhängiger Offline-Änderungen ist noch offen.

## Tests und Betrieb

[shared/collection.js](../../../../shared/collection.js) bündelt Verschieben, Pfade und Geschwisterreihenfolge; [tests/collection.test.mjs](../../../../tests/collection.test.mjs) prüft den Erhalt der Hierarchie und Karten, Mehrfachauswahl, Zyklen und Namenskonflikte. Kachelmenüs und Zielordnerwahl stehen in [src/CollectionActions.jsx](../../../../src/CollectionActions.jsx).

[tests/learning.test.mjs](../../../../tests/learning.test.mjs) prüft sichtbares Lernverhalten, Import und Zeichenvergleich. [tests/api.test.mjs](../../../../tests/api.test.mjs) prüft die HTTP-Grenze einschließlich Kontotrennung, Konflikten, Testabgabe und Serverneustart; echte temporäre SQLite statt Datenbank-Mocks.

[Dockerfile](../../../../Dockerfile) baut die Oberfläche und liefert einen Node-24-Container aus. Im Laufzeit-Image nur Server und fflate; Einstieg bereitet eingebundene Datenordner vor und startet die App anschließend als Benutzer `node`. [compose.local.yaml](../../../../compose.local.yaml) ermöglicht einen lokalen Build ohne veröffentlichtes Image. [compose.yaml](../../../../compose.yaml) bleibt für das spätere GHCR-Image.

Noch kein Service Worker: Manifest/installierbare Oberfläche vorbereitet; vollständiges Offline-Lernen und PWA-Updateverwaltung folgen separat. Server ist zurzeit für Anmeldung und Laden erforderlich. Lokale Sitzungs-/Editorentwürfe sind nur Wiederherstellungshilfe.

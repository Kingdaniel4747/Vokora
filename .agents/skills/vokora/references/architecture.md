# Technischer Aufbau

## Erste Testversion

React mit Vite, normales CSS und Tabler Icons. Schriften lokal über Fontsource. Backend: Node.js ab 24, eingebauter HTTP-Server und `node:sqlite`; SQLite mit WAL im Datenordner. Kein separater Datenbank-Container, kein Cloudkonto, keine Modell-API. Einzige zusätzliche Serverbibliothek: fflate für den Sammlungs-ZIP-Export.

## Einstieg in den Code

- [server/app.mjs](../../../../server/app.mjs): HTTP-/Auth-/Konten-/Sammlungs-/Sitzungsgrenze. HttpOnly-/SameSite-Cookies, scrypt-Passworthashes, Origin-Prüfung, Anmeldelimit. HTTPS liefert der Reverse Proxy.
- [server/store.mjs](../../../../server/store.mjs): Datenbankinitialisierung, Tabellen, Persistenz. Migrationen erweitern statt Datenbank löschen.
- [server/validation.mjs](../../../../server/validation.mjs): Eingaben und Datenstrukturen am Server prüfen.
- [shared/learning.js](../../../../shared/learning.js): gemeinsame Lernregeln, Vergleich, Importparser und Zeichenabgleich.
- [src/Header.jsx](../../../../src/Header.jsx): globale Suche, Erstellen-Menü und gemeinsamer Erstellen-Dialog. [src/Library.jsx](../../../../src/Library.jsx): Sammlung, Auswahl, offene Runden einschließlich einzelnem Beenden.
- [src/App.jsx](../../../../src/App.jsx): Anmeldung, Navigation und Datenladen; separate Ansichten für Sammlung, Editor, Lernen und Einstellungen daneben.
- [src/styles.css](../../../../src/styles.css): zentrale Designtokens und gemeinsame Komponentenregeln. [src/ui.jsx](../../../../src/ui.jsx): wiederverwendbare UI-Bausteine.
- [package.json](../../../../package.json): aktuelle Entwicklungs-/Build-/Testbefehle; nicht in mehreren Dokumenten duplizieren.

Sammlung wird je Konto als versioniertes Dokument gespeichert, Sitzungen separat mit Karten-Snapshot und Revisionsnummer. Änderungen mit veralteter Revision werden abgelehnt. Editor bietet lokale/Serverfassung; Sitzungen bieten ebenfalls eine bewusste Auswahl. Feinere automatische Zusammenführung unabhängiger Offline-Änderungen ist noch offen.

## Tests und Betrieb

[shared/collection.js](../../../../shared/collection.js) bündelt einzelnes Verschieben und Pfade; [tests/collection.test.mjs](../../../../tests/collection.test.mjs) prüft den Erhalt der Hierarchie und Karten, Zyklen und Namenskonflikte. Kachelmenüs und Zielordnerwahl stehen in [src/CollectionActions.jsx](../../../../src/CollectionActions.jsx).

[tests/learning.test.mjs](../../../../tests/learning.test.mjs) prüft sichtbares Lernverhalten, Import und Zeichenvergleich. [tests/api.test.mjs](../../../../tests/api.test.mjs) prüft die HTTP-Grenze einschließlich Kontotrennung, Konflikten, Testabgabe und Serverneustart; echte temporäre SQLite statt Datenbank-Mocks.

[Dockerfile](../../../../Dockerfile) baut die Oberfläche und liefert einen Node-24-Container aus. Im Laufzeit-Image nur Server und fflate; Einstieg bereitet eingebundene Datenordner vor und startet die App anschließend als Benutzer `node`. [compose.local.yaml](../../../../compose.local.yaml) ermöglicht einen lokalen Build ohne veröffentlichtes Image. [compose.yaml](../../../../compose.yaml) bleibt für das spätere GHCR-Image.

Noch kein Service Worker: Manifest/installierbare Oberfläche vorbereitet; vollständiges Offline-Lernen und PWA-Updateverwaltung folgen separat. Server ist zurzeit für Anmeldung und Laden erforderlich. Lokale Sitzungs-/Editorentwürfe sind nur Wiederherstellungshilfe.

## Lokale Übergabe

Hauptprojekt: C:/Users/Daniel/Documents/GitHub/Vokora. Der Chat-Arbeitsordner und work/vokora sind temporäre Arbeitskopien. Vor Änderungen Git-Stand prüfen und fremde Änderungen erhalten; bei abweichenden Schreibrechten gezielt autorisierten Zugriff nutzen, nicht still in einer Kopie fertigmelden.

Die eingerichtete Testversion wurde zuletzt unter http://localhost:4178/ betrieben (PORT=4178); der Standard im Code bleibt 8080. Beim nächsten Chat Erreichbarkeit/Prozess prüfen, keine zweite Instanz auf demselben Port starten. Start im Hauptprojekt nach Build mit PORT=4178 und npm start, bei Windows optional gebündelte Node-24-Laufzeit verwenden. Kein Browser-Reload bei ungesicherten Nutzereingaben erzwingen.

Lokale data/vokora.sqlite samt WAL und Browser-Entwürfe sind echte Nutzerdaten. Nicht löschen, überschreiben, einchecken oder mit Testfixtures vermischen. Statische Frontendänderungen erfordern einen neuen dist-Build und Browser-Reload; der Server muss dafür normalerweise nicht neu starten. Backendänderungen brauchen einen kontrollierten Serverneustart. Tests nutzen eigene temporäre SQLite-Verzeichnisse. Keine Zugangsdaten in Dokumentation speichern.

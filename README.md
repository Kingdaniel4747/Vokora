<p align="center"><a href="https://kingdaniel4747.github.io/Vokora/"><img src="website/assets/icon.svg" width="112" height="112" alt="Vokora logo"></a></p>

<h1 align="center">Vokora</h1>

<p align="center"><b>Deine Wörter. Dein Tempo.</b><br>Eine freie Alternative zu Quizlet und Anki für alle, die Vokabeln üben und ihre Sammlung selbst verwalten möchten. Ohne Abo, Streaks oder Lernpflichten.</p>

<p align="center"><img src="website/assets/version-de.svg" alt="v0.3.0"> <img src="website/assets/license-de.svg" alt="MIT"> <img src="website/assets/status-de.svg" alt="Work in progress"> <img src="website/assets/language-de.svg" alt="App: Deutsch · English"> <img src="website/assets/stack-de.svg" alt="JavaScript · React"> <img src="website/assets/hosting-de.svg" alt="Docker · amd64 / arm64"><br><a href="https://github.com/Kingdaniel4747/Vokora/actions/workflows/docker-image.yml"><img src="https://github.com/Kingdaniel4747/Vokora/actions/workflows/docker-image.yml/badge.svg" alt="Docker checks and publication"></a></p>

<p align="center"><a href="https://kingdaniel4747.github.io/Vokora/"><b>Webseite</b></a> · <a href="https://kingdaniel4747.github.io/Vokora/guide/install/">Selbst hosten</a> · <a href="https://kingdaniel4747.github.io/Vokora/guide/learn/">Anleitung</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="README.en.md">English</a></p>

<p align="center"><img src="website/assets/study-desktop.jpg" width="900" alt="Vokora: real flashcard study view with sample data"></p>

> Vokora ist eine junge, selbst gehostete Web-App. Native Apps für Handy und Desktop sind eine Zukunftsidee, noch kein verfügbarer Download. Feedback und Beiträge helfen bei den nächsten Schritten.

## Funktionen

- **Vier Lernmodi.** Karteikarten, Schreiben, Multiple Choice und schriftliche Tests. Falsche Karten kommen in Lernrunden wieder.
- **Deine Ordnung.** Verschachtelte Ordner, Kartensätze und private Konten. Bring deine Vokabeln aus Quizlet, Anki (.apkg) oder einer Tabelle mit.
- **Flexible Flows.** Stelle Lernrunden aus mehreren Quellen zusammen. Mit unabhängigen Kartenkopien und optionaler Erneuerung.
- **Vorbereitet offline.** Lerne unterwegs mit zuvor geladenen Inhalten und synchronisiere später mit deinem Server.
- **Sicherungen.** Automatische Vokabelbackups und Admin-Wiederherstellung mit Vorschau.
- **Einfach selbst hosten.** Ein Docker-Container, SQLite und zwei dauerhafte Ordner. Kein externer Dienst nötig.

## Design und Sprache

Outfit und Open Sans, blau getönte helle und dunkle Flächen, eine reduzierte mobile Lernansicht. Die App gibt es auf Deutsch und Englisch, umschaltbar in den Einstellungen; Kartentexte unterstützen jede Sprache. Webseite und Anleitung gibt es ebenfalls auf Deutsch und Englisch.

| Sammlung und Editor | Mobiles Lernen |
| --- | --- |
| <img src="website/assets/deck-desktop.jpg" width="620" alt="Vokora deck with sample cards"> | <img src="website/assets/study-mobile.jpg" width="220" alt="Vokora mobile flashcard"> |

Die echte Lernansicht mit Beispieldaten. Desktop und Handy, hell und dunkel.

## Installation mit Docker

Docker und Docker Compose vorausgesetzt. Zwei Dateien genügen:

```sh
mkdir vokora
cd vokora
curl -fsSLo compose.yaml https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/compose.yaml
curl -fsSLo .env https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/.env.example
# Jetzt .env bearbeiten: Port, Daten-/Backup-Pfade und Zeitzone wählen.
docker compose up -d
```

Lokal unter http://localhost:8080 öffnen und das erste Admin-Konto erstellen. Für produktive Nutzung und PWA HTTPS am eigenen Reverse Proxy einrichten. Vokora benötigt den URL-Stamm; kein Unterpfadbetrieb. /data und /backups dauerhaft einbinden. Kein Quellcode-Klon oder eigener Build nötig.

[Anleitung](https://kingdaniel4747.github.io/Vokora/guide/install/) · [Compose](compose.yaml) · [.env](.env.example) · [Container image](https://github.com/Kingdaniel4747/Vokora/pkgs/container/vokora)

## Updates

Vorher bei gestopptem Container den vollständigen Datenordner extern sichern. Bestehende Mounts beibehalten:

```sh
docker compose pull
docker compose up -d
```

Konten, Karten und Sitzungen bleiben im Datenordner erhalten. Offene App-Fenster bieten „Update verfügbar“ an. Vokabel-ZIPs sind keine vollständigen Instanzbackups.

## Anleitung

- [Vokora mit Docker installieren und aktualisieren](docs/de/install.md)
- [Sammlung anlegen und Vokabeln lernen](docs/de/learn.md)
- [Vokabeln importieren, exportieren und teilen](docs/de/import.md)
- [Flows aus Ordnern, Kartensätzen und Einzelkarten](docs/de/flows.md)
- [Offline lernen, synchronisieren und die PWA installieren](docs/de/offline.md)
- [Vokabelbackups und Admin-Wiederherstellung](docs/de/backups.md)
- [Fragen zu Vokora, Quizlet, Anki und Self-Hosting](docs/de/faq.md)
- [Entwicklungsstand und Ausblick](docs/de/roadmap.md)

Für KI-Assistenten und Textwerkzeuge: [llms.txt](https://kingdaniel4747.github.io/Vokora/llms.txt) · [Vollständige Textfassung](https://kingdaniel4747.github.io/Vokora/llms-full.txt). Dies ist eine zusätzliche Lesefassung, keine Garantie für Aufnahme in KI-Antworten.

## Aktueller Stand und Grenzen

Version **0.3.0** · MIT · Work in progress.

Vokora ist eine unabhängige Quizlet-/Anki-Alternative für einfaches Self-Hosting. Kein langfristiger SRS-Algorithmus, keine integrierte KI, keine Medienkarten und keine native App. Quizlet-, Anki- und CSV-Import übernehmen nur Texte. Vorbereitetes Offline-Lernen ist implementiert; vollständige reale Android-/iPhone-Abnahme steht noch aus. Native Apps sind eine Zukunftsidee ohne Termin.

## Mitmachen

Fehler, Geräteerfahrungen und konkrete Ideen sind in GitHub Issues willkommen. Größere Änderungen bitte vorher besprechen. Keine privaten Karten oder Zugangsdaten veröffentlichen.

[Issues](https://github.com/Kingdaniel4747/Vokora/issues) · [CONTRIBUTING](CONTRIBUTING.md) · [Ausblick](https://kingdaniel4747.github.io/Vokora/guide/roadmap/)

## Entwicklung

Node.js 24+ / npm:

```sh
npm ci
npm run dev
# Prüfungen
npm test
npm run build
npm run check
# Öffentliche Webseite bauen und prüfen
npm run build:site
npm run check:site
```

Produktionsstart: npm run build und npm start, standardmäßig http://localhost:8080. Konfiguration: PORT, HOST, VOKORA_DATA_DIR und VOKORA_BACKUP_DIR. Die Projektregeln beginnen in [AGENTS.md](AGENTS.md).

## Lizenz und Herkunft

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md). Quenti dient als Designreferenz; dessen Code wurde nicht übernommen. Die README-Anordnung orientiert sich am ArtCraft Launcher; Texte, Marke und App-Abbildungen stammen aus Vokora. Keine Verbindung zu Quizlet, Anki oder ArtCraft.

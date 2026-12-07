# Vokora mit Docker installieren und aktualisieren

Vokora 0.2.2 · Deutsch

Installation auf dem eigenen Server, HTTPS, Datenordner und sichere Updates.

## Voraussetzungen

Du benötigst einen eigenen Rechner oder Server mit Docker und Docker Compose. Veröffentlichte Images gibt es für linux/amd64 und linux/arm64. Die Web-App nutzt der Browser auf Handy oder PC. Es gibt keinen öffentlichen Vokora-Kontodienst und keine vorkonfigurierten Zugangsdaten.

## Installation

Lege ein Verzeichnis an und lade nur Compose und die Beispielkonfiguration herunter. Ein Quellcode-Klon oder eigener Build ist nicht erforderlich.

```sh
mkdir vokora
cd vokora
curl -fsSLo compose.yaml https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/compose.yaml
curl -fsSLo .env https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/.env.example
```

Öffne .env in einem Editor. Die Standardwerte lauten:

```dotenv
VOKORA_IMAGE=ghcr.io/kingdaniel4747/vokora:latest
VOKORA_PORT=8080
VOKORA_DATA_DIR=./data
VOKORA_BACKUP_DIR=./backups
VOKORA_TIMEZONE=Europe/Berlin
```

Wähle dauerhafte Daten- und Backup-Pfade und einen freien Port. Starte dann:

```sh
docker compose up -d
```

Öffne lokal http://localhost:8080 oder verwende die Adresse deines Servers. Beim ersten Aufruf erstellst du das Admin-Konto. Weitere Konten legt der Admin in den Einstellungen an. Jedes Konto hat eine private Sammlung.

## HTTPS und eigene Adresse

Für produktive Nutzung und Offline-/PWA-Funktionen verwende HTTPS über deinen Reverse Proxy. Dieser muss Host und X-Forwarded-Proto korrekt weitergeben. Vokora benötigt den URL-Stamm, zum Beispiel https://lernen.example.org/, und unterstützt keinen Unterpfad wie /vokora/. Die lokale Adresse localhost ist zum Testen geeignet; HTTP über eine LAN-IP bietet nur Online-Betrieb.

## Was dauerhaft gespeichert wird

- /data enthält SQLite mit Konten, Karten, Einstellungen, Flows und Sitzungen.
- /backups enthält Vokabel-ZIPs. Diese ersetzen keine vollständige Sicherung von /data.
- Behalte beide Mounts bei Updates. Betreibe niemals mehrere Vokora-Prozesse auf demselben Datenordner.

## Sicher aktualisieren

Erstelle vor dem Update bei gestopptem Container eine externe Sicherung des vollständigen Datenordners. Starte danach mit demselben Compose-Projekt und denselben Mounts:

```sh
docker compose pull
docker compose up -d
```

Migrationen übernehmen bestehende Daten. Ein älteres Image verweigert ein unbekanntes neueres Schema; für ein Rollback brauchst du eine zum älteren Image passende Datenordner-Sicherung. Offene Browserfenster bieten „Update verfügbar“ an. Aktuelle Eingaben werden vor dem Wechsel gesichert; schließe zuerst offene Dialoge oder verlasse die Einstellungen.

## Häufige Startprobleme

- Port belegt: VOKORA_PORT in .env ändern.
- Kein Zugriff auf Daten: Mount-Pfade und Schreibrechte des Containers prüfen.
- Offline funktioniert im LAN nicht: HTTPS verwenden.
- Alte Oberfläche nach Serverupdate: „Update verfügbar“ auswählen. Lösche den Browser-Speicher nicht, solange lokale Änderungen ausstehen.
- Details ansehen: docker compose logs --tail=100 vokora. Entferne persönliche Daten, bevor du Logs öffentlich teilst.

## Anleitung

- [Vokora mit Docker installieren und aktualisieren](https://kingdaniel4747.github.io/Vokora/guide/install/)
- [Sammlung anlegen und Vokabeln lernen](https://kingdaniel4747.github.io/Vokora/guide/learn/)
- [Vokabeln importieren, exportieren und teilen](https://kingdaniel4747.github.io/Vokora/guide/import/)
- [Flows aus Ordnern, Kartensätzen und Einzelkarten](https://kingdaniel4747.github.io/Vokora/guide/flows/)
- [Offline lernen, synchronisieren und die PWA installieren](https://kingdaniel4747.github.io/Vokora/guide/offline/)
- [Vokabelbackups und Admin-Wiederherstellung](https://kingdaniel4747.github.io/Vokora/guide/backups/)
- [Fragen zu Vokora, Quizlet, Anki und Self-Hosting](https://kingdaniel4747.github.io/Vokora/guide/faq/)
- [Entwicklungsstand und Ausblick](https://kingdaniel4747.github.io/Vokora/guide/roadmap/)

[GitHub](https://github.com/Kingdaniel4747/Vokora) · [MIT](https://github.com/Kingdaniel4747/Vokora/blob/main/LICENSE)

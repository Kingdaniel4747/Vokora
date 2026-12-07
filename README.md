# Vokora

**Deine Wörter. Dein Tempo.** Ein selbst gehosteter Vokabeltrainer mit privaten Konten, Ordnern und Kartensätzen.

- Karteikarten, Schreiben, Multiple Choice und schriftlicher Test mit fortsetzbaren Runden.
- JSON-Import mit Vorschau, Kartensatz-Export und persönlicher ZIP-Austausch.
- Flows aus Ordnern, Kartensätzen und Einzelkarten; unabhängige Kartenkopien und optionale automatische Erneuerung.
- Automatische Vokabelsicherungen mit Aufbewahrung und Admin-Wiederherstellung nach Vorschau.
- Installierbare PWA mit vorbereiteter Textsammlung, Offline-Lernen und Konfliktauswahl beim Synchronisieren.
- Helle/dunkle Darstellung, lokale Schriften, keine Streaks und keine integrierte KI.

## Installation mit Docker

Auf dem eigenen Server nur [compose.yaml](compose.yaml) und [.env.example](.env.example) als .env speichern. Daten- und Backup-Pfade, Port und Zeitzone in .env wählen. Dann:

```sh
docker compose up -d
```

Das Image ist ghcr.io/kingdaniel4747/vokora:latest; Veröffentlichung und tatsächlich geprüfter Stand stehen im [Arbeitsstand](.agents/skills/vokora/references/status.md). Ein Quellcode-Klon oder eigener Build ist bei veröffentlichtem Image nicht erforderlich. Das erste Admin-Konto wird beim ersten Aufruf selbst angelegt, weitere Konten in den Einstellungen. Es gibt keine voreingestellten Zugangsdaten.

Vokora hört im Container auf Port 8080. /data enthält die dauerhafte SQLite-Datenbank einschließlich Konten, Karten, Flows und Sitzungen; /backups enthält Vokabelsicherungen. Beide Mounts bei Updates beibehalten. Nicht mehrere Vokora-Prozesse auf demselben Datenordner betreiben.

Jeder Betreiber verwendet seine eigene URL oder Domain. Für produktive PWA-Nutzung HTTPS am eigenen Reverse Proxy einrichten; dieser leitet Host und X-Forwarded-Proto korrekt weiter. Vokora muss dabei am URL-Stamm erreichbar sein, Unterpfadbetrieb wird nicht unterstützt. Für einen rein lokalen Test genügt localhost. HTTP über eine LAN-IP bietet nur Online-Betrieb. Die Dateien in der App werden ohne externe Schriften oder Medien geladen.

## Updates

```sh
docker compose pull
docker compose up -d
```

Konten, Karten und Sitzungen bleiben in /data erhalten; Migrationen erweitern die bestehende Datenbank. Vor einem Update den Datenordner bei gestopptem Container extern sichern. Ein älteres Image verweigert das Öffnen eines neueren, unbekannten Schemas. Rückkehr zu einer älteren Version benötigt daher ein passendes Datenordner-Backup.

Offene PWA-Fenster bieten „Update verfügbar“ an. Der Wechsel sichert aktuelle Eingaben; offene Dialoge zuerst schließen. Andere Tabs werden nicht ungefragt neu geladen.

## Offline lernen

Die App einmal angemeldet online öffnen und auf „Offline vorbereitet“ warten. Eigene Textsammlung, Flows und offene Runden stehen dann lokal bereit. Lernen und neue Runden sind offline möglich; Kontenverwaltung, Flow-Einstellungen, Neu-Mischen und Sicherungen benötigen Verbindung. Ein Neustart einer bereits vorbereiteten Runde benötigt Verbindung; Fortsetzen geht offline.

Lokale Änderungen werden beim nächsten Serverkontakt synchronisiert. Unabhängige Kartenänderungen werden zusammengeführt. Bei gegensätzlichen Änderungen stehen beide Fassungen zur Auswahl; lokale Inhalte können vorher exportiert werden. Erneuerte Flow-Kopien werden nicht als alte Auswahl wiederhergestellt. Abmelden entfernt private Offline-Inhalte dieses Geräts. Speicher kann vom Browser oder Betriebssystem entfernt werden; der Server bleibt die dauerhafte Ablage. Reale Android-/iPhone-Abnahme ist noch offen.

## Sicherungen und Wiederherstellung

Admin-Einstellungen bieten einen frei wählbaren täglichen, wöchentlichen oder monatlichen Zeitplan, Aufbewahrung (anfangs sieben) und „Jetzt sichern“. Kein Zeitplan ist vorgegeben. Zeitpläne haben eine explizite Zeitzone. Monatsende wird auf den letzten Tag gekürzt; fehlende Sommerzeit-Uhrzeiten werden übersprungen und doppelte Uhrzeiten einmal ausgeführt. Verpasste Termine werden beim Neustart einmal nachgeholt.

Eine Instanz-ZIP enthält ausschließlich Ordner und Karten je Benutzername. Sie enthält keine Passwörter, Kontoeinstellungen, Flows oder Sitzungen und ersetzt keine vollständige Sicherung von /data. Der Sicherungsordner lässt sich per Mount auf den gewünschten Datenträger legen. Rotation erfolgt erst nach einer erfolgreichen neuen Sicherung.

Zur Wiederherstellung auf einer neuen Instanz zuerst die Konten unter denselben Benutzernamen erstellen, dann die ZIP als Admin öffnen. Die Vorschau nennt Ersetzungen und fehlende Konten. Kartensätze werden nach exaktem Ordnerpfad und Name ersetzt; zusätzliche Kartensätze bleiben erhalten. Direkte Runden ersetzter Kartensätze enden. Umbenannte Pfade zählen als andere Ziele. Grenzen: 5 MB ZIP, 64 MB entpackter Inhalt. Der persönliche ZIP-Import bleibt ein eigener Ablauf mit zusätzlichem Importordner.

## Entwicklung

Node.js 24 oder neuer und npm:

```sh
npm ci
npm run build
npm start
```

Standard: http://localhost:8080. PORT, HOST, VOKORA_DATA_DIR (./data) und VOKORA_BACKUP_DIR (./backups) sind konfigurierbar. npm run dev startet Backend und Vite gemeinsam. Einen eigenen lokalen Container baut docker compose -f compose.local.yaml up -d --build.

```sh
npm test
npm run build
npm run check
```

Der [Image-Workflow](.github/workflows/docker-image.yml) veröffentlicht erst nach Verhaltensprüfungen, Build und tatsächlichen Installations-/Neustart-/Containerersatztests für amd64 und arm64. Für anonymes Pull muss das GHCR-Paket öffentlich sein. Der Container-Smoke-Test ist ausschließlich für eine leere isolierte Testinstanz bestimmt.

[AGENTS.md](AGENTS.md), [Projekt-Skill](.agents/skills/vokora/SKILL.md), [Arbeitsstand](.agents/skills/vokora/references/status.md) und [Bauplan](.agents/skills/vokora/references/roadmap.md) beschreiben Produkt und Abnahme. Siehe [CONTRIBUTING.md](CONTRIBUTING.md).

## Lizenz

[MIT](LICENSE). Quenti ist Designreferenz; dessen Code wurde nicht übernommen. Die eingebundenen Bibliotheken und Schriften behalten ihre eigenen Lizenzen; siehe [Drittanbieterhinweise](THIRD_PARTY_NOTICES.md).

# Vokora

**Deine Wörter. Dein Tempo.** Ein schlichter, selbst gehosteter Vokabeltrainer mit eigenen Kartensätzen und schnellem Import aus externen Chats.

## Erste Testversion

- Private Konten, frei verschachtelte Ordner und Kartensätze.
- Karten manuell erfassen oder Chatbot-JSON einfügen, prüfen und übernehmen.
- Karteikarten, Schreiben mit Zeichenvergleich, Multiple Choice und schriftlicher Vokabeltest.
- Frei lernen, Fehler innerhalb der Runde wiederholen und Sitzungen auf einem anderen Gerät fortsetzen.
- Kartensätze exportieren und die gesamte Sammlung als ZIP sichern/importieren.
- Responsive Oberfläche im Quenti-Stil, helle/dunkle Darstellung, lokal ausgelieferte Schriften.

**Noch nicht enthalten:** Flows, automatische Backups/Admin-Wiederherstellung und vollständiges Offline-Lernen. Die App benötigt derzeit einen erreichbaren Server. Installationsmanifest vorhanden; PWA-Offlinespeicher/Updateverwaltung folgt später. Keine Streaks oder dauerhafte Lernhistorie.

## Lokal ausprobieren

Node.js 24 oder neuer und npm erforderlich. Im Projektordner:

```sh
npm ci
npm run build
npm start
```

Dann [localhost:8080](http://localhost:8080) öffnen und das erste Admin-Konto selbst anlegen. Es gibt keine voreingestellten Zugangsdaten. Weitere Konten erstellt der Admin in den Einstellungen. Auf Wunsch lässt sich ein französischer Beispielkartensatz über die leere Sammlung anlegen.

`PORT` ändert den Port, `HOST` die Bindeadresse (Standard `0.0.0.0`), `VOKORA_DATA_DIR` den Datenordner (Standard `./data`). Im Heimnetz greift ein weiteres Gerät über die IP dieses Servers zu. Für dauerhaften Betrieb unter eigener Domain HTTPS am Reverse Proxy einrichten. Zum Entwickeln startet `npm run dev` Backend und Vite gemeinsam.

## Docker

Für einen eigenen lokalen Build:

```sh
docker compose -f compose.local.yaml up -d --build
```

Das legt benannte Volumes für Daten und spätere Backups an. Die App läuft auf Port 8080. Dockerfile/Compose sind vorbereitet, konnten auf dem Entwicklungs-PC ohne Docker noch nicht ausgeführt werden.

Für das spätere veröffentlichte Image: [.env.example](.env.example) nach `.env` kopieren, `VOKORA_IMAGE` auf die echte GHCR-Adresse setzen, Port und Ordner wählen, anschließend `docker compose up -d`. Ein Image wurde noch nicht veröffentlicht. Der [Publish-Workflow](.github/workflows/docker-image.yml) prüft die App und baut bei Verbindung mit GitHub für amd64/arm64. Für anonymes Pull muss das GHCR-Paket öffentlich sein.

Updates: `docker compose pull` und `docker compose up -d`. Den dauerhaften Datenordner/Volumes beibehalten; dort liegen Konten, Karten und Sitzungen. Ein ZIP-Export enthält dagegen nur Vokabelsammlungen, keine Zugangsdaten oder Sitzungen.

## Projektwissen und Entwicklung

[AGENTS.md](AGENTS.md) ist der Einstieg für neue Chats im Repository. Der [Projekt-Skill](.agents/skills/vokora/SKILL.md) lädt gezielt kurze Referenzen für Funktionen, Design und Betrieb. Der [Arbeitsstand](.agents/skills/vokora/references/status.md) trennt umgesetzt und geplant; der [Bauplan](.agents/skills/vokora/references/roadmap.md) führt die verbleibenden Etappen mit Abnahmekriterien auf. Claude Code erreicht denselben Einstieg über `CLAUDE.md`.

```sh
npm test
npm run build
npm run check
```

Siehe [CONTRIBUTING.md](CONTRIBUTING.md). Die konkrete Open-Source-Lizenz ist vor Veröffentlichung noch festzulegen. Quenti ist Designreferenz; dessen Code wurde nicht übernommen. Projektdokumente werden während aktiver Agentenaufgaben gepflegt, nicht durch einen Hintergrunddienst außerhalb der Chats.

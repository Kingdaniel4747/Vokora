# Vokora

Ein schlichter, selbst gehosteter Vokabeltrainer: eigene Kartensätze, frei gewählte Lernrunden und ein schneller Import aus externen Chats.

**Stand: Planung und Repository-Gerüst. Es gibt noch keine lauffähige App und kein veröffentlichtes Docker-Image.**

## Geplante Nutzung

- Installierbare PWA für Windows, Android und iPhone; möglichst wenig Datenverkehr und vorbereitete Offline-Nutzung.
- Karteikarten, Schreiben, Multiple Choice und ein schriftlicher Vokabeltest.
- Frei verschachtelte Ordner, Kartensätze und zufällige Zusammenstellungen als Flows.
- Fortsetzbare Sitzungen über Geräte hinweg; keine Streaks oder dauerhaften Lernstatistiken.
- Ein Docker-Container, private Konten und Vokabel-Backups.

## Projektwissen

Der verbindliche Plan liegt im [Projekt-Skill](.agents/skills/vokora/SKILL.md). Dessen Themenindex führt zu Funktionen, Design, Import und Betrieb. Der [Arbeitsstand](.agents/skills/vokora/references/status.md) unterscheidet geplant und umgesetzt.

Für neue Codex-Chats dieses Repository als Projekt öffnen. [AGENTS.md](AGENTS.md) verweist auf die jeweils nötigen Dokumente. Der gleiche Einstieg steht Claude Code über `CLAUDE.md` zur Verfügung. Projektdokumentation wird bei Aufgaben aktualisiert; außerhalb einer aktiven Agentenaufgabe läuft kein Hintergrunddienst, der Gespräche mitspeichert.

## Vorbereitung für Docker

[compose.yaml](compose.yaml) und [.env.example](.env.example) beschreiben den geplanten Installationsvertrag. Sie sind vor der App-Implementierung **noch keine nutzbare Installation**. Später: `.env.example` nach `.env` kopieren, Image/Port/Ordner eintragen und `docker compose up -d` ausführen. Updates: `docker compose pull` und `docker compose up -d`.

CI prüft derzeit nur Kontextverweise und Importbeispiele. Der vorbereitete Image-Workflow überspringt die Veröffentlichung, solange kein Dockerfile existiert. Das lokale Repository ist noch mit keinem GitHub-Remote verbunden.

## Mitarbeit

Siehe [CONTRIBUTING.md](CONTRIBUTING.md). Die konkrete Open-Source-Lizenz ist noch festzulegen; dieses Gerüst erteilt noch keine Lizenzfreigabe. Quenti ist die Designreferenz, nicht die Grundlage unserer Lern- oder Serverlogik.

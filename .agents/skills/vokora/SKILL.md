---
name: vokora
description: "Vokoras Produktlogik, Design und Arbeitsstand bei Planung, Implementierung oder Änderungen in diesem Repository nachschlagen und gezielt fortschreiben. Nur für Vokora."
---

# Vokora-Projektwissen

Lies zuerst [status.md](references/status.md). Der Stand nennt aktuelle Freigabe, Umsetzung und offene Fragen. Danach nur die betroffenen Themen laden:

| Aufgabe | Verbindliche Referenz |
| --- | --- |
| Umfang, Begriffe, Ordner, Konten, Startseite | [product.md](references/product.md) |
| Technischer Aufbau und Entwicklungsbefehle | [architecture.md](references/architecture.md) |
| Lernmodi, Bewertung, Wiederholung, Test | [learning.md](references/learning.md) |
| Flows, Quellen, Erneuerung | [flows.md](references/flows.md) |
| Sitzungen, Gerätewechsel, Offline, Konflikte | [sync.md](references/sync.md) |
| Chatbot-Import und Datei-Austausch | [import.md](references/import.md) |
| Docker, Updates, Backup und Wiederherstellung | [operations.md](references/operations.md) |
| UI, Quenti-Vorlage, Komponenten, Designkorrekturen | [design.md](references/design.md) |

## Arbeitsweise

- Nutzerentscheidungen sind maßgeblich; als Vorschlag/offen gekennzeichnete Punkte nicht als freigegeben behandeln.
- Bei einer Änderung die zuständige Referenz direkt überarbeiten. Widersprüche und alte Fassungen dort ersetzen; keine zweite Spezifikation daneben anlegen.
- Bei Designfeedback die betroffene Komponentenregel in `design.md` aktualisieren. Anschließend diese Regel konsistent auf betroffene Ansichten anwenden, soweit beauftragt. Neues Verhalten nutzt vorhandene Komponenten; neue Komponenten erst ergänzen, wenn vorhandene nicht passen.
- `status.md` als kurze Übergabe neu schreiben: umgesetzt, geprüft, offene Entscheidungen, nächster Schritt. Keine Chatabschriften, chronologischen Tätigkeitslisten oder wiederholten Produktregeln.
- Aktuelle Quellen, relevante Dateipfade und tatsächlich geprüfte Ergebnisse nennen. Keine Fertigmeldung aus einem Plan ableiten. Vor Abschluss `node scripts/check-context.mjs` ausführen.

## Installierte Skills gezielt verwenden

Wähle anhand der Aufgabe aus den tatsächlich verfügbaren Skills und lies deren Anleitung: `matt-pocock` für Engineering/Planung, `ponytail` für einfache Implementierung und Komplexitätsprüfung, `ui-ux-pro-max` für UI, `emil-design` für Animationen und mobile Interaktionen, `unslop` für eine Überarbeitung vorhandener Oberflächen. `skill-creator` bei Änderungen dieses Projekt-Skills. Bei mehreren passenden Skills den kleinsten sinnvollen Satz wählen.

Die Vokora-Referenzen bestimmen das Produkt und seinen Stil; allgemeine Skills liefern die Arbeitsmethode. Globale Skill-Dateien bleiben unverändert. Fehlt ein optionaler Skill, mit der Projektbeschreibung weiterarbeiten und die Grenze nennen. Dieser Skill erteilt keine zusätzlichen Veröffentlichungs- oder Implementierungsrechte.

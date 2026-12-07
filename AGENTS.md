# Vokora

Selbst gehosteter Vokabeltrainer. Deutsch mit dem Nutzer kommunizieren.

## Einstieg pro Aufgabe

1. Lies [.agents/skills/vokora/SKILL.md](.agents/skills/vokora/SKILL.md) und dort `references/status.md`.
2. Lade nur die zur Aufgabe verlinkten Themendateien. Sie sind die verbindliche Projektbeschreibung.
3. Vergleiche bei Implementierungsaufgaben den dokumentierten Stand mit dem tatsächlichen Code.

Aktuelle Freigabe: bestehende Implementierung vollständig nach dem priorisierten Bauplan fertigstellen, einschließlich Flows, automatischer Backups/Admin-Restore, vorbereitetem Offline-Lernen mit Synchronisierung und Docker-/GitHub-/Image-Veröffentlichung. Details und tatsächlichen Stand aus `references/status.md` lesen; für die Fertigstellung verweist dieser auf den priorisierten Bauplan `references/roadmap.md`. Keine neue Grundsatzbefragung zu bereits dokumentierten Entscheidungen.

## Kontext pflegen

Bei neuen Produktentscheidungen und Designkorrekturen die zuständige Referenz im selben Arbeitsschritt aktualisieren. Ersetze überholte Regeln; halte jede Regel an genau einer Stelle. Keine fortlaufenden Chatabschriften oder mehrfachen Zusammenfassungen. Erhalte ungeklärte Fragen ausdrücklich als offen. Pflege in `status.md` nur den aktuellen Arbeitsstand, offene Entscheidungen und nächsten Schritt.

Bei UI-Arbeit zuerst `references/design.md` lesen; neue Ansichten führen die vorhandenen Komponenten und Gestaltungsregeln fort. Relevante installierte Skills gemäß Projekt-Skill nutzen, ohne globale Skills zu verändern.

Vor Abschluss: `node scripts/check-context.mjs` ausführen; bei Codeänderungen zusätzlich die tatsächlich vorhandenen, passenden Projektprüfungen. Berichtige den Implementierungsstand. Keine Zugangsdaten, Nutzerkarten oder Backups einchecken.

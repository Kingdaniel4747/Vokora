# Vokora

Selbst gehosteter Vokabeltrainer. Mit dem Nutzer Deutsch sprechen.

## Einstieg

1. Lies [.agents/skills/vokora/SKILL.md](.agents/skills/vokora/SKILL.md).
2. Lies den dort verlinkten aktuellen Arbeitsstand.
3. Lade nur die zur neuen Aufgabe benötigten Themenreferenzen und vergleiche sie mit Code und Git-Stand.

Die bisher beauftragte Fertigstellung und öffentliche Projektpräsentation sind abgeschlossen. Den alten Bauplan nicht als offenen Implementierungsauftrag behandeln. Neue Arbeit richtet sich nach dem aktuellen Nutzerauftrag; bereits geklärte Grundlagen nicht erneut abfragen.

## Dokumentation pflegen

Entscheidungen und Regeln gehören jeweils in eine zuständige Themenreferenz. Bei Änderungen überholte Aussagen ersetzen. status.md bleibt eine kurze Übergabe mit aktuellem Stand, Prüfbelegen und offenen Punkten; roadmap.md beschreibt nur Etappen und Ausblick. Keine Chatabschriften oder wiederholten Versionsberichte anhängen.

Bei UI-Arbeit zuerst references/design.md lesen. Für öffentliche README-/Website-Texte references/website.md verwenden: Diese Dateien werden aus einer gemeinsamen Quelle erzeugt.

## Bestand erhalten und prüfen

Der Nutzer lernt auf seinem eigenen Server. Die frühere lokale Instanz und deren Daten sind kein Testbestand. Konten, Karten, Sitzungen und Entwürfe erhalten; Tests ausschließlich isolieren. Keine echten Lerninhalte, Passwörter oder Backups in Git oder Images übernehmen. Details zur lokalen Umgebung stehen in references/architecture.md.

Vor Abschluss npm run check ausführen. Für Codeänderungen passende Verhaltenstests und Produktionsbuild; für Website-Änderungen zusätzlich build:site/check:site gemäß package.json. Reine Dokumentationsbereinigung benötigt keinen neuen App-Release.

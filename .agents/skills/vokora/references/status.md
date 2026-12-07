# Aktueller Arbeitsstand

Stand: 2026-12-07 · App-Version 0.2.2 · Beauftragte Arbeit abgeschlossen. Keine laufenden Implementierungsschritte oder offenen Zugangsentscheidungen.

## Bestand und Einstieg

- Hauptrepository: C:/Users/Daniel/Documents/GitHub/Vokora, Branch main. Öffentlicher Code: [Kingdaniel4747/Vokora](https://github.com/Kingdaniel4747/Vokora).
- App-Funktionsstand: 34c3baf. Öffentliche Webseite/Anleitungen: 12d2a7d. Spätere Übergabe-Commits ändern Dokumentation, nicht die App-Version. Git-Stand vor neuer Arbeit prüfen.
- Der Nutzer betreibt seine Lerninstanz auf dem eigenen Server; darauf wurde kein Fernupdate ausgeführt. Lokale Umgebung und Schutz echter Daten: [architecture.md](architecture.md). Isolierte Testserver sind beendet.

## Ausgelieferter Umfang

Private Konten, verschachtelte Sammlung, vier Lernmodi und Import/Export; Flows mit Kopien/Zeitplänen, Vokabelbackups/Admin-Restore, PWA mit vorbereitetem Offline-Lernen und Konfliktauflösung sind implementiert. Die korrigierte mobile Oberfläche und der Tipp-Highlight-Fix sind ausgeliefert. Regeln gezielt über den Projekt-Skill laden, keine dieser Etappen neu beginnen. Versionsänderungen stehen in [CHANGELOG.md](../../../../CHANGELOG.md).

## Veröffentlichung und Prüfbelege

| Bereich | Aktueller Nachweis |
| --- | --- |
| App/Image | [CI 47831854342](https://github.com/Kingdaniel4747/Vokora/actions/runs/47831854342): Tests/Build, amd64 und arm64, Erstinstallation, HTTPS-Proxy, Neustart/Containerersatz mit Datenerhalt erfolgreich. |
| Image-Abruf | ghcr.io/kingdaniel4747/vokora:latest; Manifest und alle Layer anonym geprüft. Veröffentlichungscommit 12d2a7d; Digest sha256:fb8faf20fdd5a23c67be20626fb5bea0a5b6c874bc740aed88216de89885c2ca. |
| Installation | [Compose-Abnahme](https://github.com/Kingdaniel4747/Vokora/actions/runs/47795752985) ohne Quellcode-Klon: Installation und persistenter Bestand geprüft. |
| Projektseite | [GitHub Pages](https://kingdaniel4747.github.io/Vokora/) und /en/; [Deployment 47831853911](https://github.com/Kingdaniel4747/Vokora/actions/runs/47831853911) erfolgreich. 18 Seiten, 424 lokale Links/Assets, Live-HTTPS, Textfassungen, Bilder und echter 404 geprüft. |

23 Verhaltenstests und Produktions-/Kontextprüfung erfolgreich. Abgedeckt sind Kontotrennung, Fortsetzen, Konflikte, verlorene Antworten, Logout/Speicherfehler, sichere ZIPs und Datenerhalt bei Migration. Im isolierten Browser: vier Lernmodi, Flows, Sicherung/Restore, Offline-Bearbeitung und Update mit erhaltener Eingabe; mobile UI bei 320/390px und Desktop, Tastaturbedienung sowie README-/Website-Abbildungen geprüft. Keine beobachteten App-Konsolenfehler.

## Noch offen / nächster Chat

- Auf echten Android-/iPhone-Geräten PWA-Installation, vorbereitetes Offline-Neuladen und den mobilen Tipp-Effekt abnehmen. Das eingebettete Browserwerkzeug ersetzt diese Geräteprüfung nicht. Details: [sync.md](sync.md).
- Native Apps sind eine Zukunftsidee ohne Umfang oder Termin. Weitere Ideen und aktuelles Sitzungsmodell: [roadmap.md](roadmap.md).
- Google-/KI-Aufnahme und Platzierung sind nicht zugesagt. Search Console wurde nicht eingerichtet. Zuständigkeit und Pflege der öffentlichen Texte: [website.md](website.md).

Nächster Chat: mit dem neuen Nutzerauftrag fortfahren; ohne neuen Auftrag keine weiteren Funktionen oder Veröffentlichungen starten.

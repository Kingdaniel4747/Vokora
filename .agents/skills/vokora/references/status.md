# Arbeitsstand

Stand: 2026-12-07. Vokora, erste testbare Grundversion ausdrücklich beauftragt.

## Umgesetzt

React/Vite + Node 24/SQLite, ein Container. Erstes Admin-Konto, Login/Logout, private Konten und Admin-Verwaltung. Ordner, Kartensätze, Kartenliste/Bearbeitung/Sortieren/Verschieben, JSON-Chatimport mit Vorschau, Kartensatz-JSON-Export und Gesamt-ZIP-Export/-Import. Lernrichtung und persönliche/Kartensatz-Standards. Karteikarten mit Umdrehen, Schreiben mit Zeichenvergleich, Multiple Choice und schriftlicher Test. Wiederholungen innerhalb der Runde, parallele Sitzungen mit Revisionskonflikten und serverseitiger Fortsetzung. Angefangene Runden lassen sich auf der Startseite einzeln beenden, ohne Karten oder andere Runden zu entfernen. Quenti-orientierte responsive Oberfläche, helle/dunkle Darstellung, lokale Schriften und Installationsmanifest.

Sammlungsverwaltung ergänzt: Drei-Punkte-Kachelmenüs, Umbenennen/Löschen, einzelnes Verschieben über die Zielordnerauswahl im Kachelmenü. Start-/Sammlungstexte reduziert, globale Kopfzeile mit Sammlungssuche ohne Fokusrahmen und Erstellen-Menü (Kartensatz, Ordner, Importieren) nach der Quizlet-Bildvorlage, Kartensatz-Export in die Einstellungen verlegt. Elf Tests einschließlich Hierarchieerhalt und Schutz gegen ungültige Verschiebeziele. Flows bleiben für die nächste Stufe offen.

Dockerfile, lokales Build-Compose, späteres Image-Compose und GitHub-CI/Publish-Workflow vorhanden. Noch kein GitHub-Remote oder veröffentlichtes Image. Umsetzung und Tests stehen im [Architektur-Einstieg](architecture.md).

## Geprüft / Grenzen

Elf Verhaltenstests: Antwortregeln, Wiederholungen, Zeichenabgleich, Import, Kontotrennung, parallele Sitzungen, Revisionskonflikte, Export, Testabgabe und Daten nach Serverneustart. Produktionsbuild und Kontextverweise geprüft. Im Browser: Import, Karteikartenrunde bis Abschluss, Schreiben mit Tippfehler, Multiple Choice, Pause/Fortsetzen und Vokabeltest-Auswertung; Desktop und 390px-Breite. Kopfzeile/Erstellen-Menü und mobile Suche geprüft. Beenden-Dialog auf Startseite geöffnet/abgebrochen; erfolgreicher Sitzungs-DELETE, Kontotrennung und Erhalt anderer Runden/Karten über HTTP-Test geprüft. Keine echten Nutzerrunden für Tests gelöscht. Keine Browser-Konsolenfehler beobachtet.

Docker fehlt auf diesem Windows-PC: Containerbuild und echtes Android/iPhone noch nicht geprüft. Keine Zusage zu vollständigem Offline-Betrieb. Server nötig; lokale Entwürfe helfen bei Unterbrechung. Ergebnisübersicht lebt nur bis Verlassen/Neuladen der abgeschlossenen Sitzung. Sammlungskonflikte betreffen derzeit das gesamte Dokument, noch keine automatische Zusammenführung unabhängiger Offline-Kartenänderungen.

## Übergabe und nächste Schritte


Nächster Chat beginnt im tatsächlichen Repository C:/Users/Daniel/Documents/GitHub/Vokora mit AGENTS.md und diesem Stand. Geordneter Restumfang und Abnahmekriterien: [roadmap.md](roadmap.md). Zuerst aktuelles Nutzerfeedback berücksichtigen, anschließend Flows, Backups/Restore, PWA/Offline und Veröffentlichung in getrennten vollständigen Etappen. Noch keine davon als vorhanden darstellen.

Aktueller Quellstand vor dieser Dokumentationsübergabe: Commit 072a3c1. Laufende lokale Testversion unter http://localhost:4178/; Nutzer arbeitet darin mit echten Daten. Nicht zum Testen zurücksetzen. Technische Orientierung und Startbefehle: [architecture.md](architecture.md). Der Chat-Arbeitsordner unter Documents/Codex und dessen work/vokora sind nur Arbeitskopien, nicht das Hauptprojekt.

Offen: Lizenz, GitHub-Owner/Remote, Image-Adresse, Domain/Proxy; Zeitplan-Randfälle; mehrere Instanzen desselben Modus für dieselbe Quelle. Keine offenen Grundlagen aus dem Chat erneut abfragen. ZIP-Austauschimport ergänzt einen neuen Ordner und ist kein Admin-Restore.

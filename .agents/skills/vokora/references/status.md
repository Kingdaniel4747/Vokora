# Arbeitsstand

Stand: 2026-12-07. Fertigstellung beauftragt; lokale Implementierung in Prüfung.

## Umgesetzt

Bestehende Grundversion erhalten. Ergänzt: persistente kontoprivate Flows mit Quellenpicker, unabhängiger versionierter Kartenkopie, drei Lernmodi, Auswahlgedächtnis und manueller/zeitgesteuerter Erneuerung. Automatische/manuelle Vokabelbackups mit Aufbewahrung, Status und atomarem Admin-Restore nach Vorschau. PWA-App-Shell, kontogebundener Offline-Speicher, lokale Runden, Wiederverbindung, inkrementeller Dokumentabgleich und Dreiwege-Zusammenführung unabhängiger Kartenänderungen. Updatewechsel sichert Eingaben. Details stehen in den Themenreferenzen.

## Geprüft / Grenzen

22 Verhaltenstests erfolgreich, Produktionsbuild und Kontextprüfung erfolgreich. Browser auf isolierter Instanz: Beispielkarten, Flow mit überlappender Quelle und wöchentlichem Zeitplan, Karteikarten mit Fortschritt/Pause, manuelle Admin-Sicherung. Browser zusätzlich: Offline-Bewertung ohne Server, Wiederverbindung mit explizitem Konflikt nach Flow-Erneuerung, Admin-ZIP-Vorschau und erfolgreiche Wiederherstellung, Update während einer Schreibrunde mit unmittelbar davor geänderter Eingabe. Keine Browser-Konsolenfehler beobachtet. Offline-Neuladen blockiert der eingebaute Browser durch seine URL-Prüfung; Worker- und Speicherverhalten sind separat getestet. Reale Android-/iPhone-Geräte sowie Containerlauf auf amd64/arm64 noch nicht geprüft.

Hauptrepository C:/Users/Daniel/Documents/GitHub/Vokora; Ausgangscommit 5835569. Änderungen noch nicht committed. Echte laufende Instanz auf http://localhost:4178 weder neu gestartet noch Daten verändert. Isolierte Browserinstanz auf Port 4181 verwendet ausschließlich Daten im Chat-Arbeitsordner work/browser-v2-data.

## Offen / nächster Schritt

Unabhängiges Review durchgeführt; konkrete Befunde mit Regressionstests behoben. Docker-/Veröffentlichungsdateien vervollständigt. Veröffentlichung und Architekturprüfungen jetzt ausführen. MIT als Standardlizenz vom Nutzer bestätigt; Repository-Name Vokora. Jeder Betreiber verwendet seine eigene Domain/URL, keine feste Projektdomain nötig. Verbundenes GitHub-Konto Kingdaniel4747 erkannt; Kingdaniel4747/Vokora ist über den Connector noch nicht erreichbar (404), kein Remote eingerichtet. Docker lokal nicht vorhanden; der Publish-Workflow prüft beide Architekturen vor Freigabe des Images. Git-Push-Zugang für das erkannte Konto geprüft. Veröffentlichung und reale Containerprüfung noch offen.

Bauplan und Abnahmekriterien: [roadmap.md](roadmap.md). Mehrere unabhängige Runden desselben Modus für dieselbe Quelle bleiben außerhalb der aktuellen Umsetzung; verschiedene Quellen/Modi funktionieren parallel.

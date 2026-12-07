# Arbeitsstand

Stand: 2026-12-07. Vokora 0.2.2; beauftragte Fertigstellung und anschließende UI-Vereinfachung implementiert.

## Umgesetzt

Bestehende Konten-, Sammlungs- und Lernfunktionen erhalten. Flows mit Quellenwahl (Ordner/Nachkommen, Kartensätze, Einzelkarten), unabhängigen versionierten Kopien, drei Lernmodi, Auswahlgedächtnis und manueller/zeitgesteuerter Erneuerung. Automatische/manuelle Vokabelbackups mit Rotation, Status und atomarem Admin-Restore nach Vorschau. PWA-App-Shell, kontogebundener Offline-Speicher, lokale Runden, Wiederverbindung, inkrementeller Dokumentabgleich und Dreiwege-Zusammenführung. Konkurrenz- und Strukturkonflikte bleiben wählbar/exportierbar. Sichere Updates erhalten Eingaben. Details ausschließlich in den Themenreferenzen.

MIT-Lizenz, Drittanbietertexte, iOS-/PWA-Symbole, Compose/Env/README und CI mit verpflichtenden amd64-/arm64-Installations-, Neustart-, Containerersatz- und HTTPS-Proxy-Prüfungen vorhanden. Öffentlicher Quellcode: [Kingdaniel4747/Vokora](https://github.com/Kingdaniel4747/Vokora). Remote origin eingerichtet; main veröffentlicht. Letzter Funktionsstand 34c3baf (0.2.2).

## Geprüft

23 Verhaltenstests erfolgreich; auch mit Node 24 geprüft. Produktionsbuild, Kontextprüfung und Diffprüfung erfolgreich. Unabhängige Reviews mit reproduzierenden Regressionstests abgearbeitet: Kontowechsel zwischen Tabs, verlorene Start-/Uploadantworten, fortsetzbare Konfliktauflösung und Abmeldung bei Speicherausfällen. Schema-1-Migration und Schutz vor unbekannten neueren Schemata getestet. ZIP-Pfade, Größen, Schema, lokale Header und CRC-Prüfsummen werden geprüft.

Isolierter Browser: Flow mit überlappender Quelle und wöchentlichem Zeitplan, Lernen/Pause, manuelle Sicherung, ZIP-Vorschau und erfolgreiche Wiederherstellung, Offline-Bewertung ohne Server, Wiederverbindung mit explizitem Konflikt nach Flow-Erneuerung und Update während einer Schreibrunde mit unmittelbar davor geänderter Eingabe. Schmale Flow-Ansicht und Desktop betrachtet; keine Browser-Konsolenfehler beobachtet. Offline-Neuladen blockiert der eingebaute Browser durch seine URL-Prüfung; Worker-/Speicherverhalten separat getestet. Reale Android-/iPhone-Abnahme bleibt offen.

## Laufender Bestand und Veröffentlichung

Hauptrepository C:/Users/Daniel/Documents/GitHub/Vokora. Die echte Instanz unter http://localhost:4178 läuft auf 0.2.0. Vor kontrolliertem Neustart konsistente SQLite-Sicherheitskopie unter data/before-0.2-*.sqlite erstellt (ignoriert, nicht veröffentlicht). Nach Migration wurden Konten, Anmeldungen, Sammlungen und Sitzungen per Fingerabdruck unverändert bestätigt. Kein Datenbank-Reset und kein erzwungener Browser-Reload. Lokale Daten, Sicherheitskopien und Testdaten bleiben außerhalb von Git/Image.

Docker ist auf diesem PC nicht installiert. Tatsächlicher [Publish-Lauf für 0.2.2](https://github.com/Kingdaniel4747/Vokora/actions/runs/47831854342) erfolgreich: amd64 und arm64 gebaut und gestartet, Daten nach Neustart/Containerersatz erhalten, echte HTTPS-Proxy-Prüfung mit isoliertem Zertifikat erfolgreich. Image öffentlich unter ghcr.io/kingdaniel4747/vokora:latest. Anonymer Manifest- und Layerabruf für beide Architekturen bestätigt; beide tragen Veröffentlichungscommit 12d2a7d (App-Funktionsstand weiterhin 0.2.2). Digest: sha256:fb8faf20fdd5a23c67be20626fb5bea0a5b6c874bc740aed88216de89885c2ca.

Zusätzliche [Compose-Abnahme](https://github.com/Kingdaniel4747/Vokora/actions/runs/47795752985) auf frischem Runner erfolgreich: nur compose.yaml und .env für die Installation, kein Quellcode-Klon oder Build, anonymer Image-Pull, Erstinstallation, Neustart und Containerersatz mit erhaltenen Konten/Karten/Sitzungen. Der separat geladene Testclient dient nur den HTTP-Assertions. Jeder Betreiber wählt seine eigene URL; keine feste Projektdomain erforderlich. Isolierte lokale Testserver 4180/4181 beendet.

## UI-Abnahme 0.2.1

UI-Korrektur nach den Handyfotos umgesetzt: leicht gedämpfter heller Modus, mobil fokussierte Lernfläche, kompakte Kartensatzwerkzeuge, Darstellung/Version in Einstellungen, einzelner Abmelden-Knopf, keine globale Fußleiste oder dauerhafte Offline-Erfolgsmeldung. Verbindliche Regeln ausschließlich in [design.md](design.md). Browserprüfung mit isolierter SQLite und erfundenen Testkarten: vier Lernmodi, Bewertung/Fortschritt, Neustart-Abbruch, Pause, Editoränderung/Hinzufügen/Speichern/Suche und Importdialog. Hell mobil und Dunkel auf Desktop geprüft; keine echte Sammlung importiert oder geändert. 23 Verhaltenstests, Produktionsbuild, Kontext- und Diffprüfung erfolgreich. Testeingabe und Fortschritt über Pause/Update erhalten; keine Browser-Konsolenfehler. Auch 320px ohne horizontalen Überlauf geprüft; Zurück/Neustart mindestens 44px groß. 0.2.1 veröffentlicht und öffentlich abrufbar. Isolierter Testserver beendet.

## Tipp-Korrektur 0.2.2

Lernkarte unterdrückt jetzt den nativen mobilen Tipp-Highlight und versehentliche Textauswahl direkt am anklickbaren Container. Umdrehen per Klick/Enter und sichtbarer Tastaturfokus im isolierten Browser geprüft; 23 Tests, Build und Kontextprüfung erfolgreich. Kein echter Smartphone-Touchtest verfügbar. Image-Veröffentlichung einschließlich amd64-/arm64-Prüfungen erfolgreich; anonymen Manifest- und Layerabruf bestätigt. Isolierter Testserver beendet.

## Öffentliche Projektseite und Anleitung

README mit Logo, Tatsachen-Badges und echten Beispiel-Abbildungen nach ArtCraft-Launcher-Aufbau erneuert. Vollständige deutsche/englische Anleitungen für Installation/Updates, Lernen, Import, Flows, Offline/PWA, Backups, FAQ und Ausblick. Statische Pages-Seite, Sitemap, strukturierte Daten und Textfassungen aus gemeinsamer Quelle. Pflege und SEO-Grenzen ausschließlich in [website.md](website.md). Lokal 18 Seiten und 424 Links/Assets geprüft, Browser Desktop sowie 320/390px ohne Überlauf, Sprachwechsel/Installation/Bilder erfolgreich, keine Konsolenfehler. [Pages-Veröffentlichung](https://github.com/Kingdaniel4747/Vokora/actions/runs/47831853911) erfolgreich. Live unter https://kingdaniel4747.github.io/Vokora/; alle 18 Seiten, Bilder, Sitemap, Schriftlizenzen, Markdown und echte 404 per HTTPS geprüft. README-Logo/Badges/Abbildungen auf GitHub geladen; Live-Startseite auch im Browser abgenommen. Repository-Beschreibung, Homepage und passende Topics gesetzt. Keine Konten/privaten Karten veröffentlicht.

## Nächster Schritt / Grenzen

Der Nutzer betreibt Vokora inzwischen auf seinem eigenen Server. Diesen Server nicht mit der lokalen Testinstanz verwechseln; kein Zugriff darauf und kein Fernupdate ausgeführt. Betreiber aktualisiert sein bestehendes Compose-Deployment mit dem neuen Image.

Keine Veröffentlichungszugänge oder Lizenzentscheidungen mehr offen. Verbleibende externe Abnahme: vorbereitetes Offline-Neuladen und PWA-Installation auf echten Android-/iPhone-Geräten prüfen; das eingebettete Browserwerkzeug kann den Offline-Navigationsfall nicht ausführen. Mehrere unabhängige Runden desselben Modus für dieselbe Quelle bleiben außerhalb des vereinbarten aktuellen Modells; verschiedene Quellen/Modi funktionieren parallel. Vorbereitung/Browser-Speicher ist keine 100-prozentige Datengarantie. Bauplan: [roadmap.md](roadmap.md).

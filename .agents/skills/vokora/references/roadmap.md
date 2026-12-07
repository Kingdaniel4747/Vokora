# Bauplan für die Fertigstellung

Stand: 2026-12-07. Reihenfolge für die verbleibende Arbeit; Produktregeln stehen ausschließlich in den verlinkten Themen. Nutzerfeedback zur laufenden Testversion hat Vorrang. Die Fertigstellung einschließlich Veröffentlichung ist ausdrücklich beauftragt.

## 1. Flows

Vertrag: [flows.md](flows.md). Implementiert; Verhaltenstests und isolierte Browserprüfung erfolgreich.

- Persistente, kontoprivate Flow-Konfiguration und getrennte, versionierte Kartenkopie; Quellenpicker für Ordner samt Nachkommen, Kartensätze und Einzelkarten.
- Manuelles Erstellen/Neu-Mischen, Anzahlprüfung, Deduplizierung nach Quellkarten-ID und kleines temporäres Auswahlgedächtnis ohne Lernstatistik.
- Direkte drei Lernmodi auf dem Snapshot. Bestehende Lernlogik wiederverwenden; Sitzungsquelle erweitern, statt Flow als normalen Originalkartensatz auszugeben.
- Serverseitige tägliche/wöchentliche/monatliche Erneuerung mit Uhrzeit. Alte Auswahl und deren Sitzungen ersetzen; Neustart/versäumte Termine berücksichtigen.
- Ansicht unterhalb der Sammlung, dieselben UI-Bausteine und knappen Texte. Keine Streaks, Pflichtaufgaben oder Push-Nachrichten.
- Prüfen: überlappende Quellen, Löschen/Bearbeiten von Originalen, Erneuerung während einer Runde, unzureichender Bestand, Kontotrennung, Serverneustart und mehrere Flows.

## 2. Automatische Backups und Admin-Restore

Vertrag: [operations.md](operations.md). Backups/Restore implementiert und über isolierte Verhaltenstests sowie Browser-Vorschau/Anwendung geprüft. Persönlicher ZIP-Austausch bleibt ein eigener Ablauf.

- Admin-Einstellungen für Zeitplan, Uhrzeit, Aufbewahrung, manuelle Sicherung und Status. Sicherer Schreibvorgang in den eingebundenen Backup-Ordner, Rotation erst nach Erfolg.
- Versioniertes Instanz-ZIP mit getrennten Vokabelsammlungen je Benutzername; keine Zugangsdaten, Einstellungen, Flows oder Sitzungen.
- Wiederherstellung mit Vorschau, Zuordnung nur an bestehende gleichnamige Konten, fehlende Konten berichten; enthaltene Kartensätze nach Pfad/Name ersetzen, zusätzliche erhalten.
- ZIP-Größen/Einträge/Pfade und vollständiges Schema prüfen, erst danach atomar anwenden. Betroffene Sitzungen bei ersetzten Karten konsistent behandeln.
- Prüfen: Wiederherstellung auf frischer Instanz, fehlende Konten, zusätzliche Inhalte, beschädigte ZIP, Schreibfehler, Aufbewahrung, Serverneustart und Rechte.

## 3. PWA, Updates und vorbereitetes Offline-Lernen

Verträge: [sync.md](sync.md), [operations.md](operations.md). Implementiert und über HTTP-/Client-/Worker-Verhaltenstests geprüft. Im Browser: Offline-Bearbeitung, Wiederverbindung, Konflikt bei Flow-Erneuerung und Update mit erhaltener Eingabe. Offline-Neuladen im eingebauten Browser durch dessen URL-Prüfung blockiert; reale Android-/iPhone-Abnahme bleibt offen.

- App-Shell und vorbereitete eigene Textinhalte lokal vorhalten. Offline-Zustände verständlich anzeigen, nach erster Übertragung möglichst nur Änderungen synchronisieren.
- Offline-Runden lokal speichern und bei Rückkehr zum Server synchronisieren; Konfliktstände erhalten. Keine fremden Daten bei Konto-/Serverwechsel oder Logout anzeigen.
- Neue Oberfläche per Updatehinweis erst nach Sicherung der laufenden Eingaben aktivieren. Cache-/Datenbankschema und API-Kompatibilität zwischen Versionen berücksichtigen.
- Prüfen: Flugmodus nach Vorbereitung, Neuladen, Wiederverbindung, parallele Geräteänderungen, Konto-/Serverwechsel, Update während einer Runde; reales Android und iPhone.
- Vollständige Browser-Speichergarantie bleibt ausgeschlossen. Native/Standalone-App ist kein Teil dieser Etappe.

## 4. Docker und öffentliche Veröffentlichung fertigstellen

Vertrag: [operations.md](operations.md). MIT, Compose und vollständiger Workflow mit amd64-/arm64-Containerprüfungen vorhanden. Veröffentlichung und Ergebnis stehen im aktuellen Arbeitsstand.

- Ein Container mit persistentem Datenordner und Backup-Mount. Bestehende Daten migrationsfähig halten; keine neue Datenbank als Standard einführen.
- Containerbuild, Erstinstallation, Neustart, Update mit vorhandenen Konten/Karten/Sitzungen und Betrieb hinter HTTPS-Proxy tatsächlich prüfen; amd64/arm64-Images prüfen.
- GitHub-Owner/Remote, Open-Source-Lizenz, echte GHCR-Adresse und gewünschte Domain mit Nutzer festlegen. Danach Beispiel-Compose/Env/README mit realen Werten vervollständigen und Veröffentlichung wie beauftragt durchführen.
- Abnahme: Nutzer benötigt nur Compose und .env; docker compose up -d zieht das Image ohne Quellcode-Klon. Private Daten bleiben außerhalb von Git/Image.

## Offene Entscheidungen gezielt behandeln

Bereits beantwortete Grundlagen nicht erneut abfragen. Vor dem betroffenen Schritt nur verbleibende Randfälle klären oder eine begründete technische Festlegung dokumentieren:

- Zeitpläne: Instanz-/Nutzerzeitzone, Sommerzeit, Monatsende, versäumte Termine, Parallelität und Standard-Aufbewahrungszahl. Keine feste Backup-Uhrzeit vorgeben.
- Restore: umbenannte Konten/Kartensätze und Namensnormalisierung; aktuelle Version verbietet doppelte Geschwisternamen. Sitzungen mit ersetzten Quellen nicht still auf falsche Karten beziehen.
- Mehrere unabhängige Sitzungen desselben Modus für dieselbe Quelle: aktuell eine; verschiedene Modi/Quellen funktionieren parallel.
- Offlinesynchronisierung: bisherige Revisionskonflikte um Zusammenführung unabhängiger Änderungen erweitern.
- Lizenz: MIT. GitHub-Konto: Kingdaniel4747, Repository: Vokora. Image-Adresse: ghcr.io/kingdaniel4747/vokora. Jeder Betreiber wählt seine eigene URL; keine feste Projektdomain erforderlich. Veröffentlichungsstatus steht in status.md.

## Arbeitsweise bis zur Abnahme

Kleine vollständige Etappen, vorhandene Komponenten weiterführen. Passende Verhaltenstests und Browserprüfung mit isolierten Testdaten; keine echten Lernrunden oder Vokabeln als Testdaten löschen. Anschließend produktiven Build und Kontextprüfung aus package.json ausführen. Status und betroffene Referenz direkt ersetzen, keine Chatprotokolle anhängen. Eine Etappe erst als fertig markieren, wenn ihr Verhalten tatsächlich geprüft wurde.

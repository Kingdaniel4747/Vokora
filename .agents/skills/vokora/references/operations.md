# Betrieb, Updates und Sicherungen

Backups und Admin-Wiederherstellung sind implementiert. Der tatsächlich geprüfte Stand und externe Veröffentlichungsvoraussetzungen stehen in [status.md](status.md).

## Installation

Ein selbst gehosteter Docker-Container und ein dauerhafter Datenordner. Eigene Domain via HTTPS. Nutzer sollen nur Compose und `.env` benötigen, keinen Quellcode-Klon und keinen lokalen Build. Veröffentlichtes Image per GitHub Actions/GHCR beziehen. Der geprüfte Compose-Vertrag nutzt Port 8080 im Container, `/data` für dauerhafte Daten und `/backups` für den Sicherungsordner. Öffentliches Image: ghcr.io/kingdaniel4747/vokora:latest. Installation aus Compose/.env ohne Quellcode-Klon ist tatsächlich geprüft; Nachweise und Digest stehen in status.md.

Compose/Env möglichst klein: Image, Port, Daten-/Backup-Pfade und Zeitzone. Netzwerk über normales Compose konfigurierbar. Falls der gewählte Stack weitere Secrets erfordert, minimal und nachvollziehbar ergänzen. Konten, Backups und sonstige Anwendungseinstellungen über Weboberfläche. Keine unnötigen zusätzlichen Datenbank-/Cache-Container. Gewählter Stack und aktuelle Dateipfade stehen in `architecture.md`.

## Updates

Admin zieht neues Image und erstellt Container neu. Alle Konten, Karten, Einstellungen und laufenden Sitzungen bleiben im dauerhaften Datenordner erhalten. Migrationen müssen bestehende Daten übernehmen. Keine Anwendung selbst aktualisierende Verwaltung in der ersten Version.

Installierte PWA bleibt bestehen. Neue Oberfläche zentral vom Server ausliefern; bei offener alter Version „Update verfügbar“ anbieten, aktuellen Sitzungsstand speichern, dann neue Oberfläche aktivieren/neuladen. Kein Datenverlust durch Service-Worker-Cachewechsel. Offline zunächst gecachte Version; Versionsverträglichkeit bei späterem Sync berücksichtigen.

## Vokabel-Backup

Admin verwaltet automatische Sicherungen und manuelle Sicherung. Täglich, wöchentlich oder monatlich, mit frei gewähltem Zeitpunkt/Uhrzeit und Anzahl aufzubewahrender Sicherungen. Keine fest vorgeschriebene Uhrzeit; Nutzer muss Überschneidungen mit anderen Backups/Shutdowns/Updates vermeiden können. Neuester Erfolg und Fehler sichtbar. Älteste Sicherung erst entfernen, nachdem eine neue erfolgreich erstellt wurde. Standardaufbewahrung: sieben Sicherungen; Zeitplan ist zunächst ausgeschaltet und hat keine voreingestellte Uhrzeit. Es gelten dieselben Kalenderregeln wie bei [Flows](flows.md). Ein fehlgeschlagener Termin wird als Fehler sichtbar und erst zum nächsten Termin oder manuell erneut ausgeführt.

Eine ZIP für die Instanz, darin getrennte Sammlungen je Benutzername. **Nur** Ordnerhierarchie, Kartensatznamen, Karteninhalt und Kartenreihenfolge. Keine Kontodaten/Passwörter, Einstellungen, Flows, Auswahlgedächtnisse, Sitzungen oder Lernhistorie. Dieses Backup ist bewusst keine vollständige Instanzsicherung. Normale Container-Updates erhalten diese zusätzlichen Daten dennoch über `/data`.

Backup-Verzeichnis vom Admin als Volume auf gewünschte HDD/anderen Mount legen. Keine automatische Einrichtung externer Laufwerke oder Cloud-Sicherung. Personenbezogene Lerninhalte niemals ins Repository übernehmen.

## Wiederherstellung

Admin erstellt auf neuer Instanz Konten erneut. ZIP-Sammlungen automatisch anhand **eindeutiger Benutzernamen** bestehenden Konten zuordnen. Konten, die nicht existieren, überspringen und im Ergebnis nennen. Nutzer hat diese einfache Zuordnung ausdrücklich gewählt; keine verpflichtende manuelle Kontozuordnung.

Ordnerpfad + Kartensatzname identifizieren den zu ersetzenden Kartensatz. Enthaltene Kartensätze vollständig auf Backup-Stand setzen, fehlende anlegen. Zusätzliche vorhandene Kartensätze unangetastet lassen. Später ergänzte Karten innerhalb eines ersetzten Kartensatzes gehen verloren. Beispiel: Backup enthält Französisch/7a und 7b; vorhandenes 8a bleibt bestehen, 7a und 7b werden ersetzt. Vor Anwendung Übersicht der Ersetzungen zeigen; keine ungefragte komplette Kontolöschung oder zusätzlicher Wiederherstellungsordner.

Zuordnung verwendet die bestehenden normalisierten Benutzernamen (Kleinbuchstaben). Ordner- und Kartensatznamen werden wie in der Sammlung getrimmt, danach exakt und unter Beachtung der Großschreibung verglichen; keine zusätzliche Unicode-Normalisierung. Umbenannte Pfade/Kartensätze gelten als andere Ziele und bleiben zusätzlich bestehen. Ein Ordner/Kartensatz-Namenskonflikt blockiert die gesamte Wiederherstellung. Bestehende Ziel-IDs und Lerneinstellungen bleiben erhalten; ersetzte Karten erhalten neue IDs. Direkte Sitzungen dieser Ziele werden entfernt, unabhängige Flow-Kopien bleiben.

Format 1: manifest.json mit Format, Version, Erstellzeit und Benutzernamen; collections/<benutzername>.json enthält ausschließlich Ordner und Kartensätze mit Karten. Höchstens 2.001 ZIP-Einträge, 5 MB ZIP und 64 MB entpackter Inhalt. Keine beliebigen Pfade oder zusätzlichen Felder. Vollständige Prüfung aller Konten vor Anwendung, auch bei fehlenden Konten. Die Vorschau bindet sich an Archivinhalt, Konto-IDs und Sammlungsrevisionen; Änderungen verlangen eine neue Vorschau. Anwendung über alle betroffenen Konten in einer SQLite-Transaktion. Sicherung schreibt zunächst eine exklusive temporäre Datei mit fsync und benennt sie erst danach um; Rotation betrifft ausschließlich erfolgreich benannte Vokora-Sicherungen. Fehler werden ohne vertrauliche Dateiinhalte angezeigt.

Lokal: VOKORA_BACKUP_DIR bestimmt das Ziel, Standard ./backups. Container: /backups. Keine automatische Einrichtung von Datenträgern. Jeder Betreiber verwendet seine eigene URL; eine feste Projektdomain ist weder erforderlich noch Teil der Installation. Lizenzentscheidung: MIT.

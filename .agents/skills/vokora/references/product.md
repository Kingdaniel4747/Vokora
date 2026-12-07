# Produkt und Begriffe

## Ziel und Grenzen

Langfristig gepflegte, öffentlich nutzbare Open-Source-Alternative für selbstbestimmtes Vokabellernen. Die selbst gehostete Web-App und die öffentliche Projektpräsentation sind verfügbar; Feedback und Beiträge sind willkommen. Serverbetrieb mit Docker und eigener HTTPS-Adresse; jeder Betreiber wählt seine URL. Windows-Browser, Android und iPhone sind Zielgeräte der PWA. Native Apps und weitere Integrationen sind Zukunftsideen; siehe roadmap.md. Ein späterer Community-/Reddit-Start ist noch kein Auftrag, dort Beiträge zu veröffentlichen.

Die App stellt Lernstoff bereit und lässt frei lernen. Keine Streaks, Tageslimits, Datums-Lernziele, langfristige Beherrschungswerte oder dauerhafte Lern-/Testhistorie. Wiederholen ist beliebig oft möglich. Fortschritt existiert ausschließlich innerhalb einer angefangenen Sitzung; siehe `sync.md`.

## Sammlung

- **Ordner:** frei benennbarer Behälter für weitere Ordner und Kartensätze, beliebig verschachtelt.
- **Kartensatz:** frei benannte Sammlung geordneter Karten, etwa „Lektion 7a“ mit 30 Karten.
- **Karte:** Vorderseite und Rückseite, ausschließlich Text. Jede Seite kann mehrere Wörter, Bedeutungen oder Sätze enthalten; die ganze Seite ist Lerninhalt.
- **Sitzung:** laufende Lernrunde oder laufender Test, unabhängig vom Kartensatzinhalt.
- **Flow:** separat konfigurierte, temporäre Zusammenstellung aus Quellen; siehe `flows.md`.

Beispiel: Französisch / Schuljahr 2 / Lektion 7 / Lektion 7a. Nur das letzte Element ist ein Kartensatz; davor liegen Ordner. Alternativ kann ein Kartensatz direkt im obersten Bereich liegen.

## Erstellen und Verwalten

„Ordner erstellen“ und „Kartensatz erstellen“. Karten einzeln schnell mit Vorder-/Rückseite eintragen oder importieren. Kartensatz zeigt eine übersichtliche Liste beider Seiten, Gesamtzahl und Aktionen zum Bearbeiten, Löschen und manuellen Umordnen. Mehrere Kartensätze oder ein kompletter Ordner können gemeinsam gemischt gelernt werden. Inhalte sind kontoprivat; Weitergabe über Export/Import. Direkte Freigaben/Kollaboration später.

Persönliche Standards gelten für neue Kartensätze. Jeder Kartensatz speichert Abweichungen zentral über seinen Einstellungsknopf, einschließlich Lernrichtung und Testumfang. Modusknöpfe starten direkt ohne wiederholten Einrichtungsdialog. Gemeinsames Lernen mehrerer Kartensätze verwendet persönliche Standards. Kartenreihenfolge immer zufällig; die gespeicherte Listenreihenfolge bleibt davon unabhängig.

## Einstieg und Konten

Sammlungskacheln besitzen ein Drei-Punkte-Menü zum Umbenennen, Verschieben und Löschen. Verschieben erfolgt für das gewählte Element über die Zielordnerauswahl im Kachelmenü. Ein verschobener Ordner behält seine Hierarchie, Kartenkennungen und Sitzungen. Eigene Unterordner sind als Ziel gesperrt; Namenskonflikte werden vor dem Speichern gemeldet. Export eines Kartensatzes ist in seinen Einstellungen zu finden.

Startseite: begonnene Sitzungen zum Fortsetzen, eigene Flows, Zugang zur Ordnersammlung. Kein Statistik-Dashboard. Kartensatzseite: Titel/Anzahl, direkte Modusknöpfe und Testknopf, zentrale Einstellungen, Kartenliste und Bearbeitungs-/Importaktionen. Gestaltung siehe `design.md`.

Erstinstallation erstellt ein Admin-Konto, das selbst normal lernen kann. Weitere Konten erstellt ausschließlich der Admin; keine öffentliche Registrierung. Normale Login-Seite mit Benutzername/Passwort und Passwortmanager-Unterstützung, kein HTTP-Basic-Auth-Popup. Admin verwaltet Konten und Server-Backups über die Oberfläche, private Inhalte erscheinen nicht automatisch in seiner Lernbibliothek. Admin kann Passwörter anderer Konten bereits zurücksetzen und diese Konten löschen; kein notwendiger Mailserver.

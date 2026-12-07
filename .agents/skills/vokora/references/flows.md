# Flows

Implementiert in Server, Startansicht und gemeinsamem Quellenpicker. Abnahme und verbleibende Grenzen: [status.md](status.md).

## Definition und Auswahl

Ein benannter Flow speichert Quellen, gewünschte Kartenanzahl und optional einen Erneuerungszeitplan. Quellen frei kombinieren: ganze Ordner inklusive Unterordner, Kartensätze und ausgewählte einzelne Karten. Quellenüberlappung darf dieselbe Quellkarte nicht doppelt auswählen.

Erstellen erzeugt eine **eigenständige temporäre Kopie** der zufällig ausgewählten Karten. Bestehende Kopie bleibt trotz Bearbeitung/Löschung ihrer Originalkarten oder Quellkartensätze unverändert lernbar. Eine Flow-Sitzung arbeitet auf dieser Kopie. Kein lebender Verweis, der beim Lernen plötzlich Inhalt verliert.

Flows unterstützen Karteikarten, Schreiben und Multiple Choice mit direkten Startknöpfen. Mehrere Flows möglich. Einstellungen gehören zum Flow; Lernmodi teilen die normale Lernlogik. Ein Flow ist weder Lernpflicht noch dauerhafte Historie.

## Erneuerung

- Einmalig/manuell oder automatisch täglich, wöchentlich, monatlich mit gewähltem Termin/Uhrzeit.
- Vor nächstem Termin dieselbe Zusammenstellung beliebig oft lernen.
- „Neu mischen“ erzeugt sofort eine neue Auswahl; bei laufendem Fortschritt vorher auf dessen Verlust hinweisen.
- Beim Erneuern alte Kartenkopie **einschließlich aller zugehörigen Sitzungen** entfernen. Keine Fortsetzung der alten Flow-Auswahl neben der neuen.
- Neue Zusammenstellung verwendet aktuelle Quellen. Gelöschte Originalkarten tauchen dort nicht erneut auf.
- Reicht der Bestand nicht für die eingestellte Anzahl, keine neue Auswahl erzeugen. Flow-Konfiguration und verständliche Fehlermeldung bleiben; alte Auswahl wird bei Erneuerung entfernt.
- Minimales temporäres Auswahlgedächtnis bevorzugt länger nicht ausgewählte Karten und vermeidet dieselbe Auswahl, soweit der Bestand das zulässt. Es speichert keine Lernergebnisse. Genaues Fenster ist Implementierungsdetail.

Erneuerung ist serverseitig. Offline bleibt der bisher lokal vorhandene Flow nutzbar; bei erneutem Serverkontakt ersetzt die fällige Auswahl den alten Stand. Nicht mehrere versäumte Zusammenstellungen erzeugen. Keine Push-Benachrichtigungen in der ersten Version; Flows erscheinen in der App. Zeitplan-Randfälle stehen in `status.md`.

## Zeitplan und Auswahlgedächtnis

Jeder Zeitplan speichert eine explizite IANA-Zeitzone, vorbelegt mit der Browserzeitzone. Wochentage Montag bis Sonntag; Monatstag 29–31 fällt in kürzeren Monaten auf den letzten Tag. Nicht existierende Uhrzeiten bei der Zeitumstellung werden übersprungen; doppelte Uhrzeiten laufen beim ersten Auftreten einmal. Der Server prüft beim Start und alle 30 Sekunden, außerdem vor Flow-/Sitzungszugriffen. Nach Ausfall entsteht höchstens eine aktuelle Zusammenstellung; der nächste Termin liegt danach in der Zukunft. Ein Prozess schreibt synchron in SQLite; mehrere Serverprozesse auf demselben Datenordner sind kein unterstützter Betrieb.

Das Auswahlgedächtnis enthält höchstens drei Auswahlgrößen an Quellkarten-IDs, begrenzt auf den Bestand. Nie oder länger nicht ausgewählte Karten haben Vorrang. Es enthält keine Antworten oder Lernergebnisse. Bearbeiten von Quellen, Anzahl und Zeitplan ersetzt nach Bestätigung auch die aktuelle Auswahl. Offline kann eine vorbereitete Auswahl weitergelernt werden; Konfiguration und Neu-Mischen benötigen Verbindung.

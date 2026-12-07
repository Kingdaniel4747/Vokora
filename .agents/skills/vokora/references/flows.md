# Flows

Zielvertrag; bisher keine Flow-Oberfläche, Persistenz oder Erneuerung implementiert. Umsetzungsschritte: [roadmap.md](roadmap.md).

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

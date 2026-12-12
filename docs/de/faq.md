# Fragen zu Vokora, Quizlet, Anki und Self-Hosting

Vokora 0.3.0 · Deutsch

Kosten, Lizenz, Sprache, Plattformen, Datenschutz und aktuelle Grenzen.

## Ist Vokora kostenlos und Open Source?

Ja. Der Quellcode steht unter der MIT-Lizenz. Es gibt kein Vokora-Abo und keinen bezahlten Lernmodus. Kosten für deinen Server und gegebenenfalls deine Domain trägst du selbst.

## Ist Vokora eine Quizlet- oder Anki-Alternative?

Ja, wenn du eine einfache, selbst gehostete Web-App mit Karteikarten, Schreibübungen, Multiple Choice und Tests suchst. Vokora ist ein unabhängiges Projekt und weder mit Quizlet noch mit Anki verbunden. Es ist kein kompatibler Anki-Klon und kein vollständiger Ersatz für deren gesamten Funktionsumfang.

## Hat Vokora Spaced Repetition wie Anki?

Nein. Vokora wiederholt falsch beantwortete Karten innerhalb einer laufenden Runde, hat aber keinen langfristigen SRS-Algorithmus, Tagesplan oder Streak. Du kannst denselben Stoff jederzeit erneut lernen.

## Welche Sprache unterstützt die App?

Die App gibt es auf Deutsch und Englisch; die Sprache stellst du in den Einstellungen unter Darstellung um. Ohne Auswahl folgt sie der Browsersprache. Kartentexte können jede Sprache und Unicode enthalten. Projektseite und Anleitungen gibt es ebenfalls auf Deutsch und Englisch.

## Gibt es eine öffentliche Demo oder Registrierung?

Derzeit gibt es keinen öffentlichen Vokora-Kontodienst oder gemeinsam betriebenen Demoserver. Du betreibst deine eigene Instanz. Der erste Nutzer wird Admin, weitere private Konten erstellt der Admin.

## Gibt es native Apps?

Aktuell gibt es eine responsive Web-App und eine installierbare PWA. Native Apps für Handy und Desktop sind eine mögliche spätere Entwicklung, ohne zugesagten Termin.

## Wo bleiben meine Daten?

Dauerhaft auf deinem Server in SQLite und nach Vorbereitung zusätzlich im Browser des jeweiligen Kontos. Im Lernbetrieb werden keine externen Schriften oder Medien benötigt. Ein externer KI-Chat ist nur eine freiwillige Hilfe beim Vorbereiten eines JSON-Imports und gehört nicht zur App.

## Kann ich Bilder, Audio oder Anki-Dateien importieren?

Ja, als Text: Quizlet-Exporte, Anki-Klartext, CSV/TSV und Anki-Pakete (.apkg). Aus .apkg-Dateien übernimmt Vokora die ersten beiden Textfelder jeder Notiz. Bilder, Audio, Lückentexte und Anki-Lernstände werden nicht übernommen; Medienkarten und eine Quizlet-Synchronisierung gibt es nicht.

## Wie kann ich helfen?

Melde Fehler und konkrete Nutzungserfahrungen als GitHub Issue. Für größere Änderungen bitte zuerst eine Idee zur Diskussion stellen. Teile keine Passwörter, privaten Karten oder vollständigen Datenbanken. Beiträge zu Code, Dokumentation und Geräteprüfungen sind willkommen.

## Anleitung

- [Vokora mit Docker installieren und aktualisieren](https://kingdaniel4747.github.io/Vokora/guide/install/)
- [Sammlung anlegen und Vokabeln lernen](https://kingdaniel4747.github.io/Vokora/guide/learn/)
- [Vokabeln importieren, exportieren und teilen](https://kingdaniel4747.github.io/Vokora/guide/import/)
- [Flows aus Ordnern, Kartensätzen und Einzelkarten](https://kingdaniel4747.github.io/Vokora/guide/flows/)
- [Offline lernen, synchronisieren und die PWA installieren](https://kingdaniel4747.github.io/Vokora/guide/offline/)
- [Vokabelbackups und Admin-Wiederherstellung](https://kingdaniel4747.github.io/Vokora/guide/backups/)
- [Fragen zu Vokora, Quizlet, Anki und Self-Hosting](https://kingdaniel4747.github.io/Vokora/guide/faq/)
- [Entwicklungsstand und Ausblick](https://kingdaniel4747.github.io/Vokora/guide/roadmap/)

[GitHub](https://github.com/Kingdaniel4747/Vokora) · [MIT](https://github.com/Kingdaniel4747/Vokora/blob/main/LICENSE)

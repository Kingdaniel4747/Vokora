# Vokabelbackups und Admin-Wiederherstellung

Vokora 0.2.2 · Deutsch

Zeitpläne, Aufbewahrung, vollständige Datenordner-Sicherung und gezielte Wiederherstellung.

## Automatisch oder manuell sichern

Admins finden Sicherungen in den Einstellungen. Wähle einen täglichen, wöchentlichen oder monatlichen Zeitplan mit Uhrzeit und Zeitzone oder nutze „Jetzt sichern“. Anfangs ist kein Zeitplan aktiv; die Aufbewahrung startet bei sieben Sicherungen. Ältere Dateien werden erst nach erfolgreicher neuer Sicherung rotiert. Status und Fehler stehen in der Oberfläche.

## Was die Vokabel-ZIP enthält

Die ZIP enthält die Ordner und Karten aller Konten, getrennt nach Benutzername. Sie enthält keine Passwörter, Kontoeinstellungen, Flows oder Sitzungen. Für eine vollständige Instanzsicherung sichere zusätzlich bei gestopptem Container /data extern. Halte externe Sicherungen auf einem getrennten Datenträger.

## Wiederherstellen

Auf einer neuen Instanz zuerst die gewünschten Konten mit denselben Benutzernamen erstellen. Danach als Admin die Sicherungs-ZIP öffnen. Vor dem Anwenden zeigt eine Vorschau Ersetzungen und fehlende Konten. Nicht vorhandene Konten werden übersprungen.

Der genaue Ordnerpfad und Kartensatzname identifizieren das Ziel. Enthaltene Kartensätze werden vollständig ersetzt, fehlende angelegt; zusätzliche vorhandene Kartensätze bleiben erhalten. Später hinzugefügte Karten innerhalb eines ersetzten Satzes gehen verloren. Umbenannte Pfade zählen als andere Ziele. Direkte Lernrunden ersetzter Kartensätze enden; unabhängige Flow-Kopien bleiben bestehen.

## Grenzen und Prüfung

Die Admin-Wiederherstellung akzeptiert bis 5 MB ZIP und 64 MB entpackten Inhalt. Das vollständige Archiv wird vor der atomaren Anwendung geprüft. Ändert sich die Sammlung nach der Vorschau, ist eine neue Vorschau nötig. Ein persönlicher Sammlungsimport ist ein anderer Vorgang und legt einen zusätzlichen Importordner an.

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

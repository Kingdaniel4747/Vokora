# Vokabeln importieren, exportieren und teilen

Vokora 0.2.2 · Deutsch

JSON-Textimport, Vorschau, Duplikate und ZIP-Sammlungen verständlich erklärt.

## Einzelnen Kartensatz importieren

Öffne einen Kartensatz und tippe auf das Import-Symbol. Füge JSON ein oder öffne eine .json- oder .txt-Datei. Der unterstützte Text sieht so aus:

```json
{"cards":[{"front":"la maison","back":"das Haus"},{"front":"le livre","back":"das Buch"}]}
```

„Vorschau anzeigen“ prüft den vollständigen Inhalt. Du kannst Vorder- und Rückseiten bearbeiten. Exakt doppelte Karten lassen sich überspringen. Erst „Karten übernehmen“ speichert. Mehrworttexte und Satzzeichen gehören vollständig zur jeweiligen Seite; trenne Begriffe nicht selbst nach Kommas.

## Aus einem Foto vorbereiten

Vokora bietet einen kopierbaren Prompt für einen externen Chat mit Bildunterstützung. Gib dort Foto und Prompt ein, prüfe die Antwort und füge das JSON in Vokora ein. Vokora selbst enthält keine KI, kein OCR und keine API-Schlüssel. Der externe Dienst ist optional; Karten lassen sich auch vollständig manuell erstellen. Prüfe sensible Inhalte vor der Weitergabe an einen anderen Dienst.

## Kartensatz exportieren

Im Zahnrad-Dialog des Kartensatzes exportierst du seine Karten als JSON. Diese Datei kann wieder über den Kartenimport geöffnet werden.

## Ganze Sammlung als ZIP

Unter Einstellungen → Sammlung kannst du alle Ordner und Kartensätze exportieren und eine ZIP importieren. Der Import erzeugt neue IDs unter „Importierte Sammlung“ und überschreibt die vorhandene Sammlung nicht. Den neuen Hauptordner kannst du danach umbenennen. Lernsitzungen und Kartensatz-Einstellungen sind nicht Bestandteil dieses Austauschs; neue Sätze übernehmen deine persönlichen Standards.

## Dateiformate und Grenzen

- Kartenimport: JSON mit cards sowie front/back als Text. Ein exportierter Vokora-Kartensatz ist ebenfalls unterstützt.
- Sammlungs-ZIP: collection.json mit format="vokora", version=1, folders und decks. Das Format ist im Repository dokumentiert.
- Persönlicher ZIP-Import: bis 8 MB Archiv und 8 MB collection.json.
- Maximal 5.000 Karten pro Kartensatz, 50.000 Karten pro Konto und 2.000 Zeichen pro Kartenseite.
- Kein direkter Anki-.apkg-, Quizlet- oder CSV-Import. Konvertiere deine eigenen, rechtmäßig nutzbaren Inhalte in das dokumentierte JSON-Format.
- Admin-Sicherungen haben einen eigenen Wiederherstellungsablauf und sind kein persönlicher ZIP-Austausch.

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

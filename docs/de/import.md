# Vokabeln importieren, exportieren und teilen

Vokora 0.3.0 · Deutsch

Import aus Quizlet, Anki (.apkg) und Tabellen, JSON, Vorschau, Duplikate und ZIP-Sammlungen verständlich erklärt.

## Einzelnen Kartensatz importieren

Öffne einen Kartensatz und tippe auf das Import-Symbol. Füge Text ein oder öffne eine Datei (.txt, .csv, .tsv, .json oder .apkg). Am einfachsten ist eine Karte pro Zeile, Vorder- und Rückseite durch Tabulator, Semikolon oder Komma getrennt:

```text
la maison	das Haus
le livre	das Buch
```

So exportieren Quizlet (Exportieren, Tabulator zwischen Begriff und Definition) und Anki (Notizen als Klartext). Anführungszeichen schützen Kommas innerhalb einer Seite; eine Kopfzeile wie „Term,Definition“ wird übersprungen. Anki-Pakete (.apkg) werden auf deinem Server gelesen: Die ersten beiden Textfelder jeder Notiz werden zur Karte, Bilder, Audio und Lückentexte bleiben außen vor und werden in der Vorschau gezählt. JSON bleibt ebenfalls möglich:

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

- Kartenimport: Text mit Tabulator, Semikolon oder Komma (Quizlet, Anki-Klartext, CSV/TSV), Anki-Pakete (.apkg, nur Text) und JSON mit cards sowie front/back. Ein exportierter Vokora-Kartensatz ist ebenfalls unterstützt.
- Sammlungs-ZIP: collection.json mit format="vokora", version=1, folders und decks. Das Format ist im Repository dokumentiert.
- Persönlicher ZIP-Import: bis 8 MB Archiv und 8 MB collection.json.
- Maximal 5.000 Karten pro Kartensatz, 50.000 Karten pro Konto und 2.000 Zeichen pro Kartenseite.
- Aus Anki-Paketen werden nur Texte übernommen, keine Bilder, Audios, Lückentexte oder Lernstände.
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

# Import und Export

## Externer Chatbot

Keine integrierte KI, API-Schlüssel, OCR oder kostenpflichtige Modellabhängigkeit. Nutzer fotografiert eine Buchseite, kopiert einen von Vokora bereitgestellten Prompt und verwendet beides im externen Chat seiner Wahl, soweit dieser Bilder unterstützt. Das Ergebnis in Vokora einfügen. Manuelles Erstellen ist gleichwertig möglich. MCP/Agenten-Integration ist später optional.

Vom Nutzer zur Entscheidung delegiertes Format: **JSON mit `cards`, je Eintrag `front` und `back` als Text**. Alle Wörter/Satzzeichen innerhalb der Zeichenfolge gehören zu dieser Kartenseite; keine Trennung nach Leerzeichen oder Komma. JSON-Escaping erhält Anführungszeichen und Zeilenumbrüche innerhalb eines Textes. Zeilenumbrüche/Einrückung zwischen Einträgen verändern die Struktur nicht. Referenz: [gültiges Beispiel](../../../../examples/chat-import.json).

Prompt soll nur ein kopierbares JSON-Codefeld liefern, Buchtexte sorgfältig übernehmen, keine Bedeutungen erfinden, mehrere Bedeutungen vollständig erhalten und Unsicherheiten vor der Übernahme erkennbar machen. Die konkrete Platzierung von Unsicherheitshinweisen ist beim späteren Prompt-Entwurf mit dem festen Importschema abzustimmen; keine Zusatztexte blind als Karten interpretieren.

## Importablauf

Text einfügen oder Datei hochladen -> Struktur prüfen -> bearbeitbare Vorschau mit Vorderseite, Rückseite und Anzahl -> Nutzer bestätigt Speichern. Markdown-Codeumhüllung darf erkannt werden; Inhalt nicht anhand beliebiger Textstellen erraten. Kaputtes JSON/fehlende Felder/ungültige Kartentexte melden; nichts teilweise oder still verwerfen. Einfügen/Fehler darf Nutzereingabe nicht verlieren.

Standard: neuer Kartensatz. Optional Karten an vorhandenen Kartensatz anhängen. Exakt gleiche Vorder-/Rückseiten-Paare als mögliche Duplikate zeigen und überspringbar machen; keine automatische semantische Zusammenlegung oder Überschreibung beim Anhängen. Bei neuem Kartensatz Zielordner und Name festlegen.

## Dateiaustausch

Jeder Nutzer exportiert einen Kartensatz zum Weitergeben, oder aus persönlichen Einstellungen die gesamte Sammlung als ZIP. Gesamtexport erhält Ordnerhierarchie, Kartensatznamen, Karteninhalt und Listenreihenfolge. Format versionieren und in der App ohne externe Dienste importierbar halten. Vollständiges ZIP-/Dateischema noch zu entwerfen. Normaler Austauschimport bleibt von Admin-Wiederherstellung getrennt; deren Überschreibungsregeln stehen ausschließlich in `operations.md`.

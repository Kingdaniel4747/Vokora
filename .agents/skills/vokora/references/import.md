# Import und Export

## Externer Chatbot

Keine integrierte KI, API-Schlüssel, OCR oder kostenpflichtige Modellabhängigkeit. Nutzer fotografiert eine Buchseite, kopiert einen von Vokora bereitgestellten Prompt und verwendet beides im externen Chat seiner Wahl, soweit dieser Bilder unterstützt. Das Ergebnis in Vokora einfügen. Manuelles Erstellen ist gleichwertig möglich. MCP/Agenten-Integration ist später optional.

Vom Nutzer zur Entscheidung delegiertes Format: **JSON mit `cards`, je Eintrag `front` und `back` als Text**. Alle Wörter/Satzzeichen innerhalb der Zeichenfolge gehören zu dieser Kartenseite; keine Trennung nach Leerzeichen oder Komma. JSON-Escaping erhält Anführungszeichen und Zeilenumbrüche innerhalb eines Textes. Zeilenumbrüche/Einrückung zwischen Einträgen verändern die Struktur nicht. Referenz: [gültiges Beispiel](../../../../examples/chat-import.json).

Prompt soll nur ein kopierbares JSON-Codefeld liefern, Buchtexte sorgfältig übernehmen, keine Bedeutungen erfinden, mehrere Bedeutungen vollständig erhalten und Unsicherheiten vor der Übernahme erkennbar machen. Promptkopie und manuell kopierbarer Fallback sind implementiert; verbindlicher Text steht in src/api.js (IMPORT_PROMPT). Unleserliche Einträge werden im Prompt mit [UNLESERLICH] im jeweiligen Textfeld markiert und müssen in der Vorschau geprüft werden. Keine Zusatzfelder oder Begleittexte im JSON.

## Text- und Anki-Import

Neben JSON liest der Kartenimport Text mit einer Karte pro Zeile (Quizlet-Export, Anki „Notizen als Klartext“, CSV/TSV). Trennzeichen: Anki-Kopfzeile `#separator:` gewinnt, sonst Tabulator, sonst Semikolon oder Komma, wenn jede Zeile es enthält. Anführungszeichen nach CSV-Regeln; Anki-Kopfzeilen (`#html:`, `#… column:`) werden beachtet, HTML wird zu Text. Zusätzliche Spalten hängen an die Rückseite an statt verworfen zu werden; eine Kopfzeile wie „Term,Definition“ wird übersprungen. Zeilen ohne Rückseite brechen mit Zeilennummer ab. Quelle: shared/import-text.js.

Anki-Pakete (.apkg) liest der Server (server/anki.mjs, POST /api/import/anki, roh bis 200 MB): bevorzugt collection.anki21b (zstd), sonst anki21/anki2. Erste zwei nicht leere Textfelder je Notiz werden zur Karte; Lückentexte, reine Bild-/Audio-Notizen und überlange Felder werden gezählt und in der Vorschau gemeldet. Mehr als 5.000 Karten werden abgelehnt. Braucht eine Serververbindung.

## Importablauf

Text einfügen oder Datei hochladen -> Struktur prüfen -> bearbeitbare Vorschau mit Vorderseite, Rückseite und Anzahl -> Nutzer bestätigt Speichern. Markdown-Codeumhüllung darf erkannt werden; Inhalt nicht anhand beliebiger Textstellen erraten. Kaputtes JSON/fehlende Felder/ungültige Kartentexte melden; nichts teilweise oder still verwerfen. Einfügen/Fehler darf Nutzereingabe nicht verlieren.

Über „Erstellen → Importieren“ entsteht ein neuer Kartensatz; der Import im geöffneten Kartensatz hängt Karten an diesen an. Exakt gleiche Vorder-/Rückseiten-Paare als mögliche Duplikate zeigen und überspringbar machen; keine automatische semantische Zusammenlegung oder Überschreibung beim Anhängen. Bei neuem Kartensatz Zielordner und Name festlegen.

## Dateiaustausch

Jeder Nutzer exportiert einen Kartensatz zum Weitergeben, oder aus persönlichen Einstellungen die gesamte Sammlung als ZIP. Gesamtexport erhält Ordnerhierarchie, Kartensatznamen, Karteninhalt und Listenreihenfolge. Format versionieren und in der App ohne externe Dienste importierbar halten. Aktueller persönlicher ZIP-Vertrag: collection.json mit format="vokora", version=1, username, folders und decks; Hierarchie über IDs/parent, Karten als id/front/back, keine Deck-Einstellungen. Exportquelle ist server/app.mjs, Importquelle src/Settings.jsx. Import bis 8 MB (Archiv und entpacktes collection.json), neue IDs und neue Wurzel „Importierte Sammlung“, persönliche Standards für neue Kartensätze; vorhandene Inhalte bleiben erhalten. Einzelner Kartensatzexport ist JSON mit format/version/name/cards und wird vom Kartenimport akzeptiert. Normaler Austauschimport bleibt von Admin-Wiederherstellung getrennt; deren Überschreibungsregeln stehen ausschließlich in `operations.md`.

# Import, export and share vocabulary

Vokora 0.3.0 · English

Import from Quizlet, Anki (.apkg) and spreadsheets, JSON, editable previews, duplicates and collection ZIPs.

## Import into a deck

Open the import tool in a deck and paste text or open a file (.txt, .csv, .tsv, .json or .apkg). The simplest format is one card per line, with front and back separated by a tab, semicolon or comma:

```text
la maison	the house
le livre	the book
```

This is what Quizlet (Export, tab between term and definition) and Anki (Notes in Plain Text) produce. Quotation marks protect commas inside a side; a header row such as “Term,Definition” is skipped. Anki packages (.apkg) are read on your server: the first two text fields of each note become a card, while images, audio and cloze notes are left out and counted in the preview. JSON works too:

```json
{"cards":[{"front":"la maison","back":"the house"},{"front":"le livre","back":"the book"}]}
```

Open the preview, review and edit both sides, and optionally skip exact duplicates. Cards are saved only after confirmation. Multiword answers and punctuation belong to the full card text; do not split them at commas.

## Prepare from a photo

An optional copyable prompt can be used with an external image-capable chat. Review its output and paste the JSON into Vokora. Vokora has no integrated AI, OCR, API keys or model dependency. Manual entry is equally supported. Check sensitive content before sending it to a separate service.

## Export a deck

Use the gear beside its name to export JSON. Reimport it through the card import tool.

## Collection ZIP exchange

Settings → Sammlung exports or imports the folder tree and decks. Import creates new IDs in “Importierte Sammlung” and does not overwrite your current collection. Rename that outer folder afterwards if desired. Sessions and deck settings are not included; imported decks use your personal defaults.

## Formats and limits

- Card input: text separated by tab, semicolon or comma (Quizlet, Anki plain text, CSV/TSV), Anki packages (.apkg, text only) and JSON containing cards with front/back strings. Exported Vokora deck JSON is also supported.
- Personal ZIP: collection.json with format="vokora", version=1, folders and decks.
- Personal ZIP limits: 8 MB archive and 8 MB collection.json.
- Up to 5,000 cards per deck, 50,000 per account and 2,000 characters per card side.
- Anki packages contribute text only: no images, audio, cloze notes or review history.
- Admin backup restore is a separate format and workflow.

## Documentation

- [Install and update Vokora with Docker](https://kingdaniel4747.github.io/Vokora/en/guide/install/)
- [Create a collection and learn vocabulary](https://kingdaniel4747.github.io/Vokora/en/guide/learn/)
- [Import, export and share vocabulary](https://kingdaniel4747.github.io/Vokora/en/guide/import/)
- [Build Flows from folders, decks and cards](https://kingdaniel4747.github.io/Vokora/en/guide/flows/)
- [Offline learning, synchronisation and PWA installation](https://kingdaniel4747.github.io/Vokora/en/guide/offline/)
- [Vocabulary backups and admin restore](https://kingdaniel4747.github.io/Vokora/en/guide/backups/)
- [Vokora, Quizlet, Anki and self-hosting FAQ](https://kingdaniel4747.github.io/Vokora/en/guide/faq/)
- [Development status and roadmap](https://kingdaniel4747.github.io/Vokora/en/guide/roadmap/)

[GitHub](https://github.com/Kingdaniel4747/Vokora) · [MIT](https://github.com/Kingdaniel4747/Vokora/blob/main/LICENSE)

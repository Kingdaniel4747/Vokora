# Designvertrag

## Richtung und Verbindlichkeit

Der Nutzer wünscht eine **enge visuelle Orientierung an Quenti**: Anordnung, Kacheln, Ansichten, Lernoberfläche und Icons. Unsere Produktlogik bleibt eigenständig. Kein freies Neudesign bei jedem Feature. App-Name Vokora; vorhandenes V-SVG als gemeinsame App- und Projektmarke verwenden. Quenti-Code wurde recherchiert, nicht importiert. Vor tatsächlicher Code-/Assetübernahme Herkunft und Lizenz dokumentieren; keine pauschale Übernahme sämtlicher Quenti-Funktionen.

Bei jeder UI-Aufgabe diese Datei lesen. Bei Nutzerkorrekturen die betroffene Regel hier ersetzen, statt Varianten in einem Änderungsprotokoll zu stapeln. Vorhandene Komponenten erweitern. Ein neues wiederverwendbares Muster hier ergänzen, sobald es beschlossen wird. Grundansichten, Flows und Server-Backups sind implementiert.

## Verifizierte Vorlage

Geprüft am 2026-12-06: Website, eingebettete App-Vorschau, Live-Login und öffentliche Komponenten. Angemeldete Live-Ansichten ohne Konto nicht vollständig geprüft. Keine erfundenen Aussagen über deren mobile Bedienung.

- [Quenti-Website](https://quenti.io/), [Repository](https://github.com/quenti-io/quenti).
- [Designkonfiguration](https://github.com/quenti-io/quenti/blob/b8fa3527c662c6a059875a0add36389f447b7d47/packages/lib/chakra-theme.ts): Schriften, Farben, helle/dunkle Flächen, Rundungen.
- [Kacheln](https://github.com/quenti-io/quenti/blob/b8fa3527c662c6a059875a0add36389f447b7d47/apps/next/src/components/generic-card.tsx): Rahmen, Schatten, Abstände, Hover.
- [Ordnerkacheln](https://github.com/quenti-io/quenti/blob/b8fa3527c662c6a059875a0add36389f447b7d47/apps/next/src/components/folder-card.tsx), [Kartensatzkacheln](https://github.com/quenti-io/quenti/blob/b8fa3527c662c6a059875a0add36389f447b7d47/apps/next/src/components/study-set-card.tsx).
- [Lernkarte](https://github.com/quenti-io/quenti/blob/b8fa3527c662c6a059875a0add36389f447b7d47/apps/next/src/components/flashcard.tsx), [Bedienleiste](https://github.com/quenti-io/quenti/blob/b8fa3527c662c6a059875a0add36389f447b7d47/apps/next/src/modules/flashcards/controls-bar.tsx).

## Gestaltungsgrundlage

| Element | Fortzuführende Regel |
| --- | --- |
| Schriften | Outfit für Überschriften und Lernbegriffe; Open Sans für normale Texte. Lokal ausliefern, keine Netzwerkpflicht beim Lernen. |
| Heller Modus | Gedämpfte, leicht blaue helle Flächen: Seitenhintergrund #e9edf4, Karten #f5f7fb, Eingaben #e1e7f0, Rahmen #c8d1df. Nur behutsam dunkler; Text und Bedienelemente klar unterscheidbar. |
| Dunkler Modus | Dunkle neutrale Flächen, abgestufte Kartenflächen, heller Text. Quenti definiert u.a. #171923, #191D28 und #242C3A. |
| Primärfarbe | App-Referenz Blau #1a5fff; Hover #4b83ff. Die blauviolette Marketingseite ist nicht die alleinige Farbquelle. |
| Fortschritt | Schmaler Balken; Quenti-Referenz Orange #ffa54c. Bedeutung/Zähler aus `learning.md`, nicht Quentis Zählweise übernehmen. |
| Icons | Tabler Icons, konsistente Strichstärke/Größe. Icons mit Text bei wichtigen Aktionen; rein ikonische Knöpfe verständlich benennen. |
| Sammlungskacheln | Referenz: ca. 8px Rundung, 2px feiner Rahmen, 20px Innenabstand, Schatten, klarer Titel und Anzahl, kleines Menü. Hover/Fokus dezent hervorheben; Referenz hebt 2px in 150ms an. |
| Große Lernkarte | Referenz: ca. 12px Rundung, großer zentrierter Text, großzügiger Innenraum, klare Bedienknöpfe. Höhe responsiv statt pauschal 500px auf Handys. |
| Zustände | Richtig/Falsch zusätzlich durch Text und Haken/Kreuz unterscheiden, nicht nur Farbe. Tastaturfokus sichtbar. |
| Bewegung | Kurze, ruhige Übergänge; Karte per Tippen mit Umdrehanimation, ohne natives mobiles Tipp-Aufleuchten oder versehentliche Textauswahl. Der sichtbare Tastaturfokus bleibt erhalten. Reduzierte Bewegung respektieren. |

Die Tabelle beschreibt die Herkunft aus Quenti. Verbindliche aktuelle Tokenwerte stehen zentral in [src/styles.css](../../../../src/styles.css), gemeinsame Bausteine in [src/ui.jsx](../../../../src/ui.jsx). Werte dort ändern; keine zweite Token-Datei anlegen. Im aktuellen mobilen Aufbau stehen Sammlungskacheln unter 460px einspaltig, Modusknöpfe zweispaltig und die Lernkarte ohne seitliche Spalte. Die obere Navigation entfällt mobil während einer Lernrunde; Desktop behält die Navigation und seitliche Modusansicht.

## Ansichten

- **Start:** Nur „Hallo Name“, „Weiter, wo du warst“ und „Deine Sammlung“. Keine Eyebrows wie „Dein Lernraum“, Motivationssätze oder Untertitel „Deine offenen Runden“. Angefangene Runden haben neben dem Fortsetzen-Zugang einen separaten X-Knopf „Lernrunde beenden“ mit kurzem Bestätigungsdialog; keine verschachtelten Buttons. Flows stehen unterhalb der Sammlung als vorhandene Kacheln mit direkten drei Modusknöpfen. Einstellungen/Quellenwahl und Ersetzen-Bestätigung nutzen die vorhandenen Dialoge.
- **Sammlung/Ordner:** Titel „Deine Sammlung“ bzw. Ordnername, darunter „In diesem Ordner“ mit Anzahl. Globale Kopfzeile mit Suche und „Erstellen“-Menü, keine zweite Werkzeugleiste am Seitentitel. Die Suche findet Ordner und Kartensätze kontoweit und führt zur Sammlung. Kacheln zeigen ein Drei-Punkte-Menü für Umbenennen, Verschieben und Löschen. Keine losgelösten Ordneraktionen am Seitenende. Verschieben erfolgt einzeln über das Kachelmenü mit einer Zielordnerauswahl.
- **Kartensatz:** Elternpfad ohne wiederholten Kartensatznamen, Titel mit direkt benachbartem Zahnrad für Einstellungen und Export. Vier Lernmodusknöpfe. Darunter „Karten“ mit Anzahl und einheitlichen Symbolknöpfen für Hinzufügen, Import und aufklappbare Suche. Speichern erscheint nur bei Änderungen als erreichbarer Knopf; keine dauerhafte Erfolgsmeldung. Name und Zielordner bleiben im Dialog bearbeitbar.
- **Lernen:** Desktop behält seitliche Modus-/Fortschrittsansicht. Mobil nur schmale Leiste mit Zurück, Titel und Neustart-Symbol (mit Bestätigung), Fortschritt und große Lernfläche samt Modusaktionen. Kein globaler Kopf, doppelter Modusname, routinemäßiges „Gespeichert“, Frage-/Antwortetikett oder Tippanweisung auf der Karte. Fehler und Konflikte bleiben sichtbar; Zurück speichert und pausiert weiterhin.
- **Schreiben:** Eingabe, danach Lösung oberhalb eigener Eingabe; präzise Zeichenmarkierungen und unten „Falsch“/„Richtig“.
- **Multiple Choice:** vier gut erreichbare Antwortflächen mit klaren Zuständen, stilistisch an Quenti orientiert.
- **Test:** fokussierte Schreibfragen; nach Abgabe schlichte Ergebnisliste statt dauerhaftem Dashboard.
- **Einstellungen/Import/Backups:** dieselben Schriften, Flächen, Formfelder, Knöpfe, Abstände und Dialogmuster wie im Rest der App.

## Mobile und Feedback

Texte kurz und einheitlich halten. Keine Werbesprüche oder zusätzlichen erklärenden Absätze bei eindeutigen Aktionen. Funktionale Hinweise zu Fehlern, Datenverlust, Speicherung oder unklaren Einstellungen bleiben. Symbolknöpfe bekommen eindeutige zugängliche Namen und Tooltips. Die Werkzeuge stehen in der globalen Kopfzeile. Nach der vom Nutzer bereitgestellten Quizlet-Abbildung: links Marke und Navigation, mittig ein breites, hellgraues Suchfeld, rechts „+ Erstellen“. Weißes Menü mit 20px Rundung, weichem Schatten und großzügigen Zeilen aus Tabler-Icon und Text. Ausschließlich Kartensatz, Ordner und Importieren anbieten; keine weiteren Quizlet-Funktionen übernehmen. Kartensätze/Ordner entstehen im gerade geöffneten Ordner, auf Kartensatzseiten in dessen Elternordner, sonst im Sammlungsstamm. Desktop-Suche immer sichtbar, mobil per Lupe aufklappen und fokussieren. Suchfeld ohne blauen Fokusrahmen oder Leuchteffekt; andere Bedienelemente behalten sichtbaren Tastaturfokus. Auf kleinen Bildschirmen steht die Navigation in der nächsten Zeile. Nur Kopfzeile und Erstellen-Menü folgen dieser Vorlage, die übrigen Ansichten und Kacheln behalten ihren Stil. Keine globale Fußleiste. Die Version steht in den Einstellungen; Hell/Dunkel wird dort unter „Darstellung“ gewählt, auf Handy und Desktop. Abmelden ist ein großer einzelner Knopf ohne „Angemeldet als“-Text.

Android und iPhone sind vollwertige Zielgeräte. Bedienelemente bei schmalen Ansichten sinnvoll stapeln, ausreichende Tippflächen, Bildschirmtastatur berücksichtigen und lange Wörter umbrechen. Primäre Aktionen erreichbar halten; nicht einfach Desktop verkleinern. Neue Mobile-Muster zuerst als Vorschlag kennzeichnen, dann verbindlich hier festhalten.

Fehler knapp mit konkretem Grund nahe Aktion beziehungsweise als Hinweis unten zeigen; Eingaben und Auswahl erhalten. Keine ungefragten Pop-ups oder pro Start wiederholten Einstellungen. Offline-Vorbereitung läuft ohne dauerhaften Erfolgshinweis. Nur Offlinebetrieb, ausstehende Synchronisierung, Speicherprobleme, Konflikte und verfügbare Updates dezent anzeigen.

## Öffentliche Projektpräsentation

README und Projektwebseite verwenden das bestehende Vokora-SVG-Logo, Schriften und Farbwelt. ArtCraft-Launcher-Aufbau nur als Strukturvorlage: zentrierter Markenkopf, wahre Badges und echte App-Vorschauen mit Beispieldaten. Webseite mit ruhigen Abschnitten für Funktionen, Anleitung und Community; keine erfundenen Nutzerzahlen, Ratings oder fertigen nativen Apps. Details und Inhaltszuständigkeit in [website.md](website.md).

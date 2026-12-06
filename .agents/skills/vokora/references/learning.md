# Lernen und Tests

## Gemeinsame Lernrunde

Karteikarten, Schreiben und Multiple Choice verwenden dieselbe Sitzungslogik. Gesamte gewählte Sammlung lernen, immer gemischt; keine Teilmengen im normalen Kartensatzstart. Teilmengen sind über Flow oder Test möglich. Lernrichtung einstellbar: Vorderseite zu Rückseite, umgekehrt oder zufällig je Karte; persönliche Standards und Kartensatz-Abweichungen. Nutzerbeispiel: deutsches Wort zeigen, Französisch antworten.

„Richtig“ schließt die Karte für diese Runde ab. „Falsch“ reiht nur diese abgefragte Karte nach einigen anderen wieder ein. Wiederholtes Falsch wiederholt diesen Vorgang. Abstand variabel; drei bis sieben andere Karten ist eine vorläufige Implementierungsidee, kein fest bestätigter Parameter. Bei wenigen verbleibenden Karten muss der Abstand kürzer werden. Jede Karte bleibt bis zu einer richtigen Bewertung offen.

Fortschritt = Anzahl abgeschlossener unterschiedlicher Karten / Anzahl Karten der Runde. Beispiel: 15 Antwortversuche, aber nur fünf von 30 Karten abgeschlossen -> 5/30. Wiederholungen erhöhen den Zähler nicht. Nach Abschluss ist derselbe Stoff sofort erneut lernbar, ohne Tagesstatus oder langfristige Speicherung.

## Modi

- **Karteikarten:** Karte per Tippen beliebig oft mit Animation umdrehen. Selbst „Richtig“ oder „Falsch“ drücken. Kein zusätzlicher verpflichtender Durchblättermodus.
- **Schreiben:** Antwort eingeben, anschließend oben die gespeicherte Lösung und darunter die eigene Eingabe mit präziser Zeichenabweichung sehen. Fehlende/zusätzliche Buchstaben und Ersetzungen lokal markieren, einen fehlenden Buchstaben nicht als falschen gesamten Rest darstellen. Danach entscheidet immer der Nutzer über „Richtig“/„Falsch“; der Vergleich entscheidet hier nicht über die Wiederholung.
- **Multiple Choice:** exakt vier unterschiedliche Antworttexte, eine richtige Antwort. Distraktoren aus der gewählten Sammlung; möglichst plausible Nähe (Anfangsbuchstaben/Länge) ist eine gewünschte Heuristik ohne KI. Falsche Antwort wiederholt nur die abgefragte Karte, nicht die als Ablenkung gewählte Karte. Weniger als vier geeignete unterschiedliche Antworten -> Start ablehnen und Grund anzeigen.

## Vokabeltest

Immer Schreiben. Quellen und gewünschte Anzahl voreinstellbar; zufällige Auswahl ohne doppelte Karten. Weniger verfügbare Karten als angefordert -> verständlicher Fehler statt stillschweigend verkleinertem Test. Vor Abgabe Antworten ändern und Fragen wechseln; keine Lösungen, Bewertung oder Wiederholungen während des Tests. Unterbrechungen bleiben fortsetzbar.

Nach Abgabe: „15 von 30 richtig“, darunter alle Fragen in Testreihenfolge mit richtig/falsch, eigener Eingabe und Lösung. Keine nachträgliche manuelle Bewertungsänderung. Keine Schulnote, dauerhaftes Ergebnisarchiv oder wiederholungsbedingte Verlängerung. Bestehen kein Nutzungshindernis; jederzeit neu starten.

## Antwortvergleich: delegierte Festlegung

Jede Seite ist **ein vollständiger Antworttext**, keine Liste alternativer akzeptierter Antworten. „gehen, laufen“ verlangt beide Wörter in gespeicherter Reihenfolge. Keine semantische KI-Bewertung.

Vergleich normalisiert Unicode-Darstellung, trimmt äußere Leerzeichen und fasst mehrere Zwischenräume zusammen. Komma, Punkt, Semikolon und Bindestrich als Worttrennung behandeln; dadurch sind „gehen, laufen“ und „gehen laufen“ sowie „la-rue“ und „la rue“ gleich. Wortgrenzen erhalten: „larue“ und „l a r u e“ entsprechen nicht „la rue“. Buchstaben/Akzente bleiben relevant; Groß-/Kleinschreibung ist einstellbar. Typografische Apostrophvarianten vereinheitlichen; weitere Interpunktionsfälle sind vor Implementierung zu konkretisieren, nicht pauschal alle Zeichen entfernen.

Die Originaltexte unverändert anzeigen. Im Schreibmodus dient die Markierung der Orientierung; im Test bestimmt der normalisierte Vergleich richtig/falsch.

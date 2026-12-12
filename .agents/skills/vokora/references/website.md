# Öffentliche Webseite und Dokumentation

## Zweck und Sprache

Projektseite auf GitHub Pages: https://kingdaniel4747.github.io/Vokora/. Deutsche Startseite, vollständige englische Fassung unter /en/. Keine gehostete Lerninstanz oder öffentliche Registrierung. App-Oberfläche gibt es auf Deutsch und Englisch. Positionierung: kostenlose, MIT-lizenzierte, selbst gehostete Alternative für Quizlet-/Anki-Suchende; keine vollständige Funktionsgleichheit, direkte Dateikompatibilität oder Überlegenheitsbehauptung. Native Apps nur als Zukunftsidee ohne Termin darstellen.

## Quellen und Darstellung

[website/content.mjs](../../../../website/content.mjs) ist die gemeinsame Inhaltsquelle für 18 HTML-Seiten, öffentliche Markdown-Anleitungen und beide READMEs. [website/build-site.mjs](../../../../website/build-site.mjs) erzeugt site-dist, docs/de, docs/en, README.md, README.en.md und Versionsbadges. Generierte Texte nicht unabhängig bearbeiten; bei Versions-/Inhaltsänderungen neu bauen und generierte Repo-Dateien mit übernehmen. CHANGELOG.md enthält veröffentlichte Änderungen.

README-Aufbau nach [ArtCraft Launcher](https://github.com/storytold/craft-launcher/blob/main/README.md): zentriertes Logo/Titel, Tatsachen-Badges, Einstiegslinks, echte App-Abbildungen, Funktionen, Installation, Updates, Sprachen und Beiträge. Keine fremden Logos, Screenshots oder Werbetexte kopiert. Vorhandenes Vokora-SVG-Markenzeichen und lokale Outfit-/Open-Sans-Schriften wiederverwenden. Ruhige blau getönte Gestaltung gemäß design.md, responsive Spalten und Hell/Dunkel nach Systempräferenz. Screenshots ausschließlich mit isoliertem demo-Konto und erfundenen Standardwörtern.

## Veröffentlichung und Auffindbarkeit

[pages.yml](../../../../.github/workflows/pages.yml) baut und prüft auf main, lädt ausschließlich site-dist hoch und veröffentlicht über GitHub Pages. GitHub-Pages-Quelle: Actions. Die App-/Image-Veröffentlichung bleibt getrennt; reine Website-/Dokumentationsänderungen benötigen keinen neuen Container. GitHub-Beschreibung, Homepage und passende Topics nennen Flashcards, Vocabulary, Quizlet-/Anki-Alternative, Self-Hosting, Docker und PWA.

Alle Inhalte sind ohne JavaScript im HTML lesbar. Titel, Beschreibungen, Canonicals, hreflang, Open Graph, SoftwareApplication-/TechArticle-JSON-LD und Sitemap sind vorhanden. Keine erfundenen Bewertungen oder versteckten Keywordlisten. llms.txt, llms-full.txt und verlinkte .md-Fassungen sind zusätzliche Lesehilfen; kein Standard-/Rankingversprechen. robots.txt im Projekt-Unterpfad ist nur ein mitgeliefertes Dokument: Crawler-Regeln gelten tatsächlich nur an der Hostwurzel, die diese Pages-Projektseite nicht verwaltet. Keine Sperrung der Inhalte oder Anmeldung vor den Anleitungen.

Google-/KI-Indexierung, Zeit bis zur Entdeckung und Platzierung sind nicht steuerbar oder zugesagt. Search-Console-Verifikation kann der Betreiber später mit seinem Google-Konto vornehmen; kein Zugang wurde eingerichtet und keine nicht verfügbare Indexierungs-API behauptet. Grundlagen: [Google Search](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Google AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Prüfen

~~~sh
npm run build:site
npm run check:site
npm run check
~~~

[scripts/check-site.mjs](../../../../scripts/check-site.mjs) prüft Seitenanzahl, lokale Links/Assets, README-Verweise, Canonicals, Sprachalternativen, JSON-LD und Sitemap. Zusätzlich Browserprüfung von Desktop und 320/390px, Sprachwechsel, Installationsnavigation und Bildern. Unbekannte Pfade müssen 404 liefern. Keine echten Nutzerdaten berühren.

# Sitzungen, Synchronisierung und Offline

## Sitzungszustand

Speichern ist ausschließlich Fortsetzungshilfe, keine langfristige Lernhistorie. Jeder Modus einschließlich Vokabeltest hält seine laufende Sitzung. Verschiedene Kartensätze und Modi dürfen parallel bestehen; ein anderer Start überschreibt sie nicht. Je Kartensatz/Flow und Modus eine fortsetzbare Sitzung; mehrere unabhängige Instanzen desselben Modus derselben Quelle sind im aktuellen Modell nicht vorgesehen.

Sitzung hält Karten-Snapshot, Richtung, Zufallsreihenfolge, aktuelle Karte, Eingabe/Antwortzustand, abgeschlossene Karten und Wiederholungswarteschlange. Test zusätzlich alle bisherigen Eingaben. Fortschritt zeitnah lokal und bei Verbindung auf dem Server persistieren, nicht nur beim Schließen des Fensters. Gerä­tewechsel setzt nach Synchronisierung exakt dort fort.

„Fortsetzen“ öffnet den Zwischenstand. „Neu starten“ ersetzt ausdrücklich nur die entsprechende Sitzung. „Beenden“ an einer angefangenen Runde auf der Startseite entfernt nach kurzer Bestätigung ausschließlich deren Zwischenstand, einschließlich lokalem Entwurf. Kartensatz und andere Sitzungen bleiben erhalten. Bei zwischenzeitlichen Änderungen auf einem anderen Gerät zuerst Konflikt melden. Abschluss entfernt den fortsetzbaren Zustand; keine Test-/Lernhistorie anhängen. Ein laufender Karten-Snapshot bleibt bei Änderungen seiner Originalkarten stabil; neue Runden nutzen den aktuellen Bestand.

Kartensatz löschen löscht direkte zugehörige Sitzungen. Bestehende Flow-Kopien sind unabhängig; deren Lebenszyklus steht in `flows.md`. Flow-Erneuerung löscht ausdrücklich auch dessen Sitzungen.

## Geräte und Konflikte

Kontoprivate Karten, Struktur, Einstellungen, Flows und Sitzungen synchronisieren über den eigenen Server. Import am PC wird am Handy sichtbar und umgekehrt. Bei normalem Online-Gerätewechsel automatisch fortsetzen.

Gleichzeitig offline veränderte Versionen derselben Sitzung: beide Stände erhalten und dem Nutzer zur Auswahl zeigen, mit Zeitpunkt und nachvollziehbarem Fortschritt. Nicht still den älteren überschreiben. Unabhängige Kartenänderungen zusammenführen; Änderungen an derselben Karte und Konflikt „bearbeitet/gelöscht“ zur Auswahl vorlegen. Konfliktverfahren benötigt kein dauerhaftes Aktivitätsarchiv.

## PWA und Datenverbrauch

Windows-Browser, Android und iOS-Home-Screen unterstützen. App-Dateien und möglichst gesamte eigene Textsammlung lokal für vorbereitetes Offline-Lernen vorhalten. Nach erster Übertragung möglichst nur Änderungen synchronisieren. Keine KI-Netzaufrufe, externen Schriften oder Medienpflicht fürs Lernen.

Ziel: vorhandene Kartensätze/Flows offline lernen und Zwischenstand lokal sichern; später synchronisieren. Browser-Speicher ist keine 100-prozentige Datengarantie. Erstinstallation/erster Download benötigt Verbindung; lokale Inhalte können vom Browser/Nutzer gelöscht werden. Server bleibt maßgebliche dauerhafte Ablage. HTTPS auf der eigenen Domain für produktive PWA. Accountwechsel/Logout darf keine fremden lokalen Inhalte anzeigen; lokale Zustände kontogebunden verwalten.

Offline-Garantie auf jedem Gerät ist keine Erstversionszusage. Eine spätere native/Standalone-App ist möglich, noch nicht Teil der Umsetzung.

## Implementierter Offline-Vertrag

Nach Anmeldung werden Textsammlung, Flows und offene Runden in IndexedDB (Schema 1) im jeweiligen Server-Origin gespeichert. Genau ein aktives Konto pro Origin; Browser-Locks serialisieren Zugriffe auch zwischen Tabs. Offline-Karten-/Schreib-/Multiple-Choice-Runden und Tests sind startbar, bearbeitbar, fortsetzbar und abschließbar. Bereits vorbereitete Runden können offline fortgesetzt werden; ein expliziter Neustart einer vorhandenen Runde braucht Verbindung. Verwaltung von Konten, Flow-Konfiguration und Backups bleibt online. Offline-Abmeldung entfernt lokale Kontoinhalte und Entwürfe sofort; das Server-Cookie wird beim nächsten Kontakt widerrufen, bevor Daten geladen werden. Konto-/Serverwechsel verwendet keine fremden lokalen Inhalte.

Lokale Änderungen landen vor Bestätigung in IndexedDB, zusätzlich bleiben aktuelle Editor-/Lerneingaben in kontogebundenen Entwürfen. Lokale Revisionen sind negativ und schützen gegen alte Tab-Stände. Wiederverbindung synchronisiert zuerst die Sammlung, danach Runden. Neue Offline-Runden verwenden idempotente UUIDs. Fortschritte verwenden die Serverrevision als Vergleich; verlorene Antworten dürfen keine Runde verdoppeln. Erneuerte Flow-Quellen werden nicht als alte Auswahl wiederhergestellt. Konflikte erhalten lokale und entfernte Fassung bis zur Auswahl; entfallene Quellen lassen sich lokal exportieren, aber nicht wiederbeleben.

Unabhängige Kartenfelder, neue Karten und Änderungen an verschiedenen Karten werden mit einer Dreiwege-Zusammenführung übernommen. Gegensätzliche Änderungen, Bearbeiten/Löschen und konkurrierende Reihenfolgen bleiben Konflikte. Namens-/Hierarchiekollisionen prüft der Server weiterhin. Ist eine gemeinsame Struktur ungültig, bieten die Konfliktknöpfe ausdrücklich vollständige Sammlungsfassungen an; vorher ist der lokale Export möglich. Nach der ersten Übertragung liefert /api/sync nur veränderte Sammlungen und veränderte/entfernte Flow-/Sitzungsdokumente; eine veränderte Sammlung wird derzeit als Ganzes übertragen, keine Kartenpatches. API-Vertrag 1 wird explizit geprüft; unbekannte Versionen werden vor Mutationen abgewiesen.

Die App-Shell wird beim Produktionsbuild vollständig vorab gecacht; keine privaten API-Antworten im Service Worker. Neue Worker warten auf „Update verfügbar“. Vor Aktivierung müssen laufende Eingaben gesichert sein; offene Dialoge/Einstellungen verhindern den Wechsel. Andere Tabs werden nicht ungefragt neu geladen, alte Assets bleiben bei mehreren offenen Tabs verfügbar. Offline-Vorbereitung erfordert einen aktuellen Browser mit IndexedDB/Browser-Locks und einen sicheren Kontext (HTTPS, lokal localhost). Normales HTTP im Heimnetz bietet nur Online-Betrieb. Speicherfehler müssen sichtbar bleiben; Browser-Speicher kann vom System entfernt werden. Reale Android-/iPhone-Abnahme steht aus: PWA installieren, nach Online-Vorbereitung im Flugmodus neu laden und lernen, wieder verbinden und den Fortschritt prüfen; zusätzlich den Tipp-Highlight-Fix auf echter Touch-Hardware prüfen. Isolierte Beispieldaten verwenden, keine reale Sammlung für diese Abnahme ersetzen.

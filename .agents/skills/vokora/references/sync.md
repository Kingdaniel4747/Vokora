# Sitzungen, Synchronisierung und Offline

## Sitzungszustand

Speichern ist ausschließlich Fortsetzungshilfe, keine langfristige Lernhistorie. Jeder Modus einschließlich Vokabeltest hält seine laufende Sitzung. Verschiedene Kartensätze und Modi dürfen parallel bestehen; ein anderer Start überschreibt sie nicht. Je Kartensatz/Flow und Modus eine fortsetzbare Sitzung; mehrere Instanzen desselben Modus derselben Quelle sind noch offen.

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

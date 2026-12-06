# Arbeitsstand

Stand: 2026-12-06. App-Name Vokora vom Nutzer gewählt.

## Aktuelle Freigabe und Umsetzung

Beauftragt: neues lokales Git-Repository unter `Documents/GitHub/Vokora`, Projektgerüst und verdichtetes Wissen aus der Planung einschließlich Design. Die App selbst ist weiterhin in Planung.

Vorhanden: Repository-Grunddateien, projektspezifischer Skill mit Themenreferenzen, Kontextprüfung, CI, vorbereiteter Docker-Publish-Workflow und Compose-/Env-Vertrag. Keine lauffähige Anwendung, kein Dockerfile, kein veröffentlichtes Image, kein GitHub-Remote. Quenti-Quellcode wurde gelesen, nicht übernommen.

Geprüft: offizieller Skill-Validator, YAML-Syntax von Workflows/Compose/Skill-Metadaten, JavaScript-Syntax, interne Markdown-Verweise und gültiges Importbeispiel. GitHub Actions und Docker-Installation wurden noch nicht auf einem Server ausgeführt.

## Offene Entscheidungen

- Implementierungsfreigabe und technischer Stack; eingebettete Datenbank als Kandidat für einen Container, noch nicht festgelegt.
- Konkrete Open-Source-Lizenz, GitHub-Owner/Remote, tatsächliche Image-Adresse, Domain und Reverse-Proxy-Einrichtung.
- UI-Details mit dem Nutzer anhand von Ansichten prüfen; bisheriger Stil steht in `design.md`.
- Zeitpläne: Verhalten an Monatsenden, bei Zeitumstellung und nach ausgefallenen Backup-Terminen. Weder Nachholen noch eine Standarduhrzeit ist bestätigt.
- Gleichzeitige Sitzungen: je Modus/Kartensatz ist bestätigt; mehrere unabhängige Sitzungen desselben Modus für dieselbe Quelle sind nicht ausdrücklich spezifiziert.
- Antwortnormalisierung ist eine vom Nutzer delegierte Festlegung; konkrete Vergleichsbeispiele vor Implementierung prüfen.
- Normaler Austauschimport: Verhalten bei Namenskonflikten in Ordner-ZIPs ist vom Backup-Restore zu unterscheiden und noch festzulegen.

## Nächster Schritt

Mit dem Nutzer die Bildschirmabläufe und verbleibenden Fragen prüfen. Danach einen konkreten ersten Implementierungsschritt vereinbaren. Kein impliziter App-Bau aus dieser Dokumentation.

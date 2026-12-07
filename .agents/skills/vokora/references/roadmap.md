# Etappen und Ausblick

Die beauftragte Fertigstellung ist abgeschlossen. Diese Übersicht ist kein offener Abarbeitungsplan. Aktuelle Version und Prüfbelege: [status.md](status.md). Produktregeln stehen ausschließlich in den verlinkten Themen.

## Abgeschlossene Etappen

| Etappe | Zustand | Detailvertrag |
| --- | --- | --- |
| Flows mit Quellen, Kartenkopien und optionaler Erneuerung | Implementiert und geprüft | [flows.md](flows.md) |
| Automatische Vokabelbackups und Admin-Wiederherstellung | Implementiert und geprüft | [operations.md](operations.md) |
| PWA, vorbereitetes Offline-Lernen, Synchronisierung und sichere Updates | Implementiert; echte Geräteabnahme ausstehend | [sync.md](sync.md) |
| Docker-Installation und öffentliche GitHub-/Image-Veröffentlichung | Veröffentlicht und geprüft | [operations.md](operations.md) |
| Mobile Vereinfachung, gedämpfter heller Modus und Tipp-Highlight-Fix | Ausgeliefert; Touch-Abnahme auf echtem Gerät ausstehend | [design.md](design.md) |
| README, zweisprachige Projektwebseite und öffentliche Anleitungen | Veröffentlicht und live geprüft | [website.md](website.md) |

## Ausstehende Abnahme

Nächste sinnvolle Prüfung ist die reale Android-/iPhone-Abnahme aus sync.md. Das ist eine Prüfgrenze, keine fehlende lokale Implementierung. Aktuelle offene Punkte nicht ohne Nutzerauftrag zu neuen Funktionen erweitern.

## Zukunftsideen, nicht beauftragt

Native Handy-/Desktop-Apps sind eine gewünschte spätere Richtung, ohne zugesagte Plattformen, Termine oder Funktionsumfang. Eine eigenständige Variante ohne Server und eine OpenNote-Integration wurden als Möglichkeiten genannt, sind aber ebenfalls nicht beauftragt. Weitere größere Ideen zuerst mit dem Nutzer klären. Der öffentliche Ausblick wird aus website/content.mjs erzeugt; Pflege in website.md.

Mehrere unabhängige Runden desselben Modus für dieselbe Quelle sind im aktuellen Modell nicht vorgesehen; verschiedene Modi/Quellen funktionieren parallel. Maßgeblich ist [sync.md](sync.md).

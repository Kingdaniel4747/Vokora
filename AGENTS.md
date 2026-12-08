# Vokora

## Brain
Globale Regeln & Skill-Kompass: Dokumente\brain\AGENTS.md (zuerst lesen)
Projektkarte: Dokumente\brain\projects\Vokora.md

## Dieses Projekt
Selbst gehosteter Vokabeltrainer. Nur laden, was die Aufgabe braucht, und mit Code und Git-Stand vergleichen.
- Stand & nächste Schritte: STATUS.md
- Features: docs/features.md · Entscheidungen: docs/entscheidungen.md
- Design (nur bei UI): DESIGN.md
- Architektur und Detailregeln je Thema: [.agents/skills/vokora/SKILL.md](.agents/skills/vokora/SKILL.md)
- Öffentliche README- und Website-Texte werden erzeugt: zuerst [website.md](.agents/skills/vokora/references/website.md) lesen

## Befehle
- Starten: npm run dev · Tests: npm test · Build: npm run build
- Vor Abschluss immer: npm run check
- Website geändert: npm run build:site und npm run check:site

## Bestand erhalten
- Daniel lernt auf dem eigenen Server. Lokale Daten (`data/`, localhost:4178) sind echte Daten, kein Testbestand.
- Konten, Karten, Sitzungen und Entwürfe erhalten; Tests ausschließlich isoliert.
- Keine echten Lerninhalte, Passwörter oder Backups in Git oder Images.
- Keine neuen Funktionen oder Veröffentlichungen ohne Auftrag.
- Ein Push auf `main` kann Image (`docker-image.yml`) und Website (`pages.yml`) veröffentlichen.

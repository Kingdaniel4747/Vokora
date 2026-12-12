<p align="center"><a href="https://kingdaniel4747.github.io/Vokora/en/"><img src="website/assets/icon.svg" width="112" height="112" alt="Vokora logo"></a></p>

<h1 align="center">Vokora</h1>

<p align="center"><b>Your words. Your pace.</b><br>A free alternative to Quizlet and Anki for people who want to practise vocabulary and manage their own collection. No subscription, streaks or daily obligations.</p>

<p align="center"><img src="website/assets/version-en.svg" alt="v0.3.0"> <img src="website/assets/license-en.svg" alt="MIT"> <img src="website/assets/status-en.svg" alt="Work in progress"> <img src="website/assets/language-en.svg" alt="App: English · Deutsch"> <img src="website/assets/stack-en.svg" alt="JavaScript · React"> <img src="website/assets/hosting-en.svg" alt="Docker · amd64 / arm64"><br><a href="https://github.com/Kingdaniel4747/Vokora/actions/workflows/docker-image.yml"><img src="https://github.com/Kingdaniel4747/Vokora/actions/workflows/docker-image.yml/badge.svg" alt="Docker checks and publication"></a></p>

<p align="center"><a href="https://kingdaniel4747.github.io/Vokora/en/"><b>Website</b></a> · <a href="https://kingdaniel4747.github.io/Vokora/en/guide/install/">Self-host Vokora</a> · <a href="https://kingdaniel4747.github.io/Vokora/en/guide/learn/">Documentation</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="README.md">Deutsch</a></p>

<p align="center"><img src="website/assets/study-desktop.jpg" width="900" alt="Vokora: real flashcard study view with sample data"></p>

> Vokora is a young self-hosted web app. Native mobile and desktop apps are a future direction, not available downloads. Feedback and contributions help shape the next steps.

## Features

- **Four study modes.** Flashcards, writing practice, multiple choice and written tests. Missed cards return during study rounds.
- **Your own structure.** Nested folders, decks and private accounts. Bring your vocabulary from Quizlet, Anki (.apkg) or a spreadsheet.
- **Flexible Flows.** Combine folders, decks and individual cards into independent study copies, optionally refreshed on a schedule.
- **Prepared offline study.** Study previously loaded content away from your server and synchronise when you reconnect.
- **Vocabulary backups.** Scheduled backups and an admin restore preview, separate from full server backups.
- **Simple hosting.** One Docker container, SQLite and two persistent directories. No external service required.

## Design and language

Outfit and Open Sans, lightly tinted light and dark surfaces, and focused mobile study. The app is available in English and German, switchable in Settings; card text supports any language. The website and guides are available in English and German too.

| Collection and editor | Mobile study |
| --- | --- |
| <img src="website/assets/deck-desktop.jpg" width="620" alt="Vokora deck with sample cards"> | <img src="website/assets/study-mobile.jpg" width="220" alt="Vokora mobile flashcard"> |

Real app views with sample data. Desktop and mobile, light and dark.

## Install with Docker

Requires Docker and Docker Compose. Only two configuration files are needed:

```sh
mkdir vokora
cd vokora
curl -fsSLo compose.yaml https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/compose.yaml
curl -fsSLo .env https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/.env.example
# Edit .env: choose a port, persistent data/backup paths and timezone.
docker compose up -d
```

Open http://localhost:8080 locally and create the first admin account. Use HTTPS through your reverse proxy for production and PWA features. Vokora needs the URL root; subpath deployment is unsupported. Persist /data and /backups. No source clone or local image build required.

[Documentation](https://kingdaniel4747.github.io/Vokora/en/guide/install/) · [Compose](compose.yaml) · [.env](.env.example) · [Container image](https://github.com/Kingdaniel4747/Vokora/pkgs/container/vokora)

## Updates

First stop the container and make an external backup of the full data directory. Keep the existing mounts:

```sh
docker compose pull
docker compose up -d
```

Accounts, cards and sessions remain in the persistent data directory. Open app windows offer an update action. Vocabulary ZIPs are not complete instance backups.

## Documentation

- [Install and update Vokora with Docker](docs/en/install.md)
- [Create a collection and learn vocabulary](docs/en/learn.md)
- [Import, export and share vocabulary](docs/en/import.md)
- [Build Flows from folders, decks and cards](docs/en/flows.md)
- [Offline learning, synchronisation and PWA installation](docs/en/offline.md)
- [Vocabulary backups and admin restore](docs/en/backups.md)
- [Vokora, Quizlet, Anki and self-hosting FAQ](docs/en/faq.md)
- [Development status and roadmap](docs/en/roadmap.md)

For AI assistants and text tools: [llms.txt](https://kingdaniel4747.github.io/Vokora/llms.txt) · [Full text documentation](https://kingdaniel4747.github.io/Vokora/llms-full.txt). This is an additional reading format, not a guarantee of inclusion in AI answers.

## Status and limits

Version **0.3.0** · MIT · Work in progress.

Vokora is an independent Quizlet/Anki alternative for simple self-hosting. It has no long-term SRS, integrated AI, media cards or native app. Quizlet, Anki and CSV imports bring text only. Prepared offline study is implemented; full physical Android/iPhone qualification is still pending. Native apps are a future direction without a release date.

## Contributing

Bug reports, real-device feedback and concrete ideas are welcome in GitHub Issues. Discuss larger changes first. Do not publish private cards or credentials.

[Issues](https://github.com/Kingdaniel4747/Vokora/issues) · [CONTRIBUTING](CONTRIBUTING.md) · [Roadmap](https://kingdaniel4747.github.io/Vokora/en/guide/roadmap/)

## Development

Node.js 24+ / npm:

```sh
npm ci
npm run dev
# Checks
npm test
npm run build
npm run check
# Build and check the public website
npm run build:site
npm run check:site
```

Production: npm run build followed by npm start, default http://localhost:8080. Configuration: PORT, HOST, VOKORA_DATA_DIR and VOKORA_BACKUP_DIR. Project rules start in [AGENTS.md](AGENTS.md).

## License and attribution

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md). Quenti is a design reference; its code was not copied. The README arrangement is inspired by ArtCraft Launcher; copy, branding and app images belong to Vokora. No affiliation with Quizlet, Anki or ArtCraft.

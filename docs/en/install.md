# Install and update Vokora with Docker

Vokora 0.3.0 · English

Self-hosting, HTTPS, persistent storage and safe updates.

## Requirements

Use your own computer or server with Docker and Docker Compose. Published Linux images support amd64 and arm64. Access the web app from a phone or desktop browser. There is no public Vokora account service and no default password.

## Install

Create a directory and download the two configuration files. You do not need to clone the source or build the image:

```sh
mkdir vokora
cd vokora
curl -fsSLo compose.yaml https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/compose.yaml
curl -fsSLo .env https://raw.githubusercontent.com/Kingdaniel4747/Vokora/main/.env.example
```

Edit .env. Defaults:

```dotenv
VOKORA_IMAGE=ghcr.io/kingdaniel4747/vokora:latest
VOKORA_PORT=8080
VOKORA_DATA_DIR=./data
VOKORA_BACKUP_DIR=./backups
VOKORA_TIMEZONE=Europe/Berlin
```

Choose persistent data and backup paths and an available port. Then start:

```sh
docker compose up -d
```

Open http://localhost:8080 locally or your server address. Create the first admin account on first launch. The admin creates additional private accounts in Settings. The app is available in English and German; switch the language under Settings → Appearance.

## HTTPS and your own URL

For production and offline/PWA features use HTTPS through a reverse proxy forwarding Host and X-Forwarded-Proto correctly. Serve Vokora at the URL root, such as https://learn.example.org/, not a subpath. Localhost is suitable for testing; plain HTTP on a LAN IP only supports online use.

## Persistent storage

- /data holds SQLite with accounts, cards, settings, Flows and sessions.
- /backups holds vocabulary ZIPs, not complete server backups.
- Keep both mounts when updating. Never run multiple Vokora processes against the same data directory.

## Update safely

Before updating, stop the container and make an external backup of the full data directory. Then use the same Compose project and mounts:

```sh
docker compose pull
docker compose up -d
```

Migrations preserve existing data. An older image refuses an unknown newer schema; rollback needs a matching data-directory backup. Open browser windows offer “Update verfügbar”. Close dialogs or leave Settings first; the update saves current input before switching and does not reload other tabs without asking.

## Troubleshooting

- Port in use: change VOKORA_PORT.
- Storage failures: check mount paths and container write permissions.
- Offline unavailable on a LAN URL: enable HTTPS.
- Old interface: use the available-update action; do not clear browser storage while local changes are pending.
- Read logs with docker compose logs --tail=100 vokora. Remove private details before sharing logs.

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

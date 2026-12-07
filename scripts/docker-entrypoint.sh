#!/bin/sh
set -eu
if [ "$(id -u)" = '0' ]; then
  mkdir -p "$VOKORA_DATA_DIR" "$VOKORA_BACKUP_DIR"
  chown node:node "$VOKORA_DATA_DIR" "$VOKORA_BACKUP_DIR"
  for database in "$VOKORA_DATA_DIR"/vokora.sqlite*; do
    if [ -f "$database" ]; then chown node:node "$database"; fi
  done
  exec su-exec node "$@"
fi
exec "$@"

#!/bin/sh
# Restore a backup.  Usage:  deploy/restore.sh backups/csc-2026-12-21-02-30-00.db backups/media-2026-12-21-02-30-00.tgz
# This REPLACES the current database and pictures. Make a fresh backup first if unsure.
set -e
cd "$(dirname "$0")/.."
DB="$1"; MEDIA="$2"
[ -f "$DB" ] || { echo "Database backup not found: $DB"; exit 1; }
docker compose stop app
docker compose run --rm --no-deps -v "$(pwd)/backups:/app/backups" --entrypoint sh app -c "
  rm -f /app/data/csc.db /app/data/csc.db-wal /app/data/csc.db-shm &&
  cp /app/$DB /app/data/csc.db &&
  if [ -n '$MEDIA' ]; then rm -rf /app/media/* && tar -xzf /app/$MEDIA -C /app/media; fi"
docker compose up -d app
echo "Restore finished."

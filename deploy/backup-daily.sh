#!/bin/sh
# Run this once a day from the server's cron. Example line (crontab -e):
#   30 2 * * * /opt/csc/deploy/backup-daily.sh >> /opt/csc/backups/backup.log 2>&1
# Change /opt/csc to the folder where you put the website.
cd "$(dirname "$0")/.." || exit 1
docker compose exec -T app node scripts/backup.mjs

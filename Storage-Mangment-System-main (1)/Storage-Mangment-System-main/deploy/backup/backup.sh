#!/usr/bin/env bash
set -euo pipefail

# Daily backup script for SQL Server (.bak) and uploaded invoice files volume.
# Intended to be scheduled via host cron (e.g. 03:00 UTC daily).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="${COMPOSE_FILE:-$SCRIPT_DIR/../customer-template/docker-compose.yml}"
ENV_FILE="$(dirname "$COMPOSE_FILE")/.env"
if [ -f "$ENV_FILE" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$ENV_FILE"
  set +a
fi

BACKUP_DIR="${BACKUP_DIR:-/var/backups/erp}"
DB_NAME="${DB_NAME:-ErpDb}"
SQL_BACKUP_RETENTION_DAYS="${SQL_BACKUP_RETENTION_DAYS:-30}"
FILES_BACKUP_RETENTION_DAYS="${FILES_BACKUP_RETENTION_DAYS:-30}"

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DB_BACKUP_DIR="$BACKUP_DIR/db"
FILES_BACKUP_DIR="$BACKUP_DIR/files"
SQL_BAK_CONTAINER_PATH="/var/opt/mssql/backup/${DB_NAME}_${TIMESTAMP}.bak"
SQL_BAK_HOST_PATH="$DB_BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.bak"
FILES_ARCHIVE_NAME="${TIMESTAMP}_invoices.tar.gz"

mkdir -p "$DB_BACKUP_DIR" "$FILES_BACKUP_DIR"

echo "[$TIMESTAMP] Starting SQL Server backup for database '$DB_NAME'..."
docker compose -f "$COMPOSE_FILE" exec -T sqlserver \
  bash -lc "/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P \"\$(cat /run/secrets/sql_sa_password)\" -C -b -Q \"BACKUP DATABASE [$DB_NAME] TO DISK = N'$SQL_BAK_CONTAINER_PATH' WITH FORMAT, INIT, COMPRESSION, STATS = 10\""

# Copy .bak out of the sqlserver container to host backup storage
SQL_CONTAINER_ID="$(docker compose -f "$COMPOSE_FILE" ps -q sqlserver)"
docker cp "${SQL_CONTAINER_ID}:${SQL_BAK_CONTAINER_PATH}" "$SQL_BAK_HOST_PATH"
docker compose -f "$COMPOSE_FILE" exec -T sqlserver rm -f "$SQL_BAK_CONTAINER_PATH"

echo "[$TIMESTAMP] Archiving invoice_files volume..."
PROJECT_NAME="$(docker compose -f "$COMPOSE_FILE" config | awk '/^name:/{print $2; exit}')"
FULL_INVOICE_VOLUME="${PROJECT_NAME}_invoice_files"

docker run --rm \
  -v "${FULL_INVOICE_VOLUME}:/source:ro" \
  -v "${FILES_BACKUP_DIR}:/backup" \
  alpine:3.21 \
  tar -czf "/backup/${FILES_ARCHIVE_NAME}" -C /source .

echo "[$TIMESTAMP] Applying retention policy (DB: ${SQL_BACKUP_RETENTION_DAYS}d, Files: ${FILES_BACKUP_RETENTION_DAYS}d)..."
find "$DB_BACKUP_DIR" -type f -name "*.bak" -mtime +"$SQL_BACKUP_RETENTION_DAYS" -delete
find "$FILES_BACKUP_DIR" -type f -name "*.tar.gz" -mtime +"$FILES_BACKUP_RETENTION_DAYS" -delete

# Optional off-server sync hook (configure rclone/rsync destination outside Git):
# rclone sync "$BACKUP_DIR" remote:erp-backups/"${CUSTOMER_SLUG:-default}"

echo "[$TIMESTAMP] Backup completed: $SQL_BAK_HOST_PATH and $FILES_BACKUP_DIR/$FILES_ARCHIVE_NAME"

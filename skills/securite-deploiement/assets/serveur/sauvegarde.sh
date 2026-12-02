#!/usr/bin/env bash
# Sauvegarde quotidienne d'un serveur Docker, chiffrée avec age et envoyée sur un stockage S3.
# À adapter : la liste de ce qu'on sauvegarde (section CONTENU) et les variables ci-dessous.
# Seule la clé PUBLIQUE age est sur le serveur (destinataire.pub) ; la clé privée reste sur le poste de l'administrateur,
# copiée dans son gestionnaire de mots de passe.
# Cron conseillé : 30 2 * * * root /root/sauvegarde/sauvegarde.sh >> /var/log/sauvegarde-serveur.log 2>&1
set -euo pipefail
cd "$(dirname "$0")"

# Accès S3 (Cloudflare R2, Backblaze B2, Scaleway, AWS…), lus dans un fichier .env en droits 600.
ENV_FILE="${ENV_FILE:-/root/app/.env}"
val() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2- | sed -E "s/^[\"\x27]|[\"\x27]$//g"; }
export RCLONE_CONFIG_S3_TYPE=s3 RCLONE_CONFIG_S3_PROVIDER=Other
export RCLONE_CONFIG_S3_ENDPOINT="$(val S3_ENDPOINT)" RCLONE_CONFIG_S3_REGION="$(val S3_REGION)"
export RCLONE_CONFIG_S3_ACCESS_KEY_ID="$(val S3_ACCESS_KEY_ID)" RCLONE_CONFIG_S3_SECRET_ACCESS_KEY="$(val S3_SECRET_ACCESS_KEY)"
export RCLONE_CONFIG_S3_FORCE_PATH_STYLE=true
DEST="s3:${S3_BUCKET:-mon-bucket}/backups/serveur"
TS=$(date -u +%Y-%m-%dT%H%MZ)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/c"

# CONTENU : une ligne par élément à sauvegarder.
tar -C /root/app -czf "$T/c/app-data.tgz" data .env
docker exec app-db-1 pg_dump -U app -d app --no-owner | gzip > "$T/c/db.sql.gz"
tar -C /root -czf "$T/c/configs.tgz" app/docker-compose.yml 2>/dev/null || true

tar -C "$T/c" -cf - . | age -R destinataire.pub > "$T/serveur-$TS.tar.age"
rclone copyto "$T/serveur-$TS.tar.age" "$DEST/serveur-$TS.tar.age" --s3-no-check-bucket
rclone delete "$DEST" --min-age 30d --s3-no-check-bucket || true
echo "$(date -u +%FT%TZ) OK serveur-$TS.tar.age $(stat -c %s "$T/serveur-$TS.tar.age") octets"

#!/usr/bin/env bash
# Copie les skills dans ~/.claude/skills/ (ou dans le dossier donné en argument, par exemple .claude/skills d'un projet).
# Une skill déjà présente est sauvegardée en <nom>.bak-<date> avant d'être remplacée.
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)/skills"
DEST="${1:-$HOME/.claude/skills}"
mkdir -p "$DEST"
for d in "$SRC"/*/; do
  name="$(basename "$d")"
  if [ -e "$DEST/$name" ]; then
    mv "$DEST/$name" "$DEST/$name.bak-$(date +%Y%m%d-%H%M%S)"
    echo "Ancienne version de $name sauvegardée."
  fi
  cp -R "$d" "$DEST/$name"
  echo "Installée : $name"
done
echo "Terminé. Redémarrez Claude Code, puis tapez /creation-site pour commencer."

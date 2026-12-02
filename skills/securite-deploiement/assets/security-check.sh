#!/usr/bin/env bash
# Contrôle sécurité BLOQUANT, à lancer avant chaque mise en production (et en CI : .github/workflows/security.yml).
#   1. Secrets : tout l'historique git et les fichiers suivis (gitleaks). Faux positifs justifiés dans .gitleaksignore.
#   2. SAST : règles OWASP Top 10, Next.js, React, TypeScript, secrets, Dockerfile (semgrep), gravité ERROR bloquante.
#   3. Dépendances : base OSV (Google), toute vulnérabilité connue bloque, sauf dérogation écrite dans osv-scanner.toml.
# Sortie 0 = rien de bloquant. Sortie 1 = déploiement à refuser. Sortie 2 = outil manquant (brew install gitleaks semgrep osv-scanner).
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
for t in gitleaks semgrep osv-scanner; do command -v "$t" >/dev/null || { echo "Outil manquant : $t"; exit 2; }; done
fail=0
echo "== 1/3 Secrets (historique git complet)"
gitleaks git . --redact --no-banner --log-level warn || fail=1
echo "== 2/3 Analyse statique (SAST)"
semgrep scan --metrics=off --quiet --error --severity ERROR \
  --config p/owasp-top-ten --config p/typescript --config p/nextjs --config p/react --config p/secrets --config p/dockerfile \
  --exclude node_modules --exclude .next --exclude data --exclude work --exclude reference --exclude tests --exclude public || fail=1
echo "== 3/3 Dépendances (OSV)"
LOCK=$(ls pnpm-lock.yaml package-lock.json 2>/dev/null | head -1)
osv-scanner scan source --lockfile "$LOCK" $( [ -f osv-scanner.toml ] && echo --config osv-scanner.toml ) || fail=1
if [ $fail -ne 0 ]; then echo; echo "BLOQUÉ : corriger, ou documenter une dérogation (voir docs/security/SECURITY.md)."; exit 1; fi
echo; echo "OK : aucun secret, aucune faille SAST bloquante, aucune dépendance vulnérable connue."

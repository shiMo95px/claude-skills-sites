# Politique de sécurité

S'applique à : `<nom du projet>` (dépôt `<dépôt>`), en ligne sur `<domaine>`.
Responsable : `<nom>`, `<adresse e-mail de sécurité>`.

## 1. Signaler une vulnérabilité

Écrire à `<adresse e-mail de sécurité>` avec l'objet « Sécurité », sans publier le détail. Réponse sous 72 h.
Merci de ne pas tester la production de manière intrusive : un environnement de test peut être fourni.

## 2. Règles de développement

1. **Aucun secret dans Git.** Les clés vont dans `.env.local` (exclu), chez l'hébergeur, dans le `.env` du serveur (droits 600) ou dans les secrets GitHub. Une clé exposée est révoquée immédiatement (voir `SECURITY_RUNBOOK.md`).
2. **Toute entrée est hostile** : formulaires, contenus tiers, e-mails reçus, réponses des modèles d'IA. Validation côté serveur (zod), échappement à l'affichage.
3. **Toute server action, page ou route `/api` privée vérifie la session elle-même** (`requireSession`, `requirePageSession`, `sessionDenied`). Le proxy ou le middleware n'est qu'une première barrière.
4. **IA** : fournisseurs appelés avec `data_collection: deny` ; aucune action irréversible ou payante sans validation humaine ; sorties validées ; un plafond de dépense par clé.
5. **Dépendances** : lockfile obligatoire ; nouvelle dépendance seulement si elle est maintenue, connue et vérifiée ; actions GitHub figées par empreinte SHA.
6. **Moindre privilège** : conteneurs non-root, `cap_drop: ALL`, `no-new-privileges`, jetons GitHub en lecture seule par défaut.

## 3. Contrôle avant mise en production

`./scripts/security-check.sh` doit passer : secrets, SAST, dépendances.
Une dérogation n'est possible qu'avec une raison écrite et datée (`osv-scanner.toml` pour une dépendance, `docs/security/derogations.log` pour un déploiement).
La même vérification tourne en CI à chaque push et chaque jour (`.github/workflows/security.yml`).

## 4. Durcissement attendu du serveur (si serveur)

- SSH : `PasswordAuthentication no`, `PermitRootLogin prohibit-password`, `KbdInteractiveAuthentication no`, `X11Forwarding no`, `MaxAuthTries 3`.
- Pare-feu : tout refuser en entrée sauf 22, 80, 443. Les ports Docker publiés contournent ufw : n'en publier aucun sauf celui du proxy.
- fail2ban (prison `sshd`), mises à jour automatiques, redémarrage quand le noyau l'exige.
- Sauvegardes chiffrées, hors du serveur, restauration testée chaque trimestre.

## 5. Documents

| Document | Contenu |
|---|---|
| `docs/security/SECURITY_AUDIT.md` | Rapport d'audit, preuves, registre des vulnérabilités |
| `docs/security/THREAT_MODEL.md` | Architecture, biens, menaces |
| `docs/security/SECURITY_TESTS.md` | Couverture des tests et comment les rejouer |
| `docs/security/SECURITY_RUNBOOK.md` | Que faire en cas d'incident |
| `docs/security/ASVS_L2.md` | Matrice OWASP ASVS 5.0 niveau 2 |

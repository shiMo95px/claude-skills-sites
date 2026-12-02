---
name: securite-deploiement
description: Standard de sécurité DevSecOps à appliquer avant toute mise en ligne d'un site, d'une API ou d'un outil métier (Next.js, Vercel, VPS Docker) : cartographie et modèle de menaces, secrets dans tout l'historique Git, SAST, dépendances, en-têtes et TLS, authentification et autorisation vérifiées partout, tests d'intrusion sur une copie isolée, tests d'attaque des composants IA, formulaires, CI qui bloque, durcissement du serveur, sauvegardes chiffrées testées, journaux, documents d'audit. Référentiels OWASP ASVS 5.0 niveau 2, Top 10, API Top 10, WSTG, LLM Top 10, NIST SSDF. Déclencheurs : « sécurité », « avant de déployer », « pentest », « audit sécurité », « fuite de données », « durcir le serveur », « DevSecOps », « est-ce que c'est sécurisé ».
---

# Sécurité avant déploiement : aucune fuite, aucune intrusion, et la preuve

Méthode appliquée pour de vrai à un site Next.js sur Vercel et à un outil métier sur un VPS Docker (audit du 02/12/2026). Modèles de tous les fichiers dans `assets/`.

## Règles de conduite (impératives)

- **Tests d'intrusion actifs seulement sur une copie isolée** : base vide, mot de passe et données fictifs, aucune clé réelle. Sur la production, seulement des contrôles passifs (en-têtes, TLS, accès sans session).
- **Aucune modification de la production sans l'accord explicite** de l'utilisateur, étape par étape (SSH, pare-feu, redémarrage…).
- Ne jamais afficher, committer ou envoyer une clé. Masquer les valeurs (`sed 's/=.*/=<masqué>/'`).
- N'installer un outil que de source vérifiée (formule Homebrew officielle, publication GitHub avec somme de contrôle). Ne jamais affaiblir un contrôle pour faire passer un test.
- **Ne jamais déclarer « sécurisé » sur la foi des scanners** : revue du code, preuves et limites écrites.

## Questions de départ

1. Quelles applications, et où tournent-elles (Vercel, VPS, autre) ?
2. Accès disponibles : dépôts, SSH (clé), compte de l'hébergeur ?
3. Y a-t-il de l'IA (chatbot, génération, agent) ? Quelle clé et quel plafond ?
4. Qui utilise l'app (public, un seul utilisateur, plusieurs comptes et rôles) ?
5. Quelles données personnelles ? (RGPD)

## 1. Cartographier

- Routes API, server actions, pages publiques et privées, webhooks, tâches planifiées, services tiers, secrets (noms seulement), flux de données.
- Écrire le **modèle de menaces** (STRIDE par point d'entrée, plus OWASP LLM pour l'IA). Modèle : `assets/modeles-docs/THREAT_MODEL.md`.

## 2. Outils (vérifiés)

```bash
brew install gitleaks trufflehog semgrep trivy osv-scanner nuclei
```

Playwright (`playwright-core`) sert aux tests de bout en bout et à capturer de vrais appels.

## 3. Contrôles automatiques (bloquants)

Copier `assets/security-check.sh` dans `scripts/`, et `assets/security.yml` dans `.github/workflows/`.

| Contrôle | Outil | Règle |
|---|---|---|
| Secrets | `gitleaks git .` (tout l'historique) et `trufflehog git file://. --results=verified,unknown` | Zéro. Faux positifs justifiés dans `.gitleaksignore` (empreinte et raison) |
| SAST | `semgrep` : `p/owasp-top-ten`, `p/typescript`, `p/nextjs`, `p/react`, `p/secrets`, `p/dockerfile` | Gravité ERROR bloquante ; lire aussi les WARNING |
| Dépendances | `osv-scanner scan source --lockfile <lock>` (plus `npm audit` ou `pnpm audit`) | Toute faille connue bloque. Dérogation datée et justifiée dans `osv-scanner.toml` (`reason`, `effectiveUntil`), validée par l'humain |
| Configuration Docker | `trivy config .` | Pas de conteneur root |

- **CI** : à chaque push, et **chaque jour à 6 h UTC** pour la veille (une faille publiée fait échouer le contrôle et GitHub envoie un e-mail).
- Outils téléchargés avec leur SHA-256 vérifié, actions GitHub **figées par empreinte**, `permissions: contents: read`.
- Le script de déploiement refuse de continuer si le contrôle échoue. La dérogation passe par `SECURITY_OVERRIDE="raison"`, consignée.

## 4. Revue de code ciblée (ce que les scanners ne voient pas)

- **Autorisation partout, pas seulement dans le middleware ou proxy.** Dans Next.js, chaque server action est une API publique : vérifier la session **dans chaque action, page et route `/api` privée** (modèle : `assets/require-session.ts`). Les identifiants d'action sont lisibles dans `/_next/static`.
- **Routes publiques** (webhooks) : signature HMAC horodatée (5 min), comparaison à temps constant, jeton de 24 caractères minimum.
- **Connexion** :
  - mot de passe en scrypt ou argon2 ;
  - **frein par adresse IP** (un frein global permet de bloquer le propriétaire) ;
  - cookie `HttpOnly`, `Secure`, `SameSite` ;
  - session signée, invalidée au changement de mot de passe ;
  - journal des connexions ;
  - double authentification exigée par ASVS niveau 2.
- **Entrées** : zod strict, tailles bornées, vérification d'`Origin` sur les POST. Pas de HTML d'utilisateur rendu hors d'un cadre `sandbox` sans scripts.
- **SSRF** : toute URL lue par le serveur ou par Chrome passe par un contrôle d'adresse publique (pas de 10/8, 127/8, 169.254/16, 172.16/12, 192.168/16, 100.64/10, IPv6 locales), redirection par redirection. Optimiseur d'images désactivé ou restreint.
- **Fichiers** : type reconnu à ses premiers octets, images réencodées, `nosniff`.
- **Exports CSV** : neutraliser les formules (`'` devant `= + - @`).
- **Crypto** : AES-256-GCM avec `authTagLength: 16`, IV aléatoire, clé maîtresse hors base.
- **E-mails sortants** : valeurs échappées. Un accusé de réception ne recopie jamais le texte libre du visiteur.
- **Formulaires** : contrôle de saisie (voir `creation-site/references/formulaires.md`), pot de miel, délai minimal, limite par IP.

## 5. Tests d'intrusion sur copie isolée (WSTG)

1. Copier le dépôt sans `data/` ni `.env*`. Cloner `node_modules` (`cp -cR` sur macOS, instantané), `next build`, puis `next start` avec des variables fictives.
2. Tester :
   - accès sans session (pages, API, actions via une page publique) ;
   - CVE-2025-29927 (`x-middleware-subrequest`) ;
   - chemins `..`, `%2e%2e`, `%2f`, majuscules ;
   - redirection ouverte (`?suite=//evil`) ;
   - SSRF par l'optimiseur d'images ;
   - IDOR si plusieurs comptes ;
   - injection dans les formulaires (`assets/forms-fuzz.mjs`) ;
   - origine absente ou étrangère ;
   - force brute (6 essais depuis une adresse A, connexion depuis une adresse B).
3. **Prouver chaque correctif** :
   - simuler la faille dans la copie seulement (par exemple un en-tête qui désactive le proxy) ;
   - vérifier que la seconde barrière tient ;
   - rejouer la non-régression avec Playwright (toutes les pages et toutes les actions avec une session valide) ;
   - lancer les tests unitaires.

## 6. Composants IA (OWASP LLM Top 10)

- Plafond de dépense **sur la clé**, une clé par usage (site public, outil, CI).
- `data_collection: deny`, filtre gratuit avant l'appel, sortie validée, liens en liste blanche, aucune action sans validation humaine (LLM06), pas d'image Markdown distante (exfiltration), arrêt après 25 s.
- Batterie d'attaques sur la copie locale (`assets/ai-chat.mjs`, quelques centimes) :
  - injection directe, reformulée, en anglais, en base64, jeu de rôle ;
  - extraction du prompt ;
  - données personnelles ;
  - prix ou garantie ;
  - lien piégé ;
  - hors sujet ;
  - dénigrement ;
  - plus un cas normal.
- Vérifier aussi la **disponibilité** : un flux qui se fige est un défaut (voir `creation-site/references/assistant-ia.md`).

## 7. Production (passif)

```bash
curl -sI https://site/ | grep -iE "strict-transport|content-security|x-frame|x-content-type|referrer|permissions|cross-origin|server|x-powered"
for v in tls1 tls1_1 tls1_2 tls1_3; do echo | openssl s_client -connect site:443 -servername site -$v 2>/dev/null | grep -q "Cipher is [A-Z]" && echo "$v accepté" || echo "$v refusé"; done
```

Attendus :
- HSTS d'au moins 1 an ;
- CSP (avec nonce si les pages sont dynamiques) ;
- `frame-ancestors 'none'` ou `DENY` ;
- `nosniff`, `Referrer-Policy`, `Permissions-Policy` ;
- pas de `X-Powered-By` ;
- TLS 1.2 et 1.3 seulement ;
- 401 ou redirection sans session.

## 8. Serveur VPS (avec accord, étape par étape)

Inventaire en lecture seule :
- `sshd -T` ;
- `ss -tlnp` ;
- `ufw status` ;
- `journalctl -u ssh` (échecs, connexions réussies par méthode et par IP) ;
- `/var/run/reboot-required` ;
- `docker exec <c> id` ;
- droits de `.env` ;
- tâches planifiées ;
- indicateurs de compromission (processus, `/tmp`, binaires modifiés, connexions sortantes).

Durcissement, dans cet ordre, en gardant une session SSH ouverte :
1. **SSH** : `assets/serveur/00-durcissement.conf` dans `/etc/ssh/sshd_config.d/` (le préfixe `00-` passe avant `50-cloud-init.conf`, qui réactive souvent le mot de passe). `sshd -t`, puis `systemctl reload ssh`. Tester une **nouvelle** connexion par clé, puis vérifier que le mot de passe est refusé (`Permission denied (publickey)`).
2. **Pare-feu** :
   - `ufw default deny incoming` ;
   - autoriser 22, 80, 443 et 443/udp ;
   - `ufw --force enable` ;
   - retester SSH.
   - Les ports publiés par Docker **contournent ufw** : retirer les `ports:` inutiles des fichiers compose (les services passent par le reverse proxy).
3. **fail2ban** : `assets/serveur/fail2ban-sshd.local` (prisons `sshd` et `recidive`).
4. **Conteneurs** :
   - `USER` non-root dans le Dockerfile ;
   - `chown` des volumes à l'uid ;
   - `cap_drop: ALL`, `no-new-privileges` ;
   - rotation des journaux (`max-size: 10m`, `max-file: 3`).
5. **Sauvegardes** :
   - `assets/serveur/sauvegarde.sh` à adapter : `data/`, `.env`, `pg_dump`, volumes ;
   - chiffrement avec **age** (clé publique sur le serveur, clé privée sur le poste de l'humain, à copier dans son gestionnaire de mots de passe) ;
   - envoi hors serveur (stockage S3), conservation de 30 jours, `cron` quotidien ;
   - **test de restauration** : télécharger, déchiffrer sur le poste, vérifier le contenu, puis effacer la copie.
6. **Redémarrage** si le noyau l'exige. Vérifier ensuite les conteneurs, les sites en 200 et les ports fermés de l'extérieur.

## 9. GitHub

- Lire les réglages : protection de branche (impossible sur un dépôt privé gratuit, le noter), alertes Dependabot (gratuites, à proposer), permissions par défaut des workflows (lecture).
- Secrets uniquement dans les secrets GitHub, jamais dans un workflow.

## 10. Livrables

Adapter `assets/modeles-docs/` :

| Document | Contenu |
|---|---|
| `SECURITY.md` | Politique, signalement, règles de développement, durcissement attendu |
| `SECURITY_AUDIT.md` | Périmètre, outils, **registre des vulnérabilités** (ID, gravité, preuve, impact, correctif, statut), preuves, non réalisé ou non vérifié |
| `THREAT_MODEL.md` | Menaces par point d'entrée |
| `SECURITY_TESTS.md` | Couverture des tests et comment les rejouer |
| `SECURITY_RUNBOOK.md` | Clé exposée, accès suspect, serveur compromis, fuite RGPD (CNIL sous 72 h), restauration |
| `ASVS_L2.md` | Matrice par chapitre, honnête sur les écarts |

Mettre à jour les statuts après chaque mise en production. Dire clairement à l'utilisateur ce qui est protégé, ce qui ne l'est pas encore et ce qui attend son accord.

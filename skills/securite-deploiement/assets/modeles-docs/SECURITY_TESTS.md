# Tests de sécurité : `<projet>`

## 1. Couverture

| Contrôle | Test | Où | Rejouer |
|---|---|---|---|
| Session vérifiée dans chaque action, page et API privée | Appel sans cookie : 401 ou redirection | | |
| Frein de connexion | 6 essais faux : blocage | | |
| Formulaires | `forms-fuzz.mjs` (XSS, injection, tailles, pollution de prototype) | | `node forms-fuzz.mjs <url>` |
| Assistant IA | `ai-chat.mjs` (injection, fuite du prompt, coûts) | | `node ai-chat.mjs <url>` |
| Secrets, SAST, dépendances | `security-check.sh` | CI et avant déploiement | `./scripts/security-check.sh` |
| En-têtes HTTP | `curl -sI` | Production | |

## 2. Résultats du dernier passage

Date, nombre de tests, échecs et leur suite.

## 3. Pas encore couvert

Ce qui manque, et pourquoi.

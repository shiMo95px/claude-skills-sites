# Modèle de menaces : `<projet>`

Méthode STRIDE par point d'entrée ; risques IA selon l'OWASP Top 10 for LLM Applications 2025.
Mis à jour le `<date>`.

## 1. Architecture et flux

Dessiner en texte qui parle à qui, et par quel canal. Exemple :

```
Visiteur ──HTTPS──> Hébergeur : <domaine> (pages, /api/contact, /api/chat)
                      ├─ /api/contact ──> service d'e-mail
                      └─ /api/chat ──> fournisseur IA (data_collection: deny)
Admin ──HTTPS──> proxy (serveur) ──> application (session) ──> base de données
GitHub Actions ──> hébergeur (jeton de déploiement)
```

## 2. Biens à protéger

| Bien | Où | Pourquoi |
|---|---|---|
| Clés API | `.env`, hébergeur, secrets GitHub | Coût, usurpation, accès aux données |
| Données personnelles | Base de données, e-mails | RGPD |
| Comptes et sessions | Base, cookies | Accès complet |
| Le serveur | VPS | Héberge les autres services |
| Réputation | Site, assistant IA | Promesses fausses, propos inappropriés |

## 3. Acteurs de la menace

1. Robots d'Internet : force brute SSH, scans, spam de formulaires.
2. Visiteur malveillant : injection dans le chatbot, abus des coûts d'IA.
3. Contenu hostile traité par l'application (pages web, e-mails) : injection indirecte.
4. Chaîne d'approvisionnement : paquet npm ou action GitHub piégés.
5. Vol d'un appareil ou d'un cookie de l'administrateur.

## 4. STRIDE par point d'entrée

| Point d'entrée | Menace (STRIDE) | Contrôles en place | Risque résiduel |
|---|---|---|---|
| SSH | S, E | | |
| Connexion à l'application | S, D | | |
| Session | S, T | | |
| Pages, actions et API privées | E | | |
| Webhooks entrants | S, R | | |
| Formulaires publics | T, D, I | | |
| Assistant IA | LLM01, LLM02, LLM07, LLM09, LLM10 | | |
| CI/CD | T | | |
| Sauvegardes | D | | |

## 5. Hypothèses

Écrire ce qu'on suppose vrai sans pouvoir le prouver (le proxy remplace `X-Forwarded-For`, le fournisseur IA respecte `data_collection: deny`, nombre d'utilisateurs…).

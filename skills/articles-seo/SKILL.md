---
name: articles-seo
description: Rédiger des articles et guides SEO qui se positionnent, à la main ou en publication automatique. Choix du mot-clé dans un calendrier mesuré, analyse des concurrents du top 10 Google (longueur, plan, questions, ce qui manque), sources officielles vérifiées mot pour mot, rédaction en rôles séparés (recherche, plan, rédaction, relectures), vérificateur en code bloquant, cadence prudente, publication par GitHub Action et indexation. Déclencheurs : « article », « guide », « blog », « article SEO », « publie automatiquement », « calendrier éditorial », « combien de mots », « analyse des concurrents ».
---

# Articles SEO : un article vérifié, ou rien

Règle d'or (méthode writers-room) : **un modèle ne valide jamais lui-même ce qui se compte.** Un script décide. Après 3 passes de correction ratées, l'article n'est pas publié et la raison est notée.

À charger avec : `seo-mots-cles-silos` (choix et placement des mots-clés), `redaction-naturelle` (voix), `treg-donnees` (SERP et volumes).

## Prérequis

- Treg, pour le top 10 Google et les volumes.
- OpenRouter, si la rédaction est automatique : une clé dédiée avec un plafond.
- Search Console, pour l'indexation.
- Le site doit avoir un **gabarit d'article unique** : H1, réponse directe, sommaire, sections, FAQ, sources, auteur et date, encadré vers la page de service, données structurées `Article` et `BreadcrumbList`. Pas de mise en page improvisée.

## 1. Le calendrier (`content/guides/calendrier.json`)

Chaque entrée contient :
- le mot-clé, le volume, la KD ;
- la page de service qu'il soutient ;
- l'intention ;
- le statut : `prévu`, `publié` (avec `slug` et date) ou `bloqué` (avec `reason`).

Choisir des mots-clés :
- informationnels (« relance facture impayée », « n8n vs Make ») ;
- KD de 30 ou moins de préférence ;
- liés à une offre ;
- **jamais le mot-clé principal d'une page existante**, ni celui d'un autre article.

## 2. Analyser les concurrents (avant tout plan)

1. Top 10 Google France via Treg (`dataforseo.google.serp.organic`, `location_code` 2250, `language_code` `fr`, `depth` 10, plafond de 0,01 $). Noter :
   - le type de pages qui gagnent (guide, modèle, comparatif, outil) : l'article prend cette forme ;
   - les sous-sujets (recherches associées, « refinement chips ») ;
   - les « Autres questions posées ».
2. Lire les **3 premiers résultats qui ne sont pas des forums** :
   - nombre de mots, nombre d'intertitres ;
   - présence d'une FAQ, d'un tableau, d'un modèle à copier, d'images ;
   - **ce qui manque** : cas réel, chiffre officiel, modèle prêt à l'emploi, étape oubliée.
3. L'article reprend la **moyenne de ce qui marche** et **ajoute ce qui manque**. C'est le gain d'information.

## 3. Les sources

- Sources **primaires et officielles** seulement : service-public.fr, legifrance, URSSAF, INSEE, Banque de France, CNIL, documentation officielle des outils.
- Télécharger chaque source, et vérifier que **chaque chiffre retenu y figure mot pour mot**. Une page qui refuse les robots (403) est écartée, car le vérificateur ne pourrait pas la relire.
- Les exemples chiffrés fictifs sont interdits : on laisse des blancs à remplir (« [montant] », « [date] »).
- Les cas clients ne sont cités que s'ils existent réellement, avec leurs vrais chiffres.

## 4. Rédiger en rôles séparés

Chaque rôle est un sous-agent avec son propre contexte et une seule mission :

| Rôle | Livre |
|---|---|
| Recherche | Faits sourcés, questions, angle manquant |
| Plan | 4 à 9 H2 calqués sur l'intention, dont les sous-sujets de Google ; grappe de 4 à 6 secondaires |
| Rédaction | L'article au format du site |
| Style | Voix, aucun tic d'IA (`redaction-naturelle`) |
| Lisibilité | Compréhensible par le lecteur cible, jargon expliqué |
| Sens | Chaque affirmation correspond à sa source |
| Liens | Ancres descriptives et variées, liens utiles |

Repères de l'article :
- **Réponse directe** de 40 à 60 mots en haut, mot-clé compris.
- **1 200 à 2 500 mots** selon le top 3 (un repère, pas un objectif).
- **4 à 8 questions de FAQ**, dont celles de Google.
- **3 à 5 liens internes**, dont la page de service obligatoire, et **1 à 3 liens externes**, tous présents dans les sources.
- Title de 60 caractères au plus, description de 110 à 165.
- Mot-clé dans le title, le H1 et les 100 premiers mots ; densité sous 2 %.
- Prose d'abord, peu de listes, vouvoiement, aucun émoji ni tiret cadratin.

## 5. Vérifier (bloquant)

Le vérificateur contrôle :
- la structure ;
- les longueurs ;
- la place du mot-clé et la densité ;
- le nombre de H2, de questions et de liens ;
- les phrases bannies ;
- le mot-clé jamais déjà utilisé ;
- **chaque chiffre de l'article, retrouvé dans une source téléchargée**.

S'il échoue, renvoyer chaque erreur au rôle concerné, corriger et relancer. 3 passes au plus, puis statut `bloqué` avec la raison.

## 6. Publier

- **Cadence : 2 articles par semaine au plus** (par exemple mardi et vendredi), jamais une vague d'un coup.
- `next build` doit passer. Commit sur `main`, déploiement, puis signal à Bing (IndexNow).
- La page de service affiche automatiquement les « Guides liés », pour que chaque article reçoive des liens entrants sans retoucher les autres pages.
- Rappeler à l'utilisateur de **demander l'indexation** de l'URL dans la Search Console : ce n'est pas automatisable pour un article.
- Un retour de l'utilisateur sur un article va, daté, dans `feedback.md`. Après 3 retours identiques, il devient une règle du fichier de configuration (décision humaine).

## 7. Mode automatique (implémentation de référence)

`assets/implementation/` contient un système qui tourne en production, pour environ 0,07 $ par article :

| Fichier | Rôle |
|---|---|
| `guide-auto.mjs` | Toute la chaîne : DeepSeek via OpenRouter, recherche web, sources téléchargées, faits cités mot pour mot, budget plafonné (`GUIDE_BUDGET_USD`), modèle de secours. Il écrit `RESULT={"status":"published"\|"blocked"\|"skipped"}` |
| `check-guide.mjs` | Le vérificateur bloquant |
| `config.example.json` | Voix, phrases bannies, limites, cadence, domaines de sources acceptés |
| `types.ts` et `exemple-article.json` | Le format d'un article (JSON) |
| `guide-auto.yml` | GitHub Action du mardi et du vendredi : écrire, vérifier, construire, committer, déployer sur Vercel, IndexNow. Actions figées par empreinte, voir `securite-deploiement` |
| `indexnow.mjs` | Signal à Bing |

Pour l'adapter à un autre site, il faut :
1. le gabarit d'article ;
2. une copie de la configuration (voix, domaines de sources du secteur) ;
3. le calendrier ;
4. les secrets GitHub `OPENROUTER_API_KEY` et `VERCEL_TOKEN` ;
5. un essai avec `--dry <dossier>` avant d'activer la tâche planifiée.

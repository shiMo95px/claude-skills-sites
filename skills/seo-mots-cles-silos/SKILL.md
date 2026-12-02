---
name: seo-mots-cles-silos
description: Stratégie SEO d'un site dès sa conception ou avant une refonte. Recherche de mots-clés précise et adaptée au projet (volumes et difficulté mesurés via Treg, intention vérifiée sur la page de résultats Google), silos et maillage interne, un mot-clé principal par page et 5 à 8 secondaires, title, H1, méta-description et premiers mots aux bonnes longueurs, données structurées, contrôle automatique, indexation et suivi. Déclencheurs : « mots-clés », « silo », « SEO du site », « title », « meta description », « H1 », « est-ce que Google va comprendre », « cannibalisation », « maillage ».
---

# SEO : mots-clés mesurés, silos clairs, pages que Google comprend

Règle d'or : **un mot-clé se mesure, il ne se devine pas.** Une page ne se crée pas sans son mot-clé principal mesuré et son intention vérifiée.

## Prérequis

- **Treg** (connecteur MCP ou CLI `treg`), pour les volumes, la difficulté et les résultats Google. Voir `treg-donnees`. Lire le prix avec `catalog_get` avant chaque appel.
- **Search Console**, avec une propriété « Domaine », pour l'indexation et les positions réelles.
- **Skills claude-seo** déjà installées (github.com/AgriciDaniel/claude-seo) :
  - `seo-cluster` : grappes de mots-clés ;
  - `seo-page` et `seo-content` : une page, E-E-A-T ;
  - `seo-schema` : données structurées ;
  - `seo-technical` : exploration, vitesse ;
  - `seo-local` : fiche Google, NAP ;
  - `seo-geo` : visibilité dans les IA ;
  - `seo-sitemap` ;
  - `seo-content-brief` : brief d'article.
- Sources des règles ci-dessous : `references/sources.md`.

## 1. Définir l'entité et l'angle

En une phrase : qui (personne ou entreprise), quoi (offre), pour qui, où.

L'**angle propre**, ce que les concurrents n'ont pas : cas réels, chiffres mesurés, vécu, outils maison. Google appelle cela le gain d'information. C'est ce qui permet de passer devant des pages plus anciennes.

## 2. Construire la liste de départ (60 à 150 idées)

- Croiser **offre × métier client × ville ou zone × intention** : « création site internet artisan », « plombier site internet », « agence automatisation Paris ».
- Élargir avec les outils d'idées (via Treg : suggestions et idées de mots-clés DataForSEO ou Serpstat), les questions « Autres questions posées », l'autocomplétion, les recherches associées.
- Ajouter les mots du client : comment ses propres clients décrivent le besoin au téléphone.
- Jeter tout de suite les mots-clés hors cible : marque d'un concurrent, emploi (« consultant ia salaire »), gratuit à faire soi-même quand on vend un service.

## 3. Mesurer (France : `location_code` 2250, langue `fr`)

- **Volume mensuel** :
  - volume Google Ads (DataForSEO) ;
  - recoupement avec SE Ranking (`seranking.google.keywords.volume`, requête `{"source":"fr"}`).
  - Garder les deux colonnes : les écarts sont normaux, et la tendance compte plus que le chiffre exact.
- **Difficulté** (KD) : DataForSEO Labs, ou SE Ranking.
  - Page neuve sur un domaine jeune : viser une KD de 30 ou moins.
  - Au-dessus de 30 : seulement si le sujet est central pour l'activité.
- **CPC et concurrence Ads** : un CPC élevé signale une intention commerciale.
- Tout noter dans `docs/mots-cles.csv` (séparateur « ; »), avec les colonnes `Page`, `Mot-clé`, `Rôle`, `Volume Google Ads/mois`, `Volume SE Ranking/mois`, `Difficulté`, `Intention`, `Statut`.

## 4. Vérifier l'intention sur Google (obligatoire)

Les 10 premiers résultats Google France (`dataforseo.google.serp.organic`, environ 0,002 $ par requête) décident du type de page :

| Google affiche | Décision |
|---|---|
| Agences, prestataires | Page de service |
| Guides, définitions | Guide ou article (`articles-seo`), pas une page de service |
| Outils à faire soi-même (Wix, logiciels) | Ne pas viser en principal : chercher la variante « service » |
| Offres d'emploi, fiches métier | Abandonner |
| Annuaires et cartes locales | Page locale réelle, plus la fiche Google |

Noter pour chaque requête :
- le nombre de mots moyen du top 3 ;
- les intertitres ;
- les questions posées ;
- la présence de grands sites ;
- ce qui manque chez les concurrents.

## 5. Dessiner les silos

- **Un pilier par grande offre** (`/agent-ia`, `/creation-site-internet`), avec des sous-pages par besoin précis (`/creation-site-internet/site-vitrine`).
- **Un seul mot-clé principal par page, et une seule page par mot-clé.** Vérifier la carte avant chaque nouvelle page (pas de cannibalisation).
- **5 à 8 secondaires par page** : variantes, synonymes, questions. Chacun est placé une fois, naturellement, dans un H2 ou une phrase. Aucun secondaire sous environ 50 recherches par mois si cela force le texte.
- **Pages par ville** : seulement si elles sont réelles et différentes (cas local, zone, contact). Jamais une série « service + ville » où seul le nom change : c'est sanctionné.
- **Sujet qui change de silo** : déplacer la page, redirection 301 de l'ancienne adresse, mise à jour des liens internes et du sitemap, puis demande d'indexation.

## 6. Écrire les balises (contrôlé par script)

| Élément | Règle |
|---|---|
| Title | 30 à 60 caractères. Mot-clé principal au début, marque à la fin si la place le permet. Unique |
| Méta-description | 120 à 160 caractères. Contient le mot-clé, ne répète pas le title, finit par une action propre à la page (« Audit gratuit en 48 h »). Unique |
| H1 | Un seul. Contient le mot-clé principal, écrit pour le client (« Création de site vitrine pour artisans et TPE »). Il peut différer du title |
| 100 premiers mots | Le mot-clé principal une fois, dans une réponse directe de 40 à 60 mots en haut de page |
| H2 | Variantes et secondaires ; les questions Google en intertitres ou en FAQ |
| Densité | Aucun objectif. Alerte si un même terme dépasse 2 % (bourrage) |
| URL | Courte, en minuscules, avec le mot-clé, sans date |
| Images | Nom de fichier et `alt` descriptifs ; image de partage (`og:image`) sur **chaque** page. Piège Next.js : un `openGraph` défini dans une page remplace celui du layout et perd l'image. Solution : un `opengraph-image.tsx` par gabarit (modèle dans `creation-site/assets/og/`) |

Pour que Google comprenne :
- nommer l'entité toujours de la même façon (nom, métier, ville) ;
- relier les pages avec des ancres qui décrivent la cible ;
- couvrir les sous-sujets que le top 10 traite ;
- ajouter les données structurées.

Le texte reste naturel : charger `redaction-naturelle`.

## 7. Maillage interne

- Le pilier relie toutes ses sous-pages dans le texte, avec une ancre qui reprend leur mot-clé.
- Chaque sous-page relie son pilier et une ou deux pages sœurs.
- Au plus un lien vers un autre silo, quand le sujet le justifie.
- **Au moins 3 liens internes entrants** par page, aucune page orpheline.
- Une même ancre ne dépasse pas 40 % des liens vers une page.
- Les guides renvoient vers la page de service qu'ils soutiennent.

## 8. Données structurées et technique

- `Organization` ou `ProfessionalService` (ou `LocalBusiness`) et `Person` (l'auteur) sur tout le site ; `Service` sur chaque page de service ; `BreadcrumbList` partout ; `Article` sur les guides et les études de cas.
- Pas de `FAQPage` pour un résultat enrichi : Google ne l'affiche plus pour ces sites. La FAQ reste visible dans la page.
- `sitemap.xml` à jour automatiquement, `robots.txt`, canonical partout, `lang`, pages en 200. Les contenus en onglets restent dans le HTML.
- Auteur visible et date de mise à jour : le « qui, comment, pourquoi » de Google.
- Vitesse sur téléphone : LCP sous 2,5 s, CLS à 0.

## 9. Contrôler (bloquant avant publication)

```bash
# Sur le site lancé (next build && next start) ou en ligne
node ~/.claude/skills/seo-mots-cles-silos/scripts/seo-check.mjs http://localhost:3000 --silos /service-a,/service-b
node ~/.claude/skills/seo-mots-cles-silos/scripts/keyword-check.mjs http://localhost:3000 --csv docs/mots-cles.csv
```

- `seo-check` : longueurs, doublons, H1, canonical, `lang`, `noindex`, JSON-LD, `og:image`, nombre de mots par type de page, liens cassés, pages orphelines.
- `keyword-check` : principal dans le title, le H1 et les 100 premiers mots ; secondaires présents ; densité.

Les nombres de mots sont des repères de couverture du sujet (accueil 500, pilier 800, sous-page 600, article 1 200 à 2 500), pas des objectifs.

## 10. Publier et suivre

- Rythme régulier : 1 à 2 pages ou guides par semaine, jamais une vague de pages d'un coup.
- Après chaque mise en ligne :
  - demander l'indexation de l'URL dans la Search Console (une dizaine par jour) ;
  - tenir une liste datée des pages qui restent à faire indexer ;
  - signaler la page à Bing par IndexNow.
- Relever les positions 4 à 6 semaines plus tard (Search Console d'abord ; Treg pour un contrôle indépendant). Ajuster le title et la description d'une page qui a des impressions mais peu de clics.
- Visibilité dans les IA (ChatGPT, AI Overviews) : c'est du SEO classique (gain d'information, réponses directes, entité claire). `llms.txt` est facultatif, Google l'ignore.

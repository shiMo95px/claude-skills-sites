---
name: treg-donnees
description: Utiliser Treg pour les données externes d'un projet (SEO, mots-clés, résultats Google, Google Maps et avis, fiches d'entreprise, e-mails professionnels et leur vérification, réseaux sociaux, audits de site) comme dans un outil de prospection en production. Quels fournisseurs pour quel sujet et pourquoi, prix et fiabilité mesurés, plafonds de dépense, cache, règles de qualité des données (plutôt rien que du faux), RGPD. Déclencheurs : « Treg », « enrichissement », « trouver l'e-mail », « volume de recherche », « SERP », « Google Maps », « avis Google », « quel fournisseur », « combien ça coûte ».
---

# Treg : données externes fiables, au bon prix

Treg donne accès à plus de 4 000 API (plus de 140 fournisseurs) avec un seul jeton. La clé de chaque fournisseur reste sur le serveur de Treg. Le catalogue sert d'abord : **on cherche le besoin, on lit le prix et la fiabilité mesurée, puis on appelle**.

La skill générale `treg` explique l'outil (MCP ou CLI). Celle-ci dit **ce qui a marché** dans un vrai outil de prospection et sur un site SEO, et pourquoi.

## 1. Démarrer

- Compte sur treg.to, et jeton dans `.env.local` (`TREG_TOKEN`) ou dans le coffre chiffré de l'app, jamais dans le code.
- Dans Claude Code : connecteur MCP `treg` (`catalog_search`, `catalog_get`, `call`, `balance`).
- Dans une app : `POST https://treg.to/call/<id_outil>` avec l'en-tête `X-Treg-Token`, et `X-Treg-Route-Max-Cost` comme plafond par appel.
- **Avant chaque nouvel usage** :
  1. `catalog_search` avec le besoin (« Google Maps reviews », « keyword volume ») ;
  2. `catalog_get` sur l'outil choisi : prix exact, taux de réussite (`ok_rate`), taux de résultats (`hit_rate`), vitesse, alternatives. **Dire le coût à l'utilisateur avant d'appeler.**
- Après usage, noter un résultat utile ou faux (`review`, `mark`) : cela améliore le classement des fournisseurs.

## 2. Quel outil pour quel sujet

Prix et mesures relevés dans le catalogue le 02/12/2026. Ils bougent : refaire `catalog_get` avant de s'y fier.

| Sujet | Outil utilisé | Prix | Fiabilité mesurée | Pourquoi ce choix |
|---|---|---|---|---|
| Trouver des entreprises sur Google Maps | `crawl4ai.google.serp.maps` | ≈ 0,00023 $ par appel (100 lignes max) | 98,5 % de réussite, 93 % avec résultats | Le moins cher avec horaires, site, téléphone et note ; une réponse vide est gratuite. Repli : `dataforseo.x.serp-google-maps-live-advanced` (0,002 $, 99,99 %) |
| Avis Google d'un lieu | `litescrape.google.maps.reviews` | 0,00015 $ | 94,7 % | Avis complets et sujets cités. Repli : `crawl4ai.google.maps.reviews` (98,5 %) |
| Actualités d'une fiche Google | `litescrape.google.maps.posts` | Très faible | n.c. | Signe d'activité de l'entreprise |
| Fiche Google détaillée | `dataforseo.x.business-data-google-my-business-info-live` | Voir `catalog_get` | Élevée | Catégories, attributs, complétude de la fiche |
| Résultats Google (SERP) | `dataforseo.google.serp.organic` | 0,002 $ pour 10 résultats | 99,99 % | Fiable, cohérent avec Google France (`location_code` 2250, `language_code` `fr`). Le moins cher (`litescrape`, 0,00015 $) n'aboutit que dans 67 % des cas et peut mettre 25 s : il n'est pas fiable comme source principale |
| Volumes de mots-clés en masse | `dataforseo.google.keywords.volume` | 0,09 $ par appel, jusqu'à 1 000 mots-clés | 99,97 % | Volumes Google Ads, imbattable pour une liste de 100 mots-clés et plus |
| Volume, difficulté et tendance | `seranking.google.keywords.volume` (requête `{"source":"fr"}`, mots-clés dans le corps) | ≈ 0,0018 $ par mot-clé | 99,95 %, mais 79 % avec données | Difficulté et historique sur 12 mois ; à croiser avec DataForSEO (certains mots-clés manquent) |
| Idées de mots-clés | `serpstat.google.keywords.ideas`, ou le routeur `treg.google.keywords.ideas` | Faible | Moyenne | Élargir la liste de départ, toujours remesurée ensuite |
| Vitesse et Lighthouse d'un site | `dataforseo.x.on-page-lighthouse-live-json` | Voir `catalog_get` | Élevée | Mesure sur téléphone simulé, comme Google |
| Audit technique d'une page | `dataforseo.web.page.audit` | Voir `catalog_get` | Élevée | Balises, liens, contenu |
| Position sur Google Maps à un point précis | `localfalcon.google.maps.rank` | ≈ 0,0064 $ | 100 % | Classement local réel autour d'une adresse |
| Trouver un e-mail professionnel | `treg.people.email.find` (routeur, 34 fournisseurs) | De 0,00095 $ par résultat ; un échec est gratuit | 96 % | Essaie les fournisseurs du moins cher au plus cher. Options : `X-Treg-Route-Domain-Match: strict` (même domaine que le site), `X-Treg-Route-Verify: true` |
| Vérifier un e-mail | `millionverifier.people.email.verify` | 0,0018 $ (catch-all et inconnu non facturés) | 99,99 % | Signale les catch-all, jetables et adresses de rôle |
| Trancher un domaine catch-all | `filtrat.people.email.verify.resolve_catchall` | 0,0009 $ | 99,5 % | Dit si une adresse est réelle sur un domaine qui accepte tout |
| Profils Instagram et TikTok, publications | `treg.instagram.user.profile` et `posts`, `crawl4ai.tiktok.user.profile` et `videos` | Faible | Variable | Activité récente, ton, signaux d'affaires |
| Stories à la une Instagram, recherche de profils | `scrapecreators.x.v1-instagram-user-highlights`, `tikhub.x.instagram-v2-search-users` | Faible | Variable | Ce que les routeurs ne couvrent pas |
| LinkedIn personne et entreprise | `treg.linkedin.user.profile`, `treg.linkedin.company.profile`, `anyapi.linkedin.user.profile.full` | Variable | Variable | Poste et taille de l'entreprise, seulement avec un lien fort (voir §4) |
| Recherche de personnes | `treg.people.search` | ≈ 0,007 $ pour 10 profils | n.c. | Les filtres de lieu et de pays sont ignorés : refiltrer soi-même |
| Lire une page web | `treg.web.extract` | Faible | Élevée | Texte propre d'une page publique |
| Registre des entreprises françaises | API Sirene de l'INSEE (gratuite, clé INSEE) | Gratuit | Élevée | SIREN, SIRET, NAF, date de création : la source officielle passe avant les fournisseurs payants |
| Visibilité dans ChatGPT | Scraper ChatGPT de DataForSEO | ≈ 0,004 $ par question | 99,9 % | Savoir si une marque est citée et quelles sources le sont à sa place |

Méthode de choix entre fournisseurs : prendre le moins cher **parmi ceux qui ont plus de 98 % de réussite**, avec un repli automatique sur le suivant. Un prix bas avec 67 % de réussite coûte plus cher en relances et en données manquantes.

## 3. Garde-fous dans une application

Ces garde-fous viennent de l'outil de prospection, en production :
- **Plafond par appel** : `X-Treg-Route-Max-Cost` (0,01 $ par défaut).
- **Plafond par traitement** : budget réservé avant de lancer, affiché à l'utilisateur, qui confirme.
- **Coût réel** lu dans `X-Treg-Cost-Micro` et enregistré à chaque appel (table `api_calls`), pour afficher une page Coûts.
- **Cache** par (outil, entrée), avec une durée réglable en jours : la même requête n'est jamais payée deux fois. Une requête partagée (« plombier Argenteuil ») est réutilisée pendant 24 h, même pour une mesure refaite.
- **Relances** seulement sur 429, 502 ou 503 non facturés, après 2 s puis 5 s.
- **Disjoncteur** (circuit breaker) : un fournisseur qui échoue en série est mis de côté un moment.
- **Le solde** se lit sur `https://treg.to/orgs/<org>/balance`, et s'affiche dans les réglages.

## 4. Qualité des données : plutôt rien que du faux

C'est la règle n°1 d'un outil de prospection : une donnée fausse (un mauvais Instagram, un e-mail d'un homonyme) détruit la confiance plus qu'une case vide.

- On n'accepte un compte social ou un e-mail que s'il a un **lien fort** avec l'entreprise :
  - il figure sur son propre site ;
  - ou sur sa fiche Google ;
  - ou il correspond exactement au prénom, au nom et à la ville.
- Une recherche lâche « nom + ville » ne suffit jamais.
- Un e-mail trouvé est **vérifié** avant tout envoi. Un catch-all n'est pas tranché d'office : il faut une confirmation, ou il est mis de côté.
- Les bandeaux de cookies, pop-ups et bulles de contact ne sont pas des défauts à reprocher à un prospect. Une page morte ou à vendre se constate, sans dépense.
- **Tester chaque changement sur un vrai prospect** avant de le déclarer fini. Un défaut trouvé sur une fiche se corrige pour toutes les fiches semblables.

## 5. RGPD et prospection

- E-mail professionnel d'une personne morale : prospection possible, si le message porte sur son activité professionnelle, avec une désinscription simple et l'information sur l'origine des données.
- Une liste d'exclusion (adresses et domaines) est vérifiée avant chaque envoi.
- Ne collecter que ce qui sert. Durée de conservation définie. Ne pas acheter de fichiers d'origine inconnue.

## 6. Si on demande « pourquoi ce fournisseur ? »

Répondre avec les chiffres de `catalog_get` du jour (prix, `ok_rate`, `hit_rate`, vitesse, avis des équipes) et la règle du §2 : moins cher parmi les fiables, avec repli. Si le catalogue a changé depuis ce tableau, le dire et proposer de mettre à jour le choix.

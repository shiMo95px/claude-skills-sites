---
name: creation-site
description: Créer ou refondre un site vitrine, une landing, un site de praticien, d'artisan ou de PME, ou un outil métier web, au niveau pro dès le premier jet. Cadrage par questions, comptes et clés à prévoir, standards de design modernes sans « AI slop » (pleine largeur, mobile en grilles, tactile, accessibilité, nav sans chevauchement, hero et ligne de flottaison, footer mobile compact, formulaires fluides), effets d'animation sur demande, images et vidéos IA, SEO et sécurité dès le départ. Déclencheurs : « crée un site », « refonte », « nouvelle page », « landing », « site pour un client », « outil métier », « fais un site moderne ».
---

# Créer un site pro, sans AI slop, solide dès la mise en ligne

Cette skill orchestre tout le projet. Elle s'appuie sur cinq skills sœurs, à charger au moment indiqué :

| Sujet | Skill |
|---|---|
| Mots-clés, silos, title, H1, meta | `seo-mots-cles-silos` |
| Textes naturels, mots-clés fluides, autres langues | `redaction-naturelle` |
| Articles et guides SEO, publication automatique | `articles-seo` |
| Données externes (SEO, enrichissement) | `treg-donnees` |
| Contrôles de sécurité avant la mise en ligne | `securite-deploiement` |
| Design, UX, accessibilité (bibliothèque de règles) | `ui-ux-pro-max` |
| Composants 21st.dev | `21st-cli-use` ou le connecteur 21st (`search`, `get_component`) |

Détails à lire au moment voulu :
- `references/standards-ui.md` : le standard visuel et mobile, ligne par ligne ;
- `references/formulaires.md` : formulaires et contrôle de saisie ;
- `references/animations.md` : effets forts (parallaxe, GSAP, scroll), à proposer, jamais à imposer ;
- `references/medias-ia.md` : images et vidéos générées, idées de hero ;
- `references/assistant-ia.md` : chatbot de site sûr et peu coûteux ;

## Étape 1. Cadrer avant d'écrire une ligne

Poser les questions avec l'outil de questions (`AskUserQuestion`, 4 questions par série au plus, 2 à 3 séries). Ne jamais deviner une réponse qui change le résultat.

**Série 1, le projet**
1. Quel type de projet ? (site vitrine, landing d'une offre, site avec réservation ou paiement, outil métier ou app interne, refonte d'un site existant)
2. Pour qui ? (métier du client, ville ou zone, client final type : particulier, artisan, RH, collectivité…)
3. Quel est le but n°1 ? (appels, demandes de devis, réservations, ventes, candidatures, notoriété)
4. Où sont les contenus ? Demander **le chemin d'un dossier** avec textes, photos, logo, charte, anciens documents. S'il n'existe pas : « Je propose des textes et des images générées, à valider ».

**Série 2, l'identité et le niveau d'effet**
1. Identité existante ? (logo et couleurs imposés, à créer, site actuel à garder comme base)
2. Niveau d'animation (**toujours le demander**) : sobre (micro-interactions), immersif (parallaxe et révélations au scroll), cinématique (hero vidéo plein écran, sections épinglées). Voir `references/animations.md`.
3. Sites aimés ou concurrents à dépasser (2 ou 3 adresses).
4. Langues : français seul, ou d'autres langues (voir `redaction-naturelle`, partie multilingue).

**Série 3, les fonctions et l'hébergement**
1. Fonctions : formulaire de contact ou devis, prise de rendez-vous, paiement, espace client, assistant IA, blog ou guides automatiques, simulateur métier.
2. Domaine et hébergeur (Vercel conseillé pour Next.js), boîte e-mail d'envoi.
3. Délai et pages prioritaires.

Rédiger ensuite un **brief d'une page** (objectif, cible, pages, fonctions, mots-clés à mesurer, niveau d'effet, comptes requis) et le faire valider.

## Étape 2. Comptes et clés à prévoir (proposer dès le début)

Ne demander que ce que le projet utilise. Une clé ne s'écrit jamais dans le code ni dans le chat : elle va dans `.env.local` (ignoré par Git), puis dans les variables de l'hébergeur.

| Besoin | Compte | Conseil |
|---|---|---|
| Hébergement Next.js | Vercel | Plan gratuit pour un site perso ; Pro pour un usage commercial |
| Envoi des formulaires | Resend | Domaine vérifié (SPF, DKIM, DMARC) |
| IA du site (assistant, simulateur, traduction) | OpenRouter | **Plafond de dépense sur la clé**, une clé par usage |
| Mots-clés, SERP, données d'entreprise | Treg | Voir `treg-donnees` |
| Composants premium | 21st.dev | Vérifier le palier avec `get_usage` avant de parler de quota |
| Suivi Google | Search Console (propriété Domaine) | Indexation et positions |
| Images et vidéos IA | Selon `references/medias-ia.md` | Offres gratuites d'abord |
| Code et CI | GitHub | Dépôt privé, workflows de `securite-deploiement` |

## Étape 3. Architecture et SEO dès le départ

Charger `seo-mots-cles-silos` **avant** de créer les pages :
- mesurer les mots-clés ;
- construire les silos ;
- fixer un mot-clé principal par page ;
- écrire titles, H1 et meta dans les bonnes longueurs.

Une page ne se crée pas sans son mot-clé mesuré. Images de partage : un `opengraph-image.tsx` par gabarit, généré selon le sujet de la page (modèle : `assets/og/card.tsx`, polices `.woff` incluses ; dans Satori, aucun composant React à l'intérieur d'un `<svg>`). Fichiers minimum : `sitemap.ts`, `robots.ts`, canonical, données structurées (Organization ou ProfessionalService, Service, BreadcrumbList), politique de confidentialité et mentions légales.

## Étape 4. Construire au standard

Lire `references/standards-ui.md` en entier avant de coder. Ce qui revient le plus souvent :
- **Pas de succession de blocs empilés sur mobile.** Grilles de 2 colonnes, bento, carrousels à défilement accroché, onglets, accordéons. Chaque section desktop a une version mobile pensée à part.
- **Pleine largeur** : les fonds, images et bandes vont d'un bord à l'autre ; seul le texte est contenu (60 à 75 caractères par ligne).
- **Au-dessus de la ligne de flottaison**, à 390 px : qui, quoi, pour qui, et l'action principale visibles sans défiler.
- **Aucun chevauchement** entre la barre du haut, la barre du bas, la bulle de chat, les bandeaux et le clavier.
- **Aucun retour à la ligne intempestif** : titres en `text-wrap: balance`, paragraphes en `pretty`, insécables entre un chiffre et son unité.
- **Composants 21st.dev** : chercher en profondeur, adapter à l'univers du client, jamais le premier résultat brut.
- **Formulaires** : `references/formulaires.md` (prénom, nom et e-mail obligatoires, contrôle de saisie, messages sous le champ).

Textes : charger `redaction-naturelle` pour chaque texte visible.

## Étape 5. Vérifier comme un client exigeant

1. `npx next build` et le lint, sans erreur.
2. **Mise en page à 320, 360, 390, 430, 768, 1024 et 1440 px** :
   - script `scripts/layout-check.mjs` de cette skill : il cherche les débordements, les chevauchements, les mots orphelins dans les titres et les cibles tactiles de moins de 44 px ;
   - captures avec Playwright, regardées une par une.
3. SEO : scripts de `seo-mots-cles-silos` (titles, descriptions, H1, liens entrants, mots-clés).
4. Textes : `slop-check` de `redaction-naturelle`.
5. Accessibilité : contraste 4,5:1, focus visible, navigation au clavier, `alt` des images, `prefers-reduced-motion`.
6. Vitesse : LCP sous 2,5 s sur téléphone, CLS à 0, images en AVIF ou WebP, polices locales.
7. **Sécurité : charger `securite-deploiement` et passer tous ses contrôles.** Aucune mise en ligne sinon.

## Étape 6. Mettre en ligne et suivre

- Déployer seulement avec l'accord explicite du client ou de l'utilisateur.
- Après la mise en ligne :
  - envoyer le sitemap dans la Search Console ;
  - demander l'indexation des pages clés (une dizaine par jour) ;
  - noter la liste des pages restantes, datée.
- Contrôler la production : statut 200, en-têtes de sécurité, formulaire réel envoyé une fois.

## Règles qui ne se discutent pas

- Aucun chiffre, avis, client ou résultat inventé.
- Pas d'émoji en guise d'icône : de vrais logos (svgl, sites officiels) et une seule famille d'icônes.
- Pas de tiret cadratin « — » dans un texte visible.
- Une correction se fait à la racine, pour tous les cas semblables, jamais au cas par cas.
- Ce qui se compte (longueurs, liens, contrastes, débordements) est vérifié par un script, pas à l'œil.

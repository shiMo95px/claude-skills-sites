# Effets forts et animations : à proposer, jamais à imposer

**Toujours demander le niveau voulu avant de coder** :
- **sobre** : micro-interactions, apparitions discrètes ;
- **immersif** : parallaxe, textes révélés au scroll, cartes empilées ;
- **cinématique** : hero vidéo qui s'ouvre au scroll, sections épinglées, défilement horizontal.

Un site de praticien bien-être ou de marque peut aller jusqu'à cinématique. Un site d'artisan reste souvent sobre à immersif.

## Outils

| Outil | Quand |
|---|---|
| `motion` (ex-Framer Motion) | Apparitions, transitions de page, `useScroll` et `useTransform` pour la parallaxe simple. Premier choix en React |
| GSAP et ScrollTrigger | Sections épinglées, scènes chronométrées, scroll horizontal, `SplitText`, `Flip`. Gratuit depuis le rachat par Webflow |
| Lenis | Défilement doux, à brancher sur ScrollTrigger. Désactivé si `prefers-reduced-motion` |
| CSS (`@keyframes`, `animation-timeline: scroll()`) | Effets simples sans JavaScript, à vérifier sur Safari |
| HyperFrames | Vidéos de présentation et films de marque générés par code (montage, titres animés), à intégrer ensuite comme vidéo dans le site |

## Catalogue d'effets éprouvés

Chacun a déjà été livré sur des sites de praticiens et de clubs :
- **Hero « scroll-expansion »** : la vidéo vit d'abord dans une forme (le logo, une silhouette, une fenêtre), puis s'élargit au scroll jusqu'au plein écran. Les mots s'écartent, la promesse et les actions arrivent sur la vidéo.
- **Zoom parallax** : 5 à 7 images ; l'image centrale grandit jusqu'à remplir l'écran. Mobile : 5 images et une course plus courte.
- **Texte révélé mot à mot** au scroll, sur fond sombre (manifeste, engagements).
- **Cartes empilées** (stacking cards) qui se recouvrent en défilant : très bon équivalent mobile d'une grille.
- **Panneaux horizontaux épinglés** sur desktop, remplacés sur mobile par des cartes plein écran empilées.
- **Vidéo pilotée par le scroll** (scrub) : une vidéo courte avancée image par image au défilement, avec une version mobile allégée.
- **Récits en « stories »** : aperçu vidéo muet, plein écran avec le son au toucher.
- **Liste interactive avec aperçu** : survol sur desktop, toucher sur mobile.
- **Masque SVG** (clip-path) qui découvre une image.
- **Menu plein écran immersif**.
- **Transitions de page** (rideau, fondu enchaîné).

## Règles

1. **Le contenu existe sans l'animation** : texte présent dans le HTML, lisible si le JavaScript tarde. Jamais de titre caché en attendant une animation (LCP et Google).
2. **Mobile pensé à part** : course de scroll plus courte, moins d'images, pas d'épinglage long. Glisser en `y`, jamais en `x` (débordement horizontal).
3. **`prefers-reduced-motion`** : aucun mouvement, état final affiché.
4. **Performance** :
   - animer seulement `transform` et `opacity` ;
   - 60 images par seconde sur un téléphone moyen ;
   - pas plus de 2 ou 3 effets forts par page ;
   - le reste reste calme.
5. **Une intention par effet** : il raconte quelque chose du client (sa silhouette, son geste, son lieu). Un effet décoratif répété partout fait AI slop.
6. **Vidéos** : poster en AVIF ou WebP, `muted playsinline`, lancées après le chargement, versions mobile plus légères. Pas de lecture automatique avec le son.
7. **Accessibilité** : rien ne bouge en continu sans bouton pause ; aucun clignotement de plus de 3 fois par seconde.

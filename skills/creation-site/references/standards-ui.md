# Standard visuel et mobile

Règles tirées de sites livrés et des retours répétés d'un client exigeant. Chacune existe parce qu'elle a été demandée plus d'une fois.

## 1. Reconnaître l'AI slop (et l'éviter)

Signes d'un site « fait par une IA », à refuser :
- dégradés violet-bleu, verre dépoli partout sans raison, halos lumineux, fonds « aurora » ;
- sections toutes identiques : titre centré, sous-titre gris, 3 cartes à icône, bouton ;
- icônes génériques dans des pastilles colorées, émojis en guise d'icônes ;
- titres creux (« Propulsez votre entreprise », « L'avenir commence ici ») ;
- chiffres ronds inventés (« +200 clients satisfaits », « 98 % ») et faux témoignages ;
- polices par défaut (Poppins, Inter seule pour tout), coins arrondis identiques partout ;
- texte centré sur des paragraphes entiers ;
- photos de banque d'images reconnaissables (poignée de main, équipe souriante devant un écran) ;
- animations d'entrée identiques sur chaque bloc (fondu et montée de 20 px à chaque section).

À la place :
- **Une direction artistique par client**, tirée de son métier et de son univers : matières, lumière et vocabulaire visuel du secteur. Par exemple, une ruche pour une marque qui s'appelle Hive, ou un journal vintage pour un club de sport.
- **Typographie expressive** : une police de titre forte (serif éditorial ou grotesque magazine), une police de texte lisible, une monospace pour les chiffres si utile.
- **Palette courte** : 1 couleur de marque, 1 encre, 1 fond, des gris. La couleur sert à signaler, pas à décorer.
- **Mises en page variées** d'une section à l'autre : bento, texte et image décalés, grande citation, liste numérotée en colonnes, carrousel, bande pleine largeur.
- **Vraies photos du client**, ou images générées cohérentes entre elles (voir `medias-ia.md`).

## 2. Pleine largeur

- Les fonds, images, vidéos et bandes de couleur vont d'un bord à l'autre de l'écran.
- Le texte reste lisible : 60 à 75 caractères par ligne au plus, dans un conteneur.
- Les grilles utilisent la largeur sur grand écran (jusqu'à 1440 à 1600 px de contenu) ; pas de colonne étroite perdue au milieu d'un écran de 27 pouces.
- Marges latérales mobiles : 16 à 20 px, identiques partout.

## 3. Mobile : jamais une succession de blocs

Le mobile n'est pas le desktop rétréci. Chaque section desktop a sa version mobile pensée à part :
- **2 colonnes** pour les cartes courtes (services, chiffres, logos, métiers) ;
- **carrousel à défilement accroché** (`scroll-snap`), avec un bout de la carte suivante visible et `scroll-padding` aligné sur la marge ;
- **onglets ou segments** quand plusieurs publics ou métiers se partagent une section. Tous les panneaux restent dans le HTML (les inactifs avec `hidden`) pour que Google les lise ;
- **accordéons** pour les détails et la FAQ ;
- **bento** pour une galerie ou des preuves ;
- **aucun débordement horizontal** à 320 px (contrôlé par script). Les animations d'entrée glissent en `y`, jamais en `x`, car un `x` crée un débordement.

## 4. Barres, bulles et chevauchements

Sur mobile, ces éléments sont fixes et se disputent l'écran : barre du haut, barre d'actions du bas, bulle de chat, bandeau d'annonce, sommaire collant, clavier. Règles :
- **Une seule couche par bord.** En bas : soit la barre d'actions, soit la bulle, pas deux éléments qui se recouvrent. Sur mobile, la bulle de chat peut devenir une icône dans la barre du haut.
- **Coordination par attributs sur `<html>`** :
  - `data-typing` quand un champ a le focus : la barre du bas se cache, le clavier a la place ;
  - `data-sheet` quand un panneau est ouvert : le fond est figé.
  - En CSS : `html[data-typing] .chrome-bottom { transform: translateY(130%); opacity: 0; pointer-events: none }`.
- **Bandeau promotionnel** : il se masque dès que la personne remplit un formulaire. Il ne masque jamais un bouton.
- **Sommaire collant** sous la barre du haut, avec une marge de défilement des ancres égale à sa hauteur (`scroll-margin-top`). Sur mobile, un bouton « 02/06 · Titre de la section » ouvre la liste en panneau du bas.
- **Zones sûres iOS** : `padding-bottom: env(safe-area-inset-bottom)` sur tout élément fixé en bas.
- Tester chaque page en faisant défiler du haut en bas, avec le clavier ouvert, à 390 px.

## 5. Retours à la ligne intempestifs

- Titres : `text-wrap: balance`. Paragraphes : `text-wrap: pretty`.
- Insécables (`&nbsp;` ou U+202F) entre un nombre et son unité (« 15 ans », « 30 min », « 25 €/mois »), avant « : ; ? ! » en français, et dans les noms courts (« N° 01 »).
- Un bouton tient sur une ligne à 320 px ; sinon, raccourcir le libellé.
- Aucun mot seul sur la dernière ligne d'un titre (contrôlé par `scripts/layout-check.mjs`).
- Comparer le nombre de lignes des titres entre les langues si le site est multilingue.

## 6. Tactile et accessibilité

- Cibles tactiles de 44 × 44 px au minimum, espacées de 8 px. Si l'élément visible est plus petit, une zone invisible l'agrandit (utilitaire `.tap::after { inset: -12px -6px }`, dans `@layer utilities`, sans écraser un `position` déjà posé).
- Retour visuel immédiat au toucher (état `:active`) ; rien ne dépend du survol.
- Contraste du texte : 4,5:1 au minimum (3:1 pour les gros titres).
- Focus visible au clavier, ordre de tabulation logique, lien « Aller au contenu ».
- Images : `alt` utile, ou `alt=""` si décoratives. Icônes seules : `aria-label`.
- `prefers-reduced-motion` : animations coupées ou réduites à un fondu.
- Taille de texte de base : 16 px sur mobile (évite aussi le zoom automatique d'iOS sur les champs).

## 7. Hero et ligne de flottaison

À 390 × 844 et 1440 × 900, sans défiler, on doit voir :
1. **Qui et quoi** : le H1, avec le mot-clé principal, en clair (« Plombier à Argenteuil, dépannage en 2 h »), pas un slogan.
2. **Pour qui et la preuve courte** : une ligne (zone, note Google réelle, années d'expérience réelles).
3. **L'action principale** : un bouton (appeler, devis, réserver), plus une action secondaire discrète.
4. Le début de la section suivante (quelques pixels) pour inviter à défiler.

Sur mobile, le visuel ne repousse pas le texte hors de l'écran : image en fond, ou visuel court sous le bouton. LCP sous 2,5 s : l'image du hero est prioritaire (`priority`), en AVIF ou WebP de moins de 200 Ko. Pas de vidéo lourde lancée au chargement sur mobile : une image d'attente, et la vidéo seulement après un geste ou au repos. Idées de hero originaux : `medias-ia.md`.

## 8. Footer mobile compact

- Pas une colonne interminable de liens. Le footer tient en environ un écran et demi au plus.
- Structure :
  - logo et une phrase ;
  - coordonnées cliquables (téléphone, e-mail) ;
  - liens en 2 colonnes, ou groupes en accordéon ;
  - mentions et confidentialité sur une ligne ;
  - réseaux en icônes de 44 px.
- Pas d'adresse personnelle si le client ne veut montrer que l'e-mail et le téléphone.
- L'espace sous le contenu tient compte de la barre fixe du bas (sinon elle cache le footer).

## 9. Navigation

- Desktop : 5 à 7 entrées au plus, un bouton d'action distinct, un sous-menu clair pour les silos.
- Mobile : le menu plein écran liste les silos avec leurs sous-pages en accordéon, les coordonnées, l'action principale.
- Le bouton retour du navigateur ferme d'abord un panneau ouvert. Chaque section a une ancre partageable.
- La page active est marquée (`aria-current="page"`).

## 10. Composants 21st.dev

- Chercher avec plusieurs requêtes qui décrivent l'**intention** et l'**univers** (« scroll reveal editorial text », « zoom parallax gallery », « bento services dark luxury »), pas un nom générique (« card »).
- Comparer 5 à 10 résultats, lire le code, choisir pour la qualité de l'interaction et la propreté du code, pas pour la première image.
- Réécrire aux couleurs, polices et textes du client. Retirer les dépendances inutiles. Ajouter un repli mobile et `prefers-reduced-motion`.
- Noter en commentaire la source de chaque composant (auteur et identifiant 21st).
- Vérifier le palier du compte (`get_usage`) avant de parler d'une limite.

## 11. Contrôles automatiques avant livraison

```bash
node ~/.claude/skills/creation-site/scripts/layout-check.mjs http://localhost:3000 / /contact /services
```

Le script signale :
- les débordements horizontaux ;
- le texte plus large que sa boîte ;
- les éléments fixes qui se chevauchent ;
- les cibles tactiles de moins de 44 px ;
- les titres terminés par un mot seul ;
- les images sans `alt`.

Il passe ces contrôles à 320, 360, 390, 430, 768, 1024 et 1440 px. Il ne remplace pas la lecture des captures.

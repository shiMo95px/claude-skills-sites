# Site multilingue : traduire vite, bien, et le vérifier

Méthode appliquée à un site bilingue français et anglais américain (club de sport, une dizaine de pages, une gazette et un assistant IA). Coût : quelques dizaines de centimes par traduction complète, via OpenRouter.

## 1. Structure du site

- La langue source reste à la racine (`/particuliers`), l'autre langue vit sous un préfixe avec des **adresses traduites** (`/en/individuals`). Une table de correspondance des routes, et un proxy qui sert la bonne langue.
- Chaque page porte `<html lang>`, `canonical` et `hreflang`. Le sitemap liste les deux langues.
- Bouton « FR | EN » qui mène à la **même page** dans l'autre langue et garde la section où l'on est. Pas de redirection automatique selon le navigateur.
- **La source de vérité est la langue d'origine.** Les autres versions sont générées, jamais éditées seules.
  - Pages : `content/*.html` donne `content/en/*.html`.
  - Textes des composants : écrits dans la langue source, entourés de `tr("…")`, traduits dans un fichier `en-ui.json` dont la clé est le texte source.

## 2. Chaîne de traduction (script hors ligne, clé OpenRouter dans `.env.local`)

1. **Découper** en phrases ou blocs, et ne retraduire que ce qui a changé. Une mémoire (`memory.json`) garde chaque paire source et traduction.
2. **Traduire avec un modèle fort** (par exemple `deepseek/deepseek-v4-pro`). Le prompt contient :
   - le glossaire (`glossary.json` : termes de la marque, noms à ne pas traduire, équivalents imposés) ;
   - les règles de style de la langue cible (anglais américain, virgule d'Oxford, unités) ;
   - le contexte de la page.
3. **Relire avec un autre modèle, indépendant** (par exemple un modèle Flash d'une autre famille ou version) : naturel dans la langue cible, sens identique, ton. Il signale, il ne réécrit pas tout.
4. **Contrôles en code, bloquants** :
   - chiffres et sources identiques à la source ;
   - marques et noms propres intacts ;
   - termes du glossaire respectés ;
   - balises HTML et liens identiques ;
   - aucun tiret cadratin ;
   - aucun mot de la langue source restant.
5. **Audit de sens** sur un échantillon : le relecteur compare source et traduction, et toute différence de sens bloque la phrase.
6. **Corriger à la main** : modifier la page traduite **et** la valeur dans `memory.json`, sinon la relance suivante remet l'ancienne version.

Choisir les modèles par comparaison sur un vrai échantillon (qualité, coût, vitesse) avec un script de comparaison, et pas par réputation. Mettre les modèles en variables pour les changer sans toucher au code.

## 3. Mise en page dans chaque langue

- L'anglais est souvent plus court, l'allemand bien plus long : comparer les deux versions à 1440, 1024, 768 et 390 px. Regarder le nombre de lignes des titres et des boutons, et les débordements (script `creation-site/scripts/layout-check.mjs` sur les deux préfixes).
- Les deux versions gardent la même structure : toute nouvelle section existe dans les deux langues.
- Les insécables suivent la typographie de la langue (« 15 years », « No. 01 », « 30 min » sur une ligne).

## 4. Assistant IA multilingue

- La langue est un **réglage de session** (langue du site ou bouton dans le chat), jamais déduite du message.
- Le serveur place la consigne de langue en tête du prompt **et** sur le dernier message. Il donne au modèle le texte du site dans la bonne langue et les liens du bon préfixe.
- Contrôle des premiers mots de la réponse : une réponse dans la mauvaise langue est écartée et régénérée une fois.

## 5. Ce qui ne se traduit pas par une IA

Mentions légales, conditions générales et confidentialité : rédiger dans la langue source, puis faire traduire par un professionnel si un engagement juridique en dépend.

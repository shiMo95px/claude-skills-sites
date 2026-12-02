---
name: redaction-naturelle
description: Écrire ou relire tout texte visible d'un site, d'une app, d'un e-mail ou d'un post en français naturel, clair pour le client final, sans tournures d'IA, avec les mots-clés glissés dans des phrases fluides. Inclut la liste des tics interdits, un vérificateur automatique (slop-check) et la méthode de traduction ou de rédaction dans une autre langue via OpenRouter avec relecture indépendante. Déclencheurs : « rédige », « réécris », « wording », « textes du site », « phrase IA », « pas naturel », « traduis le site », « version anglaise », « accroche », « titre de section ».
---

# Rédaction naturelle : comme un pro qui parle à son client

Le test : un artisan, une RH ou un particulier lit la phrase à voix haute. Elle sonne comme quelqu'un du métier qui explique son travail, pas comme une publicité ni comme un robot.

## 1. Avant d'écrire

- **Pour qui ?** Le client final du projet (son métier, son niveau technique). Un plombier doit comprendre chaque phrase sans jargon.
- **Tutoiement ou vouvoiement ?** Choisir une fois, s'y tenir partout. Par défaut : vouvoiement sur un site, ton plus libre dans une interface interne.
- **Les vrais éléments** : faits, chiffres sourcés, cas réels, mots du client. **Rien d'inventé** (chiffre, client, avis, résultat, citation). S'il manque une information, la demander ou laisser un blanc « [à compléter] ».
- **Le mot-clé de la page** (voir `seo-mots-cles-silos`) et ses variantes.

## 2. Écrire

- **Phrases courtes**, 12 à 18 mots en moyenne. Une idée par phrase, 2 à 4 phrases par paragraphe.
- **Concret** : le geste, l'outil, la durée, le résultat observable. « Le devis part le soir même, avec la relance prévue à J+7 » plutôt que « Gagnez en efficacité ».
- **Titres de section qui disent quelque chose** : « Ce que je mets en place, selon votre métier », pas « Nos solutions ». Un titre de preuve qui assume : « Ils m'ont fait confiance ».
- **Prose d'abord** : une liste seulement quand le contenu est vraiment une liste, une seule par section au plus.
- **Longueurs variées** entre sections ; pas toujours trois éléments.
- **Typographie française** : espace insécable avant « : ; ? ! » et dans « 15 ans » ; guillemets « » ; **jamais de tiret cadratin « — »** (le remplacer par « : », une virgule, des parenthèses ou deux phrases).
- **Pas d'émoji** dans un site (de vraies icônes à la place). Dans un post de réseau social : 2 au plus, et seulement s'ils portent une information (📍 adresse, 📅 date).

## 3. Les mots-clés, sans que ça se voie

- Le mot-clé principal se place une fois, là où il est naturel : le H1, la première phrase de la réponse directe, un intertitre.
- On peut le **décliner** : pluriel, verbe (« automatiser vos devis » pour « automatisation des devis »), ordre des mots. Google comprend les variantes.
- Un secondaire = une phrase utile ou un intertitre, pas une liste de mots-clés en fin de page.
- Si la phrase devient bancale pour caser le mot exact, garder la phrase naturelle et placer le mot exact ailleurs (H2, FAQ, ancre d'un lien).
- Exemple :
  - **Bancal** : « Notre création site internet artisan est la solution création site vitrine pour artisans. »
  - **Naturel** : « Je crée des sites vitrines pour les artisans : vos chantiers en photos, vos zones d'intervention, et un bouton pour vous appeler. »

## 4. Interdits (bloquants)

Ouvertures et transitions creuses :
- « Imaginez », « concrètement », « dans un monde où », « à l'ère du », « de nos jours », « plongeons », « sans plus attendre » ;
- « le saviez-vous », « dans cet article », « nous allons voir », « en conclusion », « en résumé », « en somme » ;
- « il est important de noter », « il convient de », « force est de constater », « vous l'aurez compris », « au final », « qui plus est » ;
- « va plus loin », « C'est la vraie question », « Dans la pratique », « un peu comme », « Autre avantage », « et c'est tout ».

Marketing creux :
- « booster », « boostez », « propulsez », « révolutionner », « incontournable », « véritable levier », « véritable atout », « game changer » ;
- « clé en main », « solution innovante », « expérience unique », « au cœur de », « synergie », « écosystème », « passer au niveau supérieur » ;
- « éprouvé(e) », « le même ADN », « n'hésitez pas », « découvrez comment », « que vous soyez », « optimisez votre ».

Constructions d'IA :
- le contraste « ce n'est pas X, c'est Y » ou « pas seulement… mais » ;
- les listes de négations (« Pas de stress. Pas de frais. Pas de délai. ») ;
- les séries de trois par réflexe (« simple, rapide et efficace ») ;
- les questions rhétoriques auxquelles on répond soi-même (« Et si c'était votre tour ? », « Prêt à… ? ») ;
- les phrases nominales hachées pour faire de l'effet ;
- le point d'exclamation ;
- la phrase coupée au milieu pour tenir une longueur (mieux vaut une phrase complète plus courte).

Le tutoiement et le vouvoiement ne se mélangent pas.

Une liste de mots ne suffit pas : relire aussi le rythme. Si trois paragraphes de suite ont la même forme, en réécrire un.

## 5. Vérifier

```bash
node ~/.claude/skills/redaction-naturelle/scripts/slop-check.mjs content/pages/*.md
node ~/.claude/skills/redaction-naturelle/scripts/slop-check.mjs http://localhost:3000/ http://localhost:3000/services
```

**BLOQUANT** se corrige toujours. **À RELIRE** se juge : une phrase longue peut être juste. Puis une relecture à voix haute des titres, des boutons et de la première phrase de chaque section.

## 6. Textes générés par une IA dans un produit (posts, e-mails, accroches)

- **Une base éditoriale commune**, ajoutée à **chaque** prompt, quel que soit le ton choisi : interdits, typographie, vouvoiement, rien d'inventé. Les tons proposés sont des variantes, jamais des exceptions.
- **Contrôle en code après la génération**, car un prompt ne suffit jamais :
  - retirer le tiret cadratin ;
  - refuser une phrase bannie ;
  - vérifier que les chiffres viennent des données ;
  - régénérer une fois, sinon signaler.
- Garder les prompts à l'image (en anglais) hors de ces règles.

## 7. Autre langue que le français

Voir `references/multilingue.md` : traduction par un modèle fort, relecture par un modèle indépendant, contrôles en code, mémoire des phrases et contrôle de mise en page dans chaque langue.

# Images et vidéos générées, idées de hero

À utiliser quand le client a peu de photos. Les vraies photos du client passent toujours avant. Les images générées ne montrent jamais un faux client, un faux local ou un faux résultat présenté comme réel.

## 1. Où générer

Les offres gratuites changent souvent : vérifier les conditions et les droits d'usage commercial au moment du projet, puis le dire à l'utilisateur.

| Besoin | Options souvent gratuites ou peu coûteuses | Remarque |
|---|---|---|
| Images | Google AI Studio et Gemini (génération d'images), Google Whisk, Microsoft Designer et Bing Image Creator, Ideogram, Leonardo, Meta AI | Vérifier les droits commerciaux et la présence d'un filigrane |
| Vidéos courtes | Google Flow et Veo (selon l'offre du compte), Kling, Hailuo, Runway (crédits d'essai) | 5 à 8 s suffisent pour un hero |
| Payant à l'appel, via API | Treg (Seedream, GPT Image, Gemini Image, Veo, Seedance), Higgsfield si connecté | Coût affiché avant l'appel ; utile pour une série cohérente |
| Retouches | Suppression d'arrière-plan, agrandissement (upscale), recadrage | Toujours exporter en AVIF ou WebP |

## 2. Écrire un prompt qui donne un site unique

Structure (en anglais, les modèles la suivent mieux) :

```
[sujet précis et métier] , [action ou geste réel du métier] , [lieu crédible en France] ,
[lumière : heure, direction, matière] , [cadrage : focale, angle, place laissée au texte] ,
[direction artistique du site : palette exacte, grain, style photo ou illustration] ,
no text, no logo, no watermark, natural skin, no extra fingers
```

Exemple pour un plombier du Val-d'Oise :

```
French plumber's hands tightening a brass fitting under a kitchen sink, real apartment in Val-d'Oise,
late afternoon side light, warm tones, 35mm, low angle, negative space on the left for a headline,
palette ink #111 and honey #ffc233 accents, subtle film grain, documentary photo style,
no text, no logo, no watermark
```

Règles :
- **Une même direction artistique pour toute la série** : mêmes mots de lumière, de palette et de grain dans chaque prompt.
- Prévoir l'espace pour le texte (« negative space on the left ») et les deux formats : paysage (desktop), portrait 4:5 ou 9:16 (mobile).
- Générer 4 variantes, garder la meilleure, refuser les mains ou les visages déformés.
- Pour la vidéo : un seul mouvement de caméra lent (« slow dolly in »), 5 à 8 s, sans coupe, sans texte, en boucle propre.

## 3. Idées de hero qui changent du titre et de la photo

À proposer selon le métier, toujours avec une version mobile :
- **La forme du métier** : la vidéo dans la silhouette du logo, une goutte (plombier), une alvéole (marque de ruche), une feuille (paysagiste), qui s'ouvre au scroll.
- **Avant / après** au curseur (rénovation, paysagisme, esthétique), à vraies photos seulement.
- **Le geste en gros plan** filmé en vidéo courte et lente, avec la promesse en grand.
- **Le simulateur dans le hero** : « Combien de temps perdez-vous sur vos devis ? » avec un curseur, puis le résultat et l'action.
- **La carte vivante** : la zone d'intervention dessinée, les villes qui s'allument.
- **Le journal ou le carnet** : une une de journal vintage, un carnet de chantier (identité forte).
- **Les preuves en mouvement** : de vrais avis Google qui défilent lentement sous le titre.
- **Le texte-image** : un mot géant du titre qui laisse voir une vidéo à travers ses lettres.

Chaque idée doit garder le H1 en texte HTML, l'action visible au-dessus de la ligne de flottaison et un LCP sous 2,5 s.

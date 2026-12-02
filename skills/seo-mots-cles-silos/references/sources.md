# D'où viennent les règles

## Vidéos étudiées (décembre 2026)

**Vidéo 1, en anglais (YouTube `4IyJm1i__ag`) : un blog qui nourrit les pages de service**
- Des articles de blog gagnent la confiance de Google et transmettent leur poids aux pages de service.
- Méthode :
  - un fichier de mots-clés, une grappe par article ;
  - analyse des 3 premiers résultats, puis « prendre la moyenne » (longueur, structure) ;
  - texte dans la voix de l'auteur : vécu, vrais chiffres, histoires. Le texte d'IA brut est jugé mauvais.
- Une skill `blog` prend le mot-clé suivant sans en réutiliser un. Elle peut tourner tous les jours, mais : « pas mille articles d'un coup », un rythme normal.
- Toujours le même gabarit. Avant publication : sitemap, Search Console, demande d'indexation (environ 10 par jour).

**Vidéo 2, en français (YouTube `DVwzV9swFcA`) : un process SEO rigide**
- Un gabarit de page rigide, et un « process SEO » obligatoire à chaque page :
  - données structurées ;
  - au moins 3 liens internes entrants ;
  - des liens sortants ;
  - sitemap à jour.
- Des mots-clés « business » répétables (service + métier, service + ville réels), puis la demande d'indexation.

## Méthode writers-room (Julien Gourdon)

- Rôles séparés, chacun dans son propre contexte : recherche, intention, plan, rédaction, style, lisibilité, sens, liens, cohérence.
- Un fichier de configuration pour la voix, les règles dures, les phrases bannies, la banque de liens internes et les plafonds.
- Un vérificateur en code (`check_article.py`). Règle : « un modèle ne valide jamais lui-même son output sur des contraintes mesurables ».
- Boucle de correction de 3 passes au plus.
- Un `feedback.md` daté. Une règle est promue après 3 retours identiques.
- Liens : 3 à 5 internes, 3 externes au plus. Les sources primaires sont validées.

## Skills GitHub utilisées

- **claude-seo** (github.com/AgriciDaniel/claude-seo, v2.5.0) :
  - title de 30 à 60 caractères, mot-clé au début ;
  - description de 120 à 160 caractères, avec le mot-clé, sans répéter le title, avec une action propre à la page ;
  - un mot-clé principal par page et 5 à 8 secondaires, sans objectif de densité ;
  - repères de nombre de mots par type de page ;
  - E-E-A-T (la confiance d'abord), test « qui, comment, pourquoi » ;
  - Google indique qu'aucun balisage spécial n'est nécessaire pour les IA.
- **marketingskills** (content-strategy, site-architecture, copywriting) et **claude-skills** (topical-map) : silos, carte thématique, rédaction orientée client.
- Skills de sécurité utilisées en fin de projet : voir `securite-deploiement`.

## Règles Google à garder en tête

- Politiques anti-spam : pages en série où seule la ville change, contenus produits en masse sans valeur, bourrage de mots-clés.
- Mises à jour du système principal : l'utilité est jugée en continu, plus par une mise à jour à part.
- Pas de résultats enrichis FAQ pour les sites ordinaires.
- Search Console fait foi. Les scores des outils tiers sont des estimations.

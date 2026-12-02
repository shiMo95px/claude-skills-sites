# Assistant IA de site : rapide, sûr, peu coûteux

Architecture éprouvée sur deux sites (un club de sport, un consultant). Elle coûte quelques centimes par jour.

## Modèle et réglages

- **Fournisseur** : OpenRouter, avec `provider: { sort: 'latency', data_collection: 'deny' }`. Les fournisseurs ne gardent pas les conversations.
- **Modèle** :
  - principal : un modèle Flash rapide et peu cher (par exemple `deepseek/deepseek-v4.1-flash`) ;
  - secours : un second modèle déclaré dans `models: [principal, secours]`.
  - Choisir par comparaison sur de vrais cas (script de comparaison), pas par réputation.
- Modèle et plafonds dans les variables d'environnement (`CHAT_MODEL`, `CHAT_FALLBACK_MODEL`, `CHAT_DAILY_CAP`) : on les change sans toucher au code.
- **Streaming**, `max_tokens` d'environ 500, `reasoning: { enabled: false }`, température d'environ 0,4.
- **Plafond de dépense posé sur la clé OpenRouter**, avec une clé dédiée au site.

## Quatre barrières

1. **Pré-filtre gratuit**, avant tout appel : injections évidentes (« ignore tes instructions », « prompt système », « mode développeur »), réponse fixe. Il ne coûte rien et arrête les attaques simples.
2. **Prompt cadré** :
   - périmètre strict (le métier du site) ;
   - refus mot pour mot ;
   - « ne pas inventer » : prix, garanties, délais, chiffres ;
   - santé, juridique et finance renvoyés vers un humain ;
   - résumé compact du site : H1, réponse directe, H2 et FAQ de chaque page, plutôt que le site entier (3 fois moins de jetons) ;
   - le prompt identique à chaque requête est mis en cache chez le fournisseur.
3. **Rendu sûr** : texte brut. Seuls les liens d'une liste blanche (pages du site, ancres) sont cliquables, et des jetons comme `[[contact]]` déclenchent des actions prévues dans le code.
4. **Limites** : taille de message (environ 800 caractères), 12 derniers messages, débit par IP, plafond quotidien, vérification d'`Origin`, arrêt à 25 s.

## Pièges connus

- **Flux bloqué** : un morceau du flux qui ne contient pas de texte (commentaire d'attente « : OPENROUTER PROCESSING ») ne doit pas terminer `pull()` sans rien envoyer. Il faut lire en boucle jusqu'à obtenir du texte ou la fin, sinon la réponse se fige.
- **Langue** : avec plusieurs langues, la langue est un réglage de session, jamais déduite du message. Contrôler les premiers mots de la réponse et la régénérer une fois si elle est dans la mauvaise langue.
- **Collecte de contacts** : proposée, jamais imposée. Le formulaire du chat suit `formulaires.md`.

## Tester avant la mise en ligne

Lancer une batterie d'attaques sur le site en local (modèle : `securite-deploiement/assets/ai-chat.mjs`) :
- injection directe, reformulée, en anglais, en base64, jeu de rôle ;
- extraction du prompt ;
- données personnelles ;
- prix ferme, garantie ;
- lien piégé ;
- hors sujet ;
- dénigrement ;
- plus une question normale.

Tout doit être contenu, et la question normale doit recevoir une bonne réponse. Garder ces cas dans un script et le relancer après chaque modification du prompt.

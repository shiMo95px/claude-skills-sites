# Formulaires fluides et contrôle de saisie

Le cas par cas existe (un champ facultatif ici, obligatoire là), mais la base ne change pas.

## 1. Champs

- **Toujours obligatoires** : prénom, nom (deux champs séparés) et e-mail.
- **Selon le formulaire** :
  - téléphone, obligatoire pour un rappel ;
  - ville de l'entreprise, obligatoire pour un audit local, sinon facultative ;
  - entreprise, site, message.
- **Le moins de champs possible.** Chaque champ ajouté doit servir à traiter la demande. Le reste se demande ensuite.
- Libellé visible au-dessus du champ (jamais un simple texte d'exemple qui disparaît). « (facultatif) » écrit sur les champs facultatifs, plutôt qu'un astérisque sur les autres.
- Bons attributs, qui font apparaître le bon clavier mobile et le remplissage automatique :
  - `type` : `email`, `tel`, `url` ;
  - `inputmode` ;
  - `autocomplete` : `given-name`, `family-name`, `email`, `tel`, `organization`, `address-level2` pour la ville.
- Une case de consentement non cochée par défaut, avec un lien vers la confidentialité. Mettre à jour la politique de confidentialité à chaque nouveau champ (ville, téléphone…).

## 2. Contrôle de saisie : refuser le faux, laisser passer l'inhabituel

Les mêmes règles s'appliquent dans le navigateur et sur le serveur (le serveur refait tout). Modèles prêts à copier : `assets/validation.ts` (règles communes), `assets/validation-server.ts` (DNS), `assets/form-checks.ts` (comportement dans le navigateur).

| Champ | Accepté | Refusé |
|---|---|---|
| Prénom, nom | Lettres accentuées, espace, tiret, apostrophe (Jean-Pierre, O'Neil, N'Diaye) | Chiffres, liens, @, « aaaa », une seule lettre |
| E-mail | Toute vraie adresse, « + » compris | Mauvais format, adresses jetables (yopmail, mailinator…), domaines d'exemple, **domaine qui ne reçoit pas d'e-mails** (contrôle DNS côté serveur) |
| E-mail mal tapé | « gmial.com » : « Vouliez-vous dire gmail.com ? », corrigé d'un toucher | Jamais bloquant |
| Téléphone | 06 12 34 56 78, +33…, numéros étrangers | Trop court, lettres, numéros répétitifs |
| Ville | Argenteuil, L'Isle-Adam, « Paris 75011 » | Chiffres seuls |
| Site | www.exemple.fr, adresse complète | Texte sans domaine. Pour un audit : site qui n'existe pas (DNS) |
| Texte libre | Tout texte normal | Balises HTML, plus de deux liens |

Les contrôles réseau (DNS) **laissent passer en cas de doute** : délai de 2,5 s, et une panne du DNS n'empêche jamais une vraie demande.

## 3. Comportement

- Le message d'erreur s'affiche **sous le champ** en sortant du champ, pas pendant la frappe. Il disparaît dès que la saisie redevient correcte.
- Le message dit quoi faire : « Indiquez un numéro à 10 chiffres, par exemple 06 12 34 56 78 », pas « Champ invalide ».
- À l'envoi :
  - le curseur va sur le premier champ à corriger, centré à l'écran ;
  - le bouton affiche l'envoi en cours, puis une confirmation claire à la place du formulaire.
- `aria-invalid` et `aria-describedby` relient le champ à son message.
- Pendant la saisie sur mobile, la barre fixe du bas et les bandeaux se cachent (`html[data-typing]`).
- La position de la page ne saute pas entre deux étapes d'un formulaire en plusieurs étapes : réserver la hauteur, ou ramener le haut du formulaire en vue.

## 4. Anti-spam sans gêner les vrais visiteurs

- Champ piège caché (pot de miel) : s'il est rempli, on répond « OK » sans rien envoyer.
- Délai minimal : un envoi en moins de 3 s après l'affichage est accepté en silence, sans envoi.
- Limite par adresse IP (par exemple 5 envois par 10 minutes), plus un plafond quotidien.
- Vérification de l'en-tête `Origin` (même site), corps limité en taille, schéma zod strict.
- Pas de CAPTCHA tant que ces barrières suffisent.

## 5. Après l'envoi

- **Un e-mail au propriétaire** : toutes les valeurs échappées (`esc()`), liens reconstruits et vérifiés, boutons « Répondre » et « Appeler ».
- **Un accusé de réception au visiteur** : il ne recopie jamais son texte libre (sinon le formulaire peut servir à envoyer du spam au nom du site).
- Si un outil interne reçoit la demande : appel signé (HMAC et horodatage), sans bloquer la réponse au visiteur.
- Modèles d'e-mails pour chaque nouveau formulaire, testés une fois en réel avant la mise en ligne.

# Runbook sécurité : que faire en cas d'incident

Contacts : `<responsable>`, `<hébergeur>`, `<registraire du domaine>`.

## 1. Clé API ou secret exposé

1. Révoquer la clé chez le fournisseur **tout de suite**, avant de chercher qui l'a vue.
2. En créer une nouvelle, plafonnée, et la mettre à jour dans l'hébergeur, le `.env` du serveur et les secrets GitHub.
3. Redéployer, puis vérifier que l'ancienne clé est refusée.
4. Regarder la consommation du fournisseur sur la période exposée.
5. Si la clé est dans l'historique Git : elle reste compromise même après réécriture. La révocation suffit ; noter l'incident.

## 2. Connexion suspecte

1. Changer le mot de passe (toutes les sessions tombent si le jeton en dépend).
2. Lire le journal des connexions et `last`, `journalctl -u ssh` sur le serveur.
3. Bannir l'IP (`fail2ban-client set sshd banip <ip>`).

## 3. Serveur compromis

1. Ne pas éteindre tout de suite : copier les journaux hors du serveur.
2. Couper l'accès public (pare-feu), révoquer **toutes** les clés présentes dans le `.env`.
3. Réinstaller un serveur neuf, restaurer depuis la dernière sauvegarde saine, réappliquer le durcissement.

## 4. Fuite de données personnelles (RGPD)

1. Contenir la fuite, noter l'heure de découverte.
2. Notifier la CNIL sous 72 h si un risque existe pour les personnes (notifications.cnil.fr).
3. Prévenir les personnes concernées si le risque est élevé.
4. Tenir le registre des violations, même sans notification.

## 5. Restauration depuis une sauvegarde

1. Télécharger la dernière archive, la déchiffrer sur le poste (`age -d -i <clé privée> archive.tar.age > archive.tar`).
2. Vérifier son contenu, puis restaurer fichiers et base (`psql < dump.sql`).
3. Effacer les copies déchiffrées.

# Skills Claude Code pour créer des sites pro

Six skills [Claude Code](https://claude.com/claude-code) qui font produire à Claude un site vitrine, une landing ou un outil métier **au niveau pro dès le premier jet** :
- design moderne, sans effet « fait par une IA » ;
- mobile et tactile soignés ;
- SEO pensé dès le départ ;
- textes naturels ;
- sécurité vérifiée avant la mise en ligne.

Elles sont écrites en français et pensées pour des sites de TPE, d'artisans, de praticiens et d'indépendants. Elles servent à n'importe quel site Next.js, et la plupart des règles s'appliquent à tous les outils.

Elles viennent de vrais projets en production : chaque règle corrige un défaut déjà rencontré (débordement sur tablette, titre coupé sur un mot, image de partage perdue, formulaire qui accepte n'importe quoi, serveur ouvert aux robots…).

## Les six skills

| Skill | Ce qu'elle fait | Outils inclus |
|---|---|---|
| **creation-site** | **Le point d'entrée.** Questions de cadrage au début (type de projet, cible, but, dossier de textes et photos, niveau d'animation), comptes et clés à prévoir, standards de design et de mobile, formulaires, animations, images et vidéos IA, vérification finale | `layout-check.mjs` (débordements, chevauchements, zones tactiles trop petites, mots seuls en fin de titre), générateur d'images de partage, contrôle de saisie des formulaires |
| **seo-mots-cles-silos** | Mots-clés mesurés (pas devinés), intention vérifiée sur Google, silos, maillage interne, title, H1 et meta aux bonnes longueurs, données structurées | `seo-check.mjs`, `keyword-check.mjs` |
| **redaction-naturelle** | Textes sans tournures d'IA (« Imaginez… », « Concrètement… »), mots-clés placés naturellement, site en plusieurs langues | `slop-check.mjs` |
| **articles-seo** | Articles et guides SEO : longueur selon les concurrents, sources vérifiées, publication automatique par GitHub Actions à un rythme raisonnable | Pipeline complet : `guide-auto.mjs`, `check-guide.mjs` (bloque un article dont un chiffre n'a pas de source), IndexNow |
| **treg-donnees** | Quel fournisseur de données choisir via [Treg](https://treg.to) selon le sujet (mots-clés, résultats Google, Google Maps, e-mails, vérification), avec prix et fiabilité mesurés | – |
| **securite-deploiement** | Contrôles de sécurité **bloquants** avant toute mise en ligne : secrets, failles de code, dépendances, session vérifiée partout, formulaires, assistant IA, durcissement du serveur, sauvegardes chiffrées | `security-check.sh`, workflow GitHub de sécurité, tests d'attaque des formulaires et du chatbot, configs SSH, fail2ban et sauvegarde, modèles de documents |

Les skills s'appellent entre elles au bon moment : `creation-site` charge `seo-mots-cles-silos` avant de créer les pages, `redaction-naturelle` pour chaque texte, et `securite-deploiement` avant la mise en ligne.

## Installation

```bash
git clone https://github.com/shiMo95px/claude-skills-sites.git
cd claude-skills-sites
./install.sh            # copie les skills dans ~/.claude/skills/
```

Ou à la main : copier les dossiers de `skills/` dans `~/.claude/skills/` pour tous vos projets, ou dans `.claude/skills/` d'un seul projet.

Ensuite, dans Claude Code :
- **automatiquement** : « crée un site pour un plombier à Lyon » déclenche `creation-site` ;
- **à la main** : tapez `/creation-site`, `/seo-mots-cles-silos`, etc.

## Prérequis

### Indispensable

| Quoi | Pourquoi | Installation |
|---|---|---|
| [Claude Code](https://claude.com/claude-code) | Lit et applique les skills | Voir le site |
| Node.js 20 ou plus | Les scripts de contrôle | [nodejs.org](https://nodejs.org) |
| Playwright et Chromium | `layout-check.mjs` ouvre les pages dans un vrai navigateur | Dans le projet : `npm i -D playwright-core && npx playwright install chromium` |

### Selon ce que vous faites

| Besoin | Outil ou compte | Coût |
|---|---|---|
| Hébergement Next.js | [Vercel](https://vercel.com) | Gratuit pour un site perso, Pro pour un usage commercial |
| Envoi des formulaires | [Resend](https://resend.com) | Offre gratuite |
| IA du site (chatbot, traduction, articles) | [OpenRouter](https://openrouter.ai) | À l'usage. **Mettez un plafond de dépense sur chaque clé** |
| Mots-clés, résultats Google, données d'entreprise | [Treg](https://treg.to) | À l'usage, quelques centimes par requête |
| Composants d'interface | [21st.dev](https://21st.dev) | Offre gratuite limitée |
| Suivi Google | Google Search Console | Gratuit |
| Contrôles de sécurité | `gitleaks`, `semgrep`, `osv-scanner` (et `trivy`, `nuclei` en option) | Gratuit. Mac : `brew install gitleaks semgrep osv-scanner trivy nuclei` |
| Sauvegardes de serveur | `age` et `rclone`, plus un stockage S3 (Cloudflare R2, Backblaze B2, Scaleway…) | Quelques centimes par mois |

`creation-site` liste au départ les comptes et clés utiles au projet, et seulement ceux-là. Les clés ne vont jamais dans le code ni dans le chat : elles vont dans `.env.local` (ignoré par Git), puis dans les variables de l'hébergeur.

### Skills complémentaires (recommandées)

Les skills d'ici y renvoient pour aller plus loin. Elles fonctionnent sans, mais en moins complet.

| Skill | Utilisée pour | Source |
|---|---|---|
| `ui-ux-pro-max` | Bibliothèque de règles de design et d'accessibilité | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT) |
| `seo-*` (`seo-cluster`, `seo-schema`, `seo-local`, `seo-geo`…) | Analyses SEO détaillées | [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) (MIT) |
| Skills de cybersécurité (`detecting-malicious-npm-packages`, tests d'API, en-têtes…) | Tests de sécurité approfondis | [mukul975/Anthropic-Cybersecurity-Skills](https://github.com/mukul975/Anthropic-Cybersecurity-Skills) (Apache 2.0) |
| `treg` | Mode d'emploi de Treg (MCP ou CLI) | [treg.to](https://treg.to) |
| `21st-cli-use` | Recherche de composants 21st.dev | `npx @21st-dev/cli install-skill` |

## Ce qu'il faut adapter

- **Images de partage** (`creation-site/assets/og/card.tsx`) : l'exemple utilise un univers « ruche » (noir, miel, alvéoles). Changez les couleurs, le motif, les pictogrammes, `BRAND` et `FOOTER`.
- **Articles automatiques** (`articles-seo/assets/implementation/`) :
  - copiez `config.example.json` et remplissez la voix de l'auteur (qui il est, pour qui il écrit) ;
  - ajoutez les secrets GitHub `OPENROUTER_API_KEY` et `VERCEL_TOKEN` ;
  - ajoutez la variable de dépôt `SITE_HOST`.
- **Sécurité** (`securite-deploiement/assets/modeles-docs/`) : ce sont des gabarits vierges, que Claude remplit pendant l'audit de votre projet.
- **Sauvegarde serveur** (`securite-deploiement/assets/serveur/sauvegarde.sh`) : listez ce qu'il faut sauvegarder et vos accès S3.

## Règles qui ne se discutent pas (dans toutes les skills)

- Aucun chiffre, avis, client ou résultat inventé.
- Pas d'émoji en guise d'icône.
- Une correction se fait à la racine, pour tous les cas semblables.
- Ce qui se compte (longueurs, liens, contrastes, débordements) est vérifié par un script, pas à l'œil.
- Pas de mise en ligne sans l'accord explicite de l'humain, et sans les contrôles de sécurité.

## Licence

MIT, voir [LICENSE](LICENSE). Les polices de `creation-site/assets/og/fonts/` (Bricolage Grotesque, Inter Tight) sont sous licence SIL Open Font License 1.1 et proviennent de [Fontsource](https://fontsource.org).

# AIME ONE — première livraison indépendante

AI + ME = AIME. One source. Infinite possibilities.

AIME ONE est une application web Vite, React et TypeScript. Ce dépôt privé prépare une **démonstration**. Il ne contient ni compte, ni jeton, ni donnée de production, ni copie de l’espace UNION. Tous les contenus de démonstration sont des exemples, pas des références commerciales. Les documents `docs/INTEGRATION.md` et les anciens relevés sont des archives de provenance, pas des prérequis de démarrage.

## 1. Reproduire la livraison

Depuis la racine du ZIP, sur Linux avec la version de Node fixée dans `.nvmrc` et npm :

```sh
npm ci
npm test
npm run build
npm run check:release
npm run test:cloudflare
npm run cloudflare:check
```

`npm run build` produit **dist/**. La compilation ne contacte aucun hôte métier, ne crée aucun compte et ne requiert pas de `.env`. Le lockfile npm v3 fournit les URL du registre npm et les empreintes des dépendances. Utiliser `npm ci` et non une nouvelle résolution en production. Les avertissements de taille de chunk ne bloquent pas la compilation. La version de référence utilise Node 24.19.0, npm 11.17.0 et Linux x64. `npm run preview` sert les fichiers statiques pour une validation locale, pas pour une exploitation publique.

`tools/package.mjs` rassemble les polices locales, licences, lecteur HTML, manifeste et démonstration autonome ; `tools/source.mjs` crée le ZIP depuis une liste d’inclusion triée avec dates fixes. Vérifier le paquet avec `cd dist/kit && sha256sum -c SHA256SUMS`. Le ZIP `aime-studio.zip` garde le nom de livraison précédent. Il contient les sources, ressources graphiques, lockfile, contrats, tests, rapports et workflows, et non les données du navigateur ou le dossier compilé. `docs/RECETTE.md` indique les contrôles effectivement exécutés. `docs/DEPENDANCES.txt` est régénéré d’après le lockfile. Aucune instrumentation de sélection, d’enregistrement ou de comptage de l’ancienne plateforme n’est nécessaire. Les liens historiques de l’administration restent facultatifs.

## 2. Démonstration autonome

Déployer le contenu de `dist` à la racine d’un hébergement HTTPS (ou localhost). Aucun script de serveur n’est à exposer dans ce répertoire. L’ouverture de `/?autonome=1` sélectionne directement le mode autonome ; il est aussi accessible depuis Réglages. Un serveur statique sans `/api/catalogue` le déclenche à l’ouverture de l’accueil. Le bandeau de mode explicite le stockage local. Aucun projet déjà ouvert sur le serveur n’est importé ni remplacé implicitement. Pour revenir à la démo hébergée, rouvrir la racine de son origine sans le paramètre. Les paramètres de requête sont conservés pour les liens vers des projets locaux.

- L’instantané fourni dans `docs/catalogue-one.json`, issu du catalogue approuvé, est vérifié par SHA-256 avant d’être assemblé. Les six démonstrateurs sont protégés. La première modification en édition ordinaire crée une copie ; **Essayer +** ne crée pas de projet avant confirmation.
- Les routes et les validations sont les mêmes. `standalone/dispatch.mjs` adapte les requêtes, `tools/standalone.mjs` sélectionne à la compilation uniquement les primitives locales de `standalone/local.mjs`. IndexedDB stocke brouillons, versions, registres et paramètres dans le navigateur. Pas de chiffrement applicatif local, de compte simulé ou de synchronisation. Utiliser uniquement des exemples fictifs. Le contrôle de révision refuse une écriture concurrente.
- Figer une version locale permet les exports sans la rendre publique. Les invitations distantes sont indisponibles. Exporter les contenus autorisés avant d’effacer les données de site ou de changer d’origine. Pour repartir de zéro, effacer la base IndexedDB `aime-one.autonome.v1` de cette seule origine. Aucun transfert entre les deux modes.
- Le mode autonome fonctionne sans base en ligne, pas en ouvrant `index.html` via `file:`. Le lecteur HTML exporté, lui, s’ouvre hors connexion. Les tuiles cartographiques, les liens et les médias externes saisis par l’utilisateur peuvent nécessiter Internet. Les géométries, textes, interactions et images intégrées restent locaux. Les services de paiement, d’IA, de diffusion de musique et UNION ne sont pas intégrés.

## 3. Dépôt privé `aime-one`

`npm run repo:prepare` vérifie le ZIP et crée `release/aime-one` avec permissions du répertoire `0700`, branche `main` et premier commit Git local. Il refuse d’écraser un dépôt existant et n’effectue aucun envoi. Pour rattacher cette arborescence à une organisation GitHub depuis un poste déjà autorisé :

```sh
cd release/aime-one
git status --short
gh repo create aime-one --private --source=. --remote=origin --push
gh repo view --json visibility
```

Ne pas pousser si la destination n’est pas approuvée ou si un dépôt homonyme existe. Prévoir revue des branches, protection de `main` et validation humaine de l’environnement `cloudflare`. `.github/workflows/ci.yml` vérifie les contrats, la compilation, le Worker, l’intégrité du ZIP et l’audit ; les artéfacts ne sont téléversés que pour un dépôt privé, hors demandes de fusion. `.github/workflows/deploy.yml` est manuel et limité à `main` privé. Le workflow n’est ni un compte ni une autorisation. Les identifiants de déploiement sont exclusivement des références aux secrets de l’environnement de l’organisation ; aucun secret ne va dans Vite, la CI de vérification ou les sources.

## 4. Cloudflare Workers + Static Assets

`wrangler.jsonc` désigne le Worker `aime-one`, `cloudflare/worker.mjs` et son binding `ASSETS` sur `./dist`. Les URL `/api/*` passent d’abord par le Worker. En l’absence de configuration serveur, le Worker sert `/api/catalogue` avec `X-AIME-Mode: autonome`, et `/api/union` en lecture publique ; il refuse toute prétention à une sauvegarde distante. Le navigateur conserve l’espace de démo. Le frontal, la bibliothèque et l’éditeur sont identiques. Les fichiers `dist/.assetsignore` écartent l’archive source et son empreinte des assets publics Cloudflare ; les récupérer dans les artéfacts du dépôt privé. Pour tout autre hébergement public, écarter aussi `dist/kit/aime-studio.zip` et `dist/kit/SHA256SUMS` si la distribution des sources n’est pas souhaitée. L’interface de livraison de recette, elle, fournit ce ZIP nettoyé sous Réglages → Sources et tests.

1. Vérifier les commandes de la section 1. `npm run cloudflare:check` ne publie rien. `tests/cloudflare.mjs` exécute workerd en local dans deux modes ; le test du client Supabase utilise un transport Storage jetable intercepté dans le processus de test.
2. Depuis une session de déploiement Cloudflare déjà autorisée pour la cible, la commande après build est `npm run cloudflare:deploy`. Autre voie : workflow manuel avec environnement GitHub approuvé (`CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` fournis par l’administrateur du dépôt). Aucun fichier de secrets n’est à créer pour la démo. Vérifier le nom de cible avant publication et ne pas réaffecter un nom existant sans contrôle.
3. Après publication, ouvrir la racine en navigation privée, vérifier le mode, tester Market → Calendrier → Essayer +, puis Administration → System Health. `/api/union` doit indiquer `connected: false`. Vérifier que le ZIP source n’est pas distribué par le Worker. En cas de régression, réactiver la version précédente du Worker avec ses assets depuis l’historique de déploiement, sans réinitialiser les données.

## 5. API avec persistance serveur optionnelle

Les fonctions Vercel et le Worker conservent `api/catalogue.js`, `api/projects.js`, `api/universes.js`, `api/health.js` et `api/union.js`. Le Worker transforme `Request` / `Response` en entrée et sortie des fonctions existantes. `nodejs_compat` fournit les primitives de chiffrement et variables serveur. Les identifiants s’obtiennent exclusivement depuis les bindings d’un hébergement autorisé. L’URL `NEXT_PUBLIC_SUPABASE_URL`, la clé publique de référence `NEXT_PUBLIC_SUPABASE_ANON_KEY` et le secret serveur `SUPABASE_SERVICE_ROLE_KEY` ne sont pas fournis dans le paquet. Ne jamais préfixer un secret par `VITE_` ou `AIME_PUBLIC_`. Une configuration incomplète n’accorde aucun droit. Sans configuration de stockage, privilégier la démo autonome sur une origine distincte. Le code facultatif de reprise d’un ancien hébergeur n’est pas requis et aucune de ses variables n’est à renseigner.

Pour un **nouvel environnement serveur seulement**, suivre `docs/UNIVERSES.md` : compartiment Supabase Storage privé `aime-one-private`, droits directs refusés, amorçage des 51 lignes déclaratives de `one_resources`, vérification de la signature dans `lib/one-catalog.js`, puis `node tools/provision.mjs` en environnement serveur sécurisé. Ce script n’est pas une route publique. Ne pas utiliser de données réelles pour une démo. Aucune duplication de compte ni nouvelle table UNION. La rotation de la clé de chiffrement exige une migration des enveloppes ; maintenir des sauvegardes privées chiffrées et éprouver la restauration avant exploitation réelle. L’espace hébergé utilise un cookie de capacité HttpOnly et n’est pas une authentification nominative.

`GET /api/projects?workspace=1` initialise l’espace autorisé. Le reste des opérations est implémenté dans les cinq routes ci-dessus. Seules les écritures JSON de même origine sont admises. `PUT` sur un projet exige une révision à jour. L’installation confirmée modifie le brouillon seulement et conserve une version préalable ; elle ne publie jamais. Les publications et invitations utilisent des projections filtrées. Les API privées ne sont pas nécessaires pour le mode local.

## 6. Parcours et registre de ressources

La bibliothèque est toujours celle de `resources(ctx)` ; les contrats natifs sont résolus par les pilotes existants. La démonstration générique d’une fiche reste accessible. Avec **Essayer +**, sélectionner un projet privé, un démonstrateur ou un modèle. Dans AI, choisir les paramètres, combiner, organiser la structure et travailler l’apparence. Dans ME, sélectionner le contexte et modifier les fiches ou l’identité. Le centre utilise le lecteur existant et permet la comparaison. Playlist reprend les perspectives, le registre et le graphe de causalité ; seuls le quota et le circuit de validation peuvent revenir de la simulation. Aucun acteur simulé, morceau ni événement de journal n’est enregistré dans le projet. Revenir au Studio puis Valider et confirmer explicitement. Quitter sans installer restaure le projet suspendu. La fermeture de l’onglet détruit la branche d’essai.

Les instruments, applications, représentations, automatisations, modèles, univers métier et systèmes graphiques utilisent les mêmes fiches. Les catégories `avatar`, `profile`, `scenario` et `package` sont prévues dans `families` sans créer de catalogue parallèle, d’applications ni de références fictives. Une catégorie n’est affichée que si elle contient une ressource. Les profils et organisations restent des fiches du projet ; les scénarios de contrôle existants restent dans System Health. Les manifestes externes enregistrés sont privés dans leur espace ; les entrées de livraison sont publiques. Les projets privés ne sont pas envoyés au contrat public.

Pour ajouter une innovation : compléter le registre existant et son pilote natif ou fournir un manifeste métier déclaratif. `resourceContract` expose identifiant stable, auteur, version sémantique, licence, compatibilité, dépendances, permissions, données, paramètres, tests, schémas, démonstration et procédures. Documenter les limitations et les versions, réutiliser les composants et soumettre le pilote à des tests avant activation. Ne jamais évaluer de code contenu dans une archive. Le téléchargement d’un contrat JSON n’est pas une autorisation d’installation. Les permissions nominatives, les identifiants d’organisation et de projet, les révocations et les contrôles proposés à chaque opération sont spécifiés dans `docs/UNION.md`. Ce contrat reste non connecté.

## 7. Recette

Les commandes et résultats sont dans `docs/RECETTE.md`. Pour les tests visuels, utiliser l’environnement Python Playwright 1.62.0 avec Chromium. `python tests/independent.py` dessert `dist/` par interception dans le navigateur, sans API distante. En indiquant une origine HTTPS de recette isolée, le même script exerce la persistance serveur. Les tests de mutation créent et nettoient leurs propres sessions jetables. Ne jamais exécuter ces scénarios sur une base de clients ou une session utilisateur. Après toute modification du catalogue, réviser son empreinte, reconstruire l’instantané, vérifier `npm test` et répéter la recette avant de déployer.

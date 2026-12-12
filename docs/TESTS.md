# AIME ONE — Première livraison indépendante

Le rapport de la livraison est `docs/RECETTE.md`, accompagné de `docs/mesures-release.json`. Les sections ci-dessous sont les campagnes antérieures, conservées pour comparaison. Les mesures ne constituent pas une certification.

# AIME ONE — Playlist collaborative et simulation multi-acteurs

Le 12 décembre 2026 à 11:47:21 UTC, les 21 scénarios System Health exécutés sur la démonstration ont chacun renvoyé `ok`. Le détail est dans `docs/mesures-playlist.json`. Les résultats ne sont pas utilisés pour préremplir le panneau de contrôle. Aucune vérification de production ni de connexion à UNION.

- `node tests/playlist.mjs` : essai initial isolé sur les données fictives du catalogue. Le test vérifie le quota, les transitions d’état, le changement de validateur, la protection des actions, les doublons, le classement, le conducteur, la suspension d’une dépendance, les conflits de version et le retour arrière. Le jeu de départ et la seconde simulation restent inchangés.
- `python tests/playlist_ui.py <origine-démo> --local --installation` puis sans `--local` : essai du build local puis de l’interface déployée. Recherche de piste, proposition libre, refus motivé, validation, transfert immédiat vers la régie, modification de moment, ordre, note et indicateurs de préparation et diffusion. Contrôle du graphe et de son journal, des six perspectives, des permissions fictives, des règles AI et des modifications de données ME. Bascule à 375 px et remise à zéro. Aucune requête de mutation à l’API AIME ONE observée dans les phases de simulation.
- L’option `--installation` exécute séparément un consentement explicite sur un brouillon privé jetable. Les paramètres d’installation sont retrouvés à la réouverture ; le projet relu, y compris sa révision, est identique avant et après l’expérience. Nettoyage de la copie d’essai. Aucune suggestion expérimentale conservée dans le projet.
- Contrôles de non-régression rejoués : `npm test`, `tests/capabilities.mjs`, `tests/storage.mjs`, `tests/permissions.mjs`, `tests/universes.mjs`, `tests/panels.py`, `tests/manager.py`, `tests/interactions.py`, `tests/instruments.py` et `tests/browser.py`. Le lecteur HTML de référence a fonctionné sans stockage d’origine et sans requête HTTP dans le contexte hors ligne.

Il s’agit de projections synchronisées d’une session de simulation en mémoire, et non d’une expérience entre comptes distants. Aucun son n’a été lu, aucun service musical, espace réel UNION ou canal de notification n’a été utilisé. L’essai avec un véritable espace UNION autorisé reste à réaliser après raccordement.

---

# AIME ONE — Panneaux AI / + / ME

Le 12 décembre 2026, le test `python tests/panels.py <origine-démo> --local` a été exécuté sous Chromium avec le build local `dist/`, dans un contexte de navigateur neuf. Les appels aux API de démonstration AIME ONE sont réels. Le test travaille sur les démonstrateurs intégrés, pas sur des données UNION, et nettoie les deux brouillons privés créés sans publier. Enlever `--local` pour tester la version déployée.

- Le Mont Noir — 365 : alignement dans AI et saisie du titre dans ME, contrôlés dans la même simulation avant l’enregistrement. Annuler/Rétablir, identité, exclusion des notes privées, masquage et retour du hero vérifiés.
- Bureau : deux séparateurs testés à la souris et au clavier, repli et réouverture à la largeur précédente, double-clic de réinitialisation et agrandissement du canevas.
- Camille & Louis, à 375 px : bascules AI, + et ME, réglage d’alignement, texte, changement de page et maintien de la vue Calendrier. Le titre du brouillon a été relu après rechargement.

Les panneaux réutilisent le store, la projection filtrée et le lecteur existants. Le nom ME — UNION ne signale pas une connexion distante. Les tests ci-dessus ne vérifient aucun droit ni service réel d’UNION.

---

# Journal d’exécution — AIME ONE / Instruments et Market

**Périmètre : démonstration AIME ONE uniquement.** L’archive et les services d’UNION n’étant pas disponibles, aucun espace réel UNION n’a été lu, ouvert, modifié ou publié. Le contrat `aime-one/union/v1` est décrit dans `docs/UNION.md`. Le catalogue ne déclare pas de liaison active. Aucune création de compte, activation ou transaction commerciale.

## Contrôles de cette évolution

- `node tests/capabilities.mjs` : données issues de l’instantané du catalogue, contrôle des contrats des 18 entrées, installation et retrait des 16 capacités natives installables, refus des dépendances manquantes ou utilisées et des paramètres inconnus. Les deux autres entrées sont la fonction système Administration et l’exemple de validation de champ Formulaires, qui ne fournit pas de collecte. Réimport des réglages du calendrier, isolation de la source et restauration. Le port de compatibilité est éprouvé **localement sur un adaptateur de test**, y compris refus pour mauvais projet, identité non vérifiée, sujet différent, rôle absent, organisation incorrecte, autorisation expirée, refusée ou révoquée, publication non confirmée et révision périmée. Cela ne constitue pas un test de bout en bout avec UNION.
- `python tests/instruments.py <origine-démo>` : projet de référence créé explicitement avec le modèle culturel, publication d’une version de recette, ouverture de la démonstration, migration du calendrier de 1.0.0 vers 1.1.0, contrôle du dimanche en première colonne et propagation d’un titre de fiche dans l’agenda. Retrait et réinstallation sans créer de seconde instance ni changer la version déjà publiée. Le projet temporaire est retiré après l’essai.
- `node tests/permissions.mjs <origine-démo>` : essais supplémentaires d’installation par un autre espace (404), d’usurpation de rôle (403), sans confirmation et avec paramètres invalides (400), et de modification des références par la sauvegarde ordinaire (403). Relecture de la révision inchangée. Les essais de confidentialité, de révocation d’invitation et de concurrence antérieurs restent inclus.
- `node tests/universes.mjs <origine-démo>` : lecture du contrat public sans compte, installation et configuration sur le projet de mariage natif, interactions avec les univers et conservation de la publication. Les opérations distantes du port UNION ne sont pas ouvertes. Les noms de schémas ne sont pas des données et ne confèrent aucun droit.
- `python tests/browser.py <origine-démo>` : résultats System Health de cette livraison dans `docs/mesures-instruments.json`, avec contrôle de migration, retrait et restauration dans le scénario `tools`. Les rapports antérieurs restent conservés. Réouverture de l’export dans un navigateur neuf sans réseau ni stockage, contrôle des vues et des marqueurs. Aucun état de production déduit.
- Autres parcours vérifiés : `tests/interactions.py`, `tests/manager.py`, `npm test`, `node --env-file=.env tests/storage.mjs`. Ouverture des démonstrations des 18 entrées du catalogue dans le navigateur sans erreur JavaScript ; essai d’au moins une fiche par famille du Market. Ces contrôles ne constituent pas un audit exhaustif des interactions, des licences ou de la sécurité de production.

---

# Historique — AIME ONE / Universe Manager

Démo web, 12 décembre 2026 UTC. Le passage consigné à 10:02:02 UTC dans `docs/mesures-one.json` a rendu `ok` pour chacun des 20 scénarios exécutés (14 contrôles conservés et 6 supplémentaires). La colonne de production reste « Non vérifiée ». Le fichier documente ce passage précis ; il n’est pas utilisé pour préremplir le registre. Cette série n’est pas une note de qualité, une certification de sécurité, ni un test du logiciel UNION.

## Exécutions sur l’édition actuelle

- `npm test`, `tsc --noEmit` et `npm run build` : contrats du lecteur et du moteur existants, chiffrement, construction du lecteur HTML, du site et du kit ZIP. Dépendances et notices dans `docs/DEPENDANCES.txt`.
- `python tests/browser.py <origine-démo>` : entrée via le nouvel accueil, ouverture explicite du démonstrateur territorial, édition, persistance au rechargement, série System Health, lecture du registre, publication et réouverture de l’export autonome. L’exemplaire HTML mesuré (6 002 177 octets, empreinte dans le rapport JSON) a fonctionné sur `file:` dans un nouveau contexte Chromium, réseau et stockage d’origine inaccessibles. Vérification du titre personnalisé, de la photo, du contenu des cinq vues et des neuf marqueurs. Aucune requête HTTP détectée dans cette lecture hors ligne. Pour produire un rapport indépendant, fournir un chemin dans la variable `AIME_MESURES`.
- Contrôles additionnels du panneau : `neutral` (projet vide et sept configurations natives sans données imposées), `manifest` (huit variations invalides), `lifecycle` (cycle de vie d’un manifeste de contrôle), `coexist` (isolation et combinaison), `tools` (seize contrats ajoutés deux fois sans duplication, remise à niveau d’une référence de test 0.9.0 vers le calendrier 1.0.0 et recherche de l’événement dans le rendu), `versions` (restauration et aller-retour d’un bundle). Le contrôle de référence ne télécharge ni n’exécute de logiciel en version 0.9.0.
- `node tests/universes.mjs <origine-démo>` : activation de deux configurations et **création effective de deux projets distincts**, Territoires et Mariage natif. Modification d’une cérémonie sans impact sur l’autre projet. Enregistrement d’une version, installation répétée du calendrier, publication puis restauration de la chronologie sans changer la version publique. Paquet JSON de test externe enregistré, installé, exporté, mis à jour de 1.0.0 à 1.1.0, réappliqué explicitement et désinstallé ; les projets conservent la version appliquée. Manifeste natif vérifié par identité de contenu. Refus d’une version inférieure et de modifications non autorisées.
- `python tests/manager.py <origine-démo>` : import ZIP via l’interface, lecture de `control/aime-one/manifest.json`, contrôle de la version, mise à jour 1.1.1 et désinstallation. Le script témoin voisin du manifeste n’a pas été exécuté et une propriété `script` dans le manifeste a bloqué son enregistrement. Il s’agit d’un paquet synthétique de contrôle, pas d’une archive UNION.
- `python tests/interactions.py <origine-démo>` : réédition d’une fiche, propagation de la donnée, Annuler/Rétablir, lecture vidéo, FR/NL/EN, contraste, cadran, itinéraire, quatre fonds cartographiques (12 tuiles chacun observées lors de cet essai), vues de programmation, PNG, simulateur, confidentialité, archives/restauration, modèles, réimport et Composer. Exécution terminée sans exception.
- Essais Playwright complémentaires : création vide, combinaison de deux univers, installation depuis le panneau gauche, favoris, thème sombre, navigation mobile, proposition de licence et partage. Le démonstrateur de mariage natif a également été exporté (727 978 octets) puis lu dans un contexte hors ligne sans requête HTTP, avec ouverture du programme et vérification de la cérémonie dans la chronologie.

## Accès et limites vérifiées

`node tests/permissions.mjs <origine-démo>` : sans capacité, création refusée (401). Autre espace : lecture, clonage, suppression et publication refusés (404). Version périmée : 409. Import invalide : 400 sans mutation. Sentinelles privées absentes des publications et de l’aperçu partagé. Jeton d’invitation non renvoyé par la relecture du projet ; deuxième utilisation et usage après révocation refusés (410). Retrait de la publication lors de l’archivage et nettoyage des projets d’essai vérifiés. Le délai réel de 24 heures n’a pas été attendu.

`node --env-file=.env tests/storage.mjs` : dans le compartiment privé distinct, le rôle anonyme n’a pas pu lister le catalogue, lire l’objet connu ni écrire une sonde (code de politique RLS 403). L’API du serveur lit ce même catalogue privé validé. Un essai d’écriture directe en mise à jour sur un chemin témoin a également été refusé. La table publique de préparation `one_resources` a, en revanche, permis une lecture (200) et une insertion anonyme de sonde (201, sonde supprimée ensuite 204) malgré la politique demandée. **Elle ne contient pas de données privées et n’est pas consultée par l’application en service.** L’amorçage est maintenant une opération séparée contrôlée par empreinte. Les anciennes tables de recette ne sont pas utilisées. Le durcissement des privilèges directs de cette table de préparation, les contrôles avec d’autres rôles et la politique de conservation doivent être traités avant une exploitation commerciale. Pas de déclaration de sécurité de production.

**Hors périmètre faute de sources :** aucun fichier UNION ni dossier `aime-one/` trouvé dans les archives disponibles. L’interface spécialisée, les licences et les correspondances des quinze instruments d’UNION n’ont pu être vérifiées. Voir `docs/UNIVERSES.md` pour le format déclaratif accepté. Aucun paiement ni activation commerciale.

---

# Historique — première recette AIME Studio / Arena v16 (ancienne infrastructure)

Date : 12 décembre 2026 (UTC). Environnement : recette indépendante du serveur de l'agence. Voir `docs/mesures.json` dans le ZIP pour les mesures renvoyées par le serveur lors du passage du 12/12/2026 à 08:33:10 UTC. Aucune de ces mesures n'est injectée au chargement de la console. Un nouvel espace commence sans résultats. Pas de score agrégé ni de statut de production déduit.

## Limite importante : permissions

Le contrôle **API** a refusé les accès croisés et les écritures sans cookie, mais le contrôle direct de la base Supabase **de recette** n'a pas démontré une isolation RLS suffisante. Le client anonyme a pu lire les cinq métadonnées de fabrique et insérer (HTTP 201), relire (200) puis supprimer (204) une sonde dédiée. Après chiffrement, une lecture anonyme de contrôle sur les colonnes `draft` et `results` a retourné une enveloppe chiffrée (`v`, `iv`, `tag`, `box`), et non le contenu en clair. Ce résultat reste une anomalie : il faut corriger les droits directs avant tout usage réel. Il n'est pas couvert par les 14 assertions du prototype. Aucune vérification des politiques de l'infrastructure d'origine.

## Éléments consultés, pas de déploiement chez l'agence

Les chemins publics de l'hôte `/`, `/offres/culture`, `/offres/association`, `/offres/territoires`, `/offres/pro`, `/studio`, `/projets` et `/admin` ont répondu HTTP 200. Le dernier sert un écran d'authentification, pas l'administration privée. Inspection du rendu public, des ressources publiques liées, de l'écran de démarrage du Studio et de l'éditeur vierge. Un code 200 ne valide ni un parcours commercial complet ni une permission. Aucun dépôt ni backend hôte accessible. Pas de test des messages, comptes, paiements, services privés, publication ou données confidentielles du site d'origine.

## Tests automatisés exécutés

`npm run build` : compilation de l'export, vérification TypeScript et construction Vite terminées. Le ZIP téléchargé a également été extrait dans un répertoire temporaire distinct, sans fichier `.env` ni stockage d'origine ; `npm ci`, `npm run build` et `npm test` y ont fonctionné. Cela ne rend pas l'API de gestion autonome.

`npm test` → `tests/contracts.mjs` : extraction et conversion de cinq configurations, onze clés de collection pour chaque modèle, aller-retour JSON. Fiches lues : Mont Noir 33, Halle 10, Horizon 7, Atelier 6, Starter 0. La recherche « concert en été », le parcours filtré, les deux exclusions de visibilité, les relations masquées et la séparation des instantanés sont contrôlés. Rejet d'URL non HTTPS, de formats incorrects et de cible de collection inexistante. Vérification des actions d'historique du client, du thème minimal (Outfit), du plan déterministe du Composer et de l'arithmétique du simulateur. Test local de chiffrement à clé éphémère : lecture conforme, rejets avec session, espace, révision ou version de publication différents.

`node tests/permissions.mjs <origine-de-recette>` : deux jarres de cookies indépendantes, vérification de HttpOnly. Écriture sans capacité HTTP 401. Lecture, suppression, publication et clonage d'un projet d'un autre espace : 404. Un brouillon sans publication répond 404 côté public. Changement du nom sans altération de la version publiée, exclusion contrôlée par sentinelles, écriture périmée 409 et import invalide 400 sans création. Clonage publié sans liaison, archivage retirant la publication et suppression des deux projets de test vérifiés. Ce test ne prétend pas authentifier un propriétaire.

`python tests/browser.py <origine-de-recette>` : modification du hero, sauvegarde, rechargement et contrôle de la valeur relue. Exécution réelle du panneau System Health, puis relecture du registre de non-régression. Les 14 contrôles suivants ont retourné `ok` **en recette**, et chaque cellule de production est restée « Non vérifiée ». Les périmètres sont ceux des assertions :

1. `create` — 5 instances temporaires, identité et 11 collections chacune.
2. `clone` — modification d'une structure sans données ; source identique.
3. `independence` — Starter vide et absence des marqueurs territoriaux dans les autres configurations.
4. `persistence` — sonde serveur, rechargement réel de la page de contrôle, relecture, suppression vérifiée.
5. `event-causality` — mutation du titre, recherche et rendu dans les cinq vues DOM.
6. `archive` — retrait d'une archive et d'une fiche privée dans la projection.
7. `undo` — `editSite`, `undo` puis `redo` sur le store de test.
8. `navigation` — aller-retour Programme / Accueil via le menu de lecture, et non les routes protégées du Studio en ligne.
9. `map` — création Leaflet, 9 repères, 3 tracés, configuration des 4 couches. L'essai des tuiles réseau est séparé.
10. `config-switch` — deux projets actifs successivement, navigation distincte et historique réinitialisé.
11. `publish` — construction puis conservation d'un instantané sur copie. La transaction serveur est couverte par le test de permissions.
12. `export` — deux JSON v1, relecture et absence de trois sentinelles.
13. `import` — entrée valide, deux rejets avant mutation d'un registre temporaire, sans prétention de restauration après incident de base.
14. `html-reopen` — véritable exécution du lecteur dans une iframe sans accès au stockage parent, contrôle du titre, de l'identité et des volumes de contenu.

Après publication de la branche de test : téléchargement du HTML et ouverture sur `file:` depuis un autre contexte Chromium vierge. Réseau désactivé et accès à localStorage, sessionStorage et IndexedDB interceptés avec exception. Le titre modifié, la photo, le contenu des 5 vues et les 9 marqueurs sont restés accessibles. Aucune requête HTTP détectée dans ce contexte et aucune erreur JavaScript dans ce scénario. L'exemplaire mesuré faisait 5 982 464 octets ; son empreinte est consignée dans le JSON de mesure. Vérification visuelle sur 375 × 812, 1280 × 800, 1440 × 940 et 1600 × 1000. Ces tailles ne constituent pas une couverture exhaustive.

`python tests/interactions.py <origine-de-recette>` : édition d'un événement dans les collections, recherche sans accents, annulation/rétablissement, vidéo et pause, hero en FR, EN et NL, contraste, cadran, découverte, repères et parcours, carte d'événement, génération d'un PNG carré depuis le titre modifié, simulation, privé, archivage/restauration, changement de fabrique, réimport d'un bundle et création depuis le plan du Composer. Exécution terminée sans exception. Au passage observé, Plan, Satellite, Clair et Sombre ont chacun affiché 12 tuiles chargées sans avertissement de la carte. C'est une observation ponctuelle, sans garantie de service des fournisseurs.

Essai Playwright complémentaire à 375 px : ouverture du sous-menu et d'une fiche, bascule du hero en vidéo, publication en recette, export et lecture hors connexion. Vidéo intégrée lue en 1280 px de large, durée 10 s, muette, sans requête HTTP. Depuis Communication Studio, export HTML de la version publiée et décodage de l'affiche de 1200 px dans ce contexte sans réseau.

## Reproduction et réserves

Node et npm pour les contrats. Python avec Playwright et Chromium pour les parcours. Pour consigner une nouvelle exécution, la variable `AIME_MESURES` peut indiquer un fichier de sortie à `tests/browser.py`. Lancer les tests serveur uniquement sur la recette dédiée : ils créent et retirent leurs propres branches. Ne jamais les pointer sur le site de l'agence. Les premiers passages ont permis de corriger deux formats d'identifiant média, les années sans mois ni jour, les sélecteurs du harnais et le contrôle d'accès aux données en clair. Le rapport ne valide pas l'accessibilité au sens réglementaire, d'autres navigateurs, tous les formats ou médias tiers, la résistance à la charge, une mise en production, ni une migration du dépôt privé.

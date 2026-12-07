# Site de mariage : modèle à reprendre

Un petit site pour un mariage, à offrir aux mariés et à leurs invités : dépôt de souvenirs (photos, vidéos, mots),
projection sur grand écran pendant la soirée, plan de table avec « Trouver ma table », programme du week-end.

Ce dépôt est un **modèle** : il a servi pour un vrai mariage, puis toutes les données personnelles en ont été retirées.
Il s'affiche avec un couple fictif, « Camille & Sacha », le 12 juin 2027.

- **Technique** : site statique (HTML, CSS, JavaScript), sans étape de compilation, hébergeable sur GitHub Pages.
  Les données vivent dans un projet [Supabase](https://supabase.com) (base de données et stockage des fichiers).
- **Charte** : satin blanc, illustrations bleues façon toile de Jouy, une touche d'or, animation d'ouverture d'un faire-part.
- **Langue** : tout est en français, textes et code.

## Les pages

| Adresse | Pour qui | Rôle |
|---|---|---|
| `/` | les mariés et ceux qui les aident | Page principale : tous les outils, avec « Copier le lien », « QR code » et affiche A5 à imprimer |
| `/souvenirs/` | invités | Dépôt de photos, vidéos et mots (envoi par morceaux, reprise en cas de coupure) |
| `/plan-de-table/ma-place.html` | invités | « Trouver ma table » : nom → table, voisins, mini-plan (seulement si un plan est publié) |
| `/programme/` | invités | Le déroulé, uniquement les moments cochés « visibles des invités » |
| `/planning/` | organisateurs | Le programme détaillé, minute par minute |
| `/plan-de-table/` | organisateurs | L'éditeur de plan de table |
| `/souvenirs/admin.html` | organisateurs | Trier, masquer, corriger, télécharger les souvenirs (zip) |
| `/projection/` | organisateurs | Diaporama de la soirée, avec QR code vers `/souvenirs/` |
| `/souvenirs/partage.html#jeton` | proches, après le mariage | Télécharger toutes les photos et vidéos, en zips par parties |

Aucune page invité ne contient de lien vers une autre page : chacun ne voit que ce qu'on lui donne.

## Reprendre le modèle pour un mariage

Comptez une à deux heures. Rien à installer pour les étapes 1 à 5.

### 1. Créer votre dépôt

Sur GitHub : **Use this template** > *Create a new repository*. Vous obtenez une copie indépendante, sans l'historique du modèle.

### 2. Régler le mariage

Tout se règle dans un seul bloc, en haut de [`assets/commun.js`](assets/commun.js) :

```js
const CONFIG = {
  PRENOM_1: 'Camille',
  PRENOM_2: 'Sacha',
  DATE_ISO: '2027-06-12',   // AAAA-MM-JJ
  HEURE: '16:30',           // heure de la cérémonie, pour le compte à rebours
  LIEU: 'Nom-du-Village',
  SUPABASE_URL: 'https://VOTRE-PROJET.supabase.co',
  SUPABASE_ANON_KEY: 'VOTRE-CLE-ANON',
  …
};
```

Le monogramme, les titres, les textes adressés aux invités, le compte à rebours, les jours du programme
(la veille, le jour J, le lendemain) et les noms des fichiers téléchargés en découlent.

Dans les pages, les textes utilisent des repères remplacés à l'affichage : `{{COUPLE}}`, `{{COUPLE_ET}}`,
`{{PRENOM_1}}`, `{{PRENOM_2}}`, `{{DATE_LONGUE}}`, `{{JOUR_MOIS}}`, `{{DATE_COURTE}}`, `{{LIEU}}`.

### 3. Créer la base Supabase

1. Créer un projet sur supabase.com (l'offre gratuite suffit pour commencer ; voir « Limites » plus bas pour les vidéos).
2. **SQL Editor** > *New query* > coller tout le contenu de [`supabase/schema.sql`](supabase/schema.sql) > **Run**.
   Le fichier crée les tables, les règles d'accès, les garde-fous et les deux espaces de stockage.
3. **Project Settings > API** : copier l'URL du projet et la clé `anon` (ou *publishable*) dans `assets/commun.js`.
   Cette clé est publique par conception. Ne mettez jamais la clé `service_role` dans le site.

Tant que cette étape n'est pas faite, le site s'affiche avec un bandeau rouge « Site de démonstration » et n'enregistre rien.

### 4. Publier le site

GitHub > **Settings > Pages** > *Deploy from a branch* > `main` / `(root)`. Le site est en ligne quelques minutes plus tard
à l'adresse `https://votre-compte.github.io/votre-depot/`. Chaque `git push` sur `main` le met à jour.

Pour un nom de domaine à vous : ajouter à la racine un fichier `CNAME` contenant le domaine (par exemple
`mariage.exemple.fr`), créer chez votre hébergeur de domaine un enregistrement DNS `CNAME` vers `votre-compte.github.io.`,
puis le saisir dans *Settings > Pages > Custom domain* et cocher *Enforce HTTPS*.

### 5. Tester avant de diffuser

Depuis un téléphone : déposer une photo et une vidéo sur `/souvenirs/`, les retrouver dans `/souvenirs/admin.html`,
lancer `/projection/`, publier un plan de table et chercher un nom dans `/plan-de-table/ma-place.html`,
ajouter un moment au planning et le voir dans `/programme/`. Puis distribuer les liens depuis la page principale.

### 6. Adapter le reste (facultatif)

| Quoi | Où |
|---|---|
| Illustrations (voir l'avertissement ci-dessous) | `assets/motifs/*.png`, images détourées sur fond transparent ; garder les mêmes noms de fichiers |
| Couleurs, polices, animation d'ouverture | `assets/charte.css`, `assets/ouverture.js` |
| Icône du site | `assets/favicon.png`, `assets/apple-touch-icon.png` |
| Salle de départ du plan de table (dimensions, portes, bar, disposition proposée) | fonction `donneesExemple()` dans `plan-de-table/plan.js` |
| Mobilier fourni par la salle (nombre de tables et de chaises) | `STOCK_DEFAUT` dans `assets/plan-geometrie.js` |
| Noms de tables proposés par le bouton ✦, formes de tables, décors | `assets/plan-geometrie.js`, `plan-de-table/plan.js` |
| Catégories et jours du programme | `assets/programme.js` |
| Durées d'affichage de la projection, taille maximale des vidéos | début du script de `projection/index.html` et de `souvenirs/index.html` |

> **Illustrations : à remplacer.** Les motifs de `assets/motifs/` viennent du faire-part du mariage d'origine.
> Leurs droits n'ont pas été vérifiés pour une réutilisation : remplacez-les par vos propres illustrations
> (ou celles de votre faire-part, avec l'accord de leur auteur) avant de publier votre site.

## Sécurité : un site sans mot de passe

C'est un choix assumé du mariage d'origine : personne ne se connecte. Chaque page a son lien, et l'on ne donne
les liens des pages organisateurs qu'aux personnes de confiance.

Ce que cela implique, à savoir avant de s'en servir :

- En base, le rôle public (`anon`) peut lire et modifier les souvenirs, le programme et les plans de table.
  Une personne qui connaît l'adresse du site et sait lire son code peut donc voir les photos déposées et les noms des invités.
- Des garde-fous limitent les dégâts d'une erreur ou d'une malveillance : les souvenirs ne peuvent pas être supprimés
  définitivement depuis le site (corbeille), chaque plan de table garde ses 20 dernières versions, un plan publié
  ne se supprime pas, et un écrasement qui retirerait plus de la moitié des invités est refusé.
- Les pages portent `noindex` : les moteurs de recherche ne les référencent pas. Ne publiez pas l'adresse du site.
- Après le mariage : fermer le dépôt des souvenirs, télécharger le zip, puis mettre le projet Supabase en pause ou le supprimer.

Si ce compromis ne vous convient pas, il faut ajouter une connexion (Supabase Auth) aux pages organisateurs et
resserrer les règles de `supabase/schema.sql` : les règles `…_connecte` existent déjà pour cela, il reste à
retirer les règles `…_anon` qui ne servent pas aux invités.

## Plan de table : mode d'emploi rapide

- **Mobilier** : touchez une table (ronde, ovale, carrée, rectangle, impériale, d'honneur, cœur, mange-debout) ou un décor
  (piste, buffet, bar, arche, entrée, murs…) : il apparaît au centre de la vue.
- **Déplacer** : glisser. **Tourner** : la poignée dorée au-dessus de l'élément. **Habiller** : panneau de droite
  (nom, numéro, places, dimensions, nappe, centre de table, chemin de table). Le bouton ✦ propose un nom de table.
- **Invités** : onglet *Invités*, un par un ou « Coller une liste » (une ligne par invité, `Nom ; Groupe ; régime`,
  copier-coller depuis un tableur possible). Groupes colorés (familles, amis…).
- **Placer** : glisser un nom sur une chaise (ou sur une table : première place libre). Au téléphone : toucher le nom,
  puis la place. Toucher une chaise vide ouvre une recherche. Glisser un invité assis sur une chaise occupée **échange** les deux.
- **Fond de plan** : panneau *La salle* > « Importer le plan de la salle », régler sa largeur réelle, puis verrouiller.
- **Variantes** : menu ⋯ > « Dupliquer ce plan » pour essayer une autre disposition sans perdre la première.
- **Publier** : l'interrupteur « Publié » rend la page *Trouver ma table* active pour ce plan.
- **Imprimer** : plan de salle, convives par table, liste alphabétique pour l'entrée, marque-places à découper,
  récapitulatif traiteur (adultes, enfants, régimes), export CSV.
- Enregistrement automatique ; Ctrl+Z / Ctrl+Y ; si deux personnes modifient en même temps, le site le signale
  au lieu d'écraser en silence.

## Après le mariage : partager les souvenirs

`/souvenirs/partage.html#jeton` permet à un proche de tout télécharger sans compte. La page appelle la fonction
[`supabase/functions/noce-partage-souvenirs`](supabase/functions/noce-partage-souvenirs/index.ts), qui ne connaît
que l'empreinte du jeton et sa date limite. La marche à suivre (créer un jeton, calculer son empreinte, déployer)
est décrite en tête de ce fichier. Déploiement : `supabase functions deploy noce-partage-souvenirs`, ou
*Edge Functions > Deploy a new function* dans le tableau de bord. Ne mettez jamais le jeton lui-même dans le dépôt.

## Organisation du dépôt

```
index.html                    page principale (liens, QR codes, affiches)
souvenirs/                    dépôt (index), gestion (admin), partage après le mariage (partage)
projection/                   diaporama de la soirée
plan-de-table/                éditeur (index, plan.js, plan.css) et « Trouver ma table » (ma-place)
planning/  programme/         programme détaillé (organisateurs) et programme des invités
assets/commun.js              RÉGLAGES DU MARIAGE, connexion Supabase, outils communs
assets/charte.css             charte graphique et animation d'ouverture
assets/ouverture.js           ouverture du faire-part
assets/programme.js           jours et catégories du programme
assets/plan-geometrie.js      formes de tables, décors, mobilier
assets/motifs/                illustrations
assets/vendor/                bibliothèques servies localement (Supabase, tus, JSZip, QRCode)
supabase/schema.sql           toute la base, à exécuter une fois
supabase/functions/           fonction de partage des souvenirs
outils/generer-apercus.cjs    rattrapage : fabrique les aperçus de photos déposées sans aperçu
```

## Travailler sur le site

- **Voir le site sur son ordinateur** : `python3 -m http.server 8000` à la racine, puis ouvrir `http://localhost:8000`.
- **Cache** : après une modification de CSS ou de JS, changer le suffixe `?v=…` dans toutes les pages,
  sinon les téléphones gardent l'ancienne version. Sur macOS :
  `V=$(date +%Y%m%d%H%M); find . -name "*.html" -exec sed -i '' -E "s/(\.(css|js))\?v=[0-9]+/\1?v=$V/g" {} +`
  (sous Linux, `sed -i` sans les deux apostrophes).
- **Animation d'ouverture** : n'animer que `transform` et `opacity`, et jamais `opacity` sur un élément 3D
  (la fluidité s'effondre sur téléphone).
- **Textes destinés aux invités** : chaleureux, centrés sur eux, sans remarque technique.
- Le fichier [`CLAUDE.md`](CLAUDE.md) reprend ces règles pour un assistant de programmation.

## Limites connues

- **Stockage** : les vidéos pèsent lourd. L'offre gratuite de Supabase plafonne la taille d'un fichier et le volume total
  bien en dessous des 500 Mo par fichier prévus ici ; pour un mariage avec vidéos, prévoir une offre payante le temps
  de l'événement, ou baisser `MAX_FILE_MB` dans `souvenirs/index.html`. Vérifiez les plafonds en vigueur chez Supabase.
- **Photos HEIC et vidéos d'iPhone** : acceptées au dépôt, mais leur affichage dépend du navigateur qui projette.
  Tester la projection sur l'ordinateur de la salle avant le jour J.
- **Projection** : une fois lancée, ne pas recharger la page ; elle garde les médias en mémoire pour tenir sans réseau.
- **Polices** : Cormorant Garamond et EB Garamond sont chargées depuis Google Fonts (connexion nécessaire au premier affichage).
- **Schéma** : `supabase/schema.sql` regroupe la base du mariage d'origine et ses garde-fous en un seul fichier.
  Ce regroupement n'a pas encore été exécuté sur un projet neuf : au premier usage, lire le résultat du *Run*
  et corriger si une ligne est refusée.

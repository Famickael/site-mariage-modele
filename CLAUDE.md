# Site de mariage (modèle)

Site statique HTML/CSS/JS, sans étape de compilation, publié par GitHub Pages depuis `main`. Données dans Supabase.
Les textes du site, le code et les échanges se font en français. Le README décrit les pages et la mise en route.

## Organisation

- `assets/commun.js` : bloc `CONFIG` (prénoms, date, lieu, Supabase), valeurs déduites, outils communs.
  Ne jamais écrire un prénom, une date ou un lieu en dur ailleurs : utiliser `CONFIG.…` dans le JS
  et les repères `{{COUPLE}}`, `{{COUPLE_ET}}`, `{{JOUR_MOIS}}`… dans le HTML (remplacés par `appliquerConfig()`).
  Monogramme : `monogramme()` dans le JS, attribut `data-monogramme` dans le HTML.
- `index.html` : page principale, pour les mariés et leurs proches.
- Pages invités, sans aucun lien vers le reste du site : `souvenirs/`, `plan-de-table/ma-place.html`, `programme/`.
- Pages organisateurs : `souvenirs/admin.html`, `projection/`, `plan-de-table/`, `planning/`.
- `supabase/schema.sql` : toute la base. Tables et fonctions préfixées `noce_`, espaces de stockage et fonction Edge `noce-`.

## Règles à respecter

- **Pas d'authentification**, par choix : l'accès repose sur des liens distincts. Ne pas en ajouter sans demande explicite.
  Conséquences et garde-fous : README, « Sécurité ».
- **Aucune donnée personnelle dans le dépôt** : ni invités, ni photos, ni jeton de partage, ni clé `service_role`.
- **Charte** : satin blanc, illustrations bleues, or avec parcimonie, texte en noir.
- **Animation d'ouverture** à chaque lancement, sur l'accueil (au clic) et sur les pages invités.
  N'animer que `transform` et `opacity`, et jamais `opacity` sur un élément 3D.
- **Cache** : à chaque modification de CSS ou de JS, mettre à jour le suffixe `?v=AAAAMMJJHHMM` dans toutes les pages
  (commande dans le README).
- **Schéma** : toute évolution de la base se fait dans `supabase/schema.sql`, qui doit rester exécutable d'un bloc sur un projet neuf.
- **Textes destinés aux invités** : chaleureux, centrés sur eux, sans remarque technique.
- **Vérifier** dans un navigateur après chaque changement : `python3 -m http.server` à la racine. Sans Supabase configuré,
  les pages s'affichent avec un bandeau « Site de démonstration ».

# Consignes pour Claude sur ce dépôt

## Auteur des commits (obligatoire)

Tous les commits sont faits au nom du propriétaire du dépôt. Avant le premier commit d'une session :

```
git config user.name "BridgEnzo"
git config user.email "146963763+BridgEnzo@users.noreply.github.com"
```

Claude apparaît seulement en co-auteur, dans la dernière ligne du message :
`Co-Authored-By: Claude <noreply@anthropic.com>`. Ne jamais committer sous l'identité « Claude ».

## Façon de travailler

- Une branche par sujet, puis une pull request vers `main` ; ne pas pousser directement sur `main` (c'est la branche publiée sur GitHub Pages).
- Langue : tout en français (interface, textes du cours, commentaires, messages de commit).
- Pas d'étape de compilation : HTML, CSS et modules JavaScript servis tels quels (`python3 -m http.server`).

## Avant chaque commit

- `npm test` : moteurs de calcul et application installable.
- `npm run test:navigateur` : les 37 vues dans Chromium (erreurs, débordements, formules, accessibilité axe-core en thème clair et sombre, liens partageables, missions, reprise de lecture). Première fois : `npm ci && npx playwright install chromium`. Aucune violation d'accessibilité n'est tolérée. `FILTRE=menu npm run test:navigateur` ne lance que les tests dont le nom correspond.
- Après tout ajout ou modification d'un fichier servi (js, css, html, icônes) : `npm run precache`, sinon le test de `sw.js` échoue et l'application hors connexion garde l'ancienne version.
- Vérifier les chapitres touchés dans un navigateur, sur ordinateur et sur mobile (390 px de large).

## Repères

- `js/moteur/` : calculs sans dépendance, testés sous Node. `chimie.js` (formules, massifs, recherche), `peptide.js`, `ions.js` (analyseurs, vide, collisions), `ei.js` et `msms.js` (spectres), `methode.js` (concepteur), `calib.js`. `elements.js` est généré : ne pas le modifier.
- Toute nouvelle formule physique reçoit un test avec une valeur de référence connue.
- `js/ch/*.js` : un fichier par chapitre (`id`, `nav`, `html`, `init`, `draw`) ; l'ordre est dans `js/app.js` (`CH` et `GROUPS`).
- Renvois entre chapitres : écrire `{{ch:id}}`, jamais un numéro en dur.
- `js/seqedit.js` : liens partageables, annuler/rétablir, frise des étages (documenté dans le README).
- `js/mep.js` : mise en page commune (figure fixe, réglages, hauteur des dessins). Ne pas fixer de hauteur dans un chapitre : elle sert seulement de poids.
- Dessins : utiliser le kit de `js/core.js` (`trace`, `boule`, `barre`, `plot`, `text`, `etiq`) et `js/spectre.js`. `etiq` n'écrit que s'il y a la place : c'est ce qui évite les textes superposés.
- Couleurs : ions en violet (`m`), champ électrique et réglages en orange (`b1`), champ magnétique en bleu (`z`), ions b en bleu (`a`), ions y en rouge (`b`).
- Stockage local et cache : préfixe `msv` (RMN Visuelle, sur le même domaine, utilise `rmnv`).
- Références : `js/refs.js` dit quelles notices ont été contrôlées ; ne pas inventer de DOI.
- Animations : toujours avancer selon `dt`, jamais d'un pas par image (écrans à 120 Hz).

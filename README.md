# Masse Visuelle

**Comprendre la spectrométrie de masse par l'image, du premier ion à la conception d'une méthode MS/MS.**

[**Ouvrir l'application**](https://bridgenzo.github.io/MassSpecCourse/) · gratuite, sans inscription, utilisable hors connexion · [licence GNU AGPL v3](LICENSE)

![Page d'accueil : un spectromètre de masse en 3D et le plan du cours](docs/accueil.png)

On bouge un curseur, les nombres changent dans l'équation et le dessin bouge en même temps. La figure, l'équation et les réglages restent à l'écran pendant qu'on lit. Les couleurs gardent le même sens partout : ions en violet, champ électrique en orange, champ magnétique en bleu, ions b en bleu et ions y en rouge.

Application sœur de [RMN Visuelle](https://github.com/BridgEnzo/NMRcourse) : même principe, même ergonomie.

| Orbitrap en coupe | Quadripôle et diagramme de Mathieu | Peptides sur téléphone |
|---|---|---|
| ![Pièces de l'orbitrap](docs/orbitrap.png) | ![Stabilité et trajectoire dans un quadripôle](docs/quadripole.png) | ![Chapitre Peptides](docs/telephone.png) |

## Pour qui ?

| Partie | Niveau | Contenu |
|---|---|---|
| **Découvrir** (D1 à D11) | aucun prérequis | onze expériences avec une mission chacune : peser en poussant, ioniser, courir, virer, filtrer, isotopes, morceaux, électrospray, résolution, lettres, enquête |
| **L'appareil** (A1, A2) | licence | un spectromètre à démonter (48 fiches de pièces) et un atelier de calibration |
| **Le cours** (1 à 23) | licence 3, master | de l'unité de masse à la protéomique, avec toutes les équations |

## Les 23 chapitres du cours

| # | Chapitre | Ce qu'on voit et manipule |
|---|---|---|
| 1 | Masse, isotopes | défaut de masse de chaque isotope, énergie de liaison, masses nominale, monoisotopique et moyenne de n'importe quelle formule |
| 2 | Massif isotopique | loi binomiale, convolution, Cl, Br, S, Si, Sn, passage à la cloche des grosses molécules, averagine |
| 3 | m/z et états de charge | adduits, enveloppe de charges, déconvolution par hypothèse de charge, zoom isotopique |
| 4 | Résolution et masse exacte | R = m/Δm, ppm, formules candidates selon l'exactitude |
| 5 | Vide et collisions | libre parcours moyen, trajets avec chocs tirés au sort, cascade de pressions |
| 6 | Ionisation électronique | seuil, rendement (modèle BEB), spectre selon l'énergie des électrons, ionisation chimique |
| 7 | Électrospray | cône de Taylor, limite de Rayleigh, escalier des fissions, modèles IEM, CRM, CEM |
| 8 | MALDI, APCI, APPI | carte masse-polarité, spectre d'une même molécule selon la source |
| 9 | Temps de vol | course des ions, dispersion d'énergie, réflectron |
| 10 | Secteur magnétique | trajectoires, balayage de B, double focalisation |
| 11 | Quadripôle | équation de Mathieu, diagramme de stabilité, droite de travail, trajectoire exacte |
| 12 | Trappe à ions | fréquence séculaire, coupure basse masse, isolement, éjection |
| 13 | Orbitrap et FT-ICR | courant image, transformée de Fourier, résolution en fonction du temps |
| 14 | Mobilité ionique | Mason-Schamp, section efficace de collision, limite de diffusion |
| 15 | Détecteur | multiplicateur d'électrons, loi de Poisson, profil et centroïde |
| 16 | MS/MS | énergie du centre de masse, courbes de fragmentation (RRK), ions produits, précurseurs, perte neutre, SRM |
| 17 | Règles de fragmentation | clivage α, inductif, McLafferty, tropylium, rétro-Diels-Alder, règle de l'azote |
| 18 | Peptides | ions b, y, c, z• de n'importe quelle séquence, phosphorylation, CID et ETD |
| 19 | LC-MS et dosage | TIC, XIC, SRM, droite d'étalonnage, effet de matrice, étalon interne |
| 20 | Protéomique | trypsine, empreinte massique, DDA et DIA, leurres et FDR |
| 21 | Concevoir : une méthode | étages à assembler (colonne, filtres, cellules, détecteur), simulation, cinq défis, lien partageable |
| 22 | Concevoir : l'atelier des formules | formule → spectre et masse → formules, structure fine isotopique, lien partageable |
| 23 | Bibliographie | manuels commentés, recommandations IUPAC, articles fondateurs avec DOI |

Chaque chapitre se termine par ses références, définies dans `js/refs.js`.

## Dans chaque page

- **Réglages** : à côté du texte sur ordinateur, dans une barre en bas de l'écran sur téléphone.
- **Agrandir (⤢)** : figure et réglages en plein écran.
- **Vitesse** : × 1, × ½ ou × ¼ pour toutes les animations.
- **Options** (menu des chapitres) : couleurs Nuit ou Pétrole, thème automatique, clair ou sombre, texte normal ou grand.
- **Reprise** : l'accueil ramène au dernier chapitre, à l'endroit exact du texte. La progression reste dans le navigateur ; rien n'est envoyé.

## Installer l'application (téléphone ou ordinateur)

Masse Visuelle s'installe comme une application, avec son icône, en plein écran, et fonctionne **hors connexion** après la première visite :

- **Android, Chrome ou Edge sur ordinateur** : bouton **Installer** en haut à droite, ou icône d'installation dans la barre d'adresse ;
- **iPhone, iPad** : dans Safari, bouton Partager → **Sur l'écran d'accueil** ;
- **Safari sur Mac** : Fichier → **Ajouter au Dock**.

Quand le site change, l'application propose « Nouvelle version disponible – Recharger ».

## Partager une méthode ou une formule

L'adresse contient les réglages. Le format est lisible et peut s'écrire à la main, par exemple pour préparer un TD :

```
…/#methode?ech=melange&m=lc4.2w0.3,q195.1w1,c22,q138.1w1,u
…/#formule?f=C8H10N4O2&a=[M%2BH]%2B&R=60000
```

| Jeton | Sens |
|---|---|
| `lc4.2w0.3` | colonne : on recueille ce qui sort à 4,2 min, pendant 0,3 min |
| `q195.1w1` | filtre de masse centré sur m/z 195,1, large de 1 |
| `c22` | cellule de collision à 22 eV (azote) |
| `u`, `tof`, `orb` | détecteur : résolution unité, temps de vol (30 000), orbitrap (120 000) |

`ech` vaut `melange` ou `cafe`. Un jeton non reconnu est ignoré et signalé.

## Modèle physique et limites

- **Calculés exactement** : masses, massifs isotopiques et structure fine (isotopes NIST/IUPAC), ions de peptides, trajectoires et stabilité dans le quadripôle, temps de vol, fréquences, mobilité.
- **Schématiques** : intensités des spectres. Les spectres d'ionisation électronique sont arrondis d'après les spectres usuels ; ceux de MS/MS suivent une cinétique RRK avec des seuils choisis pour donner des énergies réalistes.
- **Non simulés** : charge d'espace, focalisation du second ordre, lentilles, transferts entre étages.
- **Trappe** : le mouvement dessiné est schématique ; q, β et la coupure basse masse sont exacts.
- **Protéomique** : séquences réelles, mais temps d'élution et scores simulés.
- **Appareil** : formes schématiques, chiffres en ordres de grandeur.

## Développer

Aucune compilation : HTML, CSS et modules JavaScript servis tels quels.

```bash
python3 -m http.server 8000     # puis ouvrir http://localhost:8000
npm test                        # chimie, physique et application installable
npm ci && npx playwright install chromium
npm run test:navigateur         # 37 vues : affichage, lisibilité, vitesse, accessibilité
npm run precache                # après toute modification d'un fichier servi
```

`FILTRE=menu npm run test:navigateur` ne lance que les tests dont le nom correspond. GitHub lance tous les tests à chaque envoi.

```
index.html            page unique
css/                  app.css (composants) et aimant.css (habillage, palettes)
js/app.js             navigation, accueil, boucle d'animation
js/mep.js             mise en page commune : figure fixe, réglages, agrandissement, vitesse
js/core.js            équations (KaTeX) et kit de dessin ; js/spectre.js : spectres
js/moteur/            calculs : chimie, peptides, physique des ions, spectres, méthode
js/ch/                un fichier par chapitre ; decouvrir.js, machine.js et calib.js pour les parties D et A
js/decouvrir/         scènes 3D et molécules
js/appareil/          pièces du spectromètre
js/seqedit.js         liens partageables, annuler et rétablir
js/pwa.js, sw.js      installation et fonctionnement hors connexion
tests/, tools/        tests et liste des fichiers hors connexion
vendor/               KaTeX, three.js et Barlow, embarqués
```

**Ajouter un chapitre** : créer `js/ch/xxx.js` (objet avec `id`, `nav`, `html`, `init`, `draw`, et au besoin `tick`, `enter`, `leave`), puis l'ajouter à `COURS` et à `GROUPS` dans `js/app.js`. Dans les textes, `{{ch:id}}` devient le numéro du chapitre.

**Publier** : *Settings → Pages → Deploy from a branch*, branche `main`, dossier `/ (root)`. Chaque chapitre a son adresse : `…/#quadripole`, `…/#peptides`.

## Accessibilité

Couleurs distinctes en cas de daltonisme et contrastées en clair comme en sombre, dessins décrits pour les lecteurs d'écran, formules en MathML, navigation au clavier. La suite de tests refuse toute violation relevée par axe-core.

## Licence

Copyright © 2026 BridgEnzo.

Ce programme est un logiciel libre, distribué sous la **licence publique générale GNU Affero, version 3** (AGPL-3.0-only), sans aucune garantie. Texte complet : [`LICENSE`](LICENSE).

En résumé, sans valeur juridique : tu peux l'utiliser, l'étudier, le modifier et le redistribuer, y compris en cours. Si tu distribues une version modifiée, **ou si tu la mets en ligne**, tu dois en donner le code source sous la même licence.

Le socle (navigation, mise en page, kit de dessin) vient de [RMN Visuelle](https://github.com/BridgEnzo/NMRcourse), du même auteur.

Composants tiers, sous leur propre licence : [KaTeX](vendor/katex/LICENSE) (MIT), [three.js](vendor/three/LICENSE.txt) (MIT), police [Barlow](vendor/barlow/LICENSE.txt) (SIL OFL 1.1).

## Citer

> BridgEnzo, *Masse Visuelle*, 2026. https://github.com/BridgEnzo/MassSpecCourse

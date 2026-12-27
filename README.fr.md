# Repère

[English](README.md) · Français

Système de design Repère : jetons et composants React accessibles, tirés du fichier Figma.

- Storybook : https://pampott.github.io/repere/storybook/
- Démonstration : https://pampott.github.io/repere/
- Licence : MIT

## Installation

Repère n'est pas publié sur npm. Il s'installe depuis GitHub, et la bibliothèque se compile pendant l'installation (Node 22 ou plus) :

```bash
npm install github:Pampott/repere react react-dom lucide-react
```

La compilation passe par le script `prepare` : elle n'a pas lieu avec `--ignore-scripts`, et npm peut demander d'autoriser ce script. Pour figer une version, ajouter l'empreinte d'un commit : `github:Pampott/repere#<commit>`.

## Composants React

`npm run build:lib` écrit `dist/lib/repere.js`, `dist/lib/repere.css` et les types. React 18 ou 19 et `lucide-react` sont des dépendances de pair.

```tsx
import 'repere/jetons.css'; // variables --rp-*
import 'repere/repere.css'; // styles des composants
import { Bouton, ChampTexte } from 'repere';
```

Un composant React par composant Figma, avec le nom Figma sans accent : `Bouton`, `BoutonIcone`, `Lien`, `ChampTexte`, `ZoneTexte`, `ListeDeroulante`, `CaseACocher`, `BoutonRadio`, `GroupeDeChamps`, `Interrupteur`, `SelecteurQuantite`, `RecapitulatifErreurs`, `Badge`, `Alerte`, `Notification` et `ZoneNotifications` (avec `useNotifier`), `IndicateurChargement`, `Carte`, `Accordeon` et `ElementAccordeon`, `Tableau` avec `CelluleEntete` et `CelluleDonnees`, `Onglets`, `FilAriane`, `Etapes`, `Pagination`, `LienEvitement`, `Infobulle`, `Modale`, `GabaritPage`, `BarreActions`, `Icone`. Les propriétés reprennent celles de Figma (`hierarchie`, `taille`, `ton`…). Les états Survol, Focus et Pressé sont des pseudo-classes CSS, pas des propriétés.

Le contrat d'accessibilité de chaque composant (élément, clavier, annonce) suit sa fiche de la page Fiches accessibilité du fichier Figma.

### Qualité et non-régression

`npm run verifier` enchaîne tout ce que vérifie la CI, dans cet ordre :

1. `npm run lint` : Oxlint, avertissements bloquants, règles TypeScript, React, hooks et jsx-a11y. Chaque exception est commentée dans le code avec sa raison.
2. `npm run format:check` : Prettier.
3. `npm run typecheck`.
4. `npm run test:couverture` : tests Vitest (comportement, clavier, noms accessibles, axe-core) avec une couverture minimale imposée (`vite.config.ts`).
5. `npm run build` : jetons et bibliothèque. En CI, les jetons versionnés doivent être identiques à ceux que produit le build.
6. `npm run test:e2e` : Playwright dans Chromium, en bureau et en mobile (375 px), sur la page de démonstration :
   - axe WCAG 2.2 AA, contraste compris, en thème clair et sombre, formulaire en erreur et modale ouverte ;
   - clavier : lien d'évitement, focus visible, piège de focus de la modale, onglets, tableau ;
   - pas de défilement horizontal, mouvement réduit respecté ;
   - Storybook : chaque story s'affiche sans erreur ni violation axe WCAG 2.2 AA, en thème clair et sombre ;
   - captures d'écran de chaque section et de chaque état, comparées aux captures de référence.

Les captures de référence dépendent du système. Celles de Linux (`tests-e2e/captures/**/*-linux.png`) sont versionnées et servent à la CI. Celles de macOS restent locales (`npm run test:e2e:maj` les crée). Après un changement visuel voulu, lancer le workflow « Mettre à jour les captures de référence » dans l'onglet Actions de GitHub : il régénère les captures Linux et les committe.

GitHub Actions lance la pipeline à chaque push sur `main` et à chaque pull request (`.github/workflows/ci.yml`), avec un audit des dépendances. Les actions sont épinglées par empreinte de commit. Dependabot propose les mises à jour chaque semaine.

- `npm run storybook` : Storybook, avec les états, les propriétés et le code de chaque composant (http://localhost:6006). `npm run build:storybook` le construit dans `dist/storybook`.
- `npm run dev` : page de démonstration de tous les composants (http://localhost:5186), thème clair ou sombre.

## Jetons

Export des variables et des styles du fichier Figma Repère au format W3C Design Tokens (spécification DTCG 2025.10), et leur compilation en variables CSS avec Style Dictionary.

## Fichiers

Un fichier par collection, et un par mode quand la collection en a plusieurs :

| Fichier                                                                        | Contenu                                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `primitives.tokens.json`                                                       | Rampes de couleur, dimensions, rayons, polices                                |
| `couleurs.clair.tokens.json`, `couleurs.sombre.tokens.json`                    | Couleurs sémantiques, un fichier par thème                                    |
| `espacement-et-forme.tokens.json`                                              | Marges, écarts, tailles, rayons, focus                                        |
| `typographie.grand-ecran.tokens.json`, `typographie.petit-ecran.tokens.json`   | Tailles et interlignes par largeur d'écran                                    |
| `mise-en-page.grand-ecran.tokens.json`, `mise-en-page.petit-ecran.tokens.json` | Marges et écarts de page, largeur de la colonne latérale, par largeur d'écran |
| `composants.tokens.json`                                                       | Jetons de composants, alias des jetons sémantiques                            |
| `mouvement.standard.tokens.json`, `mouvement.reduit.tokens.json`               | Durées et courbes ; le mode réduit sert sous `prefers-reduced-motion`         |
| `styles.tokens.json`                                                           | Styles de texte (`typography`) et d'effet (`shadow`)                          |

Pour un thème complet, charger : primitives, un fichier couleurs, espacement-et-forme, un fichier typographie et le fichier mise-en-page de la même largeur d'écran, composants, un fichier mouvement, styles. Les références (`{fond.surface}`) se résolvent dans les 8 combinaisons possibles : l'export le vérifie à chaque passage.

## Variables CSS

`npm run build:jetons` régénère les fichiers DTCG puis `dist/repere.css` ; `npm run build:css` seul écrit `dist/repere.css`, en quatre couches :

| Couche                                                      | Déclenchement                                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Valeurs par défaut (clair, grand écran, mouvement standard) | `:root`                                                                                     |
| Thème sombre                                                | `<html data-theme="sombre">`, ou la préférence système quand `data-theme` n'est pas `clair` |
| Petit écran (typographie et mise en page)                   | `@media (max-width: 47.99rem)`                                                              |
| Mouvement réduit                                            | `@media (prefers-reduced-motion: reduce)` : durées à `0s`, courbes linéaires                |

Chaque couche ne redéfinit que ses propres jetons. Les jetons sémantiques et de composants restent des `var()` vers les niveaux inférieurs : changer de thème change donc tout ce qui en dépend.

Poser `data-theme` sur `<html>` et pas sur un élément intérieur : une propriété personnalisée qui contient un `var()` est calculée là où elle est déclarée (`:root`), puis héritée telle quelle. Un `data-theme` posé plus bas ne changerait que les primitives, pas les jetons qui les citent.

Les polices ne sont pas embarquées : la page charge Fraunces, Atkinson Hyperlegible Next et Atkinson Hyperlegible Mono.

## Noms

Le nom CSS d'un jeton est celui que Figma affiche en Dev Mode (la syntaxe de code WEB de la variable). L'export le recopie dans `$extensions['fr.repere'].css`, et le build l'utilise tel quel. La règle générale est le chemin préfixé par `--rp-` (`fond.surface` donne `--rp-fond-surface`). Les primitives ont des noms plus courts : `--rp-sarcelle-600`, `--rp-police-sans`, `--rp-taille-16`. Les styles, qui n'ont pas de syntaxe de code dans Figma, suivent la règle générale : `--rp-texte-corps-normal`, `--rp-effet-focus-anneau`.

Le build échoue si un nom montré par Figma manque dans le CSS, ou si un `var()` du CSS ne renvoie à rien.

## Notes

- Les couleurs suivent le format objet de la spécification (`colorSpace`, `components`, `alpha`, `hex`), les dimensions et les durées le format `{ value, unit }`. Style Dictionary 4 ne lit pas ces objets (il écrit `[object Object]`) : il faut la version 5.
- Figma range les effets du bas vers le haut, CSS et DTCG du haut vers le bas. L'export inverse l'ordre des ombres : sans cela, l'anneau de focus de 4 px recouvrirait l'espacement de 2 px qui le rend lisible sur un fond de marque.
- Dans `styles.tokens.json`, l'interligne est un ratio et l'espacement des lettres un nombre de pixels, calculés sur les valeurs Grand écran. Le raccourci CSS `font` ne porte pas l'espacement des lettres : Style Dictionary le signale par un avertissement, c'est attendu.

## Régénérer

1. Dans le fichier Figma, exécuter `figma/lecture-variables.js` (console de plugin, ou outil `use_figma` du serveur MCP Figma) et enregistrer le JSON obtenu dans `tokens/.figma-dump.json`.
2. Puis :

```
npm install
npm run build:jetons
```

`npm run build` enchaîne l'export DTCG (`npm run tokens`) et le CSS (`npm run build:css`).

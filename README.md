# Repère

Système de design Repère : jetons et composants React accessibles, tirés du fichier Figma.

## Composants React

`npm run build:lib` écrit `dist/lib/repere.js`, `dist/lib/repere.css` et les types. React 18 ou 19 et `lucide-react` sont des dépendances de pair.

```tsx
import 'repere/jetons.css'; // variables --rp-*
import 'repere/repere.css'; // styles des composants
import { Bouton, ChampTexte } from 'repere';
```

Un composant React par composant Figma, avec le nom Figma sans accent : `Bouton`, `BoutonIcone`, `Lien`, `ChampTexte`, `ZoneTexte`, `ListeDeroulante`, `CaseACocher`, `BoutonRadio`, `GroupeDeChamps`, `Interrupteur`, `SelecteurQuantite`, `RecapitulatifErreurs`, `Badge`, `Alerte`, `Notification` et `ZoneNotifications` (avec `useNotifier`), `IndicateurChargement`, `Carte`, `Accordeon` et `ElementAccordeon`, `Tableau` avec `CelluleEntete` et `CelluleDonnees`, `Onglets`, `FilAriane`, `Etapes`, `Pagination`, `LienEvitement`, `Infobulle`, `Modale`, `GabaritPage`, `BarreActions`, `Icone`. Les propriétés reprennent celles de Figma (`hierarchie`, `taille`, `ton`…). Les états Survol, Focus et Pressé sont des pseudo-classes CSS, pas des propriétés.

Le contrat d'accessibilité de chaque composant (élément, clavier, annonce) suit sa fiche de la page Fiches accessibilité du fichier Figma.

- `npm run dev` : page de démonstration de tous les composants (http://localhost:5186), thème clair ou sombre.
- `npm test` : comportement au clavier, noms et descriptions accessibles, et contrôle axe-core de chaque famille (le contraste est vérifié dans le navigateur, jsdom ne calcule pas les couleurs).
- `npm run typecheck`.

## Jetons

Export des variables et des styles du fichier Figma Repère au format W3C Design Tokens (spécification DTCG 2025.10), et leur compilation en variables CSS avec Style Dictionary.

## Fichiers

Un fichier par collection, et un par mode quand la collection en a plusieurs :

| Fichier | Contenu |
|---|---|
| `primitives.tokens.json` | Rampes de couleur, dimensions, rayons, polices |
| `couleurs.clair.tokens.json`, `couleurs.sombre.tokens.json` | Couleurs sémantiques, un fichier par thème |
| `espacement-et-forme.tokens.json` | Marges, écarts, tailles, rayons, focus |
| `typographie.grand-ecran.tokens.json`, `typographie.petit-ecran.tokens.json` | Tailles et interlignes par largeur d'écran |
| `mise-en-page.grand-ecran.tokens.json`, `mise-en-page.petit-ecran.tokens.json` | Marges et écarts de page, largeur de la colonne latérale, par largeur d'écran |
| `composants.tokens.json` | Jetons de composants, alias des jetons sémantiques |
| `mouvement.standard.tokens.json`, `mouvement.reduit.tokens.json` | Durées et courbes ; le mode réduit sert sous `prefers-reduced-motion` |
| `styles.tokens.json` | Styles de texte (`typography`) et d'effet (`shadow`) |

Pour un thème complet, charger : primitives, un fichier couleurs, espacement-et-forme, un fichier typographie et le fichier mise-en-page de la même largeur d'écran, composants, un fichier mouvement, styles. Les références (`{fond.surface}`) se résolvent dans les 8 combinaisons possibles : l'export le vérifie à chaque passage.

## Variables CSS

`npm run build:jetons` régénère les fichiers DTCG puis `dist/repere.css` ; `npm run build:css` seul écrit `dist/repere.css`, en quatre couches :

| Couche | Déclenchement |
|---|---|
| Valeurs par défaut (clair, grand écran, mouvement standard) | `:root` |
| Thème sombre | `<html data-theme="sombre">`, ou la préférence système quand `data-theme` n'est pas `clair` |
| Petit écran (typographie et mise en page) | `@media (max-width: 47.99rem)` |
| Mouvement réduit | `@media (prefers-reduced-motion: reduce)` : durées à `0s`, courbes linéaires |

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

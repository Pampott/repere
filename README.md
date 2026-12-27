# Repère

English · [Français](README.fr.md)

An accessible design system, from Figma variables to tested React components. Design tokens follow the W3C Design Tokens format (DTCG), components target WCAG 2.2 AA and RGAA 4.1, the French accessibility standard.

- Storybook (in French): https://pampott.github.io/repere/storybook/
- Demo page (in French): https://pampott.github.io/repere/
- License: MIT

_Repère_ is French for "landmark", the page regions that screen reader users jump between.

## What is inside

- **Tokens exported from Figma.** One script reads the Figma variables, the build turns them into DTCG files and CSS variables, and fails if a name shown in Figma is missing from the CSS.
- **Light and dark themes**, two screen widths and reduced motion, all driven by the tokens.
- **React components in TypeScript**, one per Figma component, for React 18 and 19.
- **Accessibility written into the API.** An icon button does not compile without an accessible name. A loading button stays focusable, so keyboard focus is never lost.
- **Regression checks in CI**: axe-core, keyboard scenarios and screenshots in a real browser, in both themes, on desktop and mobile widths.

## Installation

Repère is not published on npm. Install it from GitHub; the library is built during installation (Node 22 or later):

```bash
npm install github:Pampott/repere react react-dom lucide-react
```

The build runs through the `prepare` script, so it is skipped with `--ignore-scripts`, and npm may ask you to allow it. To pin a version, add a commit hash: `github:Pampott/repere#<commit>`.

## Usage

```tsx
import 'repere/jetons.css'; // --rp-* variables
import 'repere/repere.css'; // component styles
import { Bouton, ChampTexte } from 'repere';

export function Newsletter({ error }: { error?: string }) {
  return (
    <form>
      <ChampTexte libelle="Email" type="email" autoComplete="email" obligatoire erreur={error} />
      <Bouton type="submit">Subscribe</Bouton>
    </form>
  );
}
```

Fonts are not bundled: load Fraunces, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono in your page.

The dark theme follows the system preference. To force a theme, set `data-theme="sombre"` (dark) or `data-theme="clair"` (light) on `<html>`.

## Why are the names in French?

Repère was designed in French, and the code uses the same names as the Figma file, without accents. A designer and a developer therefore use one word for one thing. Some built-in texts, such as button labels and error counts, are in French too.

| English                         | Repère                                             |
| ------------------------------- | -------------------------------------------------- |
| Button, icon button, link       | `Bouton`, `BoutonIcone`, `Lien`                    |
| Text field, text area, select   | `ChampTexte`, `ZoneTexte`, `ListeDeroulante`       |
| Checkbox, radio, fieldset       | `CaseACocher`, `BoutonRadio`, `GroupeDeChamps`     |
| Switch, quantity stepper        | `Interrupteur`, `SelecteurQuantite`                |
| Error summary                   | `RecapitulatifErreurs`                             |
| Badge, alert, loading indicator | `Badge`, `Alerte`, `IndicateurChargement`          |
| Toast and toast region          | `Notification`, `ZoneNotifications`, `useNotifier` |
| Card, accordion                 | `Carte`, `Accordeon`, `ElementAccordeon`           |
| Table, header cell, data cell   | `Tableau`, `CelluleEntete`, `CelluleDonnees`       |
| Tabs, breadcrumb, steps         | `Onglets`, `FilAriane`, `Etapes`                   |
| Pagination, skip link           | `Pagination`, `LienEvitement`                      |
| Tooltip, dialog                 | `Infobulle`, `Modale`                              |
| Page template, action bar, icon | `GabaritPage`, `BarreActions`, `Icone`             |

Common props: `libelle` (label), `aide` (hint), `erreur` (error), `obligatoire` (required), `hierarchie` (variant), `taille` (size), `chargement` (loading).

## From Figma to CSS

```
Figma variables
  → figma/lecture-variables.js   reads them into tokens/.figma-dump.json
  → npm run tokens               writes the DTCG files, one per collection and mode
  → npm run build:css            compiles them to dist/repere.css with Style Dictionary
```

Tokens have three levels: primitives (`--rp-sarcelle-600`), semantic tokens (`--rp-fond-surface`) and component tokens. The last two stay as `var()` references in the CSS, so changing the theme updates everything that depends on it. Reading the variables from Figma is a manual step; everything after it is scripted, and CI fails if the committed tokens differ from the build output.

The [French README](README.fr.md#jetons) describes each token file, the naming rules and the CSS layers.

## Quality checks

`npm run verifier` runs the same checks as CI:

| Check         | What it covers                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| Static checks | Oxlint with the jsx-a11y rules, Prettier, TypeScript                                                                  |
| Unit tests    | Behaviour, keyboard, accessible names and axe-core with Vitest, with a minimum coverage                               |
| Accessibility | axe-core against WCAG 2.2 AA in Chromium, contrast included, in both themes, with form errors shown and a dialog open |
| Storybook     | Every story renders without errors or WCAG 2.2 AA violations found by axe-core, in both themes                        |
| Keyboard      | Skip link, visible focus, focus trap in the dialog, tabs, table                                                       |
| Layout        | No horizontal scrolling at 375 px, reduced motion respected                                                           |
| Visual        | Screenshots of each section compared with reference images                                                            |

Automated checks find only part of accessibility problems. They do not replace testing with a screen reader.

## Development

```bash
git clone https://github.com/Pampott/repere.git
cd repere
npm install
npm run dev
```

The demo page runs at http://localhost:5186. `npm run storybook` opens Storybook at http://localhost:6006. Browser tests need Chromium once: `npx playwright install chromium`.

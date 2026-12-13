// Compile les jetons DTCG de Repère en une feuille de variables CSS, avec Style Dictionary 5.
// Une couche par mode : les valeurs par défaut sur :root, puis chaque mode alternatif
// ne redéfinit que ses propres jetons, dans le sélecteur ou la requête média qui le déclenche.
import StyleDictionary from 'style-dictionary';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';

// Nom CSS : celui de la syntaxe de code Figma ($extensions['fr.repere'].css), sinon le chemin préfixé
// par rp (cas des styles de texte et d'effet, qui n'ont pas de syntaxe de code dans Figma).
StyleDictionary.registerTransform({
  name: 'name/repere',
  type: 'name',
  transform: (t) => t.$extensions?.['fr.repere']?.css?.replace(/^--/, '') ?? ['rp', ...t.path].join('-'),
});
const transforms = StyleDictionary.hooks.transformGroups.css.map((n) => (n === 'name/kebab' ? 'name/repere' : n));

const T = new URL('./tokens/', import.meta.url).pathname;
const OUT = new URL('./dist/', import.meta.url).pathname;
const base = [
  'primitives',
  'couleurs.clair',
  'espacement-et-forme',
  'typographie.grand-ecran',
  'mise-en-page.grand-ecran',
  'composants',
  'mouvement.standard',
  'styles',
];

// [fichier qui remplace, fichier remplacé, enveloppe CSS]
const layers = [
  [
    'couleurs.sombre',
    'couleurs.clair',
    (css) =>
      `[data-theme="sombre"] {\n${css}}\n\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="clair"]) {\n${indent(css)}  }\n}\n`,
  ],
  // Typographie et mise en page partagent la même requête média : une seule couche, deux fichiers.
  [
    ['typographie.petit-ecran', 'mise-en-page.petit-ecran'],
    ['typographie.grand-ecran', 'mise-en-page.grand-ecran'],
    (css) => `@media (max-width: 47.99rem) {\n  :root {\n${indent(css)}  }\n}\n`,
  ],
  ['mouvement.reduit', 'mouvement.standard', (css) => `@media (prefers-reduced-motion: reduce) {\n  :root {\n${indent(css)}  }\n}\n`],
];
const indent = (css) =>
  css
    .split('\n')
    .map((l) => (l ? '  ' + l : l))
    .join('\n');
const tmp = OUT + '.couches/';
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

async function build(files, only, name) {
  const sd = new StyleDictionary({
    source: files.map((f) => T + f + '.tokens.json'),
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transforms,
        buildPath: tmp,
        files: [
          {
            destination: name + '.css',
            format: 'css/variables',
            filter: only ? (t) => only.some((o) => t.filePath.endsWith(o + '.tokens.json')) : undefined,
            options: { outputReferences: true, showFileHeader: false, selector: '__SEL__' },
          },
        ],
      },
    },
  });
  await sd.buildAllPlatforms();
  // Garde seulement les déclarations, sans le sélecteur de remplissage.
  return readFileSync(tmp + name + '.css', 'utf8')
    .replace(/^[\s\S]*?__SEL__ \{\n/, '')
    .replace(/\}\s*$/, '');
}

let out = '/* Repère · variables CSS. Généré depuis tokens/ par build-css.mjs, ne pas modifier à la main. */\n\n';
out += `:root {\n${await build(base, null, 'base')}}\n`;
for (const [file, replaced, wrap] of layers) {
  const add = [file].flat(),
    rem = [replaced].flat();
  const files = base.map((f) => (rem.includes(f) ? add[rem.indexOf(f)] : f));
  out += '\n' + wrap(await build(files, add, add[0]));
}
rmSync(tmp, { recursive: true, force: true });
writeFileSync(OUT + 'repere.css', out);
const count = (out.match(/^\s*--rp-/gm) || []).length;
const bad = (out.match(/\[object Object\]|undefined|NaN/g) || []).length;
// Contrôle : chaque nom que Figma montre en Dev Mode est déclaré, et chaque var() utilisé est défini.
const dump = JSON.parse(readFileSync(T + '.figma-dump.json', 'utf8'));
const declared = new Set([...out.matchAll(/^\s*(--rp-[\w-]+):/gm)].map((m) => m[1]));
const absents = dump.v.map((v) => v[5]?.replace(/^var\((.+)\)$/, '$1')).filter((n) => n && !declared.has(n));
const orphelins = [...new Set([...out.matchAll(/var\((--rp-[\w-]+)\)/g)].map((m) => m[1]))].filter((n) => !declared.has(n));
console.log(
  `dist/repere.css : ${count} déclarations, ${bad} valeurs invalides, ${absents.length} noms Figma absents, ${orphelins.length} var() sans définition`,
);
if (absents.length) console.log('absents :', absents.join(' '));
if (orphelins.length) console.log('sans définition :', orphelins.join(' '));
if (bad || absents.length || orphelins.length) process.exit(1);

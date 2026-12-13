// Export des variables et styles de Repère au format W3C Design Tokens (DTCG 2025.10).
import { readFileSync, writeFileSync } from 'node:fs';
const [, , dumpPath, outDir] = process.argv;
const d = JSON.parse(readFileSync(dumpPath, 'utf8'));
const unesc = (s) => s && s.replace(/&#39;/g, "'");
const ref = (n) => '{' + n.split('/').join('.') + '}';
const color = (hex) => {
  const h = hex.slice(1);
  const c = [0, 2, 4].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4));
  const o = { colorSpace: 'srgb', components: c, hex: '#' + h.slice(0, 6).toLowerCase() };
  if (h.length === 8) o.alpha = +(parseInt(h.slice(6), 16) / 255).toFixed(3);
  return o;
};
function typeOf(name, rt) {
  if (rt === 'COLOR') return 'color';
  if (rt === 'STRING') return name.startsWith('courbe/') ? 'cubicBezier' : 'fontFamily';
  if (name.startsWith('duree/')) return 'duration';
  if (name.startsWith('police/graisse/')) return 'fontWeight';
  return 'dimension';
}
function value(type, v) {
  if (typeof v === 'string' && v.startsWith('@')) return ref(v.slice(1));
  switch (type) {
    case 'color':
      return color(v);
    case 'duration':
      return { value: v, unit: 'ms' };
    case 'dimension':
      return { value: v, unit: 'px' };
    case 'cubicBezier':
      return v === 'linear' ? [0, 0, 1, 1] : v.match(/[\d.]+/g).map(Number);
    default:
      return v;
  }
}
function put(tree, name, token) {
  const parts = name.split('/');
  let t = tree;
  for (const p of parts.slice(0, -1)) t = t[p] ??= {};
  t[parts.at(-1)] = token;
}
const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const files = {};
const fileFor = {
  Primitives: 'primitives',
  Couleurs: 'couleurs',
  'Espacement et forme': 'espacement-et-forme',
  Typographie: 'typographie',
  Composants: 'composants',
  Mouvement: 'mouvement',
  'Mise en page': 'mise-en-page',
};
for (const c of d.cols)
  for (const m of c.m) {
    const f = c.m.length > 1 ? `${fileFor[c.n]}.${slug(m)}` : fileFor[c.n];
    // Pas de $description à la racine : fusionnés par Style Dictionary, ces fichiers entreraient en collision.
    files[f] = {};
  }
for (const [col, name, rt, vals, desc, cs] of d.v) {
  const c = d.cols.find((x) => x.n === col);
  for (const m of c.m) {
    const f = c.m.length > 1 ? `${fileFor[col]}.${slug(m)}` : fileFor[col];
    const type = typeOf(name, rt);
    const tok = { $type: type, $value: value(type, vals[m]) };
    if (desc) tok.$description = unesc(desc);
    // Le nom CSS est celui que Figma affiche en Dev Mode (syntaxe de code WEB), pas un nom recalculé.
    if (cs) tok.$extensions = { 'fr.repere': { css: cs.replace(/^var\((.+)\)$/, '$1') } };
    put(files[f], name, tok);
  }
}
// Styles : typographie et ombres, valeurs de Grand écran pour les ratios.
// Figma range les effets du bas vers le haut, CSS et DTCG du haut vers le bas : on inverse l'ordre des ombres.
const weights = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
const styles = {};
for (const s of d.ts) {
  put(styles, 'texte/' + s.n.split('/').map(slug).join('/'), {
    $type: 'typography',
    $value: {
      fontFamily: s.bv.fontFamily ? ref(s.bv.fontFamily) : s.f,
      fontSize: s.bv.fontSize ? ref(s.bv.fontSize) : { value: s.size, unit: 'px' },
      fontWeight: weights[s.w],
      letterSpacing: { value: +((s.size * s.ls) / 100).toFixed(2), unit: 'px' },
      lineHeight: +(s.lh / s.size).toFixed(3),
    },
  });
}
for (const s of d.es) {
  put(styles, 'effet/' + s.n.split('/').map(slug).join('/'), {
    $type: 'shadow',
    $value: s.e.toReversed().map((e) => ({
      color: e.bv.color ? ref(e.bv.color) : color(e.c),
      offsetX: { value: e.x, unit: 'px' },
      offsetY: { value: e.y, unit: 'px' },
      blur: { value: e.b, unit: 'px' },
      spread: e.bv.spread ? ref(e.bv.spread) : { value: e.s, unit: 'px' },
      inset: e.t === 'INNER_SHADOW',
    })),
  });
}
files.styles = styles;
for (const [f, tree] of Object.entries(files)) writeFileSync(`${outDir}/${f}.tokens.json`, JSON.stringify(tree, null, 2) + '\n');
// Contrôle : chaque référence se résout dans chacune des combinaisons de modes.
const combos = [];
// Typographie et Mise en page changent ensemble : même largeur d'écran.
for (const c of ['couleurs.clair', 'couleurs.sombre'])
  for (const e of ['grand-ecran', 'petit-ecran'])
    for (const mv of ['mouvement.standard', 'mouvement.reduit'])
      combos.push(['primitives', c, 'espacement-et-forme', `typographie.${e}`, `mise-en-page.${e}`, 'composants', mv, 'styles']);
let missing = 0,
  refs = 0;
for (const combo of combos) {
  const merged = {};
  const index = (t, p = []) => {
    for (const [k, v] of Object.entries(t)) {
      if (k.startsWith('$')) continue;
      if (v && '$value' in v) merged[[...p, k].join('.')] = v;
      else index(v, [...p, k]);
    }
  };
  combo.forEach((f) => index(files[f]));
  const scan = (x) => {
    if (typeof x === 'string') {
      const m = x.match(/^\{(.+)\}$/);
      if (m) {
        refs++;
        if (!merged[m[1]]) {
          missing++;
          console.log('introuvable', m[1], 'dans', combo.join('+'));
        }
      }
    } else if (x && typeof x === 'object') Object.values(x).forEach(scan);
  };
  Object.values(merged).forEach((t) => scan(t.$value));
}
console.log(
  `${Object.keys(files).length} fichiers, ${d.v.length} variables, ${d.ts.length + d.es.length} styles, ${combos.length} combinaisons, ${refs} références vérifiées, ${missing} introuvables`,
);

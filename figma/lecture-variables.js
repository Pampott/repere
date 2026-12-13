// Lecture brute des variables et des styles du fichier Figma Repère.
// À exécuter dans le fichier (console de plugin, ou outil use_figma du serveur MCP Figma).
// Le résultat JSON s'enregistre tel quel dans tokens/.figma-dump.json, puis : npm run build.
//
// Format : { cols: [{n, m}], v: [[collection, nom, type, {mode: valeur}, description, syntaxe CSS]], ts: [...], es: [...] }
// Une valeur qui commence par @ est un alias vers la variable nommée.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const all = await figma.variables.getLocalVariablesAsync();
const byId = Object.fromEntries(all.map((v) => [v.id, v]));
const h = (x) =>
  Math.round(x * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
const hex = (c) => '#' + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : '');
const out = { cols: cols.map((c) => ({ n: c.name, m: c.modes.map((m) => m.name) })), v: [], ts: [], es: [] };
for (const c of cols)
  for (const id of c.variableIds) {
    const v = byId[id];
    const vals = {};
    for (const m of c.modes) {
      const x = v.valuesByMode[m.modeId];
      vals[m.name] = x && x.type === 'VARIABLE_ALIAS' ? '@' + byId[x.id].name : v.resolvedType === 'COLOR' ? hex(x) : x;
    }
    out.v.push([c.name, v.name, v.resolvedType, vals, v.description || null, (v.codeSyntax && v.codeSyntax.WEB) || null]);
  }
const bvn = (o) => {
  const r = {};
  for (const [k, x] of Object.entries(o || {})) {
    const id = Array.isArray(x) ? x[0]?.id : x?.id;
    if (id && byId[id]) r[k] = byId[id].name;
  }
  return r;
};
for (const s of await figma.getLocalTextStylesAsync())
  out.ts.push({
    n: s.name,
    f: s.fontName.family,
    w: s.fontName.style,
    size: s.fontSize,
    lh: s.lineHeight.value,
    ls: s.letterSpacing.value,
    lsu: s.letterSpacing.unit,
    bv: bvn(s.boundVariables),
  });
for (const s of await figma.getLocalEffectStylesAsync())
  out.es.push({
    n: s.name,
    e: s.effects.map((e) => ({
      t: e.type,
      c: hex(e.color),
      x: e.offset.x,
      y: e.offset.y,
      b: e.radius,
      s: e.spread || 0,
      bv: bvn(e.boundVariables),
    })),
  });
return out;

import type { Meta, StoryObj } from '@storybook/react-vite';
import couleurs from '../tokens/couleurs.clair.tokens.json';
import espacements from '../tokens/espacement-et-forme.tokens.json';
import primitives from '../tokens/primitives.tokens.json';
import styles from '../tokens/styles.tokens.json';

interface Jeton {
  chemin: string;
  css: string;
}

/** Liste les jetons d'un fichier DTCG avec leur nom CSS (celui de Figma, sinon le chemin préfixé). */
function lister(noeud: object, chemin: string[] = []): Jeton[] {
  if ('$value' in noeud) {
    const extensions = (noeud as { $extensions?: Record<string, { css?: string }> }).$extensions;
    return [{ chemin: chemin.join('.'), css: extensions?.['fr.repere']?.css ?? `--rp-${chemin.join('-')}` }];
  }
  return Object.entries(noeud).flatMap(([cle, valeur]) =>
    cle.startsWith('$') || typeof valeur !== 'object' || valeur === null ? [] : lister(valeur as object, [...chemin, cle]),
  );
}

function Couleurs({ jetons }: { jetons: Jeton[] }) {
  return (
    <ul className="sb-grille">
      {jetons.map(({ css }) => (
        <li key={css}>
          <div className="sb-pastille" style={{ background: `var(${css})` }} />
          <span className="sb-code">{css}</span>
        </li>
      ))}
    </ul>
  );
}

const meta = { title: 'Fondations/Jetons', tags: ['!autodocs'], parameters: { cadre: 'plein' } } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const CouleursSemantiques: Story = {
  render: () => (
    <>
      {Object.entries(couleurs)
        .filter(([cle]) => !cle.startsWith('$'))
        .map(([famille, noeud]) => (
          <section key={famille}>
            <h2 className="sb-titre">{famille}</h2>
            <Couleurs jetons={lister(noeud as object, [famille])} />
          </section>
        ))}
    </>
  ),
};

export const Rampes: Story = { render: () => <Couleurs jetons={lister(primitives.couleur, ['couleur'])} /> };

export const Typographie: Story = {
  render: () => (
    <div className="sb-pile">
      {lister(styles.texte, ['texte']).map(({ css }) => (
        <div key={css}>
          <div style={{ font: `var(${css})` }}>Un repère pour chacun</div>
          <span className="sb-code">{css}</span>
        </div>
      ))}
    </div>
  ),
};

export const Espacements: Story = {
  render: () => (
    <div className="sb-pile">
      {lister(espacements.espace, ['espace']).map(({ css }) => (
        <div key={css}>
          <div className="sb-barre" style={{ width: `var(${css})` }} />
          <span className="sb-code">{css}</span>
        </div>
      ))}
    </div>
  ),
};

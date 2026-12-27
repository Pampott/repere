import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CelluleDonnees, CelluleEntete, Tableau, type TableauProps } from '../src/index';

const lignes = [
  { article: 'Carnet ligné A5', quantite: 2 },
  { article: 'Recharges d’encre (×6)', quantite: 3 },
  { article: 'Stylo plume', quantite: 1 },
];

function TableauTriable(props: TableauProps) {
  const [sens, setSens] = useState<'croissant' | 'decroissant'>('croissant');
  const [annonce, setAnnonce] = useState('');
  const triees = lignes.toSorted((a, b) => a.article.localeCompare(b.article, 'fr') * (sens === 'croissant' ? 1 : -1));
  const trier = () => {
    const suivant = sens === 'croissant' ? 'decroissant' : 'croissant';
    setSens(suivant);
    setAnnonce(`Trié par article, ordre ${suivant === 'croissant' ? 'croissant' : 'décroissant'}`);
  };
  return (
    <Tableau {...props} annonceTri={annonce}>
      <thead>
        <tr>
          <CelluleEntete tri={sens} onTrier={trier}>
            Article
          </CelluleEntete>
          <CelluleEntete alignement="fin">Quantité</CelluleEntete>
        </tr>
      </thead>
      <tbody>
        {triees.map((l) => (
          <tr key={l.article}>
            <CelluleDonnees enTeteDeLigne>{l.article}</CelluleDonnees>
            <CelluleDonnees alignement="fin">{l.quantite}</CelluleDonnees>
          </tr>
        ))}
      </tbody>
    </Tableau>
  );
}

const meta = {
  title: 'Conteneurs/Tableau',
  component: Tableau,
  parameters: { cadre: 'large' },
  subcomponents: { CelluleEntete, CelluleDonnees },
  args: { legende: 'Votre commande', children: null },
  argTypes: { children: { control: false } },
  render: (args) => <TableauTriable {...args} />,
} satisfies Meta<typeof Tableau>;

export default meta;
type Story = StoryObj<typeof meta>;

/** L'ordre de tri est porté par aria-sort, et le changement est annoncé. */
export const Triable: Story = {};
export const LegendeMasquee: Story = { args: { legendeVisible: false } };

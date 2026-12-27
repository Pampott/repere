import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icone, icones, type NomIcone } from '../src/index';

const meta = {
  title: 'Fondations/Icone',
  component: Icone,
  args: { nom: 'recherche' },
} satisfies Meta<typeof Icone>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sans libellé, l'icône est décorative et masquée aux lecteurs d'écran. */
export const Decorative: Story = {};
export const AvecLibelle: Story = { args: { nom: 'succes', libelle: 'Validé', taille: 'lg' } };
export const Toutes: Story = {
  parameters: { cadre: 'large' },
  render: () => (
    <ul className="sb-grille">
      {(Object.keys(icones) as NomIcone[]).map((nom) => (
        <li key={nom} className="sb-ligne">
          <Icone nom={nom} taille="lg" />
          <span className="sb-code">{nom}</span>
        </li>
      ))}
    </ul>
  ),
};

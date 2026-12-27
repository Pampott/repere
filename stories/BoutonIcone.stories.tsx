import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { BoutonIcone } from '../src/index';

const meta = {
  title: 'Boutons et liens/BoutonIcone',
  component: BoutonIcone,
  args: { icone: 'fermer', libelle: 'Fermer la fenêtre', onClick: fn() },
} satisfies Meta<typeof BoutonIcone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Secondaire: Story = {};
export const Discret: Story = { args: { icone: 'recherche', libelle: 'Rechercher dans la boutique', hierarchie: 'discret' } };
export const Chargement: Story = { args: { chargement: true, libelle: 'Fermeture en cours' } };

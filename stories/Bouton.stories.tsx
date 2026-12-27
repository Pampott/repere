import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Bouton } from '../src/index';

const meta = {
  title: 'Boutons et liens/Bouton',
  component: Bouton,
  args: { children: 'Valider', onClick: fn() },
} satisfies Meta<typeof Bouton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Principal: Story = {};
export const Secondaire: Story = { args: { hierarchie: 'secondaire', iconeAvant: 'fleche-gauche', children: 'Retour' } };
export const Discret: Story = { args: { hierarchie: 'discret', children: 'Annuler' } };
export const Danger: Story = { args: { hierarchie: 'danger', children: 'Supprimer' } };
export const Petit: Story = { args: { taille: 'petit', iconeApres: 'fleche-droite', children: 'Continuer' } };
/** Le bouton reste focusable et ignore les clics : le focus clavier n'est pas perdu. */
export const Chargement: Story = { args: { chargement: true, children: 'Envoi en cours…' } };
export const Desactive: Story = { args: { disabled: true, children: 'Désactivé' } };

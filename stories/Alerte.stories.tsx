import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Alerte } from '../src/index';

const meta = {
  title: 'Retours et statut/Alerte',
  component: Alerte,
  parameters: { cadre: 'large' },
  args: { ton: 'info', titre: 'Information', children: 'Le service sera interrompu dimanche de 2 h à 4 h.' },
} satisfies Meta<typeof Alerte>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Succes: Story = {
  args: { ton: 'succes', titre: 'Succès : adresse enregistrée', children: 'Elle servira pour vos prochaines commandes.' },
};
export const Avertissement: Story = {
  args: { ton: 'avertissement', titre: 'Attention : stock limité', children: 'Plus que 3 exemplaires.' },
};
export const Danger: Story = { args: { ton: 'danger', titre: 'Erreur : paiement refusé', children: 'Vérifiez le numéro de carte.' } };
export const Refermable: Story = { args: { onFermer: fn() } };

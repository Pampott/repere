import type { Meta, StoryObj } from '@storybook/react-vite';
import { Etapes } from '../src/index';

const meta = {
  title: 'Navigation/Etapes',
  component: Etapes,
  parameters: { cadre: 'large' },
  args: { etapes: ['Panier', 'Livraison', 'Paiement', 'Confirmation'], courante: 3 },
} satisfies Meta<typeof Etapes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Complet: Story = { args: { format: 'complet' } };
export const Compact: Story = { args: { format: 'compact' } };

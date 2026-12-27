import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilAriane } from '../src/index';

const meta = {
  title: 'Navigation/FilAriane',
  component: FilAriane,
  args: { niveaux: [{ libelle: 'Accueil', href: '#accueil' }, { libelle: 'Papeterie', href: '#papeterie' }, { libelle: 'Carnets' }] },
} satisfies Meta<typeof FilAriane>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TroisNiveaux: Story = {};

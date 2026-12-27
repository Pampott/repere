import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lien } from '../src/index';

const meta = {
  title: 'Boutons et liens/Lien',
  component: Lien,
  args: { href: '#documentation', children: 'Lire la documentation' },
} satisfies Meta<typeof Lien>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Simple: Story = {};
/** La nouvelle fenêtre est annoncée dans le lien. */
export const NouvelleFenetre: Story = {
  args: { href: 'https://www.w3.org/WAI/ARIA/apg/', nouvelleFenetre: true, children: 'Le guide APG du W3C' },
};

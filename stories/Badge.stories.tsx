import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../src/index';

const meta = {
  title: 'Retours et statut/Badge',
  component: Badge,
  args: { children: 'Brouillon' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutre: Story = {};
export const Tons: Story = {
  render: () => (
    <div className="sb-ligne">
      <Badge>Brouillon</Badge>
      <Badge ton="marque">Nouveau</Badge>
      <Badge ton="succes">Payée</Badge>
      <Badge ton="avertissement">En attente</Badge>
      <Badge ton="danger">Rejetée</Badge>
      <Badge ton="info">Expédiée</Badge>
    </div>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { IndicateurChargement } from '../src/index';

const meta = {
  title: 'Retours et statut/IndicateurChargement',
  component: IndicateurChargement,
  args: { libelle: 'Chargement des commandes…' },
} satisfies Meta<typeof IndicateurChargement>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Moyen: Story = {};
export const Petit: Story = { args: { taille: 'petit' } };
export const Grand: Story = { args: { taille: 'grand' } };
/** Masqué, le libellé reste lu par les lecteurs d'écran. */
export const LibelleMasque: Story = { args: { libelleVisible: false } };

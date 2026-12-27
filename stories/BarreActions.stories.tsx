import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarreActions, Bouton } from '../src/index';

const meta = {
  title: 'Mise en page/BarreActions',
  component: BarreActions,
  args: {
    children: (
      <>
        <Bouton hierarchie="secondaire">Retour</Bouton>
        <Bouton>Continuer</Bouton>
      </>
    ),
  },
} satisfies Meta<typeof BarreActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DeuxActions: Story = {};

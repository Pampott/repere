import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaseACocher } from '../src/index';

const meta = {
  title: 'Formulaires/CaseACocher',
  component: CaseACocher,
  args: { libelle: 'J’accepte les conditions de vente' },
} satisfies Meta<typeof CaseACocher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Simple: Story = {};
export const Cochee: Story = { args: { defaultChecked: true } };
export const Indeterminee: Story = { args: { libelle: 'Tout sélectionner', indetermine: true } };
export const EnErreur: Story = { args: { erreur: 'Acceptez les conditions pour continuer.' } };
export const Desactivee: Story = { args: { disabled: true } };

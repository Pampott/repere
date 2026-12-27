import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordeon, ElementAccordeon } from '../src/index';

const meta = {
  title: 'Conteneurs/Accordeon',
  component: Accordeon,
  parameters: { cadre: 'large' },
  subcomponents: { ElementAccordeon },
  args: {
    children: (
      <>
        <ElementAccordeon titre="Quels moyens de paiement acceptez-vous ?" ouvertParDefaut>
          <p>Carte bancaire, virement et prélèvement SEPA.</p>
        </ElementAccordeon>
        <ElementAccordeon titre="Sous quel délai suis-je livré ?">
          <p>En 2 à 4 jours ouvrés.</p>
        </ElementAccordeon>
        <ElementAccordeon titre="Comment retourner un article ?">
          <p>Sous 30 jours, depuis votre espace client.</p>
        </ElementAccordeon>
      </>
    ),
  },
} satisfies Meta<typeof Accordeon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TroisQuestions: Story = {};

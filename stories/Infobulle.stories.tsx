import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bouton, BoutonIcone, Infobulle } from '../src/index';

const meta = {
  title: 'Superpositions/Infobulle',
  component: Infobulle,
  decorators: [
    (Story) => (
      <div style={{ padding: '3rem 6rem' }}>
        <Story />
      </div>
    ),
  ],
  args: { texte: 'Fermer la fenêtre', relation: 'nom', children: <BoutonIcone icone="fermer" libelle="Fermer la fenêtre" /> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Infobulle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** L'infobulle nomme le bouton icône. Elle s'ouvre au survol et au focus, et se ferme avec Échap. */
export const Nom: Story = {};
export const Description: Story = {
  args: {
    texte: 'Un e-mail de confirmation sera envoyé',
    relation: 'description',
    position: 'bas',
    children: <Bouton>Commander</Bouton>,
  },
};

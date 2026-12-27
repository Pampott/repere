import type { Meta, StoryObj } from '@storybook/react-vite';
import { Carte, Lien } from '../src/index';

const meta = {
  title: 'Conteneurs/Carte',
  component: Carte,
  decorators: [
    (Story) => (
      <div className="sb-etroit">
        <Story />
      </div>
    ),
  ],
  args: {
    surtitre: 'Guide',
    titre: 'Rendre un formulaire accessible',
    texte: 'Libellés, erreurs, ordre de tabulation : les douze points à vérifier.',
  },
} satisfies Meta<typeof Carte>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Statique: Story = { args: { children: <Lien href="#guide">Lire la documentation</Lien> } };
/** Toute la carte est cliquable, mais le lien n'enveloppe que le titre : il reste court à l'écoute. */
export const Cliquable: Story = { args: { href: '#guide', appelAction: 'Lire le guide' } };

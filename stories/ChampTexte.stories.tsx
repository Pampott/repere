import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChampTexte } from '../src/index';

const meta = {
  title: 'Formulaires/ChampTexte',
  component: ChampTexte,
  decorators: [
    (Story) => (
      <div className="sb-etroit">
        <Story />
      </div>
    ),
  ],
  args: { libelle: 'Adresse e-mail', type: 'email', autoComplete: 'email', aide: 'Nous l’utilisons seulement pour vous répondre.' },
} satisfies Meta<typeof ChampTexte>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Simple: Story = {};
export const Obligatoire: Story = { args: { obligatoire: true } };
/** Le message est relié au champ : il est lu quand le champ reçoit le focus. */
export const EnErreur: Story = {
  args: { obligatoire: true, defaultValue: 'marie@exemple', erreur: 'Ajoutez le domaine, par exemple nom@exemple.fr.' },
};
export const LectureSeule: Story = {
  args: {
    libelle: 'Numéro de client',
    aide: undefined,
    type: 'text',
    autoComplete: undefined,
    lectureSeule: true,
    defaultValue: 'C-20481',
  },
};
export const Desactive: Story = { args: { disabled: true } };

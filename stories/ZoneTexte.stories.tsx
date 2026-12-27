import type { Meta, StoryObj } from '@storybook/react-vite';
import { ZoneTexte } from '../src/index';

const meta = {
  title: 'Formulaires/ZoneTexte',
  component: ZoneTexte,
  decorators: [
    (Story) => (
      <div className="sb-etroit">
        <Story />
      </div>
    ),
  ],
  args: { libelle: 'Votre message', aide: '500 caractères au plus.', maxLength: 500 },
} satisfies Meta<typeof ZoneTexte>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Simple: Story = {};
export const EnErreur: Story = { args: { obligatoire: true, erreur: 'Écrivez votre message.' } };
export const LectureSeule: Story = { args: { lectureSeule: true, defaultValue: 'Bonjour, où en est ma commande ?' } };

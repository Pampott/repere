import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListeDeroulante } from '../src/index';

const meta = {
  title: 'Formulaires/ListeDeroulante',
  component: ListeDeroulante,
  decorators: [
    (Story) => (
      <div className="sb-etroit">
        <Story />
      </div>
    ),
  ],
  args: {
    libelle: 'Pays',
    invite: 'Choisir un pays',
    autoComplete: 'country',
    options: [
      { valeur: 'be', libelle: 'Belgique' },
      { valeur: 'ca', libelle: 'Canada' },
      { valeur: 'fr', libelle: 'France' },
      { valeur: 'ch', libelle: 'Suisse' },
    ],
  },
} satisfies Meta<typeof ListeDeroulante>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Simple: Story = {};
export const EnErreur: Story = { args: { obligatoire: true, erreur: 'Choisissez un pays dans la liste.' } };
/** Un select natif n'a pas d'attribut readonly : la valeur passe dans un champ en lecture seule. */
export const LectureSeule: Story = { args: { lectureSeule: true, defaultValue: 'fr' } };

import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoutonRadio, CaseACocher, GroupeDeChamps } from '../src/index';

const meta = {
  title: 'Formulaires/GroupeDeChamps et BoutonRadio',
  component: GroupeDeChamps,
  subcomponents: { BoutonRadio },
  args: {
    legende: 'Mode de contact',
    aide: 'Une seule réponse possible.',
    children: (
      <>
        <BoutonRadio name="contact" value="email" libelle="Par e-mail" />
        <BoutonRadio name="contact" value="tel" libelle="Par téléphone" />
        <BoutonRadio name="contact" value="courrier" libelle="Par courrier" />
      </>
    ),
  },
} satisfies Meta<typeof GroupeDeChamps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Un seul arrêt de tabulation, puis les flèches pour changer de choix. */
export const Radios: Story = {};
export const Cases: Story = {
  args: {
    legende: 'Centres d’intérêt',
    aide: 'Plusieurs réponses possibles.',
    children: (
      <>
        <CaseACocher name="interets" value="nouveautes" libelle="Nouveautés" />
        <CaseACocher name="interets" value="promotions" libelle="Promotions" />
        <CaseACocher name="interets" value="conseils" libelle="Conseils d’entretien" />
      </>
    ),
  },
};
export const EnErreur: Story = { args: { obligatoire: true, erreur: 'Choisissez un mode de contact.' } };
export const Desactive: Story = { args: { desactive: true } };

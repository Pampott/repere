import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChampTexte, RecapitulatifErreurs } from '../src/index';

const meta = {
  title: 'Formulaires/RecapitulatifErreurs',
  component: RecapitulatifErreurs,
  args: {
    erreurs: [
      { idChamp: 'recap-nom', message: 'Écrivez votre nom.' },
      { idChamp: 'recap-email', message: 'Écrivez votre adresse e-mail.' },
    ],
  },
  // Le composant prend le focus : dans la page de documentation, il s'affiche dans son propre cadre.
  parameters: { docs: { story: { inline: false, height: '420px' } } },
} satisfies Meta<typeof RecapitulatifErreurs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Il prend le focus à l'affichage, et chaque erreur mène à son champ. */
export const DeuxErreurs: Story = {
  render: (args) => (
    <div className="sb-pile sb-etroit">
      <RecapitulatifErreurs {...args} />
      <ChampTexte id="recap-nom" libelle="Nom" obligatoire erreur="Écrivez votre nom." />
      <ChampTexte id="recap-email" libelle="Adresse e-mail" type="email" obligatoire erreur="Écrivez votre adresse e-mail." />
    </div>
  ),
};

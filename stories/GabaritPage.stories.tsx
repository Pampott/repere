import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarreActions, Bouton, Carte, ChampTexte, Etapes, GabaritPage } from '../src/index';

const meta = {
  title: 'Mise en page/GabaritPage',
  component: GabaritPage,
  args: {
    haut: (
      <>
        <h1 style={{ margin: 0, font: 'var(--rp-texte-titre-1)' }}>Livraison</h1>
        <Etapes etapes={['Panier', 'Livraison', 'Paiement']} courante={2} />
      </>
    ),
    principal: (
      <div className="sb-pile">
        <ChampTexte libelle="Adresse" autoComplete="street-address" />
        <BarreActions>
          <Bouton hierarchie="secondaire">Retour</Bouton>
          <Bouton>Continuer</Bouton>
        </BarreActions>
      </div>
    ),
    lateral: <Carte titre="Récapitulatif" titreNiveau={2} texte="3 articles" />,
  },
  parameters: { cadre: 'plein', docs: { story: { inline: false, height: '520px' } } },
} satisfies Meta<typeof GabaritPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sur petit écran, la colonne latérale passe sous le contenu principal. */
export const AvecColonne: Story = {};
export const SansColonne: Story = { args: { lateral: undefined } };

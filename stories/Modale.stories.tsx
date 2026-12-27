import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Bouton, ChampTexte, Modale, type ModaleProps } from '../src/index';

function AvecDeclencheur(props: ModaleProps) {
  const [ouverte, setOuverte] = useState(props.ouverte);
  return (
    <>
      <Bouton hierarchie={props.type === 'danger' ? 'danger' : 'secondaire'} onClick={() => setOuverte(true)}>
        Ouvrir la fenêtre
      </Bouton>
      <Modale
        {...props}
        ouverte={ouverte}
        onFermer={() => {
          setOuverte(false);
          props.onFermer();
        }}
        onActionPrincipale={() => {
          setOuverte(false);
          props.onActionPrincipale();
        }}
      />
    </>
  );
}

const meta = {
  title: 'Superpositions/Modale',
  component: Modale,
  args: {
    ouverte: false,
    titre: 'Modifier l’adresse de livraison',
    texte: 'La nouvelle adresse servira pour cette commande et les suivantes.',
    actionPrincipale: 'Enregistrer l’adresse',
    onFermer: fn(),
    onActionPrincipale: fn(),
  },
  render: (args) => <AvecDeclencheur {...args} />,
  // Une modale ouverte couvre la page : chaque exemple s'affiche dans son propre cadre.
  parameters: { docs: { story: { inline: false, height: '420px' } } },
} satisfies Meta<typeof Modale>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {
  args: { children: <ChampTexte libelle="Adresse" autoComplete="street-address" defaultValue="12 rue des Lilas" /> },
};
/** Le focus va d'abord sur Annuler : une validation trop rapide ne détruit rien. */
export const Danger: Story = {
  args: {
    type: 'danger',
    titre: 'Supprimer cette adresse ?',
    texte: 'Elle ne sera plus proposée lors de vos prochaines commandes.',
    actionPrincipale: 'Supprimer l’adresse',
  },
};
export const Ouverte: Story = { args: { ...Danger.args, ouverte: true } };

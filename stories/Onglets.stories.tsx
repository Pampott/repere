import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Onglets, type OngletsProps } from '../src/index';

function Controle(props: OngletsProps) {
  const [valeur, setValeur] = useState(props.selectionne);
  return (
    <Onglets
      {...props}
      selectionne={valeur}
      onChange={(v) => {
        setValeur(v);
        props.onChange(v);
      }}
    />
  );
}

const meta = {
  title: 'Navigation/Onglets',
  component: Onglets,
  parameters: { cadre: 'large' },
  args: {
    libelle: 'Informations produit',
    selectionne: 'livraison',
    onChange: fn(),
    onglets: [
      { id: 'livraison', libelle: 'Livraison', contenu: 'Livraison en 2 à 4 jours ouvrés, offerte dès 50 euros.' },
      { id: 'retours', libelle: 'Retours', contenu: 'Retours gratuits sous 30 jours.' },
      { id: 'avis', libelle: 'Avis', contenu: 'Aucun avis pour le moment.' },
    ],
  },
  render: (args) => <Controle {...args} />,
} satisfies Meta<typeof Onglets>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Flèches, Début et Fin pour passer d'un onglet à l'autre. */
export const TroisOnglets: Story = {};

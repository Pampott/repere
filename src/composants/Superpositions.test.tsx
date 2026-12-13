import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BoutonIcone } from './Bouton';
import { ChampTexte } from './Formulaires';
import { Infobulle, Modale } from './Superpositions';

describe('Modale standard', () => {
  function Exemple({ onEnregistrer }: { onEnregistrer: () => void }) {
    const [ouverte, setOuverte] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOuverte(true)}>
          Modifier l’adresse
        </button>
        <Modale
          ouverte={ouverte}
          onFermer={() => setOuverte(false)}
          titre="Modifier l’adresse"
          actionPrincipale="Enregistrer l’adresse"
          onActionPrincipale={() => {
            onEnregistrer();
            setOuverte(false);
          }}
        >
          <ChampTexte libelle="Adresse" />
        </Modale>
      </>
    );
  }

  it('nommée par son titre ; Annuler ferme sans valider ; Échap aussi', async () => {
    const onEnregistrer = vi.fn<() => void>();
    const u = userEvent.setup();
    render(<Exemple onEnregistrer={onEnregistrer} />);
    await u.click(screen.getByRole('button', { name: 'Modifier l’adresse' }));
    expect(screen.getByRole('dialog', { name: 'Modifier l’adresse' })).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Modifier l’adresse' })).toHaveFocus();

    await u.click(screen.getByRole('button', { name: 'Modifier l’adresse' }));
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onEnregistrer).not.toHaveBeenCalled();
  });

  it('l’action principale porte son libellé et s’exécute une fois', async () => {
    const onEnregistrer = vi.fn<() => void>();
    const u = userEvent.setup();
    render(<Exemple onEnregistrer={onEnregistrer} />);
    await u.click(screen.getByRole('button', { name: 'Modifier l’adresse' }));
    await u.click(screen.getByRole('button', { name: 'Enregistrer l’adresse' }));
    expect(onEnregistrer).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Infobulle', () => {
  it('relation « nom » : nomme le bouton sans doubler la description', async () => {
    render(
      <Infobulle texte="Rechercher" relation="nom">
        <BoutonIcone icone="recherche" libelle="Rechercher" />
      </Infobulle>,
    );
    const bouton = screen.getByRole('button', { name: 'Rechercher' });
    expect(bouton).not.toHaveAccessibleDescription('Rechercher');
  });

  it('relation « description » : au survol, décrit le déclencheur', async () => {
    const u = userEvent.setup();
    render(
      <Infobulle texte="Raccourci : Ctrl + S">
        <button type="button">Enregistrer</button>
      </Infobulle>,
    );
    const bouton = screen.getByRole('button', { name: 'Enregistrer' });
    await u.hover(bouton);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Raccourci : Ctrl + S');
    expect(bouton).toHaveAccessibleDescription('Raccourci : Ctrl + S');
  });
});

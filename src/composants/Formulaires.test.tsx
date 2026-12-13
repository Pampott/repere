import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { sansViolation } from '../test/axe';
import { ChampTexte, Interrupteur, SelecteurQuantite } from './Formulaires';

describe('ChampTexte', () => {
  it('sans erreur : ni aria-invalid ni description d’erreur', async () => {
    const { container } = render(<ChampTexte libelle="Ville" aide="Commune de livraison." />);
    const champ = screen.getByRole('textbox', { name: 'Ville' });
    expect(champ).not.toHaveAttribute('aria-invalid');
    expect(champ).toHaveAccessibleDescription('Commune de livraison.');
    await sansViolation(container);
  });

  it('un identifiant fourni est respecté et reste unique', () => {
    render(
      <>
        <ChampTexte id="ville" libelle="Ville" />
        <ChampTexte libelle="Code postal" />
        <ChampTexte libelle="Pays" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Ville' })).toHaveAttribute('id', 'ville');
    const ids = screen.getAllByRole('textbox').map((c) => c.id);
    expect(new Set(ids).size).toBe(3);
  });
});

describe('SelecteurQuantite', () => {
  function Exemple({ max = 3 }: { max?: number }) {
    const [v, setV] = useState(2);
    return <SelecteurQuantite article="carnet" valeur={v} onChange={setV} max={max} />;
  }

  it('respecte le maximum et annonce la nouvelle valeur', async () => {
    const u = userEvent.setup();
    render(<Exemple />);
    const plus = screen.getByRole('button', { name: 'Ajouter un carnet' });
    await u.click(plus);
    expect(screen.getByRole('textbox', { name: 'Quantité' })).toHaveValue('3');
    await u.click(plus);
    expect(screen.getByRole('textbox', { name: 'Quantité' })).toHaveValue('3');
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent('Quantité : 3');
  });
});

describe('Interrupteur', () => {
  it('désactivé : ne change pas d’état', async () => {
    const onChange = vi.fn<(v: boolean) => void>();
    render(<Interrupteur libelle="Notifications" active={false} onChange={onChange} desactive />);
    const sw = screen.getByRole('switch', { name: 'Notifications' });
    expect(sw).toBeDisabled();
    await userEvent.click(sw);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('Espace bascule l’état', async () => {
    const onChange = vi.fn<(v: boolean) => void>();
    const u = userEvent.setup();
    render(<Interrupteur libelle="Notifications" active onChange={onChange} />);
    screen.getByRole('switch').focus();
    await u.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

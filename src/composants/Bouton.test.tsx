import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Bouton, Lien } from './Bouton';

describe('Bouton', () => {
  it('type="button" par défaut, pour ne pas envoyer un formulaire par accident', () => {
    render(
      <form>
        <Bouton>Annuler</Bouton>
        <Bouton type="submit">Envoyer</Bouton>
      </form>,
    );
    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Envoyer' })).toHaveAttribute('type', 'submit');
  });

  it.each(['principal', 'secondaire', 'discret', 'danger'] as const)('hiérarchie %s : classe BEM', (h) => {
    render(<Bouton hierarchie={h}>Action</Bouton>);
    expect(screen.getByRole('button')).toHaveClass(`rp-bouton--${h}`);
  });
});

describe('Lien', () => {
  it('nouvelle fenêtre : rel noopener noreferrer (sécurité) et annonce', () => {
    render(
      <Lien href="https://exemple.fr" nouvelleFenetre>
        Guide
      </Lien>,
    );
    const a = screen.getByRole('link', { name: 'Guide, nouvelle fenêtre' });
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('lien ordinaire : ni target ni rel imposés', () => {
    render(<Lien href="/aide">Aide</Lien>);
    const a = screen.getByRole('link', { name: 'Aide' });
    expect(a).not.toHaveAttribute('target');
    expect(a).not.toHaveAttribute('rel');
  });
});

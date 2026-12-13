import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CelluleDonnees, CelluleEntete, Tableau } from './Conteneurs';

describe('Tableau', () => {
  it('colonne triable : un bouton nommé par l’en-tête ; colonne fixe : pas de bouton', async () => {
    const onTrier = vi.fn<() => void>();
    render(
      <Tableau legende="Commandes" annonceTri="Trié par date, ordre croissant">
        <thead>
          <tr>
            <CelluleEntete tri="croissant" onTrier={onTrier}>
              Date
            </CelluleEntete>
            <CelluleEntete>Total</CelluleEntete>
          </tr>
        </thead>
        <tbody>
          <tr>
            <CelluleDonnees enTeteDeLigne>12/12</CelluleDonnees>
            <CelluleDonnees alignement="fin">10 €</CelluleDonnees>
          </tr>
        </tbody>
      </Tableau>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Date' }));
    expect(onTrier).toHaveBeenCalledOnce();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('Trié par date, ordre croissant');
    expect(screen.getByRole('rowheader', { name: '12/12' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Total' })).not.toHaveAttribute('aria-sort');
  });
});

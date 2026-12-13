import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Icone } from '../outils/Icone';
import { sansViolation } from '../test/axe';
import { Alerte, ZoneNotifications, useNotifier } from './Retours';

function Declencheurs() {
  const notifier = useNotifier();
  return (
    <>
      <button type="button" onClick={() => notifier({ ton: 'succes', titre: 'Commande envoyée' })}>
        Succès
      </button>
      <button type="button" onClick={() => notifier({ ton: 'danger', titre: 'Paiement refusé' })}>
        Danger
      </button>
    </>
  );
}

// fireEvent plutôt que userEvent : userEvent attend des délais réels, incompatibles avec la minuterie simulée.
describe('ZoneNotifications : minuterie', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('ferme Succès après la durée, jamais avant 5 secondes, et laisse Danger', () => {
    render(
      <ZoneNotifications duree={1000}>
        <Declencheurs />
      </ZoneNotifications>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Succès' }));
    fireEvent.click(screen.getByRole('button', { name: 'Danger' }));
    expect(screen.getByRole('status')).toHaveTextContent('Commande envoyée');
    expect(screen.getByRole('alert')).toHaveTextContent('Paiement refusé');

    // duree=1000 est relevée à 5 000 ms (WCAG 2.2.1).
    act(() => vi.advanceTimersByTime(4900));
    expect(screen.getByRole('status')).toHaveTextContent('Commande envoyée');
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByRole('alert')).toHaveTextContent('Paiement refusé');
  });

  it('se met en pause au survol et reprend en sortant', () => {
    render(
      <ZoneNotifications>
        <Declencheurs />
      </ZoneNotifications>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Succès' }));
    fireEvent.mouseEnter(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(30_000));
    expect(screen.getByRole('status')).toHaveTextContent('Commande envoyée');
    fireEvent.mouseLeave(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(6100));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('le bouton Fermer retire la notification Danger', () => {
    render(
      <ZoneNotifications>
        <Declencheurs />
      </ZoneNotifications>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Danger' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la notification' }));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });
});

describe('useNotifier', () => {
  it('signale clairement un oubli de <ZoneNotifications>', () => {
    const erreur = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Declencheurs />)).toThrow('useNotifier doit être appelé sous <ZoneNotifications>.');
    erreur.mockRestore();
  });
});

describe('Alerte', () => {
  it('bouton Fermer nommé et appelé, sans fermeture : pas de bouton', async () => {
    const onFermer = vi.fn<() => void>();
    const { rerender, container } = render(
      <Alerte ton="succes" titre="Adresse enregistrée" onFermer={onFermer}>
        Elle servira pour vos prochaines commandes.
      </Alerte>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Fermer le message' }));
    expect(onFermer).toHaveBeenCalledOnce();
    await sansViolation(container);
    rerender(<Alerte titre="Information">Texte</Alerte>);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Icone', () => {
  it('décorative par défaut, image nommée quand elle porte un libellé', () => {
    const { container } = render(
      <>
        <Icone nom="info" />
        <Icone nom="erreur" libelle="Erreur" />
      </>,
    );
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByRole('img', { name: 'Erreur' })).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });
});

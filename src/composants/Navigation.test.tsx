import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { sansViolation } from '../test/axe';
import { Etapes, Onglets, Pagination } from './Navigation';

const lien = (n: number) => `?page=${n}`;

describe('Pagination', () => {
  it('première page : pas de Précédente, page courante non cliquable', async () => {
    const { container } = render(<Pagination pageCourante={1} nombrePages={5} lienPage={lien} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(nav).queryByRole('link', { name: /Précédente/ })).toBeNull();
    expect(within(nav).getByRole('link', { name: /Suivante/ })).toHaveAttribute('href', '?page=2');
    expect(within(nav).queryByRole('link', { name: 'Page 1' })).toBeNull();
    expect(nav.querySelector('[aria-current="page"]')).toHaveTextContent('1');
    await sansViolation(container);
  });

  it('dernière page : pas de Suivante', () => {
    render(<Pagination pageCourante={5} nombrePages={5} lienPage={lien} />);
    expect(screen.queryByRole('link', { name: /Suivante/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Précédente/ })).toHaveAttribute('href', '?page=4');
  });

  it('ellipses masquées aux lecteurs d’écran, première et dernière pages toujours là', () => {
    const { container } = render(<Pagination pageCourante={6} nombrePages={12} lienPage={lien} />);
    const pages = screen.getAllByRole('link', { name: /^Page \d+$/ }).map((a) => a.textContent?.replace('Page', '').trim());
    expect(pages).toEqual(['1', '5', '7', '12']);
    expect(container.querySelectorAll('[aria-hidden="true"].rp-pagination__ellipse')).toHaveLength(2);
  });

  it('une seule page : ni Précédente ni Suivante', () => {
    render(<Pagination pageCourante={1} nombrePages={1} lienPage={lien} />);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});

describe('Étapes', () => {
  it('seule l’étape courante porte aria-current="step", avec son statut lisible', () => {
    const { container } = render(<Etapes etapes={['Panier', 'Livraison', 'Paiement']} courante={2} format="complet" />);
    const courantes = container.querySelectorAll('[aria-current="step"]');
    expect(courantes).toHaveLength(1);
    expect(courantes[0]).toHaveTextContent('Livraison');
    expect(courantes[0]).toHaveTextContent('En cours');
    expect(screen.getByText('Étape 2 sur 3', { exact: false })).toBeInTheDocument();
  });
});

describe('Onglets', () => {
  function Exemple() {
    const [actif, setActif] = useState('a');
    return (
      <Onglets
        libelle="Produit"
        selectionne={actif}
        onChange={setActif}
        onglets={[
          { id: 'a', libelle: 'Livraison', contenu: 'Texte A' },
          { id: 'b', libelle: 'Retours', contenu: 'Texte B' },
          { id: 'c', libelle: 'Avis', contenu: 'Texte C' },
        ]}
      />
    );
  }

  it('Fin, Début et bouclage ; le clic active aussi', async () => {
    render(<Exemple />);
    const u = userEvent.setup();
    await u.click(screen.getByRole('tab', { name: 'Retours' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Texte B');
    await u.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Avis' })).toHaveFocus();
    await u.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Livraison' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Livraison' })).toHaveAttribute('aria-selected', 'true');
    await u.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Avis' })).toHaveFocus();
    await u.keyboard('{Home}');
    expect(screen.getByRole('tabpanel', { name: 'Livraison' })).toHaveTextContent('Texte A');
    expect(screen.getAllByRole('tab').filter((t) => t.tabIndex === 0)).toHaveLength(1);
  });
});

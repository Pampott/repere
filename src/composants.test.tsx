import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordeon,
  Alerte,
  Badge,
  BarreActions,
  Bouton,
  BoutonIcone,
  BoutonRadio,
  CaseACocher,
  Carte,
  CelluleDonnees,
  CelluleEntete,
  ChampTexte,
  ElementAccordeon,
  Etapes,
  FilAriane,
  GabaritPage,
  GroupeDeChamps,
  IndicateurChargement,
  Infobulle,
  Interrupteur,
  Lien,
  LienEvitement,
  ListeDeroulante,
  Modale,
  Onglets,
  Pagination,
  RecapitulatifErreurs,
  SelecteurQuantite,
  Tableau,
  ZoneNotifications,
  ZoneTexte,
  useNotifier,
} from './index';

/** Lance axe sur le rendu. Les règles de contraste demandent un vrai moteur de rendu : elles sont vérifiées dans le navigateur. */
async function sansViolation(conteneur: HTMLElement) {
  const r = await axe.run(conteneur, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  const resume = r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.html).join(' | ')}`);
  expect(resume).toEqual([]);
}

describe('Bouton', () => {
  it('reste focusable et ignore les clics pendant le chargement', async () => {
    const clic = vi.fn();
    render(
      <Bouton chargement onClick={clic}>
        Envoi en cours…
      </Bouton>,
    );
    const b = screen.getByRole('button', { name: 'Envoi en cours…' });
    expect(b).toHaveAttribute('aria-busy', 'true');
    expect(b).not.toBeDisabled();
    await userEvent.click(b);
    expect(clic).not.toHaveBeenCalled();
  });

  it('bouton icône nommé par son action, lien en nouvelle fenêtre annoncé', async () => {
    const { container } = render(
      <>
        <BoutonIcone icone="fermer" libelle="Fermer la fenêtre" />
        <Lien href="/doc.pdf" nouvelleFenetre>
          Guide (PDF)
        </Lien>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Fermer la fenêtre' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Guide (PDF), nouvelle fenêtre' })).toHaveAttribute('target', '_blank');
    await sansViolation(container);
  });
});

describe('Formulaires', () => {
  it('relie aide et erreur au champ', async () => {
    const { container } = render(
      <ChampTexte libelle="Adresse e-mail" obligatoire aide="Pour vous répondre." erreur="Ajoutez le domaine." autoComplete="email" />,
    );
    const champ = screen.getByRole('textbox', { name: 'Adresse e-mail (obligatoire)' });
    expect(champ).toBeRequired();
    expect(champ).toBeInvalid();
    expect(champ).toHaveAccessibleDescription('Pour vous répondre. Ajoutez le domaine.');
    await sansViolation(container);
  });

  it('zone de texte, liste déroulante et lecture seule', async () => {
    const { container } = render(
      <>
        <ZoneTexte libelle="Votre message" lectureSeule defaultValue="Bonjour" />
        <ListeDeroulante libelle="Pays" invite="Choisir un pays" options={[{ valeur: 'fr', libelle: 'France' }]} />
        <ListeDeroulante libelle="Pays de livraison" lectureSeule name="pays" value="fr" options={[{ valeur: 'fr', libelle: 'France' }]} />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Votre message' })).toHaveAttribute('readonly');
    expect(screen.getByRole('combobox', { name: 'Pays' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Pays de livraison' })).toHaveValue('France');
    await sansViolation(container);
  });

  it('groupe de radios : une erreur pour le groupe, aria-invalid sur chaque option', async () => {
    const { container } = render(
      <GroupeDeChamps legende="Mode de contact" obligatoire erreur="Choisissez un mode de contact.">
        <BoutonRadio name="contact" value="email" libelle="Par e-mail" />
        <BoutonRadio name="contact" value="tel" libelle="Par téléphone" />
      </GroupeDeChamps>,
    );
    const groupe = screen.getByRole('group', { name: 'Mode de contact (obligatoire)' });
    expect(groupe).toHaveAccessibleDescription('Choisissez un mode de contact.');
    within(groupe)
      .getAllByRole('radio')
      .forEach((r) => expect(r).toHaveAttribute('aria-invalid', 'true'));
    await sansViolation(container);
  });

  it('case indéterminée et interrupteur', async () => {
    function Exemple() {
      const [actif, setActif] = useState(false);
      return (
        <>
          <CaseACocher libelle="Tout sélectionner" indetermine />
          <Interrupteur libelle="Notifications par e-mail" active={actif} onChange={setActif} />
        </>
      );
    }
    const { container } = render(<Exemple />);
    expect((screen.getByRole('checkbox', { name: 'Tout sélectionner' }) as HTMLInputElement).indeterminate).toBe(true);
    const inter = screen.getByRole('switch', { name: 'Notifications par e-mail' });
    await userEvent.click(inter);
    expect(inter).toHaveAttribute('aria-checked', 'true');
    await sansViolation(container);
  });

  it('sélecteur de quantité : boutons nommés, minimum respecté', async () => {
    function Exemple() {
      const [n, setN] = useState(1);
      return <SelecteurQuantite article="carnet ligné A5" valeur={n} onChange={setN} />;
    }
    const { container } = render(<Exemple />);
    expect(screen.getByRole('button', { name: 'Retirer un carnet ligné A5' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter un carnet ligné A5' }));
    expect(screen.getByRole('textbox', { name: 'Quantité' })).toHaveValue('2');
    await sansViolation(container);
  });

  it('le récapitulatif prend le focus et mène au champ', async () => {
    const { rerender } = render(
      <>
        <RecapitulatifErreurs erreurs={[{ idChamp: 'email', message: 'Saisissez une adresse e-mail' }]} />
        <ChampTexte id="email" libelle="Adresse e-mail" erreur="Saisissez une adresse e-mail" />
      </>,
    );
    const recap = screen.getByRole('group', { name: 'Le formulaire contient 1 erreur' });
    expect(recap).toHaveFocus();
    // Un nouveau rendu avec la même liste ne reprend pas le focus.
    screen.getByRole('textbox', { name: 'Adresse e-mail' }).focus();
    rerender(
      <>
        <RecapitulatifErreurs erreurs={[{ idChamp: 'email', message: 'Saisissez une adresse e-mail' }]} />
        <ChampTexte id="email" libelle="Adresse e-mail" erreur="Saisissez une adresse e-mail" />
      </>,
    );
    expect(recap).not.toHaveFocus();
    await userEvent.click(screen.getByRole('link', { name: 'Saisissez une adresse e-mail' }));
    expect(screen.getByRole('textbox', { name: 'Adresse e-mail' })).toHaveFocus();
  });
});

describe('Retours', () => {
  it('badge, alerte et indicateur', async () => {
    const { container } = render(
      <>
        <Badge ton="succes">Payée</Badge>
        <Alerte ton="danger" titre="Erreur : paiement refusé" annonce="immediate" onFermer={() => {}}>
          Vérifiez le numéro de carte.
        </Alerte>
        <IndicateurChargement libelle="Chargement des commandes…" libelleVisible={false} />
      </>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Erreur : paiement refusé');
    expect(screen.getByRole('button', { name: 'Fermer le message' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Chargement des commandes…');
    await sansViolation(container);
  });

  it('les notifications passent par des régions live posées au chargement', async () => {
    function Declencheur() {
      const notifier = useNotifier();
      return <Bouton onClick={() => notifier({ ton: 'succes', titre: 'Commande envoyée' })}>Envoyer</Bouton>;
    }
    render(
      <ZoneNotifications>
        <Declencheur />
      </ZoneNotifications>,
    );
    const statut = screen.getByRole('status');
    expect(statut).toBeEmptyDOMElement();
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    expect(statut).toHaveTextContent('Commande envoyée');
    expect(within(statut).getByRole('button', { name: 'Fermer la notification' })).toBeInTheDocument();
  });
});

describe('Conteneurs', () => {
  it('carte cliquable : un seul lien, sur le titre', async () => {
    const { container } = render(
      <Carte titre="Rendre un formulaire accessible" surtitre="Guide" texte="Douze points à vérifier." href="/guide" appelAction="Lire le guide" />,
    );
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link')).toHaveAccessibleName('Rendre un formulaire accessible');
    await sansViolation(container);
  });

  it('accordéon : aria-expanded, panneau masqué, flèches et Début/Fin', async () => {
    const { container } = render(
      <Accordeon>
        <ElementAccordeon titre="Paiement" ouvertParDefaut>
          Carte bancaire.
        </ElementAccordeon>
        <ElementAccordeon titre="Livraison">En 2 à 4 jours.</ElementAccordeon>
        <ElementAccordeon titre="Retours">Sous 30 jours.</ElementAccordeon>
      </Accordeon>,
    );
    const [paiement, livraison, retours] = screen.getAllByRole('button');
    expect(paiement).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByText('En 2 à 4 jours.')).not.toBeVisible();
    paiement.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(livraison).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(retours).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(retours).toHaveAttribute('aria-expanded', 'true');
    await sansViolation(container);
  });

  it('tableau : légende, région défilante nommée, aria-sort sur la seule colonne triée', async () => {
    const { container } = render(
      <Tableau legende="Votre commande">
        <thead>
          <tr>
            <CelluleEntete tri="croissant">Article</CelluleEntete>
            <CelluleEntete tri="triable" alignement="fin">
              Quantité
            </CelluleEntete>
          </tr>
        </thead>
        <tbody>
          <tr>
            <CelluleDonnees enTeteDeLigne>Carnet ligné A5</CelluleDonnees>
            <CelluleDonnees alignement="fin">2</CelluleDonnees>
          </tr>
        </tbody>
      </Tableau>,
    );
    expect(screen.getByRole('table', { name: 'Votre commande' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Votre commande' })).toHaveAttribute('tabindex', '0');
    const [article, quantite] = screen.getAllByRole('columnheader');
    expect(article).toHaveAttribute('aria-sort', 'ascending');
    expect(quantite).not.toHaveAttribute('aria-sort');
    await sansViolation(container);
  });
});

describe('Navigation', () => {
  it('onglets : tabindex roulant et flèches', async () => {
    function Exemple() {
      const [sel, setSel] = useState('livraison');
      return (
        <Onglets
          libelle="Informations produit"
          selectionne={sel}
          onChange={setSel}
          onglets={[
            { id: 'livraison', libelle: 'Livraison', contenu: 'Livraison en 2 à 4 jours.' },
            { id: 'retours', libelle: 'Retours', contenu: 'Retours sous 30 jours.' },
            { id: 'avis', libelle: 'Avis', contenu: 'Aucun avis.' },
          ]}
        />
      );
    }
    const { container } = render(<Exemple />);
    const onglets = screen.getAllByRole('tab');
    expect(onglets.map((o) => o.tabIndex)).toEqual([0, -1, -1]);
    onglets[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onglets[1]).toHaveFocus();
    expect(onglets[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Retours' })).toHaveTextContent('Retours sous 30 jours.');
    await userEvent.keyboard('{Home}');
    expect(onglets[0]).toHaveFocus();
    await sansViolation(container);
  });

  it('fil d’Ariane, étapes, pagination et lien d’évitement', async () => {
    const { container } = render(
      <>
        <LienEvitement />
        <FilAriane niveaux={[{ libelle: 'Accueil', href: '/' }, { libelle: 'Boutique', href: '/boutique' }, { libelle: 'Chaussures' }]} />
        <Etapes etapes={['Panier', 'Livraison', 'Paiement', 'Confirmation']} courante={3} />
        <Pagination pageCourante={1} nombrePages={8} lienPage={(n) => `?page=${n}`} />
        <main id="contenu">Contenu</main>
      </>,
    );
    expect(screen.getByText('Chaussures')).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByText('Paiement')[0].closest('li')).toHaveAttribute('aria-current', 'step');
    const pagination = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(pagination).queryByRole('link', { name: /Précédente/ })).toBeNull();
    expect(within(pagination).getByRole('link', { name: 'Page 2' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveAttribute('href', '#contenu');
    await sansViolation(container);
  });
});

describe('Superpositions', () => {
  it('infobulle : au focus, fermée par Échap', async () => {
    render(
      <Infobulle texte="Copier le lien" relation="nom">
        <button type="button">
          <span aria-hidden="true">⧉</span>
        </button>
      </Infobulle>,
    );
    await userEvent.tab();
    const bouton = screen.getByRole('button', { name: 'Copier le lien' });
    expect(bouton).toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('modale danger : focus sur Annuler, retour au déclencheur', async () => {
    function Exemple() {
      const [ouverte, setOuverte] = useState(false);
      return (
        <>
          <Bouton onClick={() => setOuverte(true)}>Supprimer l’adresse</Bouton>
          <Modale
            ouverte={ouverte}
            onFermer={() => setOuverte(false)}
            type="danger"
            titre="Supprimer cette adresse ?"
            actionPrincipale="Supprimer l’adresse"
            onActionPrincipale={() => setOuverte(false)}
          />
        </>
      );
    }
    render(<Exemple />);
    const declencheur = screen.getByRole('button', { name: 'Supprimer l’adresse' });
    await userEvent.click(declencheur);
    const dialogue = screen.getByRole('dialog', { name: 'Supprimer cette adresse ?' });
    expect(within(dialogue).getByRole('button', { name: 'Annuler' })).toHaveFocus();
    await userEvent.click(within(dialogue).getByRole('button', { name: 'Annuler' }));
    expect(declencheur).toHaveFocus();
  });
});

describe('Mise en page', () => {
  it('gabarit : main cible de l’évitement, latéral nommé', async () => {
    const { container } = render(
      <GabaritPage
        haut={<h1>Paiement</h1>}
        principal={
          <BarreActions>
            <Bouton hierarchie="secondaire">Retour</Bouton>
            <Bouton>Payer</Bouton>
          </BarreActions>
        }
        lateral={<p>Total : 52,30 €</p>}
      />,
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenu');
    expect(screen.getByRole('complementary', { name: 'Récapitulatif' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Retour', 'Payer']);
    await sansViolation(container);
  });
});

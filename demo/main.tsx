import { StrictMode, useState } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
// Polices hébergées avec la démo (pas de requête vers un service tiers, captures stables).
import '@fontsource/fraunces/600.css';
import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/500.css';
import '@fontsource/atkinson-hyperlegible-next/600.css';
import '@fontsource/atkinson-hyperlegible-next/700.css';
import '@fontsource/atkinson-hyperlegible-mono/400.css';
import '@fontsource/atkinson-hyperlegible-mono/600.css';
import '../dist/repere.css';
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
  type Tri,
  ZoneNotifications,
  ZoneTexte,
  useNotifier,
} from '../src/index';
import './demo.css';

function Section({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="demo-section">
      <h2 id={id}>{titre}</h2>
      {children}
    </section>
  );
}

const pays = [
  { valeur: 'be', libelle: 'Belgique' },
  { valeur: 'ca', libelle: 'Canada' },
  { valeur: 'fr', libelle: 'France' },
  { valeur: 'ch', libelle: 'Suisse' },
];

const lignes = [
  { article: 'Carnet ligné A5', quantite: 2, prix: 12.9 },
  { article: 'Stylo plume', quantite: 1, prix: 34.9 },
  { article: 'Recharges d’encre (×6)', quantite: 3, prix: 4.5 },
];
const euros = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

function DemoTableau() {
  const [tri, setTri] = useState<{ cle: 'article' | 'quantite'; sens: 'croissant' | 'decroissant' }>({ cle: 'article', sens: 'croissant' });
  const [annonce, setAnnonce] = useState('');
  const trier = (cle: 'article' | 'quantite', libelle: string) => {
    const sens = tri.cle === cle && tri.sens === 'croissant' ? 'decroissant' : 'croissant';
    setTri({ cle, sens });
    setAnnonce(`Trié par ${libelle}, ordre ${sens}`);
  };
  const triees = lignes.toSorted((a, b) => {
    const r = tri.cle === 'article' ? a.article.localeCompare(b.article, 'fr') : a.quantite - b.quantite;
    return tri.sens === 'croissant' ? r : -r;
  });
  const etat = (cle: 'article' | 'quantite'): Tri => (tri.cle === cle ? tri.sens : 'triable');
  return (
    <Tableau legende="Votre commande" annonceTri={annonce}>
      <thead>
        <tr>
          <CelluleEntete tri={etat('article')} onTrier={() => trier('article', 'article')}>
            Article
          </CelluleEntete>
          <CelluleEntete alignement="fin" tri={etat('quantite')} onTrier={() => trier('quantite', 'quantité')}>
            Quantité
          </CelluleEntete>
          <CelluleEntete alignement="fin">Prix unitaire</CelluleEntete>
          <CelluleEntete alignement="fin">Total</CelluleEntete>
        </tr>
      </thead>
      <tbody>
        {triees.map((l) => (
          <tr key={l.article}>
            <CelluleDonnees enTeteDeLigne>{l.article}</CelluleDonnees>
            <CelluleDonnees alignement="fin">{l.quantite}</CelluleDonnees>
            <CelluleDonnees alignement="fin">{euros(l.prix)}</CelluleDonnees>
            <CelluleDonnees alignement="fin">{euros(l.prix * l.quantite)}</CelluleDonnees>
          </tr>
        ))}
      </tbody>
    </Tableau>
  );
}

function DemoNotifications() {
  const notifier = useNotifier();
  return (
    <div className="demo-ligne">
      <Bouton
        hierarchie="secondaire"
        onClick={() => notifier({ ton: 'succes', titre: 'Commande envoyée', texte: 'Vous recevrez un e-mail de confirmation.' })}
      >
        Notification Succès
      </Bouton>
      <Bouton
        hierarchie="secondaire"
        onClick={() =>
          notifier({ ton: 'danger', titre: 'Erreur : paiement refusé', texte: 'La notification Danger reste jusqu’à sa fermeture.' })
        }
      >
        Notification Danger
      </Bouton>
    </div>
  );
}

function Demo() {
  const [sombre, setSombre] = useState(
    () =>
      document.documentElement.dataset.theme === 'sombre' ||
      (!document.documentElement.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches),
  );
  const [envoi, setEnvoi] = useState(false);
  const [quantite, setQuantite] = useState(2);
  const [notif, setNotif] = useState(true);
  const [onglet, setOnglet] = useState('livraison');
  const [modale, setModale] = useState<null | 'standard' | 'danger'>(null);
  const [erreurs, setErreurs] = useState(false);

  const changerTheme = (v: boolean) => {
    setSombre(v);
    document.documentElement.dataset.theme = v ? 'sombre' : 'clair';
  };

  return (
    <ZoneNotifications>
      <LienEvitement />
      <GabaritPage
        haut={
          <>
            <FilAriane niveaux={[{ libelle: 'Accueil', href: '#' }, { libelle: 'Repère', href: '#' }, { libelle: 'Composants' }]} />
            <div className="demo-entete">
              <h1>Repère · composants React</h1>
              <Interrupteur libelle="Thème sombre" active={sombre} onChange={changerTheme} />
            </div>
            <Etapes etapes={['Panier', 'Livraison', 'Paiement', 'Confirmation']} courante={3} />
          </>
        }
        principal={
          <>
            <Section id="boutons" titre="Boutons et liens">
              <div className="demo-ligne">
                <Bouton>Valider</Bouton>
                <Bouton hierarchie="secondaire" iconeAvant="fleche-gauche">
                  Retour
                </Bouton>
                <Bouton hierarchie="discret">Annuler</Bouton>
                <Bouton hierarchie="danger">Supprimer</Bouton>
                <Bouton disabled>Désactivé</Bouton>
              </div>
              <div className="demo-ligne">
                <Bouton taille="petit" iconeApres="fleche-droite">
                  Continuer
                </Bouton>
                <Bouton
                  chargement={envoi}
                  onClick={() => {
                    setEnvoi(true);
                    window.setTimeout(() => setEnvoi(false), 2000);
                  }}
                >
                  {envoi ? 'Envoi en cours…' : 'Envoyer'}
                </Bouton>
                <Infobulle texte="Fermer la fenêtre" relation="nom">
                  <BoutonIcone icone="fermer" libelle="Fermer la fenêtre" />
                </Infobulle>
                <Infobulle texte="Rechercher dans la boutique" relation="nom" position="bas">
                  <BoutonIcone icone="recherche" hierarchie="discret" libelle="Rechercher dans la boutique" />
                </Infobulle>
              </div>
              <p className="demo-texte">
                <Lien href="#boutons">Lire la documentation</Lien> ou{' '}
                <Lien href="https://www.w3.org/WAI/ARIA/apg/" nouvelleFenetre>
                  le guide APG du W3C
                </Lien>
                .
              </p>
            </Section>

            <Section id="formulaires" titre="Formulaires">
              {erreurs && (
                <RecapitulatifErreurs
                  erreurs={[
                    { idChamp: 'demo-email', message: 'Ajoutez le domaine, par exemple nom@exemple.fr.' },
                    { idChamp: 'demo-pays', message: 'Choisissez un pays dans la liste.' },
                  ]}
                />
              )}
              <form
                className="demo-formulaire"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  setErreurs(true);
                }}
              >
                <ChampTexte
                  id="demo-email"
                  libelle="Adresse e-mail"
                  obligatoire
                  type="email"
                  autoComplete="email"
                  aide="Nous l’utilisons seulement pour vous répondre."
                  defaultValue="marie@exemple"
                  erreur={erreurs ? 'Ajoutez le domaine, par exemple nom@exemple.fr.' : undefined}
                />
                <ListeDeroulante
                  id="demo-pays"
                  libelle="Pays"
                  obligatoire
                  invite="Choisir un pays"
                  aide="Le pays de votre adresse de livraison."
                  autoComplete="country"
                  options={pays}
                  erreur={erreurs ? 'Choisissez un pays dans la liste.' : undefined}
                />
                <ChampTexte libelle="Numéro de client" lectureSeule defaultValue="C-20481" />
                <ZoneTexte libelle="Votre message" aide="500 caractères au plus." maxLength={500} />
                <GroupeDeChamps legende="Mode de contact" obligatoire aide="Une seule réponse possible.">
                  <BoutonRadio name="contact" value="email" libelle="Par e-mail" defaultChecked />
                  <BoutonRadio name="contact" value="tel" libelle="Par téléphone" />
                  <BoutonRadio name="contact" value="courrier" libelle="Par courrier" />
                </GroupeDeChamps>
                <GroupeDeChamps
                  legende="Centres d’intérêt"
                  aide="Plusieurs réponses possibles."
                  erreur={erreurs ? 'Choisissez au moins un centre d’intérêt.' : undefined}
                >
                  <CaseACocher name="interets" value="nouveautes" libelle="Nouveautés" />
                  <CaseACocher name="interets" value="promotions" libelle="Promotions" />
                  <CaseACocher name="interets" value="conseils" libelle="Conseils d’entretien" />
                </GroupeDeChamps>
                <CaseACocher libelle="Tout sélectionner" indetermine />
                <Interrupteur libelle="Notifications par e-mail" active={notif} onChange={setNotif} />
                <SelecteurQuantite article="carnet ligné A5" valeur={quantite} onChange={setQuantite} />
                <BarreActions>
                  <Bouton hierarchie="secondaire" onClick={() => setErreurs(false)}>
                    Effacer les erreurs
                  </Bouton>
                  <Bouton type="submit">Envoyer le formulaire</Bouton>
                </BarreActions>
              </form>
            </Section>

            <Section id="retours" titre="Retours et statut">
              <div className="demo-ligne">
                <Badge>Brouillon</Badge>
                <Badge ton="marque">Nouveau</Badge>
                <Badge ton="succes">Payée</Badge>
                <Badge ton="avertissement">En attente</Badge>
                <Badge ton="danger">Rejetée</Badge>
                <Badge ton="info">Expédiée</Badge>
              </div>
              <div className="demo-grille">
                <Alerte ton="info" titre="Information">
                  Le service sera interrompu dimanche de 2 h à 4 h.
                </Alerte>
                <Alerte ton="succes" titre="Succès : adresse enregistrée" onFermer={() => {}}>
                  Elle servira pour vos prochaines commandes.
                </Alerte>
                <Alerte ton="avertissement" titre="Attention : stock limité">
                  Plus que 3 exemplaires.
                </Alerte>
                <Alerte ton="danger" titre="Erreur : paiement refusé">
                  Vérifiez le numéro de carte.
                </Alerte>
              </div>
              <DemoNotifications />
              <div className="demo-ligne">
                <IndicateurChargement taille="petit" />
                <IndicateurChargement libelle="Chargement des commandes…" />
                <IndicateurChargement taille="grand" />
              </div>
            </Section>

            <Section id="conteneurs" titre="Conteneurs">
              <div className="demo-grille">
                <Carte
                  surtitre="Guide"
                  titre="Rendre un formulaire accessible"
                  texte="Libellés, erreurs, ordre de tabulation : les douze points à vérifier."
                  href="#conteneurs"
                  appelAction="Lire le guide"
                />
                <Carte surtitre="Guide" titre="Lire un audit RGAA" texte="Comprendre les critères et prioriser les corrections.">
                  <p className="demo-texte">
                    <Lien href="#conteneurs">Lire la documentation</Lien>
                  </p>
                </Carte>
              </div>
              <Accordeon>
                <ElementAccordeon titre="Quels moyens de paiement acceptez-vous ?" ouvertParDefaut>
                  <p>Carte bancaire, virement et prélèvement SEPA. Le paiement en trois fois est proposé dès 100 €.</p>
                </ElementAccordeon>
                <ElementAccordeon titre="Sous quel délai suis-je livré ?">
                  <p>En 2 à 4 jours ouvrés.</p>
                </ElementAccordeon>
                <ElementAccordeon titre="Comment retourner un article ?">
                  <p>Sous 30 jours, depuis votre espace client.</p>
                </ElementAccordeon>
              </Accordeon>
              <DemoTableau />
            </Section>

            <Section id="navigation" titre="Navigation et superpositions">
              <Onglets
                libelle="Informations produit"
                selectionne={onglet}
                onChange={setOnglet}
                onglets={[
                  { id: 'livraison', libelle: 'Livraison', contenu: 'Livraison en 2 à 4 jours ouvrés, offerte dès 50 euros.' },
                  { id: 'retours', libelle: 'Retours', contenu: 'Retours gratuits sous 30 jours.' },
                  { id: 'avis', libelle: 'Avis', contenu: 'Aucun avis pour le moment.' },
                ]}
              />
              <Pagination pageCourante={3} nombrePages={12} lienPage={(n) => `#page-${n}`} />
              <div className="demo-ligne">
                <Bouton hierarchie="secondaire" onClick={() => setModale('standard')}>
                  Modifier l’adresse
                </Bouton>
                <Bouton hierarchie="danger" onClick={() => setModale('danger')}>
                  Supprimer l’adresse
                </Bouton>
              </div>
              <Modale
                ouverte={modale === 'standard'}
                onFermer={() => setModale(null)}
                titre="Modifier l’adresse de livraison"
                texte="La nouvelle adresse servira pour cette commande et les suivantes."
                actionPrincipale="Enregistrer l’adresse"
                onActionPrincipale={() => setModale(null)}
              >
                <ChampTexte libelle="Adresse" autoComplete="street-address" defaultValue="12 rue des Lilas" />
              </Modale>
              <Modale
                ouverte={modale === 'danger'}
                onFermer={() => setModale(null)}
                type="danger"
                titre="Supprimer cette adresse ?"
                texte="Elle ne sera plus proposée lors de vos prochaines commandes."
                actionPrincipale="Supprimer l’adresse"
                onActionPrincipale={() => setModale(null)}
              />
            </Section>
          </>
        }
        lateral={
          <Carte titre="Récapitulatif" titreNiveau={2}>
            <p className="demo-texte">3 articles · {euros(73.3)}</p>
            <Bouton>Payer {euros(73.3)}</Bouton>
          </Carte>
        }
      />
    </ZoneNotifications>
  );
}

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);

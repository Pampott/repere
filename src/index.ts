// Repère · composants React.
// La page charge d'abord les jetons (repere/jetons.css), puis la feuille des composants (repere/repere.css).
import './base.css';

export { Icone, icones, type NomIcone, type IconeProps } from './outils/Icone';
export { VisuellementMasque } from './outils/VisuellementMasque';

export {
  Bouton,
  BoutonIcone,
  Lien,
  type BoutonProps,
  type BoutonIconeProps,
  type LienProps,
  type HierarchieBouton,
} from './composants/Bouton';
export {
  ChampTexte,
  ZoneTexte,
  ListeDeroulante,
  CaseACocher,
  BoutonRadio,
  GroupeDeChamps,
  Interrupteur,
  SelecteurQuantite,
  RecapitulatifErreurs,
  MessageErreur,
  type ChampTexteProps,
  type ZoneTexteProps,
  type ListeDeroulanteProps,
  type OptionListe,
  type CaseACocherProps,
  type BoutonRadioProps,
  type GroupeDeChampsProps,
  type InterrupteurProps,
  type SelecteurQuantiteProps,
  type RecapitulatifErreursProps,
  type ErreurFormulaire,
} from './composants/Formulaires';
export {
  Badge,
  Alerte,
  Notification,
  ZoneNotifications,
  useNotifier,
  IndicateurChargement,
  type BadgeProps,
  type TonBadge,
  type Ton,
  type AlerteProps,
  type NotificationProps,
  type ZoneNotificationsProps,
  type IndicateurChargementProps,
} from './composants/Retours';
export {
  Carte,
  Accordeon,
  ElementAccordeon,
  Tableau,
  CelluleEntete,
  CelluleDonnees,
  type CarteProps,
  type ElementAccordeonProps,
  type TableauProps,
  type CelluleEnteteProps,
  type CelluleDonneesProps,
  type Tri,
} from './composants/Conteneurs';
export {
  Onglets,
  FilAriane,
  Etapes,
  Pagination,
  LienEvitement,
  type Onglet,
  type OngletsProps,
  type NiveauFilAriane,
  type EtapesProps,
  type PaginationProps,
} from './composants/Navigation';
export { Infobulle, Modale, type InfobulleProps, type ModaleProps } from './composants/Superpositions';
export { GabaritPage, BarreActions, type GabaritPageProps } from './composants/MiseEnPage';

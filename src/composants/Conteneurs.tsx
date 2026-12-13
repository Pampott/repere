import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { Icone } from '../outils/Icone';
import { cx } from '../outils/VisuellementMasque';
import './Conteneurs.css';

type NiveauTitre = 2 | 3 | 4 | 5 | 6;

/* ------------------------------------------------------------------ */
/* Carte                                                               */
/* ------------------------------------------------------------------ */

export interface CarteProps {
  titre?: ReactNode;
  /** h2 à h4 selon la page. */
  titreNiveau?: NiveauTitre;
  surtitre?: ReactNode;
  texte?: ReactNode;
  /**
   * Carte cliquable : toute la carte mène à `href`. Le lien est posé sur le titre et étendu
   * à la carte en CSS ; il n'enveloppe pas tout le texte, qui serait lu d'un bloc.
   */
  href?: string;
  /** Libellé visible du lien d'une carte cliquable, par exemple « Lire le guide ». */
  appelAction?: ReactNode;
  /** Carte statique ou libre : contenu sous le texte (liens ordinaires, boutons…). */
  children?: ReactNode;
  className?: string;
}

/** Regroupe un contenu court. Sans titre ni texte, c'est une carte libre. */
export function Carte({ titre, titreNiveau = 3, surtitre, texte, href, appelAction, children, className }: CarteProps) {
  const Titre = `h${titreNiveau}` as const;
  const cliquable = Boolean(href);
  return (
    <article className={cx('rp-carte', cliquable && 'rp-carte--cliquable', className)}>
      {titre && (
        <Titre className="rp-carte__titre">
          {cliquable ? (
            <a href={href} className="rp-carte__lien">
              {titre}
            </a>
          ) : (
            titre
          )}
        </Titre>
      )}
      {surtitre && <p className="rp-carte__surtitre">{surtitre}</p>}
      {texte && <p className="rp-carte__texte">{texte}</p>}
      {cliquable && appelAction && (
        <p className="rp-carte__appel" aria-hidden="true">
          {appelAction}
          <Icone nom="fleche-droite" taille="sm" />
        </p>
      )}
      {children}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Accordéon                                                           */
/* ------------------------------------------------------------------ */

export interface ElementAccordeonProps {
  titre: ReactNode;
  children: ReactNode;
  titreNiveau?: NiveauTitre;
  /** Ouvert au départ (non contrôlé). */
  ouvertParDefaut?: boolean;
}

/** Déclencheur <button> dans un titre, aria-expanded et aria-controls. Le panneau fermé est retiré (hidden). */
export function ElementAccordeon({ titre, children, titreNiveau = 3, ouvertParDefaut = false }: ElementAccordeonProps) {
  const [ouvert, setOuvert] = useState(ouvertParDefaut);
  const base = useId();
  const idBouton = `${base}-bouton`;
  const idPanneau = `${base}-panneau`;
  const Titre = `h${titreNiveau}` as const;
  return (
    <div className="rp-accordeon__element">
      <Titre className="rp-accordeon__titre">
        <button
          id={idBouton}
          type="button"
          className="rp-accordeon__declencheur rp-focus-interne"
          aria-expanded={ouvert}
          aria-controls={idPanneau}
          onClick={() => setOuvert((o) => !o)}
        >
          <span>{titre}</span>
          <Icone nom="chevron-bas" className="rp-accordeon__chevron" />
        </button>
      </Titre>
      <div id={idPanneau} role="region" aria-labelledby={idBouton} className="rp-accordeon__panneau" hidden={!ouvert}>
        {children}
      </div>
    </div>
  );
}

/**
 * Plusieurs panneaux peuvent être ouverts à la fois. Flèches haut et bas d'un déclencheur
 * à l'autre, Début et Fin pour le premier et le dernier (motif APG Accordion).
 */
export function Accordeon({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const surTouche = (e: KeyboardEvent<HTMLDivElement>) => {
    const cible = e.target as HTMLElement;
    if (!cible.classList.contains('rp-accordeon__declencheur')) return;
    const boutons = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>(':scope > .rp-accordeon__element > * > .rp-accordeon__declencheur') ?? [],
    );
    const i = boutons.indexOf(cible as HTMLButtonElement);
    const cibles: Record<string, number> = {
      ArrowDown: (i + 1) % boutons.length,
      ArrowUp: (i - 1 + boutons.length) % boutons.length,
      Home: 0,
      End: boutons.length - 1,
    };
    if (e.key in cibles) {
      e.preventDefault();
      boutons[cibles[e.key]]?.focus();
    }
  };
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- motif APG : flèches déléguées, les déclencheurs sont des <button>
    <div ref={ref} className={cx('rp-accordeon', className)} onKeyDown={surTouche}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tableau                                                             */
/* ------------------------------------------------------------------ */

export type Tri = 'aucun' | 'triable' | 'croissant' | 'decroissant';

export interface CelluleEnteteProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'scope'> {
  /** Fin pour les nombres et les montants. */
  alignement?: 'debut' | 'fin';
  tri?: Tri;
  /** Appelé au clic sur l'en-tête d'une colonne triable. */
  onTrier?: () => void;
}

/** <th scope="col">. Une colonne triable contient un bouton ; aria-sort n'est posé que sur la colonne triée. */
export function CelluleEntete({ alignement = 'debut', tri = 'aucun', onTrier, className, children, ...reste }: CelluleEnteteProps) {
  const ariaSort = tri === 'croissant' ? 'ascending' : tri === 'decroissant' ? 'descending' : undefined;
  const icone = tri === 'croissant' ? 'fleche-haut' : tri === 'decroissant' ? 'fleche-bas' : 'tri';
  return (
    <th scope="col" aria-sort={ariaSort} className={cx('rp-tableau__entete', `rp-tableau__cellule--${alignement}`, className)} {...reste}>
      {tri === 'aucun' ? (
        children
      ) : (
        <button type="button" className="rp-tableau__tri rp-focusable" onClick={onTrier}>
          {children}
          <Icone nom={icone} taille="sm" className={cx('rp-tableau__icone-tri', tri !== 'triable' && 'rp-tableau__icone-tri--actif')} />
        </button>
      )}
    </th>
  );
}

export interface CelluleDonneesProps extends TdHTMLAttributes<HTMLTableCellElement> {
  alignement?: 'debut' | 'fin';
  /** Première cellule qui nomme la ligne : rendue en <th scope="row">. */
  enTeteDeLigne?: boolean;
}

/** <td>, chiffres à chasse fixe pour que les colonnes s'alignent. */
export function CelluleDonnees({ alignement = 'debut', enTeteDeLigne = false, className, ...reste }: CelluleDonneesProps) {
  const classes = cx('rp-tableau__cellule', `rp-tableau__cellule--${alignement}`, className);
  return enTeteDeLigne ? <th scope="row" className={classes} {...reste} /> : <td className={classes} {...reste} />;
}

export interface TableauProps {
  /** Obligatoire : nomme le tableau, même masquée visuellement. */
  legende: ReactNode;
  legendeVisible?: boolean;
  /** Texte annoncé après un changement de tri (« Trié par article, ordre croissant »). */
  annonceTri?: string;
  children: ReactNode;
  className?: string;
}

/**
 * <table> avec <caption>, dans un conteneur à défilement horizontal focusable (role="region",
 * nommé par la légende) pour les petits écrans. Composer avec <thead>, <tbody>, CelluleEntete et CelluleDonnees.
 */
export function Tableau({ legende, legendeVisible = true, annonceTri, children, className }: TableauProps) {
  const idLegende = `${useId()}-legende`;
  return (
    <div className={cx('rp-tableau', className)}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- zone qui défile : focusable pour défiler au clavier (WCAG 2.1.1) */}
      <div className="rp-tableau__defilement rp-focusable" role="region" aria-labelledby={idLegende} tabIndex={0}>
        <table className="rp-tableau__table">
          <caption id={idLegende} className={cx('rp-tableau__legende', !legendeVisible && 'rp-visuellement-masque')}>
            {legende}
          </caption>
          {children}
        </table>
      </div>
      <p role="status" className="rp-visuellement-masque">
        {annonceTri}
      </p>
    </div>
  );
}

import { useId, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Icone } from '../outils/Icone';
import { cx } from '../outils/VisuellementMasque';
import './Navigation.css';

/* ------------------------------------------------------------------ */
/* Onglets                                                             */
/* ------------------------------------------------------------------ */

export interface Onglet {
  id: string;
  libelle: ReactNode;
  contenu: ReactNode;
  desactive?: boolean;
  /** Le panneau ne contient rien de focusable : il reçoit lui-même le focus (tabindex=0). */
  panneauFocusable?: boolean;
}

export interface OngletsProps {
  /** Nom du groupe d'onglets (aria-label du tablist). */
  libelle: string;
  onglets: Onglet[];
  selectionne: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * Motif WAI-ARIA Tabs, activation automatique : flèches gauche et droite, Début et Fin.
 * Seul l'onglet sélectionné est dans l'ordre de tabulation (tabindex roulant).
 */
export function Onglets({ libelle, onglets, selectionne, onChange, className }: OngletsProps) {
  const base = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const actifs = onglets.filter((o) => !o.desactive);
  const surTouche = (e: KeyboardEvent) => {
    const i = actifs.findIndex((o) => o.id === selectionne);
    const cibles: Record<string, number> = {
      ArrowRight: (i + 1) % actifs.length,
      ArrowLeft: (i - 1 + actifs.length) % actifs.length,
      Home: 0,
      End: actifs.length - 1,
    };
    if (!(e.key in cibles)) return;
    e.preventDefault();
    const suivant = actifs[cibles[e.key]];
    onChange(suivant.id);
    refs.current[suivant.id]?.focus();
  };
  return (
    <div className={cx('rp-onglets', className)}>
      {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus, jsx-a11y/no-noninteractive-element-interactions -- motif APG : clavier délégué, les onglets eux-mêmes sont focusables (tabindex itinérant) */}
      <div role="tablist" aria-label={libelle} className="rp-onglets__liste" onKeyDown={surTouche}>
        {onglets.map((o) => {
          const actif = o.id === selectionne;
          return (
            <button
              key={o.id}
              ref={(el) => {
                refs.current[o.id] = el;
              }}
              id={`${base}-onglet-${o.id}`}
              type="button"
              role="tab"
              aria-selected={actif}
              aria-controls={`${base}-panneau-${o.id}`}
              tabIndex={actif ? 0 : -1}
              disabled={o.desactive}
              className="rp-onglet rp-focus-interne"
              onClick={() => onChange(o.id)}
            >
              {o.libelle}
            </button>
          );
        })}
      </div>
      {onglets.map((o) => (
        <div
          key={o.id}
          id={`${base}-panneau-${o.id}`}
          role="tabpanel"
          aria-labelledby={`${base}-onglet-${o.id}`}
          tabIndex={o.panneauFocusable === false ? undefined : 0}
          hidden={o.id !== selectionne}
          className="rp-onglets__panneau rp-focusable"
        >
          {o.contenu}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fil d'Ariane                                                        */
/* ------------------------------------------------------------------ */

export interface NiveauFilAriane {
  libelle: string;
  /** Absent pour la page courante, toujours la dernière. */
  href?: string;
}

/** <nav aria-label="Fil d'Ariane"> et liste ordonnée. La page courante porte aria-current="page". */
export function FilAriane({ niveaux, className }: { niveaux: NiveauFilAriane[]; className?: string }) {
  return (
    <nav aria-label="Fil d’Ariane" className={cx('rp-fil-ariane', className)}>
      <ol className="rp-fil-ariane__liste">
        {niveaux.map((n, i) => {
          const courant = i === niveaux.length - 1;
          return (
            // oxlint-disable-next-line react/no-array-index-key -- le même libellé peut revenir à deux niveaux
            <li key={`${n.libelle}-${i}`} className="rp-fil-ariane__niveau">
              {courant ? (
                <span aria-current="page" className="rp-fil-ariane__courant">
                  {n.libelle}
                </span>
              ) : (
                <>
                  <a href={n.href} className="rp-fil-ariane__lien rp-focusable">
                    {n.libelle}
                  </a>
                  <Icone nom="chevron-droite" taille="sm" className="rp-fil-ariane__separateur" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Étapes                                                              */
/* ------------------------------------------------------------------ */

export interface EtapesProps {
  /** Libellés des étapes, dans l'ordre. */
  etapes: string[];
  /** Numéro de l'étape en cours, à partir de 1. */
  courante: number;
  /** Compact : « Étape 3 sur 4 » et le nom, pour les petits écrans. Par défaut, suit la largeur (480 px). */
  format?: 'complet' | 'compact' | 'auto';
  className?: string;
}

const statutEtape = (i: number, courante: number) => (i < courante ? 'terminee' : i === courante ? 'en-cours' : 'a-venir');
const texteStatut = { terminee: 'Terminée', 'en-cours': 'En cours', 'a-venir': 'À venir' } as const;

/** Le statut est écrit sous chaque libellé et doublé par la pastille : la couleur n'est jamais le seul indice. */
export function Etapes({ etapes, courante, format = 'auto', className }: EtapesProps) {
  const total = etapes.length;
  return (
    <nav aria-label="Étapes" className={cx('rp-etapes', `rp-etapes--${format}`, className)}>
      <ol className="rp-etapes__liste">
        {etapes.map((libelle, i) => {
          const n = i + 1;
          const statut = statutEtape(n, courante);
          return (
            <li key={libelle} className={cx('rp-etape', `rp-etape--${statut}`)} aria-current={statut === 'en-cours' ? 'step' : undefined}>
              <span className="rp-etape__pastille" aria-hidden="true">
                {statut === 'terminee' ? <Icone nom="coche" taille="sm" /> : n}
              </span>
              <span className="rp-etape__textes">
                <span className="rp-etape__libelle">{libelle}</span>
                <span className="rp-etape__statut">{texteStatut[statut]}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="rp-etapes__compact">
        <p className="rp-etapes__compteur">
          Étape {courante} sur {total}
        </p>
        <p className="rp-etapes__nom">{etapes[courante - 1]}</p>
        <div className="rp-etapes__barre" aria-hidden="true">
          <span style={{ width: `${(courante / total) * 100}%` }} />
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination                                                          */
/* ------------------------------------------------------------------ */

export interface PaginationProps {
  pageCourante: number;
  nombrePages: number;
  /** Adresse de la page n. */
  lienPage: (n: number) => string;
  /** Nombre de pages voisines affichées de chaque côté de la page courante. */
  voisines?: number;
  className?: string;
}

function pagesAffichees(courante: number, total: number, voisines: number): Array<number | 'ellipse'> {
  const pages = new Set([1, total]);
  for (let n = courante - voisines; n <= courante + voisines; n++) if (n >= 1 && n <= total) pages.add(n);
  const triees = [...pages].toSorted((a, b) => a - b);
  const sortie: Array<number | 'ellipse'> = [];
  triees.forEach((n, i) => {
    if (i > 0 && n - triees[i - 1] > 1) sortie.push('ellipse');
    sortie.push(n);
  });
  return sortie;
}

/**
 * <nav aria-label="Pagination">. Précédente et Suivante en toutes lettres, retirées (pas grisées)
 * sur la première et la dernière page. La page courante n'est pas un lien.
 */
export function Pagination({ pageCourante, nombrePages, lienPage, voisines = 1, className }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className={cx('rp-pagination', className)}>
      <ul className="rp-pagination__liste">
        {pageCourante > 1 && (
          <li>
            <a href={lienPage(pageCourante - 1)} className="rp-pagination__lien rp-pagination__lien--texte rp-focusable">
              <Icone nom="chevron-gauche" taille="sm" />
              Précédente
            </a>
          </li>
        )}
        {pagesAffichees(pageCourante, nombrePages, voisines).map((p, i) =>
          p === 'ellipse' ? (
            // oxlint-disable-next-line react/no-array-index-key -- au plus deux ellipses, liste recalculée en entier
            <li key={`e${i}`} aria-hidden="true" className="rp-pagination__ellipse">
              …
            </li>
          ) : (
            <li key={p}>
              {p === pageCourante ? (
                <span aria-current="page" className="rp-pagination__lien rp-pagination__lien--courante">
                  <span className="rp-visuellement-masque">Page</span> {p}
                </span>
              ) : (
                <a href={lienPage(p)} className="rp-pagination__lien rp-focusable">
                  <span className="rp-visuellement-masque">Page</span> {p}
                </a>
              )}
            </li>
          ),
        )}
        {pageCourante < nombrePages && (
          <li>
            <a href={lienPage(pageCourante + 1)} className="rp-pagination__lien rp-pagination__lien--texte rp-focusable">
              Suivante
              <Icone nom="chevron-droite" taille="sm" />
            </a>
          </li>
        )}
      </ul>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Lien d'évitement                                                    */
/* ------------------------------------------------------------------ */

/** Premier élément focalisable de la page, vers <main id="contenu">. Visible au focus seulement. */
export function LienEvitement({ cible = 'contenu', children = 'Aller au contenu' }: { cible?: string; children?: ReactNode }) {
  return (
    <a href={`#${cible}`} className="rp-evitement">
      {children}
    </a>
  );
}

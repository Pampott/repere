import { forwardRef } from 'react';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { Icone, type NomIcone } from '../outils/Icone';
import { cx } from '../outils/VisuellementMasque';
import './Bouton.css';

export type HierarchieBouton = 'principal' | 'secondaire' | 'discret' | 'danger';

export interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Principal : un seul par vue. Danger : action qui détruit. */
  hierarchie?: HierarchieBouton;
  /** Moyen : 44 px (cible confortable). Petit : 32 px. */
  taille?: 'moyen' | 'petit';
  iconeAvant?: NomIcone;
  iconeApres?: NomIcone;
  /**
   * L'action est en cours : le bouton reste focusable (pas disabled, sinon le focus se perd),
   * reçoit aria-busy et ignore les clics. Le libellé doit dire ce qui se passe (« Envoi en cours… »).
   */
  chargement?: boolean;
  children: ReactNode;
}

/** Déclenche une action. Pour mener ailleurs, utiliser Lien. */
export const Bouton = forwardRef<HTMLButtonElement, BoutonProps>(function Bouton(
  {
    hierarchie = 'principal',
    taille = 'moyen',
    iconeAvant,
    iconeApres,
    chargement = false,
    type = 'button',
    className,
    onClick,
    children,
    ...reste
  },
  ref,
) {
  const tailleIcone = taille === 'petit' ? 'sm' : 'md';
  const surClic = (e: MouseEvent<HTMLButtonElement>) => {
    if (chargement) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };
  return (
    <button
      ref={ref}
      type={type}
      className={cx('rp-bouton', `rp-bouton--${hierarchie}`, `rp-bouton--${taille}`, 'rp-focusable', className)}
      aria-busy={chargement || undefined}
      aria-disabled={chargement || undefined}
      onClick={surClic}
      {...reste}
    >
      {chargement ? (
        <Icone nom="chargement" taille={tailleIcone} className="rp-tourne" />
      ) : (
        iconeAvant && <Icone nom={iconeAvant} taille={tailleIcone} />
      )}
      <span>{children}</span>
      {!chargement && iconeApres && <Icone nom={iconeApres} taille={tailleIcone} />}
    </button>
  );
});

export interface BoutonIconeProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icone: NomIcone;
  /** Nom accessible obligatoire : il dit l'action, pas l'icône (« Fermer la fenêtre », pas « Croix »). */
  libelle: string;
  hierarchie?: 'secondaire' | 'discret';
  chargement?: boolean;
}

/** Bouton sans libellé visible, toujours 44 × 44 px. Le nom est aussi donné en infobulle native (title). */
export const BoutonIcone = forwardRef<HTMLButtonElement, BoutonIconeProps>(function BoutonIcone(
  { icone, libelle, hierarchie = 'secondaire', chargement = false, type = 'button', className, onClick, ...reste },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={libelle}
      aria-busy={chargement || undefined}
      aria-disabled={chargement || undefined}
      className={cx('rp-bouton-icone', `rp-bouton-icone--${hierarchie}`, 'rp-focusable', className)}
      onClick={(e) => (chargement ? e.preventDefault() : onClick?.(e))}
      {...reste}
    >
      <Icone nom={chargement ? 'chargement' : icone} className={chargement ? 'rp-tourne' : undefined} />
    </button>
  );
});

export interface LienProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Ouvre un nouvel onglet : le texte le dit, ajouté en texte masqué. */
  nouvelleFenetre?: boolean;
}

/** Mène ailleurs. Toujours souligné : la couleur seule ne suffit pas (WCAG 1.4.1). */
export const Lien = forwardRef<HTMLAnchorElement, LienProps>(function Lien(
  { nouvelleFenetre = false, className, children, ...reste },
  ref,
) {
  return (
    <a
      ref={ref}
      className={cx('rp-lien', 'rp-focusable', className)}
      {...(nouvelleFenetre ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...reste}
    >
      {children}
      {nouvelleFenetre && <span className="rp-visuellement-masque">, nouvelle fenêtre</span>}
    </a>
  );
});

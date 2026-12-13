import type { ReactNode } from 'react';
import { cx } from '../outils/VisuellementMasque';
import './MiseEnPage.css';

export interface GabaritPageProps {
  /** Fil d'Ariane, étapes, titre de la page. */
  haut?: ReactNode;
  /** Contenu principal. Le gabarit entier est le <main id="contenu"> (cible du lien d'évitement) : le haut et le titre de page y sont inclus. */
  principal: ReactNode;
  /** Colonne latérale (<aside>, dans le main). Placée après le principal dans le code et sur petit écran. */
  lateral?: ReactNode;
  /** Nom de la colonne latérale (<aside aria-label>). */
  libelleLateral?: string;
  idPrincipal?: string;
  className?: string;
}

/**
 * Page de tâche : un haut puis deux colonnes côte à côte en grand écran, empilées en petit écran.
 * Marges et écarts viennent de la collection Mise en page (--rp-page-*).
 */
export function GabaritPage({
  haut,
  principal,
  lateral,
  libelleLateral = 'Récapitulatif',
  idPrincipal = 'contenu',
  className,
}: GabaritPageProps) {
  return (
    <main id={idPrincipal} tabIndex={-1} className={cx('rp-gabarit', lateral ? 'rp-gabarit--colonnes' : undefined, className)}>
      {haut && <div className="rp-gabarit__haut">{haut}</div>}
      <div className="rp-gabarit__principal">{principal}</div>
      {lateral && (
        <aside aria-label={libelleLateral} className="rp-gabarit__lateral">
          {lateral}
        </aside>
      )}
    </main>
  );
}

/**
 * Actions d'une étape : secondaire (retour) puis principale (continuer, payer).
 * Même ordre dans le code et à l'écran ; en petit écran, les boutons s'empilent sur toute la largeur.
 */
export function BarreActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rp-barre-actions', className)}>{children}</div>;
}

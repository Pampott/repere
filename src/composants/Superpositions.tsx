import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import { Bouton } from './Bouton';
import { Icone } from '../outils/Icone';
import { cx } from '../outils/VisuellementMasque';
// Retours.css porte .rp-fermer, le bouton Fermer partagé avec Alerte et Notification.
import './Retours.css';
import './Superpositions.css';

/* ------------------------------------------------------------------ */
/* Infobulle                                                           */
/* ------------------------------------------------------------------ */

export interface InfobulleProps {
  /** Texte court qui nomme ou précise le contrôle. Jamais une information indispensable ni un lien. */
  texte: string;
  /** Le contrôle visé : un seul élément focusable. */
  children: ReactElement<{ 'aria-describedby'?: string; 'aria-labelledby'?: string }>;
  position?: 'haut' | 'bas';
  /** « nom » pour un bouton icône (aria-labelledby), « description » sinon (aria-describedby). */
  relation?: 'nom' | 'description';
}

/**
 * Motif WAI-ARIA Tooltip. S'ouvre au survol et au focus, se ferme avec Échap,
 * reste ouverte quand le pointeur passe dessus (WCAG 1.4.13).
 */
export function Infobulle({ texte, children, position = 'haut', relation = 'description' }: InfobulleProps) {
  const id = `${useId()}-infobulle`;
  const [ouverte, setOuverte] = useState(false);
  const minuteur = useRef<number>(undefined);
  const ouvrir = () => {
    window.clearTimeout(minuteur.current);
    setOuverte(true);
  };
  // Petit délai à la fermeture : le pointeur peut passer du contrôle à l'infobulle.
  const fermer = () => {
    minuteur.current = window.setTimeout(() => setOuverte(false), 100);
  };
  useEffect(() => {
    if (!ouverte) return;
    const surTouche = (e: KeyboardEvent) => e.key === 'Escape' && setOuverte(false);
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [ouverte]);
  useEffect(() => () => window.clearTimeout(minuteur.current), []);
  const lien = relation === 'nom' ? { 'aria-labelledby': id } : { 'aria-describedby': id };
  const declencheur = isValidElement(children) ? cloneElement(children, lien) : children;
  return (
    <span className="rp-infobulle" onMouseEnter={ouvrir} onMouseLeave={fermer} onFocus={ouvrir} onBlur={() => setOuverte(false)}>
      {declencheur}
      <span id={id} role="tooltip" className={cx('rp-infobulle__bulle', `rp-infobulle__bulle--${position}`)} hidden={!ouverte}>
        {texte}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Modale                                                              */
/* ------------------------------------------------------------------ */

export interface ModaleProps {
  ouverte: boolean;
  /** Appelé par Échap, le bouton Fermer et le bouton Annuler. */
  onFermer: () => void;
  /** Nomme la fenêtre (aria-labelledby). */
  titre: ReactNode;
  texte?: ReactNode;
  /** Contenu libre sous le texte (un formulaire, par exemple). */
  children?: ReactNode;
  type?: 'standard' | 'danger';
  /** Libellé de l'action principale : il dit ce qu'elle fait (« Supprimer l'adresse »). */
  actionPrincipale: string;
  onActionPrincipale: () => void;
  libelleAnnuler?: string;
  /** Élément qui reçoit le focus à l'ouverture. Par défaut : Annuler pour Danger, sinon le premier élément utile. */
  focusInitial?: RefObject<HTMLElement | null>;
}

/**
 * Motif WAI-ARIA Dialog, avec <dialog> et showModal() : le reste de la page devient inerte,
 * le focus reste dans la fenêtre, Échap la ferme. À la fermeture, le focus revient au déclencheur.
 */
export function Modale({
  ouverte,
  onFermer,
  titre,
  texte,
  children,
  type = 'standard',
  actionPrincipale,
  onActionPrincipale,
  libelleAnnuler = 'Annuler',
  focusInitial,
}: ModaleProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const annuler = useRef<HTMLButtonElement>(null);
  const declencheur = useRef<Element | null>(null);
  const idTitre = `${useId()}-titre`;

  useEffect(() => {
    const dialogue = ref.current;
    if (!dialogue) return;
    if (ouverte && !dialogue.open) {
      declencheur.current = document.activeElement;
      dialogue.showModal?.();
      const cible = focusInitial?.current ?? (type === 'danger' ? annuler.current : null);
      cible?.focus();
    } else if (!ouverte && dialogue.open) {
      dialogue.close();
      (declencheur.current as HTMLElement | null)?.focus?.();
    }
  }, [ouverte, type, focusInitial]);

  return (
    <dialog
      ref={ref}
      className={cx('rp-modale', `rp-modale--${type}`)}
      aria-labelledby={idTitre}
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
    >
      <div className="rp-modale__entete">
        <h2 id={idTitre} className="rp-modale__titre">
          {titre}
        </h2>
        <button type="button" className="rp-fermer rp-focusable" aria-label="Fermer la fenêtre" onClick={onFermer}>
          <Icone nom="fermer" />
        </button>
      </div>
      {texte && <p className="rp-modale__texte">{texte}</p>}
      {children && <div className="rp-modale__contenu">{children}</div>}
      <div className="rp-modale__actions">
        <Bouton ref={annuler} hierarchie="secondaire" onClick={onFermer}>
          {libelleAnnuler}
        </Bouton>
        <Bouton hierarchie={type === 'danger' ? 'danger' : 'principal'} onClick={onActionPrincipale}>
          {actionPrincipale}
        </Bouton>
      </div>
    </dialog>
  );
}

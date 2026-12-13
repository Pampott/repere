import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Icone, type NomIcone } from '../outils/Icone';
import { cx } from '../outils/VisuellementMasque';
import './Retours.css';

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */

export type TonBadge = 'neutre' | 'marque' | 'succes' | 'avertissement' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  ton?: TonBadge;
}

/** Étiquette de statut non interactive. Le mot porte le sens, la couleur le renforce. */
export function Badge({ ton = 'neutre', className, ...reste }: BadgeProps) {
  return <span className={cx('rp-badge', `rp-badge--${ton}`, className)} {...reste} />;
}

/* ------------------------------------------------------------------ */
/* Alerte                                                              */
/* ------------------------------------------------------------------ */

export type Ton = 'info' | 'succes' | 'avertissement' | 'danger';

const iconeTon: Record<Ton, NomIcone> = { info: 'info', succes: 'succes', avertissement: 'avertissement', danger: 'erreur' };

export interface AlerteProps {
  ton?: Ton;
  /** Le titre nomme la nature (« Erreur : … ») : l'icône et la couleur ne la portent pas seules. */
  titre: ReactNode;
  children?: ReactNode;
  /** Affiche le bouton « Fermer le message ». */
  onFermer?: () => void;
  /**
   * Danger seulement, quand l'alerte apparaît après une action : role="alert".
   * Info et Succès qui apparaissent après une action : role="status". Sinon, pas de rôle (contenu de page).
   */
  annonce?: 'aucune' | 'polie' | 'immediate';
  titreNiveau?: 2 | 3 | 4;
  className?: string;
}

/** Message lié à la page ou à une action. */
export function Alerte({ ton = 'info', titre, children, onFermer, annonce = 'aucune', titreNiveau = 2, className }: AlerteProps) {
  const role = annonce === 'immediate' ? 'alert' : annonce === 'polie' ? 'status' : undefined;
  const Titre = `h${titreNiveau}` as const;
  return (
    <div role={role} className={cx('rp-alerte', `rp-alerte--${ton}`, className)}>
      <Icone nom={iconeTon[ton]} className="rp-alerte__icone" />
      <div className="rp-alerte__corps">
        <Titre className="rp-alerte__titre">{titre}</Titre>
        {children && <div className="rp-alerte__texte">{children}</div>}
      </div>
      {onFermer && (
        <button type="button" className="rp-fermer rp-focusable" aria-label="Fermer le message" onClick={onFermer}>
          <Icone nom="fermer" />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export interface NotificationProps {
  ton?: Ton;
  titre: ReactNode;
  children?: ReactNode;
  onFermer?: () => void;
  className?: string;
}

/** Une notification, telle qu'affichée dans la zone de notifications. */
export function Notification({ ton = 'info', titre, children, onFermer, className }: NotificationProps) {
  return (
    <div className={cx('rp-notification', `rp-notification--${ton}`, className)}>
      <Icone nom={iconeTon[ton]} className="rp-notification__icone" />
      <div className="rp-notification__corps">
        <p className="rp-notification__titre">{titre}</p>
        {children && <p className="rp-notification__texte">{children}</p>}
      </div>
      {onFermer && (
        <button type="button" className="rp-fermer rp-focusable" aria-label="Fermer la notification" onClick={onFermer}>
          <Icone nom="fermer" />
        </button>
      )}
    </div>
  );
}

interface NotificationEnCours {
  id: number;
  ton: Ton;
  titre: string;
  texte?: string;
}

type Notifier = (n: Omit<NotificationEnCours, 'id'>) => void;

const ContexteNotifications = createContext<Notifier | null>(null);

/** Envoie une notification. À utiliser sous <ZoneNotifications>. */
export function useNotifier(): Notifier {
  const notifier = useContext(ContexteNotifications);
  if (!notifier) throw new Error('useNotifier doit être appelé sous <ZoneNotifications>.');
  return notifier;
}

export interface ZoneNotificationsProps {
  children: ReactNode;
  /** Durée d'affichage en millisecondes, 5 000 au moins (WCAG 2.2.1). Danger reste jusqu'à sa fermeture. */
  duree?: number;
}

/**
 * Pose les régions live au chargement de la page (une région vide qui existe déjà est annoncée
 * de façon fiable, une région créée en même temps que son texte ne l'est pas toujours) :
 * role="status" pour Info, Succès et Avertissement, role="alert" pour Danger.
 * La fermeture automatique se met en pause au survol et au focus.
 */
export function ZoneNotifications({ children, duree = 6000 }: ZoneNotificationsProps) {
  const [liste, setListe] = useState<NotificationEnCours[]>([]);
  const [pause, setPause] = useState(false);
  const compteur = useRef(0);
  const fermer = useCallback((id: number) => setListe((l) => l.filter((n) => n.id !== id)), []);
  const notifier = useCallback<Notifier>((n) => {
    compteur.current += 1;
    setListe((l) => [...l, { ...n, id: compteur.current }]);
  }, []);

  useEffect(() => {
    if (pause) return;
    const minuteurs = liste.filter((n) => n.ton !== 'danger').map((n) => window.setTimeout(() => fermer(n.id), Math.max(5000, duree)));
    return () => minuteurs.forEach(clearTimeout);
  }, [liste, pause, duree, fermer]);

  const rendre = (tons: Ton[]) =>
    liste
      .filter((n) => tons.includes(n.ton))
      .map((n) => (
        <Notification key={n.id} ton={n.ton} titre={n.titre} onFermer={() => fermer(n.id)}>
          {n.texte}
        </Notification>
      ));

  const valeur = useMemo(() => notifier, [notifier]);
  return (
    <ContexteNotifications.Provider value={valeur}>
      {children}
      <div
        className="rp-zone-notifications"
        onMouseEnter={() => setPause(true)}
        onMouseLeave={() => setPause(false)}
        onFocus={() => setPause(true)}
        onBlur={() => setPause(false)}
      >
        <div role="status">{rendre(['info', 'succes', 'avertissement'])}</div>
        <div role="alert">{rendre(['danger'])}</div>
      </div>
    </ContexteNotifications.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Indicateur de chargement                                            */
/* ------------------------------------------------------------------ */

export interface IndicateurChargementProps {
  /** Dit ce qui se charge (« Chargement des commandes… »). */
  libelle?: string;
  /** Masqué, le libellé reste lu. Avec prefers-reduced-motion, il redevient visible. */
  libelleVisible?: boolean;
  taille?: 'petit' | 'moyen' | 'grand';
  className?: string;
}

/** Durée inconnue. Le conteneur porte role="status" ; l'icône est décorative. */
export function IndicateurChargement({
  libelle = 'Chargement en cours…',
  libelleVisible = true,
  taille = 'moyen',
  className,
}: IndicateurChargementProps) {
  const tailleIcone = taille === 'petit' ? 'sm' : taille === 'moyen' ? 'md' : 'lg';
  return (
    <div role="status" className={cx('rp-chargement', `rp-chargement--${taille}`, className)}>
      <Icone nom="chargement" taille={tailleIcone} className="rp-chargement__icone rp-tourne" />
      <span className={cx('rp-chargement__libelle', !libelleVisible && 'rp-chargement__libelle--masque')}>{libelle}</span>
    </div>
  );
}

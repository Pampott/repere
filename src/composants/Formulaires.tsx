import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Icone } from '../outils/Icone';
import { cx, ids } from '../outils/VisuellementMasque';
import './Formulaires.css';

/* ------------------------------------------------------------------ */
/* Pièces communes : libellé, aide, message d'erreur                   */
/* ------------------------------------------------------------------ */

function MentionObligatoire() {
  return (
    <>
      {' '}
      <span className="rp-champ__obligatoire">(obligatoire)</span>
    </>
  );
}

/** Message d'erreur : icône et texte, jamais la couleur seule (WCAG 1.4.1, 3.3.1). */
export function MessageErreur({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="rp-champ__erreur">
      <Icone nom="erreur" taille="sm" />
      <span>{children}</span>
    </p>
  );
}

interface ChampCommun {
  /** Libellé toujours visible, jamais remplacé par le texte indicatif. */
  libelle: ReactNode;
  /** Ajoute « (obligatoire) » en toutes lettres et l'attribut required. */
  obligatoire?: boolean;
  /** Aide sous le libellé, reliée au champ par aria-describedby. */
  aide?: ReactNode;
  /** Message d'erreur qui dit comment corriger. Sa présence met le champ en erreur (aria-invalid). */
  erreur?: ReactNode;
}

function EnTeteChamp({ idChamp, idAide, libelle, obligatoire, aide }: ChampCommun & { idChamp: string; idAide: string }) {
  return (
    <>
      <label htmlFor={idChamp} className="rp-champ__libelle">
        {libelle}
        {obligatoire && <MentionObligatoire />}
      </label>
      {aide && (
        <p id={idAide} className="rp-champ__aide">
          {aide}
        </p>
      )}
    </>
  );
}

function useIdsChamp(idFourni?: string) {
  const auto = useId();
  const id = idFourni ?? `rp-${auto}`;
  return { id, idAide: `${id}-aide`, idErreur: `${id}-erreur` };
}

/* ------------------------------------------------------------------ */
/* Champ texte                                                         */
/* ------------------------------------------------------------------ */

export interface ChampTexteProps extends ChampCommun, Omit<InputHTMLAttributes<HTMLInputElement>, 'required'> {
  /** Lecture seule : valeur visible, focusable et envoyée avec le formulaire, mais non modifiable. */
  lectureSeule?: boolean;
}

/** Champ de saisie d'une ligne. Utiliser `autoComplete` dès que la finalité est connue (WCAG 1.3.5). */
export const ChampTexte = forwardRef<HTMLInputElement, ChampTexteProps>(function ChampTexte(
  { libelle, obligatoire, aide, erreur, lectureSeule, id: idFourni, className, type = 'text', 'aria-describedby': decrit, ...reste },
  ref,
) {
  const { id, idAide, idErreur } = useIdsChamp(idFourni);
  return (
    <div className={cx('rp-champ', className)}>
      <EnTeteChamp idChamp={id} idAide={idAide} libelle={libelle} obligatoire={obligatoire} aide={aide} />
      <input
        ref={ref}
        id={id}
        type={type}
        className="rp-champ__saisie rp-focusable"
        required={obligatoire}
        readOnly={lectureSeule}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={ids(aide && idAide, erreur && idErreur, decrit)}
        {...reste}
      />
      {erreur && <MessageErreur id={idErreur}>{erreur}</MessageErreur>}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Zone de texte                                                       */
/* ------------------------------------------------------------------ */

export interface ZoneTexteProps extends ChampCommun, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'required'> {
  lectureSeule?: boolean;
}

/** Saisie sur plusieurs lignes, 96 px au moins, redimensionnable en hauteur seulement. */
export const ZoneTexte = forwardRef<HTMLTextAreaElement, ZoneTexteProps>(function ZoneTexte(
  { libelle, obligatoire, aide, erreur, lectureSeule, id: idFourni, className, rows = 4, 'aria-describedby': decrit, ...reste },
  ref,
) {
  const { id, idAide, idErreur } = useIdsChamp(idFourni);
  return (
    <div className={cx('rp-champ', className)}>
      <EnTeteChamp idChamp={id} idAide={idAide} libelle={libelle} obligatoire={obligatoire} aide={aide} />
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        className="rp-champ__saisie rp-champ__saisie--zone rp-focusable"
        required={obligatoire}
        readOnly={lectureSeule}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={ids(aide && idAide, erreur && idErreur, decrit)}
        {...reste}
      />
      {erreur && <MessageErreur id={idErreur}>{erreur}</MessageErreur>}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Liste déroulante                                                    */
/* ------------------------------------------------------------------ */

export interface OptionListe {
  valeur: string;
  libelle: string;
  desactivee?: boolean;
}

export interface ListeDeroulanteProps extends ChampCommun, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'required'> {
  options: OptionListe[];
  /** Première option vide, par exemple « Choisir un pays ». */
  invite?: string;
  /**
   * Lecture seule : le select natif n'a pas d'attribut readonly. La valeur est affichée
   * dans un champ readonly, et envoyée avec le formulaire sous le même `name`.
   */
  lectureSeule?: boolean;
}

/** Un <select> natif lié à son libellé : il garde le sélecteur du système et la saisie au clavier. */
export const ListeDeroulante = forwardRef<HTMLSelectElement, ListeDeroulanteProps>(function ListeDeroulante(
  { libelle, obligatoire, aide, erreur, lectureSeule, options, invite, id: idFourni, className, 'aria-describedby': decrit, ...reste },
  ref,
) {
  const { id, idAide, idErreur } = useIdsChamp(idFourni);
  const describedBy = ids(aide && idAide, erreur && idErreur, decrit);
  if (lectureSeule) {
    const valeur = String(reste.value ?? reste.defaultValue ?? '');
    const option = options.find((o) => o.valeur === valeur);
    return (
      <div className={cx('rp-champ', className)}>
        <EnTeteChamp idChamp={id} idAide={idAide} libelle={libelle} obligatoire={obligatoire} aide={aide} />
        <input id={id} className="rp-champ__saisie rp-focusable" readOnly value={option?.libelle ?? ''} aria-describedby={describedBy} />
        {reste.name && <input type="hidden" name={reste.name} value={valeur} />}
      </div>
    );
  }
  return (
    <div className={cx('rp-champ', className)}>
      <EnTeteChamp idChamp={id} idAide={idAide} libelle={libelle} obligatoire={obligatoire} aide={aide} />
      <div className="rp-liste">
        <select
          ref={ref}
          id={id}
          className="rp-champ__saisie rp-liste__select rp-focusable"
          required={obligatoire}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={describedBy}
          {...reste}
        >
          {invite !== undefined && <option value="">{invite}</option>}
          {options.map((o) => (
            <option key={o.valeur} value={o.valeur} disabled={o.desactivee}>
              {o.libelle}
            </option>
          ))}
        </select>
        <Icone nom="chevron-bas" className="rp-liste__chevron" />
      </div>
      {erreur && <MessageErreur id={idErreur}>{erreur}</MessageErreur>}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Case à cocher, bouton radio                                         */
/* ------------------------------------------------------------------ */

export interface CaseACocherProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  libelle: ReactNode;
  /** Sélection partielle (« tout sélectionner » quand seuls certains éléments le sont). */
  indetermine?: boolean;
  /** Erreur d'une case seule. Dans un groupe, l'erreur est portée par GroupeDeChamps. */
  erreur?: ReactNode;
}

/** Tout le libellé est cliquable. Bordure de 2 px à 3:1 au moins (WCAG 1.4.11). */
export const CaseACocher = forwardRef<HTMLInputElement, CaseACocherProps>(function CaseACocher(
  { libelle, indetermine = false, erreur, id: idFourni, className, 'aria-describedby': decrit, ...reste },
  ref,
) {
  const { id, idErreur } = useIdsChamp(idFourni);
  const interne = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => interne.current as HTMLInputElement);
  useEffect(() => {
    if (interne.current) interne.current.indeterminate = indetermine;
  }, [indetermine]);
  return (
    <div className={cx('rp-choix', className)}>
      <div className="rp-choix__ligne">
        <input
          ref={interne}
          id={id}
          type="checkbox"
          className="rp-choix__controle rp-case rp-focusable"
          aria-invalid={erreur ? true : undefined}
          aria-describedby={ids(erreur && idErreur, decrit)}
          {...reste}
        />
        <Icone nom={indetermine ? 'moins' : 'coche'} taille="sm" className="rp-case__marque" />
        <label htmlFor={id} className="rp-choix__libelle">
          {libelle}
        </label>
      </div>
      {erreur && <MessageErreur id={idErreur}>{erreur}</MessageErreur>}
    </div>
  );
});

export interface BoutonRadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  libelle: ReactNode;
}

/** Toujours dans un GroupeDeChamps : un seul arrêt de tabulation, flèches pour changer de choix (natif). */
export const BoutonRadio = forwardRef<HTMLInputElement, BoutonRadioProps>(function BoutonRadio(
  { libelle, id: idFourni, className, ...reste },
  ref,
) {
  const { id } = useIdsChamp(idFourni);
  return (
    <div className={cx('rp-choix', className)}>
      <div className="rp-choix__ligne">
        <input ref={ref} id={id} type="radio" className="rp-choix__controle rp-radio rp-focusable" {...reste} />
        <label htmlFor={id} className="rp-choix__libelle">
          {libelle}
        </label>
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Groupe de champs                                                    */
/* ------------------------------------------------------------------ */

export interface GroupeDeChampsProps {
  /** La question, lue avant chaque option. */
  legende: ReactNode;
  obligatoire?: boolean;
  aide?: ReactNode;
  /** Une seule erreur pour tout le groupe, sous les options. */
  erreur?: ReactNode;
  desactive?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * <fieldset> et <legend>. L'aide et l'erreur sont reliées au groupe par aria-describedby.
 * En erreur, aria-invalid est posé sur chaque case ou radio du groupe ; le message n'est pas répété.
 */
export function GroupeDeChamps({ legende, obligatoire, aide, erreur, desactive, className, children }: GroupeDeChampsProps) {
  const { idAide, idErreur } = useIdsChamp();
  const ref = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    const controles = ref.current?.querySelectorAll<HTMLInputElement>('input[type="radio"], input[type="checkbox"]') ?? [];
    controles.forEach((c) => {
      if (erreur) c.setAttribute('aria-invalid', 'true');
      else c.removeAttribute('aria-invalid');
      if (obligatoire && c.type === 'radio') c.required = true;
    });
  });
  return (
    <fieldset
      ref={ref}
      className={cx('rp-groupe', erreur && 'rp-groupe--erreur', className)}
      disabled={desactive}
      aria-describedby={ids(aide && idAide, erreur && idErreur)}
    >
      <legend className="rp-groupe__legende">
        {legende}
        {obligatoire && <MentionObligatoire />}
      </legend>
      {aide && (
        <p id={idAide} className="rp-champ__aide">
          {aide}
        </p>
      )}
      <div className="rp-groupe__options">{children}</div>
      {erreur && <MessageErreur id={idErreur}>{erreur}</MessageErreur>}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Interrupteur                                                        */
/* ------------------------------------------------------------------ */

export interface InterrupteurProps {
  libelle: ReactNode;
  active: boolean;
  /** Le réglage prend effet tout de suite : pas de bouton Enregistrer. */
  onChange: (active: boolean) => void;
  desactive?: boolean;
  id?: string;
  className?: string;
}

/** role="switch" et aria-checked. L'état se lit à la position de la pastille, pas seulement à la couleur. */
export function Interrupteur({ libelle, active, onChange, desactive, id: idFourni, className }: InterrupteurProps) {
  const { id } = useIdsChamp(idFourni);
  return (
    <div className={cx('rp-interrupteur', className)}>
      <label htmlFor={id} className="rp-choix__libelle">
        {libelle}
      </label>
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- nommé par le <label htmlFor> ci-dessus */}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={active}
        disabled={desactive}
        className="rp-interrupteur__rail rp-focusable"
        onClick={() => onChange(!active)}
      >
        <span className="rp-interrupteur__pastille" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sélecteur de quantité                                               */
/* ------------------------------------------------------------------ */

export interface SelecteurQuantiteProps {
  libelle?: string;
  /** Nom de l'article, pour nommer les boutons (« Retirer un carnet ligné A5 »). */
  article: string;
  valeur: number;
  onChange: (valeur: number) => void;
  min?: number;
  max?: number;
  desactive?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

/** Deux boutons et un champ toujours saisissable. Le changement est annoncé dans une région polie. */
export function SelecteurQuantite({
  libelle = 'Quantité',
  article,
  valeur,
  onChange,
  min = 1,
  max = 99,
  desactive,
  name,
  id: idFourni,
  className,
}: SelecteurQuantiteProps) {
  const { id } = useIdsChamp(idFourni);
  const [annonce, setAnnonce] = useState('');
  const changer = (v: number) => {
    const borne = Math.min(max, Math.max(min, v));
    onChange(borne);
    setAnnonce(`${libelle} : ${borne}`);
  };
  return (
    <div className={cx('rp-champ', 'rp-quantite', className)}>
      <label htmlFor={id} className="rp-champ__libelle">
        {libelle}
      </label>
      <div className="rp-quantite__ligne">
        <button
          type="button"
          className="rp-bouton-quantite rp-focusable"
          aria-label={`Retirer un ${article}`}
          disabled={desactive || valeur <= min}
          onClick={() => changer(valeur - 1)}
        >
          <Icone nom="moins" taille="sm" />
        </button>
        <input
          id={id}
          name={name}
          className="rp-champ__saisie rp-quantite__valeur rp-focusable"
          inputMode="numeric"
          pattern="[0-9]*"
          value={valeur}
          disabled={desactive}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
          }}
        />
        <button
          type="button"
          className="rp-bouton-quantite rp-focusable"
          aria-label={`Ajouter un ${article}`}
          disabled={desactive || valeur >= max}
          onClick={() => changer(valeur + 1)}
        >
          <Icone nom="plus" taille="sm" />
        </button>
      </div>
      <p className="rp-visuellement-masque" aria-live="polite">
        {annonce}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Récapitulatif d'erreurs                                             */
/* ------------------------------------------------------------------ */

export interface ErreurFormulaire {
  /** id du champ en erreur : le lien y mène. */
  idChamp: string;
  /** Même texte que le message sous le champ. */
  message: string;
}

export interface RecapitulatifErreursProps {
  erreurs: ErreurFormulaire[];
  /** Par défaut : « Le formulaire contient N erreurs ». */
  titre?: string;
  className?: string;
}

/**
 * Placé en haut du formulaire après un envoi refusé. Il prend le focus à l'affichage :
 * c'est la seule annonce pour toutes les erreurs. Chaque erreur est un lien vers son champ.
 */
export function RecapitulatifErreurs({ erreurs, titre, className }: RecapitulatifErreursProps) {
  const ref = useRef<HTMLDivElement>(null);
  const idTitre = `${useId()}-titre`;
  // Le focus ne bouge que si la liste change vraiment (nouvel envoi refusé), pas à chaque rendu du parent.
  const signature = erreurs.map((e) => `${e.idChamp}:${e.message}`).join('|');
  useEffect(() => {
    if (signature) ref.current?.focus();
  }, [signature]);
  if (erreurs.length === 0) return null;
  const n = erreurs.length;
  return (
    <div ref={ref} tabIndex={-1} className={cx('rp-recapitulatif', 'rp-focusable', className)} aria-labelledby={idTitre} role="group">
      <h2 id={idTitre} className="rp-recapitulatif__titre">
        {titre ?? `Le formulaire contient ${n} erreur${n > 1 ? 's' : ''}`}
      </h2>
      <ul className="rp-recapitulatif__liste">
        {erreurs.map((e) => (
          <li key={e.idChamp}>
            <a
              href={`#${e.idChamp}`}
              className="rp-recapitulatif__lien rp-focusable"
              onClick={(ev) => {
                const champ = document.getElementById(e.idChamp);
                if (champ) {
                  ev.preventDefault();
                  champ.focus();
                  champ.scrollIntoView?.({ block: 'center' });
                }
              }}
            >
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

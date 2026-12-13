import type { LucideIcon, LucideProps } from 'lucide-react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Info,
  LoaderCircle,
  Minus,
  Plus,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react';

/** Les 18 icônes de Repère, avec leur nom Figma (Icône/…) et le dessin Lucide correspondant. */
export const icones = {
  'chevron-bas': ChevronDown,
  'chevron-droite': ChevronRight,
  'chevron-gauche': ChevronLeft,
  'fleche-droite': ArrowRight,
  'fleche-gauche': ArrowLeft,
  'fleche-haut': ArrowUp,
  'fleche-bas': ArrowDown,
  tri: ArrowUpDown,
  coche: Check,
  fermer: X,
  plus: Plus,
  moins: Minus,
  recherche: Search,
  info: Info,
  succes: CircleCheck,
  avertissement: TriangleAlert,
  erreur: CircleX,
  chargement: LoaderCircle,
} satisfies Record<string, LucideIcon>;

export type NomIcone = keyof typeof icones;

export interface IconeProps extends Omit<LucideProps, 'ref' | 'size'> {
  nom: NomIcone;
  taille?: 'sm' | 'md' | 'lg';
  /**
   * Nom accessible. Sans lui, l'icône est décorative et masquée aux lecteurs d'écran :
   * c'est le cas le plus fréquent, le composant parent porte le sens.
   */
  libelle?: string;
}

/** Icône décorative par défaut (aria-hidden). Donner `libelle` quand elle porte seule le sens. */
export function Icone({ nom, taille = 'md', libelle, className, ...reste }: IconeProps) {
  const Dessin = icones[nom];
  const classes = ['rp-icone', `rp-icone--${taille}`, className].filter(Boolean).join(' ');
  return libelle ? (
    <Dessin role="img" aria-label={libelle} className={classes} strokeWidth={2} {...reste} />
  ) : (
    <Dessin aria-hidden="true" focusable="false" className={classes} strokeWidth={2} {...reste} />
  );
}

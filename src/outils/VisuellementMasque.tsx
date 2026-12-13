import type { HTMLAttributes } from 'react';

/** Texte lu par les lecteurs d'écran mais invisible à l'écran (jamais display: none). */
export function VisuellementMasque({ className, ...reste }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={['rp-visuellement-masque', className].filter(Boolean).join(' ')} {...reste} />;
}

/** Assemble des noms de classes en ignorant les valeurs vides. */
export function cx(...classes: unknown[]) {
  return classes.filter(Boolean).join(' ');
}

/** Assemble des identifiants pour aria-describedby, ou undefined s'il n'y en a aucun. */
export function ids(...valeurs: unknown[]) {
  const liste = valeurs.filter(Boolean).join(' ');
  return liste || undefined;
}

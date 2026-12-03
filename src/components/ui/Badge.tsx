import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Teintes d'un badge. Les quatre premieres sont les tokens semantiques (tailwind.config.js) ;
 * `neutral` est l'etat inactif ; `indigo` et `cyan` sont des teintes categorielles (maintenance,
 * lavage) sans signification d'etat.
 */
export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'indigo' | 'cyan';

// Chaines completes et statiques : Tailwind ne detecte pas les classes assemblees dynamiquement.
const TONES: Record<BadgeTone, { badge: string; dot: string }> = {
  success: {
    badge: 'bg-success-soft text-success-strong ring-success/20 dark:bg-success/10 dark:text-success-light dark:ring-success-light/30',
    dot: 'bg-success dark:bg-success-light',
  },
  warning: {
    badge: 'bg-warning-soft text-warning-strong ring-warning/20 dark:bg-warning/10 dark:text-warning-light dark:ring-warning-light/30',
    dot: 'bg-warning dark:bg-warning-light',
  },
  danger: {
    badge: 'bg-danger-soft text-danger-strong ring-danger/20 dark:bg-danger/10 dark:text-danger-light dark:ring-danger-light/30',
    dot: 'bg-danger dark:bg-danger-light',
  },
  info: {
    badge: 'bg-info-soft text-info-strong ring-info/20 dark:bg-info/10 dark:text-info-light dark:ring-info-light/30',
    dot: 'bg-info dark:bg-info-light',
  },
  neutral: {
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-400 dark:ring-slate-500/30',
    dot: 'bg-slate-500 dark:bg-slate-400',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-500/30',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
  },
  cyan: {
    badge: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/10 dark:text-cyan-400 dark:ring-cyan-500/30',
    dot: 'bg-cyan-600 dark:bg-cyan-400',
  },
};

interface BadgeProps {
  tone: BadgeTone;
  children: ReactNode;
  /** Point qui respire, pour un etat « en cours ». */
  live?: boolean;
  className?: string;
}

/**
 * Pastille de base : tous les badges de l'application (statuts, echeances, scores, categories)
 * s'appuient dessus, pour que la meme teinte ait le meme aspect partout.
 *
 * En theme sombre, le motif pastel s'inverse (fond teinte tres sombre, texte clair) : un badge
 * pastel y ressortirait comme un bloc trop lumineux.
 *
 * Le point `live` est un anneau CSS pur (keyframe pulse-ring, tailwind.config.js), pas une
 * animation Motion : un tableau peut en afficher des dizaines a la fois sans cout cote JavaScript.
 */
export function Badge({ tone, children, live = false, className }: BadgeProps) {
  const t = TONES[tone];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', t.badge, className)}>
      {live && (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className={cn('absolute inline-flex h-full w-full animate-pulse-ring rounded-full', t.dot)} />
          <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', t.dot)} />
        </span>
      )}
      {children}
    </span>
  );
}

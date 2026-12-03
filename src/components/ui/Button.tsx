import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 ease-out ' +
  'active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100';

// Chaines completes et statiques : Tailwind ne detecte pas les classes assemblees dynamiquement.
const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  ghost:
    'border border-surface-border bg-white/70 text-slate-700 backdrop-blur-sm hover:bg-slate-50 ' +
    'dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800',
  danger: 'bg-danger text-white hover:bg-danger-strong',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'px-4 py-2 text-sm',
  sm: 'px-3 py-1.5 text-xs',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Affiche un indicateur et desactive le bouton le temps d'une action en cours. */
  loading?: boolean;
  /** Icone placee avant le libelle. */
  icon?: ReactNode;
  /** Occupe toute la largeur de son conteneur (bouton de validation d'un formulaire). */
  fullWidth?: boolean;
}

/**
 * Bouton de l'application. `type="button"` par defaut : un bouton dans un formulaire ne le soumet
 * que s'il le demande explicitement (`type="submit"`).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, icon, fullWidth = false, type = 'button', disabled, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...rest}
    >
      {loading ? <Spinner className={variant === 'ghost' ? undefined : 'text-white'} /> : icon}
      {children}
    </button>
  );
});

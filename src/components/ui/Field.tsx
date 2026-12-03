import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/** Attributs a poser sur le champ pour le relier a son libelle, son aide et son erreur. */
export interface FieldControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
  invalid: boolean;
}

interface FieldProps {
  label: string;
  /** Message d'erreur de validation ; rend le champ invalide. */
  error?: string;
  /** Aide sous le champ, masquee tant qu'une erreur est affichee. */
  hint?: string;
  required?: boolean;
  className?: string;
  /** Le champ, ou une fonction qui recoit les attributs d'accessibilite a lui passer. */
  children: ReactNode | ((control: FieldControlProps) => ReactNode);
}

/**
 * Libelle + champ + erreur + aide. Avec une fonction en enfant, l'identifiant, `aria-invalid` et
 * `aria-describedby` sont relies automatiquement :
 *
 *   <Field label="Nom" error={errors.name?.message}>
 *     {(c) => <Input {...c} {...register('name')} />}
 *   </Field>
 */
export function Field({ label, error, hint, required, className, children }: FieldProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const help = error ?? hint;
  const control: FieldControlProps = {
    id,
    invalid: !!error,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': help ? helpId : undefined,
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {required && <span className="ml-0.5 text-danger dark:text-danger-light" aria-hidden="true">*</span>}
      </label>
      {typeof children === 'function' ? children(control) : children}
      {help && (
        <p
          id={helpId}
          role={error ? 'alert' : undefined}
          className={cn('mt-1 text-xs', error ? 'text-danger dark:text-danger-light' : 'text-slate-500 dark:text-slate-400')}
        >
          {help}
        </p>
      )}
    </div>
  );
}

const INVALID = 'border-danger focus:border-danger focus:ring-danger dark:border-danger-light';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/** Champ de saisie ; se branche tel quel sur `register` de react-hook-form (ref transmise). */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ invalid, className, ...rest }, ref) {
  return <input ref={ref} className={cn('input', invalid && INVALID, className)} {...rest} />;
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
  /** Premiere option vide (valeur ""), par exemple « Selectionner… ». */
  placeholder?: string;
}

/** Liste deroulante native ; les options se passent en enfants (`<option>`). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { invalid, placeholder, className, children, ...rest },
  ref,
) {
  return (
    <select ref={ref} className={cn('input', invalid && INVALID, className)} {...rest}>
      {placeholder != null && <option value="">{placeholder}</option>}
      {children}
    </select>
  );
});

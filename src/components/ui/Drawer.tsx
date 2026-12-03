import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { backdropFade, drawerSlide } from '@/lib/motion';
import { useDialogBehavior } from './useDialogBehavior';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Panneau elargi aux 3/4 de l'ecran (formulaires avec carte) ; plein ecran sur mobile. */
  wide?: boolean;
}

/**
 * Panneau lateral de detail, ouvert au clic sur une ligne de liste.
 * Reprend le pattern "liste + panneau" des maquettes, applique de
 * facon identique sur les camions, missions et alertes.
 *
 * Point important : le composant reste MONTE tant que l'animation de
 * sortie joue. La version precedente faisait un simple
 * "if (!open) return null", qui retire l'element du DOM avant que la
 * moindre transition n'ait la chance de s'executer — AnimatePresence
 * a justement pour role de retarder ce retrait jusqu'a la fin de
 * l'animation "exit".
 */
export function Drawer({ open, onClose, title, subtitle, children, wide = false }: DrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <DrawerShell onClose={onClose} title={title} subtitle={subtitle} wide={wide}>{children}</DrawerShell>
      )}
    </AnimatePresence>
  );
}

/** Contenu monte uniquement tant que le tiroir est ouvert : les effets de dialogue suivent son cycle de vie. */
function DrawerShell({ onClose, title, subtitle, children, wide }: Omit<DrawerProps, 'open'> & { wide: boolean }) {
  const { t } = useTranslation();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  useDialogBehavior(panel, onClose);

  return (
    <div className="fixed inset-0 z-[500] flex justify-end">
      <motion.div
        variants={backdropFade}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm dark:bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        variants={drawerSlide}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={`relative flex w-full flex-col bg-white/85 shadow-panel backdrop-blur-xl backdrop-saturate-150 focus:outline-none dark:bg-slate-900/85 ${wide ? 'max-w-none md:w-3/4' : 'max-w-md'}`}
      >
        <div className="flex items-start justify-between border-b border-surface-border px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="ml-3 shrink-0 rounded-lg p-2.5 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 sm:p-1.5"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </motion.div>
    </div>
  );
}

export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-surface-border py-2.5 text-sm dark:border-slate-800">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-medium text-slate-800 dark:text-slate-200">{value}</span>
    </div>
  );
}

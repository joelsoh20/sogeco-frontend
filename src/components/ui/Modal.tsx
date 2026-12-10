import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { backdropFade, popIn } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { useDialogBehavior } from './useDialogBehavior';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Phrase d'explication sous le titre (par exemple, ce que la confirmation va declencher). */
  description?: string;
  children?: ReactNode;
  /** Zone d'actions en bas, alignee a droite : en general un `Button` ghost et un `Button` principal. */
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Dialogue centre, pour une confirmation ou une saisie courte. Les formulaires et les fiches de
 * detail restent dans un `Drawer`.
 *
 * Meme comportement clavier et focus que `Drawer` : Echap ferme, Tab reste dans le dialogue, le
 * focus revient a l'element d'origine.
 */
export function Modal({ open, onClose, title, description, children, footer, size = 'sm' }: ModalProps) {
  return createPortal(
    <AnimatePresence>
      {open && <ModalShell onClose={onClose} title={title} description={description} footer={footer} size={size}>{children}</ModalShell>}
    </AnimatePresence>,
    document.body,
  );
}

/** Monte uniquement tant que la modale est ouverte : les effets de dialogue suivent son cycle de vie. */
function ModalShell({ onClose, title, description, children, footer, size }: Omit<ModalProps, 'open' | 'size'> & { size: 'sm' | 'md' | 'lg' }) {
  const { t } = useTranslation();
  const titleId = useId();
  const descId = useId();
  const panel = useRef<HTMLDivElement>(null);
  useDialogBehavior(panel, onClose);

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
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
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        variants={popIn}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={cn(
          'relative mt-[10px] flex max-h-[calc(90vh-10px)] w-full flex-col rounded-xl bg-white/90 shadow-panel backdrop-blur-xl backdrop-saturate-150 focus:outline-none dark:bg-slate-900/90',
          size === 'lg' ? 'max-w-2xl' : size === 'md' ? 'max-w-lg' : 'max-w-sm',
        )}
      >
        <div className="flex items-start justify-between gap-3 px-6 pt-5">
          <div className="min-w-0">
            <h2 id={titleId} className="font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
            {description && <p id={descId} className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="-mr-2 -mt-1 shrink-0 rounded-lg p-2.5 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 sm:p-1.5"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children && <div className="overflow-y-auto px-6 py-4">{children}</div>}
        {footer && <div className="flex flex-wrap justify-end gap-2 px-6 pb-5 pt-2">{footer}</div>}
        {!children && !footer && <div className="pb-5" />}
      </motion.div>
    </div>
  );
}

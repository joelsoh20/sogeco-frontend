import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, X, XCircle, Info } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import { toastSlide } from '@/lib/motion';
import { cn } from '@/lib/utils';

const STYLES = {
  success: { icon: CheckCircle2, className: 'border-success/30 bg-success-soft text-success-strong dark:border-success-light/30 dark:bg-success/10 dark:text-success-light' },
  error:   { icon: XCircle,      className: 'border-danger/30 bg-danger-soft text-danger-strong dark:border-danger-light/30 dark:bg-danger/10 dark:text-danger-light' },
  info:    { icon: Info,         className: 'border-accent/20 bg-accent-soft text-accent dark:border-accent/30 dark:bg-accent/10 dark:text-info-light' },
};

/**
 * Pile de notifications, montee une seule fois dans AppLayout.
 *
 * AnimatePresence gere l'animation de SORTIE — c'est le point que
 * l'ancien Drawer sans animation ratait : sans lui, un element retire
 * du DOM disparait instantanement, jamais en douceur.
 */
export function ToastStack() {
  const { t } = useTranslation();
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="pointer-events-none fixed right-6 top-6 z-[600] flex w-80 flex-col gap-2" aria-live="polite" aria-atomic="false">
      <AnimatePresence>
        {toasts.map((item) => {
          const style = STYLES[item.variant];
          const Icon = style.icon;
          return (
            <motion.div
              key={item.id}
              layout
              variants={toastSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              role={item.variant === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-panel',
                style.className,
              )}
            >
              <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p className="flex-1">{item.message}</p>
              <button type="button" onClick={() => dismiss(item.id)} aria-label={t('common.close')}
                className="shrink-0 p-1 opacity-60 hover:opacity-100">
                <X size={14} aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

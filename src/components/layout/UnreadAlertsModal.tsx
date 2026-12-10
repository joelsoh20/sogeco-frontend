import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { LoadingPanel } from '@/components/ui/Spinner';
import { AlertLevelBadge } from '@/components/ui/StatusBadge';
import { alertApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { formatAge } from '@/lib/utils';
import { popIn } from '@/lib/motion';
import { alertSourceRoute } from '@/lib/alertNavigation';
import type { Alert, AlertLevel } from '@/types/api';

interface UnreadAlertsModalProps {
  /** Affiche au survol de la cloche. */
  open: boolean;
  /** Appele apres navigation vers la source d'une alerte, pour refermer l'apercu. */
  onNavigate?: () => void;
}

const LEVELS: AlertLevel[] = ['CRITIQUE', 'IMPORTANT', 'MINEUR', 'INFORMATION'];

const LEVEL_STYLE: Record<AlertLevel, string> = {
  CRITIQUE: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  IMPORTANT: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  MINEUR: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  INFORMATION: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
};

/**
 * Apercu rapide, ancre sous la cloche, affiche au survol (pas au clic — le
 * clic emmene directement sur la page Alertes). Juste le nombre d'alertes
 * non lues par niveau de gravite puis la liste elle-meme, sans detail ni
 * action : le detail de chaque alerte et les actions (marquer comme lu...)
 * restent sur la page Alertes.
 *
 * Rendu en `absolute` ancre a son bouton declencheur, jamais en `fixed` :
 * un ancetre avec `backdrop-filter` (le `<header>` flou de la Topbar)
 * change le repere de positionnement des descendants `fixed`, ce qui
 * cassait l'ancienne version en boite de dialogue centree (voir Modal.tsx).
 */
export function UnreadAlertsModal({ open, onNavigate }: UnreadAlertsModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const goToSource = (alert: Alert) => {
    const route = alertSourceRoute(alert);
    if (route) {
      navigate(route);
      onNavigate?.();
    }
  };

  const list = useQuery({
    queryKey: ['alerts', 'unread-list'],
    queryFn: () => alertApi.unread(),
    enabled: open,
  });

  const alerts = list.data ?? [];
  const countByLevel = (level: AlertLevel) => alerts.filter((a) => a.level === level).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={popIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{ transformOrigin: 'top right' }}
          className="absolute right-0 top-full z-20 mt-2 w-80 rounded-lg border border-surface-border bg-white/90 p-3 shadow-panel backdrop-blur-lg dark:border-slate-700 dark:bg-slate-900/90"
        >
          <h3 className="mb-2 px-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('topbar.unreadTitle', { count: alerts.length })}
          </h3>

          {list.isLoading && <LoadingPanel />}
          {list.isError && <p className="px-1 text-sm text-red-600 dark:text-red-400">{errorMessage(list.error)}</p>}

          {!list.isLoading && !list.isError && alerts.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-1 py-4 text-center text-sm text-slate-500 dark:text-slate-400">
              <CheckCircle2 size={24} className="text-emerald-500" />
              {t('topbar.unreadEmpty')}
            </div>
          )}

          {!list.isLoading && !list.isError && alerts.length > 0 && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                {LEVELS.filter((level) => countByLevel(level) > 0).map((level) => (
                  <div key={level} className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium ${LEVEL_STYLE[level]}`}>
                    <span>{t(`status.alertLevel.${level}`)}</span>
                    <span className="tabular font-semibold">{countByLevel(level)}</span>
                  </div>
                ))}
              </div>

              <ul className="max-h-64 space-y-1 overflow-y-auto">
                {alerts.map((alert) => {
                  const clickable = alertSourceRoute(alert) !== null;
                  return (
                    <li key={alert.id}>
                      <button
                        type="button"
                        disabled={!clickable}
                        onClick={() => goToSource(alert)}
                        className="flex w-full items-center gap-2 rounded-lg border border-surface-border px-2.5 py-1.5 text-left text-xs transition-colors dark:border-slate-700 enabled:hover:border-accent enabled:hover:bg-accent-soft/60 dark:enabled:hover:bg-accent/10 disabled:cursor-default"
                      >
                        <AlertLevelBadge level={alert.level} />
                        <span className="min-w-0 flex-1 truncate text-slate-700 dark:text-slate-300">{alert.title}</span>
                        <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">{formatAge(alert.ageMinutes)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

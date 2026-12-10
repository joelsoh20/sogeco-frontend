import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { LoadingPanel } from '@/components/ui/Spinner';
import { alertApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import type { AlertLevel } from '@/types/api';

interface UnreadAlertsModalProps {
  open: boolean;
  onClose: () => void;
}

const LEVELS: AlertLevel[] = ['CRITIQUE', 'IMPORTANT', 'MINEUR', 'INFORMATION'];

const LEVEL_STYLE: Record<AlertLevel, string> = {
  CRITIQUE: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  IMPORTANT: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  MINEUR: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  INFORMATION: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
};

/**
 * Fenetre ouverte par la cloche : juste le nombre d'alertes non lues par
 * niveau de gravite, sans detail ni action — un simple aperçu rapide.
 * Le detail de chaque alerte et les actions (marquer comme lu...) restent
 * sur la page Alertes.
 */
export function UnreadAlertsModal({ open, onClose }: UnreadAlertsModalProps) {
  const { t } = useTranslation();

  const list = useQuery({
    queryKey: ['alerts', 'unread-list'],
    queryFn: () => alertApi.unread(),
    enabled: open,
  });

  const alerts = list.data ?? [];
  const countByLevel = (level: AlertLevel) => alerts.filter((a) => a.level === level).length;

  return (
    <Modal open={open} onClose={onClose} size="sm" title={t('topbar.unreadTitle', { count: alerts.length })}>
      {list.isLoading && <LoadingPanel />}
      {list.isError && <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(list.error)}</p>}

      {!list.isLoading && !list.isError && alerts.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          <CheckCircle2 size={28} className="text-emerald-500" />
          {t('topbar.unreadEmpty')}
        </div>
      )}

      {!list.isLoading && !list.isError && alerts.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {LEVELS.filter((level) => countByLevel(level) > 0).map((level) => (
            <div key={level} className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${LEVEL_STYLE[level]}`}>
              <span>{t(`status.alertLevel.${level}`)}</span>
              <span className="tabular font-semibold">{countByLevel(level)}</span>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

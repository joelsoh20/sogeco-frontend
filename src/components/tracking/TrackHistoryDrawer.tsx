import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { LoadingPanel } from '@/components/ui/Spinner';
import { trackingApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { toLocalDateString } from '@/lib/utils';
import { TrackReplay } from './TrackReplay';
import { WeekTrack } from './WeekTrack';
import { dayBounds } from './dayBounds';

interface TrackHistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  vehicleId: number;
  registrationNumber: string;
}

/** Lundi (AAAA-MM-JJ) de la semaine en cours, ou d'une semaine passee (weeksAgo). */
function mondayOf(weeksAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * weeksAgo);
  return toLocalDateString(d);
}

/** Jour (AAAA-MM-JJ) decale de `n` jours (negatif = passe). */
function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return toLocalDateString(new Date(y, m - 1, d + n));
}

function shortDate(day: string, locale: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Historique d'un camion pour une journee ou une semaine entiere. La journee est redessinee sur les routes (OpenRouteService) a la place des lignes
 * droites entre points GPS. Les trous de reception sont traces en pointille orange : le chemin y est estime.
 */
export function TrackHistoryDrawer({ open, onClose, vehicleId, registrationNumber }: TrackHistoryDrawerProps) {
  const { t, i18n } = useTranslation();
  const today = toLocalDateString(new Date());
  const [day, setDay] = useState(today);
  // Semaine affichee (son lundi) ; null = vue d'une seule journee.
  const [week, setWeek] = useState<string | null>(null);
  // Semaine d'ou l'on a ouvert un jour : permet de revenir a la vue semaine.
  const [cameFromWeek, setCameFromWeek] = useState<string | null>(null);
  const openDay = (d: string) => { setCameFromWeek(null); setWeek(null); setDay(d); };
  const openDayFromWeek = (d: string) => { setCameFromWeek(week); setWeek(null); setDay(d); };
  const openWeek = (monday: string) => { setCameFromWeek(null); setWeek(monday); };
  const thisMonday = mondayOf(0);

  const track = useQuery({
    queryKey: ['tracking', 'snapped-history', vehicleId, day],
    queryFn: () => {
      const { from, to } = dayBounds(day);
      return trackingApi.snappedHistory(vehicleId, from, to);
    },
    enabled: open && week === null,
    staleTime: 5 * 60 * 1000,
  });

  // Releves bruts du jour : heure, vitesse et contact pour la lecture, et trace « Points GPS ».
  const raw = useQuery({
    queryKey: ['tracking', 'history-raw', vehicleId, day],
    queryFn: () => {
      const { from, to } = dayBounds(day);
      return trackingApi.history(vehicleId, from, to);
    },
    enabled: open && week === null,
    staleTime: 5 * 60 * 1000,
  });

  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return toLocalDateString(d);
  })();
  const data = track.data;

  return (
    <Drawer open={open} onClose={onClose} wide title={t('trackHistory.title')} subtitle={registrationNumber}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="label">{t('trackHistory.day')}</label>
            <input type="date" max={today} className="input" value={week ? '' : day} onChange={(e) => e.target.value && openDay(e.target.value)} />
          </div>
          <button type="button" onClick={() => openDay(yesterday)}
            className={`btn-ghost py-1.5 text-xs ${!week && day === yesterday ? 'bg-accent/10 text-accent' : ''}`}>
            {t('trackHistory.yesterday')}
          </button>
          {[0, 1].map((weeksAgo) => (
            <button key={weeksAgo} type="button" onClick={() => openWeek(mondayOf(weeksAgo))}
              className={`btn-ghost py-1.5 text-xs ${week === mondayOf(weeksAgo) ? 'bg-accent/10 text-accent' : ''}`}>
              {t(weeksAgo === 0 ? 'trackHistory.thisWeek' : 'trackHistory.lastWeek')}
            </button>
          ))}
        </div>

        {week && (
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => openWeek(addDays(week, -7))} aria-label={t('trackHistory.prevWeek')}
              className="btn-ghost p-2"><ChevronLeft size={18} /></button>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t('trackHistory.weekRange', { from: shortDate(week, i18n.language), to: shortDate(addDays(week, 6), i18n.language) })}
            </p>
            <button type="button" onClick={() => openWeek(addDays(week, 7))} disabled={week >= thisMonday}
              aria-label={t('trackHistory.nextWeek')} className="btn-ghost p-2 disabled:opacity-30"><ChevronRight size={18} /></button>
          </div>
        )}

        {!week && cameFromWeek && (
          <button type="button" onClick={() => openWeek(cameFromWeek)}
            className="btn-ghost -ml-2 flex items-center gap-1.5 py-1.5 text-xs">
            <ArrowLeft size={14} />{t('trackHistory.backToWeek')}
          </button>
        )}

        {week && <WeekTrack key={week} vehicleId={vehicleId} monday={week} enabled={open} onOpenDay={openDayFromWeek} />}

        {!week && track.isLoading && <LoadingPanel />}
        {!week && track.isError && <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(track.error)}</p>}

        {!week && data && data.positionCount === 0 && (
          <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
            {t('trackHistory.noData')}
          </p>
        )}

        {!week && data && data.positionCount > 0 && (
          <>
            <TrackReplay track={data} points={raw.data?.points ?? []} />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-6 bg-blue-600" />{t('trackHistory.legendRoad')}</span>
              <span className="flex items-center gap-1.5"><span className="h-0 w-6 border-t-2 border-dashed border-amber-500" />{t('trackHistory.legendEstimated')}</span>
              <span className="flex items-center gap-1.5"><span className="h-0 w-6 border-t-2 border-dashed border-slate-400" />{t('trackHistory.legendRaw')}</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <p className="font-semibold tabular text-slate-800 dark:text-slate-200">{data.positionCount}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('trackHistory.points')}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <p className="font-semibold tabular text-slate-800 dark:text-slate-200">
                  {data.start && data.end ? `${formatTime(data.start.at)} → ${formatTime(data.end.at)}` : '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('trackHistory.period')}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <p className={`font-semibold tabular ${data.gapCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {data.gapCount}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('trackHistory.gaps')}</p>
              </div>
            </div>

            {!data.snappingAvailable && (
              <p className="text-xs text-amber-600 dark:text-amber-400">{t('trackHistory.snappingUnavailable')}</p>
            )}
            {data.gapCount > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('trackHistory.gapHint')}</p>
            )}
          </>
        )}
      </div>
    </Drawer>
  );
}

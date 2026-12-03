import { useEffect, useMemo, useRef } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import OlMap from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';
import { Circle as CircleStyle, Fill, Stroke, Style } from 'ol/style';
import { fromLonLat } from 'ol/proj';
import 'ol/ol.css';
import { LoadingPanel } from '@/components/ui/Spinner';
import { trackingApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { computeStops, distanceKm, formatClock } from '@/lib/replay';
import { formatNumber, toLocalDateString } from '@/lib/utils';
import { dayBounds } from './dayBounds';
import { CHART, DAY_COLORS } from '@/lib/chartColors';

/** Les jours de la semaine commencant le lundi `monday`, sans les jours a venir. */
function weekDays(monday: string): string[] {
  const [y, m, d] = monday.split('-').map(Number);
  const today = toLocalDateString(new Date());
  return Array.from({ length: 7 }, (_, i) => toLocalDateString(new Date(y, m - 1, d + i))).filter((day) => day <= today);
}

function dayLabel(day: string, locale: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'long', day: '2-digit', month: '2-digit' });
}

interface WeekTrackProps {
  vehicleId: number;
  monday: string;
  enabled: boolean;
  onOpenDay: (day: string) => void;
}

/**
 * Tous les trajets d'une semaine : une carte ou chaque jour a sa couleur, les totaux, et la liste
 * des jours ; un clic sur un jour ouvre son rejeu detaille.
 */
export function WeekTrack({ vehicleId, monday, enabled, onOpenDay }: WeekTrackProps) {
  const { t, i18n } = useTranslation();
  const days = weekDays(monday);

  // Memes cles que la vue « jour » : ouvrir un jour depuis la semaine ne recharge rien.
  const raws = useQueries({
    queries: days.map((day) => ({
      queryKey: ['tracking', 'history-raw', vehicleId, day],
      queryFn: () => {
        const { from, to } = dayBounds(day);
        return trackingApi.history(vehicleId, from, to);
      },
      enabled,
      staleTime: 5 * 60 * 1000,
    })),
  });
  const snapped = useQueries({
    queries: days.map((day, i) => ({
      queryKey: ['tracking', 'snapped-history', vehicleId, day],
      queryFn: () => {
        const { from, to } = dayBounds(day);
        return trackingApi.snappedHistory(vehicleId, from, to);
      },
      // Le routage n'est demande que pour les jours ou le camion a emis.
      enabled: enabled && (raws[i]?.data?.points.length ?? 0) > 1,
      staleTime: 5 * 60 * 1000,
    })),
  });

  const loading = raws.some((q) => q.isLoading);
  const failed = raws.find((q) => q.isError);
  const stamp = [...raws, ...snapped].map((q) => q.dataUpdatedAt).join('.');

  const summaries = useMemo(
    () => days.map((day, i) => {
      const points = raws[i]?.data?.points ?? [];
      return {
        day,
        color: DAY_COLORS[i],
        points,
        km: distanceKm(points),
        stops: computeStops(points).length,
        segments: snapped[i]?.data?.segments ?? null,
      };
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [monday, stamp],
  );
  const driven = summaries.filter((s) => s.points.length > 1);
  const totalKm = driven.reduce((sum, s) => sum + s.km, 0);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<OlMap | null>(null);
  const source = useRef(new VectorSource());

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new OlMap({
      target: containerRef.current,
      layers: [new TileLayer({ source: new OSM() }), new VectorLayer({ source: source.current })],
      view: new View({ center: fromLonLat([9.7679, 4.0511]), zoom: 12 }),
    });
    mapRef.current = map;
    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
    };
  }, [loading]);

  useEffect(() => {
    source.current.clear();
    for (const s of summaries) {
      if (s.points.length < 2) continue;
      // Trajet sur les routes des qu'il est calcule ; en attendant, d'un releve GPS au suivant.
      const lines = s.segments && s.segments.length > 0
        ? s.segments.map((seg) => ({ coords: seg.points, estimated: seg.kind !== 'SNAPPED' }))
        : [{ coords: s.points.map((p) => [p.latitude, p.longitude] as [number, number]), estimated: false }];
      for (const line of lines) {
        const f = new Feature(new LineString(line.coords.map(([lat, lng]) => fromLonLat([lng, lat]))));
        f.setStyle(new Style({ stroke: new Stroke({ color: s.color, width: 4, lineDash: line.estimated ? [8, 8] : undefined }) }));
        source.current.addFeature(f);
      }
      const last = s.points[s.points.length - 1];
      const end = new Feature(new Point(fromLonLat([last.longitude, last.latitude])));
      end.setStyle(new Style({
        image: new CircleStyle({ radius: 6, fill: new Fill({ color: s.color }), stroke: new Stroke({ color: CHART.white, width: 2 }) }),
      }));
      source.current.addFeature(end);
    }
    if (source.current.getFeatures().length > 0) {
      mapRef.current?.getView().fit(source.current.getExtent()!, { padding: [30, 30, 30, 30], maxZoom: 16 });
    }
  }, [summaries, loading]);

  if (loading) return <LoadingPanel />;
  if (failed) return <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(failed.error)}</p>;
  if (driven.length === 0) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
        {t('trackHistory.noDataWeek')}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div ref={containerRef} className="h-[24rem] w-full overflow-hidden rounded-xl border border-surface-border dark:border-slate-700" />

      <div className="grid grid-cols-2 gap-3 text-center text-sm">
        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
          <p className="font-semibold tabular text-slate-800 dark:text-slate-200">{driven.length}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('trackHistory.daysWithData')}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
          <p className="font-semibold tabular text-slate-800 dark:text-slate-200">{formatNumber(totalKm, 1)} km</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('trackHistory.weekDistance')}</p>
        </div>
      </div>

      <ul className="divide-y divide-surface-border text-sm dark:divide-slate-800">
        {summaries.map((s) => {
          const hasData = s.points.length > 1;
          return (
            <li key={s.day}>
              <button type="button" disabled={!hasData} onClick={() => onOpenDay(s.day)}
                className="flex w-full items-center gap-3 py-2 text-left enabled:hover:text-accent disabled:opacity-50">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: hasData ? s.color : CHART.offline }} />
                <span className="w-32 shrink-0 font-medium capitalize">{dayLabel(s.day, i18n.language)}</span>
                {hasData ? (
                  <span className="min-w-0 flex-1 text-slate-500 dark:text-slate-400">
                    {formatClock(new Date(s.points[0].at).getTime(), false)} → {formatClock(new Date(s.points[s.points.length - 1].at).getTime(), false)}
                    {' · '}{formatNumber(s.km, 1)} km · {t('trackHistory.stopCount', { count: s.stops })}
                  </span>
                ) : (
                  <span className="min-w-0 flex-1 text-slate-400">{t('trackHistory.noTrip')}</span>
                )}
                {hasData && <ChevronRight size={14} className="shrink-0 text-slate-400" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

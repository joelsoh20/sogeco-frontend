import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { PerformancePoint } from '@/types/driver-performance';
import { formatDate } from '@/lib/utils';
import { AXIS_TICK, CHART, GRID_STROKE } from '@/lib/chartColors';

/** Courbe d'evolution du score mensuel — vide si moins de deux points, une droite ne dit rien. */
export function PerformanceTrend({ points }: { points: PerformancePoint[] }) {
  const { t } = useTranslation();
  if (points.length < 2) {
    return (
      <p className="py-10 text-center text-sm text-slate-400">
        {t('performanceTrend.notEnoughHistory')}
      </p>
    );
  }

  const data = points.map((p) => ({ month: formatDate(p.periodMonth), score: p.score }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={GRID_STROKE} />
        <XAxis dataKey="month" tick={AXIS_TICK} />
        <YAxis domain={[0, 100]} tick={AXIS_TICK} />
        <Tooltip formatter={(value: number) => [`${value}/100`, t('performanceTrend.score')]} />
        <Line type="monotone" dataKey="score" stroke={CHART.accent} strokeWidth={2}
              dot={{ r: 3, fill: CHART.accent }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

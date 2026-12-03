import { useTranslation } from 'react-i18next';
import { Badge } from './Badge';
import type { BadgeTone } from './Badge';
import type { RatingClass } from '@/types/api';

const TONES: Record<RatingClass, BadgeTone> = {
  EXCELLENT: 'success',
  BON: 'info',
  MOYEN: 'warning',
  FAIBLE: 'danger',
};

/**
 * Score de performance sur 100.
 *
 * Un score absent n'est pas un zero : c'est le cas d'un chauffeur sans
 * aucune note saisie pour le mois, pour lequel le backend refuse
 * volontairement de calculer une moyenne (RG-9.8). Peut arriver en
 * null ou absent du JSON (Jackson omet les champs null cote backend),
 * d'ou le == plutot que === ci-dessous.
 */
export function ScoreBadge({ score, ratingClass }: { score: number | null | undefined; ratingClass: RatingClass }) {
  const { t } = useTranslation();
  if (score == null) {
    return <span className="text-xs text-slate-400 dark:text-slate-500">{t('status.ratingClass.insufficientActivity')}</span>;
  }

  return (
    <Badge tone={TONES[ratingClass]}>
      <span className="tabular">{Math.round(score)}/100</span>
      <span className="opacity-70">{t(`status.ratingClass.${ratingClass}`)}</span>
    </Badge>
  );
}

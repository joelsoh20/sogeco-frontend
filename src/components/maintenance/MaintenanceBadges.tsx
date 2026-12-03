import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import type { MaintenanceCategory, MaintenanceStatus } from '@/types/api';
import { CHART } from '@/lib/chartColors';

export const CATEGORIES: MaintenanceCategory[] = [
  'ENTRETIEN_PREVENTIF', 'REPARATION_MECANIQUE', 'PNEUMATIQUE', 'ELECTRICITE', 'LAVERIE', 'AUTRES',
];

export const STATUSES: MaintenanceStatus[] = ['PLANIFIEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'];

/** Meme palette que les autres graphiques de l'ecran (donut, coherente avec le badge). */
export const CATEGORY_COLORS: Record<MaintenanceCategory, string> = {
  ENTRETIEN_PREVENTIF: CHART.accent,
  REPARATION_MECANIQUE: CHART.positive,
  PNEUMATIQUE: CHART.warning,
  ELECTRICITE: CHART.negative,
  LAVERIE: CHART.cyan,
  AUTRES: CHART.neutral,
};

const CATEGORY_TONES: Record<MaintenanceCategory, BadgeTone> = {
  ENTRETIEN_PREVENTIF: 'info',
  REPARATION_MECANIQUE: 'success',
  PNEUMATIQUE: 'warning',
  ELECTRICITE: 'danger',
  LAVERIE: 'cyan',
  AUTRES: 'neutral',
};

const STATUS_TONES: Record<MaintenanceStatus, { tone: BadgeTone; live?: boolean }> = {
  PLANIFIEE: { tone: 'warning' },
  EN_COURS: { tone: 'info', live: true },
  TERMINEE: { tone: 'success' },
  ANNULEE: { tone: 'neutral' },
};

export function MaintenanceCategoryBadge({ category }: { category: MaintenanceCategory }) {
  const { t } = useTranslation();
  return <Badge tone={CATEGORY_TONES[category]}>{t(`status.maintenanceCategory.${category}`)}</Badge>;
}

export function MaintenanceStatusBadge({ status }: { status: MaintenanceStatus }) {
  const { t } = useTranslation();
  const { tone, live } = STATUS_TONES[status];
  return <Badge tone={tone} live={live}>{t(`status.maintenanceStatus.${status}`)}</Badge>;
}

/** Reparations qui exigent un camion declare en panne (RG-7.11). */
export const REPAIR_CATEGORIES: MaintenanceCategory[] = ['REPARATION_MECANIQUE', 'PNEUMATIQUE', 'ELECTRICITE'];

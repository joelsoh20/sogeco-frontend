import type { CostCategory } from '@/types/compliance';
import { CHART } from '@/lib/chartColors';

export const COST_CATEGORIES: CostCategory[] = [
  'CARBURANT', 'MAINTENANCE', 'LAVERIE', 'ASSURANCE', 'VISITE_TECHNIQUE', 'PEAGES', 'FRAIS_MISSION', 'AUTRES',
];

export const COST_CATEGORY_COLORS: Record<CostCategory, string> = {
  CARBURANT: CHART.accent,
  MAINTENANCE: CHART.positive,
  LAVERIE: CHART.cyan,
  ASSURANCE: CHART.violet,
  VISITE_TECHNIQUE: CHART.teal,
  PEAGES: CHART.negative,
  FRAIS_MISSION: CHART.orange,
  AUTRES: CHART.neutral,
};

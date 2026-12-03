import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import type { FuelLogStatus } from '@/types/api';

const TONES: Record<FuelLogStatus, BadgeTone> = {
  VALIDE: 'success',
  ANOMALIE: 'danger',
  ANNULE: 'neutral',
};

export function FuelLogStatusBadge({ status }: { status: FuelLogStatus }) {
  const { t } = useTranslation();
  return <Badge tone={TONES[status]}>{t(`status.fuelLogStatus.${status}`)}</Badge>;
}

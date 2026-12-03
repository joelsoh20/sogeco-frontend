import { useTranslation } from 'react-i18next';
import { Badge } from './Badge';
import type { BadgeTone } from './Badge';
import type { DocumentStatus } from '@/types/compliance';

const TONES: Record<DocumentStatus, BadgeTone> = {
  VALIDE: 'success',
  A_RENOUVELER: 'warning',
  EXPIRE: 'danger',
  SANS_ECHEANCE: 'neutral',
};

export function DeadlineBadge({ status }: { status: DocumentStatus }) {
  const { t } = useTranslation();
  return <Badge tone={TONES[status]}>{t(`status.documentStatus.${status}`)}</Badge>;
}

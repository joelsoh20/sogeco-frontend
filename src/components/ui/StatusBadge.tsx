import { useTranslation } from 'react-i18next';
import { Badge } from './Badge';
import type { BadgeTone } from './Badge';
import type { AlertLevel, MissionStatus, VehicleStatus } from '@/types/api';

/**
 * Pastilles de statut.
 *
 * Le code couleur est identique partout dans l'application : un camion vert sur la carte est
 * vert dans la liste. Une correspondance incoherente oblige l'utilisateur a reapprendre a chaque
 * ecran. Le rendu lui-meme (theme sombre, point « live ») vit dans `Badge`.
 *
 * EN_MISSION, EN_COURS et CRITIQUE portent un point qui respire.
 */

interface Tone { tone: BadgeTone; live?: boolean }

const VEHICLE_TONES: Record<VehicleStatus, Tone> = {
  DISPONIBLE:     { tone: 'success' },
  EN_MISSION:     { tone: 'info', live: true },
  EN_MAINTENANCE: { tone: 'indigo' },
  EN_PANNE:       { tone: 'danger' },
  HORS_SERVICE:   { tone: 'neutral' },
};

const MISSION_TONES: Record<MissionStatus, Tone> = {
  EN_ATTENTE: { tone: 'warning' },
  EN_COURS:   { tone: 'info', live: true },
  TERMINEE:   { tone: 'success' },
  ANNULEE:    { tone: 'neutral' },
};

const ALERT_TONES: Record<AlertLevel, Tone> = {
  CRITIQUE:    { tone: 'danger', live: true },
  IMPORTANT:   { tone: 'warning' },
  MINEUR:      { tone: 'neutral' },
  INFORMATION: { tone: 'info' },
};

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  const { t } = useTranslation();
  const { tone, live } = VEHICLE_TONES[status];
  return <Badge tone={tone} live={live}>{t(`status.vehicle.${status}`)}</Badge>;
}

export function MissionStatusBadge({ status }: { status: MissionStatus }) {
  const { t } = useTranslation();
  const { tone, live } = MISSION_TONES[status];
  return <Badge tone={tone} live={live}>{t(`status.mission.${status}`)}</Badge>;
}

export function AlertLevelBadge({ level }: { level: AlertLevel }) {
  const { t } = useTranslation();
  const { tone, live } = ALERT_TONES[level];
  return <Badge tone={tone} live={live}>{t(`status.alertLevel.${level}`)}</Badge>;
}

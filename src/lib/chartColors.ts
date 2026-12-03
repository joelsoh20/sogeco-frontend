import tailwindConfig from '../../tailwind.config.js';

/**
 * Couleurs des graphiques (Recharts) et des cartes (OpenLayers), au meme endroit.
 *
 * Ces bibliotheques dessinent en SVG ou en canvas et ne lisent pas les classes Tailwind : elles
 * recoivent des codes couleur. Plutot que de les recopier dans chaque fichier, ce module les lit
 * dans `tailwind.config.js` (jetons `status`, `accent`, `success`, `warning`, `danger`, `info`,
 * `surface` et `chart`). Changer une couleur de marque la change donc a la fois dans l'interface,
 * les graphiques et les cartes.
 */
const colors = tailwindConfig.theme.extend.colors;

/** Couleurs nommees par leur role, a utiliser dans les graphiques et les cartes. */
export const CHART = {
  accent: colors.accent.DEFAULT,
  /** Valeur positive, camion en mouvement. */
  positive: colors.status.moving,
  /** Attention, camion a l'arret. */
  warning: colors.warning.DEFAULT,
  idle: colors.status.idle,
  /** Valeur negative, alerte, panne. */
  negative: colors.status.alert,
  /** Reussite franche (point de depart d'un trajet). */
  success: colors.success.DEFAULT,
  danger: colors.danger.DEFAULT,
  info: colors.info.DEFAULT,
  infoStrong: colors.info.strong,
  maintenance: colors.status.maintenance,
  /** Hors ligne, donnee absente, valeur neutre. */
  offline: colors.status.offline,
  neutral: colors.chart.slate,
  violet: colors.chart.violet,
  cyan: colors.chart.cyan,
  pink: colors.chart.pink,
  lime: colors.chart.lime,
  teal: colors.chart.teal,
  orange: colors.chart.orange,
  bronze: colors.chart.bronze,
  /** Fond des points et des contours sur une carte. */
  white: colors.surface.DEFAULT,
  /** Texte sur fond clair. */
  ink: colors.chart.ink,
} as const;

/** Lignes de la grille d'un graphique. */
export const GRID_STROKE = colors.surface.border;

/** Etiquettes d'un axe : `<XAxis tick={AXIS_TICK} />`, ou `axisTick(10)` pour une autre taille. */
export function axisTick(fontSize = 11) {
  return { fontSize, fill: colors.chart.axis };
}
export const AXIS_TICK = axisTick();

/** Series d'un graphique en lignes ou en barres comparant plusieurs entites (villes, camions…). */
export const SERIES_PALETTE: string[] = [
  CHART.accent, CHART.warning, CHART.positive, CHART.negative, CHART.violet, CHART.cyan, CHART.pink, CHART.lime,
];

/** Parts d'un graphique en anneau. */
export const DONUT_PALETTE: string[] = [
  CHART.accent, CHART.positive, CHART.warning, CHART.negative, CHART.violet, CHART.neutral,
];

/** Une couleur par jour de la semaine, du lundi au dimanche (trajets superposes sur une carte). */
export const DAY_COLORS: string[] = [
  CHART.info, CHART.positive, CHART.orange, CHART.violet, CHART.negative, CHART.cyan, CHART.bronze,
];

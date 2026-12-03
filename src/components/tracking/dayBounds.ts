/** Debut et fin du jour choisi (AAAA-MM-JJ), en heure locale, en instants ISO pour le serveur. */
export function dayBounds(day: string): { from: string; to: string } {
  const [y, m, d] = day.split('-').map(Number);
  return {
    from: new Date(y, m - 1, d, 0, 0, 0).toISOString(),
    to: new Date(y, m - 1, d + 1, 0, 0, 0).toISOString(),
  };
}

/** Slide zero is the permanent priority photo; alternates use manifest offset + 1. */
export function nextHeroPhoto(active: number, alternateCount: number, failed: readonly number[], primaryIsGolden: boolean): number | null {
  const total = alternateCount + 1;
  for (let step = 1; step < total; step++) {
    const next = (active + step) % total;
    if (next === 0 || (!failed.includes(next) && !(primaryIsGolden && next === 1))) return next;
  }
  return null;
}

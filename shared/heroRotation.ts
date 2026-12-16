/** Keep the permanent priority photo first, then visit every alternate once. */
export function createHeroPhotoOrder(alternateCount: number, random: () => number = Math.random): number[] {
  const photos = Array.from({ length: alternateCount }, (_, offset) => offset + 1);
  for (let index = photos.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [photos[index], photos[other]] = [photos[other], photos[index]];
  }
  return [0, ...photos];
}

/** Slide zero is the permanent priority photo; alternates use manifest offset + 1. */
export function nextHeroPhoto(active: number, alternateCount: number, failed: readonly number[], primaryIsGolden: boolean, order: readonly number[] = Array.from({ length: alternateCount + 1 }, (_, index) => index)): number | null {
  const position = order.indexOf(active);
  for (let step = 1; step < order.length; step++) {
    const next = order[(position + step) % order.length];
    if (next === 0 || (!failed.includes(next) && !(primaryIsGolden && next === 1))) return next;
  }
  return null;
}

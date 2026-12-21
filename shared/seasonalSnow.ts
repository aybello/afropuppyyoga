/** Christmas 2026 decoration only. No routes, pricing or booking rules change. */
export const SNOW_START = Date.parse("2026-12-01T00:00:00-05:00");
export const SNOW_END = Date.parse("2027-01-06T00:00:00-05:00");
export const SNOW_PREFERENCE_KEY = "apy-christmas-2026-snow-paused";

const SNOW_ROUTES = new Set([
  "/", "/puppy-yoga-kitchener", "/puppy-yoga-hamilton", "/puppy-yoga-oakville",
  "/puppy-yoga-guelph", "/corporate-puppy-yoga", "/private-puppy-yoga-events",
  "/private-events/quote", "/partnerships", "/careers", "/loyalty", "/ethics",
]);

export function isSnowPublicRoute(path: string): boolean {
  return SNOW_ROUTES.has(path);
}

export function isSnowSeason(now: number): boolean {
  return now >= SNOW_START && now < SNOW_END;
}

// Stable variation avoids per-frame JavaScript, randomness and hydration drift.
// Mobile displays only the first twelve. Every particle stays inside a clipped layer.
export const SNOWFLAKES = Array.from({ length: 24 }, (_, index) => ({
  left: `${(index * 37 + 7) % 100}%`,
  size: `${10 + (index % 4) * 3}px`,
  duration: `${15 + (index % 7) * 2}s`,
  delay: `${-((index * 7) % 27)}s`,
  drift: `${index % 2 ? 24 : -24}px`,
}));

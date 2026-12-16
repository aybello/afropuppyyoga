import { describe, expect, it } from "vitest";
import { nextHeroPhoto } from "../shared/heroRotation";
import { EXTRA_HERO_PHOTOS } from "../client/src/components/heroPhotos";

describe("expanded homepage photo roster", () => {
  it("includes the two existing alternates and all 53 uploaded photos with unique public paths", () => {
    expect(EXTRA_HERO_PHOTOS).toHaveLength(55);
    expect(new Set(EXTRA_HERO_PHOTOS.map(photo => photo.src)).size).toBe(55);
    for (const photo of EXTRA_HERO_PHOTOS) {
      expect(photo.src).toMatch(/^\/manus-storage\/public\/.+\.webp$/);
      expect(photo.alt).toContain("AfroPuppyYoga");
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
      expect(Math.max(photo.width, photo.height)).toBeLessThanOrEqual(1250);
      if (photo.width > photo.height) expect(photo.fit).toBe("contain");
    }
  });

  it("traverses every photo in numeric order past nine and returns to primary", () => {
    let active = 0;
    const seen = [];
    for (let step = 0; step < 56; step++) {
      active = nextHeroPhoto(active, EXTRA_HERO_PHOTOS.length, [], false)!;
      seen.push(active);
    }
    expect(seen).toEqual([...Array.from({ length: 55 }, (_, offset) => offset + 1), 0]);
  });

  it("skips only failed alternates and the existing golden fallback duplicate", () => {
    expect(nextHeroPhoto(0, 55, [], true)).toBe(2);
    expect(nextHeroPhoto(0, 55, [1, 2, 3], false)).toBe(4);
    expect(nextHeroPhoto(9, 55, [10], false)).toBe(11);
    expect(nextHeroPhoto(55, 55, [], true)).toBe(0);
  });

  it("stops scanning when all alternates failed instead of repeatedly retrying them", () => {
    const failed = Array.from({ length: 55 }, (_, offset) => offset + 1);
    expect(nextHeroPhoto(0, 55, failed, false)).toBeNull();
    expect(nextHeroPhoto(20, 55, failed, false)).toBe(0);
    expect(nextHeroPhoto(0, 0, [], false)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { createHeroPhotoOrder, nextHeroPhoto } from "../shared/heroRotation";
import { EXTRA_HERO_PHOTOS } from "../client/src/components/heroPhotos";

describe("expanded homepage photo roster", () => {
  it("keeps the two existing alternates and 120 uploaded portraits, excluding landscapes and duplicates", () => {
    expect(EXTRA_HERO_PHOTOS).toHaveLength(122);
    expect(new Set(EXTRA_HERO_PHOTOS.map(photo => photo.src)).size).toBe(122);
    for (const filename of ["6524", "6502", "6499", "6453", "6463", "6434", "6435", "6429", "6375", "6585"]) {
      expect(EXTRA_HERO_PHOTOS.filter(photo => photo.src.includes(`img_${filename}-`))).toHaveLength(1);
    }
    expect(EXTRA_HERO_PHOTOS.filter(photo => photo.src.includes("img_3545-"))).toHaveLength(1);
    for (const photo of EXTRA_HERO_PHOTOS) {
      expect(photo.src).toMatch(/^\/manus-storage\/public\/.+\.webp$/);
      expect(photo.src).not.toMatch(/img_(?:4492|7225)-/);
      expect(photo.src).not.toContain("img_3545(1)");
      expect(photo.alt).toContain("AfroPuppyYoga");
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
      expect(Math.max(photo.width, photo.height)).toBeLessThanOrEqual(1250);
      expect(photo.width).toBeLessThanOrEqual(photo.height);
    }
  });

  it("traverses every photo in numeric order past nine and returns to primary", () => {
    let active = 0;
    const seen = [];
    for (let step = 0; step < EXTRA_HERO_PHOTOS.length + 1; step++) {
      active = nextHeroPhoto(active, EXTRA_HERO_PHOTOS.length, [], false)!;
      seen.push(active);
    }
    expect(seen).toEqual([...Array.from({ length: EXTRA_HERO_PHOTOS.length }, (_, offset) => offset + 1), 0]);
  });

  it("skips only failed alternates and the existing golden fallback duplicate", () => {
    const count = EXTRA_HERO_PHOTOS.length;
    expect(nextHeroPhoto(0, count, [], true)).toBe(2);
    expect(nextHeroPhoto(0, count, [1, 2, 3], false)).toBe(4);
    expect(nextHeroPhoto(9, count, [10], false)).toBe(11);
    expect(nextHeroPhoto(count, count, [], true)).toBe(0);
  });

  it("stops scanning when all alternates failed instead of repeatedly retrying them", () => {
    const count = EXTRA_HERO_PHOTOS.length;
    const failed = Array.from({ length: count }, (_, offset) => offset + 1);
    expect(nextHeroPhoto(0, count, failed, false)).toBeNull();
    expect(nextHeroPhoto(20, count, failed, false)).toBe(0);
    expect(nextHeroPhoto(0, 0, [], false)).toBeNull();
  });

  it("shuffles all alternates without omissions or repeats while preserving primary first", () => {
    const count = EXTRA_HERO_PHOTOS.length;
    const order = createHeroPhotoOrder(count, () => 0.25);
    expect(order[0]).toBe(0);
    expect(order).toHaveLength(count + 1);
    expect(new Set(order).size).toBe(count + 1);
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: count + 1 }, (_, index) => index));
    expect(order).not.toEqual(createHeroPhotoOrder(count, () => 0.75));
    let active = 0;
    const seen = [];
    for (let step = 0; step < count + 1; step++) {
      active = nextHeroPhoto(active, count, [], false, order)!;
      seen.push(active);
    }
    expect(seen).toEqual([...order.slice(1), 0]);
  });

  it("skips unavailable photos in the shuffled order without disturbing the rest", () => {
    const order = [0, 12, 4, 1, 10, 2];
    expect(nextHeroPhoto(0, 12, [12], false, order)).toBe(4);
    expect(nextHeroPhoto(4, 12, [], true, order)).toBe(10);
    expect(nextHeroPhoto(2, 12, [], false, order)).toBe(0);
    expect(createHeroPhotoOrder(0)).toEqual([0]);
  });
});

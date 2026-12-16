import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SITE_PHOTOS } from "../shared/sitePhotos";
import { EXTRA_HERO_PHOTOS } from "../client/src/components/heroPhotos";
import { ExperienceCards } from "../client/src/components/PrivateEventExperience";
import { getPublicSeoSnapshot } from "./seoRenderer";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("distinct authentic static marketing photos", () => {
  it("assigns a different optimized portrait to each static slot without copying the full hero roster", () => {
    const photos = Object.values(SITE_PHOTOS);
    expect(photos).toHaveLength(17);
    expect(new Set(photos.map(photo => photo.src)).size).toBe(photos.length);
    for (const photo of photos) {
      expect(photo.src).toMatch(/^\/manus-storage\/public\/apy-hero-.*\.webp$/);
      expect(photo.width).toBeLessThanOrEqual(photo.height);
      expect(photo.height).toBeLessThanOrEqual(1250);
      expect(photo.alt).toContain("AfroPuppyYoga");
      expect(photo.alt).not.toMatch(/Hamilton|Guelph|Oakville|birthday|corporate event|private event/i);
      expect(EXTRA_HERO_PHOTOS.some(hero => hero.src === photo.src)).toBe(true);
    }
    expect(source("shared/sitePhotos.ts")).not.toContain("import");
    expect(EXTRA_HERO_PHOTOS).toHaveLength(112);
  });

  it("renders different experience-card photos with real dimensions and no form changes", () => {
    const html = renderToStaticMarkup(createElement(ExperienceCards, { selected: "puppy_yoga", onChoose: () => {} }));
    expect(html).toContain(SITE_PHOTOS.quoteMovement.src);
    expect(html).toContain(SITE_PHOTOS.quoteLounge.src);
    expect(html).toContain('width="937" height="1250"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('href="#quote-form"');
    expect(html).not.toContain("apy_portrait_");
  });

  it("keeps the private-events hero's original wide frame instead of making the page taller", () => {
    const location = source("client/src/components/LocationPage.tsx");
    expect(location).toContain('config.heroPhoto ? "block w-full aspect-[1920/1072] object-cover" : "block w-full h-auto"');
    expect(location).toContain("width={heroPhoto?.width}");
    expect(location).toContain("height={heroPhoto?.height}");
    expect(location).toContain("width={photo.width} height={photo.height}");
    expect(source("client/src/pages/PrivatePuppyYogaEvents.tsx")).toContain("heroPhoto: SITE_PHOTOS.privateEvents");
  });

  it("keeps Guelph crawler social and visible images aligned with its new authentic portrait", () => {
    const html = getPublicSeoSnapshot("/puppy-yoga-guelph")!;
    expect(html).toContain(`content="https://afropuppyyoga.ca${SITE_PHOTOS.guelphHero.src}"`);
    expect(html).toContain(`src="${SITE_PHOTOS.guelphHero.src}"`);
    expect(source("client/src/pages/Guelph.tsx")).toContain("SITE_PHOTOS.guelphHero.src");
  });

  it("preserves unique verified city galleries and the permanent homepage primary", () => {
    expect(source("client/src/pages/Kitchener.tsx")).toContain("apy_kitchener_gallery_01_oct17_group_1855cea5.jpg");
    expect(source("client/src/pages/Hamilton.tsx")).toContain("apy_hamilton_01_7eb2d831.jpg");
    expect(source("client/src/pages/Oakville.tsx")).toContain("apy_oakville_01_53c61421.jpg");
    expect(source("shared/heroImage.ts")).toContain("AByzDGhoZeTLnWwe.webp");
  });
});

describe("guided movement experience wording", () => {
  it.each([
    "client/index.html", "client/src/components/LocationPage.tsx",
    "client/src/components/sections/Hero.tsx", "client/src/components/sections/Experience.tsx",
    "client/src/components/sections/FAQ.tsx", "client/src/pages/Careers.tsx",
    "client/src/pages/Corporate.tsx", "client/src/pages/Kitchener.tsx",
    "client/src/pages/Hamilton.tsx", "client/src/pages/Oakville.tsx",
    "client/src/pages/PrivatePuppyYogaEvents.tsx", "client/src/pages/PrivateEventQuote.tsx",
    "shared/privateEventExperience.ts", "shared/privateEventBudget.ts",
    "server/seoRenderer.ts", "server/chatbot-knowledge.ts", "server/privateEventQuote.ts",
    "server/routers/privateEvents.ts",
  ])("has no stale guided-yoga description in %s", file => {
    expect(source(file)).not.toMatch(/guided(?:[ -]+puppy)?[ -]+yoga/i);
    expect(source(file)).toMatch(/guided movement/i);
  });
});

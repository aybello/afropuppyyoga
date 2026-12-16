import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Hero from "../client/src/components/sections/Hero";
import { EXTRA_HERO_PHOTOS, HERO_FADE_DURATION, HERO_PHOTO_LOAD_TIMEOUT, HERO_ROTATION_INTERVAL } from "../client/src/components/HeroPhotoRotation";

it("keeps only the original priority photo in the first render without rotation controls", () => {
  const html = renderToStaticMarkup(createElement(Hero));
  expect(HERO_ROTATION_INTERVAL).toBe(2000);
  expect(HERO_FADE_DURATION).toBe(600);
  expect(html).toContain('data-hero-photo="0"');
  expect(EXTRA_HERO_PHOTOS).toHaveLength(112);
  expect(new Set(EXTRA_HERO_PHOTOS.map(photo => photo.src)).size).toBe(112);
  // IMG_3545(1).JPEG is an exact duplicate: only the original may be rostered,
  // regardless of how parentheses or spaces are encoded in an asset filename.
  expect(EXTRA_HERO_PHOTOS.filter(photo => /img_3545/i.test(decodeURIComponent(photo.src))).map(photo => photo.src)).toEqual([
    "/manus-storage/public/apy-hero-img_3545-241498a5b6_71e27aee.webp",
  ]);
  for (const photo of EXTRA_HERO_PHOTOS) expect(html).not.toContain(photo.src);
  expect(html).not.toMatch(/(?:Pause|Resume) (?:photos|photo rotation)/);
});

const url = process.env.HERO_BROWSER_URL;
const driver = process.env.HERO_PLAYWRIGHT_PATH;
const describeBrowser = url && driver ? describe : describe.skip;
const require = createRequire(import.meta.url);
let browser: any;

// Opt-in runtime tests use actual React and CSS. Only photos and external services
// are isolated: no database writes, customer submissions, pixels or notifications.
describeBrowser("homepage photo rotation runtime", () => {
  beforeAll(async () => {
    const { chromium } = require(driver!);
    browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
  });
  afterAll(async () => { await browser?.close(); });

  // Network fulfillment and decode settle on the real browser event loop, not by
  // fast-forwarding the virtual dwell/load timers. Only the one pending candidate
  // needs to be ready; active/previous images are not a preloaded collection.
  async function waitForAlternates(hero: any, expectedPending?: number) {
    await expect.poll(() => hero.evaluate((element: HTMLElement, expected: number | undefined) => {
      const pending = element.getAttribute("data-hero-pending");
      if (pending === null || !/^\d+$/.test(pending) || element.getAttribute("data-hero-ready") !== "true") return false;
      if (expected !== undefined && Number(pending) !== expected) return false;
      if (pending === "0") return true;
      const images = Array.from(element.querySelectorAll<HTMLImageElement>('img[fetchpriority="low"]'));
      return images.length <= 3 && images.every(image => image.complete && image.naturalWidth > 0);
    }, expectedPending)).toBe(true);
    await hero.page().waitForTimeout(50);
  }

  async function expectLayerBudget(hero: any, stable = false) {
    expect(await hero.locator('img[fetchpriority="low"]').count()).toBeLessThanOrEqual(stable ? 2 : 3);
    expect(await hero.locator('img[fetchpriority="high"]').count()).toBe(1);
  }

  async function setDocumentHidden(page: any, hidden: boolean) {
    await page.evaluate((value: boolean) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, value: value ? "hidden" : "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
    await page.waitForTimeout(50);
  }

  async function load(options: {
    reducedMotion?: boolean;
    failAlternates?: boolean;
    failFirstAlternate?: boolean;
    decodeFailureFirst?: boolean;
    delayAlternates?: boolean;
    delayFirstAlternate?: boolean;
    delayPrimary?: boolean;
    primaryFailure?: boolean;
    saveData?: boolean;
    randomSeed?: number;
  } = {}) {
    const context = await browser.newContext({ viewport: { width: 1366, height: 1100 }, reducedMotion: options.reducedMotion ? "reduce" : "no-preference", serviceWorkers: "block" });
    const page = await context.newPage();
    await page.clock.install();
    // Keep the safety tests' numeric order without exposing an application test
    // switch; seeded sessions exercise the production shuffle in the browser.
    await page.addInitScript((seed: number | undefined) => {
      if (seed === undefined) {
        Math.random = () => 0.99999999;
        return;
      }
      let state = seed >>> 0;
      Math.random = () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let value = Math.imul(state ^ (state >>> 15), state | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
      };
    }, options.randomSeed);
    if (options.saveData) await page.addInitScript(() => { Object.defineProperty(navigator, "connection", { value: Object.assign(new EventTarget(), { saveData: true }) }); });
    if (options.decodeFailureFirst) await page.addInitScript((firstSource: string) => {
      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = function () {
        return new URL(this.currentSrc || this.src, location.href).pathname === firstSource
          ? Promise.reject(new DOMException("Injected alternate decode failure", "EncodingError"))
          : decode.call(this);
      };
    }, new URL(EXTRA_HERO_PHOTOS[0].src, url!).pathname);
    const image = readFileSync(new URL("../client/public/favicon-32x32.png", import.meta.url));
    const alternatePaths = new Set(EXTRA_HERO_PHOTOS.map(photo => new URL(photo.src, url!).pathname));
    const firstAlternate = new URL(EXTRA_HERO_PHOTOS[0].src, url!).pathname;
    const alternateRequests: string[] = [];
    const imageRequests: string[] = [];
    let primaryFailure = !!options.primaryFailure;
    let releaseAlternates: () => void = () => {};
    let releasePrimary: () => void = () => {};
    const alternateGate = new Promise<void>(resolve => { releaseAlternates = resolve; });
    const primaryGate = new Promise<void>(resolve => { releasePrimary = resolve; });
    await page.route("**/*", async (route: any) => {
      const request = route.request();
      const target = new URL(request.url());
      if (target.pathname.startsWith("/api/")) return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
      if (request.resourceType() === "image") {
        imageRequests.push(target.pathname);
        const extra = alternatePaths.has(target.pathname);
        const first = extra && target.pathname === firstAlternate;
        const primary = !extra && /AByzDGho|zstgfhkhg|tkTWwpxw|apy_portrait_/.test(request.url());
        if (extra) alternateRequests.push(target.pathname);
        if (extra && (options.delayAlternates || (first && options.delayFirstAlternate))) await alternateGate;
        if (primary && options.delayPrimary) await primaryGate;
        if ((extra && options.failAlternates) || (first && options.failFirstAlternate) || (primary && primaryFailure)) return route.abort();
        return route.fulfill({ status: 200, contentType: "image/png", body: image });
      }
      if (target.origin !== new URL(url!).origin || !["GET", "HEAD"].includes(request.method())) return route.abort();
      return route.continue();
    });
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const hero = page.locator('[data-hero-photo]');
    await hero.waitFor({ state: "visible" });
    await hero.hover();
    if (!options.reducedMotion && !options.saveData && !options.failAlternates && !options.failFirstAlternate && !options.decodeFailureFirst && !options.delayAlternates && !options.delayFirstAlternate && !options.delayPrimary && !options.primaryFailure) {
      await waitForAlternates(hero, options.randomSeed === undefined ? 1 : undefined);
    }
    // Pause the test clock while hovered, then leave to start a known fresh dwell.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await page.mouse.move(0, 0);
    await page.waitForTimeout(50);
    return { context, page, hero, alternateRequests, imageRequests, releaseAlternates, releasePrimary, recoverPrimary: () => { primaryFailure = false; } };
  }

  async function expectNoRotationControl(page: any) {
    expect(await page.getByRole("button", { name: /(?:pause|resume).*(?:photo|rotation)/i, includeHidden: true }).count()).toBe(0);
    expect(await page.locator('[data-hero-photo]').getByRole("button").count()).toBe(0);
  }

  async function bookingActions(page: any) {
    const result = [];
    for (const name of ["Book a Class", "Memberships", "Private Events", "Gift Cards"]) {
      const action = page.locator("#home").getByRole("link", { name, exact: name !== "Book a Class" });
      expect(await action.isVisible()).toBe(true);
      result.push({ name, href: await action.getAttribute("href"), target: await action.getAttribute("target"), rel: await action.getAttribute("rel"), bounds: await action.boundingBox() });
    }
    return result;
  }

  it(`holds for two seconds, soft-fades numerically through all ${EXTRA_HERO_PHOTOS.length + 1} photos and wraps without changing booking actions`, async () => {
    const { context, page, hero, alternateRequests, imageRequests } = await load();
    try {
      const actions = await bookingActions(page);
      expect(actions.map(({ name, href, target }) => ({ name, href, target }))).toEqual([
        { name: "Book a Class", href: "https://lu.ma/afropuppyyoga", target: "_blank" },
        { name: "Memberships", href: "/#memberships", target: null },
        { name: "Private Events", href: "/private-events/quote", target: null },
        { name: "Gift Cards", href: "https://luma.com/15iajebr", target: "_blank" },
      ]);
      expect(alternateRequests).toEqual([EXTRA_HERO_PHOTOS[0].src]);
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(1);
      await expectNoRotationControl(page);
      const total = EXTRA_HERO_PHOTOS.length + 1;
      expect(total).toBe(113);
      const visited: number[] = [];
      for (let before = 0; before < total; before++) {
        const after = (before + 1) % total;
        await waitForAlternates(hero, after);
        await expectLayerBudget(hero);
        // First clear any previous fade, then complete the same two-second dwell.
        await page.clock.runFor(HERO_FADE_DURATION);
        await expectLayerBudget(hero, true);
        if (before > 0) expect(await hero.locator('img[fetchpriority="low"]').evaluateAll((images: HTMLElement[]) => images.every(image => getComputedStyle(image).transitionDuration === "0.6s"))).toBe(true);
        await page.clock.runFor(1900 - HERO_FADE_DURATION);
        expect(await hero.getAttribute("data-hero-photo")).toBe(String(before));
        await page.clock.runFor(100);
        expect(await hero.getAttribute("data-hero-photo")).toBe(String(after));
        visited.push(Number(await hero.getAttribute("data-hero-photo")));
        await expectLayerBudget(hero);
      }
      await page.clock.runFor(HERO_FADE_DURATION);
      await waitForAlternates(hero, 1);
      await expectLayerBudget(hero, true);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(visited).toEqual([...Array.from({ length: EXTRA_HERO_PHOTOS.length }, (_, index) => index + 1), 0]);
      expect(new Set(visited).size).toBe(113);
      expect(new Set(alternateRequests).size).toBe(EXTRA_HERO_PHOTOS.length);
      expect([...new Set(alternateRequests)]).toEqual(EXTRA_HERO_PHOTOS.map(photo => photo.src));
      // All eight newly added portraits must be requested during the full cycle.
      expect(alternateRequests).toEqual(expect.arrayContaining([
        "/manus-storage/public/apy-hero-img_3058-cc547cd1f2_d236baa6.webp",
        "/manus-storage/public/apy-hero-img_3076-c907f9ff0d_edb53c1a.webp",
        "/manus-storage/public/apy-hero-img_3081-bce5e346e9_05f1ce22.webp",
        "/manus-storage/public/apy-hero-img_3167-bf2cec1a7d_b648396c.webp",
        "/manus-storage/public/apy-hero-img_3185-8a1786de19_36e4517c.webp",
        "/manus-storage/public/apy-hero-img_3211-c4210228d4_b3b99c2e.webp",
        "/manus-storage/public/apy-hero-img_3242-2034e899d5_438a415d.webp",
        "/manus-storage/public/apy-hero-img_3289-1cef1d83b4_2667f6d8.webp",
      ]));
      expect([...new Set(imageRequests)].filter(path => /img_3545/i.test(decodeURIComponent(path)))).toEqual([
        "/manus-storage/public/apy-hero-img_3545-241498a5b6_71e27aee.webp",
      ]);
      expect(imageRequests).not.toContain("/manus-storage/public/apy-hero-img_4492-5876977962_222f673a.webp");
      expect(imageRequests).not.toContain("/manus-storage/public/apy-hero-img_7225-fa16d071a9_c0594e64.webp");
      expect(await bookingActions(page)).toEqual(actions);
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 90_000);

  it("randomizes independent sessions without repeating photos or preloading the collection", async () => {
    const sessions: Awaited<ReturnType<typeof load>>[] = [];
    try {
      for (const randomSeed of [1, 2]) sessions.push(await load({ randomSeed }));
      const firstPending = await Promise.all(sessions.map(({ hero }) => hero.getAttribute("data-hero-pending")));
      expect(firstPending[0]).not.toBe(firstPending[1]);

      for (const { page, hero, alternateRequests } of sessions) {
        expect(await hero.getAttribute("data-hero-photo")).toBe("0");
        const initialPending = Number(await hero.getAttribute("data-hero-pending"));
        expect(initialPending).toBeGreaterThan(0);
        expect(initialPending).toBeLessThanOrEqual(EXTRA_HERO_PHOTOS.length);
        expect(alternateRequests).toEqual([EXTRA_HERO_PHOTOS[initialPending - 1].src]);
        expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(1);
        const seen = new Set([0]);
        for (let transition = 0; transition < 6; transition++) {
          await waitForAlternates(hero);
          const pending = Number(await hero.getAttribute("data-hero-pending"));
          expect(pending).toBeGreaterThan(0);
          expect(pending).toBeLessThanOrEqual(EXTRA_HERO_PHOTOS.length);
          expect(seen.has(pending)).toBe(false);
          await page.clock.runFor(HERO_ROTATION_INTERVAL);
          expect(await hero.getAttribute("data-hero-photo")).toBe(String(pending));
          seen.add(pending);
          await expectLayerBudget(hero);
        }
        expect(seen.size).toBe(7);
        await page.clock.runFor(HERO_FADE_DURATION);
        await waitForAlternates(hero);
        await expectLayerBudget(hero, true);
        await expectNoRotationControl(page);
      }
    } finally { await Promise.all(sessions.map(({ context }) => context.close())); }
  }, 30_000);

  it("pauses on hover and focus, then resumes with a fresh two-second dwell", async () => {
    const { context, page, hero } = await load();
    try {
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await waitForAlternates(hero, 2);
      await hero.hover();
      await page.waitForTimeout(50);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.mouse.move(0, 0);
      // Exercise the real focus gate without adding a visible control or tab stop.
      await hero.evaluate((element: HTMLElement) => { element.tabIndex = -1; element.focus(); });
      await page.waitForTimeout(50);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await hero.evaluate((element: HTMLElement) => { element.blur(); element.removeAttribute("tabindex"); });
      await page.waitForTimeout(50);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 30_000);

  it("pauses for hidden documents and offscreen photos, then resumes with a fresh two-second dwell", async () => {
    const { context, page, hero, alternateRequests } = await load();
    try {
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await waitForAlternates(hero, 2);
      await setDocumentHidden(page, true);
      const hiddenRequests = alternateRequests.length;
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      expect(alternateRequests).toHaveLength(hiddenRequests);
      await setDocumentHidden(page, false);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await waitForAlternates(hero, 3);
      await page.evaluate(() => window.scrollTo({ top: 1800, behavior: "instant" }));
      await page.waitForTimeout(100);
      const offscreenRequests = alternateRequests.length;
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      expect(alternateRequests).toHaveLength(offscreenRequests);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(100);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("3");
    } finally { await context.close(); }
  }, 30_000);

  for (const preference of ["reducedMotion", "saveData"] as const) it(`keeps the first photo static with ${preference}`, async () => {
    const { context, page, hero, alternateRequests } = await load({ [preference]: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator("img").count()).toBe(1);
      expect(alternateRequests).toEqual([]);
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 30_000);

  it("retains the first photo if alternate photos fail", async () => {
    const { context, page, hero } = await load({ failAlternates: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator('img[fetchpriority="high"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 30_000);

  it("restores the static first photo when reduced motion or data saving is enabled mid-rotation", async () => {
    const { context, page, hero } = await load();
    try {
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect.poll(() => hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(0);
      await page.clock.runFor(11000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await waitForAlternates(hero, 1);
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.evaluate(() => {
        const connection = (navigator as Navigator & { connection: EventTarget & { saveData: boolean } }).connection;
        Object.defineProperty(connection, "saveData", { configurable: true, value: true });
        connection.dispatchEvent(new Event("change"));
      });
      await expect.poll(() => hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(11000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(0);
      expect(await hero.locator('img[fetchpriority="low"]').evaluateAll((images: HTMLElement[]) => images.every(image => getComputedStyle(image).transitionDuration === "0s"))).toBe(true);
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 30_000);

  it("does not request alternates until the priority first photo loads", async () => {
    const { context, page, hero, alternateRequests, releasePrimary } = await load({ delayPrimary: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(0);
      expect(alternateRequests).toEqual([]);
      releasePrimary();
      await waitForAlternates(hero, 1);
      expect(alternateRequests).toHaveLength(1);
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
    } finally { releasePrimary(); await context.close(); }
  }, 30_000);

  it("never advances while loading and requests only one candidate before the first advance", async () => {
    const { context, page, hero, alternateRequests, releaseAlternates } = await load({ delayAlternates: true });
    try {
      await expect.poll(() => alternateRequests.length).toBe(1);
      await page.clock.runFor(4000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.getAttribute("data-hero-pending")).toBe("1");
      expect(await hero.getAttribute("data-hero-ready")).toBe("false");
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(1);
      expect(alternateRequests).toHaveLength(1);
      releaseAlternates();
      await waitForAlternates(hero, 1);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(alternateRequests).toHaveLength(1);
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await waitForAlternates(hero, 2);
      expect(alternateRequests).toHaveLength(2);
    } finally { releaseAlternates(); await context.close(); }
  }, 30_000);

  for (const failure of ["failFirstAlternate", "decodeFailureFirst"] as const) it(`skips a candidate after ${failure} with a paced retry and a fresh dwell`, async () => {
    const { context, page, hero, alternateRequests, releaseAlternates } = await load({ [failure]: true, delayFirstAlternate: true });
    try {
      await expect.poll(() => alternateRequests.length).toBe(1);
      releaseAlternates();
      await expect.poll(() => hero.getAttribute("data-hero-pending")).toBe(null);
      expect(await hero.getAttribute("data-hero-ready")).toBe("false");
      await page.clock.runFor(1900);
      expect(alternateRequests).toHaveLength(1);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(100);
      await waitForAlternates(hero, 2);
      expect(alternateRequests).toEqual([EXTRA_HERO_PHOTOS[0].src, EXTRA_HERO_PHOTOS[1].src]);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await expectLayerBudget(hero);
      await expectNoRotationControl(page);
    } finally { releaseAlternates(); await context.close(); }
  }, 30_000);

  it(`paces all ${EXTRA_HERO_PHOTOS.length} failed candidates instead of bursting requests, then stops after the collection is exhausted`, async () => {
    const { context, page, hero, alternateRequests, releaseAlternates } = await load({ failAlternates: true, delayFirstAlternate: true });
    try {
      await expect.poll(() => alternateRequests.length).toBe(1);
      releaseAlternates();
      await expect.poll(() => hero.getAttribute("data-hero-pending")).toBe(null);
      for (let failed = 1; failed < EXTRA_HERO_PHOTOS.length; failed++) {
        await page.clock.runFor(1900);
        expect(alternateRequests).toHaveLength(failed);
        await page.clock.runFor(100);
        await expect.poll(() => alternateRequests.length).toBe(failed + 1);
        await expect.poll(() => hero.getAttribute("data-hero-pending")).toBe(null);
        expect(await hero.getAttribute("data-hero-photo")).toBe("0");
        await expectLayerBudget(hero, true);
      }
      await page.clock.runFor(60000);
      expect(alternateRequests).toEqual(EXTRA_HERO_PHOTOS.map(photo => photo.src));
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(0);
      await expectNoRotationControl(page);
    } finally { releaseAlternates(); await context.close(); }
  }, 90_000);

  it("suspends stalled-candidate timeouts and new requests while hidden, then skips the timeout safely", async () => {
    const { context, page, hero, alternateRequests, releaseAlternates } = await load({ delayFirstAlternate: true });
    try {
      await expect.poll(() => alternateRequests.length).toBe(1);
      await setDocumentHidden(page, true);
      await page.clock.runFor(HERO_PHOTO_LOAD_TIMEOUT * 2);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.getAttribute("data-hero-pending")).toBe("1");
      expect(alternateRequests).toHaveLength(1);
      await setDocumentHidden(page, false);
      await page.clock.runFor(HERO_PHOTO_LOAD_TIMEOUT - 1);
      expect(await hero.getAttribute("data-hero-pending")).toBe("1");
      expect(alternateRequests).toHaveLength(1);
      await page.clock.runFor(1);
      await expect.poll(() => hero.getAttribute("data-hero-pending")).toBe(null);
      await page.clock.runFor(1900);
      expect(alternateRequests).toHaveLength(1);
      await page.clock.runFor(100);
      await waitForAlternates(hero, 2);
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      releaseAlternates();
      await waitForAlternates(hero, 3);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      expect(await hero.locator(`img[src="${EXTRA_HERO_PHOTOS[0].src}"]`).count()).toBe(0);
      await expectLayerBudget(hero);
    } finally { releaseAlternates(); await context.close(); }
  }, 30_000);

  it("preserves terminal first-photo Retry without requesting alternates until recovery succeeds", async () => {
    const { context, page, hero, alternateRequests, recoverPrimary } = await load({ primaryFailure: true });
    try {
      const retry = page.getByRole("button", { name: "Retry photo", exact: true });
      await retry.waitFor();
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(0);
      expect(alternateRequests).toEqual([]);
      expect(await page.locator("html").getAttribute("class")).not.toContain("home-pending");
      recoverPrimary();
      await retry.click();
      await page.mouse.move(0, 0);
      await page.locator("h1").click();
      await waitForAlternates(hero, 1);
      expect(await retry.count()).toBe(0);
      expect(await hero.locator('img[fetchpriority="high"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 30_000);
});

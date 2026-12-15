import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Hero from "../client/src/components/sections/Hero";
import { EXTRA_HERO_PHOTOS, HERO_FADE_DURATION, HERO_ROTATION_INTERVAL } from "../client/src/components/HeroPhotoRotation";

it("keeps only the original priority photo in the first render without rotation controls", () => {
  const html = renderToStaticMarkup(createElement(Hero));
  expect(HERO_ROTATION_INTERVAL).toBe(2000);
  expect(HERO_FADE_DURATION).toBe(600);
  expect(html).toContain('data-hero-photo="0"');
  expect(EXTRA_HERO_PHOTOS).toHaveLength(2);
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

  async function waitForAlternates(hero: any) {
    await expect.poll(() => hero.locator('img[fetchpriority="low"]').evaluateAll((images: HTMLImageElement[]) =>
      images.length === 2 && images.every(image => image.complete && image.naturalWidth > 0),
    )).toBe(true);
    await hero.locator('img[fetchpriority="low"]').evaluateAll((images: HTMLImageElement[]) => Promise.all(images.map(image => image.decode())));
    await hero.page().waitForTimeout(50);
  }

  async function load(options: { reducedMotion?: boolean; failAlternates?: boolean; delayAlternates?: boolean; delayPrimary?: boolean; primaryFailure?: boolean; saveData?: boolean } = {}) {
    const context = await browser.newContext({ viewport: { width: 1366, height: 1100 }, reducedMotion: options.reducedMotion ? "reduce" : "no-preference", serviceWorkers: "block" });
    const page = await context.newPage();
    await page.clock.install();
    if (options.saveData) await page.addInitScript(() => { Object.defineProperty(navigator, "connection", { value: Object.assign(new EventTarget(), { saveData: true }) }); });
    const image = readFileSync(new URL("../client/public/favicon-32x32.png", import.meta.url));
    const alternateRequests: string[] = [];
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
        const extra = EXTRA_HERO_PHOTOS.some(photo => target.pathname === photo.src);
        const primary = !extra && /AByzDGho|zstgfhkhg|tkTWwpxw|apy_portrait_/.test(request.url());
        if (extra) alternateRequests.push(target.pathname);
        if (extra && options.delayAlternates) await alternateGate;
        if (primary && options.delayPrimary) await primaryGate;
        if ((extra && options.failAlternates) || (primary && primaryFailure)) return route.abort();
        return route.fulfill({ status: 200, contentType: "image/png", body: image });
      }
      if (target.origin !== new URL(url!).origin || !["GET", "HEAD"].includes(request.method())) return route.abort();
      return route.continue();
    });
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const hero = page.locator('[data-hero-photo]');
    await hero.waitFor({ state: "visible" });
    await hero.hover();
    if (!options.reducedMotion && !options.saveData && !options.failAlternates && !options.delayAlternates && !options.delayPrimary && !options.primaryFailure) {
      await waitForAlternates(hero);
    }
    // Pause the test clock while hovered, then leave to start a known fresh dwell.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await page.mouse.move(0, 0);
    await page.waitForTimeout(50);
    return { context, page, hero, alternateRequests, releaseAlternates, releasePrimary, recoverPrimary: () => { primaryFailure = false; } };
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

  it("holds for two seconds, soft-fades through three photos and loops without changing any booking action", async () => {
    const { context, page, hero } = await load();
    try {
      const actions = await bookingActions(page);
      expect(actions.map(({ name, href, target }) => ({ name, href, target }))).toEqual([
        { name: "Book a Class", href: "https://lu.ma/afropuppyyoga", target: "_blank" },
        { name: "Memberships", href: "/#memberships", target: null },
        { name: "Private Events", href: "/private-events/quote", target: null },
        { name: "Gift Cards", href: "https://luma.com/15iajebr", target: "_blank" },
      ]);
      await expectNoRotationControl(page);
      for (const [before, after] of [["0", "1"], ["1", "2"], ["2", "0"]]) {
        await page.clock.runFor(1900);
        expect(await hero.getAttribute("data-hero-photo")).toBe(before);
        await page.clock.runFor(100);
        expect(await hero.getAttribute("data-hero-photo")).toBe(after);
        await expectNoRotationControl(page);
      }
      expect(await hero.locator('img[src*="apy-hero-golden_"]').evaluate((img: HTMLElement) => getComputedStyle(img).transitionDuration)).toBe("0.6s");
      expect(await bookingActions(page)).toEqual(actions);
      expect(await hero.locator('img[fetchpriority="high"]').count()).toBe(1);
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(2);
    } finally { await context.close(); }
  }, 30_000);

  it("pauses on hover and focus, then resumes with a fresh two-second dwell", async () => {
    const { context, page, hero } = await load();
    try {
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await hero.hover();
      await page.waitForTimeout(50);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.mouse.move(0, 0);
      // The control-free group is focused programmatically to exercise its real
      // React focus gate without adding a visible control or a keyboard tab stop.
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
    const { context, page, hero } = await load();
    try {
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
      await page.waitForTimeout(50);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" }); document.dispatchEvent(new Event("visibilitychange")); });
      await page.waitForTimeout(50);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await page.evaluate(() => window.scrollTo({ top: 1800, behavior: "instant" }));
      await page.waitForTimeout(100);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(100);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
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
      await page.clock.runFor(11000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.waitForTimeout(50);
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
      await waitForAlternates(hero);
      await page.clock.runFor(2000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
    } finally { releasePrimary(); await context.close(); }
  }, 30_000);

  it("never advances to an alternate while it is still loading", async () => {
    const { context, page, hero, releaseAlternates } = await load({ delayAlternates: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      releaseAlternates();
      await waitForAlternates(hero);
      await page.clock.runFor(1900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(100);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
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
      await waitForAlternates(hero);
      expect(await retry.count()).toBe(0);
      expect(await hero.locator('img[fetchpriority="high"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      await expectNoRotationControl(page);
    } finally { await context.close(); }
  }, 30_000);
});

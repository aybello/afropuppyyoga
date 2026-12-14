import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Hero from "../client/src/components/sections/Hero";
import { EXTRA_HERO_PHOTOS, HERO_ROTATION_INTERVAL } from "../client/src/components/HeroPhotoRotation";

it("keeps only the original priority photo in the first render", () => {
  const html = renderToStaticMarkup(createElement(Hero));
  expect(HERO_ROTATION_INTERVAL).toBe(5000);
  expect(html).toContain('data-hero-photo="0"');
  expect(EXTRA_HERO_PHOTOS).toHaveLength(2);
  for (const photo of EXTRA_HERO_PHOTOS) expect(html).not.toContain(photo.src);
  expect(html).not.toContain("Pause photos");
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

  async function load(options: { reducedMotion?: boolean; failAlternates?: boolean; delayAlternates?: boolean; primaryFailure?: boolean; saveData?: boolean } = {}) {
    const context = await browser.newContext({ viewport: { width: 1366, height: 1100 }, reducedMotion: options.reducedMotion ? "reduce" : "no-preference" });
    const page = await context.newPage();
    await page.clock.install();
    if (options.saveData) await page.addInitScript(() => { Object.defineProperty(navigator, "connection", { value: Object.assign(new EventTarget(), { saveData: true }) }); });
    const image = readFileSync(new URL("../client/public/favicon-32x32.png", import.meta.url));
    let releaseAlternates: () => void = () => {};
    const gate = new Promise<void>(resolve => { releaseAlternates = resolve; });
    await page.route("**/*", async (route: any) => {
      const request = route.request();
      const target = new URL(request.url());
      if (target.pathname.startsWith("/api/")) return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
      if (request.resourceType() === "image") {
        const extra = EXTRA_HERO_PHOTOS.some(photo => target.pathname === photo.src);
        if (extra && options.delayAlternates) await gate;
        if ((extra && options.failAlternates) || (options.primaryFailure && !extra && /AByzDGho|zstgfhkhg|tkTWwpxw|apy_portrait_/.test(request.url()))) return route.abort();
        return route.fulfill({ status: 200, contentType: "image/png", body: image });
      }
      if (target.origin !== new URL(url!).origin) return route.abort();
      return route.continue();
    });
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const hero = page.locator('[data-hero-photo]');
    await hero.waitFor({ state: "visible" });
    await page.mouse.move(0, 0);
    if (!options.reducedMotion && !options.saveData && !options.failAlternates && !options.delayAlternates && !options.primaryFailure) {
      await page.getByRole("button", { name: "Pause photo rotation", exact: true }).waitFor();
    }
    return { context, page, hero, releaseAlternates };
  }

  it("holds for five seconds, soft-fades through three photos and loops without moving booking actions", async () => {
    const { context, page, hero } = await load();
    try {
      const booking = page.locator('#home a[href="/private-events/quote"]');
      const bounds = await booking.boundingBox();
      await page.getByRole("button", { name: "Pause photo rotation", exact: true }).click();
      await page.getByRole("button", { name: "Resume photo rotation", exact: true }).click();
      await page.mouse.move(0, 0);
      await page.locator("h1").click();
      await page.waitForTimeout(50);
      await page.clock.runFor(4900);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(150);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      expect(await hero.locator('img[src*="apy-hero-golden_"]').evaluate((img: HTMLElement) => getComputedStyle(img).transitionDuration)).toBe("0.6s");
      await page.clock.runFor(5000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("2");
      await page.clock.runFor(5000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await booking.boundingBox()).toEqual(bounds);
      expect(await hero.locator('img[fetchpriority="high"]').count()).toBe(1);
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(2);
    } finally { await context.close(); }
  }, 30_000);

  it("pauses on request, hover, focus, hidden documents and offscreen, then resumes with a fresh dwell", async () => {
    const { context, page, hero } = await load();
    try {
      await page.getByRole("button", { name: "Pause photo rotation", exact: true }).click();
      await page.mouse.move(0, 0);
      await page.locator("h1").click();
      await page.clock.runFor(11000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.getByRole("button", { name: "Resume photo rotation", exact: true }).click();
      await page.mouse.move(0, 0);
      await page.locator("h1").click();
      await page.clock.runFor(5001);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await hero.hover();
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.mouse.move(0, 0);
      await page.getByRole("button", { name: "Pause photo rotation", exact: true }).focus();
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.locator("h1").click();
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
      await page.waitForTimeout(50);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" }); document.dispatchEvent(new Event("visibilitychange")); });
      await page.evaluate(() => window.scrollTo(0, 1800));
      await page.waitForTimeout(100);
      await page.clock.runFor(6000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("1");
    } finally { await context.close(); }
  }, 30_000);

  for (const preference of ["reducedMotion", "saveData"] as const) it(`keeps the first photo static with ${preference}`, async () => {
    const { context, page, hero } = await load({ [preference]: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator("img").count()).toBe(1);
      expect(await hero.getByRole("button").count()).toBe(0);
    } finally { await context.close(); }
  }, 30_000);

  it("retains the first photo if alternate photos fail", async () => {
    const { context, page, hero } = await load({ failAlternates: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.locator('img[fetchpriority="high"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      expect(await hero.getByRole("button").count()).toBe(0);
    } finally { await context.close(); }
  }, 30_000);

  it("restores the static first photo when reduced motion or data saving is enabled mid-rotation", async () => {
    const { context, page, hero } = await load();
    try {
      await page.clock.runFor(5100);
      expect(await hero.getAttribute("data-hero-photo")).not.toBe("0");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect.poll(() => hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(11000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.waitForTimeout(50);
      await page.clock.runFor(5100);
      expect(await hero.getAttribute("data-hero-photo")).not.toBe("0");
      await page.evaluate(() => {
        const connection = (navigator as Navigator & { connection: EventTarget & { saveData: boolean } }).connection;
        Object.defineProperty(connection, "saveData", { configurable: true, value: true });
        connection.dispatchEvent(new Event("change"));
      });
      await expect.poll(() => hero.getAttribute("data-hero-photo")).toBe("0");
      await page.clock.runFor(11000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      expect(await hero.getByRole("button").count()).toBe(0);
    } finally { await context.close(); }
  }, 30_000);

  it("never advances to an alternate while it is still loading", async () => {
    const { context, page, hero, releaseAlternates } = await load({ delayAlternates: true });
    try {
      await page.clock.runFor(16000);
      expect(await hero.getAttribute("data-hero-photo")).toBe("0");
      releaseAlternates();
      await page.getByRole("button", { name: "Pause photo rotation", exact: true }).waitFor();
      await page.clock.runFor(5001);
      expect(await hero.getAttribute("data-hero-photo")).not.toBe("0");
    } finally { releaseAlternates(); await context.close(); }
  }, 30_000);

  it("preserves terminal first-photo Retry without requesting alternate photos", async () => {
    const { context, page, hero } = await load({ primaryFailure: true });
    try {
      await page.getByRole("button", { name: "Retry photo", exact: true }).waitFor();
      expect(await hero.locator('img[fetchpriority="low"]').count()).toBe(0);
      expect(await page.locator("html").getAttribute("class")).not.toContain("home-pending");
    } finally { await context.close(); }
  }, 30_000);
});

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import SeasonalSnow, { SnowfallScene } from "../client/src/components/SeasonalSnow";
import { isSnowPublicRoute, isSnowSeason, SNOW_START, SNOW_END, SNOWFLAKES } from "../shared/seasonalSnow";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("Christmas 2026 decoration boundaries", () => {
  it.each(["/", "/puppy-yoga-kitchener", "/puppy-yoga-hamilton", "/puppy-yoga-oakville", "/puppy-yoga-guelph", "/corporate-puppy-yoga", "/private-puppy-yoga-events", "/private-events/quote", "/careers", "/partnerships", "/loyalty", "/ethics"])("allows marketing page %s", route => {
    expect(isSnowPublicRoute(route)).toBe(true);
  });
  it.each(["/staff", "/staff-login", "/staff-access", "/staff/documents", "/sign", "/admin/applications", "/admin/private-events", "/admin/employees", "/predictor", "/submit-invoice", "/privacy", "/terms", "/refund-policy", "/404", "/not-a-page"])("excludes nonmarketing page %s", route => {
    expect(isSnowPublicRoute(route)).toBe(false);
  });
  it("runs only through January 5 Eastern Time and does not return next Christmas", () => {
    expect(isSnowSeason(SNOW_START - 1)).toBe(false);
    expect(isSnowSeason(SNOW_START)).toBe(true);
    expect(isSnowSeason(Date.parse("2026-12-25T12:00:00-05:00"))).toBe(true);
    expect(isSnowSeason(SNOW_END - 1)).toBe(true);
    expect(isSnowSeason(SNOW_END)).toBe(false);
    expect(isSnowSeason(Date.parse("2027-12-25T12:00:00-05:00"))).toBe(false);
  });
  it("renders nothing on the server before visitor preferences are checked", () => {
    expect(renderToStaticMarkup(createElement(Router, { ssrPath: "/", children: createElement(SeasonalSnow) }))).toBe("");
  });
});

describe("snow decoration presentation", () => {
  it("renders a bounded decorative layer without external media or focusable elements", () => {
    const html = renderToStaticMarkup(createElement(SnowfallScene));
    expect(SNOWFLAKES).toHaveLength(24);
    expect(html.match(/class="apy-snowflake"/g)).toHaveLength(24);
    expect(html.match(/<svg/g)).toHaveLength(24);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toMatch(/<img|<canvas|<a\b|<button|tabindex=|https?:/);
    for (const flake of SNOWFLAKES) expect(parseFloat(flake.left)).toBeLessThan(100);
  });
  it("keeps snow visible on ivory with larger flakes and a rose-and-white mix", () => {
    for (const flake of SNOWFLAKES) {
      expect(parseFloat(flake.size)).toBeGreaterThanOrEqual(16);
      expect(parseFloat(flake.size)).toBeLessThanOrEqual(25);
    }
    const css = source("client/src/index.css").split("/* Christmas 2026:")[1];
    expect(css).toMatch(/\.apy-snowflake\s*\{[^}]*color: #bc6b88;/);
    expect(css).toContain(".apy-snowflake:nth-child(3n) { color: #fff; }");
    expect(css).toContain("8% { opacity: 0.8; }");
  });
  it("signals hidden-tab pausing without changing page markup", () => {
    const html = renderToStaticMarkup(createElement(SnowfallScene, { hidden: true }));
    expect(html).toContain('data-hidden="true"');
    expect(source("client/src/index.css")).toContain('animation-play-state: paused');
  });
  it("keeps the snow separate from page routing and photo rotation", () => {
    const app = source("client/src/App.tsx");
    expect(app).toContain("<Router />\n          <SeasonalSnow />");
    const bootstrap = source("client/src/homeBootstrap.tsx");
    expect(bootstrap).toContain("<Home initialHeroImageState={initialHeroImageState} />\n      <SeasonalSnow />");
    expect(bootstrap).not.toContain('from "./App"');
    const snow = source("client/src/components/SeasonalSnow.tsx");
    expect(snow).not.toMatch(/HeroPhotoRotation|heroPhotos|requestAnimationFrame|setInterval|fetch\(/);
    expect(snow).toContain("prefers-reduced-motion: reduce");
    expect(snow).toContain("!connection?.saveData");
    expect(snow).toContain('window.setTimeout(update, 1_000)');
    expect(snow).toContain('aria-label={status.paused ? "Show Christmas snow" : "Pause Christmas snow"}');
  });
  it("uses clipped click-through styling, reduced-motion protection and fewer mobile flakes", () => {
    const css = source("client/src/index.css").split("/* Christmas 2026:")[1];
    expect(css).toContain("pointer-events: none");
    expect(css).toContain("contain: strict");
    expect(css).toContain(".apy-snowflake:nth-child(n + 13) { display: none; }");
    expect(css).toContain(".apy-seasonal-snow { display: none; }");
    expect(css).not.toMatch(/filter:|will-change:|url\(/);
  });
});

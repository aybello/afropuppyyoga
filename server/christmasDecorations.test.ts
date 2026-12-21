import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChristmasGarland, ChristmasLogoHat, useChristmasDecorations } from "../client/src/components/ChristmasDecorations";
import Navbar from "../client/src/components/Navbar";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

function SeasonProbe() {
  return createElement("span", null, String(useChristmasDecorations("/")));
}

describe("Christmas designs beyond snow", () => {
  it("adds static festive lights, baubles and holly without media downloads or controls", () => {
    const html = renderToStaticMarkup(createElement(ChristmasGarland));
    expect(html).toContain('data-christmas-decoration="garland"');
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/<svg/g)).toHaveLength(24);
    for (const color of ["#D8B56C", "#E58EAF", "#9CAD91", "#B52F5A", "#6F896D"]) expect(html).toContain(color);
    expect(html).not.toMatch(/<img|<canvas|<a\b|<button|tabindex=|https?:/);
  });
  it("renders a decorative hat rather than replacing original logo artwork", () => {
    const html = renderToStaticMarkup(createElement(ChristmasLogoHat));
    expect(html).toContain('class="apy-christmas-logo-hat"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('focusable="false"');
    const nav = renderToStaticMarkup(createElement(Navbar));
    expect(nav).toContain('alt="AfroPuppyYoga"');
    expect(nav).toContain('aria-label="Main navigation"');
    expect(nav).toContain('href="#home"');
    expect(nav).toContain('href="/private-puppy-yoga-events"');
    expect(nav).toContain('href="/careers"');
    expect(nav).toContain('href="/staff-access"');
  });
  it("keeps seasonal activation out of server render and shares existing route/date policy", () => {
    expect(renderToStaticMarkup(createElement(SeasonProbe))).toBe("<span>false</span>");
    const component = source("client/src/components/ChristmasDecorations.tsx");
    expect(component).toContain("isSnowPublicRoute(path) && isSnowSeason(now)");
    expect(component).toContain('document.removeEventListener("visibilitychange", update)');
    expect(component).toContain("window.clearTimeout(timer)");
    expect(component).not.toMatch(/localStorage|matchMedia|requestAnimationFrame|setInterval|fetch\(|from ["']wouter/);
  });
  it("does not add layout height, pointer interception or flashing to the header", () => {
    const css = source("client/src/index.css").split("/* Static Christmas trim:")[1];
    expect(css).toMatch(/\.apy-christmas-garland\s*\{[^}]*position: absolute;/);
    expect(css).toContain("top: calc(100% - 1px)");
    expect(css).toContain("overflow: hidden");
    expect(css).toContain("pointer-events: none");
    expect(css).not.toMatch(/animation|filter:|url\(/);
    expect(source("client/src/components/Navbar.tsx")).not.toContain('from "wouter"');
    expect(source("client/src/components/HeroPhotoRotation.tsx")).not.toContain("Christmas");
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BUSINESS_EVENTS, businessEventFromSearch, businessQuoteUrl } from "../shared/businessEvents";
import { getPublicSeoSnapshot } from "./seoRenderer";
import Hero from "../client/src/components/sections/Hero";
import Corporate from "../client/src/pages/Corporate";
import PrivateEventQuote from "../client/src/pages/PrivateEventQuote";

vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/hooks/useSeoMeta", () => ({ useSeoMeta: vi.fn() }));
vi.mock("@/lib/trpc", () => ({
  trpc: { privateEvents: { submitInquiry: { useMutation: () => ({ isPending: false, mutate: vi.fn() }) } } },
}));

afterEach(() => vi.unstubAllGlobals());

describe("Team & brand event inquiries", () => {
  it("keeps the public booking action & shows the business link on the homepage", () => {
    const hero = renderToStaticMarkup(createElement(Hero));
    expect(hero).toContain("Book a Class");
    expect(hero).toContain('href="/corporate-puppy-yoga"');
    for (const event of BUSINESS_EVENTS) expect(hero.toLowerCase()).toContain(event.title.toLowerCase());
  });

  it.each(BUSINESS_EVENTS)("links $title to an editable custom quote", event => {
    const path = "/corporate-puppy-yoga";
    const href = businessQuoteUrl(event.slug);
    const page = renderToStaticMarkup(createElement(Router, { ssrPath: path }, createElement(Corporate)));
    expect(page).toContain(`href="${href}"`);
    expect(getPublicSeoSnapshot(path)).toContain(`href="${href}"`);
    const location = new URL(href, "https://afropuppyyoga.ca");
    expect(location.pathname).toBe("/private-events/quote");
    expect(location.hash).toBe("#quote-form");
    vi.stubGlobal("window", { location });
    const quote = renderToStaticMarkup(createElement(PrivateEventQuote));
    expect(quote).toContain(`Plan your ${event.eventType.toLowerCase()}`);
    expect(quote).toContain('id="event-type"');
    expect(quote).toContain(`data-experience="${event.experience}" aria-pressed="true"`);
    expect(quote).toContain('data-venue="client_venue" aria-pressed="true"');
    expect(quote).toContain("Your selected format needs a custom quote");
    const schedule = event.experience === "puppy_lounge" ? "drop_in" : "single";
    expect(quote).toContain(`data-schedule="${schedule}" aria-pressed="true"`);
  });

  it("keeps the studio defaults for standard, unrelated & unsupported links", () => {
    expect(businessEventFromSearch("?occasion=__proto__")).toBeUndefined();
    expect(businessEventFromSearch("?utm_source=instagram")).toBeUndefined();
    const quote = renderToStaticMarkup(createElement(PrivateEventQuote));
    expect(quote).toContain('data-venue="studio" aria-pressed="true"');
    expect(quote).toContain('data-experience="puppy_yoga" aria-pressed="true"');
    expect(quote).toContain("Tell Us About Your Event");
  });
});

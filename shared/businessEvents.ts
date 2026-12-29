/** Public occasion links select a starting point. The visitor can change every field. */
export const BUSINESS_EVENTS = [
  {
    slug: "corporate-retreat",
    title: "Corporate retreats",
    eventType: "Corporate Retreat",
    description: "Start your offsite with gentle yoga & supervised puppy time before the first workshop.",
    experience: "puppy_yoga",
  },
  {
    slug: "product-launch",
    title: "Product launches",
    eventType: "Product Launch",
    description: "Invite guests to meet the puppies between product previews in a separate, quiet lounge.",
    experience: "puppy_lounge",
  },
  {
    slug: "employee-appreciation",
    title: "Employee appreciation days",
    eventType: "Employee Appreciation Day",
    description: "Let colleagues on different shifts book a short puppy break together. No change of clothes needed.",
    experience: "puppy_lounge",
  },
  {
    slug: "brand-activation",
    title: "Brand activations",
    eventType: "Brand Activation",
    description: "Welcome guests at a branded check-in, then host small groups in a puppy lounge with scheduled rest breaks.",
    experience: "puppy_lounge",
  },
] as const;

export function businessQuoteUrl(slug: (typeof BUSINESS_EVENTS)[number]["slug"]) {
  return `/private-events/quote?occasion=${slug}#quote-form`;
}

export function businessEventFromSearch(search: string) {
  const slug = new URLSearchParams(search).get("occasion");
  return BUSINESS_EVENTS.find(event => event.slug === slug);
}

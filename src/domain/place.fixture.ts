import type { Place } from "./place";

export function makePlace(overrides: Partial<Place> = {}): Place {
  return {
    slug: "test-sauna",
    name: "Test Sauna",
    category: "sauna",
    moods: ["heat"],
    line: "A sauna for tests.",
    about: "A sauna that exists only in tests.",
    suits: "Test runners.",
    status: "open",
    neighbourhood: "East Austin",
    address: "1 Test St, Austin, TX 78702",
    access: "drop_in",
    visitPriceUsd: 30,
    prices: [{ what: "One visit", cost: "$30" }],
    hours: null,
    age: null,
    bring: null,
    websiteUrl: "https://example.com",
    bookingUrl: null,
    phone: {
      level: "phone_free",
      summary: "Phones stay in your locker.",
      quote: "No phones.",
      sourceUrl: "https://example.com/rules",
      checkedAt: "2026-12-28",
    },
    sources: [{ label: "Test Sauna", url: "https://example.com" }],
    checkedAt: "2026-12-28",
    ...overrides,
  };
}

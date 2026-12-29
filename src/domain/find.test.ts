import { describe, expect, it } from "vitest";
import { findPlaces } from "./find";
import { makePlace } from "./place.fixture";
import type { PhoneLevel, Place } from "./place";

const withPhone = (slug: string, level: PhoneLevel): Place =>
  makePlace({
    slug,
    phone: {
      level,
      summary: "x",
      checkedAt: "2026-12-28",
      ...(level === "not_stated" ? {} : { quote: "x", sourceUrl: "https://example.com" }),
    },
  });

const places = [
  withPhone("free", "phone_free"),
  withPhone("zones", "phone_free_zones"),
  withPhone("discouraged", "discouraged"),
  withPhone("allowed", "allowed"),
  withPhone("unknown", "not_stated"),
];
const slugs = (found: Place[]) => found.map((p) => p.slug);

describe("phone filter", () => {
  it.each([
    ["any", ["free", "zones", "discouraged", "allowed", "unknown"]],
    ["discouraged", ["free", "zones", "discouraged"]],
    ["somewhere", ["free", "zones"]],
    ["fully", ["free"]],
  ] as const)("%s", (phone, expected) => {
    expect(slugs(findPlaces(places, { phone }))).toEqual(expected);
  });
});

describe("other filters", () => {
  it("leaves out closed and not-yet-open places unless asked", () => {
    const all = [makePlace({ slug: "a" }), makePlace({ slug: "b", status: "opening" }), makePlace({ slug: "c", status: "closed" })];
    expect(slugs(findPlaces(all, {}))).toEqual(["a"]);
    expect(slugs(findPlaces(all, { includeUnopened: true }))).toEqual(["a", "b"]);
  });

  it("filters by mood, category and access", () => {
    const all = [
      makePlace({ slug: "sauna", moods: ["heat"], category: "sauna", access: "drop_in" }),
      makePlace({ slug: "club", moods: ["work", "company"], category: "members_club", access: "members" }),
    ];
    expect(slugs(findPlaces(all, { mood: "company" }))).toEqual(["club"]);
    expect(slugs(findPlaces(all, { category: "sauna" }))).toEqual(["sauna"]);
    expect(slugs(findPlaces(all, { access: "members" }))).toEqual(["club"]);
  });

  it("matches a maximum price only against a known single-visit price", () => {
    const all = [
      makePlace({ slug: "cheap", visitPriceUsd: 29 }),
      makePlace({ slug: "dear", visitPriceUsd: 90 }),
      makePlace({ slug: "unknown", visitPriceUsd: null }),
    ];
    expect(slugs(findPlaces(all, { maxPriceUsd: 50 }))).toEqual(["cheap"]);
  });
});

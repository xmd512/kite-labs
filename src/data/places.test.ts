import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findPlaces } from "@/domain/find";
import { getPlace, places } from "./places";

describe("Austin records", () => {
  it("loads every file, each named after its slug", () => {
    const files = readdirSync("content/austin").map((f) => f.replace(".json", ""));
    expect(places.map((p) => p.slug).sort()).toEqual(files.sort());
  });

  it("finds a place by slug, and nothing for an unknown one", () => {
    expect(getPlace("bathe")?.name).toBe("Bathe");
    expect(getPlace("nope")).toBeUndefined();
  });

  it("answers 'a phone-free sauna under $50' with places that qualify", () => {
    const found = findPlaces(places, { mood: "heat", phone: "somewhere", maxPriceUsd: 50 });
    expect(found.map((p) => p.slug)).toEqual(["bathe", "sauna-house-north-loop"]);
  });

  it("matches a price limit against the cheapest way in, such as a $10 open play", () => {
    expect(findPlaces(places, { category: "padel", maxPriceUsd: 20 }).map((p) => p.slug)).toEqual(["padel-club-austin"]);
  });

  it("has an open place for every mood", () => {
    for (const mood of ["heat", "quiet", "move", "work", "company"] as const) {
      expect(findPlaces(places, { mood }).length).toBeGreaterThanOrEqual(3);
    }
  });
});

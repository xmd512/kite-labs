import { describe, expect, it } from "vitest";
import { placeSchema } from "./place";
import { makePlace } from "./place.fixture";

describe("place record", () => {
  it("accepts a phone-free place that quotes its source", () => {
    expect(placeSchema.safeParse(makePlace()).success).toBe(true);
  });

  it("rejects a phone level with no quote and source behind it", () => {
    const place = makePlace({ phone: { level: "phone_free", summary: "No phones.", checkedAt: "2026-12-28" } });
    expect(placeSchema.safeParse(place).success).toBe(false);
  });

  it("allows 'not stated' without a quote, because there is nothing to quote", () => {
    const place = makePlace({ phone: { level: "not_stated", summary: "No policy found.", checkedAt: "2026-12-28" } });
    expect(placeSchema.safeParse(place).success).toBe(true);
  });

  it("rejects a place with no sources", () => {
    expect(placeSchema.safeParse(makePlace({ sources: [] })).success).toBe(false);
  });

  it("rejects unknown fields, so paid placement cannot be slipped in", () => {
    expect(placeSchema.safeParse({ ...makePlace(), sponsored: true }).success).toBe(false);
  });
});

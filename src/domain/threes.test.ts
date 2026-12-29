import { describe, expect, it } from "vitest";
import { inThrees } from "./threes";
import { makePlace } from "./place.fixture";

const places = Array.from({ length: 7 }, (_, i) =>
  makePlace({ slug: `p${i}`, category: i < 4 ? "sauna" : "padel" }),
);

describe("inThrees", () => {
  it("covers every place exactly once, then ends", () => {
    const threes = inThrees(places);
    expect(threes.map((t) => t.length)).toEqual([3, 3, 1]);
    expect(new Set(threes.flat().map((p) => p.slug)).size).toBe(7);
  });

  it("puts places with a stated phone rule first", () => {
    const quiet = makePlace({ slug: "quiet" });
    const unknown = makePlace({ slug: "a-unknown", phone: { level: "not_stated", summary: "x", checkedAt: "2026-12-28" } });
    expect(inThrees([unknown, quiet])[0]?.[0]?.slug).toBe("quiet");
  });

  it("mixes categories within a set when it can", () => {
    expect(new Set(inThrees(places)[0]?.map((p) => p.category)).size).toBeGreaterThan(1);
  });

  it("gives the same answer whatever order the records arrive in", () => {
    const order = (list: typeof places) => inThrees(list).flat().map((p) => p.slug);
    expect(order([...places].reverse())).toEqual(order(places));
  });

  it("returns nothing for no places", () => {
    expect(inThrees([])).toEqual([]);
  });
});

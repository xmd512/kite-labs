import { describe, expect, it } from "vitest";
import { offlinePaths, tonightPath } from "./paths";
import { makePlace } from "./place.fixture";

describe("offlinePaths", () => {
  const paths = offlinePaths([
    makePlace({ slug: "a", moods: ["heat"], status: "open" }),
    makePlace({ slug: "b", moods: ["heat"], status: "opening" }),
  ]);

  it("covers every mood and phone choice, up to the end of the list", () => {
    expect(paths).toContain(tonightPath("heat", "any"));
    expect(paths).toContain(tonightPath("heat", "any", 2));
    expect(paths).toContain(tonightPath("work", "fully"));
  });

  it("only keeps a pocket card for places that are open", () => {
    expect(paths).toContain("/austin/a/go");
    expect(paths).toContain("/austin/b");
    expect(paths).not.toContain("/austin/b/go");
  });

  it("lists each page once", () => {
    expect(new Set(paths).size).toBe(paths.length);
  });
});

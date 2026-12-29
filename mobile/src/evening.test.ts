import { describe, expect, it } from "vitest";
import { FADE_MS, screenLevel } from "./evening";

describe("screenLevel", () => {
  it("starts at the brightness the person chose", () => {
    expect(screenLevel(0.8, 0)).toBe(0.8);
  });

  it("only ever gets darker, and ends as low as the screen goes", () => {
    const levels = [0, 0.25, 0.5, 0.75, 1].map((part) => screenLevel(0.8, part * FADE_MS));
    expect([...levels].sort((a, b) => b - a)).toEqual(levels);
    expect(levels.at(-1)).toBe(0);
  });

  it("holds at the ends if a timer runs early or late", () => {
    expect(screenLevel(0.8, -50)).toBe(0.8);
    expect(screenLevel(0.8, FADE_MS * 2)).toBe(0);
  });
});

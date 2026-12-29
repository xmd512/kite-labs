import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { makePlace } from "@/domain/place.fixture";
import type { Place } from "@/domain/place";
import PlacePage from "./page";

const getPlace = vi.hoisted(() => vi.fn());
vi.mock("@/data/places", () => ({ getPlace, places: [] }));

async function render(status: Place["status"]) {
  getPlace.mockReturnValue(makePlace({ status, bookingUrl: "https://example.com/book" }));
  return renderToStaticMarkup(await PlacePage({ params: Promise.resolve({ slug: "test-sauna" }) }));
}

describe("a place's page", () => {
  it("says a closed place has closed, and offers no way to book it", async () => {
    const html = await render("closed");
    expect(html).toContain("This place has closed.");
    expect(html).not.toContain("Not open yet.");
    expect(html).not.toContain("https://example.com/book");
  });

  it("keeps the booking link for a place that is about to open", async () => {
    const html = await render("opening");
    expect(html).toContain("Not open yet.");
    expect(html).toContain("https://example.com/book");
  });
});

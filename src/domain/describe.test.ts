import { describe, expect, it } from "vitest";
import { costLine, toJson, toJsonLd, toMarkdown, unconfirmed } from "./describe";
import { makePlace } from "./place.fixture";

describe("describing a place", () => {
  it("gives agents the quote, its source and the date checked", () => {
    const md = toMarkdown(makePlace());
    expect(md).toContain("> No phones.");
    expect(md).toContain("https://example.com/rules");
    expect(md).toContain("2026-12-28");
  });

  it("says who is speaking when it isn't the venue", () => {
    const place = makePlace();
    const md = toMarkdown({ ...place, phone: { ...place.phone, saidBy: "The Paper" } });
    expect(md).toContain("The Paper");
  });

  it("says when a place has closed or has not opened, since its address still answers", () => {
    expect(toMarkdown(makePlace({ status: "closed" }))).toContain("has closed");
    expect(toMarkdown(makePlace({ status: "opening" }))).toContain("Not open yet");
    expect(toMarkdown(makePlace())).not.toMatch(/has closed|Not open yet/);
  });

  it("lists what could not be confirmed instead of leaving it out", () => {
    const place = makePlace({ hours: null, visitPriceUsd: null });
    expect(unconfirmed(place)).toEqual(expect.arrayContaining(["opening hours", "price of a single visit"]));
    expect(toMarkdown(place)).toContain("could not confirm");
  });

  it("does not expect a single-visit price from a members' club", () => {
    expect(unconfirmed(makePlace({ access: "members", visitPriceUsd: null }))).not.toContain("price of a single visit");
  });

  it("links JSON back to the page and carries a plain-words phone label", () => {
    const json = toJson(makePlace());
    expect(json.url).toBe("https://kite.xavier.engineering/austin/test-sauna");
    expect(json.phone.label).toBe("Phone-free");
  });

  it("writes prices the way people do", () => {
    expect(costLine(makePlace({ visitPriceUsd: 27.5 }))).toBe("From $27.50 a visit");
    expect(costLine(makePlace({ visitPriceUsd: 50 }))).toBe("From $50 a visit");
  });

  it("uses a specific schema.org type", () => {
    expect(toJsonLd(makePlace({ category: "bar" }))["@type"]).toBe("BarOrPub");
  });
});

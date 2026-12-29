import { describe, expect, it } from "vitest";
import { toCalendar } from "./calendar";
import { makePlace } from "./place.fixture";

describe("toCalendar", () => {
  it("makes a two-hour event in Austin time", () => {
    const ics = toCalendar(makePlace(), "2027-01-02T23:30");
    expect(ics).toContain("DTSTART;TZID=America/Chicago:20270102T233000");
    expect(ics).toContain("DTEND;TZID=America/Chicago:20270103T013000");
  });

  it("defines the time zone it names, before the event", () => {
    const lines = toCalendar(makePlace(), "2027-01-02T19:00").split("\r\n");
    expect(lines).toContain("TZID:America/Chicago");
    expect(lines.indexOf("END:VTIMEZONE")).toBeGreaterThan(lines.indexOf("BEGIN:VTIMEZONE"));
    expect(lines.indexOf("BEGIN:VEVENT")).toBeGreaterThan(lines.indexOf("END:VTIMEZONE"));
  });

  it("escapes commas and carries the phone rule", () => {
    const ics = toCalendar(makePlace(), "2027-01-02T19:00").replaceAll("\r\n ", "");
    expect(ics).toContain("LOCATION:1 Test St\\, Austin\\, TX 78702");
    expect(ics).toContain("Phones stay in your locker.");
  });

  it("keeps lines within the 75 bytes the format allows", () => {
    const ics = toCalendar(makePlace({ bring: "é".repeat(120) }), "2027-01-02T19:00");
    for (const line of ics.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  });

  it("rejects anything that isn't a date and time", () => {
    expect(() => toCalendar(makePlace(), "tonight")).toThrow();
    expect(() => toCalendar(makePlace(), "2027-13-45T99:99")).toThrow();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { joinWaitlist } from "./waitlist";

const run = vi.hoisted(() => vi.fn());
vi.mock("@neondatabase/serverless", () => ({ neon: () => run }));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

beforeEach(() => {
  vi.stubEnv("DATABASE_URL", "postgres://test");
  run.mockResolvedValue([]);
});
afterEach(() => {
  vi.unstubAllEnvs();
  run.mockReset();
});

describe("joinWaitlist", () => {
  it("saves a tidy address and the place asked for", async () => {
    expect((await joinWaitlist(form({ email: " Sam@Example.com ", wish: "Bathe" }))).ok).toBe(true);
    expect(run.mock.calls[0]?.slice(1)).toEqual(["sam@example.com", "Bathe"]);
  });

  it("refuses a bad address without calling the database", async () => {
    expect((await joinWaitlist(form({ email: "sam@" }))).ok).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });

  it("ignores repeats and answers the same, so nobody learns who is on the list", async () => {
    await joinWaitlist(form({ email: "sam@example.com" }));
    expect(run.mock.calls[0]?.[0].join("?")).toContain("on conflict (email) do nothing");
  });

  it("quietly drops bots that fill the hidden field", async () => {
    expect((await joinWaitlist(form({ email: "bot@example.com", website: "x" }))).ok).toBe(true);
    expect(run).not.toHaveBeenCalled();
  });

  it("says so when the list is unavailable, without logging the address", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    run.mockRejectedValue(new Error("failing row contains (sam@example.com)"));
    expect((await joinWaitlist(form({ email: "sam@example.com" }))).ok).toBe(false);
    expect(JSON.stringify(log.mock.calls)).not.toContain("sam@");
  });

  it("says the list isn't open when there is no database", async () => {
    vi.stubEnv("DATABASE_URL", "");
    expect((await joinWaitlist(form({ email: "sam@example.com" }))).message).toContain("isn’t open");
  });
});

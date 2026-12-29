import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { joinWaitlist } from "./waitlist";

const send = vi.fn<typeof fetch>();
const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

beforeEach(() => {
  vi.stubGlobal("fetch", send);
  vi.stubEnv("SUPABASE_URL", "https://db.test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-key");
  send.mockResolvedValue(new Response(null, { status: 201 }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  send.mockReset();
});

describe("joinWaitlist", () => {
  it("saves a tidy address and the place asked for", async () => {
    expect((await joinWaitlist(form({ email: " Sam@Example.com ", wish: "Bathe" }))).ok).toBe(true);
    expect(JSON.parse(String(send.mock.calls[0]?.[1]?.body))).toEqual({ email: "sam@example.com", wish: "Bathe" });
  });

  it("refuses a bad address without calling the database", async () => {
    expect((await joinWaitlist(form({ email: "sam@" }))).ok).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("asks the database to ignore repeats, so nobody learns who is on the list", async () => {
    await joinWaitlist(form({ email: "sam@example.com" }));
    expect(new Headers(send.mock.calls[0]?.[1]?.headers).get("prefer")).toContain("ignore-duplicates");
  });

  it("quietly drops bots that fill the hidden field", async () => {
    expect((await joinWaitlist(form({ email: "bot@example.com", website: "x" }))).ok).toBe(true);
    expect(send).not.toHaveBeenCalled();
  });

  it("says so when the list is unavailable or not set up", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockResolvedValue(new Response(null, { status: 500 }));
    expect((await joinWaitlist(form({ email: "sam@example.com" }))).ok).toBe(false);
    vi.stubEnv("SUPABASE_URL", "");
    expect((await joinWaitlist(form({ email: "sam@example.com" }))).message).toContain("isn’t open");
  });
});

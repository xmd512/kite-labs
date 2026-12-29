import { describe, expect, it } from "vitest";
import { GET as list } from "@/app/api/places/route";
import { GET as one } from "@/app/api/places/[slug]/route";
import { GET as markdown } from "@/app/md/[slug]/route";
import { GET as openapi } from "@/app/openapi.json/route";
import { POST as mcp } from "@/app/mcp/route";
import { querySchema } from "@/domain/find";

const get = (query: string) => list(new Request(`https://kite.test/api/places${query}`));
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

async function callTool(name: string, args: object) {
  const res = await mcp(
    new Request("https://kite.test/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    }),
  );
  const body = await res.text();
  const json = body.startsWith("{") ? body : (body.split("\n").find((l) => l.startsWith("data: "))?.slice(6) ?? "{}");
  return JSON.parse(json).result;
}

describe("JSON API", () => {
  it("filters, and counts what it returns", async () => {
    const body = await (await get("?mood=heat&phone=somewhere&maxPriceUsd=50")).json();
    expect(body.places.map((p: { slug: string }) => p.slug).sort()).toEqual(["bathe", "sauna-house-north-loop"]);
    expect(body.count).toBe(2);
  });

  it("explains a bad filter instead of ignoring it", async () => {
    const res = await get("?mood=vibes");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("mood");
  });

  it("returns 404 for a place we don't have", async () => {
    expect((await one(new Request("https://kite.test"), params("nope"))).status).toBe(404);
    expect((await markdown(new Request("https://kite.test"), params("nope"))).status).toBe(404);
  });

  it("documents every filter", async () => {
    const spec = await openapi().json();
    const names = spec.paths["/api/places"].get.parameters.map((p: { name: string }) => p.name);
    expect(names).toEqual(Object.keys(querySchema.shape));
  });
});

describe("MCP", () => {
  it("gives the same answer as the JSON API", async () => {
    const api = await (await get("?mood=heat&phone=somewhere&maxPriceUsd=50")).json();
    const result = await callTool("find_places", { mood: "heat", phone: "somewhere", maxPriceUsd: 50 });
    expect(result.structuredContent.places.map((p: { slug: string }) => p.slug)).toEqual(
      api.places.map((p: { slug: string }) => p.slug),
    );
  });

  it("returns one place with its quote and source", async () => {
    const result = await callTool("get_place", { slug: "sauna-house-north-loop" });
    expect(result.content[0].text).toContain("leave it in your locker");
    expect(result.content[0].text).toContain("https://www.saunahouse.com/pages/house-rules");
  });

  it("reports an unknown place as an error", async () => {
    expect((await callTool("get_place", { slug: "nope" })).isError).toBe(true);
  });
});

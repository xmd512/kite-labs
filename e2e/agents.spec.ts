import { expect, test } from "@playwright/test";

test.describe("for agents", () => {
  test("a place answers in Markdown by address or by Accept header", async ({ request }) => {
    const byAddress = await request.get("/austin/bathe.md");
    const byHeader = await request.get("/austin/bathe", { headers: { accept: "text/markdown" } });
    expect(byAddress.headers()["content-type"]).toContain("text/markdown");
    expect(await byAddress.text()).toContain("device-free");
    expect(await byHeader.text()).toBe(await byAddress.text());
  });

  test("the front page answers in Markdown too, and browsers still get HTML", async ({ request }) => {
    const markdown = await request.get("/", { headers: { accept: "text/markdown" } });
    expect(await markdown.text()).toContain("# Kite");
    const html = await request.get("/", { headers: { accept: "text/html" } });
    expect(html.headers()["content-type"]).toContain("text/html");
  });

  test("the API, OpenAPI file, llms.txt and sitemap are served", async ({ request }) => {
    for (const path of ["/api/places?phone=fully", "/openapi.json", "/llms.txt", "/sitemap.xml", "/robots.txt"]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
  });
});

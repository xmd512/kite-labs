import { expect, test } from "@playwright/test";

test("with no signal, a whole evening still works", async ({ page, context }) => {
  test.setTimeout(45_000);
  await page.goto("/");
  await expect
    .poll(() => page.evaluate(async () => Boolean(await caches.match("/offline.json"))), { timeout: 30_000 })
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/");
  await page.getByText("Phone-free", { exact: true }).click();
  await page.getByRole("button", { name: "Heat" }).click();
  await page.getByRole("link", { name: /Sauna House/ }).click();
  await page.getByRole("link", { name: "I’m going" }).click();
  await expect(page.getByText("1507 W North Loop Blvd")).toBeVisible();

  // Straight to a place never opened before, as if from a saved link.
  await page.goto("/austin/barton-springs");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Barton Springs Pool");
  const families = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === "loaded").length;
  });
  expect(families).toBeGreaterThan(0);

  await page.goto("/austin/bathe/go/ics?when=2027-01-02T19:00");
  await expect(page.getByRole("heading", { name: "This needs a signal" })).toBeVisible();
});

test("it can be installed", async ({ page, request }) => {
  await page.goto("/install");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).headers()["content-type"]).toBe("image/png");
  }
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
});

test("an install offer is used once, then its button goes", async ({ page }) => {
  await page.goto("/install");
  const button = page.getByRole("button", { name: "Add Kite to this phone" });
  // Sent until the page is listening.
  await expect(async () => {
    await page.evaluate(() => {
      const offer = Object.assign(new Event("beforeinstallprompt"), {
        prompt: async () => void (document.body.dataset.prompted = "yes"),
      });
      dispatchEvent(offer);
    });
    await expect(button).toBeVisible({ timeout: 500 });
  }).toPass();
  await button.click();
  await expect(button).toBeHidden();
  await expect(page.locator("body")).toHaveAttribute("data-prompted", "yes");
});

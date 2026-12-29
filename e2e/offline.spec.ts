import { expect, type Page, test } from "@playwright/test";

/** Opens Kite and waits until the whole guide is on the phone. */
async function saveGuide(page: Page) {
  await page.goto("/");
  await expect
    .poll(() => page.evaluate(async () => Boolean(await caches.match("/offline.json"))), { timeout: 30_000 })
    .toBe(true);
}

test("with no signal, a whole evening still works", async ({ page, context }) => {
  test.setTimeout(45_000);
  await saveGuide(page);

  await context.setOffline(true);
  await page.goto("/");
  await page.getByText("Phone-free", { exact: true }).click();
  await page.getByRole("button", { name: "Heat" }).click();
  await page.getByRole("link", { name: /Sauna House/ }).click();
  await page.getByRole("link", { name: "I’m going" }).click();
  // The place page shows the address too, so wait for the pocket card itself.
  await expect(page).toHaveURL(/\/go$/);
  await expect(page.getByRole("link", { name: "Directions" })).toBeVisible();
  await expect(page.getByText("1507 W North Loop Blvd")).toBeVisible();

  // Straight to a place never opened before, as if from a saved link.
  await page.goto("/austin/barton-springs");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Barton Springs Pool");
  const families = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === "loaded").length;
  });
  expect(families).toBeGreaterThan(0);

  // Links from a chat or a newsletter carry extra parameters.
  await page.goto("/austin/bathe?utm_source=chat");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bathe");
  await page.goto("/tonight/heat?utm_source=chat");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Three places for heat");

  await page.goto("/austin/bathe/go/ics?when=2027-01-02T19:00");
  await expect(page.getByRole("heading", { name: "This needs a signal" })).toBeVisible();
});

test("with no signal, the pass form says so and keeps what you typed", async ({ page, context }) => {
  await page.goto("/pass");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Join the list" }).click();
  await expect(page.getByText("Check your signal")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("sam@example.com");
});

test("someone who sends the pass form too often is told to wait, and keeps what they typed", async ({ page }) => {
  await page.route("**/pass", (route) =>
    route.request().method() === "POST" ? route.fulfill({ status: 429, body: "Too Many Requests" }) : route.fallback(),
  );
  await page.goto("/pass");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Join the list" }).click();
  await expect(page.getByText("wait ten minutes")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("sam@example.com");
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

test("a link tapped on a signal that stalls still opens the saved page", async ({ page, context }) => {
  test.setTimeout(60_000);
  await saveGuide(page);
  let stalled = 0;
  await context.route(/\/tonight\//, () => void stalled++); // Never answered, never refused.
  await page.getByRole("button", { name: "Heat" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Three places for heat", { timeout: 20_000 });
  expect(stalled).toBeGreaterThan(0);
});

test("an older copy left behind by a cut-short clean-up is removed on the next visit", async ({ page }) => {
  test.setTimeout(45_000);
  await saveGuide(page);
  await page.evaluate(async () => {
    await (await caches.open("kite-older")).put("/offline.json", Response.json({}));
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => caches.has("kite-older")), { timeout: 15_000 }).toBe(false);
});

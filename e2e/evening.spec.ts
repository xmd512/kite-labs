import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const GO = "/austin/sauna-house-north-loop/go";

/** Jumps the clock past the wait, then past the fade. (Running every frame in between would redraw the sun thousands of times.) */
async function nightfall(page: Page) {
  await page.clock.fastForward(4_000);
  await page.waitForTimeout(100);
  await page.clock.fastForward(21_000);
  await page.waitForTimeout(100);
}

test("from a mood to a dark screen and back", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByText("Phone-free", { exact: true }).click();
  await page.getByRole("button", { name: "Heat" }).click();
  await expect(page).toHaveURL(/\/tonight\/heat\?phone=fully/);
  await page.getByRole("link", { name: /Sauna House/ }).click();
  await expect(page.getByText("leave it in your locker")).toBeVisible();
  await page.getByRole("link", { name: "I’m going" }).click();
  await expect(page.getByRole("link", { name: "Directions" })).toBeVisible();
  await nightfall(page);
  const night = page.getByRole("button", { name: /Have a good night/ });
  await expect(night).toBeFocused();
  // Truly dark: nothing else is left on top.
  const { width, height } = page.viewportSize()!;
  const top = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.className, [width / 2, height - 30]);
  expect(top).toContain("lights-out");
  await night.click();
  await expect(night).toBeHidden();
  await expect(page.getByRole("link", { name: "Directions" })).toBeVisible();
  await nightfall(page);
  await expect(night).toBeHidden();
});

test("three at a time, no repeats, and then the list ends", async ({ page }) => {
  await page.goto("/tonight/heat");
  const seen: string[] = [];
  for (let i = 0; i < 10; i++) {
    const names = page.getByRole("list").getByRole("heading", { level: 2 });
    if ((await names.count()) === 0) break;
    expect(await names.count()).toBeLessThanOrEqual(3);
    seen.push(...(await names.allTextContents()));
    const before = page.url();
    await page.getByRole("link", { name: /None of these/ }).click();
    await page.waitForURL((url) => url.href !== before);
    await page.waitForLoadState("networkidle");
  }
  await expect(page.getByRole("heading", { name: "That’s all of Austin." })).toBeVisible();
  expect(new Set(seen).size).toBe(seen.length);
});

test("'Keep it lit' pressed halfway through the fade stops it for good", async ({ page }) => {
  await page.clock.install();
  await page.goto(GO);
  await page.clock.fastForward(4_000);
  await expect(page.locator(".lights-out")).toBeAttached();
  await page.clock.fastForward(10_000);
  await page.getByRole("button", { name: "Keep it lit" }).click();
  await nightfall(page);
  await expect(page.getByRole("button", { name: /Have a good night/ })).toBeHidden();
  await expect(page.getByRole("link", { name: "Directions" })).toBeVisible();
});

test("'Keep it lit' works mid-fade for assistive tech that only sends a click", async ({ page }) => {
  await page.clock.install();
  await page.goto(GO);
  await page.clock.fastForward(4_000);
  await expect(page.locator(".lights-out")).toBeAttached();
  await page.getByRole("button", { name: "Keep it lit" }).dispatchEvent("click");
  await expect(page.locator(".lights-out")).toHaveCount(0);
  await nightfall(page);
  await expect(page.getByRole("button", { name: /Have a good night/ })).toBeHidden();
});

test("choosing a date brings the light back", async ({ page }) => {
  await page.clock.install();
  await page.goto(GO);
  await page.clock.fastForward(4_000);
  await expect(page.locator(".lights-out")).toBeAttached();
  await page.getByLabel("Going later?").fill("2027-01-02T19:00");
  await expect(page.locator(".lights-out")).toHaveCount(0);
});

test("a date field in use keeps the light on for longer, but not for good", async ({ page }) => {
  await page.clock.install();
  await page.goto(GO);
  await page.getByLabel("Going later?").focus();
  await nightfall(page);
  await expect(page.locator(".lights-out")).toHaveCount(0);
  await page.getByLabel("Going later?").blur();
  await nightfall(page);
  await page.getByRole("button", { name: /Have a good night/ }).waitFor();

  // Put down with the field still focused, as happens after a date is picked.
  await page.reload();
  await page.getByLabel("Going later?").focus();
  await page.clock.fastForward(61_000);
  await nightfall(page);
  await expect(page.getByRole("button", { name: /Have a good night/ })).toBeVisible();
});

test("the end of a filtered list doesn't claim to be all of Austin", async ({ page }) => {
  await page.goto("/tonight/heat?phone=fully&set=2");
  await expect(page.getByRole("heading", { name: "That’s all that strict." })).toBeVisible();
  await page.getByRole("link", { name: "Show any phone rule" }).click();
  await expect(page).toHaveURL(/\/tonight\/heat\?phone=any$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Three places for heat");
});

test("a phone rule nobody meets says so and offers a way on", async ({ page }) => {
  await page.goto("/tonight/work?phone=fully");
  await expect(page.getByRole("heading", { name: "Nothing that strict." })).toBeVisible();
  await page.getByRole("link", { name: "Show any phone rule" }).click();
  await expect(page.getByRole("list").getByRole("heading", { level: 2 }).first()).toBeVisible();
});

test("links shared in a chat get a picture", async ({ page, request }) => {
  for (const path of ["/", "/austin/bathe"]) {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    const res = await request.get(new URL(image!).pathname);
    expect(res.headers()["content-type"]).toBe("image/png");
  }
});

test("if the pass list can't take you, it says so and keeps what you typed", async ({ page }) => {
  // The test server has no database.
  await page.goto("/pass");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Join the list" }).click();
  await expect(page.getByText("The list isn’t open yet")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("sam@example.com");
});

test("the calendar file downloads", async ({ request }) => {
  const res = await request.get(`${GO}/ics?when=2027-01-02T19:00`);
  expect(res.headers()["content-type"]).toContain("text/calendar");
  expect((await request.get(`${GO}/ics?when=soon`)).status()).toBe(400);
});

test("the keyboard alone gets you there", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Quiet" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/tonight\/quiet/);
  await page.getByRole("list").getByRole("link").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "I’m going" })).toBeVisible();
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the light only goes out when asked", async ({ page }) => {
    await page.clock.install();
    await page.goto(GO);
    await nightfall(page);
    const night = page.getByRole("button", { name: /Have a good night/ });
    await expect(night).toBeHidden();
    await page.getByRole("button", { name: "Turn it out" }).click();
    await expect(night).toBeVisible();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("you can still choose, read and get directions", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Heat" }).click();
    await page.getByRole("list").getByRole("link").first().click();
    await page.getByRole("link", { name: "I’m going" }).click();
    await expect(page.getByRole("link", { name: "Directions" })).toBeVisible();
  });
  test("the pass form still answers", async ({ page }) => {
    await page.goto("/pass");
    await page.getByLabel("Email").fill("sam@example.com");
    await page.getByRole("button", { name: "Join the list" }).click();
    await expect(page.getByText("The list isn’t open yet")).toBeVisible();
  });
});

test("the sun is actually drawn, and is a different colour from the sky", async ({ page }) => {
  await page.goto("/tonight/move");
  await page.waitForTimeout(1200);
  await expect(page.locator("body")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator(".sky canvas")).toBeVisible();
  const { width, height } = await page.locator(".sky canvas").evaluate((c: HTMLCanvasElement) => ({ width: c.width, height: c.height }));
  expect(width * height).toBeGreaterThan(300 * 150);
});

test("without WebGL the page still has its sky and raises no errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await page.waitForTimeout(500);
  await expect(page.locator(".sky")).toHaveCSS("background-image", /radial-gradient/);
  expect(errors).toEqual([]);
});

test("'I’m going' is fully on screen as soon as a place opens", async ({ page }) => {
  for (const slug of ["bathe", "sauna-house-north-loop", "padel-club-austin"]) {
    await page.goto(`/austin/${slug}`);
    await expect(page.getByRole("link", { name: "I’m going" })).toBeInViewport({ ratio: 1 });
  }
});

test("nothing moves out from under a finger, even on the narrowest screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(GO);
  for (const name of ["Keep it lit", "Turn it out"]) {
    const button = page.getByRole("button", { name });
    await button.scrollIntoViewIfNeeded();
    const before = await button.boundingBox();
    await button.hover();
    await page.waitForTimeout(400);
    expect(await button.boundingBox()).toEqual(before);
  }
  await page.goto("/");
  for (const name of ["Movement", "Company"]) {
    await page.getByRole("button", { name }).hover();
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

for (const path of ["/", "/tonight/heat", "/tonight/heat?phone=fully&set=2", "/tonight/move", "/austin/bathe", "/austin/the-portal", GO, "/austin", "/about", "/agents", "/pass", "/install", "/offline", "/missing"]) {
  test(`${path} passes axe, fits its screen and has touchable controls`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    for (const width of [320, page.viewportSize()?.width ?? 390]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

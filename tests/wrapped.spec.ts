import { expect, test } from "@playwright/test";

test("preview story stays on the phone", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/?preview=1");
  await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
  await page.getByRole("button", { name: /tap to begin/i }).click();
  await expect(page.locator("[data-slide]")).toHaveAttribute("data-slide", "intro");

  const seen = ["intro"];
  for (let step = 0; step < 40; step += 1) {
    await page.keyboard.press("ArrowRight");
    const id = await page.locator("[data-slide]").getAttribute("data-slide");
    if (id && seen.at(-1) !== id) seen.push(id);
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(overflow).toBe(false);
  expect(seen).toContain("intro");
  expect(seen).toContain("achievements");
  expect(seen).not.toContain("numbers");
  expect(seen).not.toContain("days");
  expect(seen.at(-1)).toBe("finale");
  expect(errors).toEqual([]);
});

test("countdown flips without loading the story early", async ({ page }, info) => {
  test.skip(info.project.name !== "390");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: new Date("2026-12-17T22:59:50.000Z") });
  await page.goto("/");
  await expect(page.getByText("Something for you, Tilia")).toBeVisible();
  await page.clock.runFor(20_000);
  await expect(page.getByRole("button", { name: /tap to begin/i })).toBeVisible();
  expect(errors).toEqual([]);
});

test("production countdown does not fetch the story", async ({ page }, info) => {
  test.skip(info.project.name !== "390");
  const scripts: string[] = [];
  page.on("response", (response) => {
    const type = response.headers()["content-type"] ?? "";
    if (type.includes("javascript")) scripts.push(response.url());
  });
  await page.goto("http://127.0.0.1:3458/");
  await expect(page.getByText("Something for you, Tilia")).toBeVisible();
  const bodies = await Promise.all(
    scripts.map(async (url) => {
      const response = await page.request.get(url);
      return response.text();
    }),
  );
  const joined = bodies.join("\n");
  expect(joined).not.toContain("Build succeeded");
  expect(joined).not.toContain("You shipped the hard parts and still taught the next person");
});

test("robots and noindex are present", async ({ page }, info) => {
  test.skip(info.project.name !== "390");
  await page.goto("/?preview=1");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
});

import { expect, test } from "@playwright/test";

test("preview cannot skip the countdown", async ({ page }) => {
  await page.goto("/?preview=1");
  await expect(page.getByText("Something for you, Tilia")).toBeVisible();
  await expect(page.getByRole("button", { name: /^preview$/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /tap to begin/i })).toHaveCount(0);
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

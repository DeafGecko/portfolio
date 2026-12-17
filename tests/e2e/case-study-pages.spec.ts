import { expect, test } from "@playwright/test";

const slugs = ["the-factory", "vantage", "showcard", "chromatique", "deaf-sign-roots"];

for (const slug of slugs) {
  test(`/work/${slug} loads with a heading, sections and a way back`, async ({ page }) => {
    const response = await page.goto(`/work/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    expect(await page.locator("section.section").count()).toBeGreaterThan(0);
    const movedToLabs = ["the-factory", "chromatique"].includes(slug);
    await expect(page.getByRole("link", { name: movedToLabs ? /Back to Labs/ : /Back to all work/ })).toHaveAttribute("href", movedToLabs ? "/#labs-section" : "/#works-section");
  });
}

test("an unknown case study is a 404", async ({ page }) => {
  const response = await page.goto("/work/not-a-project");
  expect(response?.status()).toBe(404);
});

test("case study links open in a new tab with safe rel", async ({ page }) => {
  await page.goto("/work/the-factory");
  const external = page.locator(".links a");
  const count = await external.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(external.nth(i)).toHaveAttribute("target", "_blank");
    await expect(external.nth(i)).toHaveAttribute("rel", /noopener/);
  }
});

for (const slug of ["the-factory", "chromatique"]) {
  test(`/lab/${slug} preserves the case study`, async ({ page }) => {
    const response = await page.goto(`/lab/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("link", { name: /Back to Labs/ })).toHaveAttribute("href", "/#labs-section");
  });
}

test("portfolio features DSR first, keeps Fluvio, and moves The Mills and Chromatique to Labs", async ({ page }) => {
  await page.goto("/");
  const works = page.locator("#works-section .slice-title");
  await expect(works).toHaveText(["DEAF SIGN ROOTS 2.0", "VANTGE", "SHOWCARD", "FLUVIO"]);
  const labs = page.locator("#labs-section");
  await expect(labs.getByRole("heading", { name: "The Mills at Sugarcreek" })).toBeVisible();
  await expect(labs.getByRole("heading", { name: "Chromatique Studio" })).toBeVisible();
  await page.getByRole("button", { name: "Open DEAF SIGN ROOTS 2.0 case study" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("public demo coming soon");
});

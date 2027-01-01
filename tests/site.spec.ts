import { expect, test, type Page } from "@playwright/test";
import { projects } from "../content/projects";
import { site } from "../content/site";

// Animations are off so results do not depend on how fast the machine is.
// Whether the motion feels right is checked by a person.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
};
const fitsScreen = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test("home shows every project, contact links and fits the screen", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const p of projects) {
    const entry = page.getByRole("article").filter({ has: page.getByRole("heading", { name: p.title, exact: true }) });
    await expect(entry.getByText(p.story, { exact: true })).toBeVisible();
    await expect(entry.locator(`a[href="/projects/${p.slug}"]`).first()).toBeVisible();
  }
  for (const href of [site.github, site.linkedin, site.resume]) await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible();
  expect(await fitsScreen(page)).toBe(true);
  expect(errors).toEqual([]);
});

test("every project page shows its own content and fits the screen", async ({ page }) => {
  const errors = watchErrors(page);
  for (const p of projects) {
    expect((await page.goto(`/projects/${p.slug}`))?.status()).toBe(200);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(p.title);
    await expect(main.getByText(p.story, { exact: true })).toBeVisible();
    await expect(main.getByRole("group", { name: `${p.title} architecture` })).toBeVisible();
    for (const item of p.stack) await expect(main.getByText(item, { exact: true }).first()).toBeVisible();
    for (const link of p.links) await expect(main.locator(`a[href="${link.href}"]`).first()).toBeVisible();
    expect(await fitsScreen(page), p.slug).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("open a project, then Back returns home", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.getByRole("article").locator(`a[href="/projects/${projects[0].slug}"]`).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(projects[0].title);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("article")).toHaveCount(projects.length);
  expect(errors).toEqual([]);
});

test("resume downloads and unknown pages return 404", async ({ request }) => {
  expect((await request.get(site.resume)).headers()["content-type"]).toContain("application/pdf");
  expect((await request.get("/projects/no-such-project")).status()).toBe(404);
});

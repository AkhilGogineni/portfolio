// Behaviour the site has TODAY. Every test here passes before and after the project pages are built.
import { expect, test } from "@playwright/test";
import { statusLabel } from "../content/projects";
import { education, experience, site } from "../content/site";
import { allProjects, collectErrors, expectNoSidewaysOverflow, expectHomeAnimates, expectSeen, expectShown, linkTo, takesOverWheel } from "./helpers";

// Role queries pass includeHidden because blocks stay visibility:hidden until scrolled to.
// expectSeen and expectShown are what judge whether a reader can see them.
test("hero and status board", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main", { includeHidden: true });
  const h1 = main.getByRole("heading", { level: 1, includeHidden: true });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveAccessibleName("I like to build things.");
  await expectShown(h1);
  await expectShown(main.getByText("Akhil Gogineni / Software engineer / UVA BS+MS ’28"));
  await expectShown(main.getByText(/Interested in distributed systems, infrastructure, data engineering, and agentic AI\. Previously/));
  await expectSeen(main.getByText("Project status"));
  await expectSeen(main.getByText(`${String(allProjects.length).padStart(2, "0")} total`));
  for (const project of allProjects) {
    const entry = main.locator(`a[href="#${project.slug}"]`);
    await expect(entry).toContainText(project.title);
    await expect(entry).toContainText(statusLabel[project.status]);
    await expectSeen(entry);
  }
});

test("blocks reveal and headings animate as you scroll, with smooth scrolling", async ({ page }) => {
  await page.goto("/");
  await expectHomeAnimates(page);
});

test("about, experience, education and contact", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main", { includeHidden: true });

  // The about paragraph lights up word by word, so scroll well past its starting point first.
  const about = main.getByRole("paragraph", { includeHidden: true }).filter({ hasText: "I study computer science at the University of Virginia" });
  await expect(about).toContainText("each one is laid out the way I’d walk you through it in person.");
  await expect
    .poll(async () => {
      await about.evaluate((el) => scrollTo(0, scrollY + el.getBoundingClientRect().bottom - innerHeight * 0.3));
      return about.evaluate((el) => Math.min(...[...el.querySelectorAll("*"), el].map((n) => Number(getComputedStyle(n).opacity))));
    })
    .toBeGreaterThan(0.9);
  await expectShown(about);

  for (const job of experience) {
    const row = main.getByRole("listitem", { includeHidden: true }).filter({ hasText: job.role });
    for (const text of [job.org, job.role, job.when, job.where, job.note]) if (text) await expect(row).toContainText(text);
    await expectSeen(row);
  }
  const school = main.getByRole("listitem", { includeHidden: true }).filter({ hasText: education.degree });
  for (const text of [education.school, education.when, ...education.certs]) await expect(school).toContainText(text);
  await expectSeen(school);

  await expectSeen(main.getByRole("heading", { name: "Building something interesting? I’d like to hear about it.", includeHidden: true }));
  const { user, domain, tld } = site.email;
  await expectSeen(linkTo(main, `mailto:${user}@${domain}.${tld}`, "Email me"));
  await expectSeen(linkTo(main, site.linkedin, "LinkedIn"));
  await expectSeen(linkTo(main, site.github, "GitHub"));
  await expectSeen(main.getByText(`© ${new Date().getFullYear()} ${site.name}`));
});

test("each project entry has its title, status, story, tech and links", async ({ page }) => {
  await page.goto("/");
  for (const project of allProjects) {
    const entry = page.getByRole("article", { includeHidden: true }).filter({ has: page.getByRole("heading", { name: project.title, exact: true, includeHidden: true }) });
    await expectSeen(entry.getByRole("heading", { name: project.title, exact: true, includeHidden: true }));
    await expectSeen(entry.getByText(project.statusNote));
    await expect(entry.getByText(project.statusNote)).toContainText(statusLabel[project.status]);
    await expectSeen(entry.getByText(project.story, { exact: true }));
    for (const item of project.stack) await expectSeen(entry.getByRole("listitem", { includeHidden: true }).getByText(item, { exact: true }));
    for (const link of project.links) {
      await expectSeen(linkTo(entry, link.href, link.label));
    }
  }
});

test("the resume link downloads a file", async ({ page, request }) => {
  await page.goto("/");
  await expect(linkTo(page.getByRole("main"), site.resume, "Resume")).toHaveCount(1);
  const response = await request.get(site.resume);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("nav links reach the home sections", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Sections", includeHidden: true });
  for (const [link, target] of [
    ["Personal projects", page.getByRole("heading", { name: "Personal projects", includeHidden: true })],
    ["Experience", page.getByText("Experience and education")],
    ["Contact", page.getByRole("heading", { name: /Building something interesting/, includeHidden: true })],
  ] as const) {
    await nav.getByRole("link", { name: link, exact: true, includeHidden: true }).click();
    await expect(target).toBeInViewport();
  }
});

test("loads without console or page errors", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await expectSeen(page.getByRole("heading", { name: /Building something interesting/, includeHidden: true }));
  expect(errors).toEqual([]);
});

test("nothing overflows sideways", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expectSeen(page.getByRole("heading", { name: /Building something interesting/, includeHidden: true }));
  await expectNoSidewaysOverflow(page);
});

test("reduced motion shows the content without any scrolling animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const main = page.getByRole("main", { includeHidden: true });
  await expectShown(main.getByRole("heading", { level: 1, includeHidden: true }));
  await expectShown(main.getByRole("paragraph", { includeHidden: true }).filter({ hasText: "I study computer science" }));
  for (const project of allProjects) await expectShown(main.getByText(project.story, { exact: true }));
  await expectShown(main.getByRole("heading", { name: /Building something interesting/, includeHidden: true }));
  expect(await takesOverWheel(page), "scrolling is left to the browser").toBe(false);
});

test("an unknown address returns 404", async ({ request }) => {
  for (const path of ["/projects/no-such-project", "/no-such-page"]) expect((await request.get(path)).status()).toBe(404);
});

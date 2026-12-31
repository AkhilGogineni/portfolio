// NEW behaviour: the project pages in docs/plans/project-pages.md. Every test here fails until they are built.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { statusLabel } from "../content/projects";
import { allProjects, collectErrors, expectNoSidewaysOverflow, expectSeen, expectShown, expectShownAtTop, expectHomeAnimates, expectStepsFollowScroll, linkTo } from "./helpers";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const exactly = (text: string) => new RegExp(`^\\s*${escape(text)}\\s*$`);

type Project = (typeof allProjects)[number];

async function open(page: Page, project: Project) {
  const response = await page.goto(`/projects/${project.slug}`);
  expect(response?.status(), `GET /projects/${project.slug}`).toBe(200);
  return page.getByRole("main", { includeHidden: true });
}

// Captions, because a drawn stand-in can repeat its own title ("Wardrobe") inside the picture.
const caption = (main: Locator, title: string) => main.locator("figcaption").getByText(title, { exact: true });

/** Text every project page must carry, as locators inside its main landmark. */
function pageText(page: Page, project: Project) {
  const main = page.getByRole("main", { includeHidden: true });
  return [
    main.getByRole("heading", { level: 1, includeHidden: true }),
    main.getByText(project.story, { exact: true }),
    ...(project.writeup ?? []).map((paragraph) => main.getByText(paragraph, { exact: true })),
    ...project.decisions.flatMap((d) => [main.getByText(d.q, { exact: true }), main.getByText(d.a, { exact: true })]),
    ...project.stack.map((item) => main.getByRole("listitem", { includeHidden: true }).filter({ hasText: exactly(item) })),
    ...project.diagram.nodes.map((node) => main.getByText(node.note, { exact: true })),
    ...project.shots.map((shot) => caption(main, shot.title)),
    ...project.links.map((link) => linkTo(main, link.href, link.label)),
  ];
}

// Role queries pass includeHidden so unrevealed content can be scrolled to, and so that
// "this is not on the page" cannot pass just because the content is hidden.
for (const project of allProjects) {
  test.describe(`/projects/${project.slug}`, () => {
    test("has one h1, the status, story and tech", async ({ page }) => {
      const main = await open(page, project);
      const h1 = page.getByRole("heading", { level: 1, includeHidden: true });
      await expect(h1).toHaveCount(1);
      await expect(h1).toHaveAccessibleName(project.title);
      await expectSeen(h1);
      // "Label" alone or "Label · note". A nav may repeat it, so look outside navigation.
      const outsideNav = page.locator(":not(nav, nav *)");
      await expectSeen(main.getByText(new RegExp(`^\\s*${escape(statusLabel[project.status])}\\s*(·|$)`)).and(outsideNav));
      await expectSeen(main.getByText(project.statusNote).and(outsideNav));
      await expectSeen(main.getByText(project.story, { exact: true }));
      for (const paragraph of project.writeup ?? []) await expectSeen(main.getByText(paragraph, { exact: true }));
      for (const item of project.stack) await expectSeen(main.getByRole("listitem", { includeHidden: true }).filter({ hasText: exactly(item) }));
    });

    test("has every decision and link", async ({ page }) => {
      const main = await open(page, project);
      for (const { q, a } of project.decisions) {
        await expectSeen(main.getByText(q, { exact: true }));
        await expectSeen(main.getByText(a, { exact: true }));
      }
      for (const link of project.links) {
        await expectSeen(linkTo(main, link.href, link.label));
      }
    });

    test("has the diagram and its steps", async ({ page }) => {
      const main = await open(page, project);
      const diagram = main.getByRole("group", { name: `${project.title} architecture`, exact: true, includeHidden: true });
      await expect(diagram).toHaveCount(1);
      for (const node of project.diagram.nodes) {
        const name = node.sub ? `${node.label}, ${node.sub}` : node.label;
        await expectSeen(diagram.getByRole("button", { name, exact: true, includeHidden: true }));
        const step = main.getByRole("listitem", { includeHidden: true }).filter({ has: page.getByText(node.note, { exact: true }) });
        await expect(step).toContainText(node.label);
        if (node.sub) await expect(step).toContainText(node.sub);
        await expectSeen(step);
      }
    });

    test("has every screenshot", async ({ page }) => {
      const main = await open(page, project);
      for (const shot of project.shots) {
        await expectSeen(caption(main, shot.title));
        if (shot.kind === "image") await expectSeen(main.getByRole("img", { name: shot.title, exact: true, includeHidden: true }));
        // A drawn stand-in has to draw something: an empty frame with a caption is not a screenshot.
        if (shot.kind === "mock") {
          const figure = main.locator("figure").filter({ has: page.locator("figcaption").getByText(shot.title, { exact: true }) });
          await expectSeen(figure, { any: true, skip: "figcaption" });
        }
      }
    });

    test("the active diagram step follows scrolling", async ({ page }) => {
      await open(page, project);
      await expectStepsFollowScroll(page, project);
    });

    test("shows no other project's content", async ({ page }) => {
      const main = await open(page, project);
      await expect(main.getByText(project.story, { exact: true })).toHaveCount(1);

      // The tech list holds this project's stack and nothing else.
      const first = main.getByRole("listitem", { includeHidden: true }).filter({ hasText: exactly(project.stack[0]) });
      const tech = await first.locator("xpath=..").locator("> *").allTextContents();
      expect(tech.map((item) => item.trim()).sort()).toEqual([...project.stack].sort());

      // Everything on the page except navigation, which may name other projects.
      const shown = await page.evaluate(() => {
        const body = document.body.cloneNode(true) as HTMLElement;
        body.querySelectorAll("nav, script, style, template, noscript").forEach((el) => el.remove());
        const texts: string[] = [];
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) texts.push(walker.currentNode.textContent!.trim());
        for (const el of body.querySelectorAll("[aria-label], [alt], [title]"))
          for (const name of ["aria-label", "alt", "title"]) if (el.hasAttribute(name)) texts.push(el.getAttribute(name)!.trim());
        return {
          texts,
          items: [...body.querySelectorAll("li")].map((li) => li.textContent!.trim()),
          hrefs: [...body.querySelectorAll("a")].map((a) => a.getAttribute("href")),
        };
      });
      // Wording this project uses itself is allowed even if another project shares it.
      const own = JSON.stringify(project);
      const whole = shown.texts.join(" ");
      const mentions = (word: string) => shown.texts.some((t) => new RegExp(`(^|\\W)${escape(word)}($|\\W)`).test(t));
      const leaks: string[] = [];
      for (const other of allProjects.filter((p) => p !== project)) {
        for (const text of [other.story, ...(other.writeup ?? []), ...other.decisions.flatMap((d) => [d.q, d.a]), ...other.diagram.nodes.map((n) => n.note)])
          if (!own.includes(JSON.stringify(text).slice(1, -1)) && whole.includes(text)) leaks.push(text);
        for (const word of [other.title, other.statusNote]) if (!own.includes(word) && mentions(word)) leaks.push(word);
        for (const { title } of other.shots) if (!own.includes(title) && shown.texts.includes(title)) leaks.push(title);
        for (const item of other.stack) if (!project.stack.includes(item) && shown.items.includes(item)) leaks.push(item);
        for (const { href } of other.links) if (!own.includes(href) && shown.hrefs.includes(href)) leaks.push(href);
      }
      expect(leaks).toEqual([]);
    });

    test("nav links lead to the home page sections", async ({ page }) => {
      for (const [link, heading] of [
        ["Personal projects", "Personal projects"],
        ["Experience", "Experience and education"],
        ["Contact", /Building something interesting/],
      ] as const) {
        await open(page, project);
        await page.getByRole("navigation", { name: "Sections", includeHidden: true }).getByRole("link", { name: link, exact: true, includeHidden: true }).click();
        await expect(page).toHaveURL((url) => url.pathname === "/");
        const target = link === "Experience" ? page.getByText(heading) : page.getByRole("heading", { name: heading, includeHidden: true });
        await expect(target).toBeInViewport();
      }
    });

    test("loads without errors and nothing overflows sideways", async ({ page }) => {
      const errors = collectErrors(page);
      const main = await open(page, project);
      await page.waitForLoadState("networkidle");
      await expectSeen(main.getByText(project.decisions.at(-1)!.a, { exact: true }));
      await expectNoSidewaysOverflow(page);
      expect(errors).toEqual([]);
    });

    test("reduced motion shows the content without any scrolling animation", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, project);
      for (const text of pageText(page, project)) await expectShown(text);
    });
  });
}

/** The home entry's link to the project page. More than one such link is allowed. */
const pageLink = (page: Page, project: Project) =>
  page
    .getByRole("article", { includeHidden: true })
    .filter({ has: page.getByRole("heading", { name: project.title, exact: true, includeHidden: true }) })
    .locator(`a[href="/projects/${project.slug}"]`)
    .first();

/** The home page is readable again: hero at the top, then every section further down. */
async function expectHomeReadable(page: Page) {
  const main = page.getByRole("main", { includeHidden: true });
  await expectShownAtTop(main.getByRole("heading", { level: 1, includeHidden: true }));
  await expectSeen(main.getByRole("heading", { name: "Personal projects", includeHidden: true }));
  for (const project of allProjects) {
    await expectSeen(main.getByRole("heading", { name: project.title, exact: true, includeHidden: true }));
    await expectSeen(main.getByText(project.story, { exact: true }));
  }
  await expectSeen(main.getByRole("heading", { name: /Building something interesting/, includeHidden: true }));
}

test.describe("home page", () => {
  test("links to every project page", async ({ page }) => {
    await page.goto("/");
    for (const project of allProjects) {
      const link = pageLink(page, project);
      // Scroll to it first: a link in a block that has not revealed yet has no accessible name.
      await expectSeen(link);
      await expect(link).toHaveAccessibleName(/\S/);
    }
  });

  test("has no diagram, screenshots or decisions", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, includeHidden: true })).toHaveCount(1);
    const main = page.getByRole("main", { includeHidden: true });
    for (const project of allProjects) {
      await expect(main.getByRole("group", { name: `${project.title} architecture`, includeHidden: true })).toHaveCount(0);
      for (const node of project.diagram.nodes) await expect(main.getByText(node.note, { exact: true })).toHaveCount(0);
      for (const { q, a } of project.decisions) {
        await expect(main.getByText(q, { exact: true })).toHaveCount(0);
        await expect(main.getByText(a, { exact: true })).toHaveCount(0);
      }
      for (const shot of project.shots) {
        await expect(main.getByText(shot.title, { exact: true })).toHaveCount(0);
        await expect(main.getByRole("img", { name: shot.title, exact: true, includeHidden: true })).toHaveCount(0);
      }
    }
  });

  for (const way of ["the nav link", "browser back"] as const) {
    test(`to a project and home again by ${way} keeps the text visible, with no errors`, async ({ page }) => {
      test.slow();
      const errors = collectErrors(page);
      await page.goto("/");
      const main = page.getByRole("main", { includeHidden: true });
      // Two round trips: animations that only survive the first visit are still broken.
      for (const project of allProjects.slice(0, 2)) {
        const link = pageLink(page, project);
        // click() will not scroll to a link that has not revealed yet, so scroll to it first.
        await expectSeen(link);
        await link.click();
        await expect(page).toHaveURL(`/projects/${project.slug}`);
        await expect(page.getByRole("heading", { level: 1, includeHidden: true })).toHaveAccessibleName(project.title);
        await expectStepsFollowScroll(page, project);
        await expectSeen(page.getByRole("heading", { level: 1, includeHidden: true }));
        await expectSeen(main.getByText(project.story, { exact: true }));
        await expectSeen(main.getByText(project.decisions[0].a, { exact: true }));

        if (way === "browser back") await page.goBack();
        else await page.getByRole("navigation", { name: "Sections", includeHidden: true }).getByRole("link", { name: "Personal projects", includeHidden: true }).click();
        await expect(page).toHaveURL((url) => url.pathname === "/");

        await expectHomeAnimates(page);
        await expectHomeReadable(page);
      }
      expect(errors).toEqual([]);
    });
  }
});

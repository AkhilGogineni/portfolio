import { expect, type Locator, type Page } from "@playwright/test";
import { projects, type Project } from "../content/projects";
import { education } from "../content/site";

// `writeup` is not on the type until the project pages add it.
export const allProjects = projects as (Project & { writeup?: string[] })[];

// Why a person could not see this element now, or null if they could. An image is judged as a picture,
// anything else by its text. Playwright's toBeVisible() accepts opacity 0, transparent text and text
// pushed out of an animation mask; this does not.
//   any:  one visible piece of text is enough (for drawn pictures, whose frames clip some of it)
//   skip: ignore text inside this selector
function hiddenReason(root: Element, { any = false, skip = "" } = {}): string | null {
  const alpha = (color: string) => {
    if (color === "transparent") return 0;
    const match = color.match(/\/\s*([\d.]+%?)\s*\)$/) ?? color.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/);
    return match ? parseFloat(match[1]) / (match[1].endsWith("%") ? 100 : 1) : 1;
  };

  const boxReason = (start: Element | null, rect: DOMRect, label: string) => {
    if (rect.width < 1 || rect.height < 1) return `${label} takes no space`;
    let opacity = 1;
    for (let el = start; el; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.visibility === "hidden") return `${label} is visibility:hidden`;
      opacity *= Number(style.opacity);
      // Scroll containers are fine (a person can scroll them); hidden and clip cut content off.
      if (el === start && el instanceof HTMLImageElement) continue;
      if (el === document.body || el === document.documentElement) continue;
      const box = el.getBoundingClientRect();
      if (/hidden|clip/.test(style.overflowY) && Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top) < rect.height / 2)
        return `${label} is clipped away vertically`;
      if (/hidden|clip/.test(style.overflowX) && Math.min(rect.right, box.right) - Math.max(rect.left, box.left) < rect.width / 2)
        return `${label} is clipped away horizontally`;
    }
    // Inactive diagram steps are deliberately dimmed to 0.36, so the bar sits below that.
    return opacity < 0.3 ? `${label} has opacity ${opacity.toFixed(2)}` : null;
  };

  const paintReason = (el: Element, label: string) => {
    const style = getComputedStyle(el);
    if (el instanceof SVGElement) {
      const filled = style.fill !== "none" && alpha(style.fill) * Number(style.fillOpacity) >= 0.1;
      return filled ? null : `${label} has a transparent fill`;
    }
    if (alpha(style.webkitTextFillColor || style.color) >= 0.1) return null;
    // Gradient text is transparent on purpose: a background is clipped to the letters.
    for (let up: Element | null = el; up; up = up.parentElement) {
      const s = getComputedStyle(up);
      if (s.backgroundClip.includes("text") && s.backgroundImage !== "none") return null;
    }
    return `${label} is transparent text`;
  };

  if (root instanceof HTMLImageElement) {
    if (!root.naturalWidth) return "image has not loaded";
    return boxReason(root, root.getBoundingClientRect(), "image");
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const reasons: (string | null)[] = [];
  while (walker.nextNode()) {
    const text = walker.currentNode;
    const parent = text.parentElement!;
    if (!text.textContent?.trim() || (skip && parent.closest(skip))) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    const label = JSON.stringify(text.textContent.trim().slice(0, 40));
    reasons.push(boxReason(parent, range.getBoundingClientRect(), label) ?? paintReason(parent, label));
  }
  if (!reasons.length) return "has no text";
  if (any && reasons.includes(null)) return null;
  return reasons.find((reason) => reason !== null) ?? null;
}

/** A link found by its address and label. Role names would pick up decorative arrows on unrevealed links. */
export const linkTo = (scope: Page | Locator, href: string, label: string) =>
  scope.locator(`a[href="${href}"]`).filter({ hasText: label }).first();

/** Fails unless the text is readable where the page is now, without any scrolling. */
export async function expectShown(target: Locator) {
  await expect.poll(() => target.evaluate(hiddenReason), { timeout: 20_000 }).toBeNull();
}

/** For the hero, which fades as you scroll away: returns to the top, then expects the text to be readable. */
export async function expectShownAtTop(target: Locator) {
  await expect
    .poll(
      async () => {
        // Repeated on each try, because a smooth scroll still in flight would override a single jump.
        await target.page().evaluate(() => scrollTo(0, 0));
        return target.evaluate(hiddenReason);
      },
      { timeout: 20_000 },
    )
    .toBeNull();
}

/** Scrolls to the element as a reader would, then fails unless its text becomes readable on screen. */
export async function expectSeen(target: Locator, options: { any?: boolean; skip?: string } = {}) {
  await expect(target).toHaveCount(1);
  await expect
    .poll(
      async () => {
        await target.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
        const reason = await target.evaluate(hiddenReason, options);
        if (reason) return reason;
        const onScreen = await target.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
        });
        return onScreen ? null : "is off screen";
      },
      { timeout: 20_000 },
    )
    .toBeNull();
}

/** Still unrevealed while below the fold, and readable once scrolled to. */
async function expectRevealOnScroll(target: Locator) {
  await expect(target).toHaveCount(1);
  expect(await target.evaluate((el) => el.getBoundingClientRect().top > innerHeight), "starts below the fold").toBe(true);
  expect(await target.evaluate(hiddenReason), "is unrevealed before scrolling to it").not.toBeNull();
  await expectSeen(target);
}

/** The home page's animations are running. Call on a fresh arrival, before anything scrolls down. */
export async function expectHomeAnimates(page: Page) {
  const main = page.getByRole("main", { includeHidden: true });
  const heading = main.getByRole("heading", { name: /Building something interesting/, includeHidden: true });
  await expect(heading).toHaveCount(1);
  // Outlast the 4s CSS failsafe in globals.css, which would otherwise show headings with no script at all.
  await page.waitForTimeout(4500);
  await expectShownAtTop(main.getByRole("heading", { level: 1, includeHidden: true }));
  await expectRevealOnScroll(main.getByRole("listitem", { includeHidden: true }).filter({ hasText: education.degree }));
  await expectRevealOnScroll(heading);
  await expect.poll(() => takesOverWheel(page), { message: "smooth scrolling handles the wheel" }).toBe(true);
}

/** Whether the page's own smooth scrolling intercepts a wheel event. */
export const takesOverWheel = (page: Page) =>
  page.evaluate(() => {
    const event = new WheelEvent("wheel", { deltaY: 1, bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    return event.defaultPrevented;
  });

/** Scrolls down past the diagram's steps; each step in turn must become the active one. */
export async function expectStepsFollowScroll(page: Page, project: Project) {
  const main = page.getByRole("main", { includeHidden: true });
  const nodes = main
    .getByRole("group", { name: `${project.title} architecture`, includeHidden: true })
    .getByRole("button", { includeHidden: true });
  const step = (note: string) => main.getByRole("listitem", { includeHidden: true }).filter({ has: page.getByText(note, { exact: true }) });
  await expect(nodes).toHaveCount(project.diagram.nodes.length);
  // A pointer resting over a step would also activate it.
  await page.mouse.move(0, 0);

  await expect(async () => {
    const from = await step(project.diagram.nodes[0].note).evaluate((el) => el.getBoundingClientRect().top + scrollY - innerHeight);
    const to = await step(project.diagram.nodes.at(-1)!.note).evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
    const active: number[] = [];
    for (let y = Math.max(0, from); y <= to; y += 40) {
      await page.evaluate(async (y) => {
        scrollTo(0, y);
        await new Promise((done) => requestAnimationFrame(() => setTimeout(done, 30)));
      }, y);
      const now = await nodes.evaluateAll((all) => all.findIndex((n) => n.getAttribute("aria-pressed") === "true"));
      if (now !== active.at(-1)) active.push(now);
    }
    // Above the first step, whichever one was active before stays active, so compare from step one.
    const first = active.indexOf(0);
    expect(first, "step one becomes active").toBeGreaterThanOrEqual(0);
    expect(active.slice(first), "active step while scrolling down").toEqual(project.diagram.nodes.map((_, i) => i));
  }).toPass({ timeout: 30_000 });
}

/** Collects page errors and console errors from now on. */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    // Vercel serves the analytics script; `next start` does not, so this one 404 is expected.
    const analytics404 =
      message.text() === "Failed to load resource: the server responded with a status of 404 (Not Found)" &&
      message.location().url === new URL("/_vercel/insights/script.js", page.url()).href;
    if (!analytics404) errors.push(`console: ${message.text()} (${message.location().url})`);
  });
  return errors;
}

/** Fails if the page scrolls sideways, or if content is cut off past the right edge. */
export async function expectNoSidewaysOverflow(page: Page) {
  const width = page.viewportSize()!.width;
  const problems = await page.evaluate((width) => {
    const found: string[] = [];
    const scroll = document.documentElement.scrollWidth;
    if (scroll > width) found.push(`page is ${scroll}px wide on a ${width}px screen`);
    for (const el of document.querySelectorAll("main h1, main h2, main h3, main h4, main p, main li, main a")) {
      let contained = false;
      for (let up = el.parentElement; up && up !== document.body; up = up.parentElement)
        if (getComputedStyle(up).overflowX !== "visible") contained = true;
      const { right, width: own } = el.getBoundingClientRect();
      if (!contained && own > 0 && right > width + 1) found.push(`${el.tagName} "${el.textContent?.slice(0, 40)}" ends at ${right}px`);
    }
    return found;
  }, width);
  expect(problems).toEqual([]);
}

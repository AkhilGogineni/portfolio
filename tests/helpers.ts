import { expect, type Locator, type Page } from "@playwright/test";
import { projects, type Project } from "../content/projects";

// `writeup` is not on the type until the project pages add it.
export const allProjects = projects as (Project & { writeup?: string[] })[];

// Why a person could not read this element's text right now, or null if they could.
// Playwright's toBeVisible() accepts opacity 0 and text pushed out of an animation mask; this does not.
function hiddenReason(root: Element): string | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Node[] = [];
  while (walker.nextNode()) if (walker.currentNode.textContent?.trim()) texts.push(walker.currentNode);
  if (!texts.length) return "has no text";

  for (const text of texts) {
    const range = document.createRange();
    range.selectNodeContents(text);
    const rect = range.getBoundingClientRect();
    const label = JSON.stringify(text.textContent?.trim().slice(0, 40));
    if (rect.width < 1 || rect.height < 1) return `${label} takes no space`;

    let opacity = 1;
    for (let el = text.parentElement; el; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.visibility === "hidden") return `${label} is visibility:hidden`;
      opacity *= Number(style.opacity);
      // Scroll containers are fine (a person can scroll them); hidden and clip cut content off.
      if (el === document.body || el === document.documentElement) continue;
      const box = el.getBoundingClientRect();
      if (/hidden|clip/.test(style.overflowY) && Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top) < rect.height / 2)
        return `${label} is clipped away vertically`;
      if (/hidden|clip/.test(style.overflowX) && Math.min(rect.right, box.right) - Math.max(rect.left, box.left) < rect.width / 2)
        return `${label} is clipped away horizontally`;
    }
    // Inactive diagram steps are deliberately dimmed to 0.36, so the bar sits below that.
    if (opacity < 0.3) return `${label} has opacity ${opacity.toFixed(2)}`;
  }
  return null;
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
export async function expectSeen(target: Locator) {
  await expect(target).toHaveCount(1);
  await expect
    .poll(
      async () => {
        await target.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
        const reason = await target.evaluate(hiddenReason);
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

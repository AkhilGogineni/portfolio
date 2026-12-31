# Project pages

Each project gets `/projects/<slug>`. Lint and tests come first. Status: **approved**.

## Decisions
- Pages use the existing text (story, decisions, diagram notes). An optional `writeup?: string[]` on `Project` holds longer text later. No new claims are written.
- Home entries keep title, status, story, tech, links and gain a link to the page. Diagram, screenshots and decisions move to the page.
- No filtering.
- Out of scope: redesign, CMS or blog, new screenshots or videos, search.
- `README.md` stays as trimmed. `public/resume.pdf` is committed with it.

## Order
`P1 -> P2`. No parallel work: P2 is checked by P1's tests.

Branches and PRs are stacked, one per change: `feat/project-pages` -> `main`, `feat/p1-lint-tests` -> `feat/project-pages`, `feat/p2-project-pages` -> `feat/p1-lint-tests`. Merge in that order. Each builder gets a `git worktree` next to the repo and confirms its folder and branch first.

## Contract between P1 and P2
- Route `/projects/<slug>` for every entry in `content/projects.ts`; other slugs return 404.
- Page: one `h1` with the title; status; story; `writeup` if present; tech list; links; diagram with its steps; screenshots; decisions.
- Home: each project has a link to its page; no diagram, screenshots or decisions.
- Nav links on a project page lead to the home page sections.
- Tests read expected text from `content/projects.ts`.

## P1: lint, tests, CI (playbook: feature)
Files: `package.json`, lockfile, `eslint.config.mjs`, `playwright.config.ts`, `tests/`, `.github/workflows/ci.yml`, `.gitignore`, `CLAUDE.md`; lint fixes in existing code.
New dev packages: `eslint@9`, `eslint-config-next`, `@playwright/test` (Chromium).
- [ ] `npm run lint` passes on current code. Fixes keep behaviour. No rule is disabled without asking.
- [ ] `npm test` runs Playwright against the production build, desktop and phone sizes.
- [ ] Tests of behaviour that exists today pass; tests of the new pages fail, for the right reason.
- [ ] CI runs lint, type check, build, tests.
- [ ] Live: the failing list is read and matches the contract.
- [ ] Perf: n/a, no site behaviour changes.

## P2: project pages (playbook: feature). Depends on P1
Files: `app/`, `components/`, `content/projects.ts`, `app/globals.css`.
- [ ] All P1 tests pass with `tests/` and `playwright.config.ts` unchanged (`git diff` against the P1 commit is empty). A wrong test goes back to the user.
- [ ] Lint, type check and build pass.
- [ ] Live: desktop and phone screenshots compared with today's site; moving home -> project -> home keeps animations working, with no console errors.
- [ ] Perf: every project page is prerendered as static (build output).

## Not provable by checks
Whether it looks the same (judged from screenshots), how the motion feels, real phones, Safari.

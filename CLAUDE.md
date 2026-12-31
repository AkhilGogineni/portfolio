# Portfolio

Akhil's personal site: a static home page and one static page per project, built with Next.js (App Router), React and TypeScript, deployed on Vercel. The repo is public.

## Commands

```bash
npm ci              # install from the lockfile
npm run dev         # dev server on http://localhost:3000
npm run lint        # ESLint (Next.js rules)
npx tsc --noEmit    # type check
npm run build       # production build
npm start           # serve the build
npx playwright install chromium   # once, before the first test run
npm test            # builds, serves on port 4317, runs browser tests at desktop and phone sizes
```

CI (`.github/workflows/ci.yml`) runs lint, type check, build and tests on every PR. In `tests/`, `current-*.spec.ts` covers the home page and `new-*.spec.ts` covers the project pages (`docs/plans/project-pages.md`).

## Architecture

- `content/` holds the site's data (`site.ts`, `projects.ts`). Some copy, such as the hero and about text, is written directly in `app/page.tsx`.
- `app/page.tsx` is the home page and `app/projects/[slug]/page.tsx` is each project's page, prerendered from `content/projects.ts`. Both open a project with `components/ProjectHead.tsx`. `app/layout.tsx` sets metadata, fonts and analytics; styles are in `app/globals.css`.
- `components/Motion.tsx` runs the GSAP animations, opted into with `data-*` attributes. Animations created after its hook returns must go through `contextSafe`, or they outlive client navigation. `SmoothScroll.tsx` drives Lenis from GSAP's ticker.
- `Field.tsx` (react-three-fiber) and `Gradient.tsx` (shadergradient) are the 3D backdrops.
- Project diagrams are data in `content/projects.ts`, drawn by `Diagram.tsx` inside `Trace.tsx`.
- The resume link appears only when `public/resume.pdf` exists.

## Off limits

- Generated, do not edit: `node_modules/`, `.next/`, `next-env.d.ts`, `graphify-out/`.
- Secrets, do not read or commit: `.env*`, `.vercel/`.

## Records

Decisions go in `docs/adr/`, failed experiments in `docs/experiments/`.

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`AkhilGogineni/portfolio`). See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

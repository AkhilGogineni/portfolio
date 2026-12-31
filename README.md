# Portfolio

My personal site: one page built with Next.js, deployed on Vercel.

## Run it

```bash
npm install
npm run dev   # http://localhost:3000
```

## Edit it

All text lives in `content/`:

- `content/site.ts`: name, intro, links, experience, education
- `content/projects.ts`: each project's summary, status, bullets, stack, links, and diagram

A diagram is a list of nodes (`col` and `row` place them on a grid) and edges. `components/Diagram.tsx` draws every diagram from that data.

To add the resume link, put `resume.pdf` in `public/` and set `resume: "/resume.pdf"` in `content/site.ts`.

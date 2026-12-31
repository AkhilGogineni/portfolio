import Link from "next/link";
import { projects, statusLabel, type Project } from "@/content/projects";

// A project's opening: status, title, story, tech and links. The home page and the project's own
// page share it. On its own page the title is the h1, and `writeup` follows the story.
export default function ProjectHead({ project: p, page = false }: { project: Project; page?: boolean }) {
  const n = String(projects.indexOf(p) + 1).padStart(2, "0");
  const Title = page ? "h1" : "h2";
  return (
    <header className="chapter-head wrap">
      <div className="chapter-meta" data-reveal>
        <span className="tag">
          <b>{n}</b> {p.when}
        </span>
        <span className={`led ${p.status}`}>
          <i aria-hidden="true" />
          {statusLabel[p.status]} · {p.statusNote}
        </span>
      </div>
      <div className="chapter-title">
        <span className="dots" aria-hidden="true">
          {n}
        </span>
        <Title data-split>{p.title}</Title>
      </div>
      <div className="chapter-intro">
        <div>
          <p className="story" data-reveal>
            {p.story}
          </p>
          {page &&
            p.writeup?.map((text) => (
              <p key={text} className="writeup" data-reveal>
                {text}
              </p>
            ))}
        </div>
        <div className="aside" data-reveal>
          <ul className="stack">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="links">
            {!page && (
              <Link href={`/projects/${p.slug}`} className="go" aria-label={`How it works: ${p.title}`}>
                How it works<span aria-hidden="true">→</span>
              </Link>
            )}
            {p.links.map((l) => (
              <a key={l.href} href={l.href} className="go" target="_blank" rel="noopener noreferrer">
                {l.label}
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </p>
        </div>
      </div>
    </header>
  );
}

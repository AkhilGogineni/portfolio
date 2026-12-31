import { existsSync } from "node:fs";
import { join } from "node:path";
import Clock from "@/components/Clock";
import Cursor from "@/components/Cursor";
import Field from "@/components/Field";
import GlassButton from "@/components/GlassButton";
import Gradient from "@/components/Gradient";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import Shots from "@/components/Shots";
import SmoothScroll from "@/components/SmoothScroll";
import Trace from "@/components/Trace";
import { projects, statusLabel } from "@/content/projects";
import { education, experience, site } from "@/content/site";

const pad = (n: number) => String(n).padStart(2, "0");

// The resume link appears only once the PDF is actually in public/, so it can never 404.
const resume = existsSync(join(process.cwd(), "public", site.resume.slice(1))) ? site.resume : null;

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Motion />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Nav />

      <main id="top">
        {/* ───────── Hero ───────── */}
        <section className="hero">
          <Field />
          <div className="hero-inner wrap" data-hero-inner>
            <p className="kicker" data-reveal>
              Akhil Gogineni <span>/</span> Software engineer <span>/</span> UVA BS+MS &rsquo;28
            </p>
            <h1 data-split data-hero>
              I like to <mark>build things.</mark>
            </h1>
            <p className="hero-sub" data-reveal>
              Interested in distributed systems, infrastructure, data engineering, and agentic AI. Previously an SDE intern at Workday.
            </p>
            {resume && (
              <p className="hero-links" data-reveal>
                <a href={resume} className="go" target="_blank" rel="noopener noreferrer">
                  Resume<span aria-hidden="true">↗</span>
                </a>
                <a href={site.github} className="go" target="_blank" rel="noopener noreferrer">
                  GitHub<span aria-hidden="true">↗</span>
                </a>
              </p>
            )}
          </div>

          {/* The status board: every project and where it stands, readable in one look. */}
          <div className="board wrap" data-reveal>
            <div className="board-head">
              <span>Project status</span>
              <span>{pad(projects.length)} total</span>
            </div>
            <ul>
              {projects.map((p, i) => (
                <li key={p.slug}>
                  <a href={`#${p.slug}`}>
                    <span className="board-n">{pad(i + 1)}</span>
                    <span className="board-t">{p.title}</span>
                    <span className={`led ${p.status}`}>
                      <i aria-hidden="true" />
                      {statusLabel[p.status]}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ───────── About ───────── */}
        <section className="about wrap">
          <p className="tag" data-reveal>
            <b>00</b> About
          </p>
          <p className="about-text" data-scrub>
            I study computer science at the University of Virginia, and I&rsquo;m not picking a lane yet. So far
            I&rsquo;ve built a streaming pipeline, served an ML model, and shipped full-stack apps. What ties them
            together is the layer underneath: how the pieces are wired, where they break, and why. Some of these
            projects are switched off now, so each one is laid out the way I&rsquo;d walk you through it in person.
          </p>
        </section>

        {/* ───────── Work ───────── */}
        <section id="work" className="work">
          <div className="thread" aria-hidden="true">
            <span data-thread />
          </div>
          <header className="work-head wrap">
            <p className="tag" data-reveal>
              <b>{pad(projects.length)}</b> Projects
            </p>
            <h2 data-split>Personal projects</h2>
          </header>

          {projects.map((p, i) => (
            <article key={p.slug} id={p.slug} className="chapter">
              <header className="chapter-head wrap">
                <div className="chapter-meta" data-reveal>
                  <span className="tag">
                    <b>{pad(i + 1)}</b> {p.when}
                  </span>
                  <span className={`led ${p.status}`}>
                    <i aria-hidden="true" />
                    {statusLabel[p.status]} · {p.statusNote}
                  </span>
                </div>
                <div className="chapter-title">
                  <span className="dots" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  <h2 data-split>{p.title}</h2>
                </div>
                <div className="chapter-intro">
                  <p className="story" data-reveal>
                    {p.story}
                  </p>
                  <div className="aside" data-reveal>
                    <ul className="stack">
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    {p.links.length > 0 && (
                      <p className="links">
                        {p.links.map((l) => (
                          <a key={l.href} href={l.href} className="go" target="_blank" rel="noopener noreferrer">
                            {l.label}
                            <span aria-hidden="true">↗</span>
                          </a>
                        ))}
                      </p>
                    )}
                  </div>
                </div>
              </header>

              <div className="wrap">
                <Trace nodes={p.diagram.nodes} edges={p.diagram.edges} title={p.title} />
              </div>

              <Shots shots={p.shots} />

              <div className="decisions wrap">
                <p className="tag" data-reveal>
                  {p.status === "planned" ? "The thinking so far" : "Why it's built this way"}
                </p>
                <div className="qa">
                  {p.decisions.map((d) => (
                    <div key={d.q} data-reveal>
                      <h3>{d.q}</h3>
                      <p>{d.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* ───────── Experience ───────── */}
        <section id="experience" className="experience wrap">
          <p className="tag" data-reveal>
            <b>{pad(projects.length + 1)}</b> Experience and education
          </p>
          <ul className="xp">
            {experience.map((e) => (
              <li key={e.org + e.role} data-reveal>
                <span className="xp-when">{e.when}</span>
                <div>
                  <h3>{e.org}</h3>
                  <p>{e.role}</p>
                  {e.note && <small>{e.note}</small>}
                </div>
                <span className="xp-where">{e.where}</span>
              </li>
            ))}
            <li data-reveal>
              <span className="xp-when">{education.when}</span>
              <div>
                <h3>{education.school}</h3>
                <p>{education.degree}</p>
                <small>{education.certs.join(" · ")}</small>
              </div>
              <span className="xp-where">Charlottesville, VA</span>
            </li>
          </ul>
        </section>

        {/* ───────── Contact ───────── */}
        <section id="contact" className="contact">
          <Gradient />
          <div className="contact-inner wrap">
            <h2 data-split>Building something interesting? I&rsquo;d like to hear about it.</h2>
            <div className="contact-row" data-reveal>
              <GlassButton />
              <a href={site.linkedin} className="go" target="_blank" rel="noopener noreferrer">
                LinkedIn<span aria-hidden="true">↗</span>
              </a>
              <a href={site.github} className="go" target="_blank" rel="noopener noreferrer">
                GitHub<span aria-hidden="true">↗</span>
              </a>
              {resume && (
                <a href={resume} className="go" target="_blank" rel="noopener noreferrer">
                  Resume<span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
          <footer className="foot wrap">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <span>
              Charlottesville, VA · <Clock />
            </span>
            <a href="#top">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </>
  );
}

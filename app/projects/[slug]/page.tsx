import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cursor from "@/components/Cursor";
import Foot from "@/components/Foot";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import ProjectHead from "@/components/ProjectHead";
import Shots from "@/components/Shots";
import SmoothScroll from "@/components/SmoothScroll";
import Trace from "@/components/Trace";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

// Only the projects in content/projects.ts exist. Any other slug is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

async function getProject({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await getProject(props);
  const title = `${p.title} · ${site.name}`;
  return { title, description: p.summary, openGraph: { title, description: p.summary, type: "website" } };
}

export default async function ProjectPage(props: Props) {
  const p = await getProject(props);
  return (
    <>
      <SmoothScroll />
      <Motion />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Nav />

      <main id="top">
        <div className="work project">
          <div className="thread" aria-hidden="true">
            <span data-thread />
          </div>
          <article className="chapter">
            <ProjectHead project={p} page />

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
            <div className="wrap" data-reveal>
              <p className="links">
                <Link href="/#work" className="go back">
                  <span aria-hidden="true">←</span>Back to projects
                </Link>
              </p>
            </div>
          </article>
        </div>
        <Foot />
      </main>
    </>
  );
}

"use client";

import { useRef, useState } from "react";
import type { DiagramEdge, DiagramNode } from "@/content/projects";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import Diagram from "./Diagram";

// A project's architecture, walked through like a trace: the drawing stays pinned
// while its steps scroll past, and the step at the reading line lights its node.
export default function Trace({
  nodes,
  edges,
  title,
}: {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  title: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const steps = Array.from(root.current?.querySelectorAll<HTMLElement>(".span") ?? []);
      steps.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 58%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
    },
    { scope: root },
  );

  const pick = (i: number) => {
    setActive(i);
    const el = root.current?.querySelectorAll<HTMLElement>(".span")[i];
    if (el && window.matchMedia("(min-width: 901px)").matches) {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  };

  return (
    <div ref={root} className="trace">
      <div className="trace-pin">
        <div className="trace-bar">
          <span>Architecture</span>
          <span>
            Step <b>{String(active + 1).padStart(2, "0")}</b> of {String(nodes.length).padStart(2, "0")}
          </span>
        </div>
        <div className="trace-canvas">
          <Diagram nodes={nodes} edges={edges} title={title} active={active} onPick={pick} />
        </div>
        <p className="trace-swipe" aria-hidden="true">Swipe the diagram →</p>
      </div>
      <ol className="spans">
        {nodes.map((n, i) => (
          <li key={n.id} className={i === active ? "span on" : "span"} onMouseEnter={() => setActive(i)}>
            <span className="span-n">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h4>
                {n.label}
                {n.sub && <i>{n.sub}</i>}
              </h4>
              <p>{n.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

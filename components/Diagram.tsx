"use client";

import { useId, useRef, useState } from "react";
import type { DiagramEdge, DiagramNode } from "@/content/projects";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const W = 132;
const H = 50;
const GX = 30;
const GY = 26;
const PAD = 10;

const nx = (n: DiagramNode) => PAD + n.col * (W + GX);
const ny = (n: DiagramNode) => PAD + n.row * (H + GY);

function edgePath(a: DiagramNode, b: DiagramNode) {
  if (b.col !== a.col) {
    const right = b.col > a.col;
    const x1 = nx(a) + (right ? W : 0);
    const x2 = nx(b) + (right ? -6 : W + 6);
    const y1 = ny(a) + H / 2;
    const y2 = ny(b) + H / 2;
    if (y1 === y2) return `M${x1} ${y1}L${x2} ${y2}`;
    const mx = (x1 + x2) / 2;
    return `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  }
  const down = b.row > a.row;
  const x = nx(a) + W / 2;
  return `M${x} ${ny(a) + (down ? H : 0)}L${x} ${ny(b) + (down ? -6 : H + 6)}`;
}

// The drawing only. Which node is lit is decided by the parent (see Trace.tsx).
export default function Diagram({
  nodes,
  edges,
  title,
  active,
  onPick,
}: {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  title: string;
  active: number;
  onPick: (i: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const width = Math.max(...nodes.map((n) => nx(n) + W)) + PAD;
  const height = Math.max(...nodes.map((n) => ny(n) + H)) + PAD;
  const activeId = nodes[active]?.id;

  // The diagram assembles itself the first time it scrolls into view.
  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        setLive(true);
        return;
      }
      gsap.set(".dg-node-in", { autoAlpha: 0, y: 16 });
      gsap.set(".dg-edge.solid", { strokeDashoffset: 1 });
      gsap.set(".dg-edge.planned", { autoAlpha: 0 });
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: "top 82%", once: true },
          onComplete: () => setLive(true),
        })
        .to(".dg-node-in", { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 })
        .to(".dg-edge.solid", { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", stagger: 0.05 }, 0.2)
        .to(".dg-edge.planned", { autoAlpha: 1, duration: 0.5 }, 0.5);
    },
    { scope: root },
  );

  return (
    <div ref={root} className={live ? "dg live" : "dg"}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ "--w": `${width}px` } as React.CSSProperties}
        role="group"
        aria-label={`${title} architecture`}
      >
        <defs>
          <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1.5L8 5L0 8.5z" className="dg-arrow" />
          </marker>
        </defs>
        {edges.map((e, i) => {
          const d = edgePath(byId[e.from], byId[e.to]);
          const hot = e.to === activeId || e.from === activeId;
          return (
            <g key={`${e.from}-${e.to}`} aria-hidden="true" className={hot ? "dg-wire hot" : "dg-wire"}>
              <path
                d={d}
                pathLength={e.planned ? undefined : 1}
                className={e.planned ? "dg-edge planned" : "dg-edge solid"}
                markerEnd={`url(#${uid}-arrow)`}
              />
              {!e.planned && (
                <circle r="3" className="dg-dot">
                  <animateMotion dur="2.4s" begin={`-${(i % 5) * 0.4}s`} repeatCount="indefinite" path={d} />
                </circle>
              )}
            </g>
          );
        })}
        {nodes.map((n, i) => (
          <g
            key={n.id}
            className={i === active ? "dg-node active" : "dg-node"}
            transform={`translate(${nx(n)} ${ny(n)})`}
            role="button"
            tabIndex={0}
            aria-pressed={i === active}
            aria-label={`${n.label}${n.sub ? `, ${n.sub}` : ""}`}
            onClick={() => onPick(i)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                onPick(i);
              }
            }}
          >
            <g className="dg-node-in">
              <rect width={W} height={H} rx="3" />
              <text x={10} y={15} className="dg-num">
                {String(i + 1).padStart(2, "0")}
              </text>
              <text x={W / 2} y={n.sub ? 25 : 30} textAnchor="middle" className="dg-label">
                {n.label}
              </text>
              {n.sub && (
                <text x={W / 2} y={39} textAnchor="middle" className="dg-sub">
                  {n.sub}
                </text>
              )}
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

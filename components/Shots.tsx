"use client";

import { useRef } from "react";
import type { Shot } from "@/content/projects";
import { Mock } from "./Mocks";

// A filmstrip of what the project looks like. Drag it, swipe it, or scroll it sideways.
export default function Shots({ shots }: { shots: Shot[] }) {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });

  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !strip.current) return;
    drag.current = { on: true, x: e.clientX, left: strip.current.scrollLeft, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on || !strip.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) {
      d.moved = true;
      strip.current.classList.add("dragging");
    }
    strip.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    drag.current.on = false;
    strip.current?.classList.remove("dragging");
  };

  return (
    <div className="shots">
      <div className="shots-head" data-reveal>
        <span>What it looks like</span>
        <span className="shots-hint">Drag →</span>
      </div>
      <div
        ref={strip}
        className="strip"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        tabIndex={0}
        role="group"
        aria-label="Project visuals"
      >
        {shots.map((s) => (
          <figure key={s.title} className={`shot ${s.frame} ${s.kind}`} data-reveal>
            <div className="shot-frame">
              {s.frame === "browser" && (
                <div className="chrome" aria-hidden="true">
                  <i /><i /><i />
                  <span />
                </div>
              )}
              {s.frame === "terminal" && (
                <div className="chrome term" aria-hidden="true">
                  <i /><i /><i />
                </div>
              )}
              <div className="shot-body">
                {s.kind === "image" && s.src && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.src} alt={s.title} loading="lazy" draggable={false} />
                )}
                {s.kind === "mock" && s.mock && <Mock name={s.mock} />}
                {s.kind === "video" && (
                  <div className="video-slot">
                    <span className="play" aria-hidden="true" />
                    <b>Demo video</b>
                  </div>
                )}
              </div>
            </div>
            <figcaption>
              <b>{s.title}</b>
              {s.swap ? (
                <span className="swap">
                  <i>Placeholder</i>
                  {s.swap}
                </span>
              ) : (
                <span className="swap real">
                  <i>Real capture</i>
                </span>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect } from "react";

// Next leaves a same-page hash link's scroll pending, and the next page then opens at that offset.
// So on the home page, scroll here. pushState keeps Next's own entry, which Back needs.
const toSection = (hash: string) => (e: { preventDefault: () => void }) => {
  const section = window.location.pathname === "/" && document.getElementById(hash.slice(1));
  if (!section) return;
  e.preventDefault();
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  // Lenis, when running, scrolls smoothly to the link by itself.
  if (!document.documentElement.classList.contains("lenis")) section.scrollIntoView();
};

export default function Nav() {
  // Back to an address with a hash would jump to that section, so remember where the visitor left.
  useEffect(() => {
    const { leftAt, ...state } = window.history.state ?? {};
    let frame = 0;
    if (leftAt !== undefined) {
      window.history.replaceState(state, "");
      frame = requestAnimationFrame(() => window.scrollTo(0, leftAt));
    }
    const leave = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a");
      if (link?.origin === window.location.origin && link.pathname !== window.location.pathname)
        window.history.replaceState({ ...window.history.state, leftAt: window.scrollY }, "");
    };
    window.addEventListener("click", leave, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("click", leave, true);
    };
  }, []);

  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Sections">
        <Link href="/#top" onNavigate={toSection("#top")} className="nav-name">
          <i aria-hidden="true" />
          Akhil Gogineni
        </Link>
        <Link href="/#work" onNavigate={toSection("#work")}>Personal projects</Link>
        <Link href="/#experience" onNavigate={toSection("#experience")}>Experience</Link>
        <Link href="/#contact" onNavigate={toSection("#contact")}>Contact</Link>
      </nav>
    </div>
  );
}

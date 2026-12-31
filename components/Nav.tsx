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
  // Back to an address with a hash returns to that section, not to where the visitor was. So drop
  // the hash when they leave, and the browser restores their position.
  useEffect(() => {
    const leave = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a");
      if (window.location.hash && link?.origin === window.location.origin && link.pathname !== window.location.pathname)
        window.history.replaceState(null, "", window.location.pathname);
    };
    window.addEventListener("click", leave, true);
    return () => window.removeEventListener("click", leave, true);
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

"use client";

import Link from "next/link";
import { useEffect } from "react";

// Keeps scrolling and Back right for every link on the page. This cannot be left to the links:
// - Same-page hash: <Link> leaves its scroll pending, so the next page opens at the wrong place, and
//   <a> adds a history entry Next cannot go Back to. pushState gives Next a proper entry.
// - Another page: Back to an address with a hash returns to that section, not to where the visitor
//   was. Dropping the hash as they leave lets the browser restore their position.
function onLinkClick(e: MouseEvent) {
  const link = (e.target as Element).closest?.("a");
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link?.origin !== location.origin || link.target) return;
  if (link.pathname !== location.pathname) {
    if (location.hash) history.replaceState(null, "", location.pathname);
    return;
  }
  const section = link.hash && document.getElementById(link.hash.slice(1));
  if (!section) return;
  e.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  // Lenis, when running, scrolls smoothly to the link by itself.
  if (!document.documentElement.classList.contains("lenis")) section.scrollIntoView();
}

export default function Nav() {
  useEffect(() => {
    // Capture, to run before the links' own handlers.
    window.addEventListener("click", onLinkClick, true);
    return () => window.removeEventListener("click", onLinkClick, true);
  }, []);

  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Sections">
        <Link href="/#top" className="nav-name">
          <i aria-hidden="true" />
          Akhil Gogineni
        </Link>
        <Link href="/#work">Personal projects</Link>
        <Link href="/#experience">Experience</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
    </div>
  );
}

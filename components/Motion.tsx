"use client";

import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

// One place for every DOM-driven animation on the page. Elements opt in with data attributes:
//   data-split   headline whose lines slide up from a mask
//   data-reveal  block that fades up when it enters the viewport
//   data-scrub   paragraph whose words light up as you scroll through it
//   data-magnet  element that leans toward the cursor
export default function Motion() {
  useGSAP((_, contextSafe) => {
    const root = document.documentElement;
    if (prefersReducedMotion()) {
      root.classList.remove("js");
      return;
    }

    let cancelled = false;
    const cleanups: (() => void)[] = [];

    // contextSafe, because this runs after the hook returns: without it, useGSAP would not revert
    // these animations when the visitor moves to another page.
    const animate = contextSafe!(() => {
      // Headlines
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" });
        gsap.set(el, { autoAlpha: 1 });
        const hero = el.hasAttribute("data-hero");
        gsap.from(split.lines, {
          yPercent: 115,
          duration: 1.15,
          ease: "expo.out",
          stagger: 0.09,
          delay: hero ? 0.15 : 0,
          scrollTrigger: hero ? undefined : { trigger: el, start: "top 88%", once: true },
        });
      });

      // Blocks
      const all = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const heroBlocks = all.filter((el) => el.closest(".hero"));
      const blocks = all.filter((el) => !el.closest(".hero"));
      gsap.set(all, { y: 36, autoAlpha: 0 });
      gsap.to(heroBlocks, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.7 });
      ScrollTrigger.batch(blocks, {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out", stagger: 0.08 }),
      });

      // Scroll-scrubbed statement
      gsap.utils.toArray<HTMLElement>("[data-scrub]").forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        gsap.set(el, { autoAlpha: 1 });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 55%", scrub: 0.4 },
          },
        );
      });

      // The thread running down the work section fills as you scroll through it.
      const thread = document.querySelector<HTMLElement>("[data-thread]");
      if (thread) {
        gsap.fromTo(
          thread,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: thread.parentElement, start: "top 60%", end: "bottom 60%", scrub: 0.3 } },
        );
      }

      // Hero fades and drifts as you leave it
      const heroInner = document.querySelector<HTMLElement>("[data-hero-inner]");
      if (heroInner) {
        gsap.to(heroInner, {
          yPercent: -8,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: heroInner, start: "top top", end: "bottom 25%", scrub: true },
        });
      }

      ScrollTrigger.refresh();
    });
    document.fonts.ready.then(() => {
      if (!cancelled) animate();
    });

    // Magnetic elements
    if (window.matchMedia("(pointer: fine)").matches) {
      gsap.utils.toArray<HTMLElement>("[data-magnet]").forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", move);
          el.removeEventListener("mouseleave", leave);
        });
      });
    }

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  });

  return null;
}

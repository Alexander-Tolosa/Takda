"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
// Tells the header what has scrolled up under it, and CSS does the rest (landing.css, "Header"):
//   data-hero="in" | "past"  the hero's report button (phones swap in the header's own button)
//   data-follow              the big clock of the longest wait, which then carries on in the header
import { useEffect } from "react";

export function HeaderWatch() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".lp-header");
    if (!header) return;

    const watch = (selector: string, onChange: (gone: boolean) => void) => {
      const target = document.querySelector(selector);
      if (!target) return null;
      const watcher = new IntersectionObserver(
        ([entry]) => onChange(!entry.isIntersecting),
        // The huge bottom margin means "not intersecting" can only be: scrolled up under the header.
        { rootMargin: `-${header.offsetHeight}px 0px 100000px 0px` },
      );
      watcher.observe(target);
      return watcher;
    };

    const watchers = [
      watch(".lp-hero .lp-cta-large", (gone) => {
        header.dataset.hero = gone ? "past" : "in";
      }),
      // Waiting for the big clock to leave means the same time is never shown large and small at once.
      watch(".lp-wait-clock", (gone) => header.toggleAttribute("data-follow", gone)),
    ];
    return () => watchers.forEach((watcher) => watcher?.disconnect());
  }, []);

  return null;
}

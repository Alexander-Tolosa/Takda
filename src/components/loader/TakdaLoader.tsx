"use client";
// FEATURE: preloader | OWNER: Deghne | STATUS: built
// The Takda mark while something loads: its clock hands swing round and settle. The still mark shows
// at once; loaderMotion.ts moves it when GSAP has arrived. It stays still under reduced motion.
import { useEffect, useRef } from "react";
import { LOGO_HOUR, LOGO_MINUTE, LOGO_OUTLINE, LOGO_PIN } from "@/components/Logo";
import { useT } from "@/lib/i18n/client";
import { loadMotion } from "./loadMotion";

// GSAP arriving later than this finds the mark already on screen, so it is not drawn from nothing again.
const INTRO_WITHIN_MS = 100;

function useMotion(active: boolean) {
  const drawing = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!active) return;
    let stop: (() => void) | undefined;
    let left = false;
    const shownAt = performance.now();
    void loadMotion().then((motion) => {
      if (left || !motion || !drawing.current) return;
      stop = motion.setTheTime(drawing.current, performance.now() - shownAt < INTRO_WITHIN_MS);
    });
    return () => {
      left = true;
      stop?.();
    };
  }, [active]);
  return drawing;
}

const Hands = () => (
  <>
    <path className="loader-minute" d={LOGO_MINUTE} />
    <path className="loader-hour" d={LOGO_HOUR} />
  </>
);

/** The mark at icon size, in the text colour, for a button that already says what is happening. */
export function LoaderIcon({ size = 22 }: { size?: number }) {
  const drawing = useMotion(true);
  return (
    <svg ref={drawing} aria-hidden="true" viewBox="8 8 240 240" width={size} height={size} fill="currentColor">
      <path fillRule="evenodd" d={LOGO_PIN} />
      <Hands />
    </svg>
  );
}

/** Covers its parent while `on`, then fades to show what is ready. Position and backdrop come from `className`. */
export function LoaderCover({ on, className, style }: { on: boolean; className: string; style?: React.CSSProperties }) {
  const t = useT();
  const drawing = useMotion(on);
  return (
    <>
      {/* Outside the cover, which is not displayed between waits: screen readers announce only
          changes inside a status that was already on the page. */}
      <span role="status" className="loader-status sr-only">
        {on ? t("common.loading") : null}
      </span>
      <div className={`loader-cover ${className}`} data-on={on ? "" : undefined} style={style}>
        <div className="loader" aria-hidden="true">
          <svg ref={drawing} viewBox="-10 -4 276 260" width="152" height="143" fill="currentColor">
            <path className="loader-track" fillRule="evenodd" d={LOGO_PIN} />
            <path className="loader-line" d={LOGO_OUTLINE} pathLength="1" />
            <g className="loader-pin">
              <circle className="loader-face" cx="128" cy="108" r="64" />
              <path fillRule="evenodd" d={LOGO_PIN} />
              <Hands />
            </g>
          </svg>
          <span>{t("common.loading")}</span>
        </div>
      </div>
    </>
  );
}

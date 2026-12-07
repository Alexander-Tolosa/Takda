"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The hero's map keeps moving (a slow drift and pulsing pins), so it needs a way to stop it
// (WCAG 2.2.2). It pauses the decoration only: the clocks keep running, because they are the content.
import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

export function MotionToggle() {
  const t = useT();
  const [paused, setPaused] = useState(false);

  return (
    <button
      type="button"
      className="lp-motion"
      aria-pressed={paused}
      onClick={(event) => {
        const next = !paused;
        setPaused(next);
        event.currentTarget.closest(".lp-hero")?.toggleAttribute("data-paused", next);
      }}
    >
      {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
      {t(paused ? "motion.play" : "motion.pause")}
    </button>
  );
}

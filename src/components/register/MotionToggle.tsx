"use client";
// FEATURE: live-clock | OWNER: Alexander | STATUS: built (demo data)
// The Pause motion button (WCAG 2.2.2): the register discs turn for longer than 5 seconds, so a
// visible, keyboard-operable control must stop them. It sets html[data-motion="paused"], which the
// CSS reads; the digits keep counting, only the roll and the disc stop. The choice is remembered.
import { useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useT } from "@/lib/i18n/client";

const STORAGE_KEY = "takda-motion";
const listeners = new Set<() => void>();

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "paused";
  } catch {
    // Storage can be blocked (private mode, school computers): motion simply stays on for this visit.
    return false;
  }
}

function store(paused: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, paused ? "paused" : "running");
  } catch {
    // Not remembered between visits, but the button still works for this one.
    return;
  }
}

function subscribe(listener: () => void) {
  // First subscriber on this page: restore the saved choice before React reads the snapshot.
  if (listeners.size === 0 && readStored()) document.documentElement.dataset.motion = "paused";
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const isPaused = () => document.documentElement.dataset.motion === "paused";
const serverPaused = () => false;

export function MotionToggle() {
  const t = useT();
  const paused = useSyncExternalStore(subscribe, isPaused, serverPaused);
  const label = t(paused ? "motion.play" : "motion.pause");
  const Icon = paused ? Play : Pause;

  function toggle() {
    const next = !paused;
    document.documentElement.dataset.motion = next ? "paused" : "running";
    store(next);
    listeners.forEach((notify) => notify());
  }

  // The label changes, so there is no aria-pressed: a screen reader would announce a pressed "Play motion".
  return (
    <button type="button" onClick={toggle} className="btn btn-quiet min-w-11 px-3 text-sm">
      <Icon aria-hidden="true" size={18} />
      <span className="sr-only lg:not-sr-only">{label}</span>
    </button>
  );
}

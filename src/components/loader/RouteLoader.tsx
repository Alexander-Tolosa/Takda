"use client";
// FEATURE: preloader | OWNER: Deghne | STATUS: built
// The preloader between pages. Next's own loading.tsx is not used on purpose: it would answer a missing
// report with 200 instead of 404, and leave visitors without JavaScript on the loader for good.
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { loadMotion } from "./loadMotion";
import { GIVE_UP_MS, isPageChange, ROUTE_START, SHOW_AFTER_MS } from "./routeWait";
import { LoaderCover } from "./TakdaLoader";

type Area = { top: number; left: number; right: number };
/** `leaving` is the page still on screen while the next one is awaited, or null. */
type Wait = { leaving: string | null; area: Area };

// Kept outside React on purpose. During a navigation React holds back ordinary state changes until the
// new page is ready, so the cover could not be taken away while the server hangs. A store is applied at once.
const IDLE: Wait = { leaving: null, area: { top: 0, left: 0, right: 0 } };
let wait = IDLE;
const listeners = new Set<() => void>();
const setWait = (next: Wait) => {
  wait = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
// The area stays as it was, so the cover keeps its place while it fades.
const endWait = () => {
  if (wait.leaving !== null) setWait({ ...wait, leaving: null });
};

// The part of the window that shows the page itself, so the menu around it stays usable.
function contentArea(): Area {
  const main = document.getElementById("main");
  const frame = main?.parentElement?.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  return {
    top: Math.max(0, main?.getBoundingClientRect().top ?? 0),
    left: Math.max(0, frame?.left ?? 0),
    right: Math.max(0, width - (frame?.right ?? width)),
  };
}

export function RouteLoader() {
  const pathname = usePathname();
  const { leaving, area } = useSyncExternalStore(subscribe, () => wait, () => IDLE);

  useEffect(() => {
    let show: ReturnType<typeof setTimeout> | undefined;
    let giveUp: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
      clearTimeout(show);
      clearTimeout(giveUp);
    };
    const onStart = (event: Event) => {
      clear();
      const url: unknown = event instanceof CustomEvent ? event.detail : null;
      // Going back to the page that is still on screen ends the wait.
      if (typeof url !== "string" || !isPageChange(pathname, url, window.location.href)) {
        endWait();
        return;
      }
      show = setTimeout(() => setWait({ leaving: pathname, area: contentArea() }), SHOW_AFTER_MS);
      giveUp = setTimeout(endWait, GIVE_UP_MS);
    };
    window.addEventListener(ROUTE_START, onStart);
    return () => {
      clear();
      endWait();
      window.removeEventListener(ROUTE_START, onStart);
    };
  }, [pathname]);

  // Fetched once this page is up and quiet, so the motion is ready before the next wait.
  useEffect(() => {
    // Safari has no requestIdleCallback.
    if (!("requestIdleCallback" in window)) {
      const later = setTimeout(loadMotion, 2000);
      return () => clearTimeout(later);
    }
    const idle = requestIdleCallback(() => void loadMotion(), { timeout: 5000 });
    return () => cancelIdleCallback(idle);
  }, []);

  // The address changes together with the page, so a new address means the new page is on screen.
  return <LoaderCover on={leaving === pathname} className="loader-route" style={area} />;
}

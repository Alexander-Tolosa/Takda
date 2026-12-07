// FEATURE: live-clock | OWNER: Alexander | STATUS: built (demo data)
// One shared 1 second timer for every clock on the page (React registers and map pins alike),
// instead of one timer per clock. Framework-free, so plain DOM code can subscribe too.
// LiveClock.tsx re-exports it, so import from either.
import { liveAgeSeconds } from "@/lib/rules/clock";
import type { PublicReport } from "@/lib/schemas/report";

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

// Starts the timer with the first subscriber and stops it with the last. Returns the unsubscribe.
export function subscribeTick(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) timer = setInterval(() => listeners.forEach((notify) => notify()), 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(timer);
  };
}

// The current second on the page's own monotonic timer, so a wrong device date cannot change a clock.
export const tickSecond = () => Math.floor(performance.now() / 1000);
// The server has no timer, so React renders every clock at its server age first (hydration-safe).
export const serverTickSecond = () => 0;

// The live age of a report: the age the server sent plus the time since it arrived.
// Pass performance.now() taken when the data arrived. Before the first tick it returns the server age.
export function liveAgeFromTick(report: Pick<PublicReport, "age_seconds" | "status">, arrivedMs: number): number {
  const second = tickSecond();
  const elapsedMs = second === 0 ? 0 : Math.max(0, second * 1000 - arrivedMs);
  return liveAgeSeconds(report, elapsedMs);
}

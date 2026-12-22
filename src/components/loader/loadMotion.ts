// FEATURE: preloader | OWNER: Deghne | STATUS: built
// Fetches the GSAP part once, on its own. Until it arrives, or if it never does, the still logo
// shows. It is not fetched at all under reduced motion or data saving.
type Motion = typeof import("./loaderMotion");

let motion: Promise<Motion | null> | null = null;

const wantsStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Not in TypeScript's own browser types, because only some browsers have it.
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

export function loadMotion(): Promise<Motion | null> {
  if (savesData() || wantsStill()) return Promise.resolve(null);
  motion ??= import("./loaderMotion").catch((error: unknown) => {
    console.warn("Preloader motion unavailable, showing the still logo", error);
    motion = null;
    return null;
  });
  return motion;
}

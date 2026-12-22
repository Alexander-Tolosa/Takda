// FEATURE: preloader | OWNER: Deghne | STATUS: built
// The rules for the preloader between pages.
export const ROUTE_START = "takda:route-start";
/** A page that arrives sooner than this never shows a preloader. */
export const SHOW_AFTER_MS = 300;
/** If the new page never arrives, the old one is given back. */
export const GIVE_UP_MS = 10_000;

/** Only a different page counts: a board filter or a link to the same page must not cover what is there. */
export function isPageChange(fromPath: string, url: string, base: string): boolean {
  const to = new URL(url, base);
  return to.origin === new URL(base).origin && to.pathname !== fromPath;
}

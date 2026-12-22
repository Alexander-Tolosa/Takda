// FEATURE: preloader | OWNER: Deghne | STATUS: built
// Next.js calls this at the start of every move between pages. RouteLoader listens and decides.
import { ROUTE_START } from "@/components/loader/routeWait";

export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent(ROUTE_START, { detail: url }));
}

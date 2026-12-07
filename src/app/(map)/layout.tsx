// FEATURE: public-board | OWNER: Deghne | STATUS: built
import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";

// The home map and the board share one full-bleed shell: the header, then the map filling the rest.
export default function MapLayout({ children }: { children: ReactNode }) {
  return <SiteShell variant="map">{children}</SiteShell>;
}

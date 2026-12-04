// FEATURE: public-board | OWNER: Deghne | STATUS: built
import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";

export default function LandingLayout({ children }: { children: ReactNode }) {
  return <SiteShell variant="landing">{children}</SiteShell>;
}

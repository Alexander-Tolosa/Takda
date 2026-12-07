// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { SiteShell } from "@/components/SiteShell";
import { NotFoundPanel } from "@/components/NotFoundPanel";

// Unmatched URLs render under the root layout only, which has no shell, so this one adds it.
export default function NotFound() {
  return (
    <SiteShell variant="app">
      <NotFoundPanel />
    </SiteShell>
  );
}

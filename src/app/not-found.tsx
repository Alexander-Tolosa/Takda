// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { NotFoundMessage } from "@/components/NotFoundMessage";
import { SiteShell } from "@/components/SiteShell";

// Unknown addresses have no route group, so this page brings its own shell.
export default function NotFound() {
  return (
    <SiteShell variant="app">
      <NotFoundMessage href="/board" label="detail.back" />
    </SiteShell>
  );
}

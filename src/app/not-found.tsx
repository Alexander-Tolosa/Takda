// FEATURE: public-board | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/NotFoundMessage";
import { SiteShell } from "@/components/SiteShell";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["notfound.title"] };

// Unknown addresses have no route group and the root layout has no shell, so this page brings its own.
export default function NotFound() {
  return (
    <SiteShell variant="app">
      <NotFoundMessage href="/board" label="detail.back" />
    </SiteShell>
  );
}

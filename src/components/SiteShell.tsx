// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { ReactNode } from "react";
import { getRole, getStaff, type Role } from "@/lib/auth/staff";
import { listHeld } from "@/lib/data/staffReports";
import { getT } from "@/lib/i18n/server";
import { BottomNav } from "./BottomNav";
import { DashboardShell } from "./DashboardShell";
import { LogoMark } from "./Logo";

// Four separate shells, so each part of the site shows only what belongs to it:
//   auth      - sign-in: logo and a way back home, nothing else
//   dashboard - signed-in work: its own menu and Sign out
//   app       - the public board, report form and stats, with the public menu
//   map       - the full-bleed map screens: a main that fills the viewport, under a frosted header. No width limit and no footer (the credits live on the map's attribution
//               and the About page). The phone bottom bar stays.
export type ShellVariant = "auth" | "dashboard" | "app" | "map";

export async function SiteShell({ variant, children }: { variant: ShellVariant; children: ReactNode }) {
  const { t } = await getT();
  // The dashboard already needs the account for its sidebar, so it is read once and the role comes from it.
  const staff = variant === "dashboard" ? await getStaff() : null;
  const role: Role = variant === "dashboard" ? (staff ? "staff" : "none") : await getRole();
  // Signed-in staff get their own frame (sidebar and top bar); everything else uses the page shell below.
  if (staff) {
    const needsAction = (await listHeld(staff, "received")).length;
    return (
      <DashboardShell staff={staff} needsAction={needsAction} t={t}>
        {children}
      </DashboardShell>
    );
  }
  const isMap = variant === "map";
  const hasPublicNav = variant === "app" || isMap;

  return (
    <div className={isMap ? "shell-map" : undefined}>
      <header className={isMap ? "map-header frosted" : "shrink-0 border-b border-line bg-surface text-ink"}>
        <div className={isMap ? "map-header-row" : "mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5"}>
          <Link href="/" className="flex min-h-11 items-center gap-2 text-ink no-underline" aria-label={t("brand.name")}>
            <LogoMark />
            <span className="brand-word text-xl font-bold">{t("brand.name")}</span>
          </Link>
          {/* MapApp puts the longest wait here while its big clock is out of sight. */}
          {isMap ? <div id="map-header-slot" /> : null}
          <div className="flex items-center gap-2 sm:gap-3">
            {hasPublicNav ? <BottomNav variant="inline" role={role} /> : null}
            {variant === "auth" ? (
              <Link href="/" className="btn btn-quiet">
                {t("nav.home")}
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      {isMap ? (
        <main id="main" className="shell-map-main">
          {children}
        </main>
      ) : (
        <main id="main" className={`mx-auto min-h-[60dvh] max-w-6xl px-4 pt-6 ${variant === "app" ? "pb-28 md:pb-12" : "pb-12"}`}>
          {children}
        </main>
      )}

      {isMap ? null : (
        <footer className={`border-t border-line bg-tint px-4 pt-8 text-sm text-soft md:pb-10 ${variant === "app" ? "pb-24" : "pb-10"}`}>
          <div className="mx-auto max-w-6xl space-y-2">
            <p className="font-semibold text-ink">{t("footer.emergency")}</p>
            <p>{t("footer.credits")}</p>
            <Link href="/privacy" className="inline-flex min-h-11 items-center">{t("privacy.title")}</Link>
          </div>
        </footer>
      )}

      {hasPublicNav ? <BottomNav variant="bar" role={role} /> : null}
    </div>
  );
}

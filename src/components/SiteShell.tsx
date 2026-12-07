// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { ReactNode } from "react";
import { getRole, getStaff, type Role } from "@/lib/auth/staff";
import { listHeld } from "@/lib/data/staffReports";
import { HILIGAYNON_READY } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { BottomNav } from "./BottomNav";
import { DashboardShell } from "./DashboardShell";
import { LanguageToggle } from "./LanguageToggle";
import { LogoMark } from "./Logo";

// Four separate shells, so each part of the site shows only what belongs to it:
//   auth      - sign-in: logo and a way back home, nothing else
//   dashboard - signed-in work: its own menu and Sign out
//   app       - the public board, report form and stats, with the public menu
//   map       - the full-bleed map screens: the header, then a main that fills the rest of the
//               viewport. No width limit and no footer (the credits live on the map's attribution
//               and the About page). The phone bottom bar stays.
export type ShellVariant = "auth" | "dashboard" | "app" | "map";

export async function SiteShell({ variant, children }: { variant: ShellVariant; children: ReactNode }) {
  const { lang, t } = await getT();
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

  const langNote =
    lang === "hil" ? (
      <p role="note" className="border border-ink bg-surface px-3 py-2 text-sm">
        {t("lang.pending")}
      </p>
    ) : null;

  return (
    <div className={isMap ? "shell-map" : undefined}>
      {/* The demo notice, then the logo and menu. */}
      <header className="shrink-0 border-b border-line bg-surface text-ink">
        <p className="bg-tint px-4 py-1 text-center text-xs font-medium leading-snug text-soft">{t("footer.demo")}</p>
        <div className={`flex items-center justify-between gap-3 py-1.5 ${isMap ? "px-4" : "mx-auto max-w-6xl px-4"}`}>
          <Link href="/" className="flex min-h-11 items-center gap-2 text-ink no-underline" aria-label={t("brand.name")}>
            <LogoMark />
            <span className="text-xl font-bold">{t("brand.name")}</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {hasPublicNav ? <BottomNav variant="inline" role={role} /> : null}
            {variant === "auth" ? (
              <Link href="/" className="btn btn-quiet">
                {t("nav.home")}
              </Link>
            ) : null}
            {HILIGAYNON_READY ? <LanguageToggle lang={lang} t={t} /> : null}
          </div>
        </div>
      </header>

      {isMap ? (
        <>
          {langNote}
          <main id="main" className="shell-map-main">
            {children}
          </main>
        </>
      ) : (
        <main id="main" className={`mx-auto min-h-[60dvh] max-w-6xl px-4 pt-6 ${variant === "app" ? "pb-28 md:pb-12" : "pb-12"}`}>
          {langNote ? <div className="mb-4">{langNote}</div> : null}
          {children}
        </main>
      )}

      {isMap ? null : (
        <footer className={`border-t border-line bg-tint px-4 pt-8 text-sm text-soft md:pb-10 ${variant === "app" ? "pb-24" : "pb-10"}`}>
          <div className="mx-auto max-w-6xl space-y-2">
            <p className="font-semibold text-ink">{t("footer.emergency")}</p>
            <p>{t("footer.credits")}</p>
          </div>
        </footer>
      )}

      {hasPublicNav ? <BottomNav variant="bar" role={role} /> : null}
    </div>
  );
}

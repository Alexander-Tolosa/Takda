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
//   landing   - the front door: logo and one sign-in button, no app menu
//   auth      - sign-in: logo and a way back home, nothing else
//   dashboard - signed-in work: its own menu and Sign out
//   app       - the public board, report form and stats, with the public menu
export type ShellVariant = "landing" | "auth" | "dashboard" | "app";

export async function SiteShell({ variant, children }: { variant: ShellVariant; children: ReactNode }) {
  const { lang, t } = await getT();
  // The dashboard already needs the account for its sidebar, so it is read once and the role comes from it.
  const staff = variant === "dashboard" ? await getStaff() : null;
  const role: Role = variant === "dashboard" ? (staff ? "staff" : "none") : await getRole();
  // Signed-in staff get their own frame (sidebar and top bar); everything else uses the page shell below.
  if (staff) {
    const needsAction = (await listHeld(staff, "received")).length;
    return <DashboardShell staff={staff} needsAction={needsAction} t={t}>{children}</DashboardShell>;
  }

  return (
    <>
      <header className="bg-paper">
        {/* A government site opens with a banner that says what kind of site this is. */}
        <p className="bg-river px-4 py-1.5 text-center text-sm font-semibold text-on-strong">{t("footer.demo")}</p>
        <div className="border-b-4 border-river">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
            <Link href="/" className="flex min-h-11 items-center gap-2 text-ink no-underline" aria-label={t("brand.name")}>
              <LogoMark />
              <span className="font-display text-2xl font-semibold">{t("brand.name")}</span>
            </Link>
            <div className="flex items-center gap-3">
              {variant === "app" ? <BottomNav variant="inline" role={role} /> : null}
              {variant === "landing" ? (
                <Link href="/signin" className="btn btn-primary">
                  {t("nav.signIn")}
                </Link>
              ) : null}
              {variant === "auth" ? (
                <Link href="/" className="btn btn-quiet">
                  {t("nav.home")}
                </Link>
              ) : null}
              {HILIGAYNON_READY ? <LanguageToggle lang={lang} t={t} /> : null}
            </div>
          </div>
        </div>
      </header>

      <main id="main" className={`mx-auto min-h-[60dvh] max-w-6xl px-4 pt-6 ${variant === "app" ? "pb-28 md:pb-12" : "pb-12"}`}>
        {lang === "hil" ? (
          <p role="note" className="mb-4 border-2 border-cobalt bg-cobalt-tint px-3 py-2 text-sm">
            {t("lang.pending")}
          </p>
        ) : null}
        {children}
      </main>

      <footer className={`bg-ink px-4 pt-8 text-sm text-river-tint md:pb-10 ${variant === "app" ? "pb-24" : "pb-10"}`}>
        <div className="mx-auto max-w-6xl space-y-2">
          <p className="font-semibold text-on-strong">{t("footer.emergency")}</p>
          <p>{t("footer.credits")}</p>
        </div>
      </footer>

      {variant === "app" ? <BottomNav variant="bar" role={role} /> : null}
    </>
  );
}

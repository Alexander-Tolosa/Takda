// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { logout } from "@/app/(staff)/staff/actions";
import { getRole, getStaff, type Role } from "@/lib/auth/staff";
import { listHeld } from "@/lib/data/staffReports";
import { HILIGAYNON_READY } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { BottomNav } from "./BottomNav";
import { DashboardCrumbs } from "./DashboardCrumbs";
import { DashboardNav } from "./DashboardNav";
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
  const sidebar = staff !== null;
  const needsAction = staff ? (await listHeld(staff, "received")).length : 0;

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
              {variant === "dashboard" ? (
                <form action={logout}>
                  <button type="submit" className="btn btn-quiet">
                    <LogOut aria-hidden="true" size={18} />
                    {t("staff.signOut")}
                  </button>
                </form>
              ) : null}
              {HILIGAYNON_READY ? <LanguageToggle lang={lang} t={t} /> : null}
            </div>
          </div>
        </div>
        {/* On a phone the dashboard menu sits under the logo instead of squeezing beside it. */}
        {variant === "dashboard" && role !== "none" ? (
          <div className="border-b border-rule px-4 py-1 md:hidden">
            <DashboardNav layout="strip" needsAction={needsAction} />
          </div>
        ) : null}
      </header>

      {/* Signed-in staff get a sidebar beside the page on wide screens; everyone else gets the plain page. */}
      <div className={sidebar ? "mx-auto flex min-h-[60dvh] max-w-6xl gap-8 px-4 pt-6" : "contents"}>
        {sidebar ? (
          <aside className="hidden w-56 shrink-0 md:block">
            {/* Sticky, so the links stay in reach while a long list scrolls. */}
            <div className="sticky top-4 border-r-2 border-rule pr-4">
              <DashboardNav layout="side" needsAction={needsAction} officeName={staff?.name} />
            </div>
          </aside>
        ) : null}
        <main
          id="main"
          className={sidebar ? "min-w-0 flex-1 pb-12" : `mx-auto min-h-[60dvh] max-w-6xl px-4 pt-6 ${variant === "app" ? "pb-28 md:pb-12" : "pb-12"}`}
        >
          {lang === "hil" ? (
            <p role="note" className="mb-4 border-2 border-cobalt bg-cobalt-tint px-3 py-2 text-sm">
              {t("lang.pending")}
            </p>
          ) : null}
          {sidebar ? <DashboardCrumbs /> : null}
          {children}
        </main>
      </div>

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

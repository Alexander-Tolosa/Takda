// FEATURE: staff-dashboard | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, LogOut, Search } from "lucide-react";
import { logout } from "@/app/(staff)/staff/actions";
import type { StaffAccount } from "@/lib/auth/staff";
import type { T } from "@/lib/i18n/server";
import { DashboardCrumbs } from "./DashboardCrumbs";
import { DashboardNav } from "./DashboardNav";
import { LogoMark } from "./Logo";
import { MotionToggle } from "./register/MotionToggle";

// The signed-in frame: a full-height sidebar (logo, grouped links, who you are), a top bar with the
// breadcrumb, search and the waiting count, then the page. On a phone the sidebar becomes the
// header and a row of links, so nothing is hidden and nothing is squeezed. The sidebar and the phone
// header are bakelite housings (surface-dark), like the public header; the work area stays on the steel.
export function DashboardShell({ staff, needsAction, t, children }: { staff: StaffAccount; needsAction: number; t: T; children: ReactNode }) {
  const initials = staff.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="surface-dark sticky top-0 hidden h-dvh flex-col gap-4 overflow-y-auto bg-bakelite px-3 py-4 text-wheel md:flex">
        <Link href="/" className="flex min-h-11 items-center gap-2 px-3 text-wheel no-underline" aria-label={t("brand.name")}>
          <LogoMark />
          <span className="font-display text-2xl font-bold uppercase tracking-[0.14em]">{t("brand.name")}</span>
        </Link>
        <DashboardNav layout="side" needsAction={needsAction} />

        <div className="mt-auto space-y-3">
          {/* The one number to act on, always in view. */}
          <Link
            href="/staff/reports"
            className="flex min-h-11 items-center justify-between rounded-control bg-received px-3 font-bold text-bakelite no-underline"
          >
            <span>{t("dash.waiting")}</span>
            <span className="clock-digits text-xl">{needsAction}</span>
          </Link>
          <div className="flex items-center gap-3 border-t border-alu/40 pt-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-wheel font-bold text-bakelite">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{staff.name}</p>
              <p className="truncate text-sm text-alu">{t(`responder.${staff.responder}`)}</p>
            </div>
            <form action={logout}>
              <button type="submit" className="btn btn-quiet px-3" aria-label={t("staff.signOut")} title={t("staff.signOut")}>
                <LogOut aria-hidden="true" size={18} />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        {/* A government site says what kind of site this is on every screen. */}
        <p className="bg-received px-4 py-1.5 text-center text-sm font-semibold text-bakelite">{t("footer.demo")}</p>

        <header className="surface-dark bg-bakelite text-wheel md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2">
            <Link href="/" className="flex min-h-11 items-center gap-2 text-wheel no-underline" aria-label={t("brand.name")}>
              <LogoMark />
              <span className="font-display text-2xl font-bold uppercase tracking-[0.14em]">{t("brand.name")}</span>
            </Link>
            <div className="flex items-center gap-2">
              <form action={logout}>
                <button type="submit" className="btn btn-quiet">
                  <LogOut aria-hidden="true" size={18} />
                  {t("staff.signOut")}
                </button>
              </form>
              <MotionToggle />
            </div>
          </div>
          <div className="border-t border-alu/40 px-4 py-1">
            <DashboardNav layout="strip" needsAction={needsAction} />
          </div>
        </header>

        <div className="hidden items-center justify-between gap-4 border-b border-alu bg-wheel px-8 py-1 md:flex">
          <DashboardCrumbs />
          <div className="flex items-center gap-3">
            <form action="/staff/reports" method="get" role="search" className="relative">
              <label htmlFor="top-search" className="sr-only">{t("dash.search")}</label>
              <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-soft" />
              <input id="top-search" name="q" type="search" maxLength={80} placeholder={t("dash.search")} className="field w-64 pl-10" />
            </form>
            <MotionToggle />
            <Link href="/staff/reports" className="btn btn-quiet relative px-3" aria-label={t("dash.badge", { n: needsAction })} title={t("dash.badge", { n: needsAction })}>
              <Bell aria-hidden="true" size={20} />
              {needsAction > 0 ? <span aria-hidden="true" className="absolute right-1 top-1 size-2.5 rounded-full bg-bakelite" /> : null}
            </Link>
          </div>
        </div>

        <main id="main" className="min-w-0 flex-1 px-4 pb-12 pt-6 md:px-8">
          <div className="md:hidden"><DashboardCrumbs /></div>
          {children}
        </main>

        <footer className="surface-dark bg-bakelite px-4 py-8 text-sm text-alu md:px-8">
          <div className="space-y-2">
            <p className="font-semibold text-wheel">{t("footer.emergency")}</p>
            <p>{t("footer.credits")}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

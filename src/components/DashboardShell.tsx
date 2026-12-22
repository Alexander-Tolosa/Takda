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

// The signed-in frame: a full-height sidebar (logo, grouped links, who you are), a top bar with the
// breadcrumb, search and the waiting count, then the page. On a phone the sidebar becomes the
// header and a row of links, so nothing is hidden and nothing is squeezed. The sidebar and the phone
// header are white with a hairline, like the public header.
export function DashboardShell({ staff, needsAction, t, children }: { staff: StaffAccount; needsAction: number; t: T; children: ReactNode }) {
  const initials = staff.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-4 overflow-y-auto border-r border-line bg-surface px-3 py-4 text-ink md:flex">
        <Link href="/" className="flex min-h-11 items-center gap-2 px-3 text-ink no-underline" aria-label={t("brand.name")}>
          <LogoMark />
          <span className="text-xl font-bold">{t("brand.name")}</span>
        </Link>
        <DashboardNav layout="side" needsAction={needsAction} canSeeAccounts={staff.responder === "city_office"} isAdmin={staff.is_admin} />

        <div className="mt-auto space-y-3">
          {/* The one number to act on, always in view. */}
          <Link
            href="/staff/reports"
            className="flex min-h-11 items-center justify-between rounded-control bg-ink px-3 font-bold text-surface no-underline"
          >
            <span>{t("dash.waiting")}</span>
            <span className="clock-digits text-xl">{needsAction}</span>
          </Link>
          <div className="flex items-center gap-3 border-t border-line pt-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint font-bold text-ink">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{staff.name}</p>
              <p className="truncate text-sm text-soft">{t(`responder.${staff.responder}`)}</p>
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
        <header className="border-b border-line bg-surface text-ink md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2">
            <Link href="/" className="flex min-h-11 items-center gap-2 text-ink no-underline" aria-label={t("brand.name")}>
              <LogoMark />
              <span className="text-xl font-bold">{t("brand.name")}</span>
            </Link>
            <div className="flex items-center gap-2">
              <form action={logout}>
                <button type="submit" className="btn btn-quiet">
                  <LogOut aria-hidden="true" size={18} />
                  {t("staff.signOut")}
                </button>
              </form>
            </div>
          </div>
          <div className="border-t border-line px-4 py-1">
            <DashboardNav layout="strip" needsAction={needsAction} canSeeAccounts={staff.responder === "city_office"} isAdmin={staff.is_admin} />
          </div>
        </header>

        <div className="hidden items-center justify-between gap-4 border-b border-line bg-surface px-8 py-1 md:flex">
          <DashboardCrumbs />
          <div className="flex items-center gap-3">
            <form action="/staff/reports" method="get" role="search" className="relative">
              <label htmlFor="top-search" className="sr-only">{t("dash.search")}</label>
              <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-soft" />
              <input id="top-search" name="q" type="search" maxLength={80} placeholder={t("dash.search")} className="field w-64 pl-10" />
            </form>
            <Link href="/staff/reports" className="btn btn-quiet relative px-3" aria-label={t("dash.badge", { n: needsAction })} title={t("dash.badge", { n: needsAction })}>
              <Bell aria-hidden="true" size={20} />
              {needsAction > 0 ? <span aria-hidden="true" className="absolute right-1 top-1 size-2.5 rounded-full bg-ink" /> : null}
            </Link>
          </div>
        </div>

        <main id="main" className="min-w-0 flex-1 px-4 pb-12 pt-6 md:px-8">
          <div className="md:hidden"><DashboardCrumbs /></div>
          {children}
        </main>

        <footer className="border-t border-line bg-tint px-4 py-8 text-sm text-soft md:px-8">
          <div className="space-y-2">
            <p className="font-semibold text-ink">{t("footer.emergency")}</p>
            <p>{t("footer.credits")}</p>
            <Link href="/privacy" className="inline-flex min-h-11 items-center">{t("privacy.title")}</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

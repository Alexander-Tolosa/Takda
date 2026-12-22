"use client";
// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, ClipboardList, EyeOff, Globe, LayoutDashboard, Map, ScrollText, UserPlus, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

type Item = { href: string; label: DictionaryKey; icon: LucideIcon; match: (path: string) => boolean; badge?: "needs" };

// Few groups with few links each, so a first-time user sees where each job lives instead of one
// long list: Work (what to do now), Insights (how it is going), Records (what happened).
const GROUPS: { label: DictionaryKey; items: Item[] }[] = [
  {
    label: "dash.group.work",
    items: [
      { href: "/staff", label: "dash.overview", icon: LayoutDashboard, match: (p) => p === "/staff" },
      { href: "/staff/reports", label: "dash.reports", icon: ClipboardList, match: (p) => p.startsWith("/staff/reports"), badge: "needs" },
      { href: "/staff/map", label: "dash.map", icon: Map, match: (p) => p.startsWith("/staff/map") },
    ],
  },
  { label: "dash.group.insights", items: [{ href: "/staff/analytics", label: "dash.analytics", icon: ChartColumn, match: (p) => p.startsWith("/staff/analytics") }] },
  { label: "dash.group.records", items: [{ href: "/staff/audit", label: "dash.audit", icon: ScrollText, match: (p) => p.startsWith("/staff/audit") || p.startsWith("/staff/activity") }] },
];
// The city office sees the accounts page; only an administrator can hide reports.
const ACCOUNTS: Item = { href: "/staff/accounts", label: "accounts.title", icon: UserPlus, match: (p) => p.startsWith("/staff/accounts") };
const MODERATION: Item = { href: "/staff/moderation", label: "moderation.title", icon: EyeOff, match: (p) => p.startsWith("/staff/moderation") };
const PUBLIC: Item = { href: "/board", label: "dash.public", icon: Globe, match: () => false };

const itemClass = (current: boolean) =>
  `flex min-h-11 items-center gap-3 rounded-control px-3 text-[0.9375rem] font-semibold no-underline ${current ? "bg-ink text-surface" : "text-ink hover:bg-tint"}`;

// "side" is the sidebar on wide screens; "strip" is the single row under the logo on phones.
// The badge says how many reports wait for this office, and only that: one number to act on.
export function DashboardNav({ layout, needsAction = 0, canSeeAccounts = false, isAdmin = false }: { layout: "side" | "strip"; needsAction?: number; canSeeAccounts?: boolean; isAdmin?: boolean }) {
  const t = useT();
  const path = usePathname();
  const groups = canSeeAccounts ? [...GROUPS, { label: "dash.group.admin" as const, items: isAdmin ? [ACCOUNTS, MODERATION] : [ACCOUNTS] }] : GROUPS;

  const link = ({ href, label, icon: Icon, match, badge }: Item, withIcon: boolean) => (
    <li key={href}>
      <Link href={href} aria-current={match(path) ? "page" : undefined} className={itemClass(match(path))}>
        {withIcon ? <Icon aria-hidden="true" size={20} /> : null}
        <span className="flex-1">{t(label)}</span>
        {badge === "needs" && needsAction > 0 ? (
          <span className="clock-digits min-w-6 rounded-control bg-tint px-2 text-center text-sm text-ink" aria-label={t("dash.badge", { n: needsAction })}>
            {needsAction}
          </span>
        ) : null}
      </Link>
    </li>
  );

  if (layout === "strip") {
    return (
      <nav aria-label={t("nav.main")}>
        <ul className="flex flex-wrap items-center gap-1">{[...groups.flatMap((group) => group.items), PUBLIC].map((item) => link(item, false))}</ul>
      </nav>
    );
  }

  return (
    <nav aria-label={t("nav.main")} className="space-y-5">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-3 text-xs font-bold text-soft">{t(group.label)}</p>
          <ul className="space-y-1">{group.items.map((item) => link(item, true))}</ul>
        </div>
      ))}
      {/* Leaving the dashboard sits apart from the places inside it. */}
      <ul className="border-t border-line pt-3">{link(PUBLIC, true)}</ul>
    </nav>
  );
}

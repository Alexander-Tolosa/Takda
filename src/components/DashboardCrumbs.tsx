"use client";
// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

const SECTION: Record<string, DictionaryKey> = {
  reports: "dash.reports",
  map: "dash.map",
  analytics: "dash.analytics",
  audit: "dash.audit",
  activity: "dash.audit",
  accounts: "accounts.title",
  moderation: "moderation.title",
};

// Where you are, one step above the page title: Dashboard > Reports > Report.
export function DashboardCrumbs() {
  const t = useT();
  const [, , section, detail] = usePathname().split("/");
  const crumbs: { label: string; href?: string }[] = [{ label: t("nav.dashboard"), href: "/staff" }];
  if (!section) crumbs.push({ label: t("dash.overview") });
  else {
    const key = SECTION[section];
    crumbs.push({ label: key ? t(key) : t("dash.overview"), href: detail ? `/staff/${section}` : undefined });
    if (detail) crumbs.push({ label: t("crumb.report") });
  }
  return (
    <nav aria-label={t("crumb.label")} className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-soft">
        {crumbs.map((crumb, index) => (
          <li key={crumb.label} className="flex items-center gap-1">
            {index > 0 ? <ChevronRight aria-hidden="true" size={14} /> : null}
            {crumb.href ? (
              <Link href={crumb.href} className="inline-flex min-h-11 items-center font-bold">{crumb.label}</Link>
            ) : (
              <span aria-current="page" className="font-bold text-ink">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

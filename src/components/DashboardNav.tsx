"use client";
// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { navLinkClass } from "./BottomNav";

type NavItem = { href: string; label: DictionaryKey; match: (path: string) => boolean };

const LINKS: Record<"staff" | "resident", NavItem[]> = {
  staff: [
    { href: "/staff", label: "dash.reports", match: (p) => p === "/staff" || p.startsWith("/staff/reports") },
    { href: "/staff/activity", label: "staff.tab.activity", match: (p) => p.startsWith("/staff/activity") },
    { href: "/board", label: "dash.public", match: () => false },
  ],
  resident: [
    { href: "/me", label: "dash.mine", match: (p) => p.startsWith("/me") },
    { href: "/report", label: "nav.report", match: () => false },
    { href: "/board", label: "dash.public", match: () => false },
  ],
};

// The dashboard's own menu: the places a signed-in person works, not the public site menu.
// It sits on the dark header (or the dark bar under it on a phone).
export function DashboardNav({ role }: { role: "staff" | "resident" }) {
  const t = useT();
  const path = usePathname();
  return (
    <nav aria-label={t("nav.main")}>
      <ul className="flex flex-wrap items-center gap-1">
        {LINKS[role].map(({ href, label, match }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={match(path) ? "page" : undefined}
              className={navLinkClass(match(path))}
            >
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

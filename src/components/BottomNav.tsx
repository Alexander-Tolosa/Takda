"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, PlusCircle, UserRound, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

type Role = "staff" | "resident" | "none";
type Item = { href: string; label: DictionaryKey; icon: LucideIcon; match: (path: string) => boolean };

const BASE: Item[] = [
  { href: "/board", label: "nav.board", icon: ClipboardList, match: (p) => p.startsWith("/board") || p.startsWith("/reports") },
  { href: "/report", label: "nav.report", icon: PlusCircle, match: (p) => p.startsWith("/report") && !p.startsWith("/reports") },
  { href: "/stats", label: "nav.stats", icon: BarChart3, match: (p) => p.startsWith("/stats") },
];

// The last tab is the account: sign in, or the dashboard that matches the signed-in role.
const accountItem = (role: Role): Item =>
  role === "staff"
    ? { href: "/staff", label: "nav.staffArea", icon: UserRound, match: (p) => p.startsWith("/staff") }
    : role === "resident"
      ? { href: "/me", label: "nav.dashboard", icon: UserRound, match: (p) => p.startsWith("/me") }
      : { href: "/signin", label: "nav.signIn", icon: UserRound, match: (p) => p.startsWith("/signin") };

// Phone: a bar fixed to the bottom, within thumb reach. Larger screens: the same links in the header.
export function BottomNav({ variant, role = "none" }: { variant: "bar" | "inline"; role?: Role }) {
  const t = useT();
  const path = usePathname();
  const ITEMS = [...BASE, accountItem(role)];

  if (variant === "inline") {
    return (
      <nav aria-label={t("nav.main")} className="hidden items-center gap-1 md:flex">
        {ITEMS.map(({ href, label, match }) => (
          <Link
            key={href}
            href={href}
            aria-current={match(path) ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-md px-3 font-bold no-underline ${match(path) ? "bg-river text-on-strong" : "text-ink hover:bg-river-tint"}`}
          >
            {t(label)}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label={t("nav.quick")} className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon, match }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={match(path) ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-xs font-bold no-underline ${match(path) ? "bg-ink text-paper" : "text-ink"}`}
            >
              <Icon aria-hidden="true" size={22} />
              {/* Labels wrap to two lines instead of being cut off: Hiligaynon labels run longer. */}
              <span className="max-w-full text-center leading-tight [overflow-wrap:anywhere]">{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

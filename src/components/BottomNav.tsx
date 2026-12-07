"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, Info, PlusCircle, UserRound, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

type Role = "staff" | "resident" | "none";
type Item = { href: string; label: DictionaryKey; icon: LucideIcon; match: (path: string) => boolean };

const BASE: Item[] = [
  { href: "/board", label: "nav.board", icon: ClipboardList, match: (p) => p === "/" || p.startsWith("/board") || p.startsWith("/reports") },
  { href: "/report", label: "nav.report", icon: PlusCircle, match: (p) => p.startsWith("/report") && !p.startsWith("/reports") },
  { href: "/stats", label: "nav.stats", icon: BarChart3, match: (p) => p.startsWith("/stats") },
  { href: "/about", label: "nav.about", icon: Info, match: (p) => p.startsWith("/about") },
];

// One look for every menu link on the dark header: a nameplate that inverts to white when current.
export const navLinkClass = (current: boolean) =>
  `flex min-h-11 items-center rounded-control px-3 font-display text-base font-bold uppercase tracking-[0.06em] no-underline ${current ? "bg-wheel text-bakelite" : "text-wheel hover:bg-bakelite-2"}`;

// The last tab is the account: sign in, or the dashboard that matches the signed-in role.
const accountItem = (role: Role): Item =>
  role === "staff"
    ? { href: "/staff", label: "nav.staffArea", icon: UserRound, match: (p) => p.startsWith("/staff") }
    : role === "resident"
      ? { href: "/me", label: "nav.dashboard", icon: UserRound, match: (p) => p.startsWith("/me") }
      : { href: "/signin", label: "nav.signIn", icon: UserRound, match: (p) => p.startsWith("/signin") };

// Phone: a bar fixed to the bottom, within thumb reach (3.5rem plus the safe area, see --bottom-nav-h).
// Larger screens: the same links in the header.
export function BottomNav({ variant, role = "none" }: { variant: "bar" | "inline"; role?: Role }) {
  const t = useT();
  const path = usePathname();
  const ITEMS = [...BASE, accountItem(role)];
  // The phone bar drops About so four labels fit at 320 px; About stays in the header menu, and the
  // map's sheet carries "How it works".
  const BAR_ITEMS = ITEMS.filter((item) => item.href !== "/about");

  if (variant === "inline") {
    return (
      <nav aria-label={t("nav.main")} className="hidden items-center gap-1 md:flex">
        {ITEMS.map(({ href, label, match }) => (
          <Link
            key={href}
            href={href}
            aria-current={match(path) ? "page" : undefined}
            className={navLinkClass(match(path))}
          >
            {t(label)}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label={t("nav.quick")} className="surface-dark fixed inset-x-0 bottom-0 z-30 border-t border-alu bg-bakelite pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {BAR_ITEMS.map(({ href, label, icon: Icon, match }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={match(path) ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 font-display text-[0.8125rem] font-bold uppercase tracking-[0.04em] no-underline ${match(path) ? "bg-wheel text-bakelite" : "text-wheel"}`}
            >
              <Icon aria-hidden="true" size={20} />
              {/* Labels wrap to two lines instead of being cut off: Hiligaynon labels run longer. */}
              <span className="max-w-full text-center leading-tight [overflow-wrap:anywhere]">{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

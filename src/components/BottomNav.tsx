"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, PlusCircle, ShieldCheck, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

const ITEMS: { href: string; label: DictionaryKey; icon: LucideIcon; match: (path: string) => boolean }[] = [
  { href: "/", label: "nav.board", icon: ClipboardList, match: (p) => p === "/" || p.startsWith("/reports") },
  { href: "/report", label: "nav.report", icon: PlusCircle, match: (p) => p.startsWith("/report") && !p.startsWith("/reports") },
  { href: "/stats", label: "nav.stats", icon: BarChart3, match: (p) => p.startsWith("/stats") },
  { href: "/staff", label: "nav.staff", icon: ShieldCheck, match: (p) => p.startsWith("/staff") },
];

// Phone: a bar fixed to the bottom, within thumb reach. Larger screens: the same links in the header.
export function BottomNav({ variant, signedIn = false }: { variant: "bar" | "inline"; signedIn?: boolean }) {
  const t = useT();
  const path = usePathname();

  if (variant === "inline") {
    return (
      <nav aria-label={t("nav.main")} className="hidden items-center gap-1 md:flex">
        {ITEMS.map(({ href, label, match }) => (
          <Link
            key={href}
            href={href}
            aria-current={match(path) ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg px-3 font-bold no-underline ${match(path) ? "bg-ink text-paper" : "text-ink hover:bg-paper"}`}
          >
            {t(label === "nav.staff" && signedIn ? "nav.staffArea" : label)}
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
              <span className="max-w-full text-center leading-tight [overflow-wrap:anywhere]">{t(label === "nav.staff" && signedIn ? "nav.staffArea" : label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

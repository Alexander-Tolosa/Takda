// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Users } from "lucide-react";
import type { BoardReport } from "@/lib/demo/store";
import type { T } from "@/lib/i18n/server";
import { CategoryIcon } from "./CategoryIcon";
import { LiveClock } from "./LiveClock";
import { StatusStamp, STATUS_LABEL_KEY } from "./StatusStamp";

// One line of the public ledger. The whole row is one link, so the tap target is large.
// The staff dashboard passes its referral form as children, so it sits under the link, not inside it.
export function ReportRow({
  report,
  t,
  href,
  children,
}: {
  report: BoardReport;
  t: T;
  href: string;
  children?: ReactNode;
}) {
  const fixed = report.status === "fixed";
  return (
    <li>
      <Link
        href={href}
        className="grid min-h-[4.5rem] grid-cols-1 items-center gap-x-3 gap-y-2 px-1 py-4 text-ink no-underline hover:bg-paper focus-visible:bg-paper sm:grid-cols-[1fr_auto] sm:px-3"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-2 font-bold">
            <CategoryIcon category={report.category} />
            <span>{t(`category.${report.category}`)}</span>
          </span>
          <span className="text-sm text-soft">
            {report.barangay_name} · {t("board.heldBy", { responder: t(`responder.${report.responder}`) })}
          </span>
          <span className="flex flex-wrap items-center gap-2">
            <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
            {report.confirmations > 0 ? (
              <span className="inline-flex items-center gap-1 text-sm text-soft">
                <Users aria-hidden="true" size={16} />
                {t(report.confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: report.confirmations })}
              </span>
            ) : null}
          </span>
        </span>
        <span className="flex items-center gap-1 border-t border-rule pt-2 sm:border-t-0 sm:pt-0 sm:text-right">
          <span className="flex flex-1 flex-row items-baseline justify-between sm:flex-col sm:items-end">
            <span className="text-xs font-bold uppercase tracking-wide text-soft">
              {fixed ? t("clock.fixedIn") : t("clock.waiting")}
            </span>
            <LiveClock report={report} />
          </span>
          <ChevronRight aria-hidden="true" size={20} className="text-soft" />
        </span>
      </Link>
      {children}
    </li>
  );
}

// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import type { ReactNode } from "react";
import { Users } from "lucide-react";
import type { BoardReport } from "@/lib/demo/store";
import type { T } from "@/lib/i18n/server";
import { Register } from "./register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "./StatusStamp";

// One line of the ledger. The whole row is one link, so the tap target is large.
// The staff dashboard passes its actions as children, so they sit beside the link on a wide
// screen and under it on a phone, never inside the link.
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
  // "Held by" only earns a line when the report is not with the barangay, which is the default.
  const place =
    report.responder === "barangay"
      ? report.barangay_name
      : `${report.barangay_name} · ${t("board.heldBy", { responder: t(`responder.${report.responder}`) })}`;
  const confirmed = t(report.confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: report.confirmations });
  return (
    <li className="md:flex md:items-center">
      <Link
        href={href}
        className="grid min-h-[4.5rem] grid-cols-[1fr_auto] items-center gap-x-3 px-1 py-4 text-bakelite no-underline hover:bg-wheel focus-visible:bg-wheel sm:px-3 md:flex-1 md:grid-cols-[minmax(0,1fr)_9.5rem_11rem] md:gap-x-6"
      >
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="font-display text-xl font-bold uppercase tracking-[0.04em]">{t(`category.${report.category}`)}</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-soft">
            {/* On a phone the status sits beside the place; on a PC it gets its own column. */}
            <span className="md:hidden">
              <StatusStamp bare status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
            </span>
            <span>{place}</span>
            {report.confirmations > 0 ? (
              <span className="inline-flex items-center gap-1" title={confirmed}>
                <Users aria-hidden="true" size={16} />
                {report.confirmations}
                <span className="sr-only">{confirmed}</span>
              </span>
            ) : null}
          </span>
        </span>
        <span className="hidden md:block">
          <StatusStamp bare status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
        </span>
        <span className="justify-self-end text-right">
          {/* Only a fixed report needs a caption: its clock has stopped, so it is not "waiting". */}
          {fixed ? <span className="block text-xs font-bold uppercase tracking-wide text-soft">{t("clock.fixedIn")}</span> : null}
          <Register report={report} size="row" />
        </span>
      </Link>
      {children ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 px-1 pb-3 sm:px-3 md:w-80 md:shrink-0 md:justify-end md:pb-0">{children}</div>
      ) : null}
    </li>
  );
}

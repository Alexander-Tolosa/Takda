"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
// Three small wheel readouts: how many reports are Received, Acknowledged and Fixed. Each carries its
// seal icon and its exact word, so colour is never the only signal. Counts come from the server.
import { BadgeCheck, Eye, Inbox, type LucideIcon } from "lucide-react";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { useT } from "@/lib/i18n/client";
import { ReportStatus } from "@/lib/schemas/report";

const ICON: Record<ReportStatus, LucideIcon> = { received: Inbox, acknowledged: Eye, fixed: BadgeCheck };

export function StatusCounters({ counts }: { counts: Record<ReportStatus, number> }) {
  const t = useT();
  return (
    <dl aria-label={t("board.counts")} className="counters">
      {ReportStatus.options.map((status) => {
        const Icon = ICON[status];
        return (
          <div key={status} className="counter" data-status={status}>
            <dt className="counter-word">{t(STATUS_LABEL_KEY[status])}</dt>
            <dd className="counter-body">
              <span className="counter-seal">
                <Icon aria-hidden="true" size={16} strokeWidth={2.25} />
              </span>
              <span className="counter-wheel clock-digits">{counts[status]}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

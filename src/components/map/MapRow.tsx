// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
// One line of the list beside the map. The same facts as ReportRow, laid out for a narrow panel
// (ReportRow's columns follow the viewport width, which is wrong inside a 26 rem side panel).
// data-report-id lets the map shell select the pin when the row is clicked.
import Link from "next/link";
import { Users } from "lucide-react";
import { Register } from "@/components/register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import type { BoardReport } from "@/lib/demo/store";
import type { T } from "@/lib/i18n/server";

export function MapRow({ report, t, href }: { report: BoardReport; t: T; href?: string }) {
  const fixed = report.status === "fixed";
  const confirmed = t(report.confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: report.confirmations });
  return (
    <li data-report-id={report.id} className="map-row">
      <Link href={href ?? `/reports/${report.id}`} className="map-row-link">
        <span className="map-row-main">
          <span className="map-row-name">{t(`category.${report.category}`)}</span>
          <span className="map-row-meta">
            <StatusStamp bare status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
            <span>{report.barangay_name}</span>
            {report.confirmations > 0 ? (
              <span className="inline-flex items-center gap-1" title={confirmed}>
                <Users aria-hidden="true" size={16} />
                {report.confirmations}
                <span className="sr-only">{confirmed}</span>
              </span>
            ) : null}
          </span>
        </span>
        <span className="map-row-clock">
          {/* A fixed report's clock has stopped, so it is not "waiting". */}
          {fixed ? <span className="map-row-caption">{t("clock.fixedIn")}</span> : null}
          <Register report={report} size="row" />
        </span>
      </Link>
    </li>
  );
}

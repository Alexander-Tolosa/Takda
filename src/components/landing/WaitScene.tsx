// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import { Eye, Inbox } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Register } from "@/components/register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import type { T } from "@/lib/i18n/server";
import type { BoardReport } from "@/lib/schemas/report";
import { CityPlane, placeOnCity } from "./CityPlane";

// The open report that has waited longest, with the city closing in on where it is.
export function WaitScene({ report, t }: { report: BoardReport; t: T }) {
  return (
    <section className="lp-scene lp-wait" aria-labelledby="lp-wait-title">
      <div className="lp-stage">
        <div className="lp-sky" aria-hidden="true">
          <CityPlane focus={report}>
            <span className="lp-pin lp-pin-target" data-status={report.status} style={placeOnCity(report)}>
              <span className="lp-pin-tag">
                {report.status === "acknowledged" ? <Eye size={14} /> : <Inbox size={14} />}
                <Register report={report} size="live" />
              </span>
            </span>
          </CityPlane>
        </div>

        <div className="lp-card lp-wait-copy">
          <h2 id="lp-wait-title" className="lp-h2">
            {t("home.wait.title")}
          </h2>
          <div className="lp-wait-clock">
            <Register report={report} size="large" />
          </div>
          <p className="lp-wait-meta">
            <span>
              <CategoryIcon category={report.category} />
              {t(`category.${report.category}`)}
            </span>
            <span>{report.barangay_name}</span>
            <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
          </p>
          <p className="lp-wait-after">{t("home.wait.body")}</p>
          <Link href={`/reports/${report.id}`} className="lp-link">
            {t("home.wait.open")}
          </Link>
        </div>
      </div>
    </section>
  );
}

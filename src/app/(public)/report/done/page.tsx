// FEATURE: report-filing | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { CircleCheck, Link2 } from "lucide-react";
import { LiveClock } from "@/components/LiveClock";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";

// The signature moment: the clock has started. The new report's register is live and rolling.
export default async function ReportDonePage({ searchParams }: { searchParams: Promise<{ id?: string; merged?: string }> }) {
  const { id, merged } = await searchParams;
  const { t } = await getT();
  // Only link to a report that exists, so a made-up address cannot produce a broken link.
  const report = id ? getDemoStore().getReport(id) : null;

  return (
    <div className="done py-2">
      <header className="grid gap-2">
        <CircleCheck aria-hidden="true" size={36} className="text-fixed" />
        <h1 className="text-[length:var(--text-h1)]">{t("done.title")}</h1>
        <p className="text-lg">{t("done.body")}</p>
      </header>

      {merged === "1" ? (
        <p className="panel p-3">{t("done.merged")}</p>
      ) : null}

      {report ? (
        <section aria-label={merged === "1" ? t("done.joined") : t("done.clock")} className="done-housing">
          <p className="rd-caption">{merged === "1" ? t("done.joined") : t("done.clock")}</p>
          <LiveClock report={report} size="large" />
          <span className="done-seal">
            <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
          </span>
          <p className="max-w-prose font-semibold">{t("done.stopsLine")}</p>
        </section>
      ) : null}

      <section aria-labelledby="next">
        <h2 id="next" className="rd-h2">
          {t("done.next.title")}
        </h2>
        <ol className="ledger panel done-steps">
          <li>{t("done.next.1")}</li>
          <li>{t("done.next.2")}</li>
          <li>{t("done.next.3")}</li>
        </ol>
      </section>

      <div className="flex flex-wrap gap-3">
        {report ? (
          <Link href={`/reports/${report.id}`} className="btn btn-primary">
            <Link2 aria-hidden="true" size={20} />
            {t("done.track")}
          </Link>
        ) : null}
        <Link href="/report" className="btn btn-quiet">
          {t("done.another")}
        </Link>
      </div>
    </div>
  );
}

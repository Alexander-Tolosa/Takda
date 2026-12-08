// FEATURE: report-filing | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Link2 } from "lucide-react";
import { LiveClock } from "@/components/LiveClock";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getReport } from "@/lib/data/publicReports";
import { getT } from "@/lib/i18n/server";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["done.title"] };

// The signature moment: the clock has started. The new report's register is live and rolling.
export default async function ReportDonePage({ searchParams }: { searchParams: Promise<{ id?: string; merged?: string }> }) {
  const { id, merged } = await searchParams;
  const { t } = await getT();
  // Only link to a report that exists, so a made-up address cannot produce a broken link.
  const report = id ? await getReport(id) : null;

  // Opened without a report (a bookmark, a made-up address): do not claim one was received.
  if (!report) {
    return (
      <div className="done py-2">
        <header className="grid gap-2">
          <h1 className="text-[length:var(--text-h1)]">{t("done.none.title")}</h1>
          <p className="text-lg">{t("done.none.body")}</p>
        </header>
        <div className="flex flex-wrap gap-3">
          <Link href="/report" className="btn btn-primary">
            {t("done.another")}
          </Link>
          <Link href="/board" className="btn btn-quiet">
            {t("done.none.board")}
          </Link>
        </div>
      </div>
    );
  }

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

      <section aria-label={merged === "1" ? t("done.joined") : t("done.clock")} className="done-housing">
        <p className="rd-caption">{merged === "1" ? t("done.joined") : t("done.clock")}</p>
        <LiveClock report={report} size="large" />
        <span className="done-seal">
          <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
        </span>
        <p className="max-w-prose font-semibold">{t("done.stopsLine")}</p>
      </section>

      {/* A joined report may already be past Received; say so instead of promising a step that has happened. */}
      {merged === "1" && report.status !== "received" ? (
        <p className="font-semibold">{t("done.joinedStatus", { status: t(`status.${report.status}`) })}</p>
      ) : null}

      <section aria-labelledby="next">
        <h2 id="next" className="rd-h2">
          {t("done.next.title")}
        </h2>
        <ol className="ledger panel done-steps">
          <li>{t("done.next.1")}</li>
          {report.status === "received" ? <li>{t("done.next.2")}</li> : null}
          <li>{t("done.next.3")}</li>
        </ol>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href={`/reports/${report.id}`} className="btn btn-primary">
          <Link2 aria-hidden="true" size={20} />
          {t("done.track")}
        </Link>
        <Link href="/report" className="btn btn-quiet">
          {t("done.another")}
        </Link>
      </div>
    </div>
  );
}

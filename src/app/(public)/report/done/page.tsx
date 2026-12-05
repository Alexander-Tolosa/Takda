// FEATURE: report-filing | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { LiveClock } from "@/components/LiveClock";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";

export default async function ReportDonePage({ searchParams }: { searchParams: Promise<{ id?: string; merged?: string }> }) {
  const { id, merged } = await searchParams;
  const { t } = await getT();
  // Only link to a report that exists, so a made-up address cannot produce a broken link.
  const report = id ? getDemoStore().getReport(id) : null;

  return (
    <div className="mx-auto max-w-xl space-y-5 py-6">
      <CircleCheck aria-hidden="true" size={56} className="text-moss-deep" />
      <h1 className="text-3xl font-semibold">{t("done.title")}</h1>
      <p className="text-lg">{t("done.body")}</p>
      {merged === "1" ? <p className="border-2 border-cobalt bg-cobalt-tint px-3 py-2">{t("done.merged")}</p> : null}
      {report ? (
        <div className="space-y-3">
          <p className="text-sm font-bold uppercase tracking-wide text-soft">{merged === "1" ? t("done.joined") : t("done.clock")}</p>
          <LiveClock report={report} size="large" />
        </div>
      ) : null}
      <section aria-labelledby="next" className="space-y-2">
        <h2 id="next" className="text-xl font-semibold">
          {t("done.next.title")}
        </h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>{t("done.next.1")}</li>
          <li>{t("done.next.2")}</li>
          <li>{t("done.next.3")}</li>
        </ol>
      </section>
      <div className="flex flex-wrap gap-3">
        {report ? (
          <Link href={`/reports/${report.id}`} className="btn btn-primary">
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

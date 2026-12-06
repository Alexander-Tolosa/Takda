// FEATURE: report-detail | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { LiveClock } from "@/components/LiveClock";
import { ReportMap } from "@/components/ReportMap";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { Timeline } from "@/components/Timeline";
import { countStillBroken, flagState } from "@/lib/data/fixFlags";
import { getEvents, getReport } from "@/lib/data/publicReports";
import { existingDeviceHash } from "@/lib/reports/device";
import { StillBroken } from "@/components/StillBroken";
import { getT } from "@/lib/i18n/server";
import { ProofPhotos } from "@/components/ProofPhotos";

export default async function ReportDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ checked?: string }> }) {
  const { id } = await params;
  const { checked } = await searchParams;
  const { t, lang } = await getT();
  const report = await getReport(id);
  if (!report) notFound();
  const events = await getEvents(id);
  const fixed = report.status === "fixed";
  // Only a fixed original can be checked. Everyone sees the count; only a phone that filed or
  // confirmed it gets the button.
  const check = fixed && report.duplicate_of === null ? { count: await countStillBroken(id), state: await flagState(id, await existingDeviceHash()) } : null;

  return (
    <article className="space-y-8">
      <Link href="/board" className="inline-flex min-h-11 items-center gap-1 font-bold">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("detail.back")}
      </Link>

      <header className="space-y-3">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <CategoryIcon category={report.category} size={24} />
          {t(`category.${report.category}`)}
        </h1>
        <p className="text-sm font-bold uppercase tracking-wide text-soft">{fixed ? t("clock.fixedIn") : t("clock.waiting")}</p>
        <LiveClock report={report} size="large" />
        <div className="flex flex-wrap items-center gap-3">
          <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
          <span className="text-soft">
            {report.barangay_name} · {t("board.heldBy", { responder: t(`responder.${report.responder}`) })}
          </span>
        </div>
      </header>

      {report.category === "electrical" && !fixed ? <ElectricalWarning /> : null}

      {/* A fixed report leads with its proof: this is the moment the clock stopped. */}
      {fixed && report.fixed_at ? (
        <>
          <p className="border-2 border-moss-deep bg-moss-tint px-3 py-2 font-semibold">
            {t("detail.closed", {
              date: new Intl.DateTimeFormat("en-PH", { dateStyle: "long", timeZone: "Asia/Manila" }).format(new Date(report.fixed_at)),
            })}
          </p>
          <ProofPhotos report={report} t={t} />
        </>
      ) : null}

      {check ? <StillBroken reportId={id} count={check.count} state={check.state} justFlagged={checked === "1"} t={t} /> : null}

      {report.note ? (
        <section aria-labelledby="note">
          <h2 id="note" className="text-xl font-semibold">
            {t("detail.note")}
          </h2>
          {/* Plain text only: a resident's note is never rendered as HTML. */}
          <p className="mt-1 max-w-prose">{report.note}</p>
        </section>
      ) : null}

      {!fixed ? <ProofPhotos report={report} t={t} /> : null}

      <section aria-labelledby="where" className="space-y-2">
        <h2 id="where" className="text-xl font-semibold">
          {t("detail.location")}
        </h2>
        <ReportMap
          height="h-64"
          pins={[{ id: report.id, lat: report.lat, lng: report.lng, status: report.status, title: t(`category.${report.category}`), href: `/reports/${report.id}` }]}
        />
      </section>

      <section aria-labelledby="timeline" className="space-y-2">
        <h2 id="timeline" className="text-xl font-semibold">
          {t("detail.timeline")}
        </h2>
        <Timeline events={events} t={t} lang={lang} />
      </section>
    </article>
  );
}

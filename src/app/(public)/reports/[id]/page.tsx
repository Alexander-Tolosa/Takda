// FEATURE: report-detail | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, MapPin, Users } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { LiveClock } from "@/components/LiveClock";
import { NotFoundMessage } from "@/components/NotFoundMessage";
import { ProofPhotos } from "@/components/ProofPhotos";
import { ReportMap } from "@/components/ReportMap";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { Timeline } from "@/components/Timeline";
import { StillBroken } from "@/components/StillBroken";
import { WithdrawReport } from "@/components/WithdrawReport";
import { withdrawState } from "@/lib/data/withdraw";
import { countStillBroken, flagState } from "@/lib/data/fixFlags";
import { hiddenReason } from "@/lib/data/moderation";
import { getEvents, getReport } from "@/lib/data/publicReports";
import { existingDeviceHash } from "@/lib/reports/device";
import { getT } from "@/lib/i18n/server";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["detail.pageTitle"] };

export default async function ReportDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ checked?: string }> }) {
  const { id } = await params;
  const { checked } = await searchParams;
  const { t } = await getT();
  const report = await getReport(id);
  if (!report) {
    // Hiding is never quiet: the address still answers, with the reason.
    const reason = await hiddenReason(id);
    if (!reason) notFound();
    return <NotFoundMessage href="/board" label="detail.back" title="hidden.title" body="hidden.body" note={t(`hide.reason.${reason}`)} />;
  }
  const events = await getEvents(id);
  const fixed = report.status === "fixed";
  // Only a fixed original can be checked. Everyone sees the count; only a phone that filed or
  // confirmed it gets the button.
  const check = fixed && report.duplicate_of === null ? { count: await countStillBroken(id), state: await flagState(id, await existingDeviceHash()) } : null;
  // Only the phone that filed or confirmed the report may withdraw it, and the database decides when.
  const deviceHash = await existingDeviceHash();
  const withdraw = report.duplicate_of === null ? await withdrawState(id, deviceHash) : "unavailable";
  const confirmed = t(report.confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: report.confirmations });

  return (
    <article className="rd">
      <Link href="/board" className="inline-flex min-h-11 items-center gap-1 justify-self-start font-bold">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("detail.back")}
      </Link>

      <div className="rd-cols">
        <div className="rd-col">
          {/* The clock face: the register leads, its seal clunked onto it. */}
          <section aria-labelledby="report-title" className="rd-clock panel panel-lift">
            <h1 id="report-title" className="rd-plate">
              <CategoryIcon category={report.category} size={28} />
              {t(`category.${report.category}`)}
            </h1>
            <div className="rd-face-wrap">
              <p className="rd-caption">{fixed ? t("clock.fixedIn") : t("clock.waiting")}</p>
              <div className="rd-face">
                <LiveClock report={report} size="large" />
                <span className="rd-seal">
                  <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
                </span>
              </div>
              <p className="rd-meta">
                <span className="rd-meta-item">
                  <MapPin aria-hidden="true" size={16} />
                  {report.barangay_name}
                </span>
                <span>{t("board.heldBy", { responder: t(`responder.${report.responder}`) })}</span>
                {report.confirmations > 0 ? (
                  <span className="rd-meta-item">
                    <Users aria-hidden="true" size={16} />
                    {confirmed}
                  </span>
                ) : null}
              </p>
            </div>
          </section>

          {report.category === "electrical" && !fixed ? <ElectricalWarning /> : null}

          {fixed && report.fixed_at ? (
            <p className="rd-closed">
              <BadgeCheck aria-hidden="true" size={22} className="mt-0.5 shrink-0 text-fixed" />
              {t("detail.closed", {
                date: new Intl.DateTimeFormat("en-PH", { dateStyle: "long", timeZone: "Asia/Manila" }).format(new Date(report.fixed_at)),
              })}
            </p>
          ) : null}

          <ProofPhotos report={report} t={t} />

          {withdraw !== "unavailable" ? <WithdrawReport reportId={id} own={withdraw === "withdraw_report"} t={t} /> : null}

          {check ? <StillBroken reportId={id} count={check.count} state={check.state} justFlagged={checked === "1"} t={t} /> : null}

          {report.note ? (
            <section aria-labelledby="note">
              <h2 id="note" className="rd-h2">
                {t("detail.note")}
              </h2>
              {/* Plain text only: a resident's note is never rendered as HTML. */}
              <p className="panel max-w-prose p-3 [overflow-wrap:anywhere]">{report.note}</p>
            </section>
          ) : null}
        </div>

        <div className="rd-col">
          <section aria-labelledby="where">
            <h2 id="where" className="rd-h2">
              {t("detail.location")}
            </h2>
            <ReportMap
              height="h-64"
              pins={[
                {
                  id: report.id,
                  lat: report.lat,
                  lng: report.lng,
                  status: report.status,
                  title: t(`category.${report.category}`),
                  href: `/reports/${report.id}`,
                  age_seconds: report.age_seconds,
                },
              ]}
            />
          </section>

          <section aria-labelledby="timeline">
            <h2 id="timeline" className="rd-h2">
              {t("detail.timeline")}
            </h2>
            <Timeline events={events} t={t} />
          </section>
        </div>
      </div>
    </article>
  );
}

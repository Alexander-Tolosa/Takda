// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { LiveClock } from "@/components/LiveClock";
import { Notice } from "@/components/Notice";
import { ProofPhotos } from "@/components/ProofPhotos";
import { ReferForm } from "@/components/ReferForm";
import { ReportMap } from "@/components/ReportMap";
import { SubmitButton } from "@/components/SubmitButton";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { Timeline } from "@/components/Timeline";
import { requireStaff } from "@/lib/auth/staff";
import { countStillBroken } from "@/lib/data/fixFlags";
import { getEvents, getReport } from "@/lib/data/publicReports";
import { getT } from "@/lib/i18n/server";
import { PHOTO_NEAR_PIN_METERS } from "@/lib/rules/geo";
import { acknowledgeReport } from "../../actions";
import { flashMessage } from "../../act";
import { CloseForm } from "./CloseForm";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["detail.pageTitle"] };

export default async function StaffReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ flash?: string }>;
}) {
  const staff = await requireStaff();
  const { id } = await params;
  const { flash } = await searchParams;
  const { t } = await getT();
  const report = await getReport(id);
  if (!report) notFound();

  // Staff see only what their responder holds (CLAUDE.md rule 10).
  const holds =
    report.responder === staff.responder && (staff.responder !== "barangay" || staff.barangay_id === report.barangay_id);
  if (!holds && report.status !== "fixed") notFound();

  const events = await getEvents(id);
  const fixed = report.status === "fixed";
  // Only a fixed report can be flagged, so open ones skip the query.
  const stillBroken = fixed ? await countStillBroken(id) : 0;
  const message = flashMessage(flash);
  // Where the camera was when the resident took the photo, compared with the pin. A hint only:
  // the report is never held back, and a fix that is missing or too coarse says nothing.
  const photoLocation =
    report.photo_distance_m === null
      ? t("detail.photoNoLocation")
      : report.photo_distance_m <= PHOTO_NEAR_PIN_METERS
        ? t("detail.photoNearPin", { n: report.photo_distance_m })
        : t("detail.photoFarFromPin", { n: report.photo_distance_m });

  return (
    <article className="space-y-6">
      <Link href="/staff" className="back-link">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("staff.back")}
      </Link>

      {message ? <Notice tone={message.isError ? "error" : "ok"}>{t(message.key)}</Notice> : null}

      <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start lg:gap-8 lg:space-y-0">
        <div className="space-y-6">
          {/* The register leads, as on the public page: the staff see the same clock the resident sees. */}
          <header className="panel space-y-4 p-4 md:p-6">
            <h1 className="flex items-center gap-2.5 text-(length:--text-h2)">
              <CategoryIcon category={report.category} size={28} />
              {t(`category.${report.category}`)}
            </h1>
            {/* Same label as the public page, so a stopped clock reads as stopped. */}
            <p className="rd-caption">{report.status === "fixed" ? t("clock.fixedIn") : t("clock.waiting")}</p>
            {/* Same crimped seal as the public detail page (.rd-face / .rd-seal in report.css). */}
            <div className="rd-face">
              <LiveClock report={report} size="large" />
              <span className="rd-seal">
                <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
              </span>
            </div>
            <p className="text-soft">
              {report.barangay_name} · {t("board.heldBy", { responder: t(`responder.${report.responder}`) })}
            </p>
            {report.note ? <p className="max-w-prose">{report.note}</p> : null}
          </header>

          {report.category === "electrical" && !fixed ? <ElectricalWarning /> : null}

          {/* Warnings, never blocks: the resident was not stopped when the report was filed. */}
          {report.far_from_pin ? <Notice tone="warn">{t("detail.farFromPin")}</Notice> : null}
          {!report.photo_in_app && report.before_photo ? <Notice tone="warn">{t("detail.photoNotInApp")}</Notice> : null}
          {report.photo_reused ? <Notice tone="warn">{t("detail.photoReused")}</Notice> : null}
          {report.before_photo ? <Notice tone="info">{photoLocation}</Notice> : null}

          {stillBroken > 0 ? <Notice tone="warn">{t("detail.stillBroken.count", { n: stillBroken })}</Notice> : null}

          {fixed || !holds ? (
            <Notice tone="info">{t("staff.readonly")}</Notice>
          ) : (
            <section aria-labelledby="action" className="panel space-y-6 p-4 md:p-6">
              <h2 id="action" className="text-(length:--text-h2)">{t("action.title")}</h2>

              {report.status === "received" ? (
                <form action={acknowledgeReport} className="space-y-3">
                  <input type="hidden" name="id" value={id} />
                  <p className="help">{t("action.ack.help")}</p>
                  <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
                    <Eye aria-hidden="true" size={20} />
                    {t("staff.ack")}
                  </SubmitButton>
                </form>
              ) : (
                <div className="space-y-3">
                  <h3 className="text-xl">{t("action.close.title")}</h3>
                  <CloseForm id={id} needsBefore={!report.before_photo && !report.photos_hidden} />
                </div>
              )}

              {/* Passing a report on is the less common step, so it stays folded away. */}
              <details className="border-t border-line pt-4">
                <summary className="flex min-h-11 items-center font-display text-xl font-bold">{t("action.referDetails")}</summary>
                <div className="pt-3">
                  <ReferForm id={id} responder={report.responder} back="report" t={t} />
                </div>
              </details>
            </section>
          )}
        </div>

        {/* The next step comes first on a phone; where it is and what the resident sent follow it. */}
        <div className="space-y-6">
          {!fixed ? (
            <section aria-labelledby="where" className="space-y-2">
              <h2 id="where" className="text-xl">{t("detail.location")}</h2>
              <ReportMap
                height="h-56"
                pins={[{ id: report.id, lat: report.lat, lng: report.lng, status: report.status, title: t(`category.${report.category}`), href: `/staff/reports/${report.id}`, age_seconds: report.age_seconds }]}
              />
            </section>
          ) : null}
          <ProofPhotos report={report} t={t} />

          <section aria-labelledby="timeline" className="space-y-2">
            <h2 id="timeline" className="text-xl">{t("detail.timeline")}</h2>
            <Timeline events={events} t={t} />
          </section>
        </div>
      </div>
    </article>
  );
}
